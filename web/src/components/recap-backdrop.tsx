import type { SlideTheme } from '../types/recap';

interface RecapBackdropProps {
  theme: SlideTheme;
}

const RINGS = [120, 190, 265, 345, 430, 520, 615];

export function RecapBackdrop({ theme }: RecapBackdropProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Chapter-reactive neon radial atmosphere */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: theme.glow }}
      />

      {/* Spotify Wrapped inspired animated topographic contour rings */}
      <svg
        className="recap-ring-drift absolute left-1/2 top-1/2 h-[140vmax] w-[140vmax] -translate-x-1/2 -translate-y-1/2 opacity-30"
        viewBox="-700 -700 1400 1400"
        fill="none"
      >
        {RINGS.map((radius, idx) => (
          <ellipse
            key={radius}
            cx={idx % 2 === 0 ? -12 : 12}
            cy={idx % 2 === 0 ? 8 : -8}
            rx={radius}
            ry={Math.round(radius * 0.68)}
            transform={`rotate(${-14 + idx * 5})`}
            stroke={idx % 2 === 0 ? theme.ringPrimary : theme.ringSecondary}
            strokeWidth={idx === 2 ? 2 : 1.15}
            strokeDasharray={idx % 3 === 0 ? '8 10' : undefined}
            opacity={Math.max(0.18, 0.72 - idx * 0.08)}
          />
        ))}
      </svg>

      {/* Subtle procedural film grain */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.045] mix-blend-screen">
        <filter id="recap-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#recap-grain)" />
      </svg>

      {/* Subtle CRT scanline texture */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.22)_50%)] bg-[length:100%_4px] opacity-25" />
    </div>
  );
}
