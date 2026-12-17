import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Dices,
  Droplets,
  Popcorn,
  RotateCcw,
  Shirt,
  Sun,
  Waves,
  Wind,
  Wine,
} from 'lucide-react';
import { PACKING_ITEMS, type PackingItem } from '../data/eventData';
import { cn } from '../utils/cn';

const STORAGE_KEY = 'rn-off-duty-2026-checklist';
const EASE = [0.22, 1, 0.36, 1] as const;

const ICONS: Record<PackingItem['icon'], typeof Sun> = {
  shirt: Shirt,
  waves: Waves,
  sun: Sun,
  wind: Wind,
  droplets: Droplets,
  dices: Dices,
  popcorn: Popcorn,
  wine: Wine,
};

export function PackingSection() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [checked]);

  const total = PACKING_ITEMS.length;
  const doneCount = useMemo(
    () => PACKING_ITEMS.filter((i) => Boolean(checked[i.id])).length,
    [checked]
  );
  const progress = (doneCount / total) * 100;
  const allDone = doneCount === total;

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetAll = () => setChecked({});

  const solItems = PACKING_ITEMS.filter((i) => i.category === 'sol');
  const lazerItems = PACKING_ITEMS.filter((i) => i.category === 'lazer');

  const renderItem = (item: PackingItem, index: number) => {
    const Icon = ICONS[item.icon];
    const isChecked = Boolean(checked[item.id]);

    return (
      <motion.li
        key={item.id}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, delay: index * 0.05, ease: EASE }}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={isChecked}
          onClick={() => toggleItem(item.id)}
          className={cn(
            'group w-full text-left flex items-start gap-4 p-4 sm:p-5 border transition-all duration-200 rounded-[2px] cursor-pointer',
            isChecked
              ? 'bg-[#E9D5B8]/55 border-[#5D1E20]/35'
              : 'bg-[#FAF7F2] border-[#E9D5B8] hover:border-[#A18C5D] hover:bg-[#F3E9DA]/35'
          )}
        >
          {/* Custom editorial checkbox */}
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border rounded-[1px] transition-colors duration-200',
              isChecked
                ? 'bg-[#5D1E20] border-[#5D1E20] text-[#FAF7F2]'
                : 'border-[#1E2A3E]/35 bg-transparent group-hover:border-[#5D1E20]'
            )}
          >
            <motion.span
              initial={false}
              animate={{ scale: isChecked ? 1 : 0, opacity: isChecked ? 1 : 0 }}
              transition={{ duration: 0.18, ease: EASE }}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.2]" />
            </motion.span>
          </span>

          {/* Label & note */}
          <span className="flex-1 min-w-0">
            <span
              className={cn(
                'block text-[15.5px] font-medium leading-snug transition-colors duration-200',
                isChecked
                  ? 'text-[#5D1E20] line-through decoration-[#5D1E20]/45'
                  : 'text-[#1E2A3E]'
              )}
            >
              {item.label}
            </span>
            <span
              className={cn(
                'mt-1 block text-[13px] leading-relaxed font-light transition-opacity duration-200',
                isChecked ? 'text-[#1E2A3E]/55' : 'text-[#1E2A3E]/72'
              )}
            >
              {item.note}
            </span>
          </span>

          {/* Subtle thin-line icon */}
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200',
              isChecked
                ? 'border-[#5D1E20]/30 text-[#5D1E20] bg-[#FAF7F2]/70'
                : 'border-[#E9D5B8] text-[#A18C5D] group-hover:text-[#B8632E] group-hover:border-[#B8632E]/40'
            )}
          >
            <Icon className="w-4 h-4 stroke-[1.45]" />
          </span>
        </button>
      </motion.li>
    );
  };

  return (
    <section
      id="o-que-levar"
      className="scroll-mt-24 bg-[#FAF7F2] py-20 sm:py-28 border-t border-[#E9D5B8]/80"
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
          <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Checklist</span>
          <span className="text-[#1E2A3E]/70">03 &nbsp;/&nbsp; O Que Levar</span>
        </motion.div>

        {/* Header + interactive progress */}
        <div className="mt-10 sm:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <h2 className="font-display font-normal text-3xl sm:text-5xl text-[#1E2A3E] leading-[1.08]">
              O Que Levar
            </h2>
            <p className="mt-2.5 font-editorial italic text-xl sm:text-2xl text-[#1E2A3E]/85">
              Toque nos itens para organizar a sua mala antes de sábado.
            </p>
          </motion.div>

          <div className="w-full md:w-64 shrink-0">
            <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.2em]">
              <span className="text-[#1E2A3E]/75 tabular-nums">
                <strong className="font-medium text-[#5D1E20]">{doneCount}</strong> de{' '}
                {total} na mala
              </span>
              {doneCount > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-[10px] text-[#1E2A3E]/60 hover:text-[#5D1E20] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpar
                </button>
              )}
            </div>
            <div className="mt-2.5 h-[2px] w-full bg-[#E9D5B8] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: EASE }}
                className="h-full bg-[#5D1E20]"
              />
            </div>
          </div>
        </div>

        {/* Two grouped columns */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-xs text-[#B8632E]">I.</span>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#1E2A3E]/75">
                Sol, Piscina &amp; Rio
              </h3>
              <span className="h-px flex-1 bg-[#E9D5B8]" aria-hidden="true" />
            </div>
            <ul className="space-y-3">{solItems.map((it, i) => renderItem(it, i))}</ul>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-xs text-[#A18C5D]">II.</span>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#1E2A3E]/75">
                Estrada, Filmes &amp; Jogos
              </h3>
              <span className="h-px flex-1 bg-[#E9D5B8]" aria-hidden="true" />
            </div>
            <ul className="space-y-3">
              {lazerItems.map((it, i) => renderItem(it, i + solItems.length))}
            </ul>
          </div>
        </div>

        {/* Full-width subtle editorial note bar under the balanced 4×4 checklist */}
        <div className="mt-6 flex items-center justify-center text-center border border-dashed border-[#DFC9A8] bg-[#F3E9DA]/35 px-6 py-4 rounded-[2px]">
          <AnimatePresence mode="wait">
            {allDone ? (
              <motion.p
                key="done"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="font-editorial italic text-lg sm:text-xl text-[#5D1E20]"
              >
                Mala pronta! Nos vemos sábado, às 09h00 em ponto no escritório.
              </motion.p>
            ) : (
              <motion.p
                key="tip"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="font-editorial italic text-[17px] leading-snug text-[#1E2A3E]/75"
              >
                “Leve o essencial, deixe os prazos no escritório.” — Sua lista fica
                salva automaticamente neste aparelho.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
