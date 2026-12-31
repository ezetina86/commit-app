import { useEffect, useState } from 'react';
import type { RecapData, RecapSlideId, SlideTheme } from '../types/recap';
import { RecapScratchCard } from './recap-scratch-card';
import { RecapArchetypeCard } from './recap-archetype-card';

interface RecapSlideContentProps {
  slideId: RecapSlideId;
  data: RecapData;
  theme: SlideTheme;
  topHabitRevealed: boolean;
  onTopHabitScratch: () => void;
  onTopHabitRevealed: () => void;
  onSavePoster: () => void;
  posterSaved: boolean;
  onReplay: () => void;
  onNext: () => void;
}

const MONTH_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

function useCountUp(target: number, durationMs = 750): number {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [value, setValue] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced || target <= 0) return;

    const start = performance.now();
    let rafId = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, prefersReduced]);

  return prefersReduced || target <= 0 ? target : value;
}

function YearConstellation({
  year,
  intensity,
  accent,
}: {
  year: number;
  intensity: Record<string, number>;
  accent: string;
}) {
  const cells: Array<{ date: string; count: number; col: number; row: number }> = [];
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31));
  let col = 0;

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const row = d.getUTCDay();
    if (row === 0 && d.getTime() !== start.getTime()) {
      col++;
    }
    const iso = d.toISOString().slice(0, 10);
    cells.push({ date: iso, count: intensity[iso] ?? 0, col, row });
  }

  const maxCount = Math.max(1, ...cells.map((c) => c.count));
  const totalCols = col + 1;
  const size = 9;
  const gap = 3;

  return (
    <div className="w-full overflow-x-auto pb-1">
      <svg
        viewBox={`0 0 ${totalCols * (size + gap)} ${7 * (size + gap)}`}
        className="w-full max-w-2xl mx-auto block"
        role="img"
        aria-label={`${year} activity constellation`}
      >
        {cells.map((cell) => {
          const opacity =
            cell.count === 0 ? 0.14 : Math.min(1, 0.32 + (cell.count / maxCount) * 0.68);
          return (
            <rect
              key={cell.date}
              x={cell.col * (size + gap)}
              y={cell.row * (size + gap)}
              width={size}
              height={size}
              rx={1.5}
              fill={cell.count === 0 ? '#2D3748' : accent}
              opacity={opacity}
            >
              <title>{`${cell.date}: ${cell.count} log${cell.count === 1 ? '' : 's'}`}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

function IgnitionSlide({ year, accent, onNext }: { year: number; accent: string; onNext: () => void }) {
  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-6">
      <p className="text-xs uppercase tracking-[0.35em] text-text-secondary">
        COMMIT SYSTEM // YEAR-IN-REVIEW
      </p>
      <div className="w-full max-w-lg rounded-sm border border-white/10 bg-background/85 p-6 text-left text-xs sm:text-sm space-y-2 shadow-2xl">
        <p className="text-text-secondary">
          <span style={{ color: accent }}>$</span> ./commit-recap --year={year} --mode=highlights
        </p>
        <p className="text-text-secondary">
          <span style={{ color: accent }}>&gt;</span> indexing completed check-ins... <span className="text-text-primary">OK</span>
        </p>
        <p className="text-text-secondary">
          <span style={{ color: accent }}>&gt;</span> isolating peak streaks and wins... <span className="text-text-primary">OK</span>
        </p>
        <p className="text-text-secondary">
          <span style={{ color: accent }}>&gt;</span> rendering visual mixtape... <span style={{ color: accent }}>READY</span>
        </p>
      </div>
      <h2
        className="text-5xl sm:text-7xl font-bold tracking-tight uppercase tabular-nums"
        style={{ color: accent }}
      >
        {year}
      </h2>
      <p className="text-sm sm:text-base text-text-secondary max-w-md">
        Your year in signals, streaks, and measurable wins.
      </p>
      <button
        type="button"
        onClick={onNext}
        className="cursor-pointer rounded-sm px-6 py-2 text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-white"
        style={{ backgroundColor: accent }}
      >
        Start Recap
      </button>
    </div>
  );
}

function OverviewSlide({ data, accent }: { data: RecapData; accent: string }) {
  const animatedCheckIns = useCountUp(data.overview.total_domain_logs);
  const animatedDays = useCountUp(data.overview.active_days);

  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-8 w-full max-w-3xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        YOU KEPT SHOWING UP
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl">
        <div className="rounded-sm border border-white/10 bg-surface/80 p-6">
          <p className="text-[11px] uppercase tracking-widest text-text-secondary">Total Logged Wins</p>
          <p className="mt-2 text-5xl sm:text-6xl font-bold tabular-nums" style={{ color: accent }}>
            {animatedCheckIns.toLocaleString()}
          </p>
        </div>
        <div className="rounded-sm border border-white/10 bg-surface/80 p-6">
          <p className="text-[11px] uppercase tracking-widest text-text-secondary">Active Days</p>
          <p className="mt-2 text-5xl sm:text-6xl font-bold tabular-nums text-text-primary">
            {animatedDays}
          </p>
        </div>
      </div>

      <YearConstellation
        year={data.year}
        intensity={data.overview.daily_intensity}
        accent={accent}
      />

      <p className="text-xs text-text-secondary uppercase tracking-widest">
        {data.overview.total_habits_tracked} habits tracked across {data.year}
      </p>
    </div>
  );
}

function RhythmSlide({ data, accent }: { data: RecapData; accent: string }) {
  const rhythm = data.rhythm;
  if (!rhythm) return null;
  const maxMonth = Math.max(1, ...rhythm.monthly_counts);

  return (
    <div className="recap-card-enter flex flex-col items-center gap-7 w-full max-w-2xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        YOUR ANNUAL RHYTHM
      </p>

      {/* Perforated ticket-stub card */}
      <div className="relative w-full rounded-sm border bg-surface/90 p-6 sm:p-8 shadow-2xl" style={{ borderColor: `${accent}66` }}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-white/20 pb-4 mb-6 text-[11px] uppercase tracking-widest text-text-secondary">
          <span>ADMIT ONE // {data.year}</span>
          <span style={{ color: accent }}>SEASON: {rhythm.best_season.toUpperCase()}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-text-secondary">Peak Month</p>
            <p className="text-3xl sm:text-4xl font-bold uppercase text-text-primary mt-1">
              {rhythm.peak_month}
            </p>
            <p className="text-xs mt-1 tabular-nums" style={{ color: accent }}>
              {rhythm.peak_month_count} signals logged
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-text-secondary">Power Weekday</p>
            <p className="text-3xl sm:text-4xl font-bold uppercase text-text-primary mt-1">
              {rhythm.power_weekday}
            </p>
            <p className="text-xs mt-1 tabular-nums" style={{ color: accent }}>
              {rhythm.power_weekday_count} logs on your strongest day
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-12 gap-2 items-end h-28">
          {rhythm.monthly_counts.map((count, i) => {
            const pct = count > 0 ? Math.max(12, Math.round((count / maxMonth) * 100)) : 6;
            const isPeak = count === maxMonth && count > 0;
            return (
              <div key={MONTH_SHORT[i] + i} className="flex flex-col items-center gap-2 h-full justify-end">
                <div
                  className="w-full rounded-t-[2px] transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: isPeak ? accent : count > 0 ? `${accent}66` : 'rgba(255,255,255,0.08)',
                  }}
                  title={`${count} logs`}
                />
                <span className="text-[10px] text-text-secondary">{MONTH_SHORT[i]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StreaksSlide({ data, accent }: { data: RecapData; accent: string }) {
  const streaks = data.streaks;
  const animatedBest = useCountUp(streaks?.longest_streak ?? 0);
  if (!streaks) return null;

  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-7 w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        UNBREAKABLE MOMENTUM
      </p>

      <div>
        <p className="text-7xl sm:text-8xl font-bold tabular-nums leading-none" style={{ color: accent }}>
          {animatedBest}
        </p>
        <p className="mt-3 text-sm uppercase tracking-[0.25em] text-text-primary">
          Consecutive Days
        </p>
        <p className="mt-1 text-xs text-text-secondary uppercase tracking-widest">
          Peak run on {streaks.longest_streak_habit}
        </p>
      </div>

      <div className="w-full space-y-2.5">
        {streaks.top_streaks.map((entry, idx) => (
          <div
            key={entry.habit_name}
            className="flex items-center justify-between rounded-sm border border-white/10 bg-surface/85 px-4 py-3 text-left"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold tabular-nums" style={{ color: accent }}>
                0{idx + 1}
              </span>
              <span className="text-sm font-bold uppercase text-text-primary">
                {entry.habit_name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {entry.milestone_tier > 0 && (
                <span
                  className="rounded-sm border px-1.5 py-0.5 text-[10px] font-bold"
                  style={{ borderColor: `${accent}66`, color: accent, background: `${accent}1a` }}
                >
                  {entry.milestone_tier}D
                </span>
              )}
              <span className="text-sm font-bold tabular-nums text-text-primary">
                {entry.longest_days}d
              </span>
            </div>
          </div>
        ))}
      </div>

      {streaks.milestones_earned > 0 && (
        <p className="text-xs uppercase tracking-widest text-text-secondary">
          {streaks.milestones_earned} streak milestone{streaks.milestones_earned === 1 ? '' : 's'} unlocked in {data.year}
        </p>
      )}
    </div>
  );
}

function TopHabitSlide({
  data,
  accent,
  revealed,
  onScratch,
  onRevealed,
}: {
  data: RecapData;
  accent: string;
  revealed: boolean;
  onScratch: () => void;
  onRevealed: () => void;
}) {
  const crown = data.top_habits[0];
  if (!crown) return null;

  return (
    <div className="recap-card-enter flex flex-col items-center gap-6 w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        YOUR #1 SIGNAL OF {data.year}
      </p>

      <RecapScratchCard
        habit={crown}
        revealed={revealed}
        accent={accent}
        onScratch={onScratch}
        onRevealed={onRevealed}
      />

      {revealed && data.top_habits.length > 1 && (
        <div className="recap-card-enter w-full space-y-2 mt-1">
          <p className="text-[11px] uppercase tracking-widest text-text-secondary text-center mb-2">
            Top Leaderboard
          </p>
          {data.top_habits.map((h, i) => (
            <div
              key={h.id}
              className="flex items-center justify-between rounded-sm border border-white/10 bg-surface/80 px-4 py-2 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-bold tabular-nums" style={{ color: i === 0 ? accent : '#7D8590' }}>
                  0{i + 1}
                </span>
                <span className="font-bold uppercase text-text-primary truncate">{h.name}</span>
                {h.archived && (
                  <span className="text-[10px] uppercase text-text-secondary border border-white/10 px-1.5 py-0.5 rounded-sm">
                    Archived
                  </span>
                )}
              </div>
              <span className="tabular-nums text-text-secondary shrink-0">{h.days_logged}d</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StepsSlide({ data, accent }: { data: RecapData; accent: string }) {
  const steps = data.steps;
  const animatedSteps = useCountUp(steps?.total_steps ?? 0);
  if (!steps) return null;

  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-7 w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        MILES &amp; MOMENTUM
      </p>

      <div>
        <p className="text-5xl sm:text-7xl font-bold tabular-nums" style={{ color: accent }}>
          {animatedSteps.toLocaleString()}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-text-secondary">
          Total Steps Logged
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        <div className="rounded-sm border border-white/10 bg-surface/85 p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-secondary">Est. Distance</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-text-primary">
            {steps.estimated_miles.toLocaleString()} mi
          </p>
          <p className="text-[11px] text-text-secondary tabular-nums">{steps.estimated_km.toLocaleString()} km</p>
        </div>
        <div className="rounded-sm border border-white/10 bg-surface/85 p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-secondary">Best Single Day</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-text-primary">
            {steps.best_day_steps.toLocaleString()}
          </p>
          <p className="text-[11px] text-text-secondary tabular-nums">{steps.best_day_date}</p>
        </div>
        <div className="rounded-sm border border-white/10 bg-surface/85 p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-secondary">Daily Average</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-text-primary">
            {steps.daily_avg.toLocaleString()}
          </p>
        </div>
        <div className="rounded-sm border border-white/10 bg-surface/85 p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-secondary">Target Days Hit</p>
          <p className="mt-1 text-2xl font-bold tabular-nums" style={{ color: accent }}>
            {steps.target_days_hit}
          </p>
          <p className="text-[11px] text-text-secondary tabular-nums">goal {steps.target.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}

function EloSlide({ data, accent }: { data: RecapData; accent: string }) {
  const elo = data.elo;
  const animatedPeak = useCountUp(elo?.best_peak_rating ?? 0);
  if (!elo) return null;

  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-7 w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        GRANDMASTER CLIMB
      </p>

      <div>
        <p className="text-6xl sm:text-7xl font-bold tabular-nums" style={{ color: accent }}>
          {animatedPeak}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-text-secondary">
          Peak Rating ({elo.best_peak_platform})
        </p>
        {elo.target_reached && (
          <span
            className="inline-block mt-3 rounded-sm border px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
            style={{ borderColor: accent, color: accent, background: `${accent}1a` }}
          >
            Target {elo.target} Cleared
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {elo.platforms.map((platform) => (
          <div
            key={platform.platform}
            className="rounded-sm border border-white/10 bg-surface/85 p-5 text-left"
          >
            <p className="text-[11px] uppercase tracking-widest text-text-secondary">
              {platform.platform}
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-text-primary">
              {platform.peak_rating}
            </p>
            <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
              <span>{platform.sessions} sessions</span>
              {platform.net_gain > 0 && (
                <span className="font-bold tabular-nums" style={{ color: accent }}>
                  +{platform.net_gain} climb
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VitalitySlide({ data, accent }: { data: RecapData; accent: string }) {
  const vitality = data.vitality;
  if (!vitality) return null;

  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-7 w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        STRENGTH &amp; VITALITY WINS
      </p>

      <div>
        <p className="text-5xl sm:text-6xl font-bold tabular-nums" style={{ color: accent }}>
          {vitality.total_health_logs}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-text-secondary">
          Health Check-ins Invested
        </p>
      </div>

      {vitality.bp_optimal_readings > 0 && (
        <div
          className="w-full rounded-sm border bg-surface/85 p-4 flex items-center justify-between text-left"
          style={{ borderColor: `${accent}66` }}
        >
          <div>
            <p className="text-[11px] uppercase tracking-widest text-text-secondary">Optimal Blood Pressure</p>
            <p className="text-lg font-bold text-text-primary mt-0.5 tabular-nums">
              {vitality.bp_optimal_readings} optimal reading{vitality.bp_optimal_readings === 1 ? '' : 's'}
            </p>
          </div>
          {vitality.best_bp_label && (
            <span className="text-xl font-bold tabular-nums" style={{ color: accent }}>
              {vitality.best_bp_label}
            </span>
          )}
        </div>
      )}

      {vitality.body_wins.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          {vitality.body_wins.map((win) => (
            <div
              key={win.metric}
              className="rounded-sm border border-white/10 bg-surface/85 p-4 text-left"
            >
              <p className="text-[10px] uppercase tracking-widest text-text-secondary">{win.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums" style={{ color: accent }}>
                {win.highlight}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummarySlide({
  data,
  accent,
  onSavePoster,
  posterSaved,
  onReplay,
}: {
  data: RecapData;
  accent: string;
  onSavePoster: () => void;
  posterSaved: boolean;
  onReplay: () => void;
}) {
  const crown = data.top_habits[0];

  return (
    <div className="recap-card-enter flex flex-col items-center gap-6 w-full max-w-lg">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        YOUR {data.year} KEEPSAKE
      </p>

      <div
        className="w-full rounded-sm border bg-surface/95 p-6 shadow-2xl space-y-5"
        style={{ borderColor: `${accent}88` }}
      >
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-text-secondary">
              COMMIT // {data.year} RECAP
            </p>
            <h3 className="text-2xl font-bold uppercase text-text-primary mt-1">
              {data.archetype.title}
            </h3>
          </div>
          <span
            className="rounded-sm border px-2 py-1 text-[10px] font-bold uppercase tracking-wider shrink-0"
            style={{ borderColor: `${accent}66`, color: accent }}
          >
            {data.year}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-sm bg-background/80 border border-white/5 p-3">
            <p className="text-[10px] uppercase text-text-secondary">Active</p>
            <p className="text-xl font-bold tabular-nums mt-1" style={{ color: accent }}>
              {data.overview.active_days}d
            </p>
          </div>
          <div className="rounded-sm bg-background/80 border border-white/5 p-3">
            <p className="text-[10px] uppercase text-text-secondary">Logs</p>
            <p className="text-xl font-bold tabular-nums text-text-primary mt-1">
              {data.overview.total_domain_logs}
            </p>
          </div>
          <div className="rounded-sm bg-background/80 border border-white/5 p-3">
            <p className="text-[10px] uppercase text-text-secondary">Streak</p>
            <p className="text-xl font-bold tabular-nums text-text-primary mt-1">
              {data.streaks ? `${data.streaks.longest_streak}d` : '0d'}
            </p>
          </div>
        </div>

        {crown && (
          <div className="rounded-sm bg-background/80 border border-white/5 p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-text-secondary">Crown Habit</p>
              <p className="text-sm font-bold uppercase text-text-primary mt-0.5">{crown.name}</p>
            </div>
            <span className="text-xs font-bold tabular-nums" style={{ color: accent }}>
              {crown.days_logged} days
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onSavePoster}
          className="cursor-pointer rounded-sm px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-white"
          style={{ backgroundColor: accent }}
        >
          {posterSaved ? 'SAVED PNG' : '[SAVE PNG]'}
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="cursor-pointer rounded-sm border border-white/20 px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-text-primary transition-colors hover:border-white/50"
        >
          [REPLAY]
        </button>
      </div>
    </div>
  );
}

function EmptySlide({ year, accent }: { year: number; accent: string }) {
  return (
    <div className="recap-card-enter flex flex-col items-center text-center gap-5 max-w-md">
      <p className="text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
        {year} // FRESH CANVAS
      </p>
      <h2 className="text-3xl sm:text-4xl font-bold uppercase text-text-primary">
        No Signals Logged Yet
      </h2>
      <p className="text-sm text-text-secondary leading-relaxed">
        As soon as you log habits, steps, ELO, or health check-ins in {year}, Commit will craft your interactive recap automatically.
      </p>
    </div>
  );
}

export function RecapSlideContent({
  slideId,
  data,
  theme,
  topHabitRevealed,
  onTopHabitScratch,
  onTopHabitRevealed,
  onSavePoster,
  posterSaved,
  onReplay,
  onNext,
}: RecapSlideContentProps) {
  switch (slideId) {
    case 'ignition':
      return <IgnitionSlide year={data.year} accent={theme.accent} onNext={onNext} />;
    case 'overview':
      return <OverviewSlide data={data} accent={theme.accent} />;
    case 'rhythm':
      return <RhythmSlide data={data} accent={theme.accent} />;
    case 'streaks':
      return <StreaksSlide data={data} accent={theme.accent} />;
    case 'top-habit':
      return (
        <TopHabitSlide
          data={data}
          accent={theme.accent}
          revealed={topHabitRevealed}
          onScratch={onTopHabitScratch}
          onRevealed={onTopHabitRevealed}
        />
      );
    case 'steps':
      return <StepsSlide data={data} accent={theme.accent} />;
    case 'elo':
      return <EloSlide data={data} accent={theme.accent} />;
    case 'vitality':
      return <VitalitySlide data={data} accent={theme.accent} />;
    case 'archetype':
      return (
        <RecapArchetypeCard
          year={data.year}
          archetype={data.archetype}
          awards={data.awards}
          accent={theme.accent}
        />
      );
    case 'summary':
      return (
        <SummarySlide
          data={data}
          accent={theme.accent}
          onSavePoster={onSavePoster}
          posterSaved={posterSaved}
          onReplay={onReplay}
        />
      );
    case 'empty':
      return <EmptySlide year={data.year} accent={theme.accent} />;
  }
}
