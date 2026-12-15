// Synthesized sound only: bubble pops, foam splashes, a rinse chime.
let ctx = null, muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  pop(streak = 1) { tone(520 + streak * 70, 0.14, 'sine', 0.16, 980 + streak * 90); tone(1180, 0.08, 'triangle', 0.06, null, 0.03); },
  splash() { tone(220, 0.25, 'sawtooth', 0.05, 90); tone(140, 0.3, 'sine', 0.1, 60, 0.02); },
  hint() { tone(880, 0.12, 'triangle', 0.1); tone(1174, 0.16, 'triangle', 0.1, null, 0.1); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.09)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.12, null, i * 0.14)); },
  tick() { tone(1560, 0.04, 'square', 0.03); },
  click() { tone(700, 0.05, 'triangle', 0.06); },
};
