// Tiny synth sounds, generated with WebAudio — no audio files.
// One job: a blip for every thing the player does. Safe to call before
// any user gesture: it stays silent until the context can start.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensure() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function blip(freq, durMs, type, gainValue, slideTo) {
  const c = ensure();
  if (!c) return;
  try {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + durMs / 1000);
    gain.gain.setValueAtTime(gainValue, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + durMs / 1000);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + durMs / 1000 + 0.02);
  } catch {
    // Sound is garnish: never break the game.
  }
}

export function keySound() {
  blip(520, 40, 'square', 0.03);
}

export function goodSound() {
  blip(523, 90, 'sine', 0.06, 784);
}

export function badSound() {
  blip(160, 160, 'sawtooth', 0.05, 90);
}

export function endSound() {
  blip(392, 120, 'triangle', 0.06, 523);
  setTimeout(() => blip(523, 140, 'triangle', 0.06, 659), 130);
  setTimeout(() => blip(659, 220, 'triangle', 0.06, 784), 280);
}
