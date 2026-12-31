import { describe, it, expect } from 'vitest';
import type { RecapData } from '../types/recap';
import { buildRecapSlides, SLIDE_LABELS, SLIDE_THEMES } from './recap-slides';

const baseEmptyRecap: RecapData = {
  year: 2026,
  available_years: [2026],
  has_data: false,
  overview: {
    total_check_ins: 0,
    active_days: 0,
    total_habits_tracked: 0,
    total_domain_logs: 0,
    daily_intensity: {},
  },
  top_habits: [],
  archetype: {
    code: 'THE_STEADY_SIGNAL',
    title: 'The Fresh Canvas',
    subtitle: 'Ready to begin.',
    rarity: 'GENESIS EDITION',
    traits: ['Ready'],
  },
  awards: [],
};

describe('buildRecapSlides', () => {
  it('returns only empty slide when has_data is false', () => {
    expect(buildRecapSlides(baseEmptyRecap)).toEqual(['empty']);
  });

  it('includes all chapters when all domains have positive data', () => {
    const full: RecapData = {
      ...baseEmptyRecap,
      has_data: true,
      overview: {
        total_check_ins: 120,
        active_days: 80,
        total_habits_tracked: 3,
        total_domain_logs: 150,
        daily_intensity: { '2026-01-01': 2 },
      },
      rhythm: {
        peak_month: 'January',
        peak_month_count: 20,
        power_weekday: 'Monday',
        power_weekday_count: 15,
        best_season: 'Winter',
        monthly_counts: [20, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      },
      streaks: {
        longest_streak: 32,
        longest_streak_habit: 'Read',
        milestones_earned: 2,
        top_streaks: [{ habit_name: 'Read', longest_days: 32, milestone_tier: 30 }],
      },
      top_habits: [
        {
          id: '1',
          name: 'Read',
          measure_unit: 'pages',
          habit_type: 'quantitative',
          days_logged: 60,
          total_volume: 1200,
          longest_streak: 32,
          tags: ['growth'],
          archived: false,
        },
      ],
      steps: {
        total_steps: 200000,
        estimated_miles: 94.7,
        estimated_km: 152.4,
        best_day_steps: 18500,
        best_day_date: '2026-05-01',
        target_days_hit: 5,
        target: 15000,
        days_logged: 14,
        daily_avg: 14285,
      },
      elo: {
        platforms: [
          {
            platform: 'chesscom',
            peak_rating: 890,
            latest_rating: 880,
            net_gain: 130,
            sessions: 12,
            target_reached: true,
          },
        ],
        best_peak_rating: 890,
        best_peak_platform: 'chesscom',
        total_sessions: 12,
        target: 800,
        target_reached: true,
      },
      vitality: {
        total_health_logs: 18,
        bp_optimal_readings: 6,
        bp_normal_or_elevated_readings: 8,
        bp_total_readings: 10,
        best_bp_label: '116/74',
        body_wins: [{ metric: 'weight', label: 'Weight Progress', highlight: '-8.0 lbs' }],
      },
    };

    const slides = buildRecapSlides(full);
    expect(slides).toEqual([
      'ignition',
      'overview',
      'rhythm',
      'streaks',
      'top-habit',
      'steps',
      'elo',
      'vitality',
      'archetype',
      'summary',
    ]);

    for (const s of slides) {
      expect(SLIDE_LABELS[s]).toBeTruthy();
      expect(SLIDE_THEMES[s].accent).toMatch(/^#/);
    }
  });

  it('omits empty optional domains', () => {
    const partial: RecapData = {
      ...baseEmptyRecap,
      has_data: true,
      overview: {
        total_check_ins: 1,
        active_days: 1,
        total_habits_tracked: 0,
        total_domain_logs: 1,
        daily_intensity: { '2026-01-01': 1 },
      },
      elo: {
        platforms: [],
        best_peak_rating: 0,
        best_peak_platform: '',
        total_sessions: 0,
        target: 800,
        target_reached: false,
      },
    };
    expect(buildRecapSlides(partial)).toEqual(['ignition', 'overview', 'archetype', 'summary']);
  });
});
