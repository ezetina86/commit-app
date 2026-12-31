import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { RecapData } from '../types/recap';
import { buildRecapSlides, SLIDE_LABELS, SLIDE_THEMES } from '../utils/recap-slides';
import { createRecapAudio, type RecapAudioSynth } from '../utils/recap-audio';
import { downloadRecapPoster } from '../utils/recap-export';
import { RecapBackdrop } from './recap-backdrop';
import { RecapSlideContent } from './recap-slides';

interface RecapModalProps {
  initialYear?: number;
  onClose: () => void;
}

interface ModalState {
  selectedYear: number;
  data: RecapData | null;
  loading: boolean;
  error: string;
  slideIndex: number;
  paused: boolean;
  sfxEnabled: boolean;
  topHabitRevealed: boolean;
  posterSaved: boolean;
  retryTick: number;
}

type ModalAction =
  | { type: 'fetch_success'; data: RecapData }
  | { type: 'fetch_error'; message: string }
  | { type: 'select_year'; year: number }
  | { type: 'retry' }
  | { type: 'go_to_slide'; index: number; total: number }
  | { type: 'next'; total: number }
  | { type: 'prev' }
  | { type: 'replay' }
  | { type: 'toggle_pause' }
  | { type: 'toggle_sfx' }
  | { type: 'reveal_top_habit' }
  | { type: 'mark_poster_saved' };

function modalReducer(state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case 'fetch_success':
      return {
        ...state,
        data: action.data,
        loading: false,
        error: '',
        slideIndex: 0,
        topHabitRevealed: false,
        posterSaved: false,
      };
    case 'fetch_error':
      return { ...state, loading: false, error: action.message };
    case 'select_year':
      return {
        ...state,
        selectedYear: action.year,
        loading: true,
        error: '',
        slideIndex: 0,
        topHabitRevealed: false,
        posterSaved: false,
      };
    case 'retry':
      return { ...state, loading: true, error: '', retryTick: state.retryTick + 1 };
    case 'go_to_slide':
      return {
        ...state,
        slideIndex: Math.max(0, Math.min(action.total - 1, action.index)),
      };
    case 'next':
      if (state.slideIndex >= action.total - 1) return state;
      return { ...state, slideIndex: state.slideIndex + 1 };
    case 'prev':
      if (state.slideIndex <= 0) return state;
      return { ...state, slideIndex: state.slideIndex - 1 };
    case 'replay':
      return { ...state, slideIndex: 0, topHabitRevealed: false, posterSaved: false };
    case 'toggle_pause':
      return { ...state, paused: !state.paused };
    case 'toggle_sfx':
      return { ...state, sfxEnabled: !state.sfxEnabled };
    case 'reveal_top_habit':
      return { ...state, topHabitRevealed: true };
    case 'mark_poster_saved':
      return { ...state, posterSaved: true };
  }
}

export function RecapModal({ initialYear = 2026, onClose }: RecapModalProps) {
  const [state, dispatch] = useReducer(modalReducer, {
    selectedYear: initialYear,
    data: null,
    loading: true,
    error: '',
    slideIndex: 0,
    paused: false,
    sfxEnabled: false,
    topHabitRevealed: false,
    posterSaved: false,
    retryTick: 0,
  });

  const audioRef = useRef<RecapAudioSynth | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const synth = createRecapAudio();
    audioRef.current = synth;
    return () => {
      synth.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/recap?year=${state.selectedYear}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load recap (${res.status})`);
        return res.json() as Promise<RecapData>;
      })
      .then((payload) => {
        if (!active) return;
        dispatch({ type: 'fetch_success', data: payload });
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message = err instanceof Error ? err.message : 'Unable to load recap';
        dispatch({ type: 'fetch_error', message });
      });
    return () => {
      active = false;
    };
  }, [state.selectedYear, state.retryTick]);

  const slides = useMemo(() => (state.data ? buildRecapSlides(state.data) : []), [state.data]);
  const currentSlide = slides[state.slideIndex] ?? 'ignition';
  const theme = SLIDE_THEMES[currentSlide];

  const handleNext = useCallback(() => {
    if (slides.length === 0 || state.slideIndex >= slides.length - 1) return;
    if (state.sfxEnabled) audioRef.current?.playAdvance();
    dispatch({ type: 'next', total: slides.length });
  }, [slides.length, state.slideIndex, state.sfxEnabled]);

  const handlePrev = useCallback(() => {
    if (state.slideIndex <= 0) return;
    if (state.sfxEnabled) audioRef.current?.playAdvance();
    dispatch({ type: 'prev' });
  }, [state.slideIndex, state.sfxEnabled]);

  const handleToggleSfx = useCallback(() => {
    const enabling = !state.sfxEnabled;
    dispatch({ type: 'toggle_sfx' });
    if (enabling) {
      audioRef.current?.playBoot();
    }
  }, [state.sfxEnabled]);

  const handleRevealTopHabit = useCallback(() => {
    if (state.sfxEnabled) audioRef.current?.playReveal();
    dispatch({ type: 'reveal_top_habit' });
  }, [state.sfxEnabled]);

  const handleScratch = useCallback(() => {
    if (state.sfxEnabled) audioRef.current?.playScratch();
  }, [state.sfxEnabled]);

  const handleSavePoster = useCallback(() => {
    if (!state.data) return;
    const ok = downloadRecapPoster(state.data);
    if (ok) {
      if (state.sfxEnabled) audioRef.current?.playDownload();
      dispatch({ type: 'mark_poster_saved' });
    }
  }, [state.data, state.sfxEnabled]);

  const handleReplay = useCallback(() => {
    if (state.sfxEnabled) audioRef.current?.playBoot();
    dispatch({ type: 'replay' });
  }, [state.sfxEnabled]);

  // Auto-advance from Ignition slide after 1.4s unless paused or reduced motion
  useEffect(() => {
    if (state.loading || state.error || state.paused || currentSlide !== 'ignition' || slides.length < 2) {
      return;
    }
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      dispatch({ type: 'next', total: slides.length });
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [state.loading, state.error, state.paused, currentSlide, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        handleNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        handlePrev();
        return;
      }
      if (e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'SELECT' || tag === 'INPUT') return;
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        handleToggleSfx();
        return;
      }
      if (e.key.toLowerCase() === 'p') {
        dispatch({ type: 'toggle_pause' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, handleNext, handlePrev, handleToggleSfx]);

  const availableYears = state.data?.available_years ?? [state.selectedYear];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Commit Year Recap"
      className="fixed inset-0 z-50 flex flex-col bg-background text-text-primary overflow-hidden"
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const startX = touchStartXRef.current;
        const endX = e.changedTouches[0]?.clientX ?? null;
        touchStartXRef.current = null;
        if (startX === null || endX === null) return;
        const delta = endX - startX;
        if (delta < -50) handleNext();
        if (delta > 50) handlePrev();
      }}
    >
      <RecapBackdrop theme={theme} />

      {/* Top Controls Bar */}
      <div className="relative z-20 flex flex-col gap-3 px-4 sm:px-8 pt-4 pb-2">
        {slides.length > 0 && (
          <div className="flex gap-1.5 w-full" aria-label="Recap progress">
            {slides.map((s, idx) => (
              <button
                key={s}
                type="button"
                aria-label={`Go to slide ${idx + 1}: ${SLIDE_LABELS[s]}`}
                onClick={() => dispatch({ type: 'go_to_slide', index: idx, total: slides.length })}
                className="cursor-pointer h-1.5 flex-1 rounded-full overflow-hidden bg-white/15 transition-colors hover:bg-white/25"
              >
                <span
                  className="block h-full transition-all duration-300"
                  style={{
                    width: idx <= state.slideIndex ? '100%' : '0%',
                    backgroundColor: idx <= state.slideIndex ? theme.accent : 'transparent',
                  }}
                />
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-bold uppercase tracking-widest" style={{ color: theme.accent }}>
              {SLIDE_LABELS[currentSlide]}
            </span>
            <select
              aria-label="Select recap year"
              value={state.selectedYear}
              onChange={(e) => dispatch({ type: 'select_year', year: Number(e.target.value) })}
              className="cursor-pointer rounded-sm border border-white/15 bg-surface px-2 py-1 text-xs text-text-primary outline-none focus-visible:ring-1 focus-visible:ring-accent-4"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSfx}
              aria-pressed={state.sfxEnabled}
              className="cursor-pointer rounded-sm border border-white/15 bg-surface/80 px-2.5 py-1 uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors"
            >
              SFX: {state.sfxEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'toggle_pause' })}
              aria-pressed={state.paused}
              className="cursor-pointer rounded-sm border border-white/15 bg-surface/80 px-2.5 py-1 uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors"
            >
              {state.paused ? 'PLAY' : 'PAUSE'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close recap"
              className="cursor-pointer rounded-sm border border-white/15 bg-surface/80 px-3 py-1 uppercase tracking-wider text-text-primary hover:border-white/40 transition-colors"
            >
              [X]
            </button>
          </div>
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 flex-1 overflow-y-auto flex items-center justify-center px-4 sm:px-8 py-6">
        {state.loading && (
          <div className="text-center space-y-2 motion-safe:animate-pulse">
            <p className="text-xs uppercase tracking-[0.3em] text-accent-4">
              $ compiling --year={state.selectedYear}
            </p>
            <p className="text-sm text-text-secondary">Building your visual story...</p>
          </div>
        )}

        {!state.loading && state.error && (
          <div className="text-center space-y-4 max-w-sm rounded-sm border border-red-500/40 bg-surface/90 p-6">
            <p className="text-xs uppercase tracking-widest text-red-400">Recap Error</p>
            <p className="text-sm text-text-secondary">{state.error}</p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'retry' })}
              className="cursor-pointer rounded-sm bg-accent-4 px-4 py-2 text-xs font-bold uppercase tracking-widest text-background hover:bg-white transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {!state.loading && !state.error && state.data && (
          <RecapSlideContent
            slideId={currentSlide}
            data={state.data}
            theme={theme}
            topHabitRevealed={state.topHabitRevealed}
            onTopHabitScratch={handleScratch}
            onTopHabitRevealed={handleRevealTopHabit}
            onSavePoster={handleSavePoster}
            posterSaved={state.posterSaved}
            onReplay={handleReplay}
            onNext={handleNext}
          />
        )}
      </div>

      {/* Bottom Navigation */}
      {!state.loading && !state.error && slides.length > 1 && (
        <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pb-5 pt-2 text-xs">
          <button
            type="button"
            onClick={handlePrev}
            disabled={state.slideIndex === 0}
            className="cursor-pointer rounded-sm border border-white/15 bg-surface/80 px-4 py-2 uppercase tracking-widest text-text-primary transition-colors hover:border-white/40 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            &lt; Prev
          </button>
          <span className="text-text-secondary tabular-nums uppercase tracking-widest">
            {state.slideIndex + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            disabled={state.slideIndex >= slides.length - 1}
            className="cursor-pointer rounded-sm px-4 py-2 font-bold uppercase tracking-widest text-background transition-colors hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ backgroundColor: theme.accent }}
          >
            Next &gt;
          </button>
        </div>
      )}
    </div>
  );
}
