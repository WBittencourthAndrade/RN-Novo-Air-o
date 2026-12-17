import { useEffect, useState } from 'react';
import { SunCrest } from './BrandMark';
import { cn } from '../utils/cn';

interface HeaderProps {
  onOpenStories: () => void;
}

export function Header({ onOpenStories }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass =
    'text-[11px] font-medium uppercase tracking-[0.22em] text-[#1E2A3E]/80 hover:text-[#5D1E20] transition-colors duration-200 whitespace-nowrap';

  return (
    <header
      className={cn(
        'sticky top-0 z-30 w-full bg-[#FAF7F2] transition-colors duration-300 border-b',
        scrolled
          ? 'border-[#E9D5B8]'
          : 'border-[#E9D5B8]/70'
      )}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center">
          {/* Left desktop navigation */}
          <nav
            aria-label="Navegação principal esquerda"
            className="hidden md:flex items-center gap-8 justify-start"
          >
            <a href="#destino" className={navLinkClass}>
              O Local
            </a>
            <a href="#programacao" className={navLinkClass}>
              Programação
            </a>
          </nav>

          {/* Centered RN monogram with constant layout height & mandatory clearspace >= monogram height (24px) */}
          <div className="flex justify-center">
            <a
              href="#topo"
              aria-label="RN — Novo Airão 2026, voltar ao topo"
              className="group inline-flex flex-col items-center justify-center text-[#5D1E20] py-4 px-8 md:py-6"
            >
              <SunCrest className="w-6 mb-[3px] md:w-9 md:mb-1" strokeWidth={1.65} />
              <span className="font-display font-normal uppercase leading-none tracking-[0.08em] text-[17px] md:text-[24px]">
                RN
              </span>
              <span className="mt-1 text-[7px] font-medium uppercase tracking-[0.32em] text-[#1E2A3E]/80 group-hover:text-[#5D1E20] transition-colors md:mt-1.5 md:text-[8.5px]">
                NOVO AIRÃO 2026
              </span>
            </a>
          </div>

          {/* Right desktop navigation */}
          <nav
            aria-label="Navegação principal direita"
            className="hidden md:flex items-center gap-8 justify-end"
          >
            <a href="#o-que-levar" className={navLinkClass}>
              O Que Levar
            </a>
            <button
              type="button"
              onClick={onOpenStories}
              className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5D1E20] hover:text-[#1E2A3E] transition-colors duration-200 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#5D1E20]" aria-hidden="true" />
              Retrospectiva
            </button>
          </nav>
        </div>

        {/* Discreet mobile navigation strip */}
        <nav
          aria-label="Navegação mobile"
          className="flex md:hidden items-center justify-center gap-3 sm:gap-6 pb-2 pt-0"
        >
          <a href="#programacao" className="text-[9.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#1E2A3E]/80 hover:text-[#5D1E20] whitespace-nowrap">
            Programação
          </a>
          <span className="h-2.5 w-px bg-[#E9D5B8] shrink-0" aria-hidden="true" />
          <a href="#o-que-levar" className="text-[9.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#1E2A3E]/80 hover:text-[#5D1E20] whitespace-nowrap">
            O Que Levar
          </a>
          <span className="h-2.5 w-px bg-[#E9D5B8] shrink-0" aria-hidden="true" />
          <a href="#retrospectiva" className="text-[9.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#5D1E20] whitespace-nowrap">
            Retrospectiva
          </a>
        </nav>
      </div>
    </header>
  );
}
