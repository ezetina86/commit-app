import type { RecapData, RecapSlideId, SlideTheme } from '../types/recap';

export const SLIDE_LABELS: Record<RecapSlideId, string> = {
  ignition: '00 // IGNITION',
  overview: '01 // SIGNAL',
  rhythm: '02 // RHYTHM',
  streaks: '03 // MOMENTUM',
  'top-habit': '04 // CROWN HABIT',
  steps: '05 // DISTANCE',
  elo: '06 // RATING CLIMB',
  vitality: '07 // VITALITY',
  archetype: '08 // ARCHETYPE',
  summary: '09 // KEEPSAKE',
  empty: '00 // GENESIS',
};

export const SLIDE_THEMES: Record<RecapSlideId, SlideTheme> = {
  ignition: {
    accent: '#39D353',
    accentSoft: 'rgba(57, 211, 83, 0.16)',
    ringPrimary: '#39D353',
    ringSecondary: '#0E4429',
    glow: 'radial-gradient(circle at 50% 45%, rgba(57, 211, 83, 0.22), rgba(11, 14, 20, 0) 65%)',
  },
  overview: {
    accent: '#22D3EE',
    accentSoft: 'rgba(34, 211, 238, 0.16)',
    ringPrimary: '#22D3EE',
    ringSecondary: '#39D353',
    glow: 'radial-gradient(circle at 30% 25%, rgba(34, 211, 238, 0.22), rgba(57, 211, 83, 0.12) 45%, rgba(11, 14, 20, 0) 70%)',
  },
  rhythm: {
    accent: '#A3E635',
    accentSoft: 'rgba(163, 230, 53, 0.16)',
    ringPrimary: '#A3E635',
    ringSecondary: '#A78BFA',
    glow: 'radial-gradient(circle at 75% 30%, rgba(167, 139, 250, 0.24), rgba(163, 230, 53, 0.14) 45%, rgba(11, 14, 20, 0) 72%)',
  },
  streaks: {
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.18)',
    ringPrimary: '#F59E0B',
    ringSecondary: '#F97316',
    glow: 'radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.26), rgba(249, 115, 22, 0.12) 45%, rgba(11, 14, 20, 0) 70%)',
  },
  'top-habit': {
    accent: '#39D353',
    accentSoft: 'rgba(57, 211, 83, 0.18)',
    ringPrimary: '#39D353',
    ringSecondary: '#22D3EE',
    glow: 'radial-gradient(circle at 50% 50%, rgba(57, 211, 83, 0.26), rgba(34, 211, 238, 0.1) 50%, rgba(11, 14, 20, 0) 75%)',
  },
  steps: {
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.18)',
    ringPrimary: '#38BDF8',
    ringSecondary: '#34D399',
    glow: 'radial-gradient(circle at 20% 70%, rgba(56, 189, 248, 0.25), rgba(52, 211, 153, 0.12) 48%, rgba(11, 14, 20, 0) 72%)',
  },
  elo: {
    accent: '#FACC15',
    accentSoft: 'rgba(250, 204, 21, 0.16)',
    ringPrimary: '#FACC15',
    ringSecondary: '#60A5FA',
    glow: 'radial-gradient(circle at 75% 65%, rgba(250, 204, 21, 0.22), rgba(96, 165, 250, 0.16) 45%, rgba(11, 14, 20, 0) 72%)',
  },
  vitality: {
    accent: '#2DD4BF',
    accentSoft: 'rgba(45, 212, 191, 0.18)',
    ringPrimary: '#2DD4BF',
    ringSecondary: '#FB7185',
    glow: 'radial-gradient(circle at 30% 65%, rgba(45, 212, 191, 0.24), rgba(251, 113, 133, 0.14) 48%, rgba(11, 14, 20, 0) 74%)',
  },
  archetype: {
    accent: '#C084FC',
    accentSoft: 'rgba(192, 132, 252, 0.18)',
    ringPrimary: '#C084FC',
    ringSecondary: '#39D353',
    glow: 'radial-gradient(circle at 50% 45%, rgba(192, 132, 252, 0.25), rgba(34, 211, 238, 0.14) 45%, rgba(57, 211, 83, 0.08) 65%, rgba(11, 14, 20, 0) 80%)',
  },
  summary: {
    accent: '#39D353',
    accentSoft: 'rgba(57, 211, 83, 0.16)',
    ringPrimary: '#39D353',
    ringSecondary: '#22D3EE',
    glow: 'radial-gradient(circle at 50% 35%, rgba(57, 211, 83, 0.22), rgba(34, 211, 238, 0.12) 48%, rgba(11, 14, 20, 0) 74%)',
  },
  empty: {
    accent: '#39D353',
    accentSoft: 'rgba(57, 211, 83, 0.14)',
    ringPrimary: '#39D353',
    ringSecondary: '#22D3EE',
    glow: 'radial-gradient(circle at 50% 50%, rgba(57, 211, 83, 0.16), rgba(11, 14, 20, 0) 70%)',
  },
};

export function buildRecapSlides(data: RecapData): RecapSlideId[] {
  if (!data.has_data) {
    return ['empty'];
  }

  const slides: RecapSlideId[] = ['ignition', 'overview'];

  if (data.rhythm) {
    slides.push('rhythm');
  }
  if (data.streaks && data.streaks.longest_streak > 0) {
    slides.push('streaks');
  }
  if (data.top_habits && data.top_habits.length > 0) {
    slides.push('top-habit');
  }
  if (data.steps) {
    slides.push('steps');
  }
  if (data.elo && data.elo.platforms.length > 0) {
    slides.push('elo');
  }
  if (data.vitality) {
    slides.push('vitality');
  }

  slides.push('archetype', 'summary');
  return slides;
}
