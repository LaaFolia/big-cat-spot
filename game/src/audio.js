// Synthesized WebAudio: meows, chimes, buzzes and a soft purr. No audio files, no network.

let ctx = null;
let muted = false;
let purrNodes = null;

export function toggleMute() { muted = !muted; if (muted) stopPurr(); return muted; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freqFrom, freqTo, dur, type = "sine", gain = 0.16, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function meow(happy = true) {           // the cat approves of a find
  tone(happy ? 620 : 420, happy ? 980 : 300, 0.28, "triangle", 0.18);
  tone(happy ? 1240 : 840, happy ? 1560 : 600, 0.2, "sine", 0.05, 0.03);
}
export function chime(combo = 1) {
  const base = 660 + Math.min(combo, 6) * 70;
  tone(base, base, 0.14, "sine", 0.14);
  tone(base * 1.5, base * 1.5, 0.2, "sine", 0.12, 0.07);
}
export function buzz() { tone(160, 90, 0.3, "sawtooth", 0.1); }
export function tick() { tone(1100, 1100, 0.05, "square", 0.035); }
export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.32, "triangle", 0.16, i * 0.11));
  meow(true);
}
export function startPurr() {
  if (muted || purrNodes) return;
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lfoG = ac.createGain();
  osc.type = "sine"; osc.frequency.value = 52;
  g.gain.value = 0.028;
  lfo.frequency.value = 22; lfoG.gain.value = 0.02;
  lfo.connect(lfoG).connect(g.gain);
  osc.connect(g).connect(ac.destination);
  osc.start(); lfo.start();
  purrNodes = { osc, lfo };
}
function stopPurr() {
  if (!purrNodes) return;
  try { purrNodes.osc.stop(); purrNodes.lfo.stop(); } catch { /* already stopped */ }
  purrNodes = null;
}
export function unlockAudio() { ensure(); startPurr(); }
