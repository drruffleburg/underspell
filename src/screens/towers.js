// Mastery towers: picking a kind, a tower, then a floor.
import { floorPay } from './hatch-points.js';
import { moveAlong, openScreen, show } from './menu.js';
import { factsDue, mathButtons } from './math-tools.js';
import { play } from './results.js';
import { title } from './title.js';
import { isExploring, towerRoom } from './underworld.js';
import { KINDS } from '../battle/fight.js';
import { countCleared, highestUnlocked, isUnlocked } from '../engine/towers.js';
import { loadProgress } from '../engine/storage.js';
import { loadBoss, towersOf } from '../game.js';
import { button } from '../ui/button.js';
import { bossPicture, escapeHtml, starText } from '../ui/dom.js';

const ABOUT = {
  spelling: 'Pick a tower, then climb it one floor at a time.<br>Each floor opens when you beat the one below it.',
  typing: 'Learn to type without looking, a few keys at a time.<br>No clock: careful beats quick.',
  math: 'Each floor teaches one trick for a set of facts.<br>No clock: think it through, then answer.',
};
const LIST_KINDS = Object.keys(ABOUT);

/** Spelling, typing or math? The kind given is selected. */
export function towers(kind = 'spelling') {
  show(`<div class="towers"><h2>MASTERY TOWERS</h2><p class="dim">Spelling towers climb through words.<br>Typing towers teach your fingers the keys.<br>Math towers make number facts automatic.</p>
      </div>`,
  [...LIST_KINDS.map((k) => [k.toUpperCase(), () => towerList(k)]), ['BACK', title]], { tall: true, selected: LIST_KINDS.indexOf(kind) });
}

function towerList(kind) {
  const progress = loadProgress();
  const buttons = towersOf(kind).map((t) => [`${t.name} (${t.grade})  ${countCleared(t, progress[t.id] ?? {})}/${t.floors.length}`, () => towerScreen(t)]);
  show(`<div class="towers"><h2>${kind.toUpperCase()} TOWERS</h2><p class="dim">${ABOUT[kind]}</p>
      </div>`,
  [...buttons, ['BACK', () => towers(kind)]], { tall: true });
}

/** Battles a floor. preview: opened from review.html, so a win isn't saved to the tower. */
export function startFloor(tower, index, preview = false) {
  const floor = tower.floors[index];
  play({
    kind: tower.kind,
    ...KINDS[tower.kind].floor(tower, index),
    bossId: floor.boss,
    label: `${tower.kind === 'math' ? tower.name : tower.id.toUpperCase()} floor ${index + 1}: ${floor.name}`,
    tower,
    index,
    preview,
    back: () => towerScreen(tower, index),
    retry: () => startFloor(tower, index, preview),
  });
}

/**
 * The floors, bottom to top. Locked floors can't be chosen. Selects the floor
 * given, or the highest one open. While he wanders the Underworld, "the tower"
 * is the tower itself: back to the floor's room, or the lobby.
 */
export function towerScreen(tower, focus = null) {
  if (isExploring()) return towerRoom(tower, focus ?? -1, focus === null ? 'board' : 'boss');
  const progress = loadProgress()[tower.id] ?? {};
  const selected = focus ?? highestUnlocked(tower, progress);
  const leave = () => towerList(tower.kind);
  const due = tower.kind === 'math' && factsDue(tower, progress);
  const screen = openScreen(`<div class="tower">
      <h2>${escapeHtml(tower.name)}</h2>
      <p class="dim">${escapeHtml(tower.grade)}  ·  ${countCleared(tower, progress)} of ${tower.floors.length} floors cleared${due ? `  ·  <span class="due">${due}</span>` : ''}</p>
      <nav class="floors"></nav>
      <aside class="floor-info"></aside>
      <nav class="menu"></nav>
    </div>`, leave);
  const floors = screen.querySelector('.floors'), info = screen.querySelector('.floor-info'), menu = screen.querySelector('.menu');

  const pay = floorPay(tower);
  tower.floors.forEach((floor, i) => {
    const open = isUnlocked(tower, progress, i), done = progress[floor.id];
    const b = button('', () => startFloor(tower, i), { disabled: !open });
    b.innerHTML = `<span class="num">${i + 1}</span>${open
      ? `<span class="name">${escapeHtml(floor.name)}</span><span class="stars">${done ? starText(done.stars) : 'NEW'}</span>`
      : '<span class="name">· · · locked · · ·</span>'}`;
    b.onfocus = () => showFloorInfo(info, floor, i, done, pay(i));
    if (i === selected) b.dataset.default = '';
    floors.prepend(b); // floor 1 at the bottom
  });
  const extras = tower.kind === 'math' ? mathButtons(tower, progress) : [];
  menu.append(...[...extras, ['BACK', leave]].map(([label, action]) => button(label, action)));

  // Up and down go through the floors, then the buttons below; left and right move along the buttons.
  screen.querySelector('.tower').onkeydown = (e) => {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (side && menu.contains(document.activeElement)) {
      e.preventDefault();
      moveAlong(menu.children, side);
    }
    if (!step) return;
    e.preventDefault();
    const all = [...screen.querySelectorAll('.floors button:not(:disabled), .menu button')];
    all[all.indexOf(document.activeElement) + step]?.focus();
  };
  const start = floors.querySelector('[data-default]');
  start.focus();
  start.scrollIntoView({ block: 'center' });
}

let infoFor = null; // the floor being shown, so a slow boss file can't replace a later one
/** The panel beside the floors: who guards this one, and what it teaches. */
async function showFloorInfo(info, floor, index, done, pay) {
  infoFor = floor;
  const boss = await loadBoss(floor.boss);
  if (infoFor !== floor) return;
  const best = done?.kpm ? `<p class="skill">Best: ${done.kpm} keys a minute</p>`
    : done?.wpm ? `<p class="skill">Best: ${done.wpm} words a minute</p>` : '';
  info.innerHTML = `<div class="art">${bossPicture(floor.boss, boss)}</div>
    <p class="boss">${escapeHtml(boss.name)}</p>
    <p class="skill">Floor ${index + 1}: ${escapeHtml(floor.name)}</p>
    <p class="tip">${escapeHtml(floor.tip)}</p>${best}${pay}`;
}
