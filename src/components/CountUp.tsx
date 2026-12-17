import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface CountUpProps {
  to: number;
  from?: number;
  durationMs?: number;
  delayMs?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** When true, starts immediately on mount (ideal inside Stories Player) */
  immediate?: boolean;
  paused?: boolean;
}

const formatPtBR = (value: number) =>
  new Intl.NumberFormat('pt-BR').format(Math.round(value));

export function CountUp({
  to,
  from = 0,
  durationMs = 1350,
  delayMs = 120,
  prefix = '',
  suffix = '',
  className,
  immediate = false,
  paused = false,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const shouldStart = immediate || inView;

  const [display, setDisplay] = useState(from);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const delayDoneRef = useRef(false);

  useEffect(() => {
    if (!shouldStart) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(to);
      return;
    }

    let rafId = 0;
    let timeoutId = 0;

    const tick = (ts: number) => {
      if (paused) {
        lastTsRef.current = null;
        return;
      }
      if (lastTsRef.current !== null) {
        elapsedRef.current += ts - lastTsRef.current;
      }
      lastTsRef.current = ts;

      const t = Math.min(1, elapsedRef.current / durationMs);
      // Smooth easeOutQuart
      const eased = 1 - Math.pow(1 - t, 4);
      setDisplay(from + (to - from) * eased);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(to);
      }
    };

    if (!paused) {
      if (delayDoneRef.current || delayMs <= 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        timeoutId = window.setTimeout(() => {
          delayDoneRef.current = true;
          rafId = window.requestAnimationFrame(tick);
        }, delayMs);
      }
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      lastTsRef.current = null;
    };
  }, [shouldStart, paused, to, from, durationMs, delayMs]);

  return (
    <span ref={ref} className={className}>
      {prefix && (
        <span className="font-sans-ui font-light tracking-normal mr-[0.04em] text-[0.82em] align-[0.06em]">
          {prefix}
        </span>
      )}
      {formatPtBR(display)}
      {suffix}
    </span>
  );
}
