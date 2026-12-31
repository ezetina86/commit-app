import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach, type Mock } from 'vitest';
import { RecapModal } from './recap-modal';
import type { RecapData } from '../types/recap';

const fullRecap: RecapData = {
  year: 2026,
  available_years: [2026, 2025],
  has_data: true,
  overview: {
    total_check_ins: 140,
    active_days: 92,
    total_habits_tracked: 2,
    total_domain_logs: 180,
    daily_intensity: { '2026-01-10': 3, '2026-05-12': 5 },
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
    top_streaks: [
      { habit_name: 'Read', longest_days: 41, milestone_tier: 30 },
      { habit_name: 'Run', longest_days: 14, milestone_tier: 7 },
    ],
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
    {
      id: 'h2',
      name: 'Meditate',
      measure_unit: '',
      habit_type: 'boolean',
      days_logged: 25,
      total_volume: 25,
      longest_streak: 10,
      tags: ['mind'],
      archived: true,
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

const emptyRecap: RecapData = {
  ...fullRecap,
  year: 2025,
  has_data: false,
  overview: {
    total_check_ins: 0,
    active_days: 0,
    total_habits_tracked: 0,
    total_domain_logs: 0,
    daily_intensity: {},
  },
  rhythm: undefined,
  streaks: undefined,
  top_habits: [],
  steps: undefined,
  elo: undefined,
  vitality: undefined,
  archetype: {
    code: 'THE_STEADY_SIGNAL',
    title: 'The Fresh Canvas',
    subtitle: 'Every enduring system begins with a single deliberate signal.',
    rarity: 'GENESIS EDITION',
    traits: ['Ready'],
  },
  awards: [],
};

describe('RecapModal', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('year=2025')) {
          return Promise.resolve({ ok: true, json: async () => emptyRecap });
        }
        return Promise.resolve({ ok: true, json: async () => fullRecap });
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows error state and retries successfully', async () => {
    (fetch as Mock)
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({ ok: true, json: async () => fullRecap });

    render(<RecapModal initialYear={2026} onClose={vi.fn()} />);

    expect(await screen.findByText(/network down/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText(/start recap/i)).toBeInTheDocument();
  });

  it('traverses all chapters, reveals top habit, tilts archetype, exports PNG, and replays', async () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: 'center',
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
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => mockCtx as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,xyz');
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const onClose = vi.fn();
    render(<RecapModal initialYear={2026} onClose={onClose} />);

    // Ignition
    expect(await screen.findByText(/start recap/i)).toBeInTheDocument();

    // Toggle SFX and Pause via buttons & keyboard
    fireEvent.click(screen.getByRole('button', { name: /sfx: off/i }));
    expect(screen.getByRole('button', { name: /sfx: on/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.getByRole('button', { name: /^play$/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'm' });
    expect(screen.getByRole('button', { name: /sfx: off/i })).toBeInTheDocument();

    // Overview
    fireEvent.click(screen.getByRole('button', { name: /start recap/i }));
    expect(await screen.findByText(/you kept showing up/i)).toBeInTheDocument();

    // Rhythm (via ArrowRight)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(await screen.findByText(/your annual rhythm/i)).toBeInTheDocument();
    expect(screen.getByText('May')).toBeInTheDocument();

    // Streaks (via touch swipe left)
    const dialog = screen.getByRole('dialog');
    fireEvent.touchStart(dialog, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 120 }] });
    expect(await screen.findByText(/unbreakable momentum/i)).toBeInTheDocument();

    // Top Habit + scratch reveal button
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    expect(await screen.findByText(/your #1 signal of 2026/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reveal now/i }));
    expect(await screen.findByText(/top leaderboard/i)).toBeInTheDocument();
    expect(screen.getByText(/archived/i)).toBeInTheDocument();

    // Steps
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    expect(await screen.findByText(/miles & momentum/i)).toBeInTheDocument();

    // ELO
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    expect(await screen.findByText(/grandmaster climb/i)).toBeInTheDocument();
    expect(screen.getByText(/\+120 climb/i)).toBeInTheDocument();

    // Vitality
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    expect(await screen.findByText(/strength & vitality wins/i)).toBeInTheDocument();
    expect(screen.getByText('115/74')).toBeInTheDocument();

    // Archetype (3D pointer tilt)
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    const card = await screen.findByTestId('archetype-card');
    fireEvent.pointerMove(card, { clientX: 80, clientY: 40 });
    fireEvent.pointerLeave(card);
    expect(screen.getByText('The Relentless')).toBeInTheDocument();

    // Summary + Save PNG + Replay
    fireEvent.click(screen.getByRole('button', { name: /next >/i }));
    expect(await screen.findByText(/your 2026 keepsake/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /\[save png\]/i }));
    expect(await screen.findByText(/saved png/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /\[replay\]/i }));
    expect(await screen.findByText(/start recap/i)).toBeInTheDocument();

    // Go back with ArrowLeft and swipe right, then close with Escape
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(await screen.findByText(/start recap/i)).toBeInTheDocument();

    // Switch year to empty 2025
    fireEvent.change(screen.getByLabelText(/select recap year/i), { target: { value: '2025' } });
    expect(await screen.findByText(/no signals logged yet/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
