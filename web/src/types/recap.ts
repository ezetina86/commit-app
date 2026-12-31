export interface RecapOverview {
  total_check_ins: number;
  active_days: number;
  total_habits_tracked: number;
  total_domain_logs: number;
  daily_intensity: Record<string, number>;
}

export interface RecapRhythm {
  peak_month: string;
  peak_month_count: number;
  power_weekday: string;
  power_weekday_count: number;
  best_season: string;
  monthly_counts: number[];
}

export interface RecapStreakEntry {
  habit_name: string;
  longest_days: number;
  milestone_tier: number;
}

export interface RecapStreaks {
  longest_streak: number;
  longest_streak_habit: string;
  milestones_earned: number;
  top_streaks: RecapStreakEntry[];
}

export interface RecapHabitHighlight {
  id: string;
  name: string;
  measure_unit: string;
  habit_type: 'quantitative' | 'boolean';
  days_logged: number;
  total_volume: number;
  longest_streak: number;
  tags: string[];
  archived: boolean;
}

export interface RecapStepsHighlight {
  total_steps: number;
  estimated_miles: number;
  estimated_km: number;
  best_day_steps: number;
  best_day_date: string;
  target_days_hit: number;
  target: number;
  days_logged: number;
  daily_avg: number;
}

export interface RecapEloPlatform {
  platform: string;
  peak_rating: number;
  latest_rating: number;
  net_gain: number;
  sessions: number;
  target_reached: boolean;
}

export interface RecapEloHighlight {
  platforms: RecapEloPlatform[];
  best_peak_rating: number;
  best_peak_platform: string;
  total_sessions: number;
  target: number;
  target_reached: boolean;
}

export interface RecapBodyWin {
  metric: string;
  label: string;
  highlight: string;
}

export interface RecapVitalityHighlight {
  total_health_logs: number;
  bp_optimal_readings: number;
  bp_normal_or_elevated_readings: number;
  bp_total_readings: number;
  best_bp_label: string;
  body_wins: RecapBodyWin[];
}

export interface RecapArchetype {
  code: string;
  title: string;
  subtitle: string;
  rarity: string;
  traits: string[];
}

export interface RecapAward {
  code: string;
  title: string;
  detail: string;
}

export interface RecapData {
  year: number;
  available_years: number[];
  has_data: boolean;
  overview: RecapOverview;
  rhythm?: RecapRhythm;
  streaks?: RecapStreaks;
  top_habits: RecapHabitHighlight[];
  steps?: RecapStepsHighlight;
  elo?: RecapEloHighlight;
  vitality?: RecapVitalityHighlight;
  archetype: RecapArchetype;
  awards: RecapAward[];
}

export type RecapSlideId =
  | 'ignition'
  | 'overview'
  | 'rhythm'
  | 'streaks'
  | 'top-habit'
  | 'steps'
  | 'elo'
  | 'vitality'
  | 'archetype'
  | 'summary'
  | 'empty';

export interface SlideTheme {
  accent: string;
  accentSoft: string;
  ringPrimary: string;
  ringSecondary: string;
  glow: string;
}
