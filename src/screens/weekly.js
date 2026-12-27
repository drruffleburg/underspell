// Weekly words: every week of the year in a grid.
import { weekPay } from './hatch-points.js';
import { openScreen } from './menu.js';
import { play } from './results.js';
import { title } from './title.js';
import { isExploring, underworld } from './underworld.js';
import { loadProgress } from '../engine/storage.js';
import { game, loadBoss, thisWeek } from '../game.js';
import { button } from '../ui/button.js';
import { escapeHtml, starText } from '../ui/dom.js';

const COLUMNS = 9;
const bossOf = (list) => game.bossOverride ?? list.boss ?? game.config.boss;

function startWeek(list) {
  play({
    kind: 'spelling',
    words: list.words,
    bossId: bossOf(list),
    label: `Week ${list.week}`,
    week: list,
    back: () => weekly(list),
    retry: () => startWeek(list),
  });
}

/** This week is marked, and selected to start unless another is given. */
export function weekly(focus = thisWeek()) {
  const progress = loadProgress().weekly ?? {};
  const leave = isExploring() ? () => underworld('board') : title;
  const screen = openScreen(`<div class="weeks">
      <h2>WEEKLY WORDS</h2>
      <p class="dim">Pick a week to battle its words. This week is week ${thisWeek().week}.</p>
      <nav class="week-grid"></nav>
      <p class="week-info"></p>
      <nav class="menu"></nav>
    </div>`, leave);
  const grid = screen.querySelector('.week-grid'), info = screen.querySelector('.week-info');
  const back = button('BACK', leave);
  screen.querySelector('.menu').append(back);

  for (const list of game.weeks) {
    const isNow = list === thisWeek(), done = progress[list.id];
    const b = button('', () => startWeek(list), { className: isNow ? 'now' : '' });
    b.innerHTML = `<span class="label">WEEK</span><span class="num">${list.week}</span><span class="stars">${done ? starText(done.stars) : isNow ? 'NOW' : ''}</span>`;
    b.onfocus = async () => {
      const boss = await loadBoss(bossOf(list));
      if (document.activeElement === b) info.innerHTML = `Week ${list.week}${isNow ? ' (this week)' : ''}  ·  ${list.words.length} words  ·  vs ${escapeHtml(boss.name)}  ·  ${weekPay(list)}`;
    };
    if (list === focus) b.dataset.default = '';
    grid.append(b);
  }

  screen.querySelector('.weeks').onkeydown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }[e.key];
    if (!step) return;
    e.preventDefault();
    const weeks = [...grid.children];
    const at = weeks.indexOf(document.activeElement);
    if (at < 0) { // on BACK: left or up returns to the grid
      if (step < 0) weeks.at(-1).focus();
      return;
    }
    if (at + step >= weeks.length) back.focus();
    else weeks[at + step]?.focus();
  };
  (grid.querySelector('[data-default]') ?? grid.firstChild).focus();
}
