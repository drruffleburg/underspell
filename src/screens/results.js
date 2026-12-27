// A battle from start to finish: fight it, save a win, show how it went.
import { claimScreen, show } from './menu.js';
import { testOutResults } from './math-tools.js';
import { hatch, rewardWin } from './pets.js';
import { title } from './title.js';
import { startFloor, towerScreen } from './towers.js';
import { isExploring } from './underworld.js';
import { weekly } from './weekly.js';
import { fight, loadBattle } from '../battle/fight.js';
import { loadProgress, saveProgress } from '../engine/storage.js';
import { recordWin, speedUnit } from '../engine/towers.js';
import { escapeHtml, starText } from '../ui/dom.js';
import { showBoss } from '../ui/scene.js';
import { sfx } from '../ui/sound.js';

let loading = false; // a battle is on its way: ignore repeat presses

/** @param {import('../battle/now.js').Setup} setup */
export async function play(setup) {
  if (loading) return;
  loading = true;
  const stillWanted = claimScreen();
  try {
    await loadBattle(setup);
  } finally {
    loading = false;
  }
  if (!stillWanted()) return;
  const ending = await fight(setup);
  if (ending.ran) setup.back();
  else if (setup.placement) testOutResults(setup, ending);
  else results(setup, ending);
}

/** Saves a win's stars and speed. Returns { firstClear, lastBest }: is this new, and the best typing speed before it. */
function saveWin(setup, summary) {
  const { progress, ...news } = recordWin(loadProgress(), setup, summary);
  if (!setup.preview) saveProgress(progress);
  return news;
}

const WORDING = {
  spelling: { lost: 'THE WORDS SLIP AWAY...', comfort: 'But no word is lost for good.', beaten: 'Tricky words you came back and beat:', practice: 'Words to practice before the rematch:', none: 'Not a single miss!' },
  typing: { lost: 'THE KEYS SLIP AWAY...', comfort: 'But every key gets easier.', beaten: 'Keys that slipped:', practice: 'Keys that slipped:', none: 'Not a single slip!' },
  math: { lost: 'THE NUMBERS SLIP AWAY...', comfort: 'But every fact gets easier.', beaten: 'Tricky facts you came back and beat:', practice: 'Facts to practice before the rematch:', none: 'Not a single miss!' },
};

function results(setup, { won, summary }) {
  const { kind, tower, index, week, preview } = setup;
  const eggs = won ? rewardWin(setup, summary.stars) : { html: '' }; // goes by the progress from before this win
  const news = won ? saveWin(setup, summary) : {};
  showBoss(false);
  if (!won) sfx.lose();

  const wording = WORDING[kind];
  const isFloor = tower && !setup.refresh, next = isFloor && tower.floors[index + 1];
  let heading = won ? 'YOU WON!' : wording.lost;
  if (won && isFloor) heading = next ? `FLOOR ${index + 1} CLEARED!` : 'TOWER CLEARED!';
  let unlocked = '';
  if (won && isFloor && preview) unlocked = '<p class="dim">Preview from the options page: not saved to the tower.</p>';
  else if (next && news.firstClear) unlocked = `<p class="unlocked">Floor ${index + 2} is open: ${escapeHtml(next.name)}</p>`;
  const practice = summary.missedWords.slice(0, 8).map(escapeHtml).join('  ·  ');

  // Esc goes back to the weeks or the tower. After a win the tower selects the
  // next floor; in the Underworld he is still in this floor's room.
  let home = ['WEEKS', () => weekly(week)];
  if (tower) home = ['TOWER', () => towerScreen(tower, isFloor ? (won && next && !isExploring() ? index + 1 : index) : null)];
  let buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], home];
  if (won && isFloor) buttons = next ? [['NEXT FLOOR', () => startFloor(tower, index + 1, preview)], home] : [home, ['TITLE', title]];
  if (eggs.readyEgg) buttons.unshift(['HATCH', () => hatch(eggs.readyEgg.id, home[1])]);

  show(`<div class="results">
      <h2>${heading}</h2>
      ${won ? `<div class="stars">${starText(summary.stars)}</div>` : `<p>${wording.comfort}</p>`}
      ${unlocked}
      ${eggs.html}
      ${kind === 'typing' ? typingNumbers(setup, summary, won, news.lastBest) : numbers(summary)}
      ${practice ? `<p class="dim">${won ? wording.beaten : wording.practice}</p><p class="practice">${practice}</p>` : `<p class="practice">${wording.none}</p>`}
    </div>`, buttons, { back: home[1] });
}

/** Quick math answers are counted, never timed on screen: stars stay about being right. */
const numbers = ({ score, firstTry, total, bestStreak, quick }) => `<p>Score ${score}  ·  ${firstTry}/${total} first try  ·  Best streak ${bestStreak}</p>${quick ? `<p class="quick">${quick} quick answer${quick === 1 ? '' : 's'}</p>` : ''}`;

/** Speed is a personal best, never a star: a slow careful run is still a perfect run. */
function typingNumbers({ tower, preview }, summary, won, lastBest) {
  const unit = speedUnit(tower), speed = summary[unit];
  const rate = `${speed} ${unit === 'kpm' ? 'keys' : 'words'} a minute`;
  let line = rate;
  if (won && !preview) {
    if (speed <= lastBest) line = `${rate}  ·  your best ${lastBest}`;
    else line = lastBest ? `<span class="best">NEW BEST: ${rate}</span>` : `${rate}: your best so far`;
  }
  return `<p class="typing-line">${summary.accuracy}% of keys right  ·  ${summary.firstTry}/${summary.total} lines clean</p><p>${line}</p>`;
}
