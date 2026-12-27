// The answer box and the HEAR IT button, for spelling and math battles.
import { isHeld, isCancelled, sleep, whenCancelled } from './waits.js';
import { $, calm, restartAnimation } from '../ui/dom.js';
import { sfx, playClip, stopClip } from '../ui/sound.js';

const stage = $('#stage'), row = $('#answer-row'), input = $('#answer'), hearButton = $('#replay');

// ------------------------------------------------------------- hearing the word
let clip = null; // what HEAR IT plays; null when there is no question
export function setClip(url) { clip = url; }

let hearings = 0;
export function hear() {
  if (!clip) return;
  const mine = ++hearings;
  hearButton.classList.add('on');
  playClip(clip).then(() => { if (mine === hearings) hearButton.classList.remove('on'); });
  focusAnswer();
}
hearButton.addEventListener('click', hear);
addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && clip) { e.preventDefault(); if (!e.repeat) hear(); }
});

/** The question is over: nothing left to hear. */
export function dropClip() {
  clip = null;
  stopClip();
}

// ------------------------------------------------------------- answering
/** Puts the cursor back in the answer box, if there is something to answer. */
export function focusAnswer() { if (!input.disabled && !isHeld()) input.focus(); }
addEventListener('focus', focusAnswer);
stage.addEventListener('click', focusAnswer);
input.addEventListener('input', () => sfx.key());
// A held Enter key must not submit the next answer.
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });

export const showAnswerBox = (on) => { row.hidden = !on; };
export function clearAnswer() { input.value = ''; }
/** Nothing more to answer: the battle was left in the middle of a question. */
export function closeAnswerBox() {
  row.hidden = true;
  clearAnswer();
  input.disabled = true;
}

/** Opens the answer box and resolves with what was typed. Blank answers don't count. */
export function ask() {
  clearAnswer();
  input.disabled = false;
  focusAnswer();
  return new Promise((resolve, reject) => {
    whenCancelled(reject);
    row.onsubmit = (e) => {
      e.preventDefault();
      if (input.disabled || isHeld() || isCancelled()) return;
      if (!input.value.trim()) { restartAnimation(input, 'nudge'); return; }
      input.disabled = true;
      stopClip();
      resolve(input.value);
    };
  });
}

/** The letters he typed fly up and hit the boss one after another. */
export async function throwLetters(word) {
  clearAnswer();
  if (calm) return;
  await Promise.all([...word].map((ch, i) => {
    const left = 52 + i * 22;
    return fly(ch, i, { left: `${left}px`, top: '360px' }, { x: 310 - left, y: -235, spread: 70, delay: i * 55, ms: 380, sound: true });
  }));
}

/** Letter number i appears where `style` says, waits, then flies (x, y) from there, give or take `spread`. */
export async function fly(ch, i, style, { x, y, spread, delay, ms, sound = false }) {
  const el = Object.assign(document.createElement('span'), { className: 'fly', textContent: ch });
  Object.assign(el.style, style);
  stage.append(el);
  await sleep(delay);
  if (sound) sfx.letter(i);
  const dx = x + (Math.random() - 0.5) * spread;
  el.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${y}px) rotate(${i % 2 ? 200 : -200}deg) scale(.7)` }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
  await sleep(ms);
  el.remove();
}
