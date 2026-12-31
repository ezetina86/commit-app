import { describe, it, expect, vi, afterEach } from 'vitest';
import type { RecapData } from '../types/recap';
import { downloadRecapPoster, renderRecapPosterToCanvas } from './recap-export';

const sampleRecap: RecapData = {
  year: 2026,
  available_years: [2026],
  has_data: true,
  overview: {
    total_check_ins: 140,
    active_days: 92,
    total_habits_tracked: 4,
    total_domain_logs: 180,
    daily_intensity: { '2026-01-10': 3 },
  },
  rhythm: {
    peak_month: 'May',
    peak_month_count: 34,
    power_weekday: 'Wednesday',
    power_weekday_count: 28,
    best_season: 'Spring',
    monthly_counts: [10, 14, 22, 18, 34, 20, 15, 12, 10, 9, 8, 8],
  },
  streaks: {
    longest_streak: 41,
    longest_streak_habit: 'Read',
    milestones_earned: 3,
    top_streaks: [{ habit_name: 'Read', longest_days: 41, milestone_tier: 30 }],
  },
  top_habits: [
    {
      id: 'h1',
      name: 'Read',
      measure_unit: 'pages',
      habit_type: 'quantitative',
      days_logged: 80,
      total_volume: 1600,
      longest_streak: 41,
      tags: ['growth'],
      archived: false,
    },
  ],
  steps: {
    total_steps: 310000,
    estimated_miles: 146.8,
    estimated_km: 236.2,
    best_day_steps: 19200,
    best_day_date: '2026-05-12',
    target_days_hit: 8,
    target: 15000,
    days_logged: 21,
    daily_avg: 14761,
  },
  elo: {
    platforms: [
      {
        platform: 'chesscom',
        peak_rating: 910,
        latest_rating: 900,
        net_gain: 120,
        sessions: 14,
        target_reached: true,
      },
    ],
    best_peak_rating: 910,
    best_peak_platform: 'chesscom',
    total_sessions: 14,
    target: 800,
    target_reached: true,
  },
  vitality: {
    total_health_logs: 20,
    bp_optimal_readings: 9,
    bp_normal_or_elevated_readings: 11,
    bp_total_readings: 12,
    best_bp_label: '115/74',
    body_wins: [{ metric: 'weight', label: 'Weight Progress', highlight: '-10.2 lbs' }],
  },
  archetype: {
    code: 'THE_RELENTLESS',
    title: 'The Relentless',
    subtitle: 'Momentum became your default operating state.',
    rarity: 'LEGENDARY // TOP 1%',
    traits: ['Unbreakable', 'Focused'],
  },
  awards: [{ code: 'STREAK_FORGER', title: 'Streak Forger', detail: '41-day run' }],
};

function makeMockCtx() {
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    font: '',
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    ellipse: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  };
}

describe('recap-export', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns false when canvas 2d context is unavailable', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    expect(renderRecapPosterToCanvas(sampleRecap, canvas)).toBe(false);
    expect(downloadRecapPoster(sampleRecap)).toBe(false);
  });

  it('renders poster details and triggers PNG download', () => {
    const ctx = makeMockCtx();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,abc');

    const ok = downloadRecapPoster(sampleRecap);
    expect(ok).toBe(true);
    expect(ctx.fillText).toHaveBeenCalledWith('COMMIT // 2026 RECAP', 96, 126);
    expect(ctx.fillText).toHaveBeenCalledWith('THE RELENTLESS', 96, 336);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
