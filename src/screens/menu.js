// What every menu screen shares: putting it up, its buttons, and Esc to go back.
import { $ } from '../ui/dom.js';
import { button } from '../ui/button.js';
import { showBoss } from '../ui/scene.js';
import { sfx, TRACKS } from '../ui/sound.js';
import { setMusic } from '../ui/switches.js';

const screen = $('#screen');

let goBack = null; // where Esc leads; null means there is nowhere to go back to
let latest = 0; // counts up with every screen shown or asked for

/**
 * For anything that has to load before it shows: call this first. Afterwards,
 * the function it returns says whether to go on: false if the player has gone
 * somewhere else, or asked for something else, in the meantime.
 */
export function claimScreen() {
  const mine = ++latest;
  return () => mine === latest;
}

/** Puts up a screen, and returns its element. Esc runs back. Every menu plays the lobby theme. */
export function openScreen(html, back, track = TRACKS.lobby) {
  latest++;
  goBack = back;
  $('#battle').hidden = true;
  showBoss(false);
  screen.hidden = false;
  setMusic(track);
  screen.innerHTML = html;
  return screen;
}

/** Moves the selection along a row of buttons, around the ends. */
export function moveAlong(buttons, step) {
  const all = [...buttons];
  all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
}

const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * A screen with a row of buttons: [label, action] each. Arrow keys move, Enter
 * chooses, and `selected` is where it starts. tall stacks them. Esc runs back,
 * or the BACK button if there is one.
 */
export function show(html, buttons, { tall = false, selected = 0, back = buttons.find(([label]) => label === 'BACK')?.[1] ?? null } = {}) {
  openScreen(`${html}<nav class="menu ${tall ? 'tall' : ''}"></nav>`, back);
  const menu = screen.querySelector('.menu');
  menu.append(...buttons.map(([label, action]) => button(label, action)));
  menu.onkeydown = (e) => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
    if (!STEPS[e.key]) return;
    e.preventDefault();
    moveAlong(menu.children, STEPS[e.key]);
  };
  menu.children[selected].focus();
}

addEventListener('keydown', (e) => {
  if (screen.hidden) return;
  if (e.key === 'Escape' && !e.repeat && goBack) {
    e.preventDefault();
    sfx.select();
    goBack();
  }
  // If nothing is selected (say, after a click on empty space), any menu key selects the first button.
  if (/^(Enter|Arrow)/.test(e.key) && !screen.contains(document.activeElement)) {
    e.preventDefault();
    screen.querySelector('[data-default], .menu button')?.focus();
  }
});
