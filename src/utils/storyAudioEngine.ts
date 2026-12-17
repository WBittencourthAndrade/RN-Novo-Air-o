import type { StoryAudioSpec, StoryMeta, StoryMood } from '../data/eventData';
import { ambientAudio } from './ambientAudio';
import {
  getCachedPreview,
  invalidatePreview,
  resolveTrackPreview,
  type PreviewProvider,
  type ResolvedTrack,
} from './musicPreviewApi';

export type StoryAudioStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'ambient'
  | 'silent'
  | 'blocked';

export type StoryAudioProvider =
  | PreviewProvider
  | 'local'
  | 'ambient'
  | 'vignette'
  | 'custom'
  | null;

export interface StoryAudioSnapshot {
  status: StoryAudioStatus;
  trackKey: string | null;
  title: string;
  artist?: string;
  bpm: number;
  provider: StoryAudioProvider;
  autoplayBlocked: boolean;
}

interface AudioDeck {
  id: 'a' | 'b';
  el: HTMLAudioElement;
  trackKey: string | null;
  resolved: ResolvedTrack | null;
  preloadedUrl: string | null;
  targetVolume: number;
  startSec: number;
  loopStartSec: number;
  loopEndSec: number | null;
  endSec: number | null;
  loopEnabled: boolean;
  looping: boolean;
  clipEnded: boolean;
  fadeRaf: number | null;
  fadingOut: boolean;
  starting: boolean;
  unlocked: boolean;
  token: number;
}

const CROSSFADE_MS = 250;
const LOOP_FADE_MS = 220;
const RESUME_RAMP_MS = 80;
const MIN_LOOP_WINDOW_SEC = 10;

/**
 * Generates a valid ~80ms silent 8kHz 16-bit mono PCM WAV data URI used to
 * unlock persistent <audio> elements synchronously inside an iOS/Safari click.
 */
function createSilentWavDataUri(): string {
  const sampleRate = 8000;
  const numSamples = 640;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

let cachedSilentWav: string | null = null;
function getSilentWav(): string {
  if (!cachedSilentWav) {
    cachedSilentWav = createSilentWavDataUri();
  }
  return cachedSilentWav;
}

const INITIAL_SNAPSHOT: StoryAudioSnapshot = {
  status: 'idle',
  trackKey: null,
  title: '',
  artist: undefined,
  bpm: 112,
  provider: null,
  autoplayBlocked: false,
};

type Listener = (snapshot: StoryAudioSnapshot) => void;

function getSpecStartOffset(
  spec: StoryAudioSpec,
  provider: PreviewProvider
): number {
  if (provider === 'podcast' && spec.podcastClip) {
    return spec.podcastClip.startSec;
  }
  if (provider === 'itunes') return spec.startOffset?.itunes ?? 0;
  if (provider === 'deezer') return spec.startOffset?.deezer ?? 0;
  return 0;
}

function readCustomAudio(storageKey?: string): string | null {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(storageKey);
    return val && val.startsWith('data:audio/') ? val : null;
  } catch {
    return null;
  }
}

/**
 * Dual-deck hidden <audio> soundtrack controller for the 26-story player.
 * - Unlocks AudioContext + both persistent <audio> decks on user gesture (iOS/Safari).
 * - Resolves official 30s previews via iTunes Search API and Deezer API (with fallback).
 * - Seeks accurately to verified chorus/hook start offsets before fading in.
 * - Applies smooth 250ms crossfades between tracks, smooth looping when a 30s preview ends,
 *   and an immediate 200ms fade-out to silence on Story 24.
 * - Keeps shared tracks (03–04, 12–16, 22–23, 25–26) playing continuously without restart.
 * - Supports one-shot podcast clips (Story 18), synchronized vignettes (Story 19),
 *   optional user-attached custom audio clips, and dynamic Story 21 Wrapped switching.
 * - Pauses immediately on hold/pause and resumes from the exact currentTime.
 */
class StoryAudioEngine {
  private decks: [AudioDeck, AudioDeck] | null = null;
  private activeIdx: 0 | 1 = 0;
  private supportsVolumeControl = true;
  private volumeProbed = false;

  private isOpen = false;
  private paused = false;
  private muted = false;
  private usingAmbient = false;
  private ambientLevel = 0.04;
  private currentSpec: StoryAudioSpec | null = null;
  private currentMood: StoryMood = 'warm';
  private requestId = 0;
  private prefetchTimers: number[] = [];
  private monitorTimer: number | null = null;
  private vignetteTimer: number | null = null;
  private customMemory = new Map<string, string>();

  private snapshot: StoryAudioSnapshot = INITIAL_SNAPSHOT;
  private listeners = new Set<Listener>();

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): StoryAudioSnapshot {
    return this.snapshot;
  }

  public hasCustomAudio(storageKey?: string): boolean {
    if (!storageKey) return false;
    return this.customMemory.has(storageKey) || Boolean(readCustomAudio(storageKey));
  }

  public setCustomAudio(storageKey: string, dataUrl: string | null) {
    if (dataUrl) {
      this.customMemory.set(storageKey, dataUrl);
      try {
        if (dataUrl.length < 2_500_000) {
          window.localStorage.setItem(storageKey, dataUrl);
        }
      } catch {
        // Keep in-memory if localStorage quota is exceeded
      }
    } else {
      this.customMemory.delete(storageKey);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
    }
    if (this.isOpen && this.currentSpec?.customStorageKey === storageKey) {
      void this.activateSpec(this.currentSpec, this.currentMood, {
        paused: this.paused,
        muted: this.muted,
        forceRestart: true,
      });
    }
  }

  private getCustomAudio(storageKey?: string): string | null {
    if (!storageKey) return null;
    return this.customMemory.get(storageKey) ?? readCustomAudio(storageKey);
  }

  private emit(partial: Partial<StoryAudioSnapshot>) {
    const next: StoryAudioSnapshot = { ...this.snapshot, ...partial };
    if (
      next.status === this.snapshot.status &&
      next.trackKey === this.snapshot.trackKey &&
      next.title === this.snapshot.title &&
      next.artist === this.snapshot.artist &&
      next.bpm === this.snapshot.bpm &&
      next.provider === this.snapshot.provider &&
      next.autoplayBlocked === this.snapshot.autoplayBlocked
    ) {
      return;
    }
    this.snapshot = next;
    this.listeners.forEach((fn) => fn(next));
  }

  private ensureDecks(): [AudioDeck, AudioDeck] | null {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return null;
    }
    if (this.decks) return this.decks;

    if (!this.volumeProbed) {
      this.volumeProbed = true;
      try {
        const probe = document.createElement('audio');
        probe.volume = 0.5;
        // iOS Safari keeps HTMLMediaElement.volume read-only at 1
        this.supportsVolumeControl = probe.volume < 0.99;
      } catch {
        this.supportsVolumeControl = false;
      }
    }

    const makeDeck = (id: 'a' | 'b'): AudioDeck => {
      const el = document.createElement('audio');
      el.preload = 'auto';
      el.loop = false; // Managed cleanly for smooth fade-loop & one-shot clips
      el.hidden = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-story-audio', id);
      el.style.display = 'none';
      document.body.appendChild(el);
      return {
        id,
        el,
        trackKey: null,
        resolved: null,
        preloadedUrl: null,
        targetVolume: 0.78,
        startSec: 0,
        loopStartSec: 0,
        loopEndSec: null,
        endSec: null,
        loopEnabled: true,
        looping: false,
        clipEnded: false,
        fadeRaf: null,
        fadingOut: false,
        starting: false,
        unlocked: false,
        token: 0,
      };
    };

    this.decks = [makeDeck('a'), makeDeck('b')];
    return this.decks;
  }

  private startMonitor() {
    if (this.monitorTimer !== null || typeof window === 'undefined') return;
    this.monitorTimer = window.setInterval(() => {
      if (!this.isOpen || this.paused || !this.decks) return;
      const deck = this.decks[this.activeIdx];
      if (
        !deck.trackKey ||
        deck.el.paused ||
        deck.fadingOut ||
        deck.looping ||
        deck.clipEnded ||
        deck.starting
      ) {
        return;
      }

      const cur = deck.el.currentTime;
      const dur = deck.el.duration;

      // 1. One-shot clip end boundary (e.g. Story 18 podcast excerpt at 13.25s)
      if (deck.endSec !== null && cur >= deck.endSec - 0.24) {
        this.finishOneShotClip(deck);
        return;
      }

      // 2. Smooth loop right before a preview or custom loopEndSec ends
      const loopBoundary =
        deck.loopEndSec !== null && Number.isFinite(dur)
          ? Math.min(dur, deck.loopEndSec)
          : dur;
      if (
        deck.loopEnabled &&
        Number.isFinite(loopBoundary) &&
        loopBoundary > 4 &&
        cur >= loopBoundary - 0.36
      ) {
        this.performSmoothLoop(deck);
      }
    }, 90);
  }

  private stopMonitor() {
    if (this.monitorTimer !== null) {
      window.clearInterval(this.monitorTimer);
      this.monitorTimer = null;
    }
  }

  private clearVignetteTimer() {
    if (this.vignetteTimer !== null) {
      window.clearTimeout(this.vignetteTimer);
      this.vignetteTimer = null;
    }
  }

  private performSmoothLoop(deck: AudioDeck) {
    if (deck.looping || !this.isOpen || this.paused) return;
    const token = deck.token;
    const dur = deck.el.duration;
    const restartAt =
      Number.isFinite(dur) && dur - deck.loopStartSec >= MIN_LOOP_WINDOW_SEC
        ? deck.loopStartSec
        : 0;

    deck.looping = true;
    const seekAndFadeIn = () => {
      if (deck.token !== token || !this.isOpen) {
        deck.looping = false;
        return;
      }
      try {
        deck.el.currentTime = restartAt;
      } catch {
        // Ignore seek error
      }
      if (this.paused) {
        deck.el.pause();
        deck.looping = false;
        return;
      }
      const afterPlay = () => {
        if (deck.token !== token || !this.isOpen || this.paused) {
          deck.looping = false;
          return;
        }
        this.fadeDeck(deck, 0, deck.targetVolume, LOOP_FADE_MS, () => {
          if (deck.token === token) deck.looping = false;
        });
      };
      if (deck.el.paused) {
        void deck.el.play().then(afterPlay).catch(() => {
          deck.looping = false;
        });
      } else {
        afterPlay();
      }
    };

    if (!this.supportsVolumeControl) {
      seekAndFadeIn();
      return;
    }

    this.fadeDeck(deck, deck.el.volume, 0, LOOP_FADE_MS, seekAndFadeIn);
  }

  private finishOneShotClip(deck: AudioDeck) {
    if (deck.clipEnded) return;
    deck.clipEnded = true;
    const token = deck.token;
    const spec = this.currentSpec;
    const mood = this.currentMood;

    const done = () => {
      if (deck.token !== token || !this.isOpen) return;
      deck.el.pause();
      this.setDeckVolume(deck, 0);
      // Rest on a whisper-soft warm ambient pad after a short spoken vignette finishes
      if (spec && this.currentSpec?.key === spec.key) {
        this.usingAmbient = true;
        this.ambientLevel = 0.022;
        ambientAudio.setMood(mood);
        ambientAudio.setPlaying(!this.muted && !this.paused, false, {
          level: this.ambientLevel,
          fadeMs: 450,
        });
        this.emit({
          status: this.paused ? 'paused' : 'ambient',
        });
      }
    };

    if (deck.el.paused || !this.supportsVolumeControl) {
      this.cancelFade(deck);
      done();
    } else {
      this.fadeDeck(deck, deck.el.volume, 0, 220, done);
    }
  }

  private setDeckVolume(deck: AudioDeck, value: number) {
    if (!this.supportsVolumeControl) return;
    const clamped = Math.max(0, Math.min(1, value));
    try {
      deck.el.volume = clamped;
    } catch {
      // Ignore read-only volume errors
    }
  }

  private cancelFade(deck: AudioDeck) {
    if (deck.fadeRaf !== null) {
      window.cancelAnimationFrame(deck.fadeRaf);
      deck.fadeRaf = null;
    }
    deck.fadingOut = false;
  }

  private fadeDeck(
    deck: AudioDeck,
    from: number,
    to: number,
    durationMs: number,
    onDone?: () => void
  ) {
    this.cancelFade(deck);

    if (!this.supportsVolumeControl || durationMs <= 0) {
      this.setDeckVolume(deck, to);
      onDone?.();
      return;
    }

    const startVol = Math.max(0, Math.min(1, from));
    const endVol = Math.max(0, Math.min(1, to));
    const startTime = performance.now();
    deck.fadingOut = endVol === 0 && startVol > 0 && !deck.looping;
    this.setDeckVolume(deck, startVol);

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      this.setDeckVolume(deck, startVol + (endVol - startVol) * t);
      if (t < 1) {
        deck.fadeRaf = window.requestAnimationFrame(step);
      } else {
        deck.fadeRaf = null;
        deck.fadingOut = false;
        this.setDeckVolume(deck, endVol);
        onDone?.();
      }
    };

    deck.fadeRaf = window.requestAnimationFrame(step);
  }

  private fadeOutAndStop(deck: AudioDeck, durationMs = CROSSFADE_MS) {
    if (deck.el.paused && !deck.trackKey) {
      this.cancelFade(deck);
      return;
    }
    const token = ++deck.token;
    deck.looping = false;
    deck.starting = false;
    const finish = () => {
      if (deck.token !== token) return;
      deck.el.pause();
      deck.el.onended = null;
      deck.el.onerror = null;
      deck.trackKey = null;
      deck.resolved = null;
      deck.fadingOut = false;
      deck.clipEnded = false;
      this.setDeckVolume(deck, 0);
    };

    if (deck.el.paused || !this.supportsVolumeControl || durationMs <= 0) {
      this.cancelFade(deck);
      finish();
      return;
    }

    this.fadeDeck(deck, deck.el.volume, 0, durationMs, finish);
  }

  private unlockSingleDeck(deck: AudioDeck) {
    if (deck.unlocked || deck.trackKey) return;
    try {
      const silent = getSilentWav();
      const token = ++deck.token;
      deck.el.muted = true;
      this.setDeckVolume(deck, 0);
      deck.el.src = silent;
      deck.preloadedUrl = null;
      const p = deck.el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          deck.unlocked = true;
          if (deck.token === token && !deck.trackKey) {
            deck.el.pause();
            deck.el.currentTime = 0;
            deck.el.muted = this.muted;
          }
        }).catch(() => {
          if (deck.token === token && !deck.trackKey) {
            deck.el.muted = this.muted;
          }
        });
      } else {
        deck.unlocked = true;
      }
    } catch {
      // Ignore unlock errors
    }
  }

  /**
   * Must be called synchronously inside the user's click/tap handler
   * (e.g. "Assistir Retrospectiva" or Unmute) to unlock audio on iOS/Safari.
   * When `initialStory` is already cached, starts it right inside the gesture.
   */
  public unlock(initialStory?: StoryMeta) {
    if (typeof window === 'undefined') return;

    try {
      const nav = navigator as Navigator & {
        audioSession?: { type: string };
      };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore unsupported property
    }

    ambientAudio.unlock();

    const decks = this.ensureDecks();
    if (!decks) return;

    const initialMode = initialStory?.audio.mode ?? 'track';
    const isLocalInitial = initialMode === 'local' && Boolean(initialStory?.audio.localUrl);
    const cachedInitial =
      initialStory && initialMode === 'track'
        ? getCachedPreview(initialStory.audio.key)
        : null;

    if (initialStory && (cachedInitial || isLocalInitial)) {
      const primary = decks[this.activeIdx];
      const standby = decks[this.activeIdx === 0 ? 1 : 0];
      this.unlockSingleDeck(standby);
      if (!primary.trackKey) {
        this.isOpen = true;
        this.paused = false;
        void this.activateSpec(initialStory.audio, initialStory.mood, {
          paused: false,
          muted: this.muted,
          preferDeckIndex: this.activeIdx,
        });
        return;
      }
    }

    this.unlockSingleDeck(decks[0]);
    this.unlockSingleDeck(decks[1]);
  }

  public activateStory(
    story: StoryMeta,
    opts: {
      paused: boolean;
      muted: boolean;
      preferDeckIndex?: 0 | 1;
      forceRestart?: boolean;
    }
  ): Promise<void> {
    return this.activateSpec(story.audio, story.mood, opts);
  }

  public async activateSpec(
    spec: StoryAudioSpec,
    mood: StoryMood,
    opts: {
      paused: boolean;
      muted: boolean;
      preferDeckIndex?: 0 | 1;
      forceRestart?: boolean;
    }
  ): Promise<void> {
    const decks = this.ensureDecks();
    if (!decks) return;

    this.isOpen = true;
    this.paused = opts.paused;
    this.muted = opts.muted;
    this.currentSpec = spec;
    this.currentMood = mood;
    this.startMonitor();

    const mode = spec.mode ?? 'track';
    const fadeOutMs = spec.fadeOutMs ?? CROSSFADE_MS;

    // 1. Dramatic total silence (Story 24 — immediate 200ms fade-out)
    if (mode === 'silent') {
      this.requestId += 1;
      this.clearVignetteTimer();
      ambientAudio.stopVignette(fadeOutMs);
      this.fadeOutAndStop(decks[0], fadeOutMs);
      this.fadeOutAndStop(decks[1], fadeOutMs);
      this.usingAmbient = false;
      ambientAudio.setPlaying(false, false, { fadeMs: fadeOutMs });
      this.emit({
        status: 'silent',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm: 0,
        provider: null,
        autoplayBlocked: false,
      });
      return;
    }

    const active = decks[this.activeIdx];

    // 2. Seamless continuation across consecutive slides sharing the same key
    // (Stories 03–04, 12–16, 22–23, 25–26, or duplicate call right after unlock()).
    const isContinuable = mode === 'track' || mode === 'local';
    if (
      !opts.forceRestart &&
      isContinuable &&
      active.trackKey === spec.key &&
      (active.resolved || mode === 'local') &&
      !active.fadingOut &&
      !this.usingAmbient
    ) {
      const prevTarget = active.targetVolume;
      active.targetVolume = spec.volume;
      active.el.muted = this.muted;
      if (
        Math.abs(prevTarget - spec.volume) > 0.005 &&
        !this.paused &&
        !active.el.paused
      ) {
        this.fadeDeck(active, active.el.volume, spec.volume, CROSSFADE_MS);
      }
      this.emit({
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm: spec.bpm ?? 112,
        provider: active.resolved ? active.resolved.provider : 'local',
        status: this.paused
          ? 'paused'
          : this.snapshot.autoplayBlocked
            ? 'blocked'
            : active.el.paused
              ? 'loading'
              : 'playing',
      });
      if (
        !this.paused &&
        active.el.paused &&
        !active.starting &&
        !this.snapshot.autoplayBlocked
      ) {
        this.resumeActiveDeck();
      }
      return;
    }

    if (
      !opts.forceRestart &&
      mode === 'track' &&
      this.usingAmbient &&
      this.snapshot.trackKey === spec.key
    ) {
      ambientAudio.setMood(mood);
      ambientAudio.setPlaying(!this.muted && !this.paused, false, {
        level: this.ambientLevel,
      });
      return;
    }

    const reqId = ++this.requestId;
    this.clearVignetteTimer();
    ambientAudio.stopVignette(100);

    // 3. Custom user-attached audio override (Stories 18 & 19)
    const customUrl = this.getCustomAudio(spec.customStorageKey);
    if (customUrl) {
      await this.startAudioUrl(
        spec,
        mood,
        {
          url: customUrl,
          provider: 'custom',
          resolved: null,
          startSec: 0,
          endSec: null,
          loopEnabled: false,
          fadeInMs: 80,
          fadeOutMs,
        },
        reqId,
        opts.preferDeckIndex,
        true
      );
      return;
    }

    // 4. Bundled local MP3 audio file (Stories 07, 19, 24, 25–26)
    if (mode === 'local' && spec.localUrl) {
      await this.startAudioUrl(
        spec,
        mood,
        {
          url: spec.localUrl,
          provider: 'local',
          resolved: null,
          startSec: spec.localStartSec ?? 0,
          loopEndSec: spec.loopEndSec ?? null,
          endSec: null,
          loopEnabled: true,
          fadeInMs: 220,
          fadeOutMs,
        },
        reqId,
        opts.preferDeckIndex,
        true
      );
      return;
    }

    // 5. Synthesized editorial vignette (fallback for Story 18)
    if (mode === 'vignette') {
      this.playSynthesizedVignette(spec, mood, fadeOutMs);
      return;
    }

    // 5. Track or Podcast clip via iTunes / Deezer API
    const cached = getCachedPreview(spec.key);

    if (!cached) {
      if (active.trackKey && active.trackKey !== spec.key) {
        this.fadeOutAndStop(active, fadeOutMs);
      }
      if (this.usingAmbient) {
        this.usingAmbient = false;
        ambientAudio.setPlaying(false, false, { fadeMs: fadeOutMs });
      }
      this.emit({
        status: 'loading',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm: spec.bpm ?? 112,
        provider: null,
        autoplayBlocked: false,
      });
    }

    const resolved =
      cached ?? (await resolveTrackPreview(spec, { priority: 'high' }));

    if (reqId !== this.requestId || !this.isOpen) return;

    if (!resolved) {
      if (mode === 'podcast-clip' && spec.vignetteId) {
        this.playSynthesizedVignette(spec, mood, fadeOutMs);
      } else {
        this.activateAmbientFallback(spec, mood);
      }
      return;
    }

    const isPodcast = mode === 'podcast-clip' && resolved.provider === 'podcast';
    await this.startAudioUrl(
      spec,
      mood,
      {
        url: resolved.previewUrl,
        provider: resolved.provider,
        resolved,
        startSec: getSpecStartOffset(spec, resolved.provider),
        endSec: isPodcast ? spec.podcastClip?.endSec ?? null : null,
        loopEnabled: !isPodcast,
        fadeInMs: isPodcast ? 140 : CROSSFADE_MS,
        fadeOutMs,
      },
      reqId,
      opts.preferDeckIndex,
      false
    );
  }

  private playSynthesizedVignette(
    spec: StoryAudioSpec,
    mood: StoryMood,
    fadeOutMs: number
  ) {
    if (!this.isOpen) return;
    if (this.decks) {
      this.fadeOutAndStop(this.decks[0], fadeOutMs);
      this.fadeOutAndStop(this.decks[1], fadeOutMs);
    }
    this.clearVignetteTimer();
    this.usingAmbient = true;
    this.ambientLevel = 0.022;
    ambientAudio.setMood(mood);

    if (!this.muted && !this.paused && spec.vignetteId) {
      ambientAudio.setPlaying(false, true);
      const durMs = ambientAudio.playVignette(spec.vignetteId);
      this.emit({
        status: 'playing',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm: spec.bpm ?? 100,
        provider: 'vignette',
        autoplayBlocked: false,
      });
      this.vignetteTimer = window.setTimeout(() => {
        if (!this.isOpen || this.currentSpec?.key !== spec.key) return;
        ambientAudio.setPlaying(!this.muted && !this.paused, false, {
          level: this.ambientLevel,
          fadeMs: 400,
        });
        this.emit({ status: this.paused ? 'paused' : 'ambient' });
      }, Math.max(400, durMs));
      return;
    }

    ambientAudio.setPlaying(!this.muted && !this.paused, false, {
      level: this.ambientLevel,
    });
    this.emit({
      status: this.paused ? 'paused' : 'ambient',
      trackKey: spec.key,
      title: spec.displayTitle,
      artist: spec.displayArtist,
      bpm: spec.bpm ?? 100,
      provider: 'vignette',
      autoplayBlocked: false,
    });
  }

  private applySeekWhenReady(
    deck: AudioDeck,
    desiredSec: number,
    token: number
  ): Promise<void> {
    if (desiredSec <= 0.01) {
      if (deck.el.readyState >= 1 && deck.el.currentTime > 0.05) {
        try {
          deck.el.currentTime = 0;
        } catch {
          // Ignore
        }
      }
      return Promise.resolve();
    }

    const doSeek = () => {
      const dur = deck.el.duration;
      const safe =
        Number.isFinite(dur) && dur > 4
          ? Math.min(desiredSec, Math.max(0, dur - 3.5))
          : desiredSec;
      if (Math.abs(deck.el.currentTime - safe) > 0.18) {
        try {
          deck.el.currentTime = safe;
        } catch {
          // Ignore
        }
      }
      deck.loopStartSec =
        Number.isFinite(dur) && dur - safe >= MIN_LOOP_WINDOW_SEC ? safe : 0;
    };

    if (deck.el.readyState >= 1) {
      doSeek();
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        deck.el.removeEventListener('loadedmetadata', onMeta);
        deck.el.removeEventListener('error', onErr);
        resolve();
      };
      const onMeta = () => {
        if (deck.token === token) doSeek();
        finish();
      };
      const onErr = () => finish();
      const timer = window.setTimeout(finish, 4500);
      deck.el.addEventListener('loadedmetadata', onMeta, { once: true });
      deck.el.addEventListener('error', onErr, { once: true });
    });
  }

  private async startAudioUrl(
    spec: StoryAudioSpec,
    mood: StoryMood,
    cfg: {
      url: string;
      provider: Exclude<StoryAudioProvider, null | 'ambient' | 'vignette'>;
      resolved: ResolvedTrack | null;
      startSec: number;
      loopEndSec?: number | null;
      endSec: number | null;
      loopEnabled: boolean;
      fadeInMs: number;
      fadeOutMs: number;
    },
    reqId: number,
    preferDeckIndex?: 0 | 1,
    isRetry = false
  ): Promise<void> {
    const decks = this.ensureDecks();
    if (!decks || reqId !== this.requestId || !this.isOpen) return;

    const currentActive = decks[this.activeIdx];
    const otherIdx: 0 | 1 = this.activeIdx === 0 ? 1 : 0;
    let incomingIdx: 0 | 1;
    if (preferDeckIndex !== undefined && !decks[preferDeckIndex].trackKey) {
      incomingIdx = preferDeckIndex;
    } else if (currentActive.trackKey) {
      incomingIdx = otherIdx;
    } else if (
      !decks[otherIdx].trackKey &&
      decks[otherIdx].preloadedUrl === cfg.url
    ) {
      incomingIdx = otherIdx;
    } else {
      incomingIdx = this.activeIdx;
    }
    const outgoingIdx: 0 | 1 = incomingIdx === 0 ? 1 : 0;
    const incoming = decks[incomingIdx];
    const outgoing = decks[outgoingIdx];

    const usePreloaded =
      incoming.preloadedUrl === cfg.url &&
      (incoming.el.getAttribute('src') === cfg.url || incoming.el.src === cfg.url);

    this.cancelFade(incoming);
    if (!usePreloaded) {
      incoming.el.pause();
    }
    const token = ++incoming.token;

    incoming.trackKey = spec.key;
    incoming.resolved = cfg.resolved;
    incoming.targetVolume = spec.volume;
    incoming.startSec = cfg.startSec;
    incoming.loopStartSec = cfg.startSec;
    incoming.loopEndSec = cfg.loopEndSec ?? null;
    incoming.endSec = cfg.endSec;
    incoming.loopEnabled = cfg.loopEnabled;
    incoming.looping = false;
    incoming.clipEnded = false;
    incoming.el.loop = false;
    incoming.el.muted = this.muted;
    this.setDeckVolume(incoming, 0);

    if (!usePreloaded) {
      incoming.el.src = cfg.url;
      incoming.preloadedUrl = cfg.url;
      incoming.el.load();
    }

    let failureHandled = false;
    const triggerFailure = () => {
      if (
        failureHandled ||
        incoming.token !== token ||
        reqId !== this.requestId ||
        !this.isOpen
      ) {
        return;
      }
      failureHandled = true;
      incoming.starting = false;
      incoming.el.onerror = null;
      incoming.el.onended = null;
      incoming.el.pause();
      incoming.trackKey = null;
      incoming.resolved = null;
      incoming.preloadedUrl = null;
      if (cfg.resolved) {
        void this.handlePlaybackFailure(spec, mood, cfg.resolved, reqId, isRetry);
      } else if (spec.vignetteId) {
        this.playSynthesizedVignette(spec, mood, cfg.fadeOutMs);
      } else {
        this.activateAmbientFallback(spec, mood);
      }
    };

    incoming.el.onerror = triggerFailure;
    incoming.el.onended = () => {
      if (incoming.token !== token || !this.isOpen) return;
      if (incoming.loopEnabled && !this.paused) {
        this.performSmoothLoop(incoming);
      } else if (!incoming.loopEnabled) {
        this.finishOneShotClip(incoming);
      }
    };

    this.activeIdx = incomingIdx;

    if (this.usingAmbient) {
      this.usingAmbient = false;
      ambientAudio.setPlaying(false, false, { fadeMs: cfg.fadeOutMs });
    }

    const bpm = spec.bpm ?? 112;

    if (this.paused) {
      this.fadeOutAndStop(outgoing, 0);
      void this.applySeekWhenReady(incoming, cfg.startSec, token);
      this.emit({
        status: 'paused',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm,
        provider: cfg.provider,
        autoplayBlocked: false,
      });
      return;
    }

    if (incoming.el.readyState < 2) {
      if (outgoing.trackKey && !outgoing.fadingOut) {
        this.fadeOutAndStop(outgoing, cfg.fadeOutMs);
      }
      this.emit({
        status: 'loading',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm,
        provider: cfg.provider,
      });
    }

    incoming.starting = true;

    // Position right at the chorus/hook before fading in so we never flash 0:00.
    // If the deck is not yet unlocked (first tap on iOS Safari), invoke play()
    // synchronously inside the user gesture and seek as soon as metadata arrives.
    let seekPendingAfterPlay = false;
    if (cfg.startSec > 0.01 && incoming.el.readyState >= 1) {
      void this.applySeekWhenReady(incoming, cfg.startSec, token);
    } else if (cfg.startSec > 0.01 && incoming.el.readyState < 1) {
      if (incoming.unlocked) {
        await this.applySeekWhenReady(incoming, cfg.startSec, token);
        if (incoming.token !== token || reqId !== this.requestId || !this.isOpen) {
          return;
        }
        if (this.paused) {
          incoming.starting = false;
          this.emit({ status: 'paused' });
          return;
        }
      } else {
        seekPendingAfterPlay = true;
        incoming.el.muted = true;
        void this.applySeekWhenReady(incoming, cfg.startSec, token);
      }
    } else if (usePreloaded && incoming.el.currentTime > 0.05) {
      try {
        incoming.el.currentTime = 0;
      } catch {
        // Ignore
      }
    }

    try {
      await incoming.el.play();
    } catch (err) {
      if (incoming.token === token) {
        incoming.starting = false;
      }
      if (incoming.token !== token || reqId !== this.requestId || !this.isOpen) {
        return;
      }
      const errName = (err as { name?: string } | null)?.name;
      if (errName === 'AbortError') {
        if (this.paused) this.emit({ status: 'paused' });
        return;
      }
      if (errName === 'NotAllowedError') {
        this.fadeOutAndStop(outgoing, cfg.fadeOutMs);
        this.emit({
          status: 'blocked',
          trackKey: spec.key,
          title: spec.displayTitle,
          artist: spec.displayArtist,
          bpm,
          provider: cfg.provider,
          autoplayBlocked: true,
        });
        return;
      }
      triggerFailure();
      return;
    }

    if (incoming.token === token) {
      incoming.starting = false;
    }
    if (incoming.token !== token || reqId !== this.requestId || !this.isOpen) {
      incoming.el.pause();
      return;
    }

    // Double-check seek if browser ignored pre-play seek or we started synchronously for Safari
    if (
      (seekPendingAfterPlay || cfg.startSec > 0.2) &&
      incoming.el.currentTime < cfg.startSec - 0.5
    ) {
      await this.applySeekWhenReady(incoming, cfg.startSec, token);
      if (incoming.token !== token || reqId !== this.requestId || !this.isOpen) {
        incoming.el.pause();
        return;
      }
    }
    incoming.el.muted = this.muted;

    incoming.unlocked = true;

    if (this.paused) {
      incoming.el.pause();
      this.fadeOutAndStop(outgoing, 0);
      this.emit({
        status: 'paused',
        trackKey: spec.key,
        title: spec.displayTitle,
        artist: spec.displayArtist,
        bpm,
        provider: cfg.provider,
        autoplayBlocked: false,
      });
      return;
    }

    // Simultaneous 250ms crossfade
    if (outgoing.trackKey && !outgoing.fadingOut) {
      this.fadeOutAndStop(outgoing, cfg.fadeOutMs);
    }
    this.fadeDeck(incoming, 0, spec.volume, cfg.fadeInMs);

    this.emit({
      status: 'playing',
      trackKey: spec.key,
      title: spec.displayTitle,
      artist: spec.displayArtist,
      bpm,
      provider: cfg.provider,
      autoplayBlocked: false,
    });
  }

  private async handlePlaybackFailure(
    spec: StoryAudioSpec,
    mood: StoryMood,
    failed: ResolvedTrack,
    reqId: number,
    alreadyRetried: boolean
  ) {
    if (reqId !== this.requestId || !this.isOpen) return;

    invalidatePreview(spec.key, failed.provider);

    if (failed.provider === 'podcast') {
      if (spec.vignetteId) {
        this.playSynthesizedVignette(spec, mood, CROSSFADE_MS);
      } else {
        this.activateAmbientFallback(spec, mood);
      }
      return;
    }

    if (!alreadyRetried) {
      const alternate = await resolveTrackPreview(spec, {
        excludeProvider: failed.provider === 'itunes' ? 'itunes' : undefined,
        priority: 'high',
        skipCache: true,
      });

      if (reqId !== this.requestId || !this.isOpen) return;

      if (alternate && alternate.previewUrl !== failed.previewUrl) {
        await this.startAudioUrl(
          spec,
          mood,
          {
            url: alternate.previewUrl,
            provider: alternate.provider,
            resolved: alternate,
            startSec: getSpecStartOffset(spec, alternate.provider),
            endSec: null,
            loopEnabled: true,
            fadeInMs: CROSSFADE_MS,
            fadeOutMs: CROSSFADE_MS,
          },
          reqId,
          undefined,
          true
        );
        return;
      }
    }

    this.activateAmbientFallback(spec, mood);
  }

  private activateAmbientFallback(spec: StoryAudioSpec, mood: StoryMood) {
    if (!this.isOpen) return;
    if (this.decks) {
      this.fadeOutAndStop(this.decks[0], CROSSFADE_MS);
      this.fadeOutAndStop(this.decks[1], CROSSFADE_MS);
    }
    this.usingAmbient = true;
    this.ambientLevel = 0.04;
    ambientAudio.setMood(mood);
    ambientAudio.setPlaying(!this.muted && !this.paused, false, {
      level: this.ambientLevel,
    });
    this.emit({
      status: this.paused ? 'paused' : 'ambient',
      trackKey: spec.key,
      title: spec.displayTitle,
      artist: spec.displayArtist,
      bpm: spec.bpm ?? 92,
      provider: 'ambient',
      autoplayBlocked: false,
    });
  }

  private resumeActiveDeck() {
    if (!this.decks || !this.isOpen || this.paused) return;
    const active = this.decks[this.activeIdx];
    if (!active.trackKey || active.starting || active.clipEnded) return;

    const token = active.token;
    const wasAtStart = Math.abs(active.el.currentTime - active.startSec) < 0.08;
    active.el.muted = this.muted;
    const startVol = wasAtStart
      ? 0
      : Math.min(active.el.volume, active.targetVolume);
    this.setDeckVolume(active, startVol);
    active.starting = true;

    void active.el
      .play()
      .then(() => {
        if (active.token === token) active.starting = false;
        if (active.token !== token || !this.isOpen) {
          active.el.pause();
          return;
        }
        active.unlocked = true;
        if (this.paused) {
          active.el.pause();
          return;
        }
        this.fadeDeck(
          active,
          startVol,
          active.targetVolume,
          wasAtStart ? CROSSFADE_MS : RESUME_RAMP_MS
        );
        this.emit({ status: 'playing', autoplayBlocked: false });
      })
      .catch((err: { name?: string }) => {
        if (active.token === token) active.starting = false;
        if (active.token !== token || !this.isOpen) return;
        if (err?.name === 'NotAllowedError') {
          this.emit({ status: 'blocked', autoplayBlocked: true });
        }
      });
  }

  /**
   * Immediately pauses the active <audio> (preserving exact currentTime)
   * or resumes from the exact second where it stopped.
   */
  public setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;

    if (!this.isOpen) return;
    if (this.currentSpec?.mode === 'silent') return;

    if (paused) {
      this.clearVignetteTimer();
      ambientAudio.stopVignette(40);
      if (this.decks) {
        const active = this.decks[this.activeIdx];
        const standby = this.decks[this.activeIdx === 0 ? 1 : 0];
        this.cancelFade(active);
        active.looping = false;
        active.el.pause();
        if (standby.trackKey || standby.fadingOut) {
          this.cancelFade(standby);
          standby.el.pause();
          standby.trackKey = null;
          standby.resolved = null;
        }
      }
      if (this.usingAmbient) {
        ambientAudio.setPlaying(false, true);
      }
      if (
        this.snapshot.status === 'playing' ||
        this.snapshot.status === 'ambient'
      ) {
        this.emit({ status: 'paused' });
      }
      return;
    }

    if (this.usingAmbient) {
      ambientAudio.setPlaying(!this.muted, false, { level: this.ambientLevel });
      this.emit({ status: 'ambient' });
      return;
    }

    this.resumeActiveDeck();
  }

  public setMuted(muted: boolean, fromUserGesture = false) {
    this.muted = muted;

    if (this.decks) {
      this.decks[0].el.muted = muted;
      this.decks[1].el.muted = muted;
    }

    if (muted) {
      ambientAudio.stopVignette(40);
    }

    if (!muted && fromUserGesture) {
      ambientAudio.unlock();
      if (this.decks) {
        const standby = this.decks[this.activeIdx === 0 ? 1 : 0];
        this.unlockSingleDeck(standby);
      }
      if (this.snapshot.autoplayBlocked) {
        this.emit({ autoplayBlocked: false });
      }
      if (
        this.isOpen &&
        !this.paused &&
        !this.usingAmbient &&
        this.currentSpec?.mode !== 'silent'
      ) {
        const active = this.decks?.[this.activeIdx];
        if (active && active.trackKey && active.el.paused && !active.clipEnded) {
          this.resumeActiveDeck();
        } else if ((!active || !active.trackKey) && this.currentSpec) {
          void this.activateSpec(this.currentSpec, this.currentMood, {
            paused: false,
            muted: false,
          });
        }
      }
    }

    if (this.usingAmbient && this.isOpen && this.currentSpec?.mode !== 'silent') {
      ambientAudio.setPlaying(!muted && !this.paused, false, {
        level: this.ambientLevel,
      });
    }
  }

  /**
   * Replays the current track/clip/vignette from its cue point (used by Story 18/19 replay).
   */
  public replayCurrent() {
    if (!this.isOpen || !this.currentSpec) return;
    ambientAudio.unlock();
    void this.activateSpec(this.currentSpec, this.currentMood, {
      paused: false,
      muted: this.muted,
      forceRestart: true,
    });
  }

  private clearPrefetchTimers() {
    this.prefetchTimers.forEach((id) => window.clearTimeout(id));
    this.prefetchTimers = [];
  }

  /**
   * Gently resolves upcoming audio specs (spaced to respect iTunes rate limits)
   * and buffers the immediate next distinct track on the idle standby <audio> deck
   * (pre-seeking to its chorus/hook offset) for an instant 250ms crossfade.
   */
  public prefetchSpecs(
    specs: StoryAudioSpec[],
    immediateNext?: StoryAudioSpec
  ) {
    if (typeof window === 'undefined') return;
    this.clearPrefetchTimers();

    const seen = new Set<string>();
    const unique = specs.filter((spec) => {
      const mode = spec.mode ?? 'track';
      if (mode === 'silent' || mode === 'vignette') return false;
      if (seen.has(spec.key)) return false;
      seen.add(spec.key);
      return true;
    });

    unique.forEach((spec, idx) => {
      const isLocal = spec.mode === 'local' && Boolean(spec.localUrl);
      const delay = isLocal ? 200 : idx === 0 ? 320 : 320 + idx * 550;
      const timer = window.setTimeout(async () => {
        let previewUrl: string | null = null;
        let offset = 0;

        if (isLocal && spec.localUrl) {
          previewUrl = spec.localUrl;
          offset = spec.localStartSec ?? 0;
        } else {
          const resolved = await resolveTrackPreview(spec, { priority: 'low' });
          if (!resolved || resolved.provider === 'podcast') return;
          previewUrl = resolved.previewUrl;
          offset = getSpecStartOffset(spec, resolved.provider);
        }

        if (
          !previewUrl ||
          !this.isOpen ||
          !this.decks ||
          !immediateNext ||
          immediateNext.key !== spec.key
        ) {
          return;
        }
        const active = this.decks[this.activeIdx];
        const standby = this.decks[this.activeIdx === 0 ? 1 : 0];
        if (
          active.trackKey !== spec.key &&
          !standby.trackKey &&
          !standby.fadingOut &&
          standby.el.paused &&
          standby.preloadedUrl !== previewUrl
        ) {
          const token = ++standby.token;
          standby.el.onerror = null;
          standby.el.onended = null;
          standby.el.muted = this.muted;
          this.setDeckVolume(standby, 0);
          standby.el.src = previewUrl;
          standby.preloadedUrl = previewUrl;
          standby.el.load();
          if (offset > 0.01) {
            void this.applySeekWhenReady(standby, offset, token);
          }
        }
      }, delay);
      this.prefetchTimers.push(timer);
    });
  }

  /**
   * Quietly resolves a single track (used once after preloader finishes for Story 01).
   */
  public warmTrack(story: StoryMeta) {
    if (typeof window === 'undefined') return;
    void resolveTrackPreview(story.audio, { priority: 'low' });
  }

  public stop() {
    this.isOpen = false;
    this.requestId += 1;
    this.currentSpec = null;
    this.clearPrefetchTimers();
    this.clearVignetteTimer();
    this.stopMonitor();
    ambientAudio.stopVignette(100);

    if (this.decks) {
      this.fadeOutAndStop(this.decks[0], CROSSFADE_MS);
      this.fadeOutAndStop(this.decks[1], CROSSFADE_MS);
    }

    this.usingAmbient = false;
    ambientAudio.setPlaying(false, false, { fadeMs: CROSSFADE_MS });

    this.emit(INITIAL_SNAPSHOT);
  }
}

export const storyAudio = new StoryAudioEngine();
