// Keyboard and mouse input. One job: turn keys and clicks into game
// actions. Button rectangles are published by render.js each frame.

import { currentButtons } from './render.js';

export function handleKey(state, key, cb) {
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (state.screen === 'title') {
    if (k === 'enter' || k === ' ') return cb.start();
    if (k === 'h') return cb.toggleHowto();
    if (k === 'm') return cb.mute();
    return;
  }
  if (state.screen === 'over') {
    if (k === 'enter' || k === ' ') return cb.again();
    if (k === 'm') return cb.mute();
    return;
  }
  // playing
  if (/^[a-z]$/.test(k)) {
    if (state.typed.length < 12) {
      state.typed += k;
      cb.keySound();
    }
    return;
  }
  if (k === 'backspace') {
    state.typed = state.typed.slice(0, -1);
    cb.keySound();
    return;
  }
  if (k === 'enter') return cb.submit();
  if (k === 'escape') {
    state.typed = '';
    return;
  }
  if (k === 'm') return cb.mute();
}

export function handleClick(state, x, y, cb) {
  for (const b of currentButtons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'start') return cb.start();
      if (b.id === 'howto') return cb.toggleHowto();
      if (b.id === 'submit') return cb.submit();
      if (b.id === 'clear') {
        state.typed = '';
        return;
      }
      if (b.id === 'again') return cb.again();
      if (b.id === 'title') return cb.title();
      if (b.id === 'mute') return cb.mute();
    }
  }
}
