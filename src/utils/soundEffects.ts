// Lightweight Web Audio API sound synthesizer — zero external audio files.
let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
}
export function isMuted() {
  return muted;
}

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.12,
  slideTo?: number
) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  pop() {
    tone(880, 0, 0.09, "sine", 0.1, 1400);
    tone(1320, 0.03, 0.07, "triangle", 0.06);
  },
  buzz() {
    tone(180, 0, 0.12, "square", 0.05, 120);
    tone(160, 0.14, 0.1, "square", 0.04, 110);
  },
  chime() {
    tone(523, 0, 0.18, "sine", 0.1);
    tone(659, 0.1, 0.18, "sine", 0.1);
    tone(784, 0.2, 0.3, "sine", 0.1);
  },
  pencil() {
    tone(2200, 0, 0.03, "triangle", 0.05);
    tone(1800, 0.05, 0.03, "triangle", 0.04);
  },
  click() {
    tone(700, 0, 0.05, "square", 0.05);
  },
  switchOn() {
    tone(500, 0, 0.06, "square", 0.06, 900);
  },
  switchOff() {
    tone(900, 0, 0.06, "square", 0.05, 400);
  },
  levelUp() {
    [523, 587, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.09));
  },
  success() {
    [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.25, "sine", 0.1));
  },
  sleepy() {
    tone(400, 0, 0.4, "sine", 0.08, 180);
  },
  breathe() {
    tone(300, 0, 0.9, "sine", 0.05, 500);
  },
  sparkle() {
    tone(1568, 0, 0.1, "sine", 0.06);
    tone(2093, 0.06, 0.12, "sine", 0.05);
  },
  guitar() {
    // gentle plucked melody (C - E - G - E)
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25];
    notes.forEach((f, i) => {
      tone(f, i * 0.22, 0.5, "triangle", 0.09);
      tone(f * 2, i * 0.22, 0.3, "sine", 0.04);
    });
  },
  footstep() {
    tone(140, 0, 0.04, "sine", 0.03, 90);
  },
};
