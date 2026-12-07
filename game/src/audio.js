// audio.js — every sound in the game is synthesized with WebAudio: no audio
// files, no network. A soft pad loop for the night, and short blips for clicks,
// pickups, puzzle solves and the lamp lighting. Muted until the first click
// (browsers require a gesture), and a mute toggle lives on the HUD.

let ctx = null;
let padNodes = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  const c = ensureCtx();
  if (c && !padNodes) startPad(c);
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (padNodes) padNodes.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

// Two detuned triangle oscillators through a low-pass filter: a slow sea-night
// drone. Started once, runs for the whole session.
function startPad(c) {
  const gain = c.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const o1 = c.createOscillator();
  o1.type = 'triangle';
  o1.frequency.value = 110;
  const o2 = c.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = 164.81;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 60;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  o1.connect(filter);
  o2.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  o1.start();
  o2.start();
  lfo.start();
  padNodes = { gain, o1, o2, lfo };
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const c = ensureCtx();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function sfxClick() {
  tone(620, 0.07, 'triangle', 0.08);
}

export function sfxPickup() {
  tone(523.25, 0.1, 'sine', 0.1);
  tone(783.99, 0.16, 'sine', 0.09, 0.08);
}

export function sfxSolve() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, i * 0.09));
}

export function sfxError() {
  tone(196, 0.18, 'sawtooth', 0.05);
  tone(155.56, 0.22, 'sawtooth', 0.05, 0.1);
}

export function sfxStep() {
  tone(140, 0.05, 'triangle', 0.04);
}

export function sfxMatch() {
  // A match strike: a short noise burst made from a fast downward chirp.
  const c = ensureCtx();
  if (!c || muted) return;
  const t0 = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(2400, t0);
  o.frequency.exponentialRampToValueAtTime(300, t0 + 0.12);
  g.gain.setValueAtTime(0.06, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
  o.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + 0.16);
  tone(880, 0.3, 'sine', 0.06, 0.12);
}

export function sfxLampLit() {
  [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.4, 'sine', 0.09, i * 0.12));
  tone(55, 1.2, 'sine', 0.08, 0);
}
