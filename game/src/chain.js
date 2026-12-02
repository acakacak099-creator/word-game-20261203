// The chain game itself: state, rules, scoring. One job: decide what a
// typed word does to the game. No drawing, no input handling here.

import { isWord, startersFor, wordValue } from './words.js';
import { mulberry32 } from './random.js';

export const ROUND_SECONDS = 90;
export const MAX_STRIKES = 3;
export const MIN_WORD = 3;

export function multiplierFor(chainLength) {
  // Chain of 1 word plays at x1; each further link adds x0.5, capped at x5.
  return Math.min(1 + 0.5 * Math.max(0, chainLength - 1), 5);
}

export function makeGame({ seed = 7, roundSeconds = ROUND_SECONDS } = {}) {
  const rng = mulberry32(seed);
  const state = {
    screen: 'title', // 'title' | 'playing' | 'over'
    seed,
    roundSeconds,
    timeLeft: roundSeconds,
    chain: [], // played words, first is the seed word
    used: new Set(),
    typed: '',
    score: 0,
    strikes: 0,
    bestChain: 0,
    longestWord: '',
    wordsPlayed: 0,
    message: '', // feedback line: what the last word did
    messageKind: '', // 'good' | 'bad' | ''
    messageAge: 0, // ticks since the message appeared
    showHowto: true, // title screen: show the how-to-play panel
    lastGain: 0,
    shake: 0, // ticks of screen shake left (invalid word)
    flash: 0, // ticks of green flash left (valid word)
    tick: 0,
    overReason: '',
    rng,
  };
  return state;
}

export function requiredLetter(state) {
  if (state.chain.length === 0) return '';
  return state.chain[state.chain.length - 1].slice(-1);
}

export function startRound(state) {
  // Pick a seed word of 3+ letters; its last letter is the first requirement.
  const seeds = [
    'apple', 'river', 'garden', 'music', 'planet', 'forest', 'silver',
    'bridge', 'castle', 'window', 'rabbit', 'tiger', 'sunset', 'ocean',
    'mountain', 'dragon', 'puzzle', 'rocket', 'harbor', 'meadow',
  ];
  const seedWord = seeds[Math.floor(state.rng() * seeds.length)];
  state.chain = [seedWord];
  state.used = new Set([seedWord]);
  state.typed = '';
  state.score = 0;
  state.strikes = 0;
  state.bestChain = 1;
  state.longestWord = seedWord;
  state.wordsPlayed = 0;
  state.timeLeft = state.roundSeconds;
  state.message = `Seed word: ${seedWord.toUpperCase()} — play a word starting with "${seedWord.slice(-1).toUpperCase()}"!`;
  state.messageKind = 'good';
  state.messageAge = 0;
  state.screen = 'playing';
  state.tick = 0;
  state.overReason = '';
}

// Returns 'ok' | 'wrong-letter' | 'not-a-word' | 'too-short' | 'used'.
export function submitWord(state) {
  const word = state.typed.trim().toLowerCase();
  state.typed = '';
  if (word.length < MIN_WORD) return fail(state, 'too-short', `"${word.toUpperCase()}" is too short — words need 3+ letters.`);
  if (word[0] !== requiredLetter(state)) {
    return fail(state, 'wrong-letter', `"${word.toUpperCase()}" must start with "${requiredLetter(state).toUpperCase()}".`);
  }
  if (state.used.has(word)) {
    return fail(state, 'used', `"${word.toUpperCase()}" was already played.`);
  }
  if (!isWord(word)) {
    return fail(state, 'not-a-word', `"${word.toUpperCase()}" is not in the word list.`);
  }
  const mult = multiplierFor(state.chain.length);
  const gain = Math.round(wordValue(word) * mult);
  state.score += gain;
  state.lastGain = gain;
  state.chain.push(word);
  state.used.add(word);
  state.wordsPlayed += 1;
  state.bestChain = Math.max(state.bestChain, state.chain.length);
  if (word.length > state.longestWord.length) state.longestWord = word;
  state.message = `+${gain} — "${word.toUpperCase()}" ×${mult.toFixed(1)}!`;
  state.messageKind = 'good';
  state.messageAge = 0;
  state.flash = 12;
  return 'ok';
}

function fail(state, kind, text) {
  state.strikes += 1;
  state.message = text;
  state.messageKind = 'bad';
  state.messageAge = 0;
  state.shake = 10;
  if (state.strikes >= MAX_STRIKES) {
    endRound(state, 'Three strikes — the chain is broken!');
  }
  return kind;
}

export function endRound(state, reason) {
  state.screen = 'over';
  state.overReason = reason;
  state.message = '';
}

export function update(state, dtSeconds) {
  state.tick += 1;
  if (state.messageAge < 100000) state.messageAge += 1;
  if (state.shake > 0) state.shake -= 1;
  if (state.flash > 0) state.flash -= 1;
  if (state.screen !== 'playing') return;
  state.timeLeft -= dtSeconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endRound(state, "Time's up!");
  }
}

// The demo autopilot: pick a legal word for the required letter.
export function demoPick(state) {
  const letter = requiredLetter(state);
  const options = startersFor(letter).filter((w) => w.length >= MIN_WORD && !state.used.has(w));
  if (options.length === 0) return null;
  return options[Math.floor(state.rng() * options.length)];
}

export function ratingFor(score, bestChain) {
  if (score >= 2000) return 'WORDSMITH SUPREME!';
  if (score >= 1200) return 'CHAIN CHAMPION!';
  if (score >= 700) return 'WORD WEAVER!';
  if (score >= 350) return 'SOLID LINKER!';
  if (bestChain >= 6) return 'CHAIN BUILDER!';
  return 'WARMING UP — WEAVE AGAIN!';
}
