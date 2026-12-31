import { useEffect, useRef, useState } from 'react';
import type { RecapHabitHighlight } from '../types/recap';

interface RecapScratchCardProps {
  habit: RecapHabitHighlight;
  revealed: boolean;
  accent: string;
  onScratch?: () => void;
  onRevealed: () => void;
}

const CANVAS_W = 460;
const CANVAS_H = 190;

export function RecapScratchCard({
  habit,
  revealed,
  accent,
  onScratch,
  onRevealed,
}: RecapScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const [scratchPct, setScratchPct] = useState(0);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
    grad.addColorStop(0, '#1B2330');
    grad.addColorStop(0.5, '#2A3648');
    grad.addColorStop(1, '#161B22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Metallic diagonal hatch pattern
    ctx.strokeStyle = 'rgba(57, 211, 83, 0.22)';
    ctx.lineWidth = 2;
    for (let x = -CANVAS_H; x < CANVAS_W + CANVAS_H; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + CANVAS_H, CANVAS_H);
      ctx.stroke();
    }

    ctx.fillStyle = '#E6EDF3';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH TO UNVEIL #1 HABIT', CANVAS_W / 2, CANVAS_H / 2 - 4);
    ctx.fillStyle = '#7D8590';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText('DRAG ACROSS FOIL OR USE REVEAL BUTTON', CANVAS_W / 2, CANVAS_H / 2 + 22);
  }, [revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();
    onScratch?.();

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    const pct = sampled > 0 ? Math.round((cleared / sampled) * 100) : 0;
    setScratchPct(pct);
    if (pct >= 40) {
      onRevealed();
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-md mx-auto">
      <div
        className="relative w-full h-[190px] rounded-sm border overflow-hidden select-none bg-surface/90 flex flex-col items-center justify-center px-6 text-center"
        style={{
          borderColor: revealed ? accent : 'rgba(255,255,255,0.16)',
          boxShadow: revealed ? `0 0 32px ${accent}33` : undefined,
        }}
      >
        <p className="text-[11px] uppercase tracking-[0.28em] mb-2" style={{ color: accent }}>
          #1 CROWN HABIT
        </p>
        <h3 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight text-text-primary break-words">
          {habit.name}
        </h3>
        <p className="text-xs text-text-secondary uppercase tracking-widest mt-3 tabular-nums">
          {habit.days_logged} days logged
          {habit.habit_type === 'quantitative' && habit.measure_unit
            ? ` // ${habit.total_volume.toLocaleString()} ${habit.measure_unit}`
            : ''}
        </p>

        {!revealed && (
          <canvas
            ref={canvasRef}
            data-testid="scratch-canvas"
            aria-label="Scratch foil to reveal your number one habit"
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            onPointerDown={(e) => {
              scratchingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!scratchingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              scratchingRef.current = false;
            }}
            onPointerLeave={() => {
              scratchingRef.current = false;
            }}
          />
        )}
      </div>

      {!revealed && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRevealed}
            className="cursor-pointer rounded-sm border px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-white/10"
            style={{ borderColor: accent, color: accent }}
          >
            [REVEAL NOW]
          </button>
          {scratchPct > 0 && (
            <span className="text-[11px] text-text-secondary tabular-nums">
              {scratchPct}% cleared
            </span>
          )}
        </div>
      )}
    </div>
  );
}
