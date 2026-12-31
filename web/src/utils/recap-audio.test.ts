import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRecapAudio } from './recap-audio';

describe('createRecapAudio', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('no-ops cleanly when AudioContext is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', undefined);

    const synth = createRecapAudio();
    expect(() => {
      synth.playBoot();
      synth.playAdvance();
      synth.playScratch();
      synth.playReveal();
      synth.playDownload();
      synth.dispose();
    }).not.toThrow();
  });

  it('creates oscillators and disposes AudioContext cleanly', () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();
    const close = vi.fn().mockResolvedValue(undefined);
    const resume = vi.fn().mockResolvedValue(undefined);

    class MockAudioContext {
      currentTime = 0;
      state = 'suspended';
      destination = {};
      resume = resume;
      close = close;
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime: vi.fn() },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect,
        };
      }
    }

    vi.stubGlobal('AudioContext', MockAudioContext);

    const synth = createRecapAudio();
    synth.playBoot();
    synth.playAdvance();
    synth.playScratch();
    synth.playScratch(); // throttled
    synth.playReveal();
    synth.playDownload();
    expect(resume).toHaveBeenCalled();
    expect(start).toHaveBeenCalled();
    expect(stop).toHaveBeenCalled();

    synth.dispose();
    expect(close).toHaveBeenCalledTimes(1);
  });
});
