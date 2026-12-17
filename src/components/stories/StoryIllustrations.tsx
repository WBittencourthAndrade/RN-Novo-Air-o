import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { TEAM_BY_ID } from '../../data/eventData';
import { BRAZIL_STATES, BRAZIL_VIEWBOX } from '../../data/brazilMap';
import { SmartImage } from '../BrandMark';
import { CINE_EASE } from './StoryMotion';

/**
 * Minimalist editorial map of Brazil with an animated dotted flight route from
 * Manaus (MAO) to Rio de Janeiro (GIG) and Giovana's portrait flying in the plane.
 * Loops gently after a brief scenic pause in Rio so the slide stays alive in manual mode.
 */
/**
 * Editorial vintage map of Brazil with a GPU-friendly animated Manaus → Rio route.
 * The 27 state paths come from @svg-maps/brazil (CC BY 4.0, via MapSVG); they are
 * rendered as soft areia/terracota fills with subtle state divides. A single SVG
 * quadratic path drives both the progressive dashed reveal (stroke-dashoffset)
 * and the travelling plane+portrait medallion (CPU-computed Bézier transform).
 */
const MAP_VIEW_W = 613;
const MAP_VIEW_H = 639;
const MAP_ORIGIN = { x: 156, y: 155 }; // Manaus / MAO
const MAP_DEST = { x: 470, y: 468 }; // Rio de Janeiro / GIG
const MAP_CONTROL = { x: 345, y: 130 };
const ROUTE_PATH = `M ${MAP_ORIGIN.x} ${MAP_ORIGIN.y} Q ${MAP_CONTROL.x} ${MAP_CONTROL.y} ${MAP_DEST.x} ${MAP_DEST.y}`;
const FLIGHT_MS = 5200;
const HOLD_MS = 3400;
const CYCLE_MS = FLIGHT_MS + HOLD_MS;

function easeInOutCubic(v: number): number {
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
}

export function BrazilFlightMap({ paused }: { paused: boolean }) {
  const [phase, setPhase] = useState(0); // 0..1, eased progress
  const [arrived, setArrived] = useState(false);
  const elapsedRef = useRef(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = (ts: number) => {
      if (paused) {
        lastRef.current = null;
        return;
      }
      if (lastRef.current !== null) {
        elapsedRef.current += ts - lastRef.current;
      }
      lastRef.current = ts;
      const inCycle = elapsedRef.current % CYCLE_MS;
      const raw = Math.min(1, inCycle / FLIGHT_MS);
      setPhase(easeInOutCubic(raw));
      setArrived(raw >= 0.985);
      raf = window.requestAnimationFrame(tick);
    };
    if (!paused) {
      raf = window.requestAnimationFrame(tick);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      lastRef.current = null;
    };
  }, [paused]);

  const t = phase;
  const inv = 1 - t;
  const x =
    inv * inv * MAP_ORIGIN.x +
    2 * inv * t * MAP_CONTROL.x +
    t * t * MAP_DEST.x;
  const y =
    inv * inv * MAP_ORIGIN.y +
    2 * inv * t * MAP_CONTROL.y +
    t * t * MAP_DEST.y;
  const dx = 2 * inv * (MAP_CONTROL.x - MAP_ORIGIN.x) + 2 * t * (MAP_DEST.x - MAP_CONTROL.x);
  const dy = 2 * inv * (MAP_CONTROL.y - MAP_ORIGIN.y) + 2 * t * (MAP_DEST.y - MAP_CONTROL.y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const bobY = Math.sin(t * Math.PI * 2) * 3;
  const gio = TEAM_BY_ID.gio;

  return (
    <div className="relative w-full max-w-[332px] aspect-square mx-auto select-none">
      <svg
        viewBox={BRAZIL_VIEWBOX}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        style={{ width: `${(MAP_VIEW_W / MAP_VIEW_W) * 100}%`, height: `${(MAP_VIEW_H / MAP_VIEW_W) * 100}%` }}
        aria-label="Mapa editorial do Brasil com rota aérea de Manaus para o Rio de Janeiro"
      >
        <defs>
          <linearGradient id="rn-map-paper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF3EA" />
            <stop offset="100%" stopColor="#F5E7D5" />
          </linearGradient>
          <clipPath id="rn-brazil-clip">
            {BRAZIL_STATES.map((state) => (
              <path key={state.id} d={state.path} />
            ))}
          </clipPath>
        </defs>

        {/* Soft vintage paper wash contained strictly within the country silhouette */}
        <g clipPath="url(#rn-brazil-clip)">
          <rect x="0" y="0" width={MAP_VIEW_W} height={MAP_VIEW_H} fill="url(#rn-map-paper)" />
          {/* Delicate lat/long graticule, clipped to Brazil */}
          <g stroke="#A18C5D" strokeOpacity="0.22" strokeWidth="0.7">
            {[80, 160, 240, 320, 400, 480, 560].map((y) => (
              <line key={`lat-${y}`} x1="0" y1={y} x2={MAP_VIEW_W} y2={y} strokeDasharray="2 5" />
            ))}
            {[80, 160, 240, 320, 400, 480, 560].map((x) => (
              <line key={`lng-${x}`} x1={x} y1="0" x2={x} y2={MAP_VIEW_H} strokeDasharray="2 5" />
            ))}
          </g>
        </g>

        {/* Editorial state silhouettes & soft interior divides */}
        <motion.g
          initial={{ opacity: 0, scale: 0.965 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: CINE_EASE }}
          style={{ transformOrigin: '306px 319px' }}
        >
          {BRAZIL_STATES.map((state) => (
            <path
              key={state.id}
              d={state.path}
              fill={state.id === 'am' ? '#E6C5A4' : state.id === 'rj' ? '#C97B54' : '#E9D5B8'}
              fillOpacity={state.id === 'am' || state.id === 'rj' ? 0.96 : 0.78}
              stroke="#9A6540"
              strokeOpacity="0.42"
              strokeWidth="0.85"
              strokeLinejoin="round"
            />
          ))}
        </motion.g>

        {/* Quiet Amazon river cue */}
        <path
          d="M 105 158 C 135 152, 158 147, 186 140 C 214 133, 238 126, 268 122"
          stroke="#7FA9B8"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Full planned dotted route (subtle) */}
        <path
          d={ROUTE_PATH}
          stroke="#5D1E20"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeDasharray="3 7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Progressive dashed route reveal — GPU/compositor friendly stroke-dashoffset */}
        <path
          d={ROUTE_PATH}
          stroke="#5D1E20"
          strokeWidth="2.4"
          strokeDasharray="4 7"
          strokeDashoffset={(1 - t) * 1200}
          strokeLinecap="round"
          fill="none"
          className="will-change-[stroke-dashoffset]"
        />

        {/* Endpoints with looping soft pulse rings */}
        <g>
          <circle cx={MAP_ORIGIN.x} cy={MAP_ORIGIN.y} r="12" fill="#5D1E20" fillOpacity="0.12" className="animate-radar-ping" />
          <circle cx={MAP_ORIGIN.x} cy={MAP_ORIGIN.y} r="7" fill="#FAF7F2" stroke="#5D1E20" strokeWidth="2" />
          <circle cx={MAP_ORIGIN.x} cy={MAP_ORIGIN.y} r="3" fill="#5D1E20" />
          <text x={MAP_ORIGIN.x - 12} y={MAP_ORIGIN.y - 12} textAnchor="end" fill="#1E2A3E" fontSize="11" fontWeight="600" letterSpacing="1.4">
            MANAUS
          </text>
          <text x={MAP_ORIGIN.x - 12} y={MAP_ORIGIN.y - 1} textAnchor="end" fill="#5D1E20" fontSize="8.5" letterSpacing="1.2">
            MAO
          </text>
          <text x={MAP_ORIGIN.x - 12} y={MAP_ORIGIN.y + 10} textAnchor="end" fill="#B8632E" fontSize="7.5" letterSpacing="0.8">
            3°06'S, 60°01'W
          </text>
        </g>

        <g data-testid="map-gig-pin">
          <circle
            cx={MAP_DEST.x}
            cy={MAP_DEST.y}
            r={arrived ? 20 : 13}
            fill="#B8632E"
            fillOpacity={arrived ? 0.22 : 0.12}
            className="animate-radar-ping"
            style={{ transition: 'r 600ms cubic-bezier(0.16,1,0.3,1)' }}
          />
          <circle cx={MAP_DEST.x} cy={MAP_DEST.y} r="7.5" fill="#FAF7F2" stroke="#B8632E" strokeWidth="2" />
          <circle cx={MAP_DEST.x} cy={MAP_DEST.y} r="3.2" fill="#B8632E" />
          <text x={MAP_DEST.x + 12} y={MAP_DEST.y - 2} textAnchor="start" fill="#1E2A3E" fontSize="11" fontWeight="600" letterSpacing="1.3">
            RIO DE JANEIRO
          </text>
          <text x={MAP_DEST.x + 12} y={MAP_DEST.y + 9} textAnchor="start" fill="#B8632E" fontSize="8.5" letterSpacing="1.2">
            GIG
          </text>
          <text x={MAP_DEST.x + 12} y={MAP_DEST.y + 20} textAnchor="start" fill="#A18C5D" fontSize="7.5" letterSpacing="0.8">
            22°54'S, 43°12'W
          </text>
        </g>

        {/* Delicate vintage compass rose, lower-left */}
        <g transform="translate(64, 528)" stroke="#A18C5D" strokeWidth="1" opacity="0.8">
          <circle r="24" strokeDasharray="1.5 3" />
          <circle r="16" strokeOpacity="0.7" />
          <path d="M 0 -34 L 4 -7 L 0 -10 L -4 -7 Z" fill="#5D1E20" stroke="none" />
          <path d="M 0 34 L 4 7 L 0 10 L -4 7 Z" fill="#E9D5B8" stroke="#A18C5D" strokeWidth="0.6" />
          <path d="M -34 0 L -7 -4 L -10 0 L -7 4 Z M 34 0 L 7 -4 L 10 0 L 7 4 Z" fill="#E9D5B8" stroke="#A18C5D" strokeWidth="0.6" />
          <line x1="0" y1="-27" x2="0" y2="27" strokeOpacity="0.55" />
          <line x1="-27" y1="0" x2="27" y2="0" strokeOpacity="0.55" />
          <text x="0" y="-40" textAnchor="middle" fill="#5D1E20" stroke="none" fontSize="10" fontWeight="600" letterSpacing="1">
            N
          </text>
        </g>

        <text x="306" y="612" textAnchor="middle" fill="#A18C5D" fontSize="8" letterSpacing="3">
          BRASIL • 2026
        </text>
      </svg>

      {/* Travelling Giovanni portrait + plane, positioned via the exact same quadratic Bézier */}
      <div
        data-testid="map-flight-marker"
        className="pointer-events-none absolute left-0 top-0 will-change-transform"
        style={{
          width: `${(MAP_VIEW_W / MAP_VIEW_W) * 100}%`,
          height: `${(MAP_VIEW_W / MAP_VIEW_W) * 100}%`,
          transform: `translate3d(${(x - 32) / MAP_VIEW_W * 100}%, ${(y - 32) / MAP_VIEW_W * 100}%, 0)`,
        }}
      >
        <div
          className="relative flex items-center justify-center"
          style={{
            width: `${64 / MAP_VIEW_W * 100}%`,
            height: `${64 / MAP_VIEW_W * 100}%`,
            transform: `translateY(${bobY.toFixed(1)}px)`,
          }}
        >
          {/* Burgundy & off-white cabin-window portrait with soft shadow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 overflow-hidden rounded-full border-[3px] border-[#5D1E20] bg-[#FAF7F2] shadow-[0_6px_16px_rgba(30,42,62,0.3)]"
            style={{ width: '78%', height: '78%' }}
          >
            <SmartImage
              src={gio.headSrc}
              fallback={gio.fallback}
              alt="Giovana voando de Manaus para o Rio de Janeiro"
              loading="eager"
              className="h-full w-full object-cover object-center kb-d"
            />
          </div>
          {/* Airplane rotates automatically along the route tangent */}
          <span
            className="absolute bottom-0 right-0 flex items-center justify-center rounded-full border-2 border-[#FAF7F2] bg-[#1E2A3E] text-[#FAF7F2] shadow-md"
            style={{ width: '42%', height: '42%' }}
          >
            <span
              className="flex h-full w-full items-center justify-center"
              style={{ transform: `rotate(${angleDeg + 45}deg)` }}
            >
              <Plane className="h-3.5 w-3.5 fill-current" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Minimalist editorial radar & crosshair reticle in Burgundy (#5D1E20)
 * on Azul-Marinho (#1E2A3E) for Story 25 ("Vocês têm uma missão").
 */
export function MissionRadar() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.95, delay: 0.15, ease: CINE_EASE }}
      className="relative mx-auto w-[248px] sm:w-[268px] aspect-square flex items-center justify-center select-none"
      aria-label="Radar minimalista localizando o envelope no armário de amostras"
    >
      {/* Rotating Burgundy radar sweep cone */}
      <div
        aria-hidden="true"
        className="animate-radar-spin absolute inset-2 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, rgba(93, 30, 32, 0.0) 0deg, rgba(93, 30, 32, 0.0) 265deg, rgba(93, 30, 32, 0.42) 342deg, rgba(145, 52, 56, 0.62) 358deg, rgba(93, 30, 32, 0.0) 360deg)',
        }}
      />

      {/* Expanding target pulse ring */}
      <div
        aria-hidden="true"
        className="animate-radar-ping absolute inset-10 rounded-full border border-[#8E3236]/75"
      />
      <div
        aria-hidden="true"
        className="animate-radar-ping absolute inset-10 rounded-full border border-[#5D1E20]"
        style={{ animationDelay: '1.6s' }}
      />

      {/* Crisp concentric rings & crosshair lines */}
      <svg viewBox="0 0 260 260" fill="none" className="relative z-10 h-full w-full">
        {/* Outer & inner rings in Burgundy (#5D1E20) with refined readability edge */}
        <circle cx="130" cy="130" r="122" stroke="#5D1E20" strokeWidth="1.8" />
        <circle cx="130" cy="130" r="122" stroke="#A6464A" strokeOpacity="0.4" strokeWidth="0.7" />
        <circle cx="130" cy="130" r="90" stroke="#5D1E20" strokeWidth="1.4" strokeDasharray="4 5" />
        <circle cx="130" cy="130" r="90" stroke="#A6464A" strokeOpacity="0.28" strokeWidth="0.6" strokeDasharray="4 5" />
        <circle cx="130" cy="130" r="56" stroke="#5D1E20" strokeWidth="1.5" />
        <circle cx="130" cy="130" r="56" stroke="#E9D5B8" strokeOpacity="0.22" strokeWidth="0.6" />

        {/* Crosshair axes */}
        <line x1="2" y1="130" x2="258" y2="130" stroke="#5D1E20" strokeWidth="1.4" />
        <line x1="130" y1="2" x2="130" y2="258" stroke="#5D1E20" strokeWidth="1.4" />
        <line x1="2" y1="130" x2="258" y2="130" stroke="#A6464A" strokeOpacity="0.35" strokeWidth="0.6" />
        <line x1="130" y1="2" x2="130" y2="258" stroke="#A6464A" strokeOpacity="0.35" strokeWidth="0.6" />

        {/* Cardinal degree ticks */}
        {Array.from({ length: 24 }).map((_, i) => {
          const deg = i * 15;
          const rad = (deg * Math.PI) / 180;
          const major = i % 6 === 0;
          const r1 = major ? 112 : 117;
          const r2 = 122;
          return (
            <line
              key={deg}
              x1={+(130 + Math.cos(rad) * r1).toFixed(1)}
              y1={+(130 + Math.sin(rad) * r1).toFixed(1)}
              x2={+(130 + Math.cos(rad) * r2).toFixed(1)}
              y2={+(130 + Math.sin(rad) * r2).toFixed(1)}
              stroke={major ? '#E9D5B8' : '#8E3236'}
              strokeOpacity={major ? '0.6' : '0.55'}
              strokeWidth={major ? '1.2' : '0.8'}
            />
          );
        })}

        {/* Target lock corner brackets around center envelope */}
        <motion.g
          stroke="#E9D5B8"
          strokeOpacity="0.78"
          strokeWidth="1.3"
          initial={{ scale: 1.25, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.45, ease: CINE_EASE }}
          style={{ transformOrigin: '130px 130px' }}
        >
          <path d="M 88 108 V 98 H 98" />
          <path d="M 172 108 V 98 H 162" />
          <path d="M 88 152 V 162 H 98" />
          <path d="M 172 152 V 162 H 162" />
        </motion.g>

        {/* Minimalist target envelope icon */}
        <g transform="translate(100, 110)">
          <rect
            x="0"
            y="0"
            width="60"
            height="40"
            rx="1.5"
            fill="#141D2B"
            fillOpacity="0.88"
            stroke="#FAF7F2"
            strokeWidth="1.2"
          />
          <path d="M 1 1 L 30 23 L 59 1" stroke="#E9D5B8" strokeWidth="1.1" />
          <circle cx="30" cy="22" r="5" fill="#5D1E20" stroke="#E9D5B8" strokeWidth="0.9" />
        </g>

        {/* Secondary subtle radar blip */}
        <circle cx="182" cy="78" r="3" fill="#E9D5B8" fillOpacity="0.85" />
        <circle cx="182" cy="78" r="7" stroke="#8E3236" strokeWidth="1" strokeOpacity="0.75" />
      </svg>

      {/* Subtle coordinate readout */}
      <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 text-center text-[7.5px] uppercase tracking-[0.22em] text-[#E9D5B8]/78 whitespace-nowrap">
        Alvo localizado • Armário de amostras
      </span>
    </motion.div>
  );
}

/**
 * Tactile sealed editorial envelope for Story 26 (Finale).
 */
export function SealedEnvelope({
  caption = 'Sala de reunião • Confidencial',
}: {
  caption?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.22, ease: CINE_EASE }}
      className="relative mx-auto w-[240px] sm:w-[260px]"
    >
      <div
        className="relative animate-gentle-float"
        style={
          {
            '--float-dur': '4.8s',
            '--float-x': '0px',
            '--float-y': '-6px',
          } as React.CSSProperties
        }
      >
        {/* Outer delicate halo frame */}
        <div
          aria-hidden="true"
          className="absolute -inset-3 border border-[#E9D5B8]/28 rounded-[2px]"
        />
        <div
          aria-hidden="true"
          className="absolute -inset-5 border border-[#5D1E20]/55 rounded-[2px]"
        />

        <svg
          viewBox="0 0 280 184"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto block"
          aria-label="Envelope lacrado com selo de cera RN"
        >
          <rect
            x="2"
            y="2"
            width="276"
            height="180"
            rx="3"
            fill="#FAF7F2"
            stroke="#E9D5B8"
            strokeWidth="1.5"
          />
          <path d="M 3 3 L 140 100 L 3 181 Z" fill="#F2E7D5" stroke="#DFC9A8" strokeWidth="1" />
          <path d="M 277 3 L 140 100 L 277 181 Z" fill="#EFE2CD" stroke="#DFC9A8" strokeWidth="1" />
          <path
            d="M 3 181 L 122 92 Q 140 80 158 92 L 277 181 Z"
            fill="#F7F0E3"
            stroke="#DFC9A8"
            strokeWidth="1"
          />
          <path
            d="M 3 3 L 128 104 Q 140 113 152 104 L 277 3 Z"
            fill="#FAF7F2"
            stroke="#D6BC96"
            strokeWidth="1.2"
          />
          <path
            d="M 20 8 L 133 98 Q 140 103 147 98 L 260 8"
            stroke="#5D1E20"
            strokeOpacity="0.22"
            strokeWidth="0.8"
            fill="none"
          />
          <circle cx="140" cy="103" r="24" fill="#491618" />
          <circle cx="140" cy="102" r="22.5" fill="#5D1E20" stroke="#7A2B2E" strokeWidth="1" />
          <circle
            cx="140"
            cy="102"
            r="17"
            fill="none"
            stroke="#E9D5B8"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
          <text
            x="140"
            y="107.5"
            textAnchor="middle"
            fill="#FAF7F2"
            fontFamily="Bodoni Moda, Georgia, serif"
            fontSize="15"
            letterSpacing="1.4"
          >
            RN
          </text>
        </svg>

        <p className="mt-3 text-center text-[8px] uppercase tracking-[0.22em] text-[#E9D5B8]/80 whitespace-nowrap">
          {caption}
        </p>
      </div>
    </motion.div>
  );
}
