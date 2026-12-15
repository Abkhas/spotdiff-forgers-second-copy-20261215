// audio-synth.js — one job: tiny WebAudio cues, created on first user gesture, no assets.
let ctx = null;
function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
export const sfx = {
  claim(combo = 1) { tone(660 + combo * 90, 0.14, "triangle", 0.16); tone(990 + combo * 90, 0.18, "sine", 0.12, 0.06); },
  vera() { tone(392, 0.16, "sawtooth", 0.05, 0, 311); },
  wrong() { tone(180, 0.22, "square", 0.07, 0, 120); },
  tool() { tone(520, 0.1, "sine", 0.1); tone(780, 0.12, "sine", 0.09, 0.07); },
  wager() { tone(880, 0.1, "triangle", 0.12); tone(1174, 0.16, "triangle", 0.12, 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.13, i * 0.11)); },
  lose() { [440, 349, 293, 220].forEach((f, i) => tone(f, 0.26, "triangle", 0.11, i * 0.13)); },
  tick() { tone(1200, 0.04, "sine", 0.04); },
};
