export interface RecapAudioSynth {
  playBoot: () => void;
  playAdvance: () => void;
  playScratch: () => void;
  playReveal: () => void;
  playDownload: () => void;
  dispose: () => void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function createRecapAudio(): RecapAudioSynth {
  let ctx: AudioContext | null = null;
  let lastScratchAt = 0;

  const ensureContext = (): AudioContext | null => {
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  };

  const playTone = (
    frequency: number,
    durationSec: number,
    gainPeak: number,
    type: OscillatorType = 'sine',
    delaySec = 0
  ) => {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delaySec;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  };

  return {
    playBoot: () => {
      playTone(220, 0.16, 0.04, 'triangle', 0);
      playTone(329.63, 0.2, 0.04, 'triangle', 0.09);
      playTone(440, 0.3, 0.05, 'sine', 0.18);
    },
    playAdvance: () => {
      playTone(523.25, 0.12, 0.03, 'sine', 0);
    },
    playScratch: () => {
      const now = Date.now();
      if (now - lastScratchAt < 90) return;
      lastScratchAt = now;
      playTone(880 + Math.random() * 240, 0.04, 0.015, 'triangle', 0);
    },
    playReveal: () => {
      playTone(392, 0.38, 0.045, 'triangle', 0);
      playTone(493.88, 0.42, 0.04, 'sine', 0.06);
      playTone(587.33, 0.48, 0.04, 'sine', 0.12);
      playTone(783.99, 0.56, 0.035, 'sine', 0.18);
    },
    playDownload: () => {
      playTone(587.33, 0.12, 0.035, 'sine', 0);
      playTone(880, 0.24, 0.04, 'sine', 0.09);
    },
    dispose: () => {
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
