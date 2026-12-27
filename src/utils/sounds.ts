// Crisp, kid-friendly synthesized Web Audio sound effects

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.16,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCheckSound(muted: boolean) {
  if (muted) return;
  playTone(523.25, 0, 0.09, 'triangle', 0.18);
  playTone(783.99, 0.06, 0.16, 'triangle', 0.2);
}

export function playUncheckSound(muted: boolean) {
  if (muted) return;
  playTone(392.0, 0, 0.1, 'sine', 0.12);
  playTone(311.13, 0.06, 0.12, 'sine', 0.1);
}

export function playBonusSound(muted: boolean) {
  if (muted) return;
  // Crisp cash-register / coin chime for Gigs!
  playTone(659.25, 0, 0.08, 'triangle', 0.18);
  playTone(880.0, 0.07, 0.11, 'triangle', 0.2);
  playTone(1318.5, 0.15, 0.24, 'sine', 0.2);
}

export function playVictoryFanfare(muted: boolean) {
  if (muted) return;
  const notes = [
    { f: 523.25, t: 0, d: 0.11 },
    { f: 659.25, t: 0.1, d: 0.11 },
    { f: 783.99, t: 0.2, d: 0.11 },
    { f: 1046.5, t: 0.31, d: 0.36 },
    { f: 783.99, t: 0.5, d: 0.12 },
    { f: 1046.5, t: 0.63, d: 0.45 },
  ];
  notes.forEach(n => playTone(n.f, n.t, n.d, 'triangle', 0.22));
}

export function playAnimationSound(animId: string, muted: boolean) {
  if (muted) return;
  if (animId === 'train') {
    playTone(587.33, 0.05, 0.32, 'triangle', 0.16);
    playTone(739.99, 0.05, 0.32, 'triangle', 0.14);
    playTone(880.0, 0.05, 0.32, 'triangle', 0.14);
    playTone(587.33, 0.45, 0.55, 'triangle', 0.18);
    playTone(739.99, 0.45, 0.55, 'triangle', 0.16);
    playTone(880.0, 0.45, 0.55, 'triangle', 0.16);
  } else if (animId === 'cat_lick') {
    playTone(240, 0.2, 0.45, 'sine', 0.2, 920);
    playTone(659.25, 0.85, 0.14, 'triangle', 0.18);
    playTone(987.77, 1.0, 0.3, 'triangle', 0.2);
  } else if (animId === 'ufo') {
    for (let i = 0; i < 6; i++) {
      playTone(480 + i * 70, i * 0.11, 0.12, 'sine', 0.15, 700 + i * 70);
    }
  } else {
    playVictoryFanfare(muted);
  }
}
