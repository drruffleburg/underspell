// What the pet screens share: what he has, the pictures, and a screen of cards
// that the arrow keys move around on.
import { openScreen } from './menu.js';
import { emptyPets, eggChoices, eggCost, incubatorLevel, incubatorOf, isReady, startPets } from '../engine/pets.js';
import { loadBattles, loadOldPets, loadPets, loadProgress, savePets } from '../engine/storage.js';
import { game } from '../game.js';
import { button } from '../ui/button.js';
import { escapeHtml } from '../ui/dom.js';

export const myPets = () => loadPets() ?? emptyPets();

/** Called when the game starts. The first time, it saves what he starts with. */
export function preparePets() {
  if (!loadPets()) savePets(startPets({ old: loadOldPets(), lists: game.weeks, battles: loadBattles() }, game.pets));
}

// ------------------------------------------------------------- pictures and words
export const petArt = (pet, look = 'idle') => `<img alt="" src="assets/pets/${pet.id}/${look}.png">`;
export const eggArt = (art, look = 'whole') => `<img alt="" src="assets/eggs/${art}/${look}.png">`;
export const coloured = ({ name, color }) => `<span style="color:${color}">${escapeHtml(name)}</span>`;
export const typesHtml = (pet) => pet.types.map((t) => coloured({ name: t.name, color: t.colors[0] })).join(' + ');
/** His own name for a pet, or the one it came with. */
export const nameOf = (pet, state) => state.pets[pet.id]?.name ?? pet.name;
export const shortName = (tower) => tower.name.replace('TOWER OF ', '');
export const some = (n, thing) => `${n} ${thing}${n === 1 ? '' : 's'}`;

/** An egg cracks when it is half warm. */
const lookOf = (points, cost) => (points >= cost ? 'hatching' : points * 2 >= cost ? 'cracked' : 'whole');

/** An incubator, its egg behind the glass and its gauge. A scale of 1 draws it 64 wide. */
export const incubatorArt = ({ machine, egg, points = 0, cost = 1 }, scale) => `<span class="incubator" style="--px:${scale}px">${egg ? eggArt(egg, lookOf(points, cost)) : ''}
  <img alt="" src="assets/incubators/${machine}.png"><i style="--fill:${Math.min(1, points / cost)}"></i></span>`;

/** Everything about a tower's incubator that a screen needs to show it. */
export function incubatorView(tower, state = myPets(), progress = loadProgress()) {
  const set = incubatorOf(state, tower, progress, game.pets), level = incubatorLevel(tower, progress, game.pets);
  const choices = eggChoices(state, tower, progress, game.pets);
  const egg = set.egg && choices[set.egg - 1], cost = set.egg && eggCost(tower, set.egg, game.pets);
  return {
    set, level, choices, egg, cost,
    name: game.pets.incubators[level - 1],
    ready: isReady(set, tower, game.pets),
    /** The eggs he could put in now. */
    pickable: choices.filter((e) => e.open && e.left),
    art: { machine: level, egg: egg?.art, points: set.points, cost },
  };
}

// ------------------------------------------------------------- the screen
/** Focuses the nearest button in the direction of an arrow key, wherever it is on the screen. */
function moveTowards(root, [dx, dy]) {
  const centre = (el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const [x, y] = centre(document.activeElement);
  let nearest = null, shortest = Infinity;
  for (const b of root.querySelectorAll('button:not(:disabled)')) {
    const [bx, by] = centre(b), ahead = (bx - x) * dx + (by - y) * dy, aside = Math.abs((bx - x) * dy) + Math.abs((by - y) * dx);
    if (ahead < 4 || ahead + aside * 2.5 >= shortest) continue;
    [nearest, shortest] = [b, ahead + aside * 2.5];
  }
  nearest?.focus();
}
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * Groups of cards to choose from, a line or two about the selected one, and
 * buttons below. Arrow keys move, Enter chooses.
 *   groups    [{ cls, cards }], and each card is
 *             { html, label, cls, about, selected, choose(card's button, about box) }
 *   buttons   [label, action], besides BACK
 */
export function cardScreen({ cls, heading, note, groups, buttons = [], back }) {
  const screen = openScreen(`<div class="pets ${cls}">
      <h2>${heading}</h2>
      <p class="dim">${note}</p>
      ${groups.map((g) => `<nav class="cards ${g.cls}"></nav>`).join('')}
      <div class="about"></div>
      <nav class="menu"></nav>
    </div>`, back);
  const root = screen.querySelector('.pets'), about = screen.querySelector('.about');
  groups.forEach(({ cards }, i) => {
    for (const card of cards) {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: `card ${card.cls ?? ''}`, innerHTML: card.html, ariaLabel: card.label });
      b.onfocus = () => { about.innerHTML = card.about; };
      b.onclick = () => card.choose?.(b, about); // each makes its own sound
      if (card.selected) b.dataset.default = '';
      root.querySelectorAll('.cards')[i].append(b);
    }
  });
  root.querySelector('.menu').append(...[...buttons, ['BACK', back]].map(([label, action]) => button(label, action)));
  root.onkeydown = (e) => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
    if (!ARROWS[e.key]) return;
    e.preventDefault();
    moveTowards(root, ARROWS[e.key]);
  };
  (root.querySelector('[data-default]') ?? root.querySelector('.card')).focus();
}
