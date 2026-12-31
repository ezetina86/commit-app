import { useState, useEffect, useMemo, useCallback } from 'react';
import { HabitGrid, type CompletionData } from './components/habit-grid';
import { BackgroundParticles } from './components/background-particles';
import { InsightsPanel, type Insight } from './components/insights-panel';
import { RecapModal } from './components/recap-modal';
import { QuoteBanner } from './components/quote-banner';
import { Toast } from './components/toast';
import { BloodPressureSection, type BloodPressureReading } from './components/blood-pressure-section';
import { EloSection, type EloReading } from './components/elo-section';
import { StepsSection, type StepsReading } from './components/steps-section';
import { BodyCompositionSection } from './components/body-composition-section';
import type { WeightReading, CircumferenceReading, UserProfile, BodyFatReading } from './types/body-composition';

interface Habit {
  id: string;
  name: string;
  measure_unit: string;
  habit_type: 'quantitative' | 'boolean';
  tags: string[];
  day_start_offset: number;
  current_streak: number;
  archived: boolean;
  completions: CompletionData[];
}

function App({ onLogout }: { onLogout?: () => void } = {}) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [bpReadings, setBpReadings] = useState<BloodPressureReading[]>([]);
  const [eloReadings, setEloReadings] = useState<EloReading[]>([]);
  const [eloTarget, setEloTarget] = useState(800);
  const [stepsReadings, setStepsReadings] = useState<StepsReading[]>([]);
  const [stepsTarget, setStepsTarget] = useState(15000);
  const [weightReadings, setWeightReadings] = useState<WeightReading[]>([]);
  const [circumferenceReadings, setCircumferenceReadings] = useState<CircumferenceReading[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [bodyFatReadings, setBodyFatReadings] = useState<BodyFatReading[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitUnit, setNewHabitUnit] = useState('');
  const [newHabitTagsStr, setNewHabitTagsStr] = useState('');
  const [newHabitType, setNewHabitType] = useState<'quantitative' | 'boolean'>('quantitative');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editTagsStr, setEditTagsStr] = useState('');
  const [showInsights, setShowInsights] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [addError, setAddError] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  // State for check-in forms
  const [activeCheckIn, setActiveCheckIn] = useState<string | null>(null);
  const [checkInDate, setCheckInDate] = useState(new Intl.DateTimeFormat('en-CA').format(new Date()));
  const [checkInValue, setCheckInValue] = useState<number | ''>(1);

  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  // Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; habitId: string | null; habitName: string }>({
    isOpen: false,
    habitId: null,
    habitName: '',
  });

  const fetchHabitsAndInsights = useCallback(async (includeArchived = showArchived) => {
    try {
      const [habitsRes, insightsRes] = await Promise.all([
        fetch(`/api/habits${includeArchived ? '?archived=true' : ''}`),
        fetch('/api/insights')
      ]);

      const habitsData = await habitsRes.json();
      const insightsData = await insightsRes.json();

      setHabits(habitsData || []);
      setInsights(insightsData || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  const fetchBPReadings = useCallback(async () => {
    try {
      const res = await fetch('/api/bp');
      const data = await res.json();
      setBpReadings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch BP readings:', err);
    }
  }, []);

  const fetchEloData = useCallback(async () => {
    try {
      const [readingsRes, targetRes] = await Promise.all([
        fetch('/api/elo'),
        fetch('/api/elo/target'),
      ]);
      const readingsData = await readingsRes.json();
      const targetData = await targetRes.json();
      setEloReadings(Array.isArray(readingsData) ? readingsData : []);
      if (typeof targetData?.target === 'number') setEloTarget(targetData.target);
    } catch (err) {
      console.error('Failed to fetch ELO data:', err);
    }
  }, []);

  const fetchStepsData = useCallback(async () => {
    try {
      const [readingsRes, targetRes] = await Promise.all([
        fetch('/api/steps'),
        fetch('/api/steps/target'),
      ]);
      const readingsData = await readingsRes.json();
      const targetData = await targetRes.json();
      setStepsReadings(Array.isArray(readingsData) ? readingsData : []);
      if (typeof targetData?.target === 'number') setStepsTarget(targetData.target);
    } catch (err) {
      console.error('Failed to fetch steps data:', err);
    }
  }, []);

  const fetchWeightReadings = useCallback(async () => {
    const res = await fetch('/api/weight');
    const data = await res.json();
    setWeightReadings(Array.isArray(data) ? data : []);
  }, []);

  const fetchCircumferenceReadings = useCallback(async () => {
    const res = await fetch('/api/circumference');
    const data = await res.json();
    setCircumferenceReadings(Array.isArray(data) ? data : []);
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/profile');
      if (res.status === 404) { setUserProfile(null); return; }
      const data = await res.json();
      setUserProfile(data);
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
    }
  }, []);

  const fetchBodyFatReadings = useCallback(async () => {
    try {
      const res = await fetch('/api/body-fat');
      const data = await res.json();
      setBodyFatReadings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch body fat readings:', err);
    }
  }, []);

  useEffect(() => {
    fetchHabitsAndInsights(showArchived);
    fetchBPReadings();
    fetchEloData();
    fetchStepsData();
    fetchWeightReadings();
    fetchCircumferenceReadings();
    fetchUserProfile();
    fetchBodyFatReadings();
  }, [showArchived, fetchHabitsAndInsights, fetchBPReadings, fetchEloData, fetchStepsData, fetchWeightReadings, fetchCircumferenceReadings, fetchUserProfile, fetchBodyFatReadings]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    habits.forEach(h => {
      (h.tags || []).forEach(t => tags.add(t));
    });
    return Array.from(tags).sort();
  }, [habits]);

  const filteredHabits = useMemo(() => {
    if (!activeTagFilter) return habits;
    return habits.filter(h => (h.tags || []).includes(activeTagFilter));
  }, [habits, activeTagFilter]);

  const handleAddBP = async (systolic: number, diastolic: number, notes: string) => {
    await fetch('/api/bp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systolic, diastolic, notes }),
    });
    fetchBPReadings();
    setToast({ message: 'Reading saved', visible: true });
  };

  const handleDeleteBP = (id: string) => {
    fetch(`/api/bp/${id}`, { method: 'DELETE' }).then(() => fetchBPReadings()).catch((err) => {
      console.error('Failed to delete BP reading:', err);
    });
  };

  const handleAddElo = async (platform: 'duolingo' | 'chesscom', rating: number) => {
    await fetch('/api/elo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, rating }),
    });
    fetchEloData();
    setToast({ message: 'ELO rating saved', visible: true });
  };

  const handleDeleteElo = (id: string) => {
    fetch(`/api/elo/${id}`, { method: 'DELETE' }).then(() => fetchEloData()).catch((err) => {
      console.error('Failed to delete ELO reading:', err);
    });
  };

  const handleEloTargetChange = async (newTarget: number) => {
    await fetch('/api/elo/target', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: newTarget }),
    });
    setEloTarget(newTarget);
    setToast({ message: `ELO target updated to ${newTarget}`, visible: true });
  };

  const handleAddSteps = async (steps: number, notes: string, date: string) => {
    await fetch('/api/steps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps, notes, recorded_at: `${date}T12:00:00Z` }),
    });
    fetchStepsData();
    setToast({ message: 'Steps saved', visible: true });
  };

  const handleDeleteSteps = (id: string) => {
    fetch(`/api/steps/${id}`, { method: 'DELETE' }).then(() => fetchStepsData()).catch((err) => {
      console.error('Failed to delete steps reading:', err);
    });
  };

  const handleAddWeight = async (weight: number, notes: string, recordedAt: string) => {
    const res = await fetch('/api/weight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weight, notes, recorded_at: `${recordedAt}T12:00:00Z` }),
    });
    if (!res.ok) { console.error('Failed to log weight:', res.status); return; }
    await fetchWeightReadings();
    setToast({ message: 'Weight logged', visible: true });
  };

  const handleDeleteWeight = async (id: string) => {
    const res = await fetch(`/api/weight/${id}`, { method: 'DELETE' });
    if (!res.ok) { console.error('Failed to delete weight reading:', res.status); return; }
    await fetchWeightReadings();
    setToast({ message: 'Weight entry deleted', visible: true });
  };

  const handleAddCircumference = async (abdomen: number, biceps: number, quads: number, neck: number, hip: number, chest: number, calf: number, notes: string, recordedAt: string) => {
    const res = await fetch('/api/circumference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ abdomen, biceps, quads, neck, hip, chest, calf, notes, recorded_at: `${recordedAt}T12:00:00Z` }),
    });
    if (!res.ok) { console.error('Failed to log circumference:', res.status); return; }
    await fetchCircumferenceReadings();
    setToast({ message: 'Measurements logged', visible: true });
  };

  const handleDeleteCircumference = async (id: string) => {
    const res = await fetch(`/api/circumference/${id}`, { method: 'DELETE' });
    if (!res.ok) { console.error('Failed to delete circumference reading:', res.status); return; }
    await fetchCircumferenceReadings();
    setToast({ message: 'Measurement entry deleted', visible: true });
  };

  const handleSaveProfile = async (heightCm: number) => {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ height_cm: heightCm }),
    });
    if (!res.ok) { console.error('Failed to save profile:', res.status); return; }
    await fetchUserProfile();
    setToast({ message: 'Height saved', visible: true });
  };

  const handleAddBodyFat = async (bodyFatPct: number, notes: string, recordedAt: string) => {
    const res = await fetch('/api/body-fat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body_fat_pct: bodyFatPct, notes, recorded_at: `${recordedAt}T12:00:00Z` }),
    });
    if (!res.ok) { console.error('Failed to add body fat reading:', res.status); return; }
    await fetchBodyFatReadings();
    setToast({ message: 'Body fat reading logged', visible: true });
  };

  const handleDeleteBodyFat = async (id: string) => {
    const res = await fetch(`/api/body-fat/${id}`, { method: 'DELETE' });
    if (!res.ok) { console.error('Failed to delete body fat reading:', res.status); return; }
    await fetchBodyFatReadings();
    setToast({ message: 'Body fat entry deleted', visible: true });
  };

  const handleStepsTargetChange = async (newTarget: number) => {
    await fetch('/api/steps/target', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: newTarget }),
    });
    setStepsTarget(newTarget);
    setToast({ message: `Steps target updated to ${newTarget.toLocaleString()}`, visible: true });
  };

  const parseTags = (str: string) => {
    return str.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0);
  };

  const createHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) {
      setAddError('Habit name is required');
      return;
    }
    setAddError('');

    const tags = parseTags(newHabitTagsStr);

    try {
      const res = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newHabitName,
          measure_unit: newHabitType === 'boolean' ? '' : newHabitUnit,
          tags,
          day_start_offset: 0,
          habit_type: newHabitType,
        }),
      });
      if (res.ok) {
        setNewHabitName('');
        setNewHabitUnit('');
        setNewHabitTagsStr('');
        setNewHabitType('quantitative');
        fetchHabitsAndInsights();
      }
    } catch (err) {
      console.error('Failed to create habit:', err);
    }
  };

  const updateHabit = async (e: React.FormEvent, id: string, currentOffset: number, habitType: 'quantitative' | 'boolean') => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditingId(null);
      return;
    }

    const tags = parseTags(editTagsStr);

    try {
      const res = await fetch(`/api/habits/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          measure_unit: editUnit,
          tags,
          day_start_offset: Number(currentOffset) || 0,
          habit_type: habitType,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        fetchHabitsAndInsights();
      } else {
        const errorText = await res.text();
        console.error('Failed to update habit on server:', errorText);
      }
    } catch (err) {
      console.error('Failed to update habit network request:', err);
    }
  };

  const confirmDelete = (habit: Habit) => {
    setConfirmModal({
      isOpen: true,
      habitId: habit.id,
      habitName: habit.name,
    });
  };

  const executeDelete = async () => {
    const id = confirmModal.habitId;
    if (!id) return;

    try {
      const res = await fetch(`/api/habits/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setConfirmModal({ isOpen: false, habitId: null, habitName: '' });
        fetchHabitsAndInsights();
      }
    } catch (err) {
      console.error('Failed to delete habit:', err);
    }
  };

  const submitCheckIn = async (e: React.FormEvent, habitId: string) => {
    e.preventDefault();
    const val = Number(checkInValue);
    if (isNaN(val) || val < 0) return;

    try {
      const res = await fetch('/api/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ habit_id: habitId, date: checkInDate, value: val }),
      });
      if (res.ok) {
        setActiveCheckIn(null);
        setToast({ message: 'Check-in saved', visible: true });
        fetchHabitsAndInsights();
      }
    } catch (err) {
      console.error('Failed to check in:', err);
    }
  };

  const archiveHabit = async (id: string, archive: boolean) => {
    const endpoint = archive ? 'archive' : 'unarchive';
    try {
      await fetch(`/api/habits/${id}/${endpoint}`, { method: 'PATCH' });
      fetchHabitsAndInsights();
    } catch (err) {
      console.error(`Failed to ${endpoint} habit:`, err);
    }
  };

  const startEditing = (habit: Habit) => {
    setEditingId(habit.id);
    setEditName(habit.name);
    setEditUnit(habit.measure_unit || '');
    setEditTagsStr((habit.tags || []).join(', '));
    setActiveCheckIn(null);
  };

  const toggleCheckIn = (habitId: string) => {
    if (activeCheckIn === habitId) {
      setActiveCheckIn(null);
    } else {
      setActiveCheckIn(habitId);
      setCheckInDate(new Intl.DateTimeFormat('en-CA').format(new Date()));
      setCheckInValue(1);
      setEditingId(null);
    }
  };

  const streakMilestone = (streak: number): { label: string; className: string } | null => {
    if (streak >= 100) return { label: '100', className: 'bg-accent-4/20 text-accent-4 border-accent-4/40' };
    if (streak >= 30)  return { label: '30',  className: 'bg-accent-3/20 text-accent-3 border-accent-3/40' };
    if (streak >= 7)   return { label: '7',   className: 'bg-accent-2/20 text-accent-2 border-accent-2/40' };
    return null;
  };

  const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
  const activeHabits = habits.filter(h => !h.archived);
  const checkedInToday = activeHabits.filter(h =>
    (h.completions || []).some(c => c.date === todayStr)
  ).length;

  return (
    <div className="min-h-screen text-text-primary flex flex-col items-center relative">
      <BackgroundParticles />
      <QuoteBanner />
      <Toast message={toast.message} visible={toast.visible} onDismiss={() => setToast(t => ({ ...t, visible: false }))} />
      
      {/* 
        The main wrapper expands to max-w-[1500px] on 2xl screens to allow for the 2-column grid.
        On smaller screens, it remains max-w-3xl for the single column layout. 
      */}
      <div className="w-full max-w-3xl 2xl:max-w-[1500px] px-4 py-12 flex flex-col mx-auto relative z-10">
      
      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-surface border border-white/10 p-8 rounded-sm shadow-2xl max-w-sm w-full">
            <h3 className="text-xl font-bold uppercase tracking-tight text-red-500 mb-2">Delete Habit</h3>
            <p className="text-text-secondary mb-6 text-sm">
              Are you sure you want to permanently delete <strong className="text-text-primary">{confirmModal.habitName}</strong>? All history will be lost.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ isOpen: false, habitId: null, habitName: '' })}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                className="bg-red-900/30 hover:bg-red-600 text-red-500 hover:text-white px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="w-full mb-12 flex justify-between items-start pointer-events-none">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 uppercase pointer-events-auto">Commit</h1>
          <p className="text-text-secondary text-sm tracking-widest uppercase pointer-events-auto">Precision Habit Tracking</p>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => setShowRecap(true)}
            className="recap-glow-pulse cursor-pointer font-mono text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm border border-accent-4/60 bg-accent-4/10 text-accent-4 hover:bg-accent-4 hover:text-background transition-colors"
            aria-label="Open 2026 Recap"
            title="View your 2026 Recap"
          >
            [2026 RECAP]
          </button>
          <button
            onClick={() => setShowInsights(!showInsights)}
            className={`cursor-pointer font-mono text-xs px-3 py-1.5 rounded-sm border transition-colors ${showInsights ? 'bg-accent-4 text-background border-accent-4' : 'bg-surface border-white/10 text-text-secondary hover:text-text-primary hover:border-white/30'}`}
            aria-label="Toggle insights panel"
            title="Toggle System Insights"
          >
            &gt;_
          </button>
          <button
            onClick={async () => {
              await fetch('/api/auth/logout', { method: 'POST' });
              onLogout?.();
            }}
            className="cursor-pointer font-mono text-xs px-3 py-1.5 rounded-sm border border-white/10 text-text-secondary hover:text-text-primary hover:border-white/30 transition-colors"
            aria-label="Sign out"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="w-full flex flex-col gap-8">

        {/* Form and Tag Filter Area */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
          <form onSubmit={createHabit} className="flex flex-wrap gap-2 w-full max-w-3xl">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => { setNewHabitName(e.target.value); if (e.target.value.trim()) setAddError(''); }}
              placeholder="New Habit..."
              aria-label="Habit name"
              aria-invalid={addError ? 'true' : undefined}
              aria-describedby={addError ? 'add-habit-error' : undefined}
              name="habit-name"
              autoComplete="off"
              className={`flex-1 min-w-[200px] bg-surface border text-text-primary px-4 py-2 rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none transition-colors placeholder:text-text-secondary/50 ${addError ? 'border-red-500/70' : 'border-transparent'}`}
            />
            <input
              type="text"
              value={newHabitTagsStr}
              onChange={(e) => setNewHabitTagsStr(e.target.value)}
              placeholder="Tags (comma separated)"
              aria-label="Tags (comma separated)"
              name="habit-tags"
              autoComplete="off"
              className="flex-1 min-w-[150px] bg-surface border-none text-text-primary px-4 py-2 rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none transition-colors placeholder:text-text-secondary/50 text-sm font-mono"
            />
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setNewHabitType('quantitative')}
                aria-pressed={newHabitType === 'quantitative'}
                className={`px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${newHabitType === 'quantitative' ? 'bg-accent-4 text-background' : 'bg-surface text-text-secondary hover:text-text-primary'}`}
              >
                Quantitative
              </button>
              <button
                type="button"
                onClick={() => setNewHabitType('boolean')}
                aria-pressed={newHabitType === 'boolean'}
                className={`px-3 py-2 rounded-sm text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${newHabitType === 'boolean' ? 'bg-accent-4 text-background' : 'bg-surface text-text-secondary hover:text-text-primary'}`}
              >
                Yes / No
              </button>
            </div>
            {newHabitType === 'quantitative' && (
              <input
                type="text"
                value={newHabitUnit}
                onChange={(e) => setNewHabitUnit(e.target.value)}
                placeholder="Unit (e.g. pages)"
                aria-label="Measure unit"
                name="habit-unit"
                autoComplete="off"
                className="w-32 bg-surface border-none text-text-primary px-4 py-2 rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none transition-colors placeholder:text-text-secondary/50"
              />
            )}
            <button
              type="submit"
              className="bg-accent-4 cursor-pointer text-background px-6 py-2 rounded-sm font-bold uppercase tracking-wider hover:bg-white transition-colors"
            >
              Add
            </button>
          </form>
          {addError && (
            <p id="add-habit-error" role="alert" className="text-red-400 text-xs font-mono pl-1">
              {addError}
            </p>
          )}
          </div>

          {/* Tags Filter Bar */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs text-text-secondary uppercase tracking-widest mr-2">Filter:</span>
              <button
                onClick={() => setActiveTagFilter(null)}
                className={`cursor-pointer px-3 py-1 rounded-sm text-xs font-mono transition-colors ${!activeTagFilter ? 'bg-text-primary text-background' : 'bg-surface border border-white/10 text-text-secondary hover:text-text-primary'}`}
              >
                *all
              </button>
              {allTags.map(tag => {
                const count = habits.filter(h => (h.tags || []).includes(tag)).length;
                return (
                  <button
                    key={tag}
                    onClick={() => setActiveTagFilter(tag === activeTagFilter ? null : tag)}
                    aria-label={`Filter by ${tag}, ${count} habit${count !== 1 ? 's' : ''}`}
                    aria-pressed={activeTagFilter === tag}
                    className={`cursor-pointer px-3 py-1 rounded-sm text-xs font-mono transition-colors ${activeTagFilter === tag ? 'bg-accent-3 text-background' : 'bg-surface border border-white/10 text-accent-4 hover:bg-accent-4 hover:text-background'}`}
                  >
                    #{tag} <span className="opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary Row */}
        {!loading && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs font-mono text-text-secondary uppercase tracking-widest">
            <div className="flex gap-4">
              <span>
                Total: <span className="text-text-primary font-bold">{activeHabits.length}</span>
              </span>
              <span>
                Today: <span className={`font-bold ${checkedInToday === activeHabits.length && activeHabits.length > 0 ? 'text-accent-4' : 'text-text-primary'}`}>
                  {checkedInToday}/{activeHabits.length}
                </span>
              </span>
            </div>
            <button
              onClick={() => setShowArchived(v => !v)}
              className="cursor-pointer text-text-secondary hover:text-text-primary transition-colors"
              aria-pressed={showArchived}
            >
              {showArchived ? 'Hide archived' : 'Show archived'}
            </button>
          </div>
        )}

        <div aria-live="polite" aria-atomic="false">
        {loading ? (
          <div className="text-center py-12 text-text-secondary uppercase tracking-widest motion-safe:animate-pulse">
            Loading lattice...
          </div>
        ) : (
          /* Grid Layout: 1 column by default, 2 columns on massive screens */
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 items-start">
            {filteredHabits.map((habit) => (
              <article key={habit.id} aria-labelledby={`habit-title-${habit.id}`} className={`w-full min-w-0 bg-surface p-6 rounded-sm border border-white/5 group hover:border-white/10 transition-colors ${habit.archived ? 'opacity-50' : ''}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 mr-4">
                    {editingId === habit.id ? (
                      <form
                        onSubmit={(e) => updateHabit(e, habit.id, habit.day_start_offset, habit.habit_type)}
                        className="flex flex-wrap gap-2 mb-1"
                      >
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Habit name"
                          name="edit-name"
                          autoComplete="off"
                          className="flex-1 min-w-[150px] bg-background border-none text-text-primary px-2 py-1 text-xl font-bold uppercase tracking-tight rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none"
                        />
                        <input
                          type="text"
                          value={editTagsStr}
                          onChange={(e) => setEditTagsStr(e.target.value)}
                          placeholder="Tags (csv)"
                          aria-label="Tags (comma separated)"
                          name="edit-tags"
                          autoComplete="off"
                          className="flex-1 min-w-[100px] bg-background border-none text-accent-4 px-2 py-1 text-sm font-mono rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none"
                        />
                        <input
                          type="text"
                          value={editUnit}
                          onChange={(e) => setEditUnit(e.target.value)}
                          placeholder="Unit"
                          aria-label="Measure unit"
                          name="edit-unit"
                          autoComplete="off"
                          className="w-20 bg-background border-none text-text-primary px-2 py-1 text-sm rounded-sm focus-visible:ring-1 focus-visible:ring-accent-4 outline-none"
                        />
                        <button
                          type="submit"
                          className="cursor-pointer bg-accent-3 text-background px-3 rounded-sm text-xs font-bold uppercase hover:bg-accent-4 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer bg-text-secondary/20 text-text-primary px-3 rounded-sm text-xs font-bold uppercase hover:bg-text-secondary/40 transition-colors"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div>
                        <button
                          type="button"
                          className="text-xl font-bold uppercase tracking-tight cursor-pointer hover:text-accent-3 transition-colors flex flex-wrap items-center gap-2 text-left w-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-4 rounded-sm"
                          id={`habit-title-${habit.id}`}
                          onClick={() => startEditing(habit)}
                          aria-label={`Edit habit: ${habit.name}`}
                          title="Click to edit"
                        >
                          {habit.name}
                          <span className="opacity-0 group-hover:opacity-40 transition-opacity text-[10px] font-normal normal-case tracking-normal text-text-secondary ml-1" aria-hidden="true">[edit]</span>
                          {habit.measure_unit && <span className="text-xs font-normal text-text-secondary normal-case tracking-normal">[{habit.measure_unit}]</span>}

                          {/* Display Tags */}
                          {(habit.tags || []).map(t => (
                            <span key={t} className="text-[10px] font-mono bg-accent-4/10 text-accent-4 px-2 py-0.5 rounded-sm normal-case tracking-normal border border-accent-4/20">
                              #{t}
                            </span>
                          ))}
                        </button>
                      </div>
                    )}
                    <p className="text-text-secondary text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
                      Current Streak: <span className="text-accent-4 font-bold">{habit.current_streak}</span>
                      {streakMilestone(habit.current_streak) && (
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm border ${streakMilestone(habit.current_streak)!.className}`}
                          title={`${streakMilestone(habit.current_streak)!.label}-day milestone reached`}
                          aria-label={`${streakMilestone(habit.current_streak)!.label}-day streak milestone`}
                        >
                          {streakMilestone(habit.current_streak)!.label}d
                        </span>
                      )}
                    </p>
                  </div>
                  
                  {/* Action Buttons & Check-in Form */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleCheckIn(habit.id)}
                        aria-label={activeCheckIn === habit.id ? `Cancel tracking ${habit.name}` : `Track ${habit.name}`}
                        aria-expanded={activeCheckIn === habit.id}
                        className={`cursor-pointer px-3 py-1 rounded-sm text-xs font-bold uppercase transition-colors ${
                          activeCheckIn === habit.id
                          ? 'bg-accent-3 text-background hover:bg-accent-4'
                          : 'bg-accent-1 text-accent-4 hover:bg-accent-3'
                        }`}
                      >
                        {activeCheckIn === habit.id ? 'Cancel' : 'Track'}
                      </button>
                      <button
                        onClick={() => archiveHabit(habit.id, !habit.archived)}
                        className="cursor-pointer bg-surface hover:bg-white/10 text-text-secondary px-3 py-1 rounded-sm text-xs font-bold uppercase transition-[opacity,background-color] duration-150 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        aria-label={habit.archived ? `Unarchive habit: ${habit.name}` : `Archive habit: ${habit.name}`}
                        title={habit.archived ? 'Unarchive' : 'Archive'}
                      >
                        {habit.archived ? 'Unarchive' : 'Archive'}
                      </button>
                      <button
                        onClick={() => confirmDelete(habit)}
                        className="cursor-pointer bg-red-900/20 hover:bg-red-900/50 text-red-500 px-3 py-1 rounded-sm text-xs font-bold uppercase transition-[opacity,background-color] duration-150 opacity-0 group-hover:opacity-100 focus:opacity-100"
                        aria-label={`Delete habit: ${habit.name}`}
                        title="Delete Habit"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Inline Check-in Form */}
                    {activeCheckIn === habit.id && (
                      <form onSubmit={(e) => submitCheckIn(e, habit.id)} className="flex gap-2 bg-background p-2 rounded-sm border border-white/5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2">
                        <input
                          type="date"
                          value={checkInDate}
                          onChange={(e) => setCheckInDate(e.target.value)}
                          aria-label="Check-in date"
                          name="checkin-date"
                          className="bg-surface text-text-primary text-xs px-2 py-1 rounded-sm border-none outline-none focus-visible:ring-1 focus-visible:ring-accent-4"
                          required
                        />
                        {habit.habit_type === 'boolean' ? (
                          <span className="text-text-secondary text-xs px-2 py-1">Mark as done</span>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            value={checkInValue}
                            onChange={(e) => setCheckInValue(e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder={habit.measure_unit || 'Value'}
                            aria-label={`Check-in value${habit.measure_unit ? ` in ${habit.measure_unit}` : ''}`}
                            name="checkin-value"
                            className="bg-surface text-text-primary text-xs px-2 py-1 rounded-sm border-none outline-none focus-visible:ring-1 focus-visible:ring-accent-4 w-16"
                            required
                          />
                        )}
                        <button
                          type="submit"
                          className="cursor-pointer bg-accent-4 text-background px-3 py-1 rounded-sm text-xs font-bold uppercase hover:bg-white transition-colors"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                </div>
                <HabitGrid completions={habit.completions || []} measureUnit={habit.measure_unit} habitName={habit.name} habitType={habit.habit_type} />
              </article>
            ))}
            {filteredHabits.length === 0 && !loading && (
              <div className="text-center py-24 border-2 border-dashed border-white/10 rounded-sm col-span-full">
                <p className="text-text-secondary uppercase tracking-widest text-sm">No Habits Found</p>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Chess ELO Section */}
        <EloSection
          readings={eloReadings}
          target={eloTarget}
          onAdd={handleAddElo}
          onDelete={handleDeleteElo}
          onTargetChange={handleEloTargetChange}
        />

        {/* Blood Pressure Section */}
        <BloodPressureSection
          readings={bpReadings}
          onAdd={handleAddBP}
          onDelete={handleDeleteBP}
        />

        {/* Steps Section */}
        <StepsSection
          readings={stepsReadings}
          target={stepsTarget}
          onAdd={handleAddSteps}
          onDelete={handleDeleteSteps}
          onTargetChange={handleStepsTargetChange}
        />

        {/* Body Composition Section */}
        <BodyCompositionSection
          weightReadings={weightReadings}
          circumferenceReadings={circumferenceReadings}
          bodyFatReadings={bodyFatReadings}
          userProfile={userProfile}
          onAddWeight={handleAddWeight}
          onDeleteWeight={handleDeleteWeight}
          onAddCircumference={handleAddCircumference}
          onDeleteCircumference={handleDeleteCircumference}
          onSaveProfile={handleSaveProfile}
          onAddBodyFat={handleAddBodyFat}
          onDeleteBodyFat={handleDeleteBodyFat}
        />

        {/* Insights Panel — fixed overlay, bottom-right */}
        {showInsights && (
          <div className="fixed bottom-4 right-4 z-40 w-full max-w-sm shadow-2xl">
            <InsightsPanel insights={insights} onClose={() => setShowInsights(false)} />
          </div>
        )}

        {/* 2026 Recap Full-Screen Story Modal */}
        {showRecap && (
          <RecapModal initialYear={2026} onClose={() => setShowRecap(false)} />
        )}
      </main>
      </div>
    </div>
  );
}

export default App;
