import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RiverWave, SunCrest } from './BrandMark';

interface PreloaderProps {
  visible: boolean;
  onFinish: () => void;
}

export function Preloader({ visible, onFinish }: PreloaderProps) {
  useEffect(() => {
    if (!visible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(onFinish, prefersReduced ? 280 : 1450);
    return () => window.clearTimeout(timer);
  }, [visible, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rn-preloader"
          role="status"
          aria-label="Carregando convite RN OFF DUTY — Novo Airão 2026"
          onClick={onFinish}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF7F2] text-[#5D1E20] cursor-pointer select-none"
        >
          {/* Generous clearspace equal to monogram height around RN */}
          <div className="flex flex-col items-center p-14">
            <SunCrest className="w-24 mb-5" strokeWidth={1.45} animate />

            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[52px] sm:text-[60px] font-normal leading-none tracking-[0.08em]"
            >
              RN
            </motion.span>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.48 }}
              className="mt-4 text-[10px] font-medium uppercase tracking-[0.36em] text-[#1E2A3E]/80"
            >
              NOVO AIRÃO 2026
            </motion.span>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.7 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-[#5D1E20]/75"
            >
              <RiverWave className="w-20" strokeWidth={1.3} />
            </motion.div>
          </div>

          {/* Hairline progress rule */}
          <div className="absolute bottom-12 w-36 h-px bg-[#E9D5B8] overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-[#5D1E20]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
