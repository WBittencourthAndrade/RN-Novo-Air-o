import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  Maximize2,
  Navigation,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EVENT_INFO, MEDIA } from '../data/eventData';
import { RiverWave, SunCrest } from './BrandMark';

interface HeroSectionProps {
  onOpenStories: () => void;
  suspendVideo?: boolean;
  ready?: boolean;
}

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function computeCountdown(): Countdown {
  const target = new Date(EVENT_INFO.departureISO).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    arrived: false,
  };
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({
  onOpenStories,
  suspendVideo = false,
  ready = true,
}: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [countdown, setCountdown] = useState<Countdown>(() => computeCountdown());

  // Sticky-scroll parallax: as the user scrolls through the hero + overlapping
  // editorial cards, the widescreen video stays pinned and gently scales behind them.
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.15]);
  const videoY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);
  const scrimOpacity = useTransform(scrollYProgress, [0, 0.55], [0.42, 0.62]);
  const heroCopyOpacity = useTransform(scrollYProgress, [0, 0.19], [1, 0]);
  const heroCopyY = useTransform(scrollYProgress, [0, 0.22], [0, -32]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Pause hero video while Stories Player or video lightbox is open
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (suspendVideo || lightboxOpen || userPaused) {
      v.pause();
      setIsPlaying(false);
    } else {
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          v.muted = true;
          setIsMuted(true);
          v.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        });
    }
  }, [suspendVideo, lightboxOpen, userPaused]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = !isMuted;
    v.muted = next;
    setIsMuted(next);
    if (!next && v.paused && !userPaused) {
      void v.play().catch(() => {});
    }
  }, [isMuted, userPaused]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      void v
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
      setIsPlaying(false);
    }
  }, []);

  const openFullscreen = useCallback(async () => {
    const v = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    const container = frameRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
      | null;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (
        v &&
        typeof v.webkitEnterFullscreen === 'function' &&
        /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ) {
        v.webkitEnterFullscreen();
        return;
      }
      if (container?.requestFullscreen && document.fullscreenEnabled) {
        await container.requestFullscreen();
        return;
      }
    } catch {
      // Fallback to in-app fullscreen modal when browser blocks Fullscreen API
    }
    setLightboxOpen(true);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [lightboxOpen]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="relative bg-[#FAF7F2]">
      {/* ================================================================ */}
      {/* STICKY WIDESCREEN HERO + OVERLAPPING EDITORIAL CARDS             */}
      {/* ================================================================ */}
      <section
        ref={stageRef}
        aria-label="Apresentação RN OFF DUTY — Novo Airão 2026"
        className="relative"
      >
        {/* Pinned horizontal widescreen video banner */}
        <div
          ref={frameRef}
          className="sticky top-[140px] md:top-[112px] z-0 h-[calc(100svh-140px)] md:h-[calc(100svh-112px)] min-h-[490px] max-h-[800px] w-full overflow-hidden bg-[#1E2A3E]"
        >
          <motion.div
            style={{ scale: videoScale, y: videoY }}
            className="absolute inset-0 will-change-transform"
          >
            <video
              ref={videoRef}
              src={MEDIA.heroVideo}
              poster={MEDIA.heroPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Vídeo do local Açaí Eco Lodge — Casa Tucumã, Novo Airão"
              className="h-full w-full object-cover object-[50%_54%]"
            />
          </motion.div>

          {/* Airy Azul-Marinho atmospheric wash (no heavy black blocks) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#1E2A3E]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#1E2A3E]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,42,62,0.34),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1E2A3E]/65 via-[#1E2A3E]/25 to-transparent"
          />

          {/* Subtle inset hairline framing the widescreen banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-5 lg:inset-7 border border-[#FAF7F2]/20"
          />

          {/* Centered editorial overlay (fades gracefully upward as cards slide over) */}
          <motion.div
            style={{ opacity: heroCopyOpacity, y: heroCopyY }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#FAF7F2] pb-12 sm:pb-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
              className="text-[#E9D5B8] mb-3.5"
            >
              <SunCrest className="w-14 sm:w-18" strokeWidth={1.45} />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
              className="text-[9.5px] sm:text-[11px] font-medium uppercase tracking-[0.3em] text-[#E9D5B8]"
            >
              {EVENT_INFO.city} &nbsp;•&nbsp; 19 — 20 Dez 2026
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
              className="mt-3 font-display font-normal uppercase text-[#FAF7F2] tracking-[0.06em] leading-[1.0] text-[2.7rem] sm:text-[4.2rem] lg:text-[5.25rem]"
            >
              {EVENT_INFO.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.75, delay: 0.24, ease: EASE }}
              className="mt-3 sm:mt-4 font-editorial italic text-[1.45rem] sm:text-[1.95rem] leading-snug text-[#FAF7F2]/95"
            >
              {EVENT_INFO.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.75 }}
              animate={ready ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.75 }}
              transition={{ duration: 0.65, delay: 0.3, ease: EASE }}
              className="mt-3.5 text-[#E9D5B8]/90"
            >
              <RiverWave className="w-20 sm:w-24" strokeWidth={1.35} />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.65, delay: 0.35, ease: EASE }}
              className="mt-4 text-[11px] sm:text-[12px] uppercase tracking-[0.22em] text-[#FAF7F2]/88"
            >
              {EVENT_INFO.venue} &nbsp;•&nbsp; Saída às {EVENT_INFO.departureShort}
            </motion.p>

            {/* Primary Burgundy CTA + delicate translucent outline CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.7, delay: 0.42, ease: EASE }}
              className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full max-w-xs sm:max-w-none sm:w-auto"
            >
              <button
                type="button"
                onClick={onOpenStories}
                className="inline-flex items-center justify-center gap-2.5 bg-[#5D1E20] hover:bg-[#491618] border border-[#5D1E20] hover:border-[#E9D5B8]/50 text-[#FAF7F2] px-8 py-3.5 sm:py-4 text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.24em] rounded-[2px] transition-colors duration-200 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Assistir Retrospectiva</span>
              </button>

              <a
                href="#celebrar"
                className="inline-flex items-center justify-center gap-2 border border-[#FAF7F2]/65 hover:border-[#E9D5B8] bg-[#1E2A3E]/38 hover:bg-[#1E2A3E]/58 backdrop-blur-xs text-[#FAF7F2] px-7 py-3.5 sm:py-4 text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.24em] rounded-[2px] transition-colors duration-200"
              >
                <span>Ver Convite</span>
                <ArrowDown className="w-3.5 h-3.5 stroke-[1.6]" />
              </a>
            </motion.div>
          </motion.div>

          {/* Bottom-left discreet venue tag & bottom-right video controls */}
          <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-9 lg:bottom-11 z-20 px-5 sm:px-9 lg:px-12 flex items-end justify-between gap-4">
            <motion.div
              style={{ opacity: heroCopyOpacity }}
              className="text-[#FAF7F2]/90 hidden sm:block"
            >
              <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.24em] text-[#E9D5B8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8632E]" />
                {EVENT_INFO.venueHouse} • {EVENT_INFO.venue}
              </span>
            </motion.div>

            <div className="pointer-events-auto flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
                title={isMuted ? 'Ativar som' : 'Silenciar'}
                className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-[2px] bg-[#FAF7F2]/90 hover:bg-[#FAF7F2] text-[#1E2A3E] text-[9px] sm:text-[9.5px] font-medium uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#5D1E20]" />
                    <span className="hidden sm:inline">Som</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#5D1E20]" />
                    <span className="hidden sm:inline">Ativo</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                title={isPlaying ? 'Pausar' : 'Reproduzir'}
                className="inline-flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-[2px] bg-[#1E2A3E]/65 hover:bg-[#1E2A3E]/90 text-[#FAF7F2] border border-[#FAF7F2]/30 backdrop-blur-xs transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={openFullscreen}
                aria-label="Abrir vídeo em tela cheia"
                title="Tela cheia"
                className="inline-flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-[2px] bg-[#1E2A3E]/65 hover:bg-[#1E2A3E]/90 text-[#FAF7F2] border border-[#FAF7F2]/30 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Overlapping Section: "Um tempo para celebrar juntos" sliding over the sticky video */}
        <div
          id="celebrar"
          className="relative z-10 scroll-mt-28 pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
            {/* Primary Off-White editorial statement card */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="bg-[#FAF7F2] border border-[#E9D5B8] p-2 sm:p-3 shadow-[0_24px_60px_-30px_rgba(30,42,62,0.42)] rounded-[2px]"
            >
              <div className="border border-[#E9D5B8]/80 px-6 py-10 sm:px-12 sm:py-14 lg:px-16 text-center">
                <div className="flex items-center justify-between gap-2 border-b border-[#E9D5B8] pb-3 mb-8 text-[8.5px] sm:text-[10px] font-medium uppercase tracking-[0.16em] sm:tracking-[0.24em]">
                  <span className="text-[#5D1E20] whitespace-nowrap">
                    {EVENT_INFO.studio} / Convite Oficial
                  </span>
                  <span className="text-[#1E2A3E]/70 whitespace-nowrap">
                    19 — 20 Dez 2026
                  </span>
                </div>

                <h2 className="font-display font-normal text-[2rem] sm:text-[3.1rem] lg:text-[3.5rem] text-[#1E2A3E] leading-[1.08] tracking-[0.01em]">
                  Um tempo para{' '}
                  <span className="font-editorial italic text-[#5D1E20] text-[2.25rem] sm:text-[3.45rem] lg:text-[3.85rem]">
                    celebrar juntos
                  </span>
                </h2>

                <RiverWave className="mx-auto mt-5 w-20 text-[#5D1E20]/70" strokeWidth={1.35} />

                <p className="mx-auto mt-5 max-w-xl text-[15px] sm:text-base leading-relaxed text-[#1E2A3E]/80 font-light">
                  Depois de um ano intenso de obras, mudanças e novos projetos,
                  preparamos um fim de semana à beira do Rio Negro — com pausa
                  merecida, sol, piscina e boa companhia.
                </p>

                {/* Live countdown embedded cleanly */}
                <div className="mt-9 pt-7 border-t border-[#E9D5B8]">
                  {countdown.arrived ? (
                    <p className="font-editorial italic text-xl sm:text-2xl text-[#5D1E20]">
                      Chegou o grande dia — nos vemos em Novo Airão.
                    </p>
                  ) : (
                    <div className="flex flex-col items-center gap-3.5">
                      <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#A18C5D]">
                        Contagem regressiva para a saída
                      </span>
                      <div className="grid grid-cols-4 gap-5 sm:gap-10">
                        {[
                          { value: pad(countdown.days), label: 'Dias' },
                          { value: pad(countdown.hours), label: 'Horas' },
                          { value: pad(countdown.minutes), label: 'Min' },
                          { value: pad(countdown.seconds), label: 'Seg' },
                        ].map((unit) => (
                          <div key={unit.label} className="text-center">
                            <span className="block font-display text-2xl sm:text-[2.35rem] leading-none text-[#1E2A3E] tabular-nums">
                              {unit.value}
                            </span>
                            <span className="mt-1.5 block text-[9px] uppercase tracking-[0.24em] text-[#1E2A3E]/60">
                              {unit.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Perfectly aligned Off-White & Areia detail cards gliding over the sticky video */}
            <motion.div
              data-testid="hero-info-cards"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="grid grid-cols-1 md:grid-cols-2 items-stretch gap-5 sm:gap-6"
            >
              <div
                data-testid="card-data-saida"
                className="flex h-full flex-col justify-center bg-[#FAF7F2]/96 backdrop-blur-sm border border-[#E9D5B8] p-7 sm:p-9 rounded-[2px] shadow-[0_20px_50px_-28px_rgba(30,42,62,0.4)]"
              >
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20]">
                  <Calendar className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span>Data &amp; Saída</span>
                </div>
                <p className="mt-3 font-display text-2xl sm:text-[1.65rem] text-[#1E2A3E] leading-snug">
                  {EVENT_INFO.dateLabel}
                </p>
                <p className="mt-2.5 flex items-start gap-2 text-[14px] leading-relaxed text-[#1E2A3E]/80 font-light">
                  <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[#B8632E] stroke-[1.6]" />
                  <span>{EVENT_INFO.departureLabel}</span>
                </p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#A18C5D]">
                  Retorno • {EVENT_INFO.returnLabel}
                </p>
              </div>

              <div
                data-testid="card-onde-ficar"
                className="flex h-full flex-col justify-center bg-[#E9D5B8]/95 backdrop-blur-sm border border-[#DFC9A8] p-7 sm:p-9 rounded-[2px] shadow-[0_20px_50px_-28px_rgba(30,42,62,0.4)]"
              >
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20]">
                  <MapPin className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span>Onde Vamos Ficar</span>
                </div>
                <p className="mt-3 font-display text-2xl sm:text-[1.65rem] text-[#1E2A3E] leading-snug">
                  {EVENT_INFO.venue}
                </p>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#1E2A3E]/85">
                  {EVENT_INFO.city}{' '}
                  <span className="font-editorial italic text-[17px] text-[#5D1E20]">
                    • {EVENT_INFO.venueHouse}
                  </span>
                </p>
                <a
                  href="#destino"
                  className="mt-3 self-start inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#5D1E20] hover:text-[#1E2A3E] border-b border-[#5D1E20]/40 hover:border-[#1E2A3E] pb-0.5 transition-colors"
                >
                  <span>Ver mapa e endereço</span>
                  <ArrowDown className="w-3 h-3" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SOLID OFF-WHITE CURTAIN — O LOCAL + GOOGLE MAPS CARD             */}
        {/* ================================================================ */}
        <div
          id="destino"
          className="relative z-10 scroll-mt-24 bg-[#FAF7F2] border-t border-[#E9D5B8] pt-16 sm:pt-24 pb-20 sm:pb-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="flex items-center justify-between gap-2 border-b border-[#E9D5B8] pb-3.5 text-[8.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.22em] whitespace-nowrap"
            >
              <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Como Chegar</span>
              <span className="text-[#1E2A3E]/70">01 &nbsp;/&nbsp; O Local</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: EASE }}
              className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 border border-[#E9D5B8] bg-[#FAF7F2] rounded-[2px] overflow-hidden"
            >
              {/* Venue info & Google Maps CTAs */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#F3E9DA]/55 p-7 sm:p-10 lg:border-r border-b lg:border-b-0 border-[#E9D5B8]">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#B8632E]">
                    <MapPin className="w-3.5 h-3.5 stroke-[1.6]" />
                    Localização Oficial
                  </span>
                  <h2 className="mt-3 font-display font-normal text-3xl sm:text-[2.4rem] text-[#1E2A3E] leading-[1.08]">
                    {EVENT_INFO.venue}
                  </h2>
                  <p className="mt-1.5 font-editorial italic text-xl text-[#5D1E20]">
                    {EVENT_INFO.city} • {EVENT_INFO.venueHouse}
                  </p>

                  <div className="mt-6 space-y-3 border-t border-[#E9D5B8] pt-5 text-[13.5px] leading-relaxed text-[#1E2A3E]/80 font-light">
                    <p>
                      <strong className="font-medium text-[#1E2A3E]">Endereço:</strong>{' '}
                      {EVENT_INFO.venueAddress}
                    </p>
                    <p>{EVENT_INFO.venueRouteHint}</p>
                    <p>
                      Saída combinada em grupo às{' '}
                      <strong className="font-medium text-[#1E2A3E]">
                        {EVENT_INFO.departureShort}
                      </strong>{' '}
                      do escritório.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row lg:flex-col gap-3">
                  <a
                    href={EVENT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="google-maps-btn"
                    className="inline-flex items-center justify-center gap-2 bg-[#5D1E20] hover:bg-[#1E2A3E] text-[#FAF7F2] px-6 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.22em] rounded-[2px] transition-colors duration-200"
                  >
                    <MapPin className="w-3.5 h-3.5 stroke-[1.7]" />
                    <span>Ver Localização no Google Maps</span>
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.7] shrink-0" />
                  </a>

                  <a
                    href={EVENT_INFO.mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 border border-[#1E2A3E]/30 hover:border-[#1E2A3E] bg-[#FAF7F2] hover:bg-[#1E2A3E] text-[#1E2A3E] hover:text-[#FAF7F2] px-6 py-3 text-[10px] font-medium uppercase tracking-[0.22em] rounded-[2px] transition-colors duration-200"
                  >
                    <Navigation className="w-3.5 h-3.5 stroke-[1.6]" />
                    <span>Traçar Rota</span>
                  </a>
                </div>
              </div>

              {/* Minimalist integrated Google Maps frame */}
              <div className="lg:col-span-7 p-2.5 sm:p-3 bg-[#FAF7F2]">
                <div className="group relative h-[300px] sm:h-[380px] lg:h-full lg:min-h-[410px] w-full overflow-hidden border border-[#E9D5B8] bg-[#E9D5B8]/35">
                  <iframe
                    title="Mapa — Açaí Eco Lodge, Novo Airão - AM"
                    src={EVENT_INFO.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-full w-full border-0 filter sepia-[18%] saturate-[80%] contrast-[96%] transition-[filter] duration-500 group-hover:sepia-0 group-hover:saturate-100 group-hover:contrast-100"
                  />
                  <div className="pointer-events-none absolute top-3 right-3 bg-[#FAF7F2]/94 backdrop-blur-xs border border-[#E9D5B8] px-3 py-1.5 text-[8.5px] uppercase tracking-[0.2em] text-[#1E2A3E]">
                    -2.6253° S, -60.9459° W • Rio Negro
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Fallback fullscreen modal (rich Azul-Marinho backdrop, no flat black) */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Vídeo Açaí Eco Lodge em tela cheia"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141D2B]/94 backdrop-blur-sm p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Fechar vídeo em tela cheia"
              className="absolute top-5 right-5 z-10 inline-flex items-center justify-center h-10 w-10 rounded-full border border-[#FAF7F2]/30 text-[#FAF7F2] hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative h-[88dvh] max-w-[92vw] aspect-[9/16] border border-[#E9D5B8]/40 bg-[#1E2A3E] overflow-hidden"
            >
              <video
                ref={modalVideoRef}
                src={MEDIA.heroVideo}
                poster={MEDIA.heroPoster}
                autoPlay
                controls
                loop
                playsInline
                className="h-full w-full object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
