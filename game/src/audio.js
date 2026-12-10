// audio.js — tiny synthesized sounds (WebAudio, no files): a pluck for planting,
// a splash for watering, a chime for harvest, a coin clink for selling.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audioCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  till() { tone(140, 0.12, 'triangle', 0.1); tone(90, 0.14, 'triangle', 0.08, 0.05); },
  plant() { tone(520, 0.12, 'sine', 0.08); tone(660, 0.14, 'sine', 0.07, 0.07); },
  water() { tone(900, 0.1, 'sine', 0.05); tone(700, 0.12, 'sine', 0.05, 0.06); tone(500, 0.14, 'sine', 0.05, 0.12); },
  harvest() { tone(660, 0.12, 'triangle', 0.09); tone(880, 0.16, 'triangle', 0.09, 0.08); tone(1320, 0.2, 'sine', 0.06, 0.16); },
  coin() { tone(1180, 0.09, 'square', 0.04); tone(1560, 0.16, 'square', 0.04, 0.07); },
  error() { tone(180, 0.16, 'sawtooth', 0.05); },
  cluck() { tone(420, 0.07, 'square', 0.05); tone(360, 0.07, 'square', 0.05, 0.08); },
  sleep() { tone(392, 0.3, 'sine', 0.07); tone(330, 0.3, 'sine', 0.07, 0.25); tone(262, 0.45, 'sine', 0.07, 0.5); },
};
