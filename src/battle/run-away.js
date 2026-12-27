// The RUN button, and Esc: the "Run away?" box.
import { now } from './now.js';
import { isHeld, hold, cancelBattle } from './waits.js';
import { focusAnswer } from './answer.js';
import { $, escapeHtml } from '../ui/dom.js';
import { button } from '../ui/button.js';

let canRun = false; // only while the battle is still being fought
export const allowRunning = (on) => { canRun = on; };

const box = $('#run-box');

/** Opens the box. STAY is selected, so a stray Enter keeps fighting. */
function askToRun() {
  if (!canRun || isHeld()) return;
  hold(true);
  box.innerHTML = `<p>Run away from ${escapeHtml(now.boss.name)}?</p><p class="dim">This fight won't be saved. Next time starts fresh.</p><nav class="menu"></nav>`;
  box.querySelector('.menu').append(button('STAY', stay), button('RUN AWAY', run));
  box.hidden = false;
  box.querySelector('button').focus();
}
function close() {
  box.hidden = true;
  hold(false);
}
function stay() {
  close();
  focusAnswer();
}
function run() {
  close();
  canRun = false;
  cancelBattle();
}

box.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Escape') { e.preventDefault(); stay(); }
  if (['ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
    e.preventDefault();
    [...box.querySelectorAll('button')].find((b) => b !== document.activeElement).focus();
  }
  if (e.key === 'Enter' && e.repeat) e.preventDefault();
});
$('#flee').addEventListener('click', askToRun);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat) askToRun(); });
// A click beside the box must not leave the keys with nothing to press.
addEventListener('click', () => { if (isHeld() && !box.contains(document.activeElement)) box.querySelector('button').focus(); });
