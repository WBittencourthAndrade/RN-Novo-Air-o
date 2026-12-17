import { motion } from 'framer-motion';
import { TEAM_MEMBERS } from '../data/eventData';
import { SmartImage } from './BrandMark';

const EASE = [0.22, 1, 0.36, 1] as const;

export function TeamSection() {
  return (
    <section
      id="equipe"
      className="bg-[#FAF7F2] py-20 sm:py-28 border-t border-[#E9D5B8]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center justify-between gap-2 border-b border-[#E9D5B8] pb-3.5 text-[8.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.22em] whitespace-nowrap"
        >
          <span className="text-[#5D1E20]">RN OFF DUTY &nbsp;/&nbsp; Good Company</span>
          <span className="text-[#1E2A3E]/70">05 &nbsp;/&nbsp; O Time</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mt-10 sm:mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <h2 className="font-display font-normal text-3xl sm:text-5xl text-[#1E2A3E] leading-[1.08]">
              Quem fez 2026
            </h2>
            <p className="mt-2 font-editorial italic text-xl sm:text-2xl text-[#1E2A3E]/80">
              Cada projeto, cada detalhe e cada risada deste ano.
            </p>
          </div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#A18C5D]">
            Ensaio • Novo Escritório
          </span>
        </motion.div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-8 sm:gap-x-5">
          {TEAM_MEMBERS.map((member, idx) => (
            <motion.figure
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE }}
              className="group"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden border border-[#E9D5B8] bg-[#F3E9DA]">
                <SmartImage
                  src={member.src}
                  fallback={member.fallback}
                  alt={member.alt}
                  style={{ objectPosition: member.objectPosition }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-2 border-b border-[#E9D5B8]/80 pb-2">
                <span className="font-editorial italic text-xl text-[#5D1E20] leading-none">
                  {member.name}
                </span>
                <span className="font-display text-[10px] tracking-[0.14em] text-[#1E2A3E]/45 tabular-nums">
                  {member.index}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
