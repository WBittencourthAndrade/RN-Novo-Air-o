import React, { createContext, useContext } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { SmartImage } from '../BrandMark';
import { cn } from '../../utils/cn';

/** Signature editorial-cinema reveal curve: cubic-bezier(0.16, 1, 0.3, 1) */
export const CINE_EASE = [0.16, 1, 0.3, 1] as const;

/** Stops pointer gestures from triggering Story tap-to-advance or hold-to-pause */
export const stopGesture = {
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
  onPointerUp: (e: React.PointerEvent) => e.stopPropagation(),
  onClick: (e: React.MouseEvent) => e.stopPropagation(),
};

interface ParallaxContextValue {
  px: MotionValue<number>;
  py: MotionValue<number>;
}

const ParallaxContext = createContext<ParallaxContextValue | null>(null);

export function ParallaxProvider({
  px,
  py,
  children,
}: {
  px: MotionValue<number>;
  py: MotionValue<number>;
  children: React.ReactNode;
}) {
  return (
    <ParallaxContext.Provider value={{ px, py }}>
      {children}
    </ParallaxContext.Provider>
  );
}

/**
 * Subtle layered 3D parallax wrapper driven by pointer/touch/tilt MotionValues
 * (zero React re-renders during movement).
 */
export function ParallaxLayer({
  depth = 8,
  tilt = 0,
  className,
  style,
  children,
}: {
  /** Max pixel translation at full -1..1 deflection (negative moves opposite) */
  depth?: number;
  /** Optional subtle 3D rotation in degrees */
  tilt?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ctx = useContext(ParallaxContext);
  const fallbackX = useMotionValue(0);
  const fallbackY = useMotionValue(0);
  const srcX = ctx ? ctx.px : fallbackX;
  const srcY = ctx ? ctx.py : fallbackY;

  const x = useTransform(srcX, [-1, 1], [-depth, depth]);
  const y = useTransform(srcY, [-1, 1], [-depth * 0.85, depth * 0.85]);
  const rotateY = useTransform(srcX, [-1, 1], [-tilt, tilt]);
  const rotateX = useTransform(srcY, [-1, 1], [tilt, -tilt]);

  return (
    <motion.div
      style={{
        x,
        y,
        ...(tilt !== 0
          ? { rotateX, rotateY, transformPerspective: 920 }
          : undefined),
        ...style,
      }}
      className={cn('will-change-transform', className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous editorial Ken Burns photograph (1.0 -> 1.08 with organic pan,
 * looping seamlessly forever while the user lingers on a slide) combined
 * with subtle inverse-depth parallax so the photo moves independently of its frame.
 */
export function KenBurnsPhoto({
  src,
  fallback,
  alt,
  variant = 'a',
  objectPosition = '50% 50%',
  parallaxDepth = -7,
  imgClassName,
  className,
  entranceScale = 1.06,
  fit = 'cover',
}: {
  src: string;
  fallback?: string;
  alt: string;
  variant?: 'a' | 'b' | 'c' | 'd';
  objectPosition?: string;
  parallaxDepth?: number;
  imgClassName?: string;
  className?: string;
  entranceScale?: number;
  fit?: 'cover' | 'contain';
}) {
  const kbClass =
    variant === 'b'
      ? 'kb-b'
      : variant === 'c'
        ? 'kb-c'
        : variant === 'd'
          ? 'kb-d'
          : 'kb-a';

  return (
    <motion.div
      initial={{ opacity: 0.25, scale: entranceScale }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.95, ease: CINE_EASE }}
      className={cn('relative h-full w-full overflow-hidden', className)}
    >
      <ParallaxLayer
        depth={parallaxDepth}
        className={cn(
          'h-full w-full',
          parallaxDepth !== 0 && fit === 'cover' && 'scale-[1.045]'
        )}
      >
        <div className={cn('h-full w-full', kbClass)}>
          <SmartImage
            src={src}
            fallback={fallback}
            alt={alt}
            loading="eager"
            style={{ objectPosition }}
            className={cn(
              'h-full w-full',
              fit === 'contain' ? 'object-contain' : 'object-cover',
              imgClassName
            )}
          />
        </div>
      </ParallaxLayer>
    </motion.div>
  );
}

/**
 * Masked line-level kinetic typography reveal using cubic-bezier(0.16, 1, 0.3, 1).
 * Generous vertical bleed prevents clipping italic descenders (g, p, j, ç, y).
 */
export function RevealLine({
  children,
  delay = 0,
  duration = 0.78,
  className,
  innerClassName,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <span
      className={cn(
        'block overflow-hidden pt-[0.06em] pb-[0.16em] -mt-[0.06em] -mb-[0.16em]',
        className
      )}
    >
      <motion.span
        initial={{ y: '108%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration, delay, ease: CINE_EASE }}
        className={cn('block will-change-transform', innerClassName)}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Masked word-by-word kinetic typography reveal using cubic-bezier(0.16, 1, 0.3, 1).
 */
export function RevealWords({
  text,
  delay = 0,
  stagger = 0.055,
  duration = 0.72,
  className,
  highlightWords,
  highlightClassName,
}: {
  text: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  className?: string;
  highlightWords?: string[];
  highlightClassName?: string;
}) {
  const words = text.split(' ');
  const hlSet = highlightWords
    ? new Set(highlightWords.map((w) => w.toLowerCase()))
    : null;

  return (
    <span className={cn('inline', className)}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,…!?:;“”"]/g, '').toLowerCase();
        const isHl = hlSet?.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-baseline pt-[0.08em] pb-[0.16em] -mt-[0.08em] -mb-[0.16em] mr-[0.26em] last:mr-0"
          >
            <motion.span
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration,
                delay: delay + idx * stagger,
                ease: CINE_EASE,
              }}
              className={cn('inline-block will-change-transform', isHl && highlightClassName)}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Subtle warm-ivory photographic shutter flash (Stories 04 and 11).
 */
export function CameraFlash({
  triggerKey,
  delay = 0.08,
  peak = 0.88,
}: {
  triggerKey: string | number;
  delay?: number;
  peak?: number;
}) {
  return (
    <motion.div
      key={triggerKey}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, peak, 0.22, 0] }}
      transition={{
        duration: 0.72,
        delay,
        times: [0, 0.14, 0.38, 1],
        ease: 'easeOut',
      }}
      className="pointer-events-none absolute inset-0 z-30 bg-[#FAF7F2]"
    />
  );
}

/**
 * Soft floating editorial dust/light particles (pausable via .animate-gentle-float).
 */
export function AmbientParticles({
  tone = 'sand',
  count = 10,
}: {
  tone?: 'sand' | 'burgundy' | 'rose';
  count?: number;
}) {
  const color =
    tone === 'burgundy'
      ? 'bg-[#5D1E20]/30'
      : tone === 'rose'
        ? 'bg-[#F2D5DC]/55'
        : 'bg-[#E9D5B8]/45';

  const seeds = [
    { left: '12%', top: '20%', size: 3, dur: '6.2s', delay: '0s', x: '6px', y: '-14px' },
    { left: '84%', top: '18%', size: 2.5, dur: '7.1s', delay: '0.6s', x: '-7px', y: '-12px' },
    { left: '22%', top: '42%', size: 2, dur: '5.6s', delay: '1.1s', x: '8px', y: '-10px' },
    { left: '78%', top: '38%', size: 3.5, dur: '6.8s', delay: '0.3s', x: '-6px', y: '-16px' },
    { left: '15%', top: '68%', size: 2.5, dur: '7.4s', delay: '1.5s', x: '5px', y: '-12px' },
    { left: '88%', top: '64%', size: 2, dur: '5.9s', delay: '0.9s', x: '-8px', y: '-10px' },
    { left: '36%', top: '26%', size: 2, dur: '6.5s', delay: '1.9s', x: '4px', y: '-11px' },
    { left: '64%', top: '74%', size: 3, dur: '7.8s', delay: '0.4s', x: '-5px', y: '-15px' },
    { left: '48%', top: '16%', size: 2, dur: '6.1s', delay: '1.3s', x: '6px', y: '-9px' },
    { left: '52%', top: '82%', size: 2.5, dur: '6.9s', delay: '2.1s', x: '-4px', y: '-12px' },
    { left: '8%', top: '52%', size: 2, dur: '7.2s', delay: '0.7s', x: '7px', y: '-13px' },
    { left: '92%', top: '48%', size: 2.5, dur: '6.4s', delay: '1.6s', x: '-6px', y: '-11px' },
  ].slice(0, count);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {seeds.map((p, i) => (
        <span
          key={i}
          className={cn('absolute rounded-full animate-gentle-float', color)}
          style={
            {
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              '--float-dur': p.dur,
              '--float-x': p.x,
              '--float-y': p.y,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Minimalist architectural drafting lines (RN Arquitetura signature) for Stories 13–16.
 */
export function ArchitecturalBackdrop({
  tone = 'light',
  variant = 'grid',
}: {
  tone?: 'light' | 'dark';
  variant?: 'grid' | 'elevation' | 'rooms' | 'modules';
}) {
  const stroke = tone === 'light' ? '#E9D5B8' : '#5D1E20';
  const subtle = tone === 'light' ? '#FAF7F2' : '#1E2A3E';

  const borderClass =
    tone === 'light' ? 'border-[#E9D5B8]/24' : 'border-[#5D1E20]/22';
  const tickClass =
    tone === 'light' ? 'border-[#E9D5B8]/45' : 'border-[#5D1E20]/40';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Responsive outer drafting margin (never clips across 9:16 or 9:19.5 screens) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.95, ease: CINE_EASE }}
        className={cn(
          'absolute inset-x-4 top-[70px] bottom-[60px] border',
          borderClass
        )}
      >
        <span className={cn('absolute -top-1 -left-1 h-2.5 w-2.5 border-t border-l', tickClass)} />
        <span className={cn('absolute -top-1 -right-1 h-2.5 w-2.5 border-t border-r', tickClass)} />
        <span className={cn('absolute -bottom-1 -left-1 h-2.5 w-2.5 border-b border-l', tickClass)} />
        <span className={cn('absolute -bottom-1 -right-1 h-2.5 w-2.5 border-b border-r', tickClass)} />
      </motion.div>

      <svg
        viewBox="0 0 360 640"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-x-4 top-[70px] bottom-[60px] h-[calc(100%-130px)] w-[calc(100%-2rem)]"
      >

      {variant === 'grid' && (
        <g stroke={subtle} strokeOpacity="0.09" strokeWidth="0.75">
          {[140, 220, 320, 420, 500].map((y, i) => (
            <motion.line
              key={`h-${y}`}
              x1="18"
              y1={y}
              x2="342"
              y2={y}
              strokeDasharray={i === 2 ? undefined : '2 6'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 0.1 + i * 0.08, ease: CINE_EASE }}
            />
          ))}
          {[90, 180, 270].map((x, i) => (
            <motion.line
              key={`v-${x}`}
              x1={x}
              y1="70"
              x2={x}
              y2="574"
              strokeDasharray={i === 1 ? undefined : '2 6'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: 0.15 + i * 0.1, ease: CINE_EASE }}
            />
          ))}
          <motion.circle
            cx="180"
            cy="320"
            r="118"
            stroke={stroke}
            strokeOpacity="0.18"
            strokeWidth="0.9"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.25, ease: CINE_EASE }}
          />
          <motion.circle
            cx="180"
            cy="320"
            r="142"
            stroke={stroke}
            strokeOpacity="0.1"
            strokeDasharray="3 5"
            strokeWidth="0.8"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: 0.35, ease: CINE_EASE }}
          />
        </g>
      )}

      {variant === 'elevation' && (
        <g stroke={stroke} strokeOpacity="0.2" strokeWidth="0.9">
          {/* Architectural arch & dimension lines */}
          <motion.path
            d="M 56 520 V 260 A 124 124 0 0 1 304 260 V 520"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.15, ease: CINE_EASE }}
          />
          <motion.path
            d="M 80 520 V 268 A 100 100 0 0 1 280 268 V 520"
            strokeDasharray="3 5"
            strokeOpacity="0.14"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: 0.28, ease: CINE_EASE }}
          />
          <motion.line
            x1="34"
            y1="520"
            x2="326"
            y2="520"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: CINE_EASE }}
          />
          {/* Dimension leader line */}
          <line x1="56" y1="538" x2="304" y2="538" strokeOpacity="0.25" />
          <line x1="52" y1="542" x2="60" y2="534" strokeOpacity="0.35" />
          <line x1="300" y1="542" x2="308" y2="534" strokeOpacity="0.35" />
        </g>
      )}

      {variant === 'rooms' && (
        <g stroke={subtle} strokeOpacity="0.14" strokeWidth="0.95">
          {/* Stylized minimalist floorplan rooms & door swing arc */}
          <motion.rect
            x="44"
            y="146"
            width="136"
            height="112"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.1, ease: CINE_EASE }}
          />
          <motion.rect
            x="180"
            y="146"
            width="136"
            height="160"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.22, ease: CINE_EASE }}
          />
          <motion.rect
            x="44"
            y="258"
            width="136"
            height="236"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.34, ease: CINE_EASE }}
          />
          <motion.rect
            x="180"
            y="306"
            width="136"
            height="188"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.44, ease: CINE_EASE }}
          />
          {/* Door swing arcs */}
          <motion.path
            d="M 180 220 A 30 30 0 0 1 210 250"
            stroke={stroke}
            strokeOpacity="0.28"
            strokeDasharray="2 3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: 0.6, ease: CINE_EASE }}
          />
          <motion.path
            d="M 120 494 A 32 32 0 0 0 152 462"
            stroke={stroke}
            strokeOpacity="0.28"
            strokeDasharray="2 3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, delay: 0.7, ease: CINE_EASE }}
          />
        </g>
      )}

      {variant === 'modules' && (
        <g stroke={stroke} strokeOpacity="0.18" strokeWidth="0.9">
          <motion.rect
            x="42"
            y="132"
            width="112"
            height="72"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: CINE_EASE }}
          />
          <motion.rect
            x="166"
            y="132"
            width="152"
            height="72"
            strokeDasharray="3 4"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: CINE_EASE }}
          />
          <motion.rect
            x="42"
            y="450"
            width="164"
            height="68"
            strokeDasharray="3 4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: CINE_EASE }}
          />
          <motion.rect
            x="218"
            y="450"
            width="100"
            height="68"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: CINE_EASE }}
          />
        </g>
      )}
      </svg>
    </div>
  );
}

/**
 * Delicate rising coffee-steam wisps & warm morning glow for Story 06.
 */
export function CoffeeSteamOverlay() {
  const wisps = [
    { left: '24%', dur: '4.6s', delay: '0s', x: '10px', h: 74 },
    { left: '48%', dur: '5.3s', delay: '1.2s', x: '-9px', h: 86 },
    { left: '72%', dur: '4.9s', delay: '2.2s', x: '8px', h: 68 },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Warm golden-terracotta editorial glow */}
      <div className="animate-warm-breathe absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(184,99,46,0.28),transparent_70%)]" />
      <div
        className="animate-warm-breathe absolute -top-12 -right-10 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(233,213,184,0.34),transparent_70%)]"
        style={{ animationDelay: '1.8s' }}
      />

      {/* Rising translucent steam ribbons */}
      {wisps.map((w, i) => (
        <svg
          key={i}
          viewBox="0 0 36 90"
          fill="none"
          className="animate-steam absolute bottom-3 w-9"
          style={
            {
              left: w.left,
              height: `${w.h}px`,
              animationDelay: w.delay,
              '--steam-dur': w.dur,
              '--steam-x': w.x,
            } as React.CSSProperties
          }
        >
          <path
            d="M18 86 C 8 68, 28 52, 16 34 C 6 20, 24 10, 18 2"
            stroke="#FAF7F2"
            strokeOpacity="0.65"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={{ filter: 'blur(1.5px)' }}
          />
        </svg>
      ))}
    </div>
  );
}
