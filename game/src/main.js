// Boot and the fixed-timestep loop. One job: run the game at 60 ticks a
// second (setTimeout, so headless virtual time advances it too), wire input
// to the chain logic, and drive the demo autopilot for staged screenshots.
//
// URL params:
//   ?demo=1        autopilot plays legal words by itself
//   ?seed=N        RNG seed (default 7) — staged shots are reproducible
//   ?round=N       round length in seconds (default 90)

import { makeGame, startRound, submitWord, update, demoPick, endRound } from './chain.js';
import { render, W, H } from './render.js';
import { handleKey, handleClick } from './input.js';
import { keySound, goodSound, badSound, endSound, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const DEMO = params.get('demo') === '1';
const SEED = Number(params.get('seed') ?? 7) || 7;
const ROUND = Math.max(5, Number(params.get('round') ?? 90) || 90);

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = makeGame({ seed: SEED, roundSeconds: ROUND });

// Demo autopilot state: type one word, letter by letter, then submit.
const demo = {
  word: '',
  at: 0, // next letter index to type
  wait: 0, // ticks until the next keystroke
  nextWordIn: 30, // ticks until a new word is picked
};

const cb = {
  keySound,
  start() {
    startRound(state);
    goodSound();
  },
  submit() {
    if (state.screen !== 'playing') return;
    const before = state.score;
    const result = submitWord(state);
    if (result === 'ok' && state.score > before) goodSound();
    else if (result !== 'ok') badSound();
    if (state.screen === 'over') endSound();
  },
  again() {
    startRound(state);
    goodSound();
  },
  title() {
    state.screen = 'title';
    state.typed = '';
  },
  toggleHowto() {
    state.showHowto = !state.showHowto;
  },
  mute() {
    toggleMute();
  },
};

function demoStep() {
  if (!DEMO || state.screen !== 'playing') return;
  if (demo.nextWordIn > 0) {
    demo.nextWordIn -= 1;
    return;
  }
  if (demo.word === '') {
    const w = demoPick(state);
    if (!w) {
      // No legal word for this letter (should not happen with this list):
      // end the round rather than stall.
      endRound(state, 'The chain ran out of words!');
      return;
    }
    demo.word = w;
    demo.at = 0;
    demo.wait = 0;
  }
  if (demo.wait > 0) {
    demo.wait -= 1;
    return;
  }
  if (demo.at < demo.word.length) {
    state.typed += demo.word[demo.at];
    demo.at += 1;
    demo.wait = 5; // ~12 letters a second
    keySound();
    return;
  }
  // Word fully typed: submit it, then pause before the next one.
  cb.submit();
  demo.word = '';
  demo.nextWordIn = 55; // ~0.9 s between words
}

const DT = 1 / 60;
function tick() {
  demoStep();
  update(state, DT);
  render(ctx, state);
  setTimeout(tick, 16);
}

document.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  handleKey(state, e.key, cb);
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * W;
  const y = ((e.clientY - rect.top) / rect.height) * H;
  handleClick(state, x, y, cb);
});

// Expose the state for smoke tests and debugging.
window.__wordweave = state;

if (DEMO) {
  startRound(state);
}

tick();
