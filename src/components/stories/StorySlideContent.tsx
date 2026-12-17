import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Coffee,
  Headphones,
  Heart,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  MEDIA,
  TEAM_MEMBERS,
  type StoryAudioSpec,
} from '../../data/eventData';
import { storyAudio, type StoryAudioStatus } from '../../utils/storyAudioEngine';
import { RiverWave, SmartImage, SunCrest } from '../BrandMark';
import { CountUp } from '../CountUp';
import {
  BrazilFlightMap,
  MissionRadar,
  SealedEnvelope,
} from './StoryIllustrations';
import {
  Story02ObraMontage,
  Story10OfficeShowcase,
  Story11EnsaioReveal,
  Story20VinylMotion,
  Story21WrappedRanking,
} from './StoryInteractiveSlides';
import {
  AmbientParticles,
  ArchitecturalBackdrop,
  CameraFlash,
  CINE_EASE,
  CoffeeSteamOverlay,
  KenBurnsPhoto,
  ParallaxLayer,
  RevealLine,
  RevealWords,
  stopGesture,
} from './StoryMotion';
import { cn } from '../../utils/cn';

export interface StorySlideProps {
  storyId: number;
  paused: boolean;
  muted: boolean;
  audioStatus: StoryAudioStatus;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onVideoLoadedMetadata: () => void;
  facialPhoto: string | null;
  onFacialPhotoChange: (dataUrl: string | null) => void;
  onChromeChange: (chrome: 'light' | 'dark') => void;
  onSelectDynamicAudio: (spec: StoryAudioSpec, forceRestart?: boolean) => void;
  onReplayVignette: () => void;
  onReplay: () => void;
  onClose: () => void;
}

/** Discreet replay + optional local audio clip attachment for Stories 18 & 19 */
function VignetteControls({
  storageKey,
  replayLabel,
  tone,
  onReplay,
}: {
  storageKey: string;
  replayLabel: string;
  tone: 'light' | 'dark';
  onReplay: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [hasCustom, setHasCustom] = useState(() =>
    storyAudio.hasCustomAudio(storageKey)
  );

  const isLight = tone === 'light';

  return (
    <div {...stopGesture} className="flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={onReplay}
        className={cn(
          'inline-flex items-center gap-1.5 border px-3 py-1.5 text-[8.5px] font-medium uppercase tracking-[0.18em] rounded-full transition-colors cursor-pointer',
          isLight
            ? 'border-[#E9D5B8]/45 bg-[#FAF7F2]/8 hover:bg-[#FAF7F2]/16 text-[#FAF7F2]'
            : 'border-[#5D1E20]/35 bg-[#FAF7F2]/80 hover:bg-[#FAF7F2] text-[#5D1E20]'
        )}
      >
        <Volume2 className="w-3 h-3" />
        {replayLabel}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              storyAudio.setCustomAudio(storageKey, reader.result);
              setHasCustom(true);
            }
          };
          reader.readAsDataURL(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        title="Anexar arquivo de áudio próprio (MP3/M4A/WAV) neste navegador"
        aria-label={hasCustom ? 'Trocar áudio personalizado' : 'Anexar áudio personalizado'}
        className={cn(
          'inline-flex items-center gap-1 border px-2.5 py-1.5 text-[8px] uppercase tracking-[0.16em] rounded-full transition-colors cursor-pointer',
          isLight
            ? 'border-[#FAF7F2]/22 hover:border-[#E9D5B8]/60 text-[#E9D5B8]/75 hover:text-[#FAF7F2]'
            : 'border-[#1E2A3E]/22 hover:border-[#5D1E20]/50 text-[#1E2A3E]/65 hover:text-[#5D1E20]'
        )}
      >
        <Upload className="w-2.5 h-2.5" />
        {hasCustom ? 'Áudio ok' : 'Áudio'}
      </button>
    </div>
  );
}

/** Shared step indicator for the 4 individual metric slides (Stories 13–16) */
function MetricStepDots({
  active,
  tone,
}: {
  active: 1 | 2 | 3 | 4;
  tone: 'light' | 'dark';
}) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
      {[1, 2, 3, 4].map((n) => (
        <span
          key={n}
          className={cn(
            'h-[2px] rounded-full transition-all duration-500',
            n === active
              ? tone === 'light'
                ? 'w-7 bg-[#E9D5B8]'
                : 'w-7 bg-[#5D1E20]'
              : tone === 'light'
                ? 'w-2.5 bg-[#FAF7F2]/25'
                : 'w-2.5 bg-[#1E2A3E]/20'
          )}
        />
      ))}
    </div>
  );
}

/** Story 09 — Manaus → Rio flight slide. Keeps the exact ticket copy/layout;
 *  only watches the map arrival to gently highlight the boarding pass. */
function Story09Flight({ paused }: { paused: boolean }) {
  const [arrivedPulse, setArrivedPulse] = useState(false);

  useEffect(() => {
    if (paused) return;
    const check = () => {
      const pin = document.querySelector('[data-testid="map-gig-pin"]');
      const r = pin?.getAttribute('r');
      if (r && parseFloat(r) > 15) {
        setArrivedPulse(true);
      } else {
        setArrivedPulse(false);
      }
    };
    const id = window.setInterval(check, 200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FAF7F2] text-[#1E2A3E] flex flex-col justify-between pt-[74px] pb-[68px] px-5 sm:px-6">
      <ParallaxLayer depth={6} className="text-center shrink-0">
        <RevealLine delay={0.05}>
          <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#B8632E]">
            Embarque Imediato
          </span>
        </RevealLine>
        <h2 className="mt-1.5 font-display text-[1.52rem] sm:text-[1.72rem] leading-[1.14] text-[#5D1E20]">
          <RevealLine delay={0.14}>E mandamos uma para</RevealLine>
          <RevealLine delay={0.24}>
            um <span className="font-editorial italic text-[1.82rem]">outro plano</span>
          </RevealLine>
        </h2>
      </ParallaxLayer>

      <ParallaxLayer
        depth={-5}
        tilt={1.8}
        className="flex-1 min-h-0 flex items-center justify-center my-1"
      >
        <BrazilFlightMap paused={paused} />
      </ParallaxLayer>

      <ParallaxLayer depth={8} className="shrink-0">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{
            opacity: 1,
            y: 0,
            boxShadow: arrivedPulse
              ? '0 0 0 5px rgba(184, 99, 46, 0.16)'
              : '0 0 0 0px rgba(184, 99, 46, 0)',
          }}
          transition={{ duration: 0.75, delay: 0.25, ease: CINE_EASE }}
          data-testid="story09-ticket"
          className="border border-[#5D1E20]/35 bg-[#F3E9DA]/75 px-4 py-3 rounded-[2px]"
        >
          <div className="flex items-center justify-between border-b border-dashed border-[#5D1E20]/25 pb-2">
            <div>
              <span className="block text-[8px] uppercase tracking-[0.24em] text-[#1E2A3E]/55">
                Passageira
              </span>
              <span className="font-editorial italic text-xl text-[#5D1E20] leading-tight">
                Giovana
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-right">
              <span className="font-display text-lg text-[#1E2A3E]">MAO</span>
              <span className="text-[#B8632E] text-xs">→</span>
              <span className="font-display text-lg text-[#5D1E20]">GIG</span>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-[8.5px] uppercase tracking-[0.22em] text-[#1E2A3E]/65">
            <span>Manaus • Rio de Janeiro</span>
            <span>Voo RN 2026</span>
          </div>
        </motion.div>
      </ParallaxLayer>
    </div>
  );
}

export function StorySlideContent({
  storyId,
  paused,
  muted,
  audioStatus,
  videoRef,
  onVideoLoadedMetadata,
  facialPhoto,
  onFacialPhotoChange,
  onChromeChange,
  onSelectDynamicAudio,
  onReplayVignette,
  onReplay,
  onClose,
}: StorySlideProps) {
  switch (storyId) {
    /* ------------------------------------------------------------------ */
    /* STORY 01 — 2026 foi um ano de mudanças                             */
    /* ------------------------------------------------------------------ */
    case 1:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col justify-between pt-[74px] pb-[68px] px-5 sm:px-6">
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute -top-20 inset-x-0 h-64 bg-[radial-gradient(circle_at_center,rgba(233,213,184,0.16),transparent_70%)]"
          />
          <AmbientParticles tone="sand" count={7} />

          {/* Framed 3:4 photo (all 6 faces uncropped) with continuous Ken Burns + 3D parallax */}
          <ParallaxLayer
            depth={5}
            tilt={2.2}
            className="relative z-10 flex-1 min-h-0 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: CINE_EASE }}
              className="relative w-full max-h-full aspect-[3/4] p-1.5 border border-[#E9D5B8]/45 bg-[#FAF7F2]/[0.04]"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t border-l border-[#E9D5B8]" />
              <span aria-hidden="true" className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t border-r border-[#E9D5B8]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#E9D5B8]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#E9D5B8]" />
              <div className="h-full w-full overflow-hidden border border-[#E9D5B8]/22">
                <KenBurnsPhoto
                  src={MEDIA.story01.src}
                  fallback={MEDIA.story01.fallback}
                  alt={MEDIA.story01.alt}
                  variant="a"
                  parallaxDepth={-6}
                />
              </div>
            </motion.div>
          </ParallaxLayer>

          <ParallaxLayer depth={10} className="relative z-10 mt-4 shrink-0 text-left px-1">
            <RevealLine delay={0.1}>
              <div className="flex items-center gap-3 mb-2">
                <SunCrest className="w-10 text-[#E9D5B8]" strokeWidth={1.6} />
                <span className="text-[9px] uppercase tracking-[0.28em] text-[#E9D5B8]">
                  Retrospectiva • 2025 → 2026
                </span>
              </div>
            </RevealLine>
            <h2 className="font-display text-[1.62rem] sm:text-[1.82rem] leading-[1.14] font-normal">
              <RevealLine delay={0.18}>2026 foi um ano</RevealLine>
              <RevealLine delay={0.28}>de mudanças.</RevealLine>
            </h2>
            <p className="mt-2 font-editorial italic text-[1.28rem] sm:text-[1.42rem] leading-snug text-[#E9D5B8]">
              <RevealLine delay={0.44}>
                Algumas, inclusive, começaram em 2025…
              </RevealLine>
            </p>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 02 — A loonga obra (cinematic multi-photo montage)           */
    /* ------------------------------------------------------------------ */
    case 2:
      return <Story02ObraMontage paused={paused} />;

    /* ------------------------------------------------------------------ */
    /* STORY 03 — Saímos do escritório antigo (looping silent video)      */
    /* ------------------------------------------------------------------ */
    case 3:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#141D2B]">
          <ParallaxLayer depth={-6} className="h-full w-full scale-[1.03]">
            {/* Silent looping video so Loser – Tame Impala plays uninterrupted until user advances */}
            <video
              ref={videoRef}
              src={MEDIA.story03Video}
              poster={MEDIA.story03Poster}
              playsInline
              muted
              loop
              preload="auto"
              onLoadedMetadata={onVideoLoadedMetadata}
              aria-label="Vídeo da mudança saindo do escritório antigo"
              className="h-full w-full object-cover"
            />
          </ParallaxLayer>

          {/* Editorial scrims preserving the video's own bottom caption */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-[#141D2B]/88 via-[#141D2B]/48 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141D2B]/85 to-transparent" />

          {/* Subtle film-frame corner ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 top-[68px] bottom-[58px] border border-[#FAF7F2]/12"
          />

          <ParallaxLayer
            depth={9}
            className="absolute inset-x-0 top-[84px] px-6 text-center text-[#FAF7F2]"
          >
            <RevealLine delay={0.08}>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
                Embalando histórias • 2026
              </span>
            </RevealLine>
            <h2 className="mt-2 font-display text-[1.48rem] sm:text-[1.68rem] leading-[1.16] font-normal">
              <RevealWords
                text="No decorrer desse processo, saímos do escritório antigo"
                delay={0.16}
                stagger={0.05}
                highlightWords={['antigo']}
                highlightClassName="font-editorial italic text-[#E9D5B8] text-[1.15em]"
              />
            </h2>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 04 — E refizemos uma foto icônica (flash + dramatic zoom)    */
    /* ------------------------------------------------------------------ */
    case 4:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#F3E9DA] text-[#1E2A3E] flex flex-col pt-[74px] pb-[68px] px-5 sm:px-6">
          <CameraFlash triggerKey="story-04-flash" delay={0.08} peak={0.85} />

          <ParallaxLayer depth={6} className="text-center mb-3.5 shrink-0">
            <RevealLine delay={0.16}>
              <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#5D1E20]">
                Registro de Despedida
              </span>
            </RevealLine>
            <h2 className="mt-1.5 font-display text-[1.62rem] sm:text-[1.82rem] leading-[1.12] text-[#1E2A3E]">
              <RevealLine delay={0.24}>
                E refizemos uma{' '}
                <span className="font-editorial italic text-[#5D1E20] text-[1.9rem] sm:text-[2.08rem]">
                  foto icônica
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <ParallaxLayer
            depth={5}
            tilt={2.4}
            className="flex-1 min-h-0 flex flex-col"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, rotate: -1.4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.14, ease: CINE_EASE }}
              className="flex-1 min-h-0 flex flex-col bg-[#FAF7F2] border border-[#5D1E20]/32 p-3 pb-3.5 shadow-[0_14px_34px_-20px_rgba(30,42,62,0.38)]"
            >
              <div className="relative flex-1 min-h-0 overflow-hidden border border-[#E9D5B8]">
                <KenBurnsPhoto
                  src={MEDIA.story04.src}
                  fallback={MEDIA.story04.fallback}
                  alt={MEDIA.story04.alt}
                  variant="d"
                  objectPosition="50% 28%"
                  entranceScale={1.12}
                  parallaxDepth={-6}
                />
              </div>
              <div className="mt-2.5 flex items-baseline justify-between px-0.5 shrink-0">
                <span className="font-editorial italic text-base text-[#5D1E20]">
                  Último clique no antigo endereço
                </span>
                <span className="text-[8.5px] uppercase tracking-[0.22em] text-[#1E2A3E]/55">
                  RN • 2026
                </span>
              </div>
            </motion.div>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 05 — 80 dias num cativeiro (CountUp 80)                      */
    /* ------------------------------------------------------------------ */
    case 5:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col justify-between pt-[74px] pb-[68px] px-5 sm:px-6">
          <ParallaxLayer
            depth={4}
            tilt={2}
            className="relative flex-1 min-h-0 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: CINE_EASE }}
              className="relative w-full max-h-full aspect-[3/4] overflow-hidden border border-[#E9D5B8]/38 bg-[#141D2B]"
            >
              <KenBurnsPhoto
                src={MEDIA.story05.src}
                fallback={MEDIA.story05.fallback}
                alt={MEDIA.story05.alt}
                variant="b"
                parallaxDepth={-6}
                imgClassName="grayscale-[24%] contrast-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141D2B]/45 via-transparent to-[#141D2B]/20" />
              <span className="absolute top-3 left-3 bg-[#1E2A3E]/82 backdrop-blur-xs border border-[#E9D5B8]/30 px-2.5 py-1 text-[8px] uppercase tracking-[0.24em] text-[#E9D5B8]">
                Sala provisória
              </span>
            </motion.div>
          </ParallaxLayer>

          <ParallaxLayer depth={9} className="mt-4 shrink-0 px-1">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: CINE_EASE }}
              className="inline-flex items-baseline gap-2.5 border-b border-[#E9D5B8]/55 pb-1.5 mb-2.5"
            >
              <CountUp
                to={80}
                immediate
                paused={paused}
                durationMs={1500}
                className="font-display text-[3.9rem] sm:text-[4.3rem] leading-[0.86] text-[#E9D5B8] tabular-nums"
              />
              <span className="text-[10.5px] uppercase tracking-[0.28em] text-[#FAF7F2]/88">
                dias exatos
              </span>
            </motion.div>

            <h2 className="font-display text-[1.32rem] sm:text-[1.48rem] leading-[1.2] font-normal">
              <RevealWords
                text="Depois disso, passamos um período de exatos 80 dias num cativeiro, acreditam?"
                delay={0.18}
                stagger={0.04}
                highlightWords={['cativeiro']}
                highlightClassName="font-editorial italic text-[#E9D5B8] text-[1.15em]"
              />
            </h2>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 06 — Saudades do café delA (warm glow + rising steam)        */
    /* ------------------------------------------------------------------ */
    case 6:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#FAF7F2] text-[#1E2A3E] flex flex-col pt-[74px] pb-[68px] px-5 sm:px-6">
          {/* Ambient warm glow behind header */}
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute -top-16 inset-x-0 h-56 bg-[radial-gradient(circle_at_center,rgba(184,99,46,0.16),transparent_70%)]"
          />

          <ParallaxLayer depth={6} className="relative z-10 flex flex-col items-center text-center mb-3.5 shrink-0">
            <RevealLine delay={0.06}>
              <span className="inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.26em] text-[#B8632E]">
                <Coffee className="w-3.5 h-3.5 stroke-[1.6]" />
                Menção Honrosa
              </span>
            </RevealLine>
            <h2 className="mt-1.5 font-display text-[1.56rem] sm:text-[1.76rem] leading-[1.15] text-[#5D1E20]">
              <RevealLine delay={0.14}>Aposto que sentem</RevealLine>
              <RevealLine delay={0.24}>
                saudades do café{' '}
                <span className="font-editorial italic underline decoration-[#B8632E]/50 underline-offset-4">
                  delA
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <ParallaxLayer
            depth={5}
            tilt={2.2}
            className="relative z-10 flex-1 min-h-0"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.14, ease: CINE_EASE }}
              className="relative h-full w-full p-2 border border-[#5D1E20]/35 bg-[#E9D5B8]/50"
            >
              <div className="relative h-full w-full overflow-hidden border border-[#FAF7F2]">
                <KenBurnsPhoto
                  src={MEDIA.story06.src}
                  fallback={MEDIA.story06.fallback}
                  alt={MEDIA.story06.alt}
                  variant="c"
                  objectPosition="50% 18%"
                  parallaxDepth={-6}
                  imgClassName="sepia-[6%] saturate-[1.04]"
                />
                <CoffeeSteamOverlay />
              </div>
            </motion.div>
          </ParallaxLayer>

          <RevealLine delay={0.42} className="relative z-10 mt-2.5 shrink-0 text-center">
            <p className="font-editorial italic text-[15.5px] text-[#1E2A3E]/75">
              O verdadeiro patrimônio afetivo das nossas manhãs.
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 07 — Perdemos uma guerreira (NEW Story 07.jpg 9:16 card!)    */
    /* ------------------------------------------------------------------ */
    case 7:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col pt-[72px] pb-[66px] px-5">
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute inset-x-0 top-20 h-80 bg-[radial-gradient(circle_at_center,rgba(233,213,184,0.22),transparent_68%)]"
          />
          <AmbientParticles tone="rose" count={8} />

          <ParallaxLayer depth={6} className="relative z-10 text-center shrink-0 mb-3">
            <RevealLine delay={0.05}>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
                Tributo Dramático • 2026
              </span>
            </RevealLine>
            <h2 className="mt-1 font-display text-[1.42rem] sm:text-[1.6rem] leading-[1.15] font-normal">
              <RevealLine delay={0.14}>
                Nesse ano também perdemos
              </RevealLine>
              <RevealLine delay={0.24}>
                uma{' '}
                <span className="font-editorial italic text-[#E9D5B8] text-[1.72rem]">
                  guerreira
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          {/* Rectangular 9:16 editorial frame so "A CELEBRATION of Life" stays 100% intact */}
          <ParallaxLayer
            depth={5}
            tilt={2.4}
            className="relative z-10 flex-1 min-h-0 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.95, delay: 0.16, ease: CINE_EASE }}
              className="relative h-full max-w-full aspect-[9/16] p-1.5 border border-[#E9D5B8]/65 bg-[#FAF7F2]/[0.06] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)]"
            >
              <div className="relative h-full w-full overflow-hidden border border-[#E9D5B8]/35 bg-[#FDF4F6]">
                <KenBurnsPhoto
                  src={MEDIA.story07.src}
                  fallback={MEDIA.story07.fallback}
                  alt={MEDIA.story07.alt}
                  variant="a"
                  objectPosition="50% 50%"
                  parallaxDepth={0}
                  entranceScale={1.04}
                />
              </div>
            </motion.div>
          </ParallaxLayer>

          <RevealLine delay={0.42} className="relative z-10 mt-2.5 text-center shrink-0">
            <p className="font-editorial italic text-[1.35rem] leading-none text-[#FAF7F2]">
              Lyzandra
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 08 — Consolidamos outra (Official Story 08.png + Golden)     */
    /* ------------------------------------------------------------------ */
    case 8:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col pt-[74px] pb-[66px] px-5">
          {/* Radiant moonlit pop-editorial glow */}
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute inset-x-0 top-16 h-80 bg-[radial-gradient(circle_at_center,rgba(233,213,184,0.28),transparent_68%)]"
          />
          <AmbientParticles tone="sand" count={10} />

          <ParallaxLayer depth={7} className="text-center shrink-0 z-10">
            <RevealLine delay={0.05}>
              <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
                <Sparkles className="w-3 h-3 text-[#E9D5B8]" />
                Huntr/x • Era Golden
                <Sparkles className="w-3 h-3 text-[#E9D5B8]" />
              </span>
            </RevealLine>
            <h2 className="mt-1 font-display text-[1.72rem] sm:text-[1.95rem] leading-tight font-normal">
              <RevealLine delay={0.14}>
                Consolidamos{' '}
                <span className="font-editorial italic text-[#E9D5B8] text-[2.05rem]">
                  outra
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <ParallaxLayer
            depth={5}
            tilt={2.6}
            className="relative z-10 flex-1 min-h-0 my-3 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: CINE_EASE }}
              className="relative h-full max-h-[470px] w-auto max-w-full aspect-[2/3] border border-[#E9D5B8]/65 p-1.5 bg-[#141D2B]/70 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.65)]"
            >
              <div className="relative h-full w-full overflow-hidden border border-[#E9D5B8]/35">
                <KenBurnsPhoto
                  src={MEDIA.story08.src}
                  fallback={MEDIA.story08.fallback}
                  alt={MEDIA.story08.alt}
                  variant="d"
                  objectPosition="50% 44%"
                  entranceScale={1.08}
                  parallaxDepth={-5}
                />

                {/* Shimmering diagonal pop-editorial sheen */}
                <span
                  aria-hidden="true"
                  className="animate-sheen pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FAF7F2]/24 to-transparent"
                />

                {/* Twinkling editorial stars */}
                <span
                  aria-hidden="true"
                  className="animate-twinkle pointer-events-none absolute top-[11%] left-[18%] text-[#FAF7F2] text-sm"
                  style={{ '--tw-dur': '2.2s' } as React.CSSProperties}
                >
                  ✦
                </span>
                <span
                  aria-hidden="true"
                  className="animate-twinkle pointer-events-none absolute top-[16%] right-[16%] text-[#E9D5B8] text-base"
                  style={{ '--tw-dur': '2.7s', animationDelay: '0.6s' } as React.CSSProperties}
                >
                  ✦
                </span>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E2A3E]/88 via-[#1E2A3E]/35 to-transparent pt-9 pb-3 px-4 text-center">
                  <p className="font-editorial italic text-2xl leading-none text-[#FAF7F2]">
                    Luan
                  </p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.28em] text-[#E9D5B8]">
                    Nossa Guerreira do K-Pop
                  </p>
                </div>
              </div>
            </motion.div>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 09 — Mandamos uma para outro plano (Manaus → Rio + Gio)      */
    /* ------------------------------------------------------------------ */
    case 9:
      return <Story09Flight paused={paused} />;

    /* ------------------------------------------------------------------ */
    /* STORY 10 — Escritório novo (5 fotos + frase de recompensa)         */
    /* ------------------------------------------------------------------ */
    case 10:
      return (
        <Story10OfficeShowcase
          paused={paused}
          onChromeChange={onChromeChange}
        />
      );

    /* ------------------------------------------------------------------ */
    /* STORY 11 — Catraca -> "Ops, corta!" -> Story 11.jpg                */
    /* ------------------------------------------------------------------ */
    case 11:
      return (
        <Story11EnsaioReveal
          paused={paused}
          facialPhoto={facialPhoto}
          onFacialPhotoChange={onFacialPhotoChange}
          onChromeChange={onChromeChange}
        />
      );

    /* ------------------------------------------------------------------ */
    /* STORY 12 — Interlúdio (início de Work Bitch contínuo 12–16)        */
    /* ------------------------------------------------------------------ */
    case 12:
      return (
        <div className="relative h-full w-full bg-[#5D1E20] text-[#FAF7F2] flex flex-col items-center justify-center pt-[76px] pb-[68px] px-8 text-center overflow-hidden">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.95, ease: CINE_EASE }}
            className="pointer-events-none absolute inset-4 top-[68px] bottom-[60px] border border-[#E9D5B8]/32"
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.1, ease: CINE_EASE }}
            className="pointer-events-none absolute inset-6 top-[76px] bottom-[68px] border border-[#E9D5B8]/16"
          />
          <AmbientParticles tone="sand" count={8} />

          <ParallaxLayer depth={8} className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: CINE_EASE }}
            >
              <SunCrest className="w-16 text-[#E9D5B8] mb-7" strokeWidth={1.45} />
            </motion.div>

            <RevealLine delay={0.1}>
              <p className="text-[9.5px] uppercase tracking-[0.32em] text-[#E9D5B8]/82">
                Pausa para os fatos
              </p>
            </RevealLine>

            <h2 className="mt-5 font-editorial italic text-[1.92rem] sm:text-[2.15rem] leading-[1.22] font-normal text-[#FAF7F2]">
              <RevealWords
                text="Entre uma obra, uma mudança e um cativeiro…"
                delay={0.18}
                stagger={0.055}
              />
            </h2>

            <p className="mt-5 font-display text-[1.85rem] sm:text-[2.1rem] leading-[1.12] text-[#E9D5B8]">
              <RevealLine delay={0.7}>a gente também</RevealLine>
              <RevealLine delay={0.82}>trabalhou.</RevealLine>
            </p>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.6 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.75, delay: 0.95, ease: CINE_EASE }}
              className="mt-8"
            >
              <RiverWave className="w-20 text-[#E9D5B8]/70" strokeWidth={1.3} />
            </motion.div>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 13 — +2.200 Imagens                                          */
    /* ------------------------------------------------------------------ */
    case 13:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-7 text-center">
          <ParallaxLayer depth={-8} className="absolute inset-0">
            <ArchitecturalBackdrop tone="light" variant="grid" />
          </ParallaxLayer>
          <AmbientParticles tone="sand" count={12} />

          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
              Balanço 2026 • 01 / 04
            </span>
            <MetricStepDots active={1} tone="light" />
          </div>

          <ParallaxLayer depth={10} className="relative z-10 flex flex-col items-center">
            <RevealLine delay={0.08}>
              <p className="font-editorial italic text-[1.5rem] text-[#FAF7F2]/88">
                Fizemos mais de
              </p>
            </RevealLine>

            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: CINE_EASE }}
              className="my-3"
            >
              <CountUp
                to={2200}
                prefix="+"
                immediate
                paused={paused}
                durationMs={1650}
                className="block font-display text-[4.6rem] sm:text-[5.25rem] leading-[0.9] text-[#E9D5B8] tabular-nums tracking-[-0.02em]"
              />
            </motion.div>

            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.35, ease: CINE_EASE }}
              className="h-px w-20 bg-[#E9D5B8]/60 my-2"
            />

            <RevealLine delay={0.32}>
              <h2 className="font-display uppercase tracking-[0.18em] text-[1.55rem] sm:text-[1.75rem] text-[#FAF7F2]">
                Imagens
              </h2>
            </RevealLine>
          </ParallaxLayer>

          <RevealLine delay={0.5} className="relative z-10">
            <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#E9D5B8]/70">
              Renders, estudos &amp; cada detalhe em cena
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 14 — +12 projetos de executivos                              */
    /* ------------------------------------------------------------------ */
    case 14:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#FAF7F2] text-[#1E2A3E] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-7 text-center">
          <ParallaxLayer depth={-8} className="absolute inset-0">
            <ArchitecturalBackdrop tone="dark" variant="elevation" />
          </ParallaxLayer>
          <AmbientParticles tone="burgundy" count={8} />

          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#5D1E20]">
              Balanço 2026 • 02 / 04
            </span>
            <MetricStepDots active={2} tone="dark" />
          </div>

          <ParallaxLayer depth={10} className="relative z-10 flex flex-col items-center">
            <RevealLine delay={0.08}>
              <p className="font-editorial italic text-[1.5rem] text-[#1E2A3E]/82">
                Entregamos mais de
              </p>
            </RevealLine>

            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: CINE_EASE }}
              className="my-3"
            >
              <CountUp
                to={12}
                prefix="+"
                immediate
                paused={paused}
                durationMs={1250}
                className="block font-display text-[6.2rem] sm:text-[6.8rem] leading-[0.86] text-[#5D1E20] tabular-nums"
              />
            </motion.div>

            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.32, ease: CINE_EASE }}
              className="h-px w-20 bg-[#5D1E20]/45 my-2"
            />

            <h2 className="font-display text-[1.6rem] sm:text-[1.8rem] leading-[1.18] text-[#1E2A3E]">
              <RevealLine delay={0.3}>projetos de</RevealLine>
              <RevealLine delay={0.4}>
                <span className="font-editorial italic text-[#5D1E20] text-[1.95rem]">
                  executivos
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <RevealLine delay={0.52} className="relative z-10">
            <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#A18C5D]">
              Precisão do traço até a obra
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 15 — 170 ambientes                                           */
    /* ------------------------------------------------------------------ */
    case 15:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#E9D5B8] text-[#1E2A3E] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-7 text-center">
          <ParallaxLayer depth={-8} className="absolute inset-0">
            <ArchitecturalBackdrop tone="dark" variant="rooms" />
          </ParallaxLayer>

          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#5D1E20]">
              Balanço 2026 • 03 / 04
            </span>
            <MetricStepDots active={3} tone="dark" />
          </div>

          <ParallaxLayer depth={10} className="relative z-10 flex flex-col items-center">
            <div className="border border-[#5D1E20]/30 bg-[#FAF7F2]/88 backdrop-blur-xs px-9 py-8 rounded-[2px]">
              <RevealLine delay={0.08}>
                <p className="font-editorial italic text-[1.5rem] text-[#1E2A3E]/82">
                  Criamos
                </p>
              </RevealLine>

              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.16, ease: CINE_EASE }}
                className="my-2"
              >
                <CountUp
                  to={170}
                  immediate
                  paused={paused}
                  durationMs={1500}
                  className="block font-display text-[5.4rem] sm:text-[6rem] leading-[0.88] text-[#5D1E20] tabular-nums"
                />
              </motion.div>

              <RevealLine delay={0.32}>
                <h2 className="mt-2 font-display uppercase tracking-[0.16em] text-[1.35rem] sm:text-[1.5rem] text-[#1E2A3E]">
                  ambientes
                </h2>
              </RevealLine>
            </div>
          </ParallaxLayer>

          <RevealLine delay={0.5} className="relative z-10">
            <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#1E2A3E]/70">
              Novos espaços imaginados e assinados
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 16 — 33 layouts                                              */
    /* ------------------------------------------------------------------ */
    case 16:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-7 text-center">
          <ParallaxLayer depth={-8} className="absolute inset-0">
            <ArchitecturalBackdrop tone="light" variant="modules" />
          </ParallaxLayer>
          <AmbientParticles tone="sand" count={9} />

          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#E9D5B8]">
              Balanço 2026 • 04 / 04
            </span>
            <MetricStepDots active={4} tone="light" />
          </div>

          <ParallaxLayer depth={10} className="relative z-10 flex flex-col items-center">
            <RevealLine delay={0.08}>
              <p className="font-editorial italic text-[1.5rem] text-[#FAF7F2]/88">
                E desenvolvemos
              </p>
            </RevealLine>

            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: CINE_EASE }}
              className="my-3"
            >
              <CountUp
                to={33}
                immediate
                paused={paused}
                durationMs={1350}
                className="block font-display text-[6rem] sm:text-[6.6rem] leading-[0.86] text-[#E9D5B8] tabular-nums"
              />
            </motion.div>

            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.34, ease: CINE_EASE }}
              className="h-px w-20 bg-[#B8632E] my-2"
            />

            <RevealLine delay={0.32}>
              <h2 className="font-display uppercase tracking-[0.2em] text-[1.45rem] sm:text-[1.65rem] text-[#FAF7F2]">
                layouts
              </h2>
            </RevealLine>
          </ParallaxLayer>

          <RevealLine delay={0.5} className="relative z-10">
            <p className="text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.12em] text-[#E9D5B8]/75 whitespace-nowrap">
              +2.200 imagens • +12 executivos • 170 ambientes • 33 layouts
            </p>
          </RevealLine>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 17 — E, enquanto tudo isso acontecia, ouvimos muita coisa…   */
    /* ------------------------------------------------------------------ */
    case 17:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#5D1E20] text-[#FAF7F2] flex flex-col items-center justify-center pt-[78px] pb-[70px] px-8 text-center">
          {/* Concentric pulsing acoustic rings */}
          <ParallaxLayer
            depth={-8}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="relative h-72 w-72 flex items-center justify-center">
              <span className="animate-radar-ping absolute inset-0 rounded-full border border-[#E9D5B8]/35" />
              <span
                className="animate-radar-ping absolute inset-0 rounded-full border border-[#E9D5B8]/28"
                style={{ animationDelay: '1.05s' }}
              />
              <span
                className="animate-radar-ping absolute inset-0 rounded-full border border-[#E9D5B8]/22"
                style={{ animationDelay: '2.1s' }}
              />
              <span className="h-48 w-48 rounded-full border border-dashed border-[#E9D5B8]/25 animate-vinyl" />
            </div>
          </ParallaxLayer>

          <ParallaxLayer depth={10} className="relative z-10 flex flex-col items-center max-w-[305px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: CINE_EASE }}
              className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#E9D5B8]/55 bg-[#FAF7F2]/8"
            >
              <Headphones className="w-6 h-6 text-[#E9D5B8] stroke-[1.4]" />
            </motion.div>

            <RevealLine delay={0.1}>
              <span className="text-[9px] uppercase tracking-[0.32em] text-[#E9D5B8]/85">
                No fone &amp; na caixa de som
              </span>
            </RevealLine>

            <h2 className="mt-5 font-display text-[1.78rem] sm:text-[2.02rem] leading-[1.2] font-normal">
              <RevealWords
                text="E, enquanto tudo isso acontecia, a gente ouviu muita coisa…"
                delay={0.18}
                stagger={0.06}
                highlightWords={['muita', 'coisa']}
                highlightClassName="font-editorial italic text-[#E9D5B8] text-[1.16em]"
              />
            </h2>

            {/* Rhythmic acoustic waveform */}
            <div
              className="mt-8 flex items-end justify-center gap-1.5 h-8"
              style={{ '--eq-beat': '0.48s' } as React.CSSProperties}
              aria-hidden="true"
            >
              {[38, 72, 52, 95, 64, 100, 48, 88, 60, 82, 42].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className={cn(
                    'w-[3px] rounded-full bg-[#E9D5B8]/85',
                    `eq-${(i % 5) + 1}`,
                    paused && 'eq-paused'
                  )}
                />
              ))}
            </div>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 18 — 233 episódios de Não Inviabilize (Story 18.jpg + Déia!) */
    /* ------------------------------------------------------------------ */
    case 18:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[74px] pb-[66px] px-5 text-center">
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute top-16 inset-x-0 h-72 bg-[radial-gradient(circle_at_center,rgba(233,213,184,0.18),transparent_68%)]"
          />

          <ParallaxLayer depth={6} className="relative z-10 shrink-0">
            <RevealLine delay={0.05}>
              <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.28em] text-[#E9D5B8]">
                <Headphones className="w-3 h-3" />
                Podcast do Ano
              </span>
            </RevealLine>
            <h2 className="mt-1.5 font-display text-[1.32rem] sm:text-[1.48rem] leading-[1.18] font-normal max-w-[320px]">
              <RevealLine delay={0.14}>
                Este ano ouvimos{' '}
                <span className="text-[#E9D5B8] font-medium tabular-nums">
                  <CountUp to={233} immediate paused={paused} durationMs={1400} />
                </span>{' '}
                episódios
              </RevealLine>
              <RevealLine delay={0.24}>
                de{' '}
                <span className="font-editorial italic text-[#E9D5B8] text-[1.6rem]">
                  Não Inviabilize
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          {/* Editorial portrait of Déia Freitas with Ken Burns + animated "Oi, gentii!" ribbon */}
          <ParallaxLayer
            depth={5}
            tilt={2.2}
            className="relative z-10 flex-1 min-h-0 my-3 flex items-center justify-center w-full"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.14, ease: CINE_EASE }}
              className="relative h-full max-h-[445px] max-w-full aspect-[3/4] p-1.5 border border-[#E9D5B8]/55 bg-[#FAF7F2]/[0.05]"
            >
              <div className="relative h-full w-full overflow-hidden border border-[#E9D5B8]/25">
                <KenBurnsPhoto
                  src={MEDIA.story18.src}
                  fallback={MEDIA.story18.fallback}
                  alt={MEDIA.story18.alt}
                  variant="a"
                  objectPosition="50% 25%"
                  parallaxDepth={-5}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#141D2B]/90 via-[#141D2B]/40 to-transparent" />

                {/* Big 233 overlay badge */}
                <div className="pointer-events-none absolute inset-x-3.5 bottom-3 flex items-end justify-between text-left">
                  <div>
                    <CountUp
                      to={233}
                      immediate
                      paused={paused}
                      durationMs={1500}
                      className="block font-display text-[2.7rem] leading-[0.86] text-[#E9D5B8] tabular-nums"
                    />
                    <span className="mt-1 block text-[8px] uppercase tracking-[0.24em] text-[#FAF7F2]/85">
                      episódios ouvidos
                    </span>
                  </div>
                  <div
                    className="flex items-end gap-[2px] h-5 pb-0.5"
                    aria-hidden="true"
                  >
                    {[55, 95, 65, 100, 48, 82].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}%` }}
                        className={cn(
                          'w-[2.5px] rounded-full bg-[#E9D5B8]',
                          `eq-${(i % 5) + 1}`,
                          (paused || muted) && 'eq-paused opacity-50'
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Playful synchronized "Oi, gentii!" editorial quote pill */}
              <motion.div
                initial={{ opacity: 0, scale: 0.75, rotate: -6, y: 8 }}
                animate={{ opacity: 1, scale: 1, rotate: -3, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 16,
                  delay: 0.35,
                }}
                className="pointer-events-none absolute -top-3 -right-2 bg-[#FAF7F2] text-[#5D1E20] border border-[#5D1E20]/40 px-3 py-1 rounded-full shadow-sm"
              >
                <span className="font-editorial italic text-base font-medium leading-none">
                  “Oi, gentii!”
                </span>
              </motion.div>
            </motion.div>
          </ParallaxLayer>

          <div className="relative z-20 shrink-0">
            <VignetteControls
              storageKey="rn-off-duty-2026-audio-18"
              replayLabel="Ouvir “Oi, gentii”"
              tone="light"
              onReplay={onReplayVignette}
            />
          </div>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 19 — Vovozinha mais amada (Story 19.jpg + Lorelay Fox!)      */
    /* ------------------------------------------------------------------ */
    case 19:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#E9D5B8] text-[#1E2A3E] flex flex-col items-center justify-between pt-[74px] pb-[66px] px-5 text-center">
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute inset-x-0 top-16 h-72 bg-[radial-gradient(circle_at_center,rgba(250,246,238,0.65),transparent_70%)]"
          />

          <ParallaxLayer depth={6} className="relative z-10 shrink-0">
            <RevealLine delay={0.05}>
              <span className="inline-flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.28em] text-[#5D1E20]">
                <Heart className="w-3 h-3 fill-[#5D1E20]" />
                Companhia Diária
              </span>
            </RevealLine>
            <h2 className="mt-1.5 font-display text-[1.28rem] sm:text-[1.44rem] leading-[1.18] text-[#1E2A3E] max-w-[325px]">
              <RevealLine delay={0.14}>
                Incontáveis vídeos e podcasts da
              </RevealLine>
              <RevealLine delay={0.24}>
                <span className="font-editorial italic text-[#5D1E20] text-[1.58rem]">
                  vovozinha mais amada
                </span>{' '}
                da internet
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <ParallaxLayer
            depth={5}
            tilt={2.4}
            className="relative z-10 flex-1 min-h-0 my-3 flex items-center justify-center w-full"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 190,
                damping: 18,
                delay: 0.14,
              }}
              className="relative h-full max-h-[455px] max-w-full aspect-[2/3] p-2 border border-[#5D1E20]/40 bg-[#FAF7F2] shadow-[0_16px_34px_-20px_rgba(30,42,62,0.42)]"
            >
              <div className="relative h-full w-full overflow-hidden border border-[#E9D5B8] bg-white">
                <KenBurnsPhoto
                  src={MEDIA.story19.src}
                  fallback={MEDIA.story19.fallback}
                  alt={MEDIA.story19.alt}
                  variant="c"
                  objectPosition="50% 18%"
                  parallaxDepth={-5}
                />
              </div>

              {/* Synchronized "Ai, Jesus Nazareno!" editorial stamp */}
              <motion.div
                initial={{ opacity: 0, scale: 0.65, rotate: 8, y: 12 }}
                animate={{ opacity: 1, scale: 1, rotate: 2.5, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 15,
                  delay: 0.42,
                }}
                className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#5D1E20] text-[#FAF7F2] border border-[#E9D5B8] px-4 py-1.5 rounded-full whitespace-nowrap shadow-sm"
              >
                <span className="font-editorial italic text-[1.05rem] leading-none">
                  “Ai, Jesus Nazareno!”
                </span>
              </motion.div>
            </motion.div>
          </ParallaxLayer>

          <div {...stopGesture} className="relative z-20 mt-2 shrink-0">
            <button
              type="button"
              onClick={onReplayVignette}
              className="inline-flex items-center gap-1.5 border border-[#5D1E20]/35 bg-[#FAF7F2]/82 hover:bg-[#FAF7F2] text-[#5D1E20] px-3.5 py-1.5 text-[8.5px] font-medium uppercase tracking-[0.18em] rounded-full transition-colors cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              Repetir áudio
            </button>
          </div>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 20 — Realistic Spinning Vinyl & 6 Genre Motion Graphics      */
    /* ------------------------------------------------------------------ */
    case 20:
      return <Story20VinylMotion paused={paused} muted={muted} />;

    /* ------------------------------------------------------------------ */
    /* STORY 21 — Ranking Interativo Estilo Wrapped (5º -> 1º, mín. 8s)   */
    /* ------------------------------------------------------------------ */
    case 21:
      return (
        <Story21WrappedRanking
          paused={paused}
          muted={muted}
          audioStatus={audioStatus}
          onSelectTrack={onSelectDynamicAudio}
        />
      );

    /* ------------------------------------------------------------------ */
    /* STORY 22 — Fizemos muita coisa juntos (Good Life — início)         */
    /* ------------------------------------------------------------------ */
    case 22: {
      const tiles = [
        { src: MEDIA.story01.src, fb: MEDIA.story01.fallback, pos: '50% 22%', kb: 'kb-a' },
        { src: MEDIA.story10[0].src, fb: MEDIA.story10[0].fallback, pos: '50% 45%', kb: 'kb-b' },
        { src: MEDIA.story02[0].src, fb: MEDIA.story02[0].fallback, pos: '50% 50%', kb: 'kb-c' },
        { src: MEDIA.story04.src, fb: MEDIA.story04.fallback, pos: '50% 26%', kb: 'kb-d' },
        { src: MEDIA.story11.src, fb: MEDIA.story11.fallback, pos: '50% 40%', kb: 'kb-a' },
        { src: MEDIA.story05.src, fb: MEDIA.story05.fallback, pos: '50% 50%', kb: 'kb-b' },
        { src: MEDIA.story10[1].src, fb: MEDIA.story10[1].fallback, pos: '50% 50%', kb: 'kb-c' },
        { src: MEDIA.story06.src, fb: MEDIA.story06.fallback, pos: '50% 20%', kb: 'kb-d' },
        { src: MEDIA.story10[3].src, fb: MEDIA.story10[3].fallback, pos: '50% 45%', kb: 'kb-a' },
      ];
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#F3E9DA] text-[#1E2A3E] flex flex-col pt-[74px] pb-[66px] px-4 sm:px-5">
          <ParallaxLayer depth={6} className="text-center mb-3 shrink-0 px-1">
            <RevealLine delay={0.05}>
              <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#5D1E20]">
                Memórias • 2026
              </span>
            </RevealLine>
            <h2 className="mt-1 font-display text-[1.32rem] sm:text-[1.48rem] leading-[1.18] text-[#1E2A3E]">
              <RevealWords
                text="Entre as músicas, as histórias e as mudanças, fizemos muita coisa juntos."
                delay={0.12}
                stagger={0.04}
                highlightWords={['juntos']}
                highlightClassName="font-editorial italic text-[#5D1E20] text-[1.18em]"
              />
            </h2>
          </ParallaxLayer>

          <ParallaxLayer
            depth={4}
            tilt={1.6}
            className="flex-1 min-h-0 grid grid-cols-3 grid-rows-3 gap-1.5 p-1.5 bg-[#FAF7F2] border border-[#5D1E20]/25"
          >
            {tiles.map((t, i) => (
              <motion.div
                key={t.src}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.08 + 0.05 * i, ease: CINE_EASE }}
                className="overflow-hidden bg-[#E9D5B8]/40 min-h-0"
              >
                <div className={cn('h-full w-full', t.kb)}>
                  <SmartImage
                    src={t.src}
                    fallback={t.fb}
                    alt=""
                    loading="eager"
                    style={{ objectPosition: t.pos }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            ))}
          </ParallaxLayer>

          <RevealLine delay={0.55} className="mt-2.5 text-center shrink-0">
            <p className="font-editorial italic text-sm text-[#1E2A3E]/72">
              Um ano inteiro para guardar com carinho.
            </p>
          </RevealLine>
        </div>
      );
    }

    /* ------------------------------------------------------------------ */
    /* STORY 23 — Obrigado (Good Life — continua do Story 22!)            */
    /* ------------------------------------------------------------------ */
    case 23:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#FAF7F2] text-[#1E2A3E] flex flex-col items-center justify-between pt-[92px] pb-[82px] px-8 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 top-[70px] bottom-[60px] border border-[#E9D5B8]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 top-[78px] bottom-[68px] border border-[#5D1E20]/12"
          />
          <AmbientParticles tone="burgundy" count={6} />

          <ParallaxLayer depth={5} className="relative z-10 flex flex-col items-center text-[#5D1E20]">
            <SunCrest className="w-16" strokeWidth={1.45} animate />
            <RevealLine delay={0.1}>
              <span className="mt-3 block text-[9px] uppercase tracking-[0.3em] text-[#A18C5D]">
                Gratidão • 2026
              </span>
            </RevealLine>
          </ParallaxLayer>

          <ParallaxLayer depth={9} className="relative z-10 max-w-[300px]">
            <span
              aria-hidden="true"
              className="block font-display text-5xl leading-none text-[#E9D5B8] mb-1"
            >
              “
            </span>
            <h2 className="font-editorial italic text-[1.68rem] sm:text-[1.88rem] leading-[1.28] text-[#1E2A3E]">
              <RevealWords
                text="Obrigado pelo trabalho e pelo cuidado de cada um."
                delay={0.16}
                stagger={0.05}
              />
            </h2>
            <p className="mt-4 font-editorial italic text-[1.45rem] sm:text-[1.6rem] leading-[1.3] text-[#5D1E20]">
              <RevealWords
                text="E também pelas risadas que acompanharam tudo isso."
                delay={0.68}
                stagger={0.05}
              />
            </p>
            <motion.div
              initial={{ opacity: 0, scaleX: 0.6 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.75, delay: 1.05, ease: CINE_EASE }}
              className="mt-6 flex justify-center"
            >
              <RiverWave className="w-20 text-[#5D1E20]/70" />
            </motion.div>
          </ParallaxLayer>

          <ParallaxLayer depth={6} className="relative z-10 flex flex-col items-center">
            <div className="flex items-center -space-x-2">
              {TEAM_MEMBERS.map((m, idx) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.4 + idx * 0.07, ease: CINE_EASE }}
                  className="h-10 w-10 rounded-full overflow-hidden border-2 border-[#FAF7F2] ring-1 ring-[#5D1E20]/35 bg-[#E9D5B8]"
                >
                  <SmartImage
                    src={m.headSrc}
                    fallback={m.fallback}
                    alt={m.name}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              ))}
            </div>
            <span className="mt-3 font-display text-sm tracking-[0.18em] text-[#5D1E20]">
              RN ARQUITETURA
            </span>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 24 — Suspense (Musica Story 24.mp3)                          */
    /* ------------------------------------------------------------------ */
    case 24:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-center pt-[80px] pb-[72px] px-9 text-center">
          <div
            aria-hidden="true"
            className="animate-warm-breathe pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(93,30,32,0.34),transparent_68%)]"
          />
          <ParallaxLayer depth={8} className="relative z-10 flex flex-col items-center max-w-[295px]">
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.1, delay: 0.2, ease: CINE_EASE }}
              className="h-px w-14 bg-[#E9D5B8]/45 mb-8"
            />

            <h2 className="font-display text-[1.72rem] sm:text-[1.95rem] leading-[1.3] font-normal text-[#FAF7F2]">
              <RevealWords
                text="Mas ainda falta uma coisa para encerrar essa retrospectiva…"
                delay={0.35}
                stagger={0.095}
                duration={0.85}
                highlightWords={['uma', 'coisa']}
                highlightClassName="font-editorial italic text-[#E9D5B8] text-[1.14em]"
              />
            </h2>

            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1.1, delay: 1.2, ease: CINE_EASE }}
              className="h-px w-14 bg-[#5D1E20] mt-8"
            />
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 25 — A Missão (Radar Burgundy #5D1E20 + Mission: Impossible) */
    /* ------------------------------------------------------------------ */
    case 25:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[84px] pb-[74px] px-6 text-center">
          {/* Minimalist Burgundy dossier frame + corner reticles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 top-[68px] bottom-[58px] border border-[#5D1E20]/85"
          />
          <span aria-hidden="true" className="pointer-events-none absolute top-[68px] left-3.5 h-4 w-4 border-t-2 border-l-2 border-[#E9D5B8]/65" />
          <span aria-hidden="true" className="pointer-events-none absolute top-[68px] right-3.5 h-4 w-4 border-t-2 border-r-2 border-[#E9D5B8]/65" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-[58px] left-3.5 h-4 w-4 border-b-2 border-l-2 border-[#E9D5B8]/65" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-[58px] right-3.5 h-4 w-4 border-b-2 border-r-2 border-[#E9D5B8]/65" />

          <ParallaxLayer depth={6} className="relative z-10 shrink-0">
            <RevealLine delay={0.05}>
              <span className="inline-flex items-center gap-2 border border-[#8E3236]/80 bg-[#5D1E20]/65 px-3.5 py-1 text-[8.5px] font-medium uppercase tracking-[0.3em] text-[#FAF7F2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E9D5B8] animate-story-bar-pulse" />
                Missão Confidencial • RN
              </span>
            </RevealLine>
            <h2 className="mt-3.5 font-display text-[1.58rem] sm:text-[1.8rem] leading-[1.18] font-normal text-[#FAF7F2]">
              <RevealLine delay={0.14}>
                Vocês têm uma{' '}
                <span className="font-editorial italic text-[#E9D5B8] text-[1.95rem]">
                  missão:
                </span>
              </RevealLine>
            </h2>
          </ParallaxLayer>

          <ParallaxLayer depth={-4} tilt={2.2} className="relative z-10 my-2">
            <MissionRadar />
          </ParallaxLayer>

          <ParallaxLayer depth={9} className="relative z-10 shrink-0 max-w-[300px]">
            <p className="font-editorial italic text-[1.45rem] sm:text-[1.6rem] leading-[1.28] text-[#FAF7F2]">
              <RevealWords
                text="encontrar um envelope no armário de amostras."
                delay={0.35}
                stagger={0.06}
                highlightWords={['envelope', 'armário', 'amostras']}
                highlightClassName="text-[#E9D5B8]"
              />
            </p>
            <p className="mt-3 text-[8px] uppercase tracking-[0.28em] text-[#E9D5B8]/60">
              Setor 01 • Escritório RN • 2026
            </p>
          </ParallaxLayer>
        </div>
      );

    /* ------------------------------------------------------------------ */
    /* STORY 26 — Tela Final (Mission: Impossible continua até fechar!)   */
    /* ------------------------------------------------------------------ */
    case 26:
    default:
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#1E2A3E] text-[#FAF7F2] flex flex-col items-center justify-between pt-[88px] pb-[78px] px-7 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 top-[68px] bottom-[58px] border border-[#E9D5B8]/32"
          />
          <AmbientParticles tone="sand" count={9} />

          <ParallaxLayer depth={6} className="relative z-10 shrink-0 flex flex-col items-center">
            <SunCrest className="w-12 text-[#E9D5B8] mb-3" strokeWidth={1.5} />
            <RevealLine delay={0.06}>
              <span className="inline-block border border-[#E9D5B8]/40 px-3 py-1 text-[8.5px] uppercase tracking-[0.3em] text-[#E9D5B8]">
                Último Story • 26 / 26
              </span>
            </RevealLine>
          </ParallaxLayer>

          <ParallaxLayer depth={4} tilt={2.6} className="relative z-10 my-2 flex items-center justify-center">
            <SealedEnvelope caption="Sala de reunião • Confidencial" />
          </ParallaxLayer>

          <ParallaxLayer depth={9} className="relative z-10 flex flex-col items-center shrink-0 max-w-[305px]">
            <h2 className="font-display text-[1.58rem] sm:text-[1.78rem] leading-[1.2] font-normal text-[#FAF7F2]">
              <RevealLine delay={0.18}>Tragam para a sala</RevealLine>
              <RevealLine delay={0.28}>de reunião.</RevealLine>
            </h2>
            <p className="mt-2 font-editorial italic text-[1.55rem] sm:text-[1.72rem] leading-tight text-[#E9D5B8]">
              <RevealLine delay={0.44}>Vamos abrir juntos.</RevealLine>
            </p>

            <motion.div
              {...stopGesture}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.68, ease: CINE_EASE }}
              className="mt-6 flex items-center gap-2.5"
            >
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center gap-1.5 border border-[#E9D5B8]/45 hover:border-[#E9D5B8] text-[#FAF7F2] px-4 py-2 text-[9.5px] font-medium uppercase tracking-[0.2em] rounded-[2px] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reassistir
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 bg-[#FAF7F2] hover:bg-[#E9D5B8] text-[#1E2A3E] px-4 py-2 text-[9.5px] font-medium uppercase tracking-[0.2em] rounded-[2px] transition-colors cursor-pointer"
              >
                Voltar ao convite
              </button>
            </motion.div>
          </ParallaxLayer>
        </div>
      );
  }
}
