import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { RecapScratchCard } from './recap-scratch-card';
import type { RecapHabitHighlight } from '../types/recap';

const habit: RecapHabitHighlight = {
  id: 'h1',
  name: 'Read',
  measure_unit: 'pages',
  habit_type: 'quantitative',
  days_logged: 80,
  total_volume: 1600,
  longest_streak: 41,
  tags: ['growth'],
  archived: false,
};

describe('RecapScratchCard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('unveils habit via accessible reveal button', () => {
    const onRevealed = vi.fn();
    render(
      <RecapScratchCard habit={habit} revealed={false} accent="#39D353" onRevealed={onRevealed} />
    );

    expect(screen.getByTestId('scratch-canvas')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reveal now/i }));
    expect(onRevealed).toHaveBeenCalledTimes(1);
  });

  it('hides scratch foil and reveal button when already revealed', () => {
    render(
      <RecapScratchCard habit={habit} revealed={true} accent="#39D353" onRevealed={vi.fn()} />
    );

    expect(screen.queryByTestId('scratch-canvas')).toBeNull();
    expect(screen.queryByRole('button', { name: /reveal now/i })).toBeNull();
    expect(screen.getByText('Read')).toBeInTheDocument();
    expect(screen.getByText(/1,600 pages/i)).toBeInTheDocument();
  });

  it('supports pointer scratching and fires onRevealed past threshold', () => {
    const onScratch = vi.fn();
    const onRevealed = vi.fn();
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: 'center',
      globalCompositeOperation: '',
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      getImageData: vi.fn(() => ({
        data: new Uint8ClampedArray(4 * 64).fill(0), // all transparent -> 100% cleared
      })),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      mockCtx as unknown as CanvasRenderingContext2D
    );

    render(
      <RecapScratchCard
        habit={habit}
        revealed={false}
        accent="#39D353"
        onScratch={onScratch}
        onRevealed={onRevealed}
      />
    );

    const canvas = screen.getByTestId('scratch-canvas');
    fireEvent.pointerDown(canvas, { clientX: 50, clientY: 50 });
    fireEvent.pointerMove(canvas, { clientX: 80, clientY: 60 });
    fireEvent.pointerUp(canvas);
    fireEvent.pointerLeave(canvas);

    expect(onScratch).toHaveBeenCalled();
    expect(onRevealed).toHaveBeenCalled();
  });
});
