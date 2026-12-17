import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import { MEDIA } from '../data/eventData';

/**
 * Exact 9-ray rising sun emblem from "01. Identidade Visual Site.pdf".
 * Flat vector stroke, zero shadows, crisp at any resolution.
 */
export function SunCrest({
  className,
  strokeWidth = 1.6,
  animate = false,
}: {
  className?: string;
  strokeWidth?: number;
  animate?: boolean;
}) {
  // 9 evenly distributed rays from 18° to 162° around center (60, 48)
  const cx = 60;
  const cy = 48;
  const innerR = 23;
  const outerR = 39;
  const angles = [162, 144, 126, 108, 90, 72, 54, 36, 18];

  const rays = angles.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {
      deg,
      x1: +(cx + Math.cos(rad) * innerR).toFixed(2),
      y1: +(cy - Math.sin(rad) * innerR).toFixed(2),
      x2: +(cx + Math.cos(rad) * outerR).toFixed(2),
      y2: +(cy - Math.sin(rad) * outerR).toFixed(2),
    };
  });

  return (
    <svg
      viewBox="0 0 120 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-16 h-auto', className)}
      aria-hidden="true"
    >
      {/* Left & right split horizon */}
      <motion.line
        x1="14"
        y1="48"
        x2="40"
        y2="48"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.line
        x1="80"
        y1="48"
        x2="106"
        y2="48"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Central rising sun arc */}
      <motion.path
        d="M42.5 48 A17.5 17.5 0 0 1 77.5 48"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* 9 radiating rays */}
      {rays.map((r, i) => (
        <motion.line
          key={r.deg}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={animate ? { pathLength: 0, opacity: 0 } : false}
          animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{
            duration: 0.45,
            delay: 0.22 + Math.abs(4 - i) * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      ))}
    </svg>
  );
}

/**
 * Delicate double river wave from "01. Identidade Visual Site.pdf".
 */
export function RiverWave({
  className,
  strokeWidth = 1.4,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 140 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-24 h-auto', className)}
      aria-hidden="true"
    >
      <path
        d="M8 11 C 28 1, 48 1, 70 8.5 C 92 16, 112 15, 132 5.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M24 19 C 40 10.5, 56 10.5, 74 16.5 C 90 21.5, 104 21, 116 15.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * RN Monogram adhering to Rule 01 of the brand manual:
 * clearspace ("respiro") around the monogram equivalent to its height,
 * no shadows, no gradients, crisp Burgundy / Off-White / Navy contrast.
 */
export function RNMonogram({
  tone = 'burgundy',
  heightPx = 28,
  showSun = true,
  showCaption = true,
  clearspace = true,
  className,
}: {
  tone?: 'burgundy' | 'offwhite' | 'navy';
  heightPx?: number;
  showSun?: boolean;
  showCaption?: boolean;
  clearspace?: boolean;
  className?: string;
}) {
  const colorClass =
    tone === 'offwhite'
      ? 'text-[#FAF7F2]'
      : tone === 'navy'
        ? 'text-[#1E2A3E]'
        : 'text-[#5D1E20]';

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center select-none',
        colorClass,
        className
      )}
      style={clearspace ? { padding: `${heightPx}px` } : undefined}
    >
      {showSun && (
        <SunCrest
          className="mb-1.5"
          strokeWidth={1.65}
        />
      )}
      <span
        className="font-display font-normal uppercase leading-none tracking-[0.06em]"
        style={{ fontSize: `${heightPx}px`, height: `${heightPx}px` }}
      >
        RN
      </span>
      {showCaption && (
        <span className="mt-2 font-sans-ui text-[9.5px] font-medium uppercase tracking-[0.32em] opacity-90 whitespace-nowrap">
          NOVO AIRÃO 2026
        </span>
      )}
    </div>
  );
}

/**
 * Official full lockup extracted directly from "01. Identidade Visual Site.pdf"
 * with automatic crisp typographic fallback.
 */
export function OfficialLogoLockup({
  tone = 'burgundy',
  className,
}: {
  tone?: 'burgundy' | 'offwhite' | 'navy';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src =
    tone === 'offwhite'
      ? MEDIA.logoOffwhite
      : tone === 'navy'
        ? MEDIA.logoNavy
        : MEDIA.logoBurgundy;

  if (failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center text-center',
          tone === 'offwhite'
            ? 'text-[#FAF7F2]'
            : tone === 'navy'
              ? 'text-[#1E2A3E]'
              : 'text-[#5D1E20]',
          className
        )}
      >
        <SunCrest className="w-20 mb-3" />
        <span className="font-display text-4xl leading-none tracking-[0.06em]">RN</span>
        <span className="font-display text-3xl leading-tight tracking-[0.08em] mt-1">
          OFF DUTY
        </span>
        <span className="text-[10px] tracking-[0.3em] uppercase mt-2">
          NOVO AIRÃO 2026
        </span>
        <RiverWave className="w-24 mt-2" />
        <span className="text-[8.5px] tracking-[0.22em] uppercase mt-2.5 opacity-85">
          SUN, RIVER &amp; GOOD COMPANY
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="RN OFF DUTY — Novo Airão 2026 • Sun, river & good company"
      onError={() => setFailed(true)}
      className={cn('block object-contain select-none', className)}
      draggable={false}
    />
  );
}

/**
 * Image component with automatic fallback to the public Google Drive URL
 * if the bundled asset is ever accessed outside the static dist folder.
 */
export function SmartImage({
  src,
  fallback,
  alt,
  className,
  style,
  loading = 'lazy',
  draggable = false,
}: {
  src: string;
  fallback?: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      draggable={draggable}
      style={style}
      className={className}
      onError={() => {
        if (fallback && currentSrc !== fallback) {
          setCurrentSrc(fallback);
        }
      }}
    />
  );
}
