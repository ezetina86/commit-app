import type { RecapData } from '../types/recap';

const POSTER_WIDTH = 1080;
const POSTER_HEIGHT = 1350;

export function renderRecapPosterToCanvas(data: RecapData, canvas: HTMLCanvasElement): boolean {
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Obsidian background
  ctx.fillStyle = '#0B0E14';
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // Atmospheric radial glow
  const glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 620);
  glow.addColorStop(0, 'rgba(57, 211, 83, 0.22)');
  glow.addColorStop(0.5, 'rgba(34, 211, 238, 0.08)');
  glow.addColorStop(1, 'rgba(11, 14, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // Topographic concentric rings
  ctx.save();
  ctx.strokeStyle = 'rgba(57, 211, 83, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 7; i++) {
    ctx.beginPath();
    ctx.ellipse(540, 420, 110 * i, 74 * i, -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Outer frame + corner brackets
  ctx.strokeStyle = 'rgba(230, 237, 243, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, POSTER_WIDTH - 96, POSTER_HEIGHT - 96);

  ctx.strokeStyle = '#39D353';
  ctx.lineWidth = 4;
  const b = 34;
  const corners: Array<[number, number, number, number]> = [
    [48, 48, 1, 1],
    [POSTER_WIDTH - 48, 48, -1, 1],
    [48, POSTER_HEIGHT - 48, 1, -1],
    [POSTER_WIDTH - 48, POSTER_HEIGHT - 48, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * b);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * b, cy);
    ctx.stroke();
  }

  // Header
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = '#39D353';
  ctx.fillText(`COMMIT // ${data.year} RECAP`, 96, 126);

  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7D8590';
  ctx.fillText('YEAR-IN-REVIEW EDITION', 96, 162);

  // Archetype hero
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#C084FC';
  ctx.fillText(data.archetype.rarity, 96, 260);

  ctx.font = '800 68px "JetBrains Mono", monospace';
  ctx.fillStyle = '#E6EDF3';
  ctx.fillText(data.archetype.title.toUpperCase(), 96, 336);

  ctx.font = '400 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9CA3AF';
  ctx.fillText(data.archetype.subtitle.slice(0, 56), 96, 384);

  // Primary stats row
  const drawStat = (x: number, y: number, label: string, value: string, color: string) => {
    ctx.fillStyle = 'rgba(22, 27, 34, 0.9)';
    ctx.fillRect(x, y, 276, 160);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 276, 160);

    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#7D8590';
    ctx.fillText(label, x + 24, y + 48);

    ctx.font = '800 54px "JetBrains Mono", monospace';
    ctx.fillStyle = color;
    ctx.fillText(value, x + 24, y + 118);
  };

  drawStat(96, 460, 'ACTIVE DAYS', String(data.overview.active_days), '#39D353');
  drawStat(402, 460, 'CHECK-INS', data.overview.total_check_ins.toLocaleString(), '#22D3EE');
  drawStat(
    708,
    460,
    'BEST STREAK',
    data.streaks ? `${data.streaks.longest_streak}d` : '0d',
    '#F59E0B'
  );

  // Crown Habit panel
  const topHabit = data.top_habits[0];
  ctx.fillStyle = 'rgba(22, 27, 34, 0.9)';
  ctx.fillRect(96, 668, POSTER_WIDTH - 192, 168);
  ctx.strokeStyle = 'rgba(57, 211, 83, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(96, 668, POSTER_WIDTH - 192, 168);

  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#39D353';
  ctx.fillText('CROWN HABIT', 128, 718);

  ctx.font = '800 44px "JetBrains Mono", monospace';
  ctx.fillStyle = '#E6EDF3';
  ctx.fillText((topHabit ? topHabit.name : 'SYSTEM READY').toUpperCase().slice(0, 26), 128, 774);

  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9CA3AF';
  const habitDetail = topHabit
    ? `${topHabit.days_logged} days logged  //  ${topHabit.longest_streak}d best streak`
    : 'Awaiting your first signal';
  ctx.fillText(habitDetail, 128, 812);

  // Cross-domain highlight chips
  const chips: string[] = [];
  if (data.steps) chips.push(`${data.steps.total_steps.toLocaleString()} STEPS (${data.steps.estimated_miles} MI)`);
  if (data.elo) chips.push(`${data.elo.best_peak_rating} PEAK ELO`);
  if (data.vitality && data.vitality.bp_optimal_readings > 0) {
    chips.push(`${data.vitality.bp_optimal_readings} OPTIMAL BP`);
  }
  if (data.vitality && data.vitality.body_wins[0]) {
    chips.push(`${data.vitality.body_wins[0].label.toUpperCase()} ${data.vitality.body_wins[0].highlight}`);
  }

  let chipY = 892;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  for (const chip of chips.slice(0, 3)) {
    ctx.fillStyle = 'rgba(57, 211, 83, 0.12)';
    ctx.fillRect(96, chipY, POSTER_WIDTH - 192, 52);
    ctx.strokeStyle = 'rgba(57, 211, 83, 0.35)';
    ctx.strokeRect(96, chipY, POSTER_WIDTH - 192, 52);
    ctx.fillStyle = '#E6EDF3';
    ctx.fillText(`> ${chip}`, 120, chipY + 34);
    chipY += 66;
  }

  // 12-month bar silhouette
  const monthly = data.rhythm?.monthly_counts ?? Array<number>(12).fill(0);
  const maxMonth = Math.max(1, ...monthly);
  const barBaseY = 1230;
  const barMaxH = 100;
  const barW = 54;
  const gap = 20;
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  for (let i = 0; i < 12; i++) {
    const val = monthly[i] ?? 0;
    const h = val > 0 ? Math.max(12, Math.round((val / maxMonth) * barMaxH)) : 6;
    const x = 96 + i * (barW + gap);
    ctx.fillStyle = val === maxMonth && val > 0 ? '#39D353' : val > 0 ? '#26A641' : '#161B22';
    ctx.fillRect(x, barBaseY - h, barW, h);

    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#7D8590';
    ctx.fillText(months[i], x + 20, barBaseY + 26);
  }

  return true;
}

export function downloadRecapPoster(data: RecapData): boolean {
  if (typeof document === 'undefined') return false;
  const canvas = document.createElement('canvas');
  const rendered = renderRecapPosterToCanvas(data, canvas);
  if (!rendered) return false;

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `commit-recap-${data.year}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
