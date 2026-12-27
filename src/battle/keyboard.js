// The small keyboard (or number keypad) under the line in a typing battle. It
// lights the next key, names the finger, and flashes what was pressed.
import { now } from './now.js';
import { keyFor, padKeyFor } from '../challenges/typing.js';
import { $, escapeHtml, restartAnimation } from '../ui/dom.js';

const board = $('#keyboard');
export const showKeyboard = (on) => { board.hidden = !on; };

/** Which key, Shift and finger make a character, on this battle's keyboard. */
export const keyOf = (ch) => (now.setup.typing.pad ? padKeyFor(ch) : keyFor(ch));

// ------------------------------------------------------------- drawing it
/** One key. id is what keyOf() calls it. Keys not taught yet are dark. */
const keyHtml = (id, label, kind, taught) => `<div class="k ${kind} ${taught ? '' : 'off'}" data-key="${escapeHtml(id)}">${escapeHtml(label)}</div>`;

const ROWS = ['qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./'];

/** F and J have bumps. */
function keyboardHtml(taught) {
  const key = (k) => keyHtml(k, k.toUpperCase(), k === 'f' || k === 'j' ? 'bump' : '', taught.has(k));
  const shift = (side) => keyHtml(`${side} shift`, 'SHIFT', 'wide', taught.has('shift'));
  const row = (indent, keys) => `<div class="row" style="margin-left:${indent}px">${keys}</div>`;
  const [top, home, bottom] = ROWS.map((keys) => [...keys].map(key).join(''));
  return `
    ${row(62, top)}
    ${row(72, home)}
    ${row(28, shift('left') + bottom + shift('right'))}
    ${row(178, keyHtml(' ', '', 'space', taught.has(' ')))}`;
}

const PAD_KEYS = ['lock', '/', '*', '-', '7', '8', '9', '+', '4', '5', '6', '1', '2', '3', '\n', '0', '.'];
const PAD_LABELS = { '\n': 'ENTER', lock: 'NUM' };
const PAD_KINDS = { 5: 'bump', '+': 'tall', '\n': 'tall enter', 0: 'wide', lock: 'lock' };

/** The number keypad, for ten-key towers. 5 has the bump. Enter is always lit. */
const padHtml = (taught) => `<div class="pad">${PAD_KEYS.map((k) => keyHtml(k, PAD_LABELS[k] ?? k, PAD_KINDS[k] ?? '', k === '\n' || taught.has(k))).join('')}</div>
    <p class="pad-note">No keypad? The number row and the big Enter work too.</p>`;

export function drawKeyboard({ pad, taught }) {
  board.innerHTML = `${pad ? padHtml(taught) : keyboardHtml(taught)}
    <span id="finger"></span>`;
}

// ------------------------------------------------------------- lighting it
const keyEl = (id) => board.querySelector(`[data-key="${CSS.escape(id)}"]`);

/** Lights these keys, and only these, and says which fingers press them. */
export function lightKeys(ids, fingers) {
  for (const el of board.querySelectorAll('.next')) el.classList.remove('next');
  for (const id of ids) keyEl(id)?.classList.add('next');
  const finger = $('#finger');
  if (finger) finger.textContent = fingers.toUpperCase();
}
export const lightNone = () => lightKeys([], '');
/** Lights the key (and Shift) that makes a character. */
export function lightFor(ch) {
  const { key, shiftKey, finger } = keyOf(ch);
  lightKeys(shiftKey ? [key, shiftKey] : [key], finger ?? '');
}

/** Flashes the key that makes a character. cls: 'down' or 'bad'. */
export function flashKey(ch, cls) {
  const el = keyEl(keyOf(ch).key);
  if (!el) return;
  restartAnimation(el, cls);
  setTimeout(() => el.classList.remove(cls), 160);
}

// ------------------------------------------------------------- shift
let held = null;
/** Which Shift is held ('left shift' or 'right shift'), to suggest the other hand's. */
export const shiftHeld = () => held;
addEventListener('keydown', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') held = e.code === 'ShiftLeft' ? 'left shift' : 'right shift'; }, true);
addEventListener('keyup', (e) => { if (e.key === 'Shift') held = null; }, true);
addEventListener('blur', () => { held = null; });
