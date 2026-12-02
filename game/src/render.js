// All drawing on the 1280x800 canvas. One job: paint the current screen.
// Also publishes the clickable button rectangles for input.js.

import { LETTER_VALUES } from './words.js';
import { multiplierFor, ratingFor, requiredLetter } from './chain.js';
import { isMuted } from './audio.js';

export const W = 1280;
export const H = 800;

export const currentButtons = [];

const INK = '#1d2b2a';
const CREAM = '#f7f1de';
const PAPER = '#fbf6e7';
const AMBER = '#f2a541';
const TEAL = '#0e2a2b';
const TEAL2 = '#123f3a';
const GREEN = '#3fae6a';
const RED = '#e05252';
const MUTED = '#8fa8a0';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, id, x, y, w, h, label, opts = {}) {
  const { fill = AMBER, ink = INK, font = 'bold 24px "Trebuchet MS", Verdana, sans-serif' } = opts;
  currentButtons.push({ id, x, y, w, h });
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function tile(ctx, x, y, size, letter, opts = {}) {
  const { fill = PAPER, ink = INK, font = `bold ${Math.round(size * 0.62)}px "Trebuchet MS", Verdana, sans-serif` } = opts;
  ctx.fillStyle = fill;
  rr(ctx, x, y, size, size, 8);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, x + size / 2, y + size / 2 + 1);
}

function bg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, TEAL2);
  g.addColorStop(1, TEAL);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint dotted texture
  ctx.fillStyle = 'rgba(247,241,222,0.04)';
  for (let x = 24; x < W; x += 64) {
    for (let y = 24; y < H; y += 64) {
      ctx.fillRect(x, y, 3, 3);
    }
  }
}

function muteButton(ctx) {
  button(ctx, 'mute', W - 64, 16, 48, 36, isMuted() ? 'MUTE' : 'SOUND', {
    fill: 'rgba(247,241,222,0.14)',
    ink: CREAM,
    font: 'bold 13px "Trebuchet MS", Verdana, sans-serif',
  });
}

function drawTitle(ctx, state) {
  bg(ctx);
  muteButton(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 84px Georgia, "Times New Roman", serif';
  ctx.fillText('WORDWEAVE', W / 2, 108);
  ctx.fillStyle = AMBER;
  ctx.fillRect(W / 2 - 130, 132, 260, 5);
  ctx.fillStyle = MUTED;
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('T H E   L A S T - L E T T E R   C H A I N   G A M E', W / 2, 168);

  // How-to panel
  if (state.showHowto) {
    ctx.fillStyle = PAPER;
    rr(ctx, 290, 200, 700, 330, 16);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px Georgia, "Times New Roman", serif';
    ctx.fillText('HOW TO PLAY', 322, 240);
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#33413f';
    ctx.fillText('1 · Each new word must start with the last letter of the one before it.', 322, 282);
    ctx.fillText('2 · Longer chains pay a bigger multiplier — up to ×5. Rare letters pay more.', 322, 314);
    ctx.fillText('3 · 90 seconds on the clock. Three wrong words end the round early.', 322, 346);
    // Example chain
    ctx.fillStyle = INK;
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('APPLE', 322, 408);
    ctx.fillStyle = AMBER;
    ctx.fillText('→', 448, 408);
    ctx.fillStyle = INK;
    ctx.fillText('EAGLE', 478, 408);
    ctx.fillStyle = AMBER;
    ctx.fillText('→', 590, 408);
    ctx.fillStyle = INK;
    ctx.fillText('ELEPHANT', 620, 408);
    ctx.fillStyle = AMBER;
    ctx.fillText('→', 786, 408);
    ctx.fillStyle = INK;
    ctx.fillText('TIGER', 816, 408);
    ctx.fillStyle = '#33413f';
    ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('…keep the chain alive. Every link is worth more than the last.', 322, 452);
    ctx.fillStyle = MUTED;
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Type letters · Enter plays the word · Backspace deletes · M mutes', W / 2, 500);
  } else {
    ctx.fillStyle = PAPER;
    rr(ctx, 290, 200, 700, 120, 16);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px Georgia, "Times New Roman", serif';
    ctx.fillText('HOW TO PLAY', 322, 240);
    ctx.fillStyle = '#33413f';
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Chain words: each starts with the last letter of the one before.', 322, 282);
  }

  button(ctx, 'start', W / 2 - 170, 566, 340, 62, '▶  START — 90 SECONDS');
  button(ctx, 'howto', W / 2 - 90, 648, 180, 40, state.showHowto ? 'HIDE HOW-TO' : 'SHOW HOW-TO', {
    fill: 'rgba(247,241,222,0.14)',
    ink: CREAM,
    font: 'bold 16px "Trebuchet MS", Verdana, sans-serif',
  });
  ctx.fillStyle = MUTED;
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A complete word game — no install, no network, just letters.', W / 2, 716);
}

function drawPlaying(ctx, state) {
  bg(ctx);
  muteButton(ctx);
  const mult = multiplierFor(state.chain.length);
  const secs = Math.ceil(state.timeLeft);

  // Top bar
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, W, 84);
  ctx.textAlign = 'left';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 28px Georgia, "Times New Roman", serif';
  ctx.fillText('WORDWEAVE', 32, 54);
  // Timer, centre
  ctx.textAlign = 'center';
  ctx.fillStyle = secs <= 15 ? RED : CREAM;
  ctx.font = 'bold 46px "Trebuchet MS", Verdana, sans-serif';
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  ctx.fillText(`${mm}:${ss}`, W / 2, 58);
  ctx.fillStyle = MUTED;
  ctx.font = '14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('TIME LEFT', W / 2, 78);
  // Score, right
  ctx.textAlign = 'right';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`SCORE ${state.score}`, W - 96, 44);
  ctx.fillStyle = AMBER;
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`×${mult.toFixed(1)} MULTIPLIER`, W - 96, 72);
  // Strikes
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(W - 96 - i * 30, 96, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < 3 - state.strikes ? RED : 'rgba(247,241,222,0.25)';
    ctx.fill();
  }
  ctx.fillStyle = MUTED;
  ctx.font = '13px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('STRIKES', W - 96 - 96, 100);

  // Rules strip
  ctx.textAlign = 'center';
  ctx.fillStyle = MUTED;
  ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Type a word starting with the last letter  •  Longer chain = bigger ×  •  Rare letters score more  •  3 wrong words end the round', W / 2, 128);

  // Chain panel (left)
  ctx.fillStyle = 'rgba(251,246,231,0.96)';
  rr(ctx, 32, 140, 368, 560, 14);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, "Times New Roman", serif';
  ctx.fillText(`CHAIN — ${state.chain.length} LINK${state.chain.length === 1 ? '' : 'S'}`, 56, 178);
  ctx.fillStyle = '#33413f';
  ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
  const shown = state.chain.slice(-9);
  shown.forEach((w, i) => {
    const y = 214 + i * 46;
    const isLast = i === shown.length - 1;
    if (isLast) {
      ctx.fillStyle = AMBER;
      rr(ctx, 48, y - 26, 336, 38, 8);
      ctx.fill();
      ctx.fillStyle = INK;
    } else {
      ctx.fillStyle = '#33413f';
    }
    ctx.font = `bold ${isLast ? 24 : 21}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.fillText(w.toUpperCase(), 60, y);
    ctx.fillStyle = isLast ? INK : MUTED;
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`ends in ${w.slice(-1).toUpperCase()}`, 372, y);
    ctx.textAlign = 'left';
  });
  if (state.chain.length === 1) {
    ctx.fillStyle = MUTED;
    ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Your first link is the seed word.', 56, 260);
    ctx.fillText('Play a word starting with its', 56, 288);
    ctx.fillText('last letter to grow the chain.', 56, 316);
  }

  // Centre: required letter + typed word
  const cx = 640;
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PLAY A WORD STARTING WITH', cx, 176);
  const letter = requiredLetter(state);
  tile(ctx, cx - 60, 196, 120, letter.toUpperCase(), { fill: AMBER, font: 'bold 84px Georgia, "Times New Roman", serif' });
  // Typed word tiles
  const typed = state.typed.toUpperCase();
  const size = 54;
  const gap = 8;
  const total = typed.length * (size + gap) - gap;
  let tx = cx - total / 2;
  for (let i = 0; i < typed.length; i++) {
    tile(ctx, tx, 348, size, typed[i]);
    tx += size + gap;
  }
  if (typed.length === 0) {
    ctx.fillStyle = 'rgba(247,241,222,0.45)';
    ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
    ctx.fillText('type your word…', cx, 384);
  }
  // Underline for typing area
  ctx.strokeStyle = 'rgba(247,241,222,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 190, 420);
  ctx.lineTo(cx + 190, 420);
  ctx.stroke();
  // Feedback message
  if (state.message) {
    ctx.fillStyle = state.messageKind === 'bad' ? RED : GREEN;
    ctx.font = 'bold 21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(state.message, cx, 462);
  }
  button(ctx, 'submit', cx - 190, 496, 180, 52, 'PLAY WORD ↵');
  button(ctx, 'clear', cx + 10, 496, 180, 52, 'CLEAR', {
    fill: 'rgba(247,241,222,0.14)',
    ink: CREAM,
  });
  ctx.fillStyle = MUTED;
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Enter plays the word · Backspace deletes · Esc clears', cx, 586);

  // Right panel: letter values + stats
  ctx.fillStyle = 'rgba(251,246,231,0.96)';
  rr(ctx, 880, 140, 368, 560, 14);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, "Times New Roman", serif';
  ctx.fillText('LETTER VALUES', 904, 178);
  const groups = [
    ['1 pt', 'A E I O N R T L S U'],
    ['2 pt', 'D G'],
    ['3 pt', 'B C M P'],
    ['4 pt', 'F H V W Y'],
    ['5 pt', 'K'],
    ['8 pt', 'J X'],
    ['10 pt', 'Q Z'],
  ];
  ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
  groups.forEach(([pts, letters], i) => {
    const y = 214 + i * 40;
    ctx.fillStyle = AMBER;
    ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(pts, 904, y);
    ctx.fillStyle = '#33413f';
    ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(letters, 980, y);
  });
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px Georgia, "Times New Roman", serif';
  ctx.fillText('ROUND STATS', 904, 520);
  ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#33413f';
  ctx.fillText(`Words played: ${state.wordsPlayed}`, 904, 556);
  ctx.fillText(`Best chain: ${state.bestChain} link${state.bestChain === 1 ? '' : 's'}`, 904, 588);
  ctx.fillText(`Longest word: ${state.longestWord.toUpperCase()}`, 904, 620);
  ctx.fillText(`Last gain: +${state.lastGain}`, 904, 652);

  // Bottom hint
  ctx.fillStyle = MUTED;
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Wordweave — every word must be in the list, 3+ letters, and start with the last letter of the chain.', W / 2, 736);
}

function drawOver(ctx, state) {
  bg(ctx);
  ctx.fillStyle = 'rgba(14,42,43,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  rr(ctx, 340, 110, 600, 560, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 44px Georgia, "Times New Roman", serif';
  ctx.fillText(state.overReason || "TIME'S UP!", W / 2, 186);
  ctx.fillStyle = MUTED;
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('F I N A L   S C O R E', W / 2, 232);
  ctx.fillStyle = INK;
  ctx.font = 'bold 92px Georgia, "Times New Roman", serif';
  ctx.fillText(String(state.score), W / 2, 330);
  ctx.fillStyle = AMBER;
  ctx.font = 'bold 28px Georgia, "Times New Roman", serif';
  ctx.fillText(ratingFor(state.score, state.bestChain), W / 2, 388);
  ctx.fillStyle = '#33413f';
  ctx.font = '21px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Words played: ${state.wordsPlayed}`, W / 2, 440);
  ctx.fillText(`Best chain: ${state.bestChain} link${state.bestChain === 1 ? '' : 's'}`, W / 2, 474);
  ctx.fillText(`Longest word: ${state.longestWord.toUpperCase()}`, W / 2, 508);
  ctx.fillText(`Seed word was: ${state.chain[0].toUpperCase()}`, W / 2, 542);
  button(ctx, 'again', W / 2 - 190, 580, 180, 54, 'PLAY AGAIN');
  button(ctx, 'title', W / 2 + 10, 580, 180, 54, 'TITLE', {
    fill: 'rgba(29,43,42,0.12)',
    ink: INK,
  });
  ctx.fillStyle = MUTED;
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Enter plays again · the chain resets with a new seed word', W / 2, 650);
}

export function render(ctx, state) {
  currentButtons.length = 0;
  ctx.save();
  if (state.shake > 0) {
    const dx = Math.sin(state.tick * 2.7) * 6;
    const dy = Math.cos(state.tick * 3.1) * 4;
    ctx.translate(dx, dy);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'playing') drawPlaying(ctx, state);
  else drawOver(ctx, state);
  ctx.restore();
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(63,174,106,${0.12 * (state.flash / 12)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
