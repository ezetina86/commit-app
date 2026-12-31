import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import App from './App';

const mockHabits = [
  {
    id: '1',
    name: 'Read',
    measure_unit: 'Pages',
    habit_type: 'quantitative',
    tags: ['personal'],
    day_start_offset: 0,
    current_streak: 3,
    archived: false,
    completions: [],
  },
  {
    id: '2',
    name: 'Exercise',
    measure_unit: 'Minutes',
    habit_type: 'quantitative',
    tags: ['health'],
    day_start_offset: 0,
    current_streak: 7,
    archived: false,
    completions: [],
  },
];

const mockInsights = [
  { habit_id: '1', habit_name: 'Read', count: 10, message: "You crushed 10 pages of 'Read'!" },
];

const mockRecap = {
  year: 2026,
  available_years: [2026],
  has_data: true,
  overview: {
    total_check_ins: 10,
    active_days: 7,
    total_habits_tracked: 2,
    total_domain_logs: 10,
    daily_intensity: { '2026-01-01': 1 },
  },
  top_habits: [],
  archetype: {
    code: 'THE_STEADY_SIGNAL',
    title: 'The Steady Signal',
    subtitle: 'Clean execution built momentum.',
    rarity: 'RARE // SIGNAL',
    traits: ['Consistent'],
  },
  awards: [],
};

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  (fetch as Mock).mockImplementation((url: string) => {
    if (url.includes('/api/habits')) {
      return Promise.resolve({ ok: true, json: async () => mockHabits });
    }
    if (url.includes('/api/insights')) {
      return Promise.resolve({ ok: true, json: async () => mockInsights });
    }
    if (url.includes('/api/recap')) {
      return Promise.resolve({ ok: true, json: async () => mockRecap });
    }
    if (url.includes('/api/quote')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({ quote: 'Test quote', author: 'Author', category: 'success' }),
      });
    }
    return Promise.resolve({ ok: true, json: async () => ({}) });
  });
});

describe('App — Add form validation', () => {
  it('shows error message when Add is submitted with empty name', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Habit name is required');
  });

  it('clears error when user starts typing a valid name', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: /habit name/i }), {
      target: { value: 'New habit' },
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('name input gets aria-invalid when error is set', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: /habit name/i })).toHaveAttribute('aria-invalid', 'true');
    });
  });
});

describe('App — Filter chips', () => {
  it('renders tag filter chips with habit counts', async () => {
    render(<App />);
    // Wait for chips with aria-labels that include counts
    await waitFor(() =>
      expect(screen.getByLabelText(/filter by personal, 1 habit/i)).toBeInTheDocument()
    );
    expect(screen.getByLabelText(/filter by health, 1 habit/i)).toBeInTheDocument();
  });
});

describe('App — Summary row', () => {
  it('shows total active habits count', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/total/i)).toBeInTheDocument());
    expect(screen.getByText(/total/i).closest('div')).toHaveTextContent('2');
  });

  it('shows today check-in progress', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/today/i)).toBeInTheDocument());
    expect(screen.getByText(/today/i).closest('span')).toBeInTheDocument();
  });
});

describe('App — Streak milestone badges', () => {
  it('shows 7d milestone badge when streak is 7', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));
    // Exercise has streak 7
    expect(screen.getByLabelText(/7-day streak milestone/i)).toBeInTheDocument();
  });

  it('does not show a badge when streak is below 7', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));
    // Read has streak 3, no badge
    expect(screen.queryByLabelText(/3-day streak milestone/i)).toBeNull();
  });
});

describe('App — Habit cards accessibility', () => {
  it('renders habit cards as article elements with aria-labelledby', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    const articles = screen.getAllByRole('article');
    articles.forEach(article => {
      expect(article).toHaveAttribute('aria-labelledby');
    });
  });

  it('Track buttons have descriptive aria-labels', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track read/i)).toBeInTheDocument());
    expect(screen.getByLabelText(/track exercise/i)).toBeInTheDocument();
  });
});

describe('App — Archive / show archived', () => {
  it('renders archive button on each habit card', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));
    const archiveBtns = screen.getAllByLabelText(/archive habit/i);
    expect(archiveBtns.length).toBe(2);
  });

  it('calls PATCH archive endpoint when archive button is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    const archiveBtn = screen.getAllByLabelText(/archive habit/i)[0];
    fireEvent.click(archiveBtn);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/archive'),
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  it('toggles show-archived button', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/show archived/i)).toBeInTheDocument());

    const btn = screen.getByText(/show archived/i);
    expect(btn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(btn);
    await waitFor(() => expect(screen.getByText(/hide archived/i)).toBeInTheDocument());
  });
});

describe('App — Insights panel', () => {
  it('opens insights panel as a fixed overlay on toggle', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/toggle insights panel/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/toggle insights panel/i));

    await waitFor(() => expect(screen.getByText('system_insights.sh')).toBeInTheDocument());
    // Panel wrapper should be fixed-positioned
    const wrapper = screen.getByText('system_insights.sh').closest('[class*="fixed"]');
    expect(wrapper).not.toBeNull();
  });
});

describe('App — Track (check-in) form', () => {
  it('opens inline check-in form when Track is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track read/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/track read/i));

    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/check-in date/i)).toBeInTheDocument();
  });

  it('closes the check-in form when Cancel is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track read/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/track read/i));
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/cancel tracking read/i));
    expect(screen.queryByRole('button', { name: /save/i })).toBeNull();
  });

  it('submits check-in and shows toast on success', async () => {
    (fetch as Mock).mockImplementation((url: string) => {
      if (url === '/api/check-in') return Promise.resolve({ ok: true });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track read/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/track read/i));

    const valueInput = screen.getByLabelText(/check-in value/i);
    fireEvent.change(valueInput, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Check-in saved'));
  });
});

describe('App — Delete habit modal', () => {
  it('opens delete confirmation modal when Delete is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    const deleteBtn = screen.getByLabelText(/delete habit: read/i);
    fireEvent.click(deleteBtn);

    expect(screen.getByText(/delete habit/i)).toBeInTheDocument();
    expect(screen.getByText(/permanently delete/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /confirm delete/i })).toBeInTheDocument();
  });

  it('closes modal when Cancel is clicked in delete confirmation', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    fireEvent.click(screen.getByLabelText(/delete habit: read/i));
    expect(screen.getByRole('button', { name: /confirm delete/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('button', { name: /confirm delete/i })).toBeNull();
  });

  it('calls DELETE endpoint when Confirm Delete is clicked', async () => {
    (fetch as Mock).mockImplementation((url: string, opts?: RequestInit) => {
      if (opts?.method === 'DELETE') return Promise.resolve({ ok: true });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    fireEvent.click(screen.getByLabelText(/delete habit: read/i));
    fireEvent.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/habits/1'),
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });
});

describe('App — Edit habit', () => {
  it('shows edit form when habit name is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    fireEvent.click(screen.getByLabelText(/edit habit: read/i));

    expect(screen.getByRole('button', { name: /^save$/i })).toBeInTheDocument();
  });

  it('cancels edit and restores view when Cancel is clicked', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article').length).toBe(2));

    fireEvent.click(screen.getByLabelText(/edit habit: read/i));
    expect(screen.getByRole('button', { name: /^save$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('button', { name: /^save$/i })).toBeNull();
  });
});

describe('App — Create habit', () => {
  it('submits the form and clears fields on successful habit creation', async () => {
    (fetch as Mock).mockImplementation((url: string, opts?: RequestInit) => {
      if (opts?.method === 'POST' && url === '/api/habits') return Promise.resolve({ ok: true, json: async () => ({ ...mockHabits[0], id: '99' }) });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    const nameInput = screen.getByRole('textbox', { name: /habit name/i });
    fireEvent.change(nameInput, { target: { value: 'Meditate' } });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/habits',
        expect.objectContaining({ method: 'POST' })
      );
    });

    await waitFor(() => expect(nameInput).toHaveValue(''));
  });
});

describe('App — Boolean habit type toggle', () => {
  it('shows Quantitative and Yes/No type toggle buttons', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /quantitative/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /yes \/ no/i })).toBeInTheDocument();
  });

  it('hides unit input when Yes/No is selected', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    expect(screen.getByLabelText(/measure unit/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /yes \/ no/i }));

    expect(screen.queryByLabelText(/measure unit/i)).not.toBeInTheDocument();
  });

  it('includes habit_type boolean in POST body when Yes/No is selected', async () => {
    (fetch as Mock).mockImplementation((url: string, opts?: RequestInit) => {
      if (opts?.method === 'POST' && url === '/api/habits') return Promise.resolve({ ok: true, json: async () => ({ ...mockHabits[0], id: '99' }) });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    fireEvent.change(screen.getByRole('textbox', { name: /habit name/i }), { target: { value: 'Medicine' } });
    fireEvent.click(screen.getByRole('button', { name: /yes \/ no/i }));
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      const calls = (fetch as Mock).mock.calls;
      const postCall = calls.find((c: unknown[]) => (c[1] as RequestInit)?.method === 'POST' && c[0] === '/api/habits');
      expect(postCall).toBeTruthy();
      const body = JSON.parse((postCall![1] as RequestInit).body as string);
      expect(body.habit_type).toBe('boolean');
    });
  });

  it('resets type to quantitative after successful creation', async () => {
    (fetch as Mock).mockImplementation((url: string, opts?: RequestInit) => {
      if (opts?.method === 'POST' && url === '/api/habits') return Promise.resolve({ ok: true, json: async () => ({ ...mockHabits[0], id: '99' }) });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getByRole('button', { name: /^add$/i })).toBeInTheDocument());

    const nameInput = screen.getByRole('textbox', { name: /habit name/i });
    fireEvent.change(nameInput, { target: { value: 'Medicine' } });
    fireEvent.click(screen.getByRole('button', { name: /yes \/ no/i }));
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => expect(nameInput).toHaveValue(''));

    expect(screen.getByRole('button', { name: /quantitative/i })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('App — Boolean habit check-in', () => {
  const mockBooleanHabit = {
    id: '3',
    name: 'Medicine',
    measure_unit: '',
    habit_type: 'boolean',
    tags: [],
    day_start_offset: 0,
    current_streak: 0,
    archived: false,
    completions: [],
  };

  beforeEach(() => {
    (fetch as Mock).mockImplementation((url: string) => {
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => [mockBooleanHabit] });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => [] });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
  });

  it('shows Mark as done instead of number input for boolean habits', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track medicine/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/track medicine/i));

    expect(screen.getByText(/mark as done/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/check-in value/i)).not.toBeInTheDocument();
  });

  it('submits value 1 for boolean check-in', async () => {
    (fetch as Mock).mockImplementation((url: string) => {
      if (url === '/api/check-in') return Promise.resolve({ ok: true });
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => [mockBooleanHabit] });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => [] });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'Q', author: 'A', category: 'success' }) });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App />);
    await waitFor(() => expect(screen.getByLabelText(/track medicine/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/track medicine/i));
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      const calls = (fetch as Mock).mock.calls;
      const checkInCall = calls.find((c: unknown[]) => c[0] === '/api/check-in');
      expect(checkInCall).toBeTruthy();
      const body = JSON.parse((checkInCall![1] as RequestInit).body as string);
      expect(body.value).toBe(1);
    });
  });
});

describe('App — Body Composition handlers send RFC3339 recorded_at', () => {
  it('sends weight recorded_at in RFC3339 format', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Weight')).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '185.5' } });
    fireEvent.submit(screen.getByRole('form', { name: /log weight/i }));

    await waitFor(() => {
      const calls = (fetch as Mock).mock.calls;
      const weightPost = calls.find((c: unknown[]) => c[0] === '/api/weight' && (c[1] as RequestInit)?.method === 'POST');
      expect(weightPost).toBeTruthy();
      const body = JSON.parse((weightPost![1] as RequestInit).body as string);
      expect(body.recorded_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    });
  });

  it('sends circumference recorded_at in RFC3339 format', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Abdomen')).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText('Abdomen'), { target: { value: '36.5' } });
    fireEvent.change(screen.getByLabelText('Biceps'), { target: { value: '14.0' } });
    fireEvent.change(screen.getByLabelText('Quads'), { target: { value: '22.0' } });
    fireEvent.submit(screen.getByRole('form', { name: /log circumference/i }));

    await waitFor(() => {
      const calls = (fetch as Mock).mock.calls;
      const circPost = calls.find((c: unknown[]) => c[0] === '/api/circumference' && (c[1] as RequestInit)?.method === 'POST');
      expect(circPost).toBeTruthy();
      const body = JSON.parse((circPost![1] as RequestInit).body as string);
      expect(body.recorded_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    });
  });
});

describe('App — Logout', () => {
  it('calls onLogout and posts to /api/auth/logout when sign out is clicked', async () => {
    const onLogout = vi.fn();
    (fetch as Mock).mockImplementation((url: string, opts?: RequestInit) => {
      if (url.includes('/api/auth/logout') && opts?.method === 'POST') {
        return Promise.resolve({ ok: true });
      }
      if (url.includes('/api/habits')) return Promise.resolve({ ok: true, json: async () => mockHabits });
      if (url.includes('/api/insights')) return Promise.resolve({ ok: true, json: async () => mockInsights });
      if (url.includes('/api/quote')) return Promise.resolve({ ok: true, json: async () => ({ quote: 'q', author: 'a', category: 'c' }) });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    render(<App onLogout={onLogout} />);
    const btn = await screen.findByRole('button', { name: /sign out/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
      expect(onLogout).toHaveBeenCalledOnce();
    });
  });
});

describe('App — 2026 Recap trigger', () => {
  it('opens and closes the 2026 Recap modal from the header button', async () => {
    render(<App />);
    const btn = await screen.findByRole('button', { name: /open 2026 recap/i });
    fireEvent.click(btn);

    expect(await screen.findByRole('dialog', { name: /commit year recap/i })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /start recap/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close recap/i }));
    expect(screen.queryByRole('dialog', { name: /commit year recap/i })).toBeNull();
  });
});
