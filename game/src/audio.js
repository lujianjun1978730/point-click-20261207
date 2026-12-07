// Tiny WebAudio sound effects. No audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur = 0.09, type = "sine", gain = 0.05, when = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function click() { tone(660, 0.05, "triangle", 0.03); }
export function step() { tone(180, 0.04, "sine", 0.015); }
export function take() { tone(523, 0.08, "triangle", 0.05); tone(784, 0.1, "triangle", 0.04, 0.06); }
export function unlock() { tone(392, 0.08, "square", 0.03); tone(587, 0.12, "square", 0.03, 0.08); }
export function chime() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.22, "sine", 0.05, i * 0.09)); }
export function thunk() { tone(120, 0.12, "sine", 0.06); }
export function squeak() { tone(1150, 0.07, "sawtooth", 0.02); tone(900, 0.07, "sawtooth", 0.02, 0.08); }
