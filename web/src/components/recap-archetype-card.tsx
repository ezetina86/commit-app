import { useState } from 'react';
import type { RecapArchetype, RecapAward } from '../types/recap';

interface RecapArchetypeCardProps {
  year: number;
  archetype: RecapArchetype;
  awards: RecapAward[];
  accent: string;
}

function ArchetypeEmblem({ code, accent }: { code: string; accent: string }) {
  switch (code) {
    case 'THE_RELENTLESS':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <polygon points="60,8 108,60 60,112 12,60" fill="none" stroke={accent} strokeWidth="3" />
          <polygon points="60,24 92,60 60,96 28,60" fill={`${accent}22`} stroke={accent} strokeWidth="2" />
          <circle cx="60" cy="60" r="10" fill={accent} />
        </svg>
      );
    case 'THE_VELOCITY_ENGINE':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="10 6" />
          <polygon points="34,78 60,28 86,78 60,64" fill={`${accent}33`} stroke={accent} strokeWidth="2.5" />
          <line x1="60" y1="12" x2="60" y2="28" stroke={accent} strokeWidth="3" />
        </svg>
      );
    case 'THE_STRATEGIST':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <rect x="20" y="20" width="80" height="80" fill="none" stroke={accent} strokeWidth="2.5" />
          <rect x="34" y="34" width="52" height="52" fill={`${accent}22`} stroke={accent} strokeWidth="2" transform="rotate(45 60 60)" />
          <circle cx="60" cy="60" r="8" fill={accent} />
        </svg>
      );
    case 'THE_VITALIST':
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill={`${accent}18`} stroke={accent} strokeWidth="2.5" />
          <polyline
            points="22,64 42,64 52,36 64,84 76,52 84,64 98,64"
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
          <polygon points="60,12 104,36 104,84 60,108 16,84 16,36" fill={`${accent}18`} stroke={accent} strokeWidth="2.5" />
          <polygon points="60,30 86,45 86,75 60,90 34,75 34,45" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx="60" cy="60" r="9" fill={accent} />
        </svg>
      );
  }
}

export function RecapArchetypeCard({
  year,
  archetype,
  awards,
  accent,
}: RecapArchetypeCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto" style={{ perspective: '1000px' }}>
      <div
        data-testid="archetype-card"
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        className="relative w-full rounded-sm border bg-surface/95 p-7 transition-transform duration-150 ease-out overflow-hidden"
        style={{
          borderColor: `${accent}88`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 38px ${accent}2a`,
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Holographic pointer-reactive sheen */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${accent}55, transparent 60%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-full flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-text-secondary mb-5">
            <span>COMMIT // {year}</span>
            <span style={{ color: accent }}>{archetype.rarity}</span>
          </div>

          <div className="mb-4">
            <ArchetypeEmblem code={archetype.code} accent={accent} />
          </div>

          <h3 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary">
            {archetype.title}
          </h3>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed max-w-xs">
            {archetype.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {archetype.traits.map((trait) => (
              <span
                key={trait}
                className="rounded-sm border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest"
                style={{ borderColor: `${accent}55`, color: accent, background: `${accent}14` }}
              >
                {trait}
              </span>
            ))}
          </div>

          {awards.length > 0 && (
            <div className="mt-6 w-full border-t border-white/10 pt-4 grid grid-cols-2 gap-2 text-left">
              {awards.map((award) => (
                <div key={award.code} className="rounded-sm bg-background/70 border border-white/5 px-2.5 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-primary">
                    {award.title}
                  </p>
                  <p className="text-[10px] text-text-secondary mt-0.5">{award.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
