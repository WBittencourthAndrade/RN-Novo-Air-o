import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Crown,
  Disc3,
  Play,
  RotateCcw,
  ScanFace,
  Scissors,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  MEDIA,
  STORY_02_SEQUENCE,
  WRAPPED_RANKING,
  type StoryAudioSpec,
} from '../../data/eventData';
import type { StoryAudioStatus } from '../../utils/storyAudioEngine';
import { RiverWave, SmartImage, SunCrest } from '../BrandMark';
import {
  AmbientParticles,
  CameraFlash,
  CINE_EASE,
  KenBurnsPhoto,
  ParallaxLayer,
  RevealLine,
  RevealWords,
  stopGesture,
} from './StoryMotion';
import { cn } from '../../utils/cn';

/**
 * Shared pausable interval/progress timer hook (preserves elapsed ms while paused).
 */
function usePausableProgress(
  durationMs: number,
  active: boolean,
  resetKey: string | number,
  onComplete: () => void
): number {
  const [progress, setProgress] = useState(0);
  const elapsedRef = useRef(0);
  const lastRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    elapsedRef.current = 0;
    lastRef.current = null;
    setProgress(0);
  }, [resetKey, durationMs]);

  useEffect(() => {
    if (!active || durationMs <= 0) {
      lastRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (ts: number) => {
      if (lastRef.current !== null) {
        elapsedRef.current += ts - lastRef.current;
      }
      lastRef.current = ts;
      const ratio = Math.min(1, elapsedRef.current / durationMs);
      setProgress(ratio);
      if (ratio >= 1) {
        elapsedRef.current = 0;
        lastRef.current = null;
        onCompleteRef.current();
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      lastRef.current = null;
    };
  }, [active, durationMs, resetKey]);

  return progress;
}

/* ====================================================================== */
/* STORY 02 — Cinematic Editorial Film Montage of the Renovation          */
/* ====================================================================== */
const OBRA_SLIDE_MS = 2900;
const KB_VARIANTS = ['a', 'c', 'b', 'd'] as const;

export function Story02ObraMontage({ paused }: { paused: boolean }) {
  const photos = STORY_02_SEQUENCE;
  const [activeIdx, setActiveIdx] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);

  const advance = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % photos.length);
    setCycleKey((k) => k + 1);
  }, [photos.length]);

  const progress = usePausableProgress(OBRA_SLIDE_MS, !paused, cycleKey, advance);

  const current = photos[activeIdx];
  const prevPhoto = photos[(activeIdx - 1 + photos.length) % photos.length];
  const nextPhoto = photos[(activeIdx + 1) % photos.length];

  const selectPhoto = (idx: number) => {
    setActiveIdx(idx);
    setCycleKey((k) => k + 1);
  };

  return (
    <div className="relative h-full w-full bg-[#FAF7F2] text-[#1E2A3E] flex flex-col pt-[72px] pb-[66px] px-4 sm:px-5 overflow-hidden">
      {/* Soft warm architectural accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(233,213,184,0.55),transparent_70%)]"
      />

      {/* Kinetic headline */}
      <ParallaxLayer depth={6} className="relative z-10 text-center mb-3 shrink-0">
        <RevealLine delay={0.04}>
          <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#B8632E]">
            Diário de Obra • {String(activeIdx + 1).padStart(2, '0')} /{' '}
            {String(photos.length).padStart(2, '0')}
          </span>
        </RevealLine>
        <h2 className="mt-1 font-display text-[1.42rem] sm:text-[1.6rem] leading-[1.14] text-[#5D1E20]">
          <RevealLine delay={0.1}>E antes da mudança,</RevealLine>
          <RevealLine delay={0.2}>
            tivemos uma{' '}
            <span className="font-editorial italic text-[1.7rem] sm:text-[1.9rem]">
              loonga
            </span>{' '}
            obra
          </RevealLine>
        </h2>
      </ParallaxLayer>

      {/* Overlapping editorial film-stack stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 my-1">
        {/* Back-left peeking frame (previous photo) */}
        <ParallaxLayer
          depth={-10}
          className="pointer-events-none absolute inset-y-4 left-2 right-10 -rotate-[4.5deg] opacity-70"
        >
          <div className="h-full w-full border border-[#DFC9A8] bg-[#E9D5B8] p-1.5">
            <SmartImage
              src={prevPhoto.src}
              fallback={prevPhoto.fallback}
              alt=""
              loading="eager"
              className="h-full w-full object-cover opacity-75"
            />
          </div>
        </ParallaxLayer>

        {/* Back-right peeking frame (next photo) */}
        <ParallaxLayer
          depth={-6}
          className="pointer-events-none absolute inset-y-5 left-10 right-2 rotate-[4deg] opacity-75"
        >
          <div className="h-full w-full border border-[#DFC9A8] bg-[#E9D5B8] p-1.5">
            <SmartImage
              src={nextPhoto.src}
              fallback={nextPhoto.fallback}
              alt=""
              loading="eager"
              className="h-full w-full object-cover opacity-80"
            />
          </div>
        </ParallaxLayer>

        {/* Main featured Areia-framed editorial print */}
        <ParallaxLayer
          depth={5}
          tilt={2.2}
          className="relative z-10 h-full w-full max-w-[305px] flex flex-col border border-[#5D1E20]/30 bg-[#E9D5B8] p-2 shadow-[0_14px_34px_-18px_rgba(30,42,62,0.45)]"
        >
          <div className="relative flex-1 min-h-0 overflow-hidden border border-[#FAF7F2] bg-[#1E2A3E]">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={current.src}
                initial={{ opacity: 0, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.72, ease: CINE_EASE }}
                className="absolute inset-0"
              >
                <KenBurnsPhoto
                  src={current.src}
                  fallback={current.fallback}
                  alt={current.alt}
                  variant={KB_VARIANTS[activeIdx % KB_VARIANTS.length]}
                  parallaxDepth={-5}
                  entranceScale={1.02}
                />
              </motion.div>
            </AnimatePresence>

            {/* Subtle bottom caption scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E2A3E]/82 via-[#1E2A3E]/30 to-transparent" />

            <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-[#FAF7F2]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.caption}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: CINE_EASE }}
                  className="font-editorial italic text-[1.1rem] leading-none"
                >
                  {current.caption}
                </motion.span>
              </AnimatePresence>
              <span className="text-[8px] uppercase tracking-[0.22em] text-[#E9D5B8] tabular-nums">
                FIG. {String(activeIdx + 1).padStart(2, '0')}
              </span>
            </div>

            {/* Thin internal auto-cycle progress hairline */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#FAF7F2]/20">
              <div
                className="h-full w-full origin-left bg-[#E9D5B8]"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
          </div>
        </ParallaxLayer>
      </div>

      {/* Interactive thumbnail filmstrip */}
      <div
        {...stopGesture}
        className="relative z-20 mt-3 shrink-0 flex flex-col items-center gap-1.5"
      >
        <div
          className="grid grid-cols-7 gap-1.5 w-full max-w-[330px]"
          role="tablist"
          aria-label="Fotos da obra"
        >
          {photos.map((photo, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={photo.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver foto ${idx + 1}: ${photo.caption}`}
                onClick={() => selectPhoto(idx)}
                className={cn(
                  'relative aspect-[3/4] overflow-hidden border transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#5D1E20]',
                  isActive
                    ? 'border-[#5D1E20] ring-1 ring-[#5D1E20] scale-[1.06] z-10 opacity-100'
                    : 'border-[#E9D5B8] opacity-55 hover:opacity-90'
                )}
              >
                <SmartImage
                  src={photo.src}
                  fallback={photo.fallback}
                  alt=""
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
        <p className="text-[8.5px] uppercase tracking-[0.2em] text-[#1E2A3E]/55">
          Toque nas miniaturas para alternar
        </p>
      </div>
    </div>
  );
}

/* ====================================================================== */
/* STORY 10 — Two-Stage New Office Showcase + Reward Quote                */
/* ====================================================================== */
const OFFICE_PHOTO_MS = 2700;

export function Story10OfficeShowcase({
  paused,
  onChromeChange,
}: {
  paused: boolean;
  onChromeChange?: (chrome: 'light' | 'dark') => void;
}) {
  const photos = MEDIA.story10;
  const [stage, setStage] = useState<'gallery' | 'reward'>('gallery');
  const [photoIdx, setPhotoIdx] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    onChromeChange?.(stage === 'reward' ? 'light' : 'dark');
  }, [stage, onChromeChange]);

  const handlePhotoDone = useCallback(() => {
    if (photoIdx < photos.length - 1) {
      setPhotoIdx((i) => i + 1);
      setCycleKey((k) => k + 1);
    } else {
      setStage('reward');
    }
  }, [photoIdx, photos.length]);

  const progress = usePausableProgress(
    OFFICE_PHOTO_MS,
    !paused && stage === 'gallery',
    `${stage}-${cycleKey}`,
    handlePhotoDone
  );

  const current = photos[photoIdx];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FAF7F2]">
      <AnimatePresence mode="sync" initial={false}>
        {stage === 'gallery' ? (
          <motion.div
            key="office-gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.65, ease: CINE_EASE }}
            className="absolute inset-0 bg-[#FAF7F2] text-[#1E2A3E] flex flex-col pt-[72px] pb-[66px] px-4 sm:px-5"
          >
            {/* Stage header + Text 1 */}
            <ParallaxLayer depth={6} className="text-center mb-2.5 shrink-0 px-1">
              <div className="flex items-center justify-center gap-2 text-[8.5px] font-medium uppercase tracking-[0.26em] text-[#A18C5D]">
                <span>Novo Endereço</span>
                <span>•</span>
                <span className="tabular-nums">
                  {String(photoIdx + 1).padStart(2, '0')} / 05
                </span>
              </div>
              <h2 className="mt-1 font-display text-[1.12rem] sm:text-[1.24rem] leading-[1.2] text-[#5D1E20]">
                <RevealLine delay={0.06}>
                  E, depois de tudo isso, finalmente
                </RevealLine>
                <RevealLine delay={0.14}>
                  chegamos ao{' '}
                  <span className="font-editorial italic text-[1.32rem] sm:text-[1.45rem]">
                    escritório novo.
                  </span>
                </RevealLine>
              </h2>
              <RevealLine delay={0.24}>
                <p className="mt-1 text-[11px] sm:text-[11.5px] leading-snug text-[#1E2A3E]/78 font-light">
                  Com uma copa maior, uma sala maior e até uma recepção.
                </p>
              </RevealLine>
            </ParallaxLayer>

            {/* Main 2:3 showcase card */}
            <ParallaxLayer
              depth={4}
              tilt={1.8}
              className="relative flex-1 min-h-0 flex items-center justify-center"
            >
              <div className="relative h-full w-full max-w-[310px] border border-[#5D1E20]/30 bg-[#E9D5B8]/60 p-1.5">
                <div className="relative h-full w-full overflow-hidden border border-[#FAF7F2] bg-[#1E2A3E]">
                  <AnimatePresence mode="sync" initial={false}>
                    <motion.div
                      key={current.src}
                      initial={{ opacity: 0, scale: 1.08, x: 14 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.99, x: -10 }}
                      transition={{ duration: 0.78, ease: CINE_EASE }}
                      className="absolute inset-0"
                    >
                      <KenBurnsPhoto
                        src={current.src}
                        fallback={current.fallback}
                        alt={current.alt}
                        variant={KB_VARIANTS[photoIdx % KB_VARIANTS.length]}
                        parallaxDepth={-5}
                        entranceScale={1.01}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Subtle progress bar for active photo (clean image, no overlaid room labels) */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#FAF7F2]/20">
                    <div
                      className="h-full w-full origin-left bg-[#E9D5B8]"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </div>
                </div>
              </div>
            </ParallaxLayer>

            {/* 5 interactive thumbnails + step-2 switch */}
            <div
              {...stopGesture}
              className="relative z-20 mt-2.5 shrink-0 flex items-center justify-between gap-2 max-w-[310px] w-full mx-auto"
            >
              <div className="grid grid-cols-5 gap-1.5 flex-1">
                {photos.map((p, idx) => (
                  <button
                    key={p.src}
                    type="button"
                    aria-label={`Ver foto ${idx + 1} do novo escritório`}
                    onClick={() => {
                      setPhotoIdx(idx);
                      setCycleKey((k) => k + 1);
                    }}
                    className={cn(
                      'aspect-[3/4] overflow-hidden border transition-all duration-300 cursor-pointer',
                      idx === photoIdx
                        ? 'border-[#5D1E20] ring-1 ring-[#5D1E20] opacity-100'
                        : 'border-[#E9D5B8] opacity-55 hover:opacity-90'
                    )}
                  >
                    <SmartImage
                      src={p.src}
                      fallback={p.fallback}
                      alt=""
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                data-testid="story10-to-reward"
                onClick={() => setStage('reward')}
                className="shrink-0 border border-[#5D1E20]/35 bg-[#F3E9DA] hover:bg-[#E9D5B8] text-[#5D1E20] px-2.5 py-2 text-[8px] font-medium uppercase tracking-[0.16em] leading-tight rounded-[2px] transition-colors cursor-pointer"
              >
                02 / 02
                <span className="block text-[7.5px] opacity-80 mt-0.5">
                  Frase →
                </span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="office-reward"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: CINE_EASE }}
            className="absolute inset-0 bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-7 text-center"
          >
            {/* Atmospheric Ken Burns backdrop of the new office */}
            <div className="absolute inset-0 opacity-38">
              <KenBurnsPhoto
                src={photos[3].src}
                fallback={photos[3].fallback}
                alt=""
                variant="a"
                parallaxDepth={-10}
                imgClassName="blur-[1px]"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1E2A3E]/80 via-[#1E2A3E]/68 to-[#1E2A3E]/90" />

            {/* Double hairline editorial frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 top-[70px] bottom-[60px] border border-[#E9D5B8]/38"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 top-[78px] bottom-[68px] border border-[#E9D5B8]/16"
            />
            <AmbientParticles tone="sand" count={8} />

            <ParallaxLayer depth={6} className="relative z-10 flex flex-col items-center">
              <SunCrest className="w-16 text-[#E9D5B8]" strokeWidth={1.45} />
              <span className="mt-3 text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
                Finally • Casa Nova
              </span>
            </ParallaxLayer>

            <ParallaxLayer depth={10} className="relative z-10 max-w-[300px]">
              <h2 className="font-display text-[1.8rem] sm:text-[2.05rem] leading-[1.22] font-normal text-[#FAF7F2]">
                <RevealWords
                  text="É a recompensa depois da obra e dos 80 dias de cativeiro."
                  delay={0.12}
                  stagger={0.055}
                  highlightWords={['recompensa', 'cativeiro']}
                  highlightClassName="font-editorial italic text-[#E9D5B8] text-[1.14em]"
                />
              </h2>
              <motion.div
                initial={{ opacity: 0, scaleX: 0.6 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.75, delay: 0.75, ease: CINE_EASE }}
                className="mt-6 flex justify-center text-[#E9D5B8]/80"
              >
                <RiverWave className="w-20" strokeWidth={1.3} />
              </motion.div>
            </ParallaxLayer>

            <div {...stopGesture} className="relative z-20 flex flex-col items-center gap-3">
              {/* Mini 5-photo strip preview */}
              <div className="flex items-center gap-1.5">
                {photos.map((p, idx) => (
                  <button
                    key={p.src}
                    type="button"
                    aria-label={`Rever foto ${idx + 1} do novo escritório`}
                    onClick={() => {
                      setPhotoIdx(idx);
                      setCycleKey((k) => k + 1);
                      setStage('gallery');
                    }}
                    className="h-9 w-7 overflow-hidden border border-[#E9D5B8]/55 opacity-80 hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
                  >
                    <SmartImage
                      src={p.src}
                      fallback={p.fallback}
                      alt=""
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setPhotoIdx(0);
                  setCycleKey((k) => k + 1);
                  setStage('gallery');
                }}
                className="inline-flex items-center gap-1.5 border border-[#E9D5B8]/40 hover:border-[#E9D5B8] px-3.5 py-1.5 text-[8.5px] uppercase tracking-[0.22em] text-[#E9D5B8] rounded-[2px] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                Rever as 5 fotos
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ====================================================================== */
/* STORY 11 — Catraca (10.5s) -> "Ops, corta!" (5.2s) -> Story 11.jpg     */
/* ====================================================================== */
const CATRACA_REVEAL_MS = 10_500;
const CUT_DURATION_MS = 5_200;

const SCAN_PHASES = [
  { at: 0, label: 'Posicionando câmera…', quote: '“Aproxime o rosto devagar…”' },
  { at: 0.22, label: 'Calibrando iluminação…', quote: '“Olhe para a luz da catraca…”' },
  { at: 0.48, label: 'Lendo biometria facial…', quote: '“Mantenha a expressão natural…”' },
  { at: 0.74, label: 'Validando foto das 08h59…', quote: '“Capturando melhor ângulo…”' },
  { at: 0.9, label: 'Acesso liberado', quote: '“Aproxime o rosto… acesso liberado.”' },
];

export function Story11EnsaioReveal({
  paused,
  facialPhoto,
  onFacialPhotoChange,
  onChromeChange,
}: {
  paused: boolean;
  facialPhoto: string | null;
  onFacialPhotoChange: (dataUrl: string | null) => void;
  onChromeChange?: (chrome: 'light' | 'dark') => void;
}) {
  const [stage, setStage] = useState<'catraca' | 'cut' | 'official'>('catraca');
  const [flashCount, setFlashCount] = useState(0);
  const [holdAuto, setHoldAuto] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [cutKey, setCutKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onChromeChange?.(stage === 'official' ? 'dark' : 'light');
  }, [stage, onChromeChange]);

  const enterCut = useCallback(() => {
    setStage('cut');
    setCutKey((k) => k + 1);
  }, []);

  const revealOfficial = useCallback(() => {
    setStage('official');
    setFlashCount((c) => c + 1);
  }, []);

  // Slow, deliberate 10.5s biometric reading
  const scanProgress = usePausableProgress(
    CATRACA_REVEAL_MS,
    !paused && !holdAuto && stage === 'catraca',
    resetKey,
    enterCut
  );

  // Pausable 5.2s "Ops, corta!" transition card
  const cutProgress = usePausableProgress(
    CUT_DURATION_MS,
    !paused && stage === 'cut',
    cutKey,
    revealOfficial
  );

  const scanPct = Math.min(100, Math.round(scanProgress * 100));
  const currentPhase =
    [...SCAN_PHASES].reverse().find((p) => scanProgress >= p.at) ?? SCAN_PHASES[0];
  const cutRemainingSec = Math.max(
    1,
    Math.ceil(((1 - cutProgress) * CUT_DURATION_MS) / 1000)
  );

  return (
    <div
      data-story11-stage={stage}
      className="relative h-full w-full overflow-hidden bg-[#1E2A3E]"
    >
      {flashCount > 0 && <CameraFlash triggerKey={flashCount} delay={0} peak={0.95} />}

      <AnimatePresence mode="sync" initial={false}>
        {stage === 'catraca' && (
          <motion.div
            key="catraca"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
            transition={{ duration: 0.42, ease: CINE_EASE }}
            className="absolute inset-0 bg-[#1E2A3E] text-[#FAF7F2] flex flex-col justify-between pt-[76px] pb-[68px] px-6"
          >
            <ParallaxLayer depth={6} className="text-center shrink-0">
              <RevealLine delay={0.05}>
                <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.28em] text-[#E9D5B8]">
                  <Camera className="w-3 h-3" />
                  Editorial • 2026
                </span>
              </RevealLine>
              <h2 className="mt-2 font-display text-[1.7rem] sm:text-[1.9rem] leading-tight font-normal">
                <RevealLine delay={0.12}>
                  E também um{' '}
                  <span className="font-editorial italic text-[#E9D5B8] text-[2rem]">
                    ensaio novo
                  </span>
                </RevealLine>
              </h2>
            </ParallaxLayer>

            {/* Slow, visible 10.5s building facial-recognition scanner frame */}
            <ParallaxLayer
              depth={4}
              tilt={2}
              className="relative flex-1 min-h-0 my-4 flex items-center justify-center"
            >
              <div
                {...stopGesture}
                role="button"
                tabIndex={0}
                onClick={enterCut}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    enterCut();
                  }
                }}
                aria-label="Ops, corta! Ir para o corte do ensaio"
                className="relative w-full max-w-[266px] aspect-[3/4] border border-[#E9D5B8]/40 bg-[#141D2B] overflow-hidden flex flex-col items-center justify-center p-5 cursor-pointer group"
              >
                <span className="absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-[#E9D5B8]" />
                <span className="absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-[#E9D5B8]" />
                <span className="absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#E9D5B8]" />
                <span className="absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-[#E9D5B8]" />

                {facialPhoto ? (
                  <img
                    src={facialPhoto}
                    alt="Foto do reconhecimento facial"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="animate-vinyl absolute inset-0 rounded-full border border-dashed border-[#E9D5B8]/58"
                      />
                      <span
                        aria-hidden="true"
                        className="animate-radar-ping absolute inset-2 rounded-full border border-[#B8632E]/50"
                      />
                      <div className="relative flex h-22 w-22 items-center justify-center rounded-full border border-[#E9D5B8]/30 bg-[#1E2A3E]/80">
                        <ScanFace className="w-12 h-12 text-[#E9D5B8]/92 stroke-[1.15]" />
                      </div>
                    </div>

                    <p className="mt-5 text-[9px] uppercase tracking-[0.26em] text-[#B8632E] font-medium">
                      Catraca • Biometria Facial
                    </p>

                    <AnimatePresence mode="wait">
                      <motion.p
                        key={currentPhase.quote}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.35, ease: CINE_EASE }}
                        className="mt-2 font-editorial italic text-[1.22rem] leading-snug text-[#FAF7F2] min-h-[2.6em] flex items-center"
                      >
                        {currentPhase.quote}
                      </motion.p>
                    </AnimatePresence>

                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#FAF7F2]/62 font-light max-w-[195px]">
                      (Aquela foto inesquecível da facial às 08h59 da manhã.)
                    </p>
                  </div>
                )}

                {/* Slow luminous horizontal biometric scan bar */}
                <div
                  aria-hidden="true"
                  className="animate-scan-sweep-slow pointer-events-none absolute inset-x-4 h-[2px] bg-[#E9D5B8]/85 shadow-[0_0_14px_rgba(233,213,184,0.85)]"
                />

                <div className="absolute top-4 inset-x-10 flex justify-between text-[7.5px] uppercase tracking-[0.2em] text-[#E9D5B8]/75">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B8632E] animate-story-bar-pulse" />
                    REC • CAM 01
                  </span>
                  <span>08:59</span>
                </div>

                {/* Live biometric reading status & percentage */}
                <div className="pointer-events-none absolute bottom-3 inset-x-4 flex items-center justify-between text-[7.5px] uppercase tracking-[0.18em] text-[#E9D5B8]/80 bg-[#141D2B]/65 backdrop-blur-xs px-2 py-1">
                  <span className="truncate">{currentPhase.label}</span>
                  <span className="tabular-nums font-medium ml-2 shrink-0">
                    {scanPct}%
                  </span>
                </div>

                {/* 10.5s progress bar */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[#FAF7F2]/14">
                  <div
                    className="h-full w-full origin-left bg-[#B8632E]"
                    style={{ transform: `scaleX(${scanProgress})` }}
                  />
                </div>
              </div>
            </ParallaxLayer>

            <div {...stopGesture} className="flex items-center justify-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  setHoldAuto(false);
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      onFacialPhotoChange(reader.result);
                      setResetKey((k) => k + 1);
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setHoldAuto(true);
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 border border-[#E9D5B8]/28 hover:border-[#E9D5B8]/75 px-3 py-1.5 text-[8.5px] uppercase tracking-[0.18em] text-[#E9D5B8]/80 hover:text-[#FAF7F2] rounded-[2px] transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                {facialPhoto ? 'Trocar facial' : 'Foto da facial'}
              </button>

              <button
                type="button"
                data-testid="story11-cut-btn"
                onClick={enterCut}
                className="inline-flex items-center gap-1.5 bg-[#5D1E20] hover:bg-[#732629] border border-[#E9D5B8]/40 px-3.5 py-1.5 text-[8.5px] font-medium uppercase tracking-[0.2em] text-[#FAF7F2] rounded-[2px] transition-colors cursor-pointer"
              >
                <Scissors className="w-3 h-3 text-[#E9D5B8]" />
                Ops, corta!
              </button>
            </div>
          </motion.div>
        )}

        {stage === 'cut' && (
          <motion.div
            key="cut-card"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: CINE_EASE }}
            className="absolute inset-0 z-20 bg-[#5D1E20] text-[#FAF7F2] flex flex-col items-center justify-center px-7 text-center overflow-hidden"
          >
            {/* Outer editorial film frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 top-[68px] bottom-[60px] border border-[#E9D5B8]/30"
            />

            {/* Stylized editorial studio clapperboard card */}
            <div className="relative z-10 w-full max-w-[290px] border border-[#E9D5B8]/60 bg-[#491618] overflow-hidden rounded-[2px]">
              {/* Clapperboard angled top stripe */}
              <motion.div
                initial={{ rotate: -8 }}
                animate={{ rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                style={{
                  transformOrigin: 'left bottom',
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, #FAF7F2 0 12px, #1E2A3E 12px 24px)',
                }}
                className="h-5 w-full border-b border-[#E9D5B8]/60"
                aria-hidden="true"
              />

              <div className="px-6 py-8">
                <span className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.34em] text-[#E9D5B8]">
                  <Scissors className="w-3.5 h-3.5" />
                  Take 02 • Cena 11
                </span>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: CINE_EASE }}
                  className="mt-3 font-display italic text-[2.55rem] leading-none tracking-[0.02em] text-[#FAF7F2]"
                >
                  Ops, corta!
                </motion.p>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.65 }}
                  className="mt-4 font-editorial italic text-[1.2rem] leading-snug text-[#E9D5B8]"
                >
                  Calma… essa não era a foto oficial do ensaio.
                </motion.p>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="mt-3 text-[9px] uppercase tracking-[0.26em] text-[#FAF7F2]/80 tabular-nums"
                >
                  Revelando em {cutRemainingSec}s…
                </motion.p>
              </div>

              {/* 5.2s smooth countdown hairline */}
              <div className="h-[3px] w-full bg-[#FAF7F2]/14">
                <div
                  className="h-full w-full origin-left bg-[#E9D5B8]"
                  style={{ transform: `scaleX(${cutProgress})` }}
                />
              </div>
            </div>

            <button
              {...stopGesture}
              type="button"
              data-testid="story11-reveal-now"
              onClick={revealOfficial}
              className="relative z-10 mt-5 text-[8.5px] uppercase tracking-[0.26em] text-[#E9D5B8]/75 hover:text-[#FAF7F2] border-b border-[#E9D5B8]/30 pb-0.5 transition-colors cursor-pointer"
            >
              Ver foto agora →
            </button>
          </motion.div>
        )}

        {stage === 'official' && (
          <motion.div
            key="official"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: CINE_EASE }}
            className="absolute inset-0 bg-[#FAF7F2] text-[#1E2A3E] flex flex-col pt-[74px] pb-[66px] px-4 sm:px-5"
          >
            <ParallaxLayer depth={6} className="text-center mb-3 shrink-0 px-1">
              <RevealLine delay={0.08}>
                <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#5D1E20]">
                  Strike a Pose • Ensaio Oficial
                </span>
              </RevealLine>
              <h2 className="mt-1 font-display text-[1.42rem] sm:text-[1.62rem] leading-[1.16] text-[#1E2A3E]">
                <RevealLine delay={0.14}>
                  Ops, era essa a nossa{' '}
                  <span className="font-editorial italic text-[#5D1E20] text-[1.68rem] sm:text-[1.88rem]">
                    foto nova juntos
                  </span>
                </RevealLine>
              </h2>
            </ParallaxLayer>

            {/* Vogue-inspired editorial frame with Story 11.jpg */}
            <ParallaxLayer
              depth={5}
              tilt={2.2}
              className="relative flex-1 min-h-0 flex items-center justify-center"
            >
              <div className="relative w-full max-w-[340px] max-h-full aspect-[2/3.18] flex flex-col border border-[#5D1E20]/40 bg-[#FAF7F2] p-2 shadow-[0_14px_34px_-20px_rgba(30,42,62,0.4)]">
                <div className="relative flex-1 min-h-0 overflow-hidden border border-[#E9D5B8] bg-[#F3E9DA]">
                  <KenBurnsPhoto
                    src={MEDIA.story11.src}
                    fallback={MEDIA.story11.fallback}
                    alt={MEDIA.story11.alt}
                    variant="a"
                    objectPosition="50% 44%"
                    entranceScale={1.1}
                    parallaxDepth={-3}
                  />
                  {/* Subtle magazine masthead stamp */}
                  <div className="pointer-events-none absolute top-3 inset-x-3 flex items-center justify-between text-[#FAF7F2]/90 drop-shadow-sm">
                    <span className="text-[8px] uppercase tracking-[0.32em] bg-[#1E2A3E]/50 backdrop-blur-xs px-2 py-0.5">
                      RN • 2026
                    </span>
                    <span className="text-[8px] uppercase tracking-[0.26em] bg-[#5D1E20]/75 backdrop-blur-xs px-2 py-0.5">
                      Edição Especial
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between px-0.5 shrink-0">
                  <span className="font-editorial italic text-sm text-[#5D1E20]">
                    RN Arquitetura — novo escritório
                  </span>
                  <button
                    {...stopGesture}
                    type="button"
                    onClick={() => {
                      setHoldAuto(false);
                      setResetKey((k) => k + 1);
                      setStage('catraca');
                    }}
                    className="inline-flex items-center gap-1 text-[8px] uppercase tracking-[0.18em] text-[#1E2A3E]/60 hover:text-[#5D1E20] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    Catraca
                  </button>
                </div>
              </div>
            </ParallaxLayer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ====================================================================== */
/* STORY 20 — Realistic Spinning Vinyl & 6 Genre Motion Graphics          */
/* ====================================================================== */
// 4 beats at 124 BPM (Pump Up The Jam) ≈ 1935ms per genre spotlight
const VINYL_BAR_MS = 1935;

interface VinylGenreDef {
  id: 'pop' | 'rock' | 'brega' | 'forro' | 'anos80' | 'eurodance';
  label: string;
  vibe: string;
  accent: string;
  aura: string;
  badgeClass: string;
  activeClass: string;
  /** Positioned harmoniously in the upper & lower arcs around the central vinyl */
  slotClass: string;
  floatDur: string;
  floatX: string;
  floatY: string;
  r0: string;
  r1: string;
}

const VINYL_GENRES: VinylGenreDef[] = [
  {
    id: 'pop',
    label: 'POP',
    vibe: 'Refrão & brilho',
    accent: '#5D1E20',
    aura: 'rgba(93, 30, 32, 0.22)',
    badgeClass: 'font-display tracking-[0.14em] text-[1.08rem] rounded-full px-4 py-1.5 border-[#5D1E20]/40 text-[#5D1E20] bg-[#FAF7F2]/95',
    activeClass: 'bg-[#5D1E20] text-[#FAF7F2] border-[#5D1E20] shadow-[0_10px_24px_-10px_rgba(93,30,32,0.7)]',
    slotClass: 'top-[7%] left-[6%]',
    floatDur: '4.6s',
    floatX: '4px',
    floatY: '-6px',
    r0: '-4deg',
    r1: '2deg',
  },
  {
    id: 'rock',
    label: 'ROCK',
    vibe: 'Guitarras & atitude',
    accent: '#1E2A3E',
    aura: 'rgba(30, 42, 62, 0.24)',
    badgeClass: 'font-display font-medium uppercase tracking-[0.2em] text-[1.02rem] rounded-[1px] px-3.5 py-1.5 border-2 border-[#1E2A3E]/55 text-[#1E2A3E] bg-[#FAF7F2]/95',
    activeClass: 'bg-[#1E2A3E] text-[#FAF7F2] border-[#1E2A3E] shadow-[0_10px_24px_-10px_rgba(30,42,62,0.75)]',
    slotClass: 'top-[6%] right-[12%]',
    floatDur: '5.1s',
    floatX: '-4px',
    floatY: '-5px',
    r0: '4deg',
    r1: '-2deg',
  },
  {
    id: 'brega',
    label: 'BREGA',
    vibe: 'Drama & paixão',
    accent: '#B8632E',
    aura: 'rgba(184, 99, 46, 0.25)',
    badgeClass: 'font-editorial italic font-semibold tracking-[0.06em] text-[1.28rem] rounded-full px-4 py-1 border-[#B8632E]/50 text-[#B8632E] bg-[#FAF7F2]/95',
    activeClass: 'bg-[#B8632E] text-[#FAF7F2] border-[#B8632E] shadow-[0_10px_24px_-10px_rgba(184,99,46,0.7)]',
    slotClass: 'top-[33%] left-[-2%]',
    floatDur: '5.4s',
    floatX: '5px',
    floatY: '-4px',
    r0: '-5deg',
    r1: '1deg',
  },
  {
    id: 'forro',
    label: 'FORRÓ',
    vibe: 'Sanfona & alegria',
    accent: '#A18C5D',
    aura: 'rgba(161, 140, 93, 0.28)',
    badgeClass: 'font-editorial italic font-semibold tracking-[0.08em] text-[1.25rem] rounded-[3px] px-3.5 py-1 border border-dashed border-[#A18C5D] text-[#5D1E20] bg-[#E9D5B8]/92',
    activeClass: 'bg-[#A18C5D] text-[#FAF7F2] border-solid border-[#A18C5D] shadow-[0_10px_24px_-10px_rgba(161,140,93,0.75)]',
    slotClass: 'bottom-[24%] right-[-2%]',
    floatDur: '4.9s',
    floatX: '-5px',
    floatY: '-5px',
    r0: '4deg',
    r1: '-2deg',
  },
  {
    id: 'anos80',
    label: 'ANOS 80',
    vibe: 'Sintetizador retrô',
    accent: '#5D1E20',
    aura: 'rgba(184, 99, 46, 0.24)',
    badgeClass: 'font-display uppercase tracking-[0.14em] text-[0.95rem] rounded-[2px] px-3.5 py-1.5 border border-[#5D1E20]/50 text-[#5D1E20] bg-[#FAF7F2]/95 shadow-[3px_3px_0_#E9D5B8]',
    activeClass: 'bg-[#5D1E20] text-[#E9D5B8] border-[#5D1E20] shadow-[3px_3px_0_#B8632E]',
    slotClass: 'bottom-[10%] left-[4%]',
    floatDur: '5.8s',
    floatX: '4px',
    floatY: '5px',
    r0: '-3deg',
    r1: '2deg',
  },
  {
    id: 'eurodance',
    label: 'EURODANCE',
    vibe: 'Pista & 124 BPM',
    accent: '#1E2A3E',
    aura: 'rgba(30, 42, 62, 0.24)',
    badgeClass: 'font-sans-ui font-semibold uppercase tracking-[0.2em] text-[0.78rem] rounded-full px-3.5 py-2 border border-[#1E2A3E]/45 text-[#1E2A3E] bg-[#E9D5B8]/95',
    activeClass: 'bg-[#1E2A3E] text-[#E9D5B8] border-[#1E2A3E] shadow-[0_10px_24px_-10px_rgba(30,42,62,0.75)]',
    slotClass: 'bottom-[5%] right-[2%]',
    floatDur: '4.5s',
    floatX: '-4px',
    floatY: '5px',
    r0: '2.5deg',
    r1: '-2deg',
  },
];

function GenreRadialEffect({ genreId }: { genreId: VinylGenreDef['id'] }) {
  return (
    <motion.div
      key={genreId}
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.45, ease: CINE_EASE }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {genreId === 'pop' && (
        <svg viewBox="0 0 320 320" className="w-[290px] h-[290px]" fill="none">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const r = i % 2 === 0 ? 132 : 122;
            const x = 160 + Math.cos(rad) * r;
            const y = 160 + Math.sin(rad) * r;
            return (
              <motion.text
                key={deg}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#5D1E20"
                fontSize={i % 2 === 0 ? 15 : 10}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0.3, 1, 0.4], scale: [0.8, 1.2, 0.9] }}
                transition={{ duration: 0.95, delay: i * 0.06, repeat: Infinity }}
              >
                ✦
              </motion.text>
            );
          })}
          <circle cx="160" cy="160" r="126" stroke="#5D1E20" strokeOpacity="0.22" strokeDasharray="2 7" />
        </svg>
      )}

      {genreId === 'rock' && (
        <svg viewBox="0 0 320 320" className="w-[300px] h-[300px]" fill="none">
          {Array.from({ length: 16 }).map((_, i) => {
            const deg = i * 22.5;
            const rad = (deg * Math.PI) / 180;
            const r1 = 112;
            const r2 = i % 2 === 0 ? 144 : 128;
            return (
              <motion.line
                key={deg}
                x1={160 + Math.cos(rad) * r1}
                y1={160 + Math.sin(rad) * r1}
                x2={160 + Math.cos(rad) * r2}
                y2={160 + Math.sin(rad) * r2}
                stroke="#1E2A3E"
                strokeWidth={i % 2 === 0 ? 2 : 1.1}
                strokeOpacity="0.55"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, delay: i * 0.02, ease: CINE_EASE }}
              />
            );
          })}
        </svg>
      )}

      {genreId === 'brega' && (
        <svg viewBox="0 0 320 320" className="w-[295px] h-[295px]" fill="none">
          <circle cx="160" cy="160" r="118" stroke="#B8632E" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="160" cy="160" r="134" stroke="#B8632E" strokeOpacity="0.2" strokeWidth="1" />
          {[
            { x: 56, y: 92, ch: '♥' },
            { x: 264, y: 98, ch: '♪' },
            { x: 64, y: 230, ch: '♪' },
            { x: 256, y: 224, ch: '♥' },
          ].map((pt, i) => (
            <motion.text
              key={i}
              x={pt.x}
              y={pt.y}
              textAnchor="middle"
              fill="#B8632E"
              fontSize="16"
              initial={{ opacity: 0, y: pt.y + 10 }}
              animate={{ opacity: [0.35, 0.9, 0.35], y: [pt.y + 4, pt.y - 6, pt.y + 4] }}
              transition={{ duration: 1.4, delay: i * 0.12, repeat: Infinity }}
            >
              {pt.ch}
            </motion.text>
          ))}
        </svg>
      )}

      {genreId === 'forro' && (
        <svg viewBox="0 0 320 320" className="w-[295px] h-[295px]" fill="none">
          {/* Playful wavy accordion ribbon & festive chevron accents */}
          <path
            d="M 28 160 Q 44 136, 60 160 T 92 160 M 228 160 Q 244 136, 260 160 T 292 160"
            stroke="#A18C5D"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          {[0, 60, 120, 180, 240, 300].map((deg, i) => {
            const rad = (deg * Math.PI) / 180;
            const x = 160 + Math.cos(rad) * 130;
            const y = 160 + Math.sin(rad) * 130;
            return (
              <polygon
                key={deg}
                points={`${x},${y - 6} ${x + 6},${y} ${x},${y + 6} ${x - 6},${y}`}
                fill={i % 2 === 0 ? '#A18C5D' : '#B8632E'}
                fillOpacity="0.5"
              />
            );
          })}
        </svg>
      )}

      {genreId === 'anos80' && (
        <svg viewBox="0 0 340 280" className="w-[320px] h-[260px]" fill="none">
          {/* Editorial retro-80s horizontal scan/horizon stripes */}
          {[72, 92, 112, 132, 152, 172, 192, 212].map((y, i) => (
            <motion.line
              key={y}
              x1="18"
              y1={y}
              x2="322"
              y2={y}
              stroke={i % 2 === 0 ? '#5D1E20' : '#B8632E'}
              strokeOpacity={0.22 + (i % 3) * 0.08}
              strokeWidth={1 + (i >= 4 ? 0.6 : 0)}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.4, delay: i * 0.04, ease: CINE_EASE }}
              style={{ transformOrigin: '170px center' }}
            />
          ))}
        </svg>
      )}

      {genreId === 'eurodance' && (
        <div className="relative h-[240px] w-[240px] flex items-center justify-center">
          <span className="animate-beat-ring absolute inset-0 rounded-full border-2 border-[#1E2A3E]/55" />
          <span
            className="animate-beat-ring absolute inset-0 rounded-full border border-[#5D1E20]/50"
            style={{ animationDelay: '0.24s' }}
          />
          <span
            className="animate-beat-ring absolute inset-0 rounded-full border border-[#A18C5D]/60"
            style={{ animationDelay: '0.48s' }}
          />
        </div>
      )}
    </motion.div>
  );
}

export function Story20VinylMotion({
  paused,
  muted,
}: {
  paused: boolean;
  muted: boolean;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);

  const advance = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % VINYL_GENRES.length);
    setCycleKey((k) => k + 1);
  }, []);

  usePausableProgress(VINYL_BAR_MS, !paused, cycleKey, advance);

  const active = VINYL_GENRES[activeIdx];
  const selectGenre = (idx: number) => {
    setActiveIdx(idx);
    setCycleKey((k) => k + 1);
  };

  return (
    <div className="relative h-full w-full bg-[#FAF7F2] text-[#1E2A3E] flex flex-col justify-between pt-[74px] pb-[66px] px-5 overflow-hidden">
      {/* Dynamic subtle palette aura behind the spinning record */}
      <motion.div
        aria-hidden="true"
        animate={{ background: `radial-gradient(circle at center, ${active.aura}, transparent 66%)` }}
        transition={{ duration: 0.65, ease: CINE_EASE }}
        className="pointer-events-none absolute inset-x-0 top-[22%] h-[54%]"
      />
      <AmbientParticles tone="burgundy" count={7} />

      {/* Header */}
      <ParallaxLayer depth={6} className="relative z-10 text-center shrink-0">
        <RevealLine delay={0.05}>
          <span className="inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.28em] text-[#A18C5D]">
            <Disc3 className="w-3.5 h-3.5" />
            Ecléticos com orgulho
          </span>
        </RevealLine>
        <h2 className="mt-1.5 font-display text-[1.2rem] sm:text-[1.34rem] leading-[1.22] text-[#1E2A3E]">
          <RevealWords
            text="Nossa trilha sonora passou pelo pop, rock, brega, forró, anos 80 e eurodance."
            delay={0.1}
            stagger={0.032}
            highlightWords={['trilha', 'sonora']}
            highlightClassName="font-editorial italic text-[#5D1E20] text-[1.16em]"
          />
        </h2>
      </ParallaxLayer>

      {/* Centerpiece: Realistic Spinning Vinyl + Unique Genre Effects + 6 Orbital Badges */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center my-2">
        {/* Per-genre radial motion graphics */}
        <ParallaxLayer
          depth={-9}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            <GenreRadialEffect genreId={active.id} />
          </AnimatePresence>
        </ParallaxLayer>

        {/* Beat-synced subtle ring when audio is active */}
        {!paused && !muted && (
          <span
            aria-hidden="true"
            className="animate-beat-ring pointer-events-none absolute h-[216px] w-[216px] sm:h-[234px] sm:w-[234px] rounded-full border border-[#5D1E20]/25"
          />
        )}

        {/* Realistic spinning vinyl record + tonearm */}
        <ParallaxLayer depth={3} tilt={3} className="relative z-10">
          <div className="relative h-[212px] w-[212px] sm:h-[232px] sm:w-[232px] flex items-center justify-center">
            {/* Soft plinth shadow ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-full bg-[#1E2A3E]/12 blur-md"
            />

            {/* Interactive turntable disc */}
            <button
              {...stopGesture}
              type="button"
              data-testid="story20-vinyl"
              onClick={advance}
              aria-label={`Disco de vinil RN girando — gênero em destaque: ${active.label}. Toque para alternar gênero.`}
              className="relative h-full w-full rounded-full overflow-hidden border border-[#1E2A3E] shadow-[0_18px_36px_-18px_rgba(30,42,62,0.58)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5D1E20]"
            >
              {/* Rotating smooth vinyl LP with crisp anti-aliased SVG microgrooves (zero Moiré) */}
              <div
                className="animate-vinyl-lp absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at center, #141D2B 0%, #141D2B 39%, #1E2A3E 52%, #151F2E 68%, #223047 84%, #141D2B 100%)',
                }}
              >
                <svg
                  viewBox="0 0 240 240"
                  fill="none"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {[
                    54, 58, 62, 66, 70, 74, 78, 82, 86, 90, 94, 98, 102, 106,
                    110, 114,
                  ].map((r, idx) => {
                    const isTrackGap = r === 70 || r === 90 || r === 106;
                    return (
                      <circle
                        key={r}
                        cx="120"
                        cy="120"
                        r={r}
                        stroke={isTrackGap ? '#E9D5B8' : '#FAF7F2'}
                        strokeOpacity={
                          isTrackGap ? 0.19 : idx % 2 === 0 ? 0.08 : 0.045
                        }
                        strokeWidth={isTrackGap ? 0.9 : 0.6}
                      />
                    );
                  })}
                  {/* Subtle inner lead-out run-off spiral hint */}
                  <circle
                    cx="120"
                    cy="120"
                    r="49.5"
                    stroke="#E9D5B8"
                    strokeOpacity="0.24"
                    strokeWidth="0.7"
                    strokeDasharray="18 6 40 8"
                  />
                </svg>

                {/* Burgundy (#5D1E20) & Areia (#E9D5B8) Center Label rotating with the LP */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[40%] w-[40%] rounded-full bg-[#5D1E20] border-[2.5px] border-[#E9D5B8] flex items-center justify-center shadow-[inset_0_0_12px_rgba(20,29,43,0.45)]">
                  <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
                    <defs>
                      <path
                        id="rn-vinyl-label-arc"
                        d="M 60, 60 m -43, 0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
                      />
                    </defs>
                    <circle cx="60" cy="60" r="53" stroke="#E9D5B8" strokeOpacity="0.48" strokeWidth="0.9" fill="none" />
                    <circle cx="60" cy="60" r="35" stroke="#E9D5B8" strokeOpacity="0.3" strokeWidth="0.7" fill="none" />
                    <text
                      fill="#E9D5B8"
                      fontSize="7"
                      letterSpacing="2.3"
                      fontFamily="DM Sans, sans-serif"
                    >
                      <textPath href="#rn-vinyl-label-arc" startOffset="3%">
                        RN OFF DUTY • 2026 • LADO A •
                      </textPath>
                    </text>
                    {/* Centered RN monogram tucked cleanly above the spindle hole */}
                    <text
                      x="60"
                      y="46"
                      textAnchor="middle"
                      fill="#FAF7F2"
                      fontFamily="Bodoni Moda, Georgia, serif"
                      fontSize="16"
                      letterSpacing="1.8"
                    >
                      RN
                    </text>
                    {/* Tiny vintage 33⅓ RPM stamp cleanly below the spindle hole */}
                    <text
                      x="60"
                      y="81"
                      textAnchor="middle"
                      fill="#E9D5B8"
                      fillOpacity="0.88"
                      fontFamily="DM Sans, sans-serif"
                      fontSize="6.4"
                      letterSpacing="1.6"
                    >
                      33 RPM
                    </text>
                  </svg>
                </div>
              </div>

              {/* Stationary specular diagonal vinyl sheen (stays fixed while grooves spin underneath!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: `
                    conic-gradient(
                      from 22deg,
                      transparent 0deg 28deg,
                      rgba(250, 246, 238, 0.16) 44deg 52deg,
                      transparent 68deg 208deg,
                      rgba(233, 213, 184, 0.14) 224deg 232deg,
                      transparent 248deg 360deg
                    )
                  `,
                }}
              />

              {/* Subtle outer beveled rim highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-full border border-[#FAF7F2]/18"
              />

              {/* Metallic center spindle hole */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-[#FAF7F2] border-2 border-[#E9D5B8] shadow-[inset_0_1px_2px_rgba(30,42,62,0.55)] z-20"
              />
            </button>

            {/* Minimalist brass/olive turntable tonearm (lifts slightly when paused) */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 80 150"
              fill="none"
              initial={false}
              animate={{ rotate: paused ? -20 : 12 }}
              transition={{ duration: 0.7, ease: CINE_EASE }}
              style={{ transformOrigin: '60px 22px' }}
              className="pointer-events-none absolute -top-3 -right-7 w-[68px] h-[128px] z-20 drop-shadow-[0_4px_6px_rgba(30,42,62,0.28)]"
            >
              <circle cx="60" cy="22" r="14" fill="#E9D5B8" stroke="#1E2A3E" strokeWidth="1.4" />
              <circle cx="60" cy="22" r="6" fill="#5D1E20" />
              <path
                d="M 60 22 L 50 96 L 34 126"
                stroke="#A18C5D"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 60 22 L 50 96 L 34 126"
                stroke="#FAF7F2"
                strokeOpacity="0.5"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <rect
                x="24"
                y="118"
                width="14"
                height="20"
                rx="1.5"
                transform="rotate(28 31 128)"
                fill="#1E2A3E"
                stroke="#E9D5B8"
                strokeWidth="1"
              />
            </motion.svg>
          </div>
        </ParallaxLayer>

        {/* 6 Interactive Genre Badges emerging around the vinyl */}
        {VINYL_GENRES.map((g, i) => {
          const isCurrent = i === activeIdx;
          return (
            <div
              key={g.id}
              {...stopGesture}
              className={cn('absolute z-20', g.slotClass)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.45 }}
                animate={{ opacity: 1, scale: isCurrent ? 1.09 : 0.94 }}
                transition={{
                  duration: 0.55,
                  delay: i * 0.08,
                  ease: CINE_EASE,
                }}
              >
                <button
                  type="button"
                  data-testid={`genre-badge-${g.id}`}
                  data-active={isCurrent ? 'true' : 'false'}
                  onClick={() => selectGenre(i)}
                  aria-pressed={isCurrent}
                  className={cn(
                    'animate-gentle-float border backdrop-blur-xs leading-none transition-colors duration-300 cursor-pointer focus:outline-none',
                    g.badgeClass,
                    isCurrent && g.activeClass
                  )}
                  style={
                    {
                      animationDelay: `${i * 0.35}s`,
                      '--float-dur': g.floatDur,
                      '--float-x': g.floatX,
                      '--float-y': g.floatY,
                      '--float-r0': g.r0,
                      '--float-r1': g.r1,
                    } as React.CSSProperties
                  }
                >
                  {g.label}
                </button>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Active genre readout + tiny 6-dot selector */}
      <div className="relative z-10 shrink-0 text-center flex flex-col items-center gap-1.5">
        <AnimatePresence mode="wait">
          <motion.p
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: CINE_EASE }}
            className="font-editorial italic text-[1.08rem] leading-none text-[#5D1E20]"
          >
            {active.label} — <span className="text-[#1E2A3E]/80">{active.vibe}</span>
          </motion.p>
        </AnimatePresence>
        <div {...stopGesture} className="flex items-center gap-1.5 mt-0.5">
          {VINYL_GENRES.map((g, i) => (
            <button
              key={g.id}
              type="button"
              aria-label={`Destacar gênero ${g.label}`}
              onClick={() => selectGenre(i)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                i === activeIdx ? 'w-5 bg-[#5D1E20]' : 'w-1.5 bg-[#1E2A3E]/25 hover:bg-[#5D1E20]/55'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ====================================================================== */
/* STORY 21 — Interactive Wrapped Ranking (5º -> 1º, min. 8s each!)       */
/* ====================================================================== */
export function Story21WrappedRanking({
  paused,
  muted,
  audioStatus,
  onSelectTrack,
}: {
  paused: boolean;
  muted: boolean;
  audioStatus: StoryAudioStatus;
  onSelectTrack: (spec: StoryAudioSpec, forceRestart?: boolean) => void;
}) {
  // Index into WRAPPED_RANKING (0 = 5th place, ..., 4 = 1st place)
  const [revealedMax, setRevealedMax] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoSequence, setAutoSequence] = useState(true);
  const [stepKey, setStepKey] = useState(0);
  const [spotlightDone, setSpotlightDone] = useState(false);
  const [bufferTimedOut, setBufferTimedOut] = useState(false);

  const onSelectRef = useRef(onSelectTrack);
  onSelectRef.current = onSelectTrack;

  const activeItem = WRAPPED_RANKING[activeIdx];
  const isLast = activeIdx === WRAPPED_RANKING.length - 1;

  // Give buffering up to 3s before counting down so every track plays >= 8 full seconds,
  // while never stalling if the network is slow or offline.
  useEffect(() => {
    setBufferTimedOut(false);
    if (audioStatus !== 'loading' || muted || paused) return;
    const id = window.setTimeout(() => setBufferTimedOut(true), 3000);
    return () => window.clearTimeout(id);
  }, [audioStatus, stepKey, muted, paused]);

  const waitingForAudio = audioStatus === 'loading' && !muted && !bufferTimedOut;

  const handleStepComplete = useCallback(() => {
    if (activeIdx < WRAPPED_RANKING.length - 1) {
      const next = activeIdx + 1;
      setActiveIdx(next);
      setRevealedMax((m) => Math.max(m, next));
      setStepKey((k) => k + 1);
      onSelectRef.current(WRAPPED_RANKING[next].audio, false);
    } else {
      // 1st place spotlight finished — keep #1 looping until user manually advances!
      setAutoSequence(false);
      setSpotlightDone(true);
    }
  }, [activeIdx]);

  const stepProgress = usePausableProgress(
    activeItem.revealDurationMs,
    !paused && autoSequence && !waitingForAudio,
    stepKey,
    handleStepComplete
  );

  const remainingSec = Math.max(
    1,
    Math.ceil(((1 - stepProgress) * activeItem.revealDurationMs) / 1000)
  );

  const handlePickPosition = (idx: number) => {
    const item = WRAPPED_RANKING[idx];
    const isSame = idx === activeIdx;
    setAutoSequence(false);
    setActiveIdx(idx);
    setRevealedMax((m) => Math.max(m, idx));
    if (idx === WRAPPED_RANKING.length - 1) {
      setSpotlightDone(true);
    }
    onSelectRef.current(item.audio, isSame);
  };

  const handleReplaySequence = () => {
    setRevealedMax(0);
    setActiveIdx(0);
    setAutoSequence(true);
    setSpotlightDone(false);
    setStepKey((k) => k + 1);
    onSelectRef.current(WRAPPED_RANKING[0].audio, true);
  };

  // Display visually from 1st (top) to 5th (bottom) while revealing 5th -> 1st!
  const displayOrder = [4, 3, 2, 1, 0];
  const isFirstActive = activeItem.position === 1;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col justify-between pt-[72px] pb-[66px] px-5">
      {/* Subtle golden glow rising when #1 is revealed */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isFirstActive ? 0.55 : 0.22,
          scale: isFirstActive ? 1.12 : 1,
        }}
        transition={{ duration: 0.9, ease: CINE_EASE }}
        className="pointer-events-none absolute -top-10 inset-x-0 h-72 bg-[radial-gradient(circle_at_center,rgba(233,213,184,0.28),transparent_68%)]"
      />
      {isFirstActive && <AmbientParticles tone="sand" count={10} />}

      {/* Header */}
      <ParallaxLayer depth={5} className="relative z-10 shrink-0">
        <div className="flex items-center justify-between border-b border-[#E9D5B8]/28 pb-2 text-[8.5px] uppercase tracking-[0.26em] text-[#E9D5B8]">
          <span>RN Wrapped • 2026</span>
          <span className="tabular-nums" data-testid="wrapped-countdown">
            {autoSequence
              ? `${activeItem.position}º lugar • ${String(remainingSec).padStart(2, '0')}s`
              : 'Top 05 • Toque p/ ouvir'}
          </span>
        </div>
        <h2 className="mt-2.5 font-display text-[1.22rem] sm:text-[1.36rem] leading-[1.2] font-normal">
          <RevealLine delay={0.05}>
            E estes foram os nomes que mais marcaram a{' '}
            <span className="font-editorial italic text-[#E9D5B8] text-[1.42rem] sm:text-[1.55rem]">
              trilha sonora da RN
            </span>{' '}
            em 2026…
          </RevealLine>
        </h2>
      </ParallaxLayer>

      {/* Featured active spotlight banner */}
      <ParallaxLayer depth={7} className="relative z-10 my-2.5 shrink-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.position}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.42, ease: CINE_EASE }}
            className={cn(
              'relative overflow-hidden border px-4 py-3 rounded-[2px]',
              isFirstActive
                ? 'border-[#E9D5B8] bg-[#5D1E20]/85'
                : 'border-[#E9D5B8]/38 bg-[#141D2B]/75'
            )}
          >
            {isFirstActive && (
              <span
                aria-hidden="true"
                className="animate-sheen pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FAF7F2]/20 to-transparent"
              />
            )}
            <div className="relative flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.26em] text-[#E9D5B8]">
                  {isFirstActive ? (
                    <Crown className="w-3 h-3 text-[#E9D5B8]" />
                  ) : (
                    <Sparkles className="w-2.5 h-2.5 text-[#E9D5B8]" />
                  )}
                  {isFirstActive ? '1º Lugar • Mais Ouvido' : `${activeItem.position}º Lugar`}
                  <span className="opacity-65">• {activeItem.cueLabel}</span>
                </span>
                <p className="mt-0.5 font-display text-[1.45rem] sm:text-[1.6rem] leading-tight text-[#FAF7F2] truncate">
                  {activeItem.artistLabel}
                </p>
                <p className="font-editorial italic text-[1.05rem] leading-tight text-[#E9D5B8] truncate">
                  {activeItem.songLabel}
                </p>
              </div>
              <span className="font-display text-[2.6rem] leading-none text-[#E9D5B8]/90 tabular-nums shrink-0">
                {activeItem.rankLabel}
              </span>
            </div>

            {/* Active reveal timer hairline */}
            {autoSequence && (
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FAF7F2]/15">
                <div
                  className="h-full w-full origin-left bg-[#E9D5B8]"
                  style={{ transform: `scaleX(${stepProgress})` }}
                />
              </div>
            )}
            {!autoSequence && isLast && spotlightDone && (
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E9D5B8]/80" />
            )}
          </motion.div>
        </AnimatePresence>
      </ParallaxLayer>

      {/* Unified 1 -> 5 interactive ranking list (revealed progressively 5 -> 1) */}
      <ol
        {...stopGesture}
        className="relative z-20 flex-1 min-h-0 flex flex-col justify-center gap-2"
      >
        {displayOrder.map((idx) => {
          const item = WRAPPED_RANKING[idx];
          const isRevealed = idx <= revealedMax;
          const isCurrent = idx === activeIdx;
          const isTop = item.position === 1;

          return (
            <li key={item.position}>
              <button
                type="button"
                data-testid={`wrapped-rank-${item.position}`}
                onClick={() => handlePickPosition(idx)}
                aria-label={
                  isRevealed
                    ? `Ouvir ${item.position}º lugar: ${item.artistLabel} — ${item.songLabel}`
                    : `Revelar e ouvir ${item.position}º lugar`
                }
                className={cn(
                  'group w-full text-left border px-3 py-2 rounded-[2px] transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E9D5B8]',
                  isCurrent
                    ? isTop
                      ? 'border-[#E9D5B8] bg-[#FAF7F2]/14'
                      : 'border-[#E9D5B8]/70 bg-[#FAF7F2]/10'
                    : isRevealed
                      ? 'border-[#E9D5B8]/20 bg-[#141D2B]/35 hover:border-[#E9D5B8]/45 hover:bg-[#FAF7F2]/[0.06]'
                      : 'border-dashed border-[#FAF7F2]/14 bg-[#141D2B]/20 opacity-55 hover:opacity-80'
                )}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'font-display text-base tabular-nums w-6 shrink-0 leading-none',
                        isCurrent ? 'text-[#E9D5B8]' : 'text-[#E9D5B8]/65'
                      )}
                    >
                      {item.rankLabel}
                    </span>

                    {isRevealed ? (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.48, ease: CINE_EASE }}
                        className="min-w-0"
                      >
                        <span className="block font-display text-[1.02rem] sm:text-[1.08rem] leading-tight text-[#FAF7F2] truncate">
                          {item.artistLabel}
                        </span>
                        <span className="block font-editorial italic text-[12.5px] leading-tight text-[#E9D5B8]/80 truncate">
                          {item.songLabel}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="text-[9.5px] uppercase tracking-[0.24em] text-[#FAF7F2]/45">
                        {isTop ? '1º lugar • aguardando…' : 'Em instantes…'}
                      </span>
                    )}
                  </div>

                  <span className="shrink-0 flex items-center gap-1.5">
                    {isCurrent && !muted ? (
                      <span
                        className="flex items-end gap-[1.5px] h-3 w-3.5"
                        style={
                          {
                            '--eq-beat': `${(60 / (item.audio.bpm ?? 116)).toFixed(2)}s`,
                          } as React.CSSProperties
                        }
                        aria-hidden="true"
                      >
                        <span className={cn('w-[2px] h-full rounded-full bg-[#E9D5B8] eq-1', paused && 'eq-paused')} />
                        <span className={cn('w-[2px] h-full rounded-full bg-[#E9D5B8] eq-2', paused && 'eq-paused')} />
                        <span className={cn('w-[2px] h-full rounded-full bg-[#E9D5B8] eq-3', paused && 'eq-paused')} />
                      </span>
                    ) : (
                      <Play className="w-3 h-3 text-[#E9D5B8]/55 group-hover:text-[#E9D5B8] transition-colors" />
                    )}
                  </span>
                </div>

                {/* Animated proportional bar once revealed */}
                <div className="mt-1.5 ml-8.5 h-[3px] w-[calc(100%-2.125rem)] bg-[#FAF7F2]/10 overflow-hidden rounded-[1px]">
                  {isRevealed && (
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: item.bar / 100 }}
                      transition={{ duration: 0.75, ease: CINE_EASE }}
                      style={{ backgroundColor: item.color }}
                      className="h-full w-full origin-left"
                    />
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Subtle footer hint + replay 5->1 */}
      <div
        {...stopGesture}
        className="relative z-20 mt-2 flex items-center justify-between border-t border-[#E9D5B8]/20 pt-2 text-[8px] uppercase tracking-[0.2em] text-[#E9D5B8]/70 shrink-0"
      >
        <span>Toque em qualquer posição p/ ouvir</span>
        <button
          type="button"
          onClick={handleReplaySequence}
          className="inline-flex items-center gap-1 text-[#E9D5B8] hover:text-[#FAF7F2] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          Rever 5º→1º
        </button>
      </div>
    </div>
  );
}
