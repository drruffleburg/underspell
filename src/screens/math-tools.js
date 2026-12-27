// What a math tower has besides its floors: Refresh, the fact chart and the test out.
import { show } from './menu.js';
import { play } from './results.js';
import { title } from './title.js';
import { towerScreen } from './towers.js';
import { testOutQuestions } from '../battle/test-out.js';
import { pickWeighted, poolBelow } from '../challenges/math.js';
import { isDue, weakness } from '../engine/facts.js';
import { loadFacts, loadProgress } from '../engine/storage.js';
import { topCleared } from '../engine/towers.js';
import { escapeHtml } from '../ui/dom.js';
import { chartLegend, factGrid } from '../ui/pictures.js';

const progressOn = (tower) => loadProgress()[tower.id] ?? {};

/** The tower's own buttons, as [label, action]: here and in its lobby in the Underworld. */
export function mathButtons(tower, progress) {
  const top = topCleared(tower, progress);
  return [
    top < tower.floors.length - 2 && ['TEST OUT', () => startTestOut(tower)],
    top >= 0 && ['REFRESH', () => startRefresh(tower)],
    ['FACT CHART', () => chartScreen(tower)],
  ].filter(Boolean);
}

/** "3 facts due": facts met on cleared floors that aren't known yet, or haven't been seen for a week. '' if there are none. */
export function factsDue(tower, progress) {
  const memory = loadFacts();
  const met = new Set(poolBelow(tower, topCleared(tower, progress)).map((q) => q.fact).filter(Boolean));
  const due = [...met].filter((fact) => isDue(memory.facts[fact])).length;
  return due ? `${due} fact${due === 1 ? '' : 's'} due` : '';
}

/** What a Refresh and a test out share: neither is a floor, so the way back is the tower. */
const extraBattle = (tower) => ({
  kind: 'math',
  bossId: tower.refreshBoss ?? tower.floors[0].boss,
  tower,
  back: () => towerScreen(tower),
});

/** Refresh: 15 from the floors already cleared, the facts most due first. It never locks or unlocks anything. */
function startRefresh(tower) {
  const { facts } = loadFacts();
  const weight = ({ fact }) => (fact ? weakness(facts[fact]) * (isDue(facts[fact]) ? 2 : 1) : 1);
  play({
    ...extraBattle(tower),
    questions: pickWeighted(poolBelow(tower, topCleared(tower, progressOn(tower))), 15, weight),
    label: `${tower.name}: Refresh`,
    card: { name: 'REFRESH', tip: 'Facts from the floors you have cleared, the ones that need practice most.' },
    refresh: true,
    retry: () => startRefresh(tower),
  });
}

/** Test out: two questions a floor from the first one not cleared, to skip what he already knows. */
function startTestOut(tower) {
  play({
    ...extraBattle(tower),
    questions: testOutQuestions(tower, topCleared(tower, progressOn(tower)) + 1),
    label: `${tower.name}: Test out`,
    card: { name: 'TEST OUT', tip: 'Two questions from each floor, climbing up. Get both right to skip the floor. No hearts to lose: when one is tricky, that is where your climb starts.' },
    placement: true,
    retry: () => startTestOut(tower),
  });
}

/** After a test out: which floors it skipped, and where the climb starts. */
export function testOutResults({ tower }, { start, climb }) {
  const skipped = climb > start;
  const toTower = () => towerScreen(tower, climb);
  show(`<div class="results">
      <h2>${skipped ? 'FLOORS SKIPPED!' : 'READY TO CLIMB'}</h2>
      <p>${skipped ? `Floors ${start + 1} to ${climb} are cleared. Go back any time to win their stars.` : 'Start at the first floor. Every floor teaches a trick.'}</p>
      <p class="unlocked">Your climb starts at floor ${climb + 1}: ${escapeHtml(tower.floors[climb].name)}</p>
    </div>`, [['TOWER', toTower], ['TITLE', title]], { back: toTower });
}

/** The fact chart: a 0-10 grid for adding and one for times, lit by how well each fact is known. */
function chartScreen(tower) {
  const memory = loadFacts();
  const grid = (name, op) => {
    const { counts: { known, quick }, html } = factGrid(op, memory);
    return `<div><p>${name}  <span class="dim">${known} known${quick ? `, ${quick} quick once` : ''}</span></p>${html}</div>`;
  };
  show(`<div class="chart">
      <h2>FACT CHART</h2>
      <div class="grids">
        ${grid('ADDING', '+')}
        ${grid('TIMES', 'x')}
      </div>
      ${chartLegend()}
    </div>`, [['BACK', () => towerScreen(tower)]]);
}
