// audio-synth.js — one job: tiny WebAudio cues, created on first user gesture, no assets.
// Museum feel: paper-and-brush noise on a find, a coin chime on a wager, a dull thud
// and torn-paper rip on a wrong accusation, Vera's low string tick as she claims.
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
// Filtered noise burst: brush on canvas / paper handled / canvas torn.
function noise(dur, gain, filterFreq, when = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFreq, t);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  filter.Q.value = 0.9;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}
export const sfx = {
  // A find: brush stroke, then a chime that climbs with the combo.
  claim(combo = 1) {
    noise(0.09, 0.1, 2400, 0, 3600);
    tone(660 + combo * 90, 0.14, "triangle", 0.16, 0.03);
    tone(990 + combo * 90, 0.2, "sine", 0.12, 0.09);
    if (combo >= 3) tone(1480, 0.24, "sine", 0.08, 0.16);
  },
  vera() { tone(392, 0.16, "sawtooth", 0.045, 0, 311); noise(0.07, 0.05, 900, 0.02, 500); },
  wrong() { tone(160, 0.24, "square", 0.07, 0, 105); noise(0.22, 0.12, 1400, 0.02, 300); },
  tool() { tone(520, 0.1, "sine", 0.1); tone(780, 0.12, "sine", 0.09, 0.07); noise(0.06, 0.05, 3000, 0, 4200); },
  wager() { tone(1318, 0.1, "square", 0.05); tone(1760, 0.22, "square", 0.05, 0.07); tone(880, 0.1, "triangle", 0.1); },
  freeze() { tone(1560, 0.3, "sine", 0.07, 0, 780); noise(0.25, 0.04, 5200, 0, 2400); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, "triangle", 0.12, i * 0.11)); },
  lose() { [440, 349, 293, 220].forEach((f, i) => tone(f, 0.28, "triangle", 0.11, i * 0.13)); noise(0.4, 0.06, 700, 0.1, 180); },
  tick() { tone(1180, 0.045, "sine", 0.045); },
};
