import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  STORIES,
  WRAPPED_RANKING,
  type StoryAudioSpec,
} from '../../data/eventData';
import {
  storyAudio,
  type StoryAudioStatus,
} from '../../utils/storyAudioEngine';
import { CINE_EASE, ParallaxProvider } from './StoryMotion';
import { StorySlideContent } from './StorySlideContent';
import { cn } from '../../utils/cn';

const FACIAL_STORAGE_KEY = 'rn-off-duty-2026-facial';
const TOTAL_STORIES = STORIES.length;

/** Desktop/tablet framing from 768px wide; below that the player stays fullscreen. */
const DESKTOP_STORY_QUERY = '(min-width: 768px)';
/**
 * Logical width (px) of the desktop 9:14 canvas before it is uniformly scaled.
 * The canvas height works out to ~740 logical px, which preserves the vertical
 * breathing room of the original 9:16 composition while the surrounding frame
 * grows to min(92vh, 960px). Every internal element (titles, captions, photos,
 * audio badge, "Próximo" button) scales together with this canvas.
 */
const DESKTOP_CANVAS_WIDTH = 470;

const subscribeAudio = (cb: () => void) => storyAudio.subscribe(cb);
const getAudioSnapshot = () => storyAudio.getSnapshot();

interface SoundtrackBadgeProps {
  isLightChrome: boolean;
  title: string;
  artist?: string;
  bpm: number;
  tooltip: string;
  status: StoryAudioStatus;
  provider: string | null;
  muted: boolean;
  paused: boolean;
  autoplayBlocked: boolean;
  onToggleMute: () => void;
}

function SoundtrackBadge({
  isLightChrome,
  title,
  artist,
  bpm,
  tooltip,
  status,
  provider,
  muted,
  paused,
  autoplayBlocked,
  onToggleMute,
}: SoundtrackBadgeProps) {
  const viewportRef = useRef<HTMLSpanElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const [overflows, setOverflows] = useState(false);

  const isSilent = status === 'silent';
  const labelKey = `${title}|${artist ?? ''}|${autoplayBlocked ? 'b' : ''}|${isSilent ? 's' : ''}`;

  useEffect(() => {
    const check = () => {
      const vp = viewportRef.current;
      const ms = measureRef.current;
      if (!vp || !ms) return;
      setOverflows(ms.scrollWidth > vp.clientWidth + 2);
    };

    check();
    const raf = window.requestAnimationFrame(check);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && viewportRef.current) {
      ro = new ResizeObserver(check);
      ro.observe(viewportRef.current);
    }
    if (document.fonts?.ready) {
      void document.fonts.ready.then(check);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [labelKey]);

  const accentBar = isLightChrome ? 'bg-[#E9D5B8]' : 'bg-[#5D1E20]';
  const accentIcon = isLightChrome ? 'text-[#E9D5B8]' : 'text-[#5D1E20]';
  const isLoading = !muted && !paused && !isSilent && status === 'loading';
  const isWavePaused = paused || (status !== 'playing' && status !== 'ambient');
  const beatSec = bpm > 0 ? Math.max(0.32, Math.min(0.95, 60 / bpm)) : 0.52;

  const renderLabel = () => (
    <>
      <span className={cn('font-medium', isSilent && 'opacity-70 italic font-editorial text-[11.5px]')}>
        {title}
      </span>
      {artist && !isSilent && <span className="opacity-72"> – {artist}</span>}
      {autoplayBlocked && !isSilent && (
        <span className="opacity-80"> • Toque p/ ouvir</span>
      )}
    </>
  );

  return (
    <button
      type="button"
      data-testid="story-audio-badge"
      data-audio-status={status}
      data-audio-provider={provider ?? ''}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (e.detail > 0) e.currentTarget.blur();
        if (!isSilent) onToggleMute();
      }}
      title={tooltip}
      aria-label={tooltip}
      className={cn(
        'pointer-events-auto min-w-0 max-w-full inline-flex items-center gap-2 h-8 px-3 rounded-full border backdrop-blur-md text-[10px] leading-none transition-colors overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-current/50',
        isSilent ? 'cursor-default opacity-70' : 'cursor-pointer',
        isLightChrome
          ? 'bg-[#141D2B]/62 border-[#FAF7F2]/22 text-[#FAF7F2]/95 hover:border-[#E9D5B8]/55'
          : 'bg-[#FAF7F2]/88 border-[#5D1E20]/22 text-[#1E2A3E]/92 hover:border-[#5D1E20]/50'
      )}
    >
      {/* Tempo-reactive 5-bar minimalist equalizer / loading / muted / silent */}
      {isSilent ? (
        <span className="flex items-center gap-[2px] h-2.5 w-4 shrink-0" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={cn('w-[1.6px] h-[2px] rounded-full opacity-55', accentBar)} />
          ))}
        </span>
      ) : muted ? (
        <VolumeX className={cn('w-3 h-3 shrink-0 opacity-85', accentIcon)} aria-hidden="true" />
      ) : isLoading ? (
        <Loader2 className={cn('w-3 h-3 shrink-0 animate-spin', accentIcon)} aria-hidden="true" />
      ) : (
        <span
          className="flex items-end gap-[1.5px] h-2.5 w-4 shrink-0"
          style={{ '--eq-beat': `${beatSec.toFixed(2)}s` } as React.CSSProperties}
          aria-hidden="true"
        >
          <span className={cn('w-[1.6px] h-full rounded-full eq-1', accentBar, isWavePaused && 'eq-paused opacity-55')} />
          <span className={cn('w-[1.6px] h-full rounded-full eq-2', accentBar, isWavePaused && 'eq-paused opacity-55')} />
          <span className={cn('w-[1.6px] h-full rounded-full eq-3', accentBar, isWavePaused && 'eq-paused opacity-55')} />
          <span className={cn('w-[1.6px] h-full rounded-full eq-4', accentBar, isWavePaused && 'eq-paused opacity-55')} />
          <span className={cn('w-[1.6px] h-full rounded-full eq-5', accentBar, isWavePaused && 'eq-paused opacity-55')} />
        </span>
      )}

      {/* Label viewport (seamless marquee only when content overflows available pill width) */}
      <span
        ref={viewportRef}
        className={cn(
          'relative min-w-0 whitespace-nowrap tracking-[0.03em] py-[1px]',
          overflows ? 'badge-marquee-mask' : 'truncate'
        )}
      >
        <span
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap"
        >
          {renderLabel()}
        </span>

        {overflows ? (
          <span
            key={labelKey}
            className={cn('badge-marquee-track', paused && 'eq-paused')}
          >
            <span className="pl-1.5 pr-8">{renderLabel()}</span>
            <span aria-hidden="true" className="pl-1.5 pr-8">
              {renderLabel()}
            </span>
          </span>
        ) : (
          <span className="block truncate">{renderLabel()}</span>
        )}
      </span>
    </button>
  );
}

interface StoriesPlayerProps {
  isOpen: boolean;
  initialIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

function clampIndex(idx: number): number {
  return Math.max(0, Math.min(TOTAL_STORIES - 1, idx));
}

export function StoriesPlayer({
  isOpen,
  initialIndex,
  onClose,
  onIndexChange,
}: StoriesPlayerProps) {
  const [prevOpen, setPrevOpen] = useState(isOpen);
  const [index, setIndex] = useState(() => clampIndex(initialIndex));
  const [manualPaused, setManualPaused] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [chromeOverride, setChromeOverride] = useState<'light' | 'dark' | null>(null);
  const [dynamicSpecKey, setDynamicSpecKey] = useState<string | null>(null);
  const [isDesktopStage, setIsDesktopStage] = useState(false);
  const [stageScale, setStageScale] = useState(1);
  const surfaceRef = useRef<HTMLDivElement | null>(null);

  const audioState = useSyncExternalStore(
    subscribeAudio,
    getAudioSnapshot,
    getAudioSnapshot
  );

  // Spring-smoothed normalized parallax coordinates (-1..1)
  const rawPx = useMotionValue(0);
  const rawPy = useMotionValue(0);
  const px = useSpring(rawPx, { stiffness: 140, damping: 22, mass: 0.4 });
  const py = useSpring(rawPy, { stiffness: 140, damping: 22, mass: 0.4 });

  // Synchronize slide index on open before effects execute
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setIndex(clampIndex(initialIndex));
      setManualPaused(false);
      setHoldPaused(false);
      setDragY(0);
      setIsDragging(false);
      setChromeOverride(null);
      setDynamicSpecKey(null);
    }
  }

  const [facialPhoto, setFacialPhoto] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(FACIAL_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pointerStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    id: number;
    holdTimer: number | null;
    wasLongPress: boolean;
    moved: boolean;
  } | null>(null);

  const story = STORIES[index] ?? STORIES[0];
  const isLastStory = index === TOTAL_STORIES - 1;
  const isPaused = manualPaused || holdPaused || isDragging;
  const effectiveMuted = muted || audioState.autoplayBlocked;
  const activeChrome = chromeOverride ?? story.chrome;
  const isLightChrome = activeChrome === 'light';

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const activeStoryIdRef = useRef(story.id);
  activeStoryIdRef.current = story.id;

  // Stop audio & reset parallax when closing
  useEffect(() => {
    if (!isOpen) {
      storyAudio.stop();
      rawPx.set(0);
      rawPy.set(0);
    }
  }, [isOpen, rawPx, rawPy]);

  // Subtle mobile device-tilt parallax (when supported without intrusive prompts)
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onOrient = (e: DeviceOrientationEvent) => {
      if (isPausedRef.current || e.gamma === null || e.beta === null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 24));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 24));
      rawPx.set(nx);
      rawPy.set(ny);
    };

    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [isOpen, rawPx, rawPy]);

  // Notify parent of viewed story index
  useEffect(() => {
    if (!isOpen) return;
    onIndexChange(index);
  }, [isOpen, index, onIndexChange]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Measure the player surface and keep the desktop 9:14 canvas uniformly scaled.
  // On mobile (< 768px) the stage stays 1:1 and fullscreen, exactly as before.
  useLayoutEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const mq = window.matchMedia(DESKTOP_STORY_QUERY);
    const surface = surfaceRef.current;
    if (!surface) return;

    const measure = () => {
      if (!mq.matches) {
        setIsDesktopStage(false);
        setStageScale(1);
        return;
      }
      const physicalWidth = surface.clientWidth;
      if (!physicalWidth) return;
      const nextScale = physicalWidth / DESKTOP_CANVAS_WIDTH;
      if (!Number.isFinite(nextScale) || nextScale <= 0) return;
      setIsDesktopStage(true);
      setStageScale(nextScale);
    };

    measure();

    // Safety net: re-measure on the next frame in case the surface only becomes
    // measurable after layout/fonts settle.
    let raf = window.requestAnimationFrame(measure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(surface);
    }
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', measure);
    } else {
      mq.addListener(measure);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', measure);
      } else {
        mq.removeListener(measure);
      }
    };
  }, [isOpen]);

  // Pause story + audio if the user switches tabs or locks the phone
  useEffect(() => {
    if (!isOpen) return;
    const onVisibility = () => {
      if (document.hidden) {
        setManualPaused(true);
        storyAudio.setPaused(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isOpen]);

  // Preload upcoming 2 slides' images
  useEffect(() => {
    if (!isOpen) return;
    const nextSlides = [STORIES[index + 1], STORIES[index + 2]].filter(Boolean);
    nextSlides.forEach((s) => {
      s.preloadImages?.forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    });
  }, [isOpen, index]);

  // Activate the soundtrack for the current story and gently prefetch upcoming specs
  useEffect(() => {
    if (!isOpen) return;
    const current = STORIES[index] ?? STORIES[0];
    setDynamicSpecKey(current.audio.key);
    void storyAudio.activateStory(current, {
      paused: isPausedRef.current,
      muted: mutedRef.current,
    });

    const specsToPrefetch: StoryAudioSpec[] = [];
    let immediateNext: StoryAudioSpec | undefined;

    if (current.id === 21) {
      // Prefetch remaining Wrapped 4º -> 1º tracks immediately so reveals crossfade cleanly
      WRAPPED_RANKING.slice(1).forEach((item) => specsToPrefetch.push(item.audio));
      immediateNext = WRAPPED_RANKING[1]?.audio;
      if (STORIES[index + 1]) specsToPrefetch.push(STORIES[index + 1].audio);
    } else {
      // Find the next distinct upcoming audio spec (skipping shared-key continuation slides)
      for (let i = index + 1; i < Math.min(TOTAL_STORIES, index + 4); i++) {
        const s = STORIES[i];
        const nextMode = s.audio.mode ?? 'track';
        if (s.audio.key !== current.audio.key && nextMode !== 'silent') {
          if (!immediateNext && (nextMode === 'track' || nextMode === 'local')) {
            immediateNext = s.audio;
          }
          specsToPrefetch.push(s.audio);
        }
      }
      // Warm Wrapped ranking tracks when approaching Story 21
      if (current.id === 19 || current.id === 20) {
        WRAPPED_RANKING.forEach((item) => specsToPrefetch.push(item.audio));
      }
      if (STORIES[index - 1] && STORIES[index - 1].audio.key !== current.audio.key) {
        specsToPrefetch.push(STORIES[index - 1].audio);
      }
    }

    storyAudio.prefetchSpecs(specsToPrefetch, immediateNext);
  }, [isOpen, index]);

  // Keep <audio> pause/resume strictly synchronized with story pause state
  useEffect(() => {
    if (!isOpen) return;
    storyAudio.setPaused(isPaused);
  }, [isOpen, isPaused]);

  // Keep <audio> mute state synchronized
  useEffect(() => {
    if (!isOpen) return;
    storyAudio.setMuted(muted, false);
  }, [isOpen, muted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => storyAudio.stop();
  }, []);

  // Sync Story 03 silent looping video playback with pause state
  useEffect(() => {
    if (!isOpen || !story.isVideo) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    if (isPaused) {
      v.pause();
    } else {
      void v.play().catch(() => {});
    }
  }, [isOpen, story.isVideo, index, isPaused]);

  const handleSelectDynamicAudio = useCallback(
    (spec: StoryAudioSpec, forceRestart = false) => {
      if (activeStoryIdRef.current !== 21) return;
      setDynamicSpecKey(spec.key);
      void storyAudio.activateSpec(spec, 'upbeat', {
        paused: isPausedRef.current,
        muted: mutedRef.current,
        forceRestart,
      });
      // Buffer the next Wrapped rank on the standby deck
      const posIdx = WRAPPED_RANKING.findIndex((r) => r.audio.key === spec.key);
      if (posIdx >= 0 && posIdx < WRAPPED_RANKING.length - 1) {
        const nextSpec = WRAPPED_RANKING[posIdx + 1].audio;
        storyAudio.prefetchSpecs(
          WRAPPED_RANKING.slice(posIdx + 1).map((r) => r.audio),
          nextSpec
        );
      } else if (posIdx === WRAPPED_RANKING.length - 1 && STORIES[21]) {
        storyAudio.prefetchSpecs([STORIES[21].audio], STORIES[21].audio);
      }
    },
    []
  );

  const handleReplayVignette = useCallback(() => {
    if (muted || audioState.autoplayBlocked) {
      setMuted(false);
      storyAudio.setMuted(false, true);
    }
    if (manualPaused) {
      setManualPaused(false);
    }
    storyAudio.replayCurrent();
  }, [muted, audioState.autoplayBlocked, manualPaused]);

  const toggleMute = useCallback(() => {
    const nextMuted = effectiveMuted ? false : true;
    setMuted(nextMuted);
    storyAudio.setMuted(nextMuted, true);
  }, [effectiveMuted]);

  const toggleManualPause = useCallback(() => {
    const next = !manualPaused;
    setManualPaused(next);
    storyAudio.setPaused(next || holdPaused || isDragging);
  }, [manualPaused, holdPaused, isDragging]);

  const goTo = useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      const clamped = clampIndex(nextIdx);
      if (clamped === index) return;
      setDirection(dir);
      setChromeOverride(null);
      setIndex(clamped);
    },
    [index]
  );

  const goNext = useCallback(() => {
    if (index < TOTAL_STORIES - 1) {
      goTo(index + 1, 1);
    }
  }, [index, goTo]);

  const goPrev = useCallback(() => {
    if (index > 0) {
      goTo(index - 1, -1);
    }
  }, [index, goTo]);

  // Keyboard navigation (desktop/tablet)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleManualPause();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, goNext, goPrev, toggleManualPause, toggleMute, onClose]);

  const handleFacialPhotoChange = useCallback((dataUrl: string | null) => {
    setFacialPhoto(dataUrl);
    try {
      if (dataUrl && dataUrl.length < 2_500_000) {
        window.localStorage.setItem(FACIAL_STORAGE_KEY, dataUrl);
      } else if (!dataUrl) {
        window.localStorage.removeItem(FACIAL_STORAGE_KEY);
      }
    } catch {
      // Keep in-memory if storage quota exceeded
    }
  }, []);

  const clearHoldTimer = () => {
    if (pointerStartRef.current?.holdTimer) {
      window.clearTimeout(pointerStartRef.current.holdTimer);
      pointerStartRef.current.holdTimer = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const holdTimer = window.setTimeout(() => {
      if (pointerStartRef.current && !pointerStartRef.current.moved) {
        pointerStartRef.current.wasLongPress = true;
        setHoldPaused(true);
        storyAudio.setPaused(true);
      }
    }, 240);

    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      id: e.pointerId,
      holdTimer,
      wasLongPress: false,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Desktop hover 3D parallax
    if (e.pointerType === 'mouse' && !pointerStartRef.current && !isPausedRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      rawPx.set(Math.max(-1, Math.min(1, nx)));
      rawPy.set(Math.max(-1, Math.min(1, ny)));
      return;
    }

    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dy = e.clientY - start.y;
    const dx = e.clientX - start.x;

    if (Math.hypot(dx, dy) > 10) {
      start.moved = true;
      clearHoldTimer();
    }

    // Swipe-down to close on mobile/touch
    if (dy > 26 && Math.abs(dy) > Math.abs(dx) * 1.25) {
      setIsDragging(true);
      storyAudio.setPaused(true);
      setDragY(Math.min(260, dy - 12));
      return;
    }

    // Gentle touch-drag 3D parallax
    if (!isDragging && !isPausedRef.current && start.moved) {
      rawPx.set(Math.max(-1, Math.min(1, dx / 48)));
      rawPy.set(Math.max(-1, Math.min(1, dy / 48)));
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      rawPx.set(0);
      rawPy.set(0);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start) return;
    clearHoldTimer();
    const dt = performance.now() - start.time;
    const dy = e.clientY - start.y;
    const dx = e.clientX - start.x;
    const wasLong = start.wasLongPress;
    const wasMoved = start.moved;
    pointerStartRef.current = null;

    if (e.pointerType !== 'mouse') {
      rawPx.set(0);
      rawPy.set(0);
    }

    if (holdPaused || wasLong) {
      setHoldPaused(false);
      if (!manualPaused && !isDragging) {
        storyAudio.setPaused(false);
      }
    }

    if (isDragging || (dy > 95 && Math.abs(dy) > Math.abs(dx) * 1.25)) {
      const velocity = dy / Math.max(1, dt);
      setIsDragging(false);
      if (dy >= 95 || velocity > 0.58) {
        setDragY(0);
        onClose();
        return;
      }
      setDragY(0);
      if (!manualPaused) {
        storyAudio.setPaused(false);
      }
      return;
    }

    // Deliberate horizontal swipe support
    if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }

    // Ignore release after long-press pause or gentle parallax drag
    if (wasLong || wasMoved || dt >= 280) return;

    // Tap left (32%) to go back, right (68%) to advance
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.32) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handlePointerCancel = () => {
    clearHoldTimer();
    pointerStartRef.current = null;
    rawPx.set(0);
    rawPy.set(0);
    setHoldPaused(false);
    setIsDragging(false);
    setDragY(0);
  };

  const handleVideoLoadedMetadata = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    if (!isPausedRef.current) {
      void v.play().catch(() => {});
    }
  }, []);

  // Resolve current badge label & tooltip (supports Story 21 dynamic track changes)
  const expectedKey = story.dynamicAudio
    ? dynamicSpecKey ?? story.audio.key
    : story.audio.key;
  const matchesCurrentAudio =
    audioState.trackKey === expectedKey && Boolean(audioState.title);
  const isSilentSlide = story.audio.mode === 'silent';
  const badgeTitle = isSilentSlide
    ? 'Silêncio'
    : matchesCurrentAudio
      ? audioState.title
      : story.track;
  const badgeArtist = isSilentSlide
    ? undefined
    : matchesCurrentAudio
      ? audioState.artist
      : story.artist;
  const badgeBpm = matchesCurrentAudio
    ? audioState.bpm
    : story.audio.bpm ?? 112;
  const badgeStatus: StoryAudioStatus = isSilentSlide
    ? 'silent'
    : matchesCurrentAudio
      ? audioState.status
      : 'loading';

  const providerLabel =
    audioState.provider === 'local'
      ? 'áudio original'
      : audioState.provider === 'itunes'
        ? 'prévia iTunes'
        : audioState.provider === 'deezer'
          ? 'prévia Deezer'
          : audioState.provider === 'podcast'
            ? 'áudio Não Inviabilize'
            : audioState.provider === 'custom'
              ? 'áudio personalizado'
              : audioState.provider === 'vignette'
                ? 'vinheta'
                : audioState.provider === 'ambient'
                  ? 'trilha ambiente'
                  : '';

  const badgeTooltip = isSilentSlide
    ? 'Pausa dramática — música interrompida neste story'
    : `${badgeTitle}${badgeArtist ? ` – ${badgeArtist}` : ''}${
        story.trackNote ? ` (${story.trackNote})` : ''
      }${providerLabel ? ` • ${providerLabel}` : ''} — toque para ${
        effectiveMuted ? 'ativar' : 'silenciar'
      } o som`;

  const backdropOpacity = Math.max(0.4, 1 - dragY / 360);
  const frameScale = isDragging ? Math.max(0.92, 1 - dragY / 1600) : 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="stories-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Retrospectiva 2026 — Player de Stories"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: CINE_EASE }}
          onClick={onClose}
          style={{ backgroundColor: `rgba(20, 29, 43, ${0.94 * backdropOpacity})` }}
          className="story-overlay-desktop fixed inset-0 z-50 flex items-center justify-center p-0"
        >
          {/* Desktop / Tablet left navigation arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (e.detail > 0) e.currentTarget.blur();
              goPrev();
            }}
            disabled={index === 0}
            aria-label="Story anterior"
            className={cn(
              'story-arrow-desktop hidden items-center justify-center h-11 w-11 lg:h-12 lg:w-12 mr-3 lg:mr-4 rounded-full border border-[#E9D5B8]/35 text-[#FAF7F2] transition-all cursor-pointer shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E9D5B8]',
              index === 0
                ? 'opacity-25 cursor-not-allowed'
                : 'hover:bg-[#FAF7F2]/10 hover:border-[#E9D5B8]'
            )}
          >
            <ChevronLeft className="w-5 h-5 lg:w-[22px] lg:h-[22px] stroke-[1.5]" />
          </button>

          {/* Editorial frame — full-bleed 100dvh below 768px, large 9:14 stage from 768px up */}
          <motion.div
            data-testid="story-frame"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: frameScale, y: dragY }}
            exit={{ opacity: 0, scale: 0.96, y: 24 }}
            transition={isDragging ? { duration: 0 } : { duration: 0.34, ease: CINE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="story-frame-desktop relative w-full h-[100dvh]"
          >
            <div
              ref={surfaceRef}
              data-paused={isPaused ? 'true' : 'false'}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onContextMenu={(e) => e.preventDefault()}
              className="story-surface story-surface-desktop touch-none relative h-full w-full overflow-hidden bg-[#1E2A3E] cursor-pointer"
            >
              {/* Desktop (>= 768px) only: a fixed 9:14 logical canvas is measured and uniformly
                  scaled so typography, photos, top chrome, audio badge and "Próximo" grow together
                  with the enlarged frame. Below 768px this wrapper stays 1:1 fullscreen. */}
              <div
                data-testid="story-canvas"
                data-canvas-scale={isDesktopStage ? stageScale.toFixed(3) : '1'}
                style={
                  isDesktopStage
                    ? {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: `${100 / stageScale}%`,
                        height: `${100 / stageScale}%`,
                        transform: `scale(${stageScale})`,
                        transformOrigin: 'top left',
                      }
                    : { position: 'absolute', inset: 0 }
                }
              >
              <ParallaxProvider px={px} py={py}>
                {/* Slide content with smooth cinematic directional crossfade */}
                <AnimatePresence mode="sync" initial={false} custom={direction}>
                  <motion.div
                    key={story.id}
                    custom={direction}
                    initial={{ opacity: 0, scale: 1.03, x: direction * 16 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.985, x: direction * -10 }}
                    transition={{ duration: 0.46, ease: CINE_EASE }}
                    className="absolute inset-0"
                  >
                    <StorySlideContent
                      storyId={story.id}
                      paused={isPaused}
                      muted={effectiveMuted}
                      audioStatus={badgeStatus}
                      videoRef={videoRef}
                      onVideoLoadedMetadata={handleVideoLoadedMetadata}
                      facialPhoto={facialPhoto}
                      onFacialPhotoChange={handleFacialPhotoChange}
                      onChromeChange={(chrome) => {
                        if (activeStoryIdRef.current === story.id) {
                          setChromeOverride(chrome);
                        }
                      }}
                      onSelectDynamicAudio={handleSelectDynamicAudio}
                      onReplayVignette={handleReplayVignette}
                      onReplay={() => goTo(0, -1)}
                      onClose={onClose}
                    />
                  </motion.div>
                </AnimatePresence>
              </ParallaxProvider>

              {/* TOP CHROME: 26 segmented manual progress bars + header controls */}
              <div
                className={cn(
                  'pointer-events-none absolute inset-x-0 top-0 z-20 px-3 sm:px-3.5 pt-safe pb-3 transition-opacity duration-200',
                  holdPaused ? 'opacity-35' : 'opacity-100'
                )}
              >
                <div
                  className="flex items-center gap-[2px] w-full"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={TOTAL_STORIES}
                  aria-valuenow={index + 1}
                  aria-label={`Story ${index + 1} de ${TOTAL_STORIES}`}
                >
                  {STORIES.map((s, i) => {
                    const isViewed = i < index;
                    const isActive = i === index;
                    return (
                      <div
                        key={s.id}
                        data-bar-state={isActive ? 'active' : isViewed ? 'viewed' : 'upcoming'}
                        className={cn(
                          'rounded-full transition-all duration-300',
                          isActive ? 'h-[3px] flex-[1.9]' : 'h-[2px] flex-1',
                          isViewed
                            ? isLightChrome
                              ? 'bg-[#FAF7F2]/90'
                              : 'bg-[#5D1E20]/85'
                            : isActive
                              ? cn(
                                  'animate-story-bar-pulse',
                                  isLightChrome
                                    ? 'bg-[#E9D5B8] shadow-[0_0_6px_rgba(233,213,184,0.75)]'
                                    : 'bg-[#5D1E20] shadow-[0_0_5px_rgba(93,30,32,0.45)]'
                                )
                              : isLightChrome
                                ? 'bg-[#FAF7F2]/24'
                                : 'bg-[#1E2A3E]/16'
                        )}
                      />
                    );
                  })}
                </div>

                {/* Header row */}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-[10px] tracking-[0.06em] transition-colors duration-300',
                        isLightChrome
                          ? 'border-[#E9D5B8]/65 bg-[#1E2A3E]/55 text-[#FAF7F2]'
                          : 'border-[#5D1E20]/50 bg-[#FAF7F2]/80 text-[#5D1E20]'
                      )}
                    >
                      RN
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p
                        className={cn(
                          'text-[10.5px] font-medium uppercase tracking-[0.18em] truncate transition-colors duration-300',
                          isLightChrome ? 'text-[#FAF7F2]' : 'text-[#1E2A3E]'
                        )}
                      >
                        {story.chapter}
                      </p>
                      <p
                        className={cn(
                          'text-[9px] uppercase tracking-[0.2em] tabular-nums transition-colors duration-300',
                          isLightChrome ? 'text-[#E9D5B8]/85' : 'text-[#1E2A3E]/60'
                        )}
                      >
                        {story.code} / {TOTAL_STORIES}
                        {manualPaused ? ' • Pausado' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Interactive control buttons */}
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="pointer-events-auto flex items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        toggleManualPause();
                      }}
                      aria-label={manualPaused ? 'Retomar story' : 'Pausar story'}
                      title={manualPaused ? 'Retomar (Espaço)' : 'Pausar (Espaço)'}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-current/60',
                        isLightChrome
                          ? 'text-[#FAF7F2] hover:bg-[#FAF7F2]/15'
                          : 'text-[#1E2A3E] hover:bg-[#1E2A3E]/10'
                      )}
                    >
                      {manualPaused ? (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        toggleMute();
                      }}
                      aria-label={effectiveMuted ? 'Ativar som' : 'Silenciar som'}
                      aria-pressed={effectiveMuted}
                      title={effectiveMuted ? 'Ativar som (M)' : 'Silenciar som (M)'}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-current/60',
                        isLightChrome
                          ? 'text-[#FAF7F2] hover:bg-[#FAF7F2]/15'
                          : 'text-[#1E2A3E] hover:bg-[#1E2A3E]/10'
                      )}
                    >
                      {effectiveMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        onClose();
                      }}
                      aria-label="Fechar retrospectiva"
                      title="Fechar (Esc)"
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-current/60',
                        isLightChrome
                          ? 'text-[#FAF7F2] hover:bg-[#FAF7F2]/15'
                          : 'text-[#1E2A3E] hover:bg-[#1E2A3E]/10'
                      )}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* BOTTOM CHROME: Reactive soundtrack badge + discreet "Próximo →" button */}
              <div
                className={cn(
                  'pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3.5 sm:px-4 pb-safe flex items-center gap-2 transition-opacity duration-200',
                  isLastStory ? 'justify-center' : 'justify-between',
                  holdPaused ? 'opacity-30' : 'opacity-100'
                )}
              >
                <SoundtrackBadge
                  isLightChrome={isLightChrome}
                  title={badgeTitle}
                  artist={badgeArtist}
                  bpm={badgeBpm}
                  tooltip={badgeTooltip}
                  status={badgeStatus}
                  provider={matchesCurrentAudio ? audioState.provider : null}
                  muted={effectiveMuted}
                  paused={isPaused}
                  autoplayBlocked={audioState.autoplayBlocked}
                  onToggleMute={toggleMute}
                />

                {!isLastStory && (
                  <button
                    type="button"
                    data-testid="story-next-btn"
                    onPointerDown={(e) => e.stopPropagation()}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (e.detail > 0) e.currentTarget.blur();
                      goNext();
                    }}
                    aria-label="Avançar para o próximo story"
                    className={cn(
                      'group pointer-events-auto shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full border backdrop-blur-md text-[9.5px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-current/50',
                      isLightChrome
                        ? 'bg-[#FAF7F2]/12 hover:bg-[#FAF7F2]/22 border-[#E9D5B8]/45 text-[#FAF7F2]'
                        : 'bg-[#5D1E20] hover:bg-[#491618] border-[#5D1E20] text-[#FAF7F2]'
                    )}
                  >
                    <span>Próximo</span>
                    <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                )}
                </div>
              </div>
            </div>

            {/* Subtle keyboard hint centered just beneath the enlarged desktop frame */}
            <p className="story-kbd-hint hidden md:block absolute -bottom-[22px] left-1/2 -translate-x-1/2 text-center text-[8px] lg:text-[8.5px] uppercase tracking-[0.18em] text-[#FAF7F2]/45 whitespace-nowrap">
              Avanço manual &nbsp;•&nbsp; ← → navegar &nbsp;•&nbsp; Espaço pausar &nbsp;•&nbsp; M som &nbsp;•&nbsp; Esc fechar
            </p>
          </motion.div>

          {/* Desktop / Tablet right navigation arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (e.detail > 0) e.currentTarget.blur();
              goNext();
            }}
            disabled={isLastStory}
            aria-label="Próximo story"
            className={cn(
              'story-arrow-desktop hidden items-center justify-center h-11 w-11 lg:h-12 lg:w-12 ml-3 lg:ml-4 rounded-full border border-[#E9D5B8]/35 text-[#FAF7F2] transition-all cursor-pointer shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E9D5B8]',
              isLastStory
                ? 'opacity-25 cursor-not-allowed'
                : 'hover:bg-[#FAF7F2]/10 hover:border-[#E9D5B8]'
            )}
          >
            <ChevronRight className="w-5 h-5 lg:w-[22px] lg:h-[22px] stroke-[1.5]" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
