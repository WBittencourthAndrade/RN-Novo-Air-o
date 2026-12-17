import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, KeyRound, RotateCcw, Sparkles } from 'lucide-react';
import { MEDIA } from '../data/eventData';
import { RiverWave, SmartImage, SunCrest } from './BrandMark';
import { cn } from '../utils/cn';

const EASE = [0.22, 1, 0.36, 1] as const;
const CINE_EASE = [0.16, 1, 0.3, 1] as const;

interface RiddleOption {
  letter: 'A' | 'B' | 'C';
  label: string;
}

interface RiddleQuestion {
  id: number;
  code: string;
  prompt: string;
  options: RiddleOption[];
  correctLetter: 'A' | 'B' | 'C';
}

const QUESTIONS: RiddleQuestion[] = [
  {
    id: 1,
    code: '01 / 03',
    prompt:
      'Qual podcast já pode pedir uma cadeira e fazer parte oficialmente da equipe da\u00A0RN?\u00A0😂',
    options: [
      { letter: 'A', label: 'Não Inviabilize' },
      { letter: 'B', label: 'Podpah' },
      { letter: 'C', label: 'Café da Manhã' },
    ],
    correctLetter: 'A',
  },
  {
    id: 2,
    code: '02 / 03',
    prompt:
      'Se a playlist do escritório tivesse um funcionário do mês em 2026, quem levaria o título?',
    options: [
      { letter: 'A', label: 'Lady Gaga' },
      { letter: 'B', label: 'Tame Impala' },
      { letter: 'C', label: 'Arctic Monkeys' },
    ],
    correctLetter: 'B',
  },
  {
    id: 3,
    code: '03 / 03',
    prompt: 'Quanto tempo durou a nossa temporada no famoso\u00A0“cativeiro”?\u00A0😂',
    options: [
      { letter: 'A', label: '60 dias' },
      { letter: 'B', label: '70 dias' },
      { letter: 'C', label: '80 dias' },
    ],
    correctLetter: 'C',
  },
];

export function CharadaSection() {
  const [step, setStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedCorrect, setSelectedCorrect] = useState(false);
  const [wrongState, setWrongState] = useState<{
    letter: 'A' | 'B' | 'C';
    nonce: number;
  } | null>(null);
  const [revealNonce, setRevealNonce] = useState(0);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const current = QUESTIONS[step];

  const handleSelect = (letter: 'A' | 'B' | 'C') => {
    if (selectedCorrect || solved) return;

    if (letter === current.correctLetter) {
      setWrongState(null);
      setSelectedCorrect(true);
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        if (step < QUESTIONS.length - 1) {
          setStep((prev) => prev + 1);
          setSelectedCorrect(false);
        } else {
          setSolved(true);
          setSelectedCorrect(false);
          setRevealNonce((n) => n + 1);
        }
      }, 880);
    } else {
      setWrongState((prev) => ({
        letter,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    }
  };

  const handleReset = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
    setStep(0);
    setSolved(false);
    setSelectedCorrect(false);
    setWrongState(null);
  };

  return (
    <section
      id="charada"
      className="scroll-mt-28 bg-[#FAF7F2] py-16 sm:py-22 border-t border-[#E9D5B8]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        {/* Section index rule */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center justify-between gap-2 border-b border-[#E9D5B8] pb-3.5 text-[8.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.22em] whitespace-nowrap"
        >
          <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Desafio Especial</span>
          <span className="text-[#1E2A3E]/70">Mistério &nbsp;/&nbsp; Charada</span>
        </motion.div>

        {/* Centered editorial frame */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto mt-9 sm:mt-11 max-w-3xl p-2 sm:p-2.5 border border-[#E9D5B8] bg-[#FAF7F2] rounded-[2px]"
        >
          <div className="relative border border-[#DFC9A8]/85 bg-[#F3E9DA]/30 px-6 py-8 sm:px-12 sm:py-10 lg:px-14 overflow-hidden">
            {/* Subtle corner registration marks */}
            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#A18C5D]/55" />
            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#A18C5D]/55" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#A18C5D]/55" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#A18C5D]/55" />

            <AnimatePresence mode="wait">
              {!solved ? (
                <motion.div
                  key="charada-quiz"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12, transition: { duration: 0.35, ease: EASE } }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex flex-col items-center text-center"
                >
                  <span className="inline-flex items-center gap-2 border border-[#E9D5B8] bg-[#FAF7F2] px-3.5 py-1.5 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20] rounded-[1px]">
                    <KeyRound className="w-3 h-3 stroke-[1.6]" />
                    Charada • Pista Exclusiva
                  </span>

                  <h2 className="mt-5 font-display font-normal text-3xl sm:text-[2.75rem] text-[#1E2A3E] leading-[1.08]">
                    Uma pista para a{' '}
                    <span className="font-editorial italic text-[#5D1E20] text-[2.15rem] sm:text-[3.1rem]">
                      viagem
                    </span>
                  </h2>

                  <p className="mt-2.5 max-w-md font-editorial italic text-lg sm:text-xl leading-snug text-[#1E2A3E]/80">
                    Acerte as três perguntas para desbloquear uma pista visual de
                    algo especial preparado para vocês.
                  </p>

                  {/* 3-step editorial progress indicator */}
                  <div className="mt-6 w-full max-w-md">
                    <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.24em] text-[#A18C5D] mb-2.5">
                      <span>Pergunta</span>
                      <span
                        data-testid="charada-step"
                        className="font-display text-xs tracking-[0.14em] text-[#5D1E20] tabular-nums"
                      >
                        {current.code}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                      {QUESTIONS.map((q, idx) => {
                        const isDone = idx < step || (idx === step && selectedCorrect);
                        const isCurrent = idx === step && !selectedCorrect;
                        return (
                          <div
                            key={q.id}
                            className="h-[2px] w-full bg-[#E9D5B8] overflow-hidden"
                          >
                            <motion.div
                              initial={false}
                              animate={{
                                scaleX: isDone ? 1 : isCurrent ? 0.45 : 0,
                              }}
                              transition={{ duration: 0.45, ease: EASE }}
                              className={cn(
                                'h-full w-full origin-left',
                                isDone ? 'bg-[#5D1E20]' : 'bg-[#A18C5D]'
                              )}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active question & options */}
                  <div className="mt-7 w-full max-w-xl min-h-[268px] sm:min-h-[255px] flex flex-col justify-start">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={current.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -14 }}
                        transition={{ duration: 0.42, ease: EASE }}
                        className="flex flex-col items-center"
                      >
                        <h3 className="font-display font-normal text-xl sm:text-[1.48rem] leading-[1.32] text-[#1E2A3E] max-w-xl text-balance">
                          {current.prompt}
                        </h3>

                        <div
                          className="mt-6 w-full space-y-2.5"
                          role="group"
                          aria-label={`Alternativas da pergunta ${current.id}`}
                        >
                          {current.options.map((opt) => {
                            const isCorrectSelected =
                              selectedCorrect && opt.letter === current.correctLetter;
                            const isWrong = wrongState?.letter === opt.letter;

                            return (
                              <motion.button
                                key={opt.letter}
                                type="button"
                                data-testid={`charada-opt-${opt.letter}`}
                                disabled={selectedCorrect}
                                onClick={() => handleSelect(opt.letter)}
                                animate={
                                  isWrong
                                    ? wrongState.nonce % 2 === 1
                                      ? { x: [0, -7, 7, -5, 5, -2, 0] }
                                      : { x: [0, 7, -7, 5, -5, 2, 0] }
                                    : { x: 0 }
                                }
                                transition={
                                  isWrong
                                    ? { duration: 0.42, ease: 'easeInOut' }
                                    : { duration: 0.2 }
                                }
                                className={cn(
                                  'group w-full flex items-center gap-4 px-4 sm:px-5 py-3.5 sm:py-4 border rounded-[2px] text-left transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5D1E20]/50',
                                  isCorrectSelected
                                    ? 'border-[#5D1E20] bg-[#A18C5D]/20 text-[#1E2A3E]'
                                    : isWrong
                                      ? 'border-[#B8632E] bg-[#B8632E]/[0.07] text-[#1E2A3E]'
                                      : 'border-[#E9D5B8] bg-[#FAF7F2] hover:border-[#1E2A3E]/65 hover:bg-[#E9D5B8]/30 text-[#1E2A3E]',
                                  selectedCorrect && !isCorrectSelected && 'opacity-50 cursor-default'
                                )}
                              >
                                <span
                                  className={cn(
                                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-xs transition-colors duration-200',
                                    isCorrectSelected
                                      ? 'border-[#5D1E20] bg-[#5D1E20] text-[#FAF7F2]'
                                      : isWrong
                                        ? 'border-[#B8632E] text-[#B8632E]'
                                        : 'border-[#DFC9A8] text-[#5D1E20] group-hover:border-[#1E2A3E] group-hover:text-[#1E2A3E]'
                                  )}
                                >
                                  {opt.letter}
                                </span>

                                <span className="flex-1 text-[15px] sm:text-base font-normal leading-snug">
                                  {opt.label}
                                </span>

                                <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                                  {isCorrectSelected && (
                                    <motion.span
                                      initial={{ scale: 0, rotate: -20 }}
                                      animate={{ scale: 1, rotate: 0 }}
                                      transition={{
                                        type: 'spring',
                                        stiffness: 360,
                                        damping: 20,
                                      }}
                                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A18C5D] text-[#FAF7F2]"
                                    >
                                      <Check className="w-3.5 h-3.5 stroke-[2.4]" />
                                    </motion.span>
                                  )}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>

                        {/* Reserved feedback line (no layout jump) */}
                        <div className="mt-4 h-7 flex items-center justify-center">
                          <AnimatePresence mode="wait">
                            {wrongState && !selectedCorrect && (
                              <motion.p
                                key={`wrong-${wrongState.nonce}`}
                                data-testid="charada-feedback-wrong"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.25 }}
                                className="font-editorial italic text-[17px] text-[#B8632E]"
                                role="status"
                              >
                                Quase! Tenta outra vez.
                              </motion.p>
                            )}
                            {selectedCorrect && (
                              <motion.p
                                key="correct"
                                data-testid="charada-feedback-correct"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.25 }}
                                className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#5D1E20]"
                                role="status"
                              >
                                {step < QUESTIONS.length - 1
                                  ? 'Acertou! Próxima pergunta…'
                                  : 'Acertou! Desbloqueando pista…'}
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`charada-reveal-${revealNonce}`}
                  data-testid="charada-reveal"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: CINE_EASE }}
                  className="flex flex-col items-center text-center"
                >
                  <span className="inline-flex items-center gap-2 border border-[#5D1E20]/35 bg-[#FAF7F2] px-3.5 py-1.5 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.26em] text-[#5D1E20] rounded-[1px]">
                    <Sparkles className="w-3 h-3 stroke-[1.6]" />
                    Pista Desbloqueada • 03 / 03
                  </span>

                  <h3 className="mt-5 font-display font-normal text-2xl sm:text-[2.35rem] leading-[1.16] text-[#1E2A3E]">
                    Missão cumprida.
                  </h3>
                  <p className="mt-2 max-w-md font-editorial italic text-xl sm:text-[1.5rem] leading-snug text-[#5D1E20]">
                    Aqui está uma pista do que espera por vocês em Novo Airão…
                  </p>

                  {/* Cinematic curtain + blur-to-sharp reveal of CHARADA.png */}
                  <div className="mt-6 w-full max-w-[240px] sm:max-w-[265px] p-2 border border-[#5D1E20]/45 bg-[#FAF7F2] rounded-[2px] shadow-[0_22px_50px_-30px_rgba(30,42,62,0.45)]">
                    <div className="relative aspect-[9/16] w-full overflow-hidden border border-[#E9D5B8] bg-[#FCEFE1]">
                      <motion.div
                        initial={{ scale: 1.05, opacity: 0.55, filter: 'blur(14px)' }}
                        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                        transition={{ duration: 1.35, delay: 0.18, ease: CINE_EASE }}
                        className="h-full w-full will-change-transform"
                      >
                        <SmartImage
                          src={MEDIA.charada.src}
                          fallback={MEDIA.charada.fallback}
                          alt={MEDIA.charada.alt}
                          loading="eager"
                          className="h-full w-full object-contain"
                        />
                      </motion.div>

                      {/* Left editorial curtain parting open */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: '0%' }}
                        animate={{ x: '-102%' }}
                        transition={{ duration: 1.1, delay: 0.22, ease: CINE_EASE }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[#1E2A3E] border-r border-[#E9D5B8]/65 z-10"
                      />
                      {/* Right editorial curtain parting open */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: '0%' }}
                        animate={{ x: '102%' }}
                        transition={{ duration: 1.1, delay: 0.22, ease: CINE_EASE }}
                        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[#1E2A3E] border-l border-[#E9D5B8]/65 z-10"
                      />
                      {/* Center monogram emblem fading out as curtains part */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 1, scale: 1 }}
                        animate={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
                        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-[#FAF7F2]"
                      >
                        <span className="flex h-16 w-16 flex-col items-center justify-center rounded-full border border-[#E9D5B8]/70 bg-[#5D1E20]">
                          <SunCrest className="w-7 text-[#E9D5B8] mb-0.5" strokeWidth={1.6} />
                          <span className="font-display text-xs tracking-[0.14em] leading-none">
                            RN
                          </span>
                        </span>
                      </motion.div>
                    </div>
                  </div>

                  <RiverWave className="mt-7 w-20 text-[#5D1E20]/65" strokeWidth={1.3} />

                  <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#1E2A3E]/72 font-light">
                    Sem spoilers por aqui — guarde o seu palpite até nos encontrarmos.
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#1E2A3E]/50 hover:text-[#5D1E20] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Refazer charada
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
