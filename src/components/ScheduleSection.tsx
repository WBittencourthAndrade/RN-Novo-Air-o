import { motion } from 'framer-motion';
import { CalendarPlus } from 'lucide-react';
import { EVENT_INFO, SCHEDULE_DAYS } from '../data/eventData';
import { RiverWave } from './BrandMark';
import { cn } from '../utils/cn';

const EASE = [0.22, 1, 0.36, 1] as const;

const ACCENT_DOT: Record<string, string> = {
  burgundy: 'bg-[#5D1E20] ring-[#5D1E20]/20',
  terracotta: 'bg-[#B8632E] ring-[#B8632E]/20',
  olive: 'bg-[#A18C5D] ring-[#A18C5D]/20',
  navy: 'bg-[#1E2A3E] ring-[#1E2A3E]/20',
};

function downloadCalendarInvite() {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RN Arquitetura//RN OFF DUTY 2026//PT',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:rn-off-duty-2026@rnarquitetura',
    'DTSTAMP:20261215T120000Z',
    // 19/12/2026 09:00 UTC-4 = 13:00Z | 20/12/2026 16:00 UTC-4 = 20:00Z
    'DTSTART:20261219T130000Z',
    'DTEND:20261220T200000Z',
    'SUMMARY:RN OFF DUTY — Novo Airão 2026',
    'LOCATION:Açaí Eco Lodge — Novo Airão/AM',
    'DESCRIPTION:Saída às 09h00 em ponto do escritório. Almoço no Flutuante Flor do Luar\\, tarde no Açaí Eco Lodge (piscina e filme)\\, jantar e noite de jogos. Retorno domingo às 16h00.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rn-off-duty-novo-airao-2026.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ScheduleSection() {
  return (
    <section
      id="programacao"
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
          <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Roteiro</span>
          <span className="text-[#1E2A3E]/70">02 &nbsp;/&nbsp; Programação</span>
        </motion.div>

        {/* Heading row */}
        <div className="mt-10 sm:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <h2 className="font-display font-normal text-3xl sm:text-5xl text-[#1E2A3E] tracking-[0.01em] leading-[1.08]">
              Programação
            </h2>
            <p className="mt-2.5 font-editorial italic text-xl sm:text-2xl text-[#1E2A3E]/85">
              Dois dias pensados para desacelerar — 19 e 20 de dezembro.
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={downloadCalendarInvite}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            className="self-start md:self-auto inline-flex items-center gap-2 border border-[#E9D5B8] hover:border-[#5D1E20] bg-[#FAF7F2] hover:bg-[#F3E9DA]/60 text-[#1E2A3E] hover:text-[#5D1E20] px-4 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.2em] rounded-[2px] transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#5D1E20] stroke-[1.6]" />
            <span>Salvar na agenda</span>
          </motion.button>
        </div>

        {/* Two editorial blocks: Areia (#E9D5B8) & Off-White (#FAF7F2) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          {SCHEDULE_DAYS.map((day, dayIdx) => {
            const isSand = day.tone === 'sand';
            return (
              <motion.article
                key={day.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: dayIdx * 0.12, ease: EASE }}
                className={cn(
                  'relative flex flex-col p-7 sm:p-10 lg:p-11 border rounded-[2px]',
                  isSand
                    ? 'bg-[#E9D5B8]/65 border-[#DFC9A8]'
                    : 'bg-[#FAF7F2] border-[#E9D5B8]'
                )}
              >
                {/* Day header */}
                <div
                  className={cn(
                    'flex items-start justify-between gap-4 pb-6 border-b',
                    isSand ? 'border-[#1E2A3E]/15' : 'border-[#E9D5B8]'
                  )}
                >
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#5D1E20]">
                      {day.number}
                    </span>
                    <h3 className="mt-1.5 font-display font-normal text-2xl sm:text-[2rem] text-[#1E2A3E] leading-tight">
                      {day.weekday}
                    </h3>
                    <p className="mt-1 font-editorial italic text-lg text-[#1E2A3E]/75">
                      {day.subtitle}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-display text-3xl sm:text-4xl text-[#5D1E20] leading-none tabular-nums">
                      {day.date}
                    </span>
                    <span className="mt-1.5 block text-[9.5px] uppercase tracking-[0.24em] text-[#1E2A3E]/60">
                      Dez 2026
                    </span>
                  </div>
                </div>

                {/* Vertical editorial timeline */}
                <ol className="relative mt-8 mb-8 space-y-7">
                  {/* Continuous hairline */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute left-[77.5px] sm:left-[93.5px] top-3 bottom-4 w-px',
                      isSand ? 'bg-[#5D1E20]/20' : 'bg-[#E9D5B8]'
                    )}
                  />

                  {day.items.map((item, idx) => (
                    <motion.li
                      key={`${day.id}-${item.time}-${idx}`}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.08 * idx + dayIdx * 0.06,
                        ease: EASE,
                      }}
                      className="relative grid grid-cols-[62px_24px_1fr] sm:grid-cols-[76px_24px_1fr] items-start gap-x-1 sm:gap-x-1.5"
                    >
                      {/* Time column */}
                      <span
                        className={cn(
                          'pt-0.5 font-display text-[15px] sm:text-base tabular-nums tracking-[0.02em]',
                          item.highlight ? 'text-[#5D1E20] font-medium' : 'text-[#1E2A3E]'
                        )}
                      >
                        {item.time}
                      </span>

                      {/* Node dot */}
                      <span className="flex justify-center pt-2 relative z-10" aria-hidden="true">
                        <span
                          className={cn(
                            'h-2 w-2 rounded-full ring-4',
                            ACCENT_DOT[item.accent ?? 'burgundy']
                          )}
                        />
                      </span>

                      {/* Content */}
                      <div className="pl-2">
                        <h4
                          className={cn(
                            'text-[15.5px] sm:text-base leading-snug',
                            item.highlight
                              ? 'font-medium text-[#5D1E20]'
                              : 'font-medium text-[#1E2A3E]'
                          )}
                        >
                          {item.title}
                        </h4>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#1E2A3E]/75 font-light">
                          {item.detail}
                        </p>
                      </div>
                    </motion.li>
                  ))}
                </ol>

                {/* Subtle editorial footnote anchored cleanly to bottom */}
                <div
                  className={cn(
                    'mt-auto pt-5 border-t flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#1E2A3E]/60',
                    isSand ? 'border-[#1E2A3E]/15' : 'border-[#E9D5B8]'
                  )}
                >
                  <span>
                    {isSand
                      ? 'Pontualidade na saída • 09h00'
                      : `${EVENT_INFO.venue} → Manaus`}
                  </span>
                  <RiverWave className="w-12 text-[#5D1E20]/60" strokeWidth={1.4} />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
