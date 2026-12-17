import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Lock, Play, RotateCcw, X } from 'lucide-react';
import { EVENT_INFO, MEDIA, STORIES, STORY_CHAPTERS } from '../data/eventData';
import { RiverWave, SmartImage, SunCrest } from './BrandMark';
import { CountUp } from './CountUp';
import { cn } from '../utils/cn';

const EASE = [0.22, 1, 0.36, 1] as const;
const ACCESS_CODE = '17052025';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  reached: boolean;
}

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, '0');

function computeRemaining(targetMs: number): CountdownParts {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      reached: true,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: pad2(days),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
    reached: false,
  };
}

function AnimatedDigit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-1 sm:px-3">
      <div className="relative h-[2.75rem] sm:h-[4.25rem] lg:h-[4.75rem] min-w-[3.4rem] sm:min-w-[5.6rem] lg:min-w-[6.4rem] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 18, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="block font-display font-normal text-[2.25rem] sm:text-[3.5rem] lg:text-[4.1rem] leading-none text-[#1E2A3E] tabular-nums tracking-[0.02em]"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-[8.5px] sm:text-[10px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#A18C5D]">
        {label}
      </span>
    </div>
  );
}

interface RetrospectiveSectionProps {
  onOpenStories: (startIndex?: number) => void;
  viewedIds: Set<number>;
  lastIndex: number;
  isUnlocked: boolean;
  onUnlockWithCode: () => void;
  onUnlockByTimer: () => void;
}

export function RetrospectiveSection({
  onOpenStories,
  viewedIds,
  lastIndex,
  isUnlocked,
  onUnlockWithCode,
  onUnlockByTimer,
}: RetrospectiveSectionProps) {
  const targetMs = new Date(EVENT_INFO.retroUnlockISO).getTime();
  const [remaining, setRemaining] = useState<CountdownParts>(() =>
    computeRemaining(targetMs)
  );
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeValue, setCodeValue] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [errorNonce, setErrorNonce] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const onUnlockByTimerRef = useRef(onUnlockByTimer);
  onUnlockByTimerRef.current = onUnlockByTimer;

  // Real-time countdown tick while locked; automatically unlocks at 00:00:00:00
  useEffect(() => {
    if (isUnlocked) return;
    const tick = () => {
      const next = computeRemaining(targetMs);
      setRemaining(next);
      if (next.reached) {
        onUnlockByTimerRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isUnlocked, targetMs]);

  useEffect(() => {
    if (codeOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [codeOpen]);

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeValue.trim();
    if (cleaned === ACCESS_CODE) {
      setCodeError(false);
      onUnlockWithCode();
    } else {
      setCodeError(true);
      setErrorNonce((n) => n + 1);
    }
  };

  const totalStories = STORIES.length;
  const hasProgress = lastIndex > 0 && lastIndex < totalStories - 1;
  const completedAll = viewedIds.size >= totalStories;

  return (
    <section
      id="retrospectiva"
      className="scroll-mt-28 bg-[#FAF7F2] py-16 sm:py-22 border-t border-[#E9D5B8]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        {/* Section index rule */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center justify-between gap-2 border-b border-[#DFC9A8] pb-3.5 text-[8.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.22em] whitespace-nowrap"
        >
          <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Edição Especial</span>
          <span className="text-[#1E2A3E]/70">04 &nbsp;/&nbsp; Retrospectiva 2026</span>
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {!isUnlocked ? (
            /* ============================================================ */
            /* LOCKED STATE — Editorial Countdown + Minimalist Access Code  */
            /* ============================================================ */
            <motion.div
              key="retro-locked"
              data-testid="retro-locked-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.985,
                y: -10,
                transition: { duration: 0.4, ease: EASE },
              }}
              transition={{ duration: 0.75, ease: EASE }}
              className="mt-9 sm:mt-11 p-2 sm:p-3 border border-[#5D1E20] bg-[#FAF7F2] rounded-[2px]"
            >
              <div className="relative border border-[#E9D5B8] bg-[#FAF7F2] px-6 py-11 sm:px-12 sm:py-14 lg:px-16 text-center overflow-hidden">
                {/* Subtle corner registration marks matching the unlocked card */}
                <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#5D1E20]/40" />
                <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#5D1E20]/40" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#5D1E20]/40" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#5D1E20]/40" />

                <div className="mx-auto flex max-w-2xl flex-col items-center">
                  <SunCrest className="w-12 sm:w-14 text-[#5D1E20] mb-5" strokeWidth={1.45} />

                  {/* Top tag */}
                  <span className="inline-flex items-center gap-2 border border-[#5D1E20]/35 bg-[#F3E9DA]/65 px-3.5 py-1.5 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20] rounded-[1px]">
                    <Lock className="w-3 h-3 stroke-[1.7]" aria-hidden="true" />
                    EM BREVE • RETROSPECTIVA 2026
                  </span>

                  <h2 className="mt-6 font-display font-normal text-[2.1rem] sm:text-[3.2rem] lg:text-[3.6rem] text-[#1E2A3E] leading-[1.08] tracking-[0.01em]">
                    A contagem regressiva começou
                  </h2>

                  <p className="mt-4 max-w-xl font-editorial italic text-[1.35rem] sm:text-[1.7rem] leading-snug text-[#5D1E20]">
                    Nossa retrospectiva será liberada para assistirmos juntos amanhã,
                    18 de dezembro, às 14h00.
                  </p>

                  <RiverWave className="mt-6 w-20 text-[#5D1E20]/65" strokeWidth={1.3} />

                  {/* Real-time animated countdown */}
                  <div
                    data-testid="retro-countdown"
                    aria-live="off"
                    className="mt-8 w-full max-w-xl border-t border-b border-[#E9D5B8] bg-[#F3E9DA]/30 py-6 sm:py-7 px-2 sm:px-6"
                  >
                    <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center justify-items-center">
                      <AnimatedDigit value={remaining.days} label="Dias" />
                      <span
                        aria-hidden="true"
                        className="font-display text-xl sm:text-3xl text-[#DFC9A8] -mt-5 select-none"
                      >
                        :
                      </span>
                      <AnimatedDigit value={remaining.hours} label="Horas" />
                      <span
                        aria-hidden="true"
                        className="font-display text-xl sm:text-3xl text-[#DFC9A8] -mt-5 select-none"
                      >
                        :
                      </span>
                      <AnimatedDigit value={remaining.minutes} label="Minutos" />
                      <span
                        aria-hidden="true"
                        className="font-display text-xl sm:text-3xl text-[#DFC9A8] -mt-5 select-none"
                      >
                        :
                      </span>
                      <AnimatedDigit value={remaining.seconds} label="Segundos" />
                    </div>
                  </div>

                  <p className="mt-4 text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] text-[#1E2A3E]/55">
                    18/12/2026 • 14h00 (Horário de Manaus/AM)
                  </p>

                  {/* Discreet early-access code footer */}
                  <div className="mt-7 pt-4 w-full max-w-sm flex flex-col items-center">
                    <AnimatePresence mode="wait">
                      {!codeOpen ? (
                        <motion.button
                          key="open-code-btn"
                          type="button"
                          data-testid="open-access-code-btn"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          onClick={() => setCodeOpen(true)}
                          className="font-sans-ui text-[11px] tracking-[0.06em] text-[#1E2A3E]/45 hover:text-[#5D1E20]/85 transition-colors underline underline-offset-4 decoration-[#1E2A3E]/20 hover:decoration-[#5D1E20]/45 cursor-pointer"
                        >
                          Tenho um código de acesso
                        </motion.button>
                      ) : (
                        <motion.div
                          key="code-form"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          className="flex flex-col items-center w-full"
                        >
                          <motion.form
                            onSubmit={handleSubmitCode}
                            animate={
                              codeError
                                ? errorNonce % 2 === 1
                                  ? { x: [0, -6, 6, -4, 4, 0] }
                                  : { x: [0, 6, -6, 4, -4, 0] }
                                : { x: 0 }
                            }
                            transition={{ duration: 0.36 }}
                            className="flex items-center justify-center gap-2.5 w-full"
                          >
                            <input
                              ref={inputRef}
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              spellCheck={false}
                              maxLength={12}
                              value={codeValue}
                              onChange={(e) => {
                                setCodeValue(e.target.value);
                                if (codeError) setCodeError(false);
                              }}
                              placeholder="Código de acesso"
                              aria-label="Código de acesso antecipado"
                              data-testid="access-code-input"
                              className={cn(
                                'w-44 bg-transparent border-0 border-b pb-1.5 text-center font-sans-ui text-[13px] tracking-[0.26em] text-[#1E2A3E] placeholder:tracking-[0.08em] placeholder:text-[11px] placeholder:text-[#1E2A3E]/35 focus:outline-none transition-colors',
                                codeError
                                  ? 'border-[#B8632E]'
                                  : 'border-[#1E2A3E]/30 focus:border-[#5D1E20]'
                              )}
                            />
                            <button
                              type="submit"
                              data-testid="access-code-submit"
                              aria-label="Confirmar código de acesso"
                              className="inline-flex items-center gap-1 pb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#5D1E20]/80 hover:text-[#5D1E20] transition-colors cursor-pointer"
                            >
                              <span>Entrar</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label="Cancelar"
                              onClick={() => {
                                setCodeOpen(false);
                                setCodeValue('');
                                setCodeError(false);
                              }}
                              className="pb-1.5 text-[#1E2A3E]/35 hover:text-[#1E2A3E]/70 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </motion.form>

                          <div className="mt-2 h-4 flex items-center justify-center">
                            {codeError && (
                              <motion.p
                                key={`err-${errorNonce}`}
                                data-testid="access-code-error"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="font-sans-ui text-[11px] text-[#B8632E]"
                                role="alert"
                              >
                                Código inválido
                              </motion.p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ============================================================ */
            /* UNLOCKED STATE — Full Retrospectiva 2026 Cover + Chapters    */
            /* ============================================================ */
            <motion.div
              key="retro-unlocked"
              data-testid="retro-unlocked-content"
              initial={{ opacity: 0, scale: 0.985, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              {/* Main Editorial Cover Card with thin double border (Burgundy #5D1E20 + Areia #E9D5B8) */}
              <div className="mt-12 sm:mt-14 p-2 sm:p-3 border border-[#5D1E20] bg-[#FAF7F2] rounded-[2px]">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenStories(0)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenStories(0);
                    }
                  }}
                  aria-label={`Abrir Retrospectiva 2026 com ${totalStories} stories`}
                  className="group relative border border-[#E9D5B8] bg-[#FAF7F2] px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16 cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5D1E20]"
                >
                  {/* Subtle corner registration marks */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#5D1E20]/40" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#5D1E20]/40" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#5D1E20]/40" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#5D1E20]/40" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    {/* Left editorial cover copy */}
                    <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left">
                      {/* Required badge */}
                      <span className="inline-flex items-center gap-2 border border-[#5D1E20]/35 bg-[#F3E9DA]/65 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20] rounded-[1px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5D1E20]" aria-hidden="true" />
                        {totalStories} STORIES • RETROSPECTIVA 2026
                      </span>

                      <h2 className="mt-6 font-display font-normal uppercase text-[#5D1E20] text-[2.35rem] sm:text-[3.5rem] leading-[1.02] tracking-[0.03em]">
                        Retrospectiva
                        <span className="block font-editorial italic normal-case font-normal text-[#1E2A3E] text-[2.5rem] sm:text-[3.6rem] leading-[1.02] mt-1">
                          dois mil e vinte e seis
                        </span>
                      </h2>

                      <RiverWave className="mt-5 w-20 text-[#5D1E20]/70" strokeWidth={1.35} />

                      <p className="mt-5 max-w-lg text-[15px] sm:text-base leading-relaxed text-[#1E2A3E]/80 font-light">
                        Da longa obra e da mudança até a casa nova, as músicas que
                        embalaram nossos projetos, os momentos que viraram história — e
                        uma missão especial esperando no último story.
                      </p>

                      {/* Animated CountUp teaser metrics */}
                      <div className="mt-8 w-full max-w-lg grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-b border-[#E9D5B8] py-5">
                        {[
                          { to: 2200, prefix: '+', label: 'Imagens' },
                          { to: 80, prefix: '', label: 'Dias de espera' },
                          { to: 170, prefix: '', label: 'Ambientes' },
                          { to: 233, prefix: '', label: 'Episódios' },
                        ].map((stat) => (
                          <div key={stat.label} className="text-center lg:text-left">
                            <CountUp
                              to={stat.to}
                              prefix={stat.prefix}
                              durationMs={1400}
                              className="block font-display text-2xl sm:text-[1.7rem] text-[#5D1E20] leading-none tabular-nums"
                            />
                            <span className="mt-1.5 block text-[9.5px] uppercase tracking-[0.2em] text-[#1E2A3E]/65">
                              {stat.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Primary CTA + optional resume */}
                      <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenStories(0);
                          }}
                          className="inline-flex items-center justify-center gap-2.5 bg-[#5D1E20] hover:bg-[#491618] text-[#FAF7F2] px-8 py-4 text-[11px] font-medium uppercase tracking-[0.24em] rounded-[2px] transition-colors duration-200 cursor-pointer"
                        >
                          {completedAll ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                          <span>Assistir Retrospectiva</span>
                        </button>

                        {hasProgress && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenStories(lastIndex);
                            }}
                            className="inline-flex items-center justify-center gap-2 border border-[#5D1E20]/40 hover:border-[#5D1E20] text-[#5D1E20] px-5 py-4 text-[10.5px] font-medium uppercase tracking-[0.2em] rounded-[2px] transition-colors cursor-pointer"
                          >
                            Continuar do {String(lastIndex + 1).padStart(2, '0')}/{totalStories}
                          </button>
                        )}
                      </div>

                      <p className="mt-4 text-[10.5px] uppercase tracking-[0.2em] text-[#1E2A3E]/55">
                        Com trilha sonora • Avanço manual • Toque para navegar
                      </p>
                    </div>

                    {/* Right visual stacked 9:16 story cover */}
                    <div className="lg:col-span-5 flex justify-center">
                      <div className="relative w-[240px] sm:w-[275px] aspect-[9/16] my-2">
                        {/* Back card left */}
                        <div
                          aria-hidden="true"
                          className="hidden sm:block absolute inset-0 -translate-x-7 translate-y-3 -rotate-6 border border-[#E9D5B8] bg-[#E9D5B8]/60 p-1.5 transition-transform duration-500 ease-out group-hover:-translate-x-10 group-hover:-rotate-8"
                        >
                          <SmartImage
                            src={MEDIA.story02[0].src}
                            fallback={MEDIA.story02[0].fallback}
                            alt=""
                            className="h-full w-full object-cover opacity-85"
                          />
                        </div>

                        {/* Back card right */}
                        <div
                          aria-hidden="true"
                          className="hidden sm:block absolute inset-0 translate-x-7 translate-y-4 rotate-6 border border-[#E9D5B8] bg-[#E9D5B8]/60 p-1.5 transition-transform duration-500 ease-out group-hover:translate-x-10 group-hover:rotate-8"
                        >
                          <SmartImage
                            src={MEDIA.story04.src}
                            fallback={MEDIA.story04.fallback}
                            alt=""
                            className="h-full w-full object-cover opacity-85"
                          />
                        </div>

                        {/* Front story cover card */}
                        <div className="relative h-full w-full border border-[#5D1E20] bg-[#1E2A3E] p-1.5 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                          <div className="relative h-full w-full overflow-hidden border border-[#E9D5B8]/60">
                            <SmartImage
                              src={MEDIA.story01.src}
                              fallback={MEDIA.story01.fallback}
                              alt={MEDIA.story01.alt}
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-b from-[#1E2A3E]/55 via-[#1E2A3E]/15 to-[#1E2A3E]/85"
                            />

                            {/* Simulated mini progress segments */}
                            <div className="absolute top-3 inset-x-3 flex gap-[2px]" aria-hidden="true">
                              {Array.from({ length: 11 }).map((_, i) => (
                                <span
                                  key={i}
                                  className={cn(
                                    'h-[2px] flex-1 rounded-full',
                                    i === 0 ? 'bg-[#FAF7F2]' : 'bg-[#FAF7F2]/35'
                                  )}
                                />
                              ))}
                            </div>

                            {/* Top mini label */}
                            <div className="absolute top-6 inset-x-3.5 flex items-center justify-between text-[#FAF7F2]">
                              <span className="text-[9px] uppercase tracking-[0.24em] font-medium">
                                RN • 2026
                              </span>
                              <span className="text-[9px] uppercase tracking-[0.2em] text-[#E9D5B8]">
                                01 / {totalStories}
                              </span>
                            </div>

                            {/* Play ring positioned gracefully below the faces */}
                            <div className="absolute inset-0 flex items-end justify-center pb-[122px]">
                              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#FAF7F2]/85 bg-[#5D1E20]/92 text-[#FAF7F2] transition-transform duration-300 group-hover:scale-110">
                                <Play className="w-4 h-4 fill-current translate-x-0.5" />
                              </span>
                            </div>

                            {/* Bottom cover caption */}
                            <div className="absolute bottom-4 inset-x-4 text-center text-[#FAF7F2]">
                              <SunCrest className="w-10 mx-auto mb-1.5 text-[#E9D5B8]" strokeWidth={1.6} />
                              <p className="font-editorial italic text-lg leading-tight">
                                “2026 foi um ano de mudanças…”
                              </p>
                              <p className="mt-1.5 text-[8.5px] uppercase tracking-[0.26em] text-[#E9D5B8]">
                                One More Time — Daft Punk
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Discreet editorial chapter rings */}
              <div className="mt-10">
                <p className="text-center text-[10px] font-medium uppercase tracking-[0.26em] text-[#1E2A3E]/60 mb-5">
                  Ou escolha um capítulo
                </p>
                <div className="flex items-start justify-start sm:justify-center gap-5 sm:gap-9 overflow-x-auto no-scrollbar pb-2 px-1">
                  {STORY_CHAPTERS.map((ch) => {
                    let watched = true;
                    for (let i = ch.startIndex + 1; i <= ch.endIndex + 1; i++) {
                      if (!viewedIds.has(i)) {
                        watched = false;
                        break;
                      }
                    }
                    return (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => onOpenStories(ch.startIndex)}
                        className="group flex flex-col items-center shrink-0 cursor-pointer focus:outline-none"
                      >
                        <span
                          className={cn(
                            'p-[3px] rounded-full border-[1.5px] transition-transform duration-300 group-hover:scale-105',
                            watched ? 'border-[#A18C5D]/60' : 'border-[#5D1E20]'
                          )}
                        >
                          <span className="block h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full overflow-hidden border border-[#FAF7F2] bg-[#E9D5B8]">
                            <SmartImage
                              src={ch.thumb}
                              fallback={ch.fallback}
                              alt={`Capítulo ${ch.label}`}
                              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                            />
                          </span>
                        </span>
                        <span className="mt-2.5 text-[11px] font-medium text-[#1E2A3E] group-hover:text-[#5D1E20] transition-colors">
                          {ch.label}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.2em] text-[#1E2A3E]/50 tabular-nums">
                          {ch.range}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
