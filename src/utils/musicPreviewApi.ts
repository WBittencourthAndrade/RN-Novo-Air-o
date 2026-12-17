import type {
  AudioSearchQuery,
  PodcastClipQuery,
  StoryAudioSpec,
} from '../data/eventData';

export type PreviewProvider = 'itunes' | 'deezer' | 'podcast';

export interface ResolvedTrack {
  key: string;
  previewUrl: string;
  title: string;
  artist: string;
  provider: PreviewProvider;
  /** Epoch ms after which the cached preview URL should be refreshed */
  expiresAt: number;
}

interface RawCandidate {
  title: string;
  artist: string;
  previewUrl: string;
}

interface ResolveOptions {
  excludeProvider?: 'itunes' | 'deezer';
  priority?: 'high' | 'low';
  skipCache?: boolean;
}

const STORAGE_KEY = 'rn-off-duty-2026-audio-cache-v2';
const ITUNES_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const PODCAST_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const DEEZER_DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes (signed URLs last ~15 min)
const REQUEST_TIMEOUT_MS = 6000;
const ITUNES_MIN_GAP_MS = 300;
const ITUNES_COOLDOWN_MS = 20_000;
const SEARCH_LIMIT = 6;

const UNWANTED_VERSION_RE =
  /\b(remix|remx|karaoke|cover|tribute|acapella|a cappella|live|ao vivo|sped up|slowed|8d|glowin|versao|1987|nightcore|lofi|lo fi|workout|club edit|radio mix|wideboys|session|type beat)\b/;

const memoryCache = new Map<string, ResolvedTrack>();
const inFlight = new Map<string, Promise<ResolvedTrack | null>>();
let storageHydrated = false;
let itunesCooldownUntil = 0;
let lastItunesCallAt = 0;
let jsonpCounter = 0;

interface QueueTask<T> {
  run: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (err: unknown) => void;
}

const itunesQueue: QueueTask<unknown>[] = [];
let itunesQueueRunning = false;

function hydrateCache() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, ResolvedTrack>;
    const now = Date.now();
    for (const [key, entry] of Object.entries(parsed)) {
      if (
        entry &&
        typeof entry.previewUrl === 'string' &&
        typeof entry.expiresAt === 'number' &&
        entry.expiresAt > now
      ) {
        memoryCache.set(key, entry);
      }
    }
  } catch {
    // Ignore malformed cache or blocked storage
  }
}

function persistCache() {
  if (typeof window === 'undefined') return;
  try {
    const now = Date.now();
    const out: Record<string, ResolvedTrack> = {};
    for (const [key, entry] of memoryCache.entries()) {
      if (entry.expiresAt > now) {
        out[key] = entry;
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`´*/]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function parseDeezerExpiry(previewUrl: string): number {
  const match = /[?&~]exp=(\d{9,12})\b/.exec(previewUrl);
  if (match) {
    const expMs = Number(match[1]) * 1000;
    const safeExp = expMs - 60_000;
    if (safeExp > Date.now() + 15_000) {
      return safeExp;
    }
  }
  return Date.now() + DEEZER_DEFAULT_TTL_MS;
}

function isValidAudioUrl(url: unknown): url is string {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
}

function scoreCandidate(
  candidate: RawCandidate,
  query: AudioSearchQuery,
  index: number
): number {
  if (!isValidAudioUrl(candidate.previewUrl)) return -1;

  const nt = normalizeText(candidate.title);
  const na = normalizeText(candidate.artist);

  if (!query.allowAnyMatch) {
    if (query.expectedTitle?.length) {
      const matchesTitle = query.expectedTitle.some((t) =>
        nt.includes(normalizeText(t))
      );
      if (!matchesTitle) return -1;
    }
    if (query.expectedArtist?.length) {
      const matchesArtist = query.expectedArtist.some((a) =>
        na.includes(normalizeText(a))
      );
      if (!matchesArtist) return -1;
    }
  }

  let score = 100 - index * 2;

  if (query.expectedTitle?.length) {
    if (query.expectedTitle.some((t) => nt === normalizeText(t))) {
      score += 40;
    } else if (query.expectedTitle.some((t) => nt.startsWith(normalizeText(t)))) {
      score += 15;
    }
  }

  if (query.expectedArtist?.length) {
    if (query.expectedArtist.some((a) => na === normalizeText(a))) {
      score += 20;
    }
  }

  if (UNWANTED_VERSION_RE.test(nt)) {
    score -= 35;
  }
  if (!query.allowInstrumental && /\binstrumental\b/.test(nt)) {
    score -= 35;
  }
  if (/\bfeat\b/.test(nt)) {
    score -= 2;
  }

  return score;
}

function pickBestMatch(
  candidates: RawCandidate[],
  query: AudioSearchQuery
): RawCandidate | null {
  let best: RawCandidate | null = null;
  let bestScore = -1;

  candidates.forEach((candidate, idx) => {
    const score = scoreCandidate(candidate, query, idx);
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  });

  return best;
}

function enqueueItunes<T>(
  run: () => Promise<T>,
  priority: 'high' | 'low'
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const task: QueueTask<unknown> = {
      run,
      resolve: resolve as (v: unknown) => void,
      reject,
    };
    if (priority === 'high') {
      itunesQueue.unshift(task);
    } else {
      itunesQueue.push(task);
    }
    void drainItunesQueue();
  });
}

async function drainItunesQueue() {
  if (itunesQueueRunning) return;
  itunesQueueRunning = true;
  try {
    while (itunesQueue.length > 0) {
      const task = itunesQueue.shift()!;
      const wait = ITUNES_MIN_GAP_MS - (Date.now() - lastItunesCallAt);
      if (wait > 0) {
        await new Promise((r) => window.setTimeout(r, wait));
      }
      lastItunesCallAt = Date.now();
      try {
        const result = await task.run();
        task.resolve(result);
      } catch (err) {
        task.reject(err);
      }
    }
  } finally {
    itunesQueueRunning = false;
  }
}

async function searchItunes(
  term: string,
  priority: 'high' | 'low'
): Promise<RawCandidate[]> {
  if (Date.now() < itunesCooldownUntil) return [];

  return enqueueItunes(async () => {
    if (Date.now() < itunesCooldownUntil) return [];

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
        term
      )}&entity=song&limit=${SEARCH_LIMIT}`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 429) {
        itunesCooldownUntil = Date.now() + ITUNES_COOLDOWN_MS;
        return [];
      }
      if (!res.ok) return [];
      const data = (await res.json()) as {
        results?: Array<{
          trackName?: string;
          artistName?: string;
          previewUrl?: string;
        }>;
      };
      return (data.results ?? [])
        .filter((item) => isValidAudioUrl(item.previewUrl))
        .map((item) => ({
          title: item.trackName?.trim() || term,
          artist: item.artistName?.trim() || '',
          previewUrl: item.previewUrl!.trim(),
        }));
    } catch {
      return [];
    } finally {
      window.clearTimeout(timer);
    }
  }, priority);
}

async function searchItunesPodcastEpisode(
  clip: PodcastClipQuery,
  priority: 'high' | 'low'
): Promise<RawCandidate | null> {
  if (Date.now() < itunesCooldownUntil) return null;

  return enqueueItunes(async () => {
    if (Date.now() < itunesCooldownUntil) return null;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const countryParam = clip.country
        ? `&country=${encodeURIComponent(clip.country)}`
        : '';
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
        clip.term
      )}&entity=podcastEpisode&limit=5${countryParam}`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 429) {
        itunesCooldownUntil = Date.now() + ITUNES_COOLDOWN_MS;
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as {
        results?: Array<{
          trackName?: string;
          collectionName?: string;
          episodeUrl?: string;
          previewUrl?: string;
        }>;
      };
      const wantCol = normalizeText(clip.expectedCollection);
      const wantEp = normalizeText(clip.expectedEpisode);
      for (const item of data.results ?? []) {
        const audioUrl = item.episodeUrl || item.previewUrl;
        if (!isValidAudioUrl(audioUrl)) continue;
        const col = normalizeText(item.collectionName ?? '');
        const ep = normalizeText(item.trackName ?? '');
        if (col.includes(wantCol) && ep.includes(wantEp)) {
          return {
            title: item.trackName?.trim() || clip.expectedEpisode,
            artist: item.collectionName?.trim() || clip.expectedCollection,
            previewUrl: audioUrl.trim(),
          };
        }
      }
      return null;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }, priority);
}

interface DeezerResponse {
  data?: Array<{
    title?: string;
    preview?: string;
    artist?: { name?: string };
  }>;
}

function mapDeezerResults(data: DeezerResponse, fallbackTerm: string): RawCandidate[] {
  return (data.data ?? [])
    .filter((item) => isValidAudioUrl(item.preview))
    .map((item) => ({
      title: item.title?.trim() || fallbackTerm,
      artist: item.artist?.name?.trim() || '',
      previewUrl: item.preview!.trim(),
    }));
}

/**
 * Queries Deezer's public search API using its official JSONP output mode,
 * since api.deezer.com does not emit Access-Control-Allow-Origin headers for
 * direct browser fetch() calls. Falls back to fetch() only if JSONP fails.
 */
async function searchDeezer(term: string): Promise<RawCandidate[]> {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const jsonpResult = await new Promise<RawCandidate[] | null>((resolve) => {
      const cbName = `__rnDeezerCb_${++jsonpCounter}_${Math.random()
        .toString(36)
        .slice(2, 8)}`;
      const win = window as unknown as Record<string, unknown>;
      const script = document.createElement('script');
      let settled = false;

      const cleanup = () => {
        window.clearTimeout(timer);
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
        try {
          delete win[cbName];
        } catch {
          win[cbName] = undefined;
        }
      };

      const finish = (value: RawCandidate[] | null) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(value);
      };

      const timer = window.setTimeout(() => finish([]), REQUEST_TIMEOUT_MS);

      win[cbName] = (payload: DeezerResponse) => {
        finish(mapDeezerResults(payload ?? {}, term));
      };

      script.async = true;
      script.src = `https://api.deezer.com/search/track?q=${encodeURIComponent(
        term
      )}&limit=${SEARCH_LIMIT}&output=jsonp&callback=${cbName}`;
      script.onerror = () => finish(null);
      document.head.appendChild(script);
    });

    if (jsonpResult !== null) {
      return jsonpResult;
    }
  }

  // Fallback for proxied or non-DOM environments
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const url = `https://api.deezer.com/search/track?q=${encodeURIComponent(
      term
    )}&limit=${SEARCH_LIMIT}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const data = (await res.json()) as DeezerResponse;
    return mapDeezerResults(data, term);
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
}

export function getCachedPreview(
  key: string,
  excludeProvider?: PreviewProvider
): ResolvedTrack | null {
  hydrateCache();
  const cached = memoryCache.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  if (excludeProvider && cached.provider === excludeProvider) {
    return null;
  }
  return cached;
}

export function invalidatePreview(key: string, provider?: PreviewProvider) {
  hydrateCache();
  const cached = memoryCache.get(key);
  if (!cached) return;
  if (!provider || cached.provider === provider) {
    memoryCache.delete(key);
    persistCache();
  }
}

async function resolveWithProvider(
  spec: StoryAudioSpec,
  provider: 'itunes' | 'deezer',
  priority: 'high' | 'low'
): Promise<ResolvedTrack | null> {
  for (const query of spec.queries) {
    const candidates =
      provider === 'itunes'
        ? await searchItunes(query.term, priority)
        : await searchDeezer(query.term);
    const match = pickBestMatch(candidates, query);
    if (match) {
      const resolved: ResolvedTrack = {
        key: spec.key,
        previewUrl: match.previewUrl,
        title: match.title,
        artist: match.artist,
        provider,
        expiresAt:
          provider === 'itunes'
            ? Date.now() + ITUNES_TTL_MS
            : parseDeezerExpiry(match.previewUrl),
      };
      memoryCache.set(spec.key, resolved);
      persistCache();
      return resolved;
    }
  }
  return null;
}

export async function resolveTrackPreview(
  spec: StoryAudioSpec,
  options: ResolveOptions = {}
): Promise<ResolvedTrack | null> {
  const mode = spec.mode ?? 'track';
  if (mode === 'silent' || mode === 'vignette' || mode === 'local') return null;

  const { excludeProvider, priority = 'high', skipCache = false } = options;

  if (!skipCache) {
    const cached = getCachedPreview(spec.key, excludeProvider);
    if (cached) return cached;
  }

  const flightKey = `${spec.key}:${excludeProvider ?? 'any'}:${skipCache ? 'fresh' : 'std'}`;
  const existing = inFlight.get(flightKey);
  if (existing) return existing;

  const promise = (async (): Promise<ResolvedTrack | null> => {
    if (mode === 'podcast-clip' && spec.podcastClip) {
      const ep = await searchItunesPodcastEpisode(spec.podcastClip, priority);
      if (!ep) return null;
      const resolved: ResolvedTrack = {
        key: spec.key,
        previewUrl: ep.previewUrl,
        title: ep.title,
        artist: ep.artist,
        provider: 'podcast',
        expiresAt: Date.now() + PODCAST_TTL_MS,
      };
      memoryCache.set(spec.key, resolved);
      persistCache();
      return resolved;
    }

    const order: Array<'itunes' | 'deezer'> =
      spec.preferProvider === 'deezer'
        ? ['deezer', 'itunes']
        : ['itunes', 'deezer'];

    for (const provider of order) {
      if (excludeProvider === provider) continue;
      const hit = await resolveWithProvider(spec, provider, priority);
      if (hit) return hit;
    }

    return null;
  })();

  inFlight.set(flightKey, promise);
  try {
    return await promise;
  } finally {
    inFlight.delete(flightKey);
  }
}
