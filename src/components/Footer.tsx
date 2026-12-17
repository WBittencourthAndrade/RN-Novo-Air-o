import { EVENT_INFO } from '../data/eventData';
import { OfficialLogoLockup } from './BrandMark';

interface FooterProps {
  onOpenStories: () => void;
}

export function Footer({ onOpenStories }: FooterProps) {
  return (
    <footer className="bg-[#1E2A3E] text-[#FAF7F2] border-t-4 border-[#E9D5B8]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
        <div className="flex flex-col items-center text-center">
          {/* Official off-white logo lockup with generous clearspace */}
          <div className="p-8 sm:p-10">
            <OfficialLogoLockup
              tone="offwhite"
              className="w-48 sm:w-56 h-auto"
            />
          </div>

          <p className="mt-2 font-editorial italic text-xl sm:text-2xl text-[#E9D5B8]">
            {EVENT_INFO.tagline}
          </p>

          <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-[#FAF7F2]/75 leading-relaxed">
            {EVENT_INFO.dateRange} &nbsp;•&nbsp; {EVENT_INFO.venue}, {EVENT_INFO.city}
          </p>

          <nav
            aria-label="Links do rodapé"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[10.5px] uppercase tracking-[0.24em] text-[#FAF7F2]/70"
          >
            <a href="#destino" className="hover:text-[#E9D5B8] transition-colors">
              O Local
            </a>
            <a href="#programacao" className="hover:text-[#E9D5B8] transition-colors">
              Programação
            </a>
            <a href="#o-que-levar" className="hover:text-[#E9D5B8] transition-colors">
              O Que Levar
            </a>
            <button
              type="button"
              onClick={onOpenStories}
              className="hover:text-[#E9D5B8] transition-colors cursor-pointer uppercase tracking-[0.24em]"
            >
              Retrospectiva 2026
            </button>
          </nav>

          {/* Subtle brand palette swatch bar inspired by page 1 of the PDF */}
          <div className="mt-12 flex items-center gap-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 bg-[#E9D5B8]" />
            <span className="h-2.5 w-2.5 bg-[#B8632E]" />
            <span className="h-2.5 w-2.5 bg-[#A18C5D]" />
            <span className="h-2.5 w-2.5 bg-[#5D1E20]" />
          </div>

          <div className="mt-10 w-full border-t border-[#FAF7F2]/12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.24em] text-[#FAF7F2]/50">
            <span>{EVENT_INFO.edition}</span>
            <span>{EVENT_INFO.studio}</span>
            <span>Sun, River &amp; Good Company</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
