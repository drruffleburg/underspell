// The title screen, and Past Scores.
import { show } from './menu.js';
import { petHome } from './pets.js';
import { stopExploring, underworld } from './underworld.js';
import { towers } from './towers.js';
import { weekly } from './weekly.js';
import { loadBattles } from '../engine/storage.js';
import { escapeHtml } from '../ui/dom.js';

const DROPS = [0, 3, -2, 4, 0, 14, 8, 12, 9, 16]; // how far each letter of the title has fallen, in pixels

export function title() {
  stopExploring();
  const letters = [...'UNDERSPELL'].map((c, i) => `<i style="transform:translateY(${DROPS[i]}px)${i > 4 ? ';color:var(--yellow)' : ''}">${c}</i>`).join('');
  show(`<h1>${letters}</h1><p class="sub">Where lost words fall.</p>`, [
    ['WANDER BELOW', () => underworld()],
    ['WEEKLY WORDS', () => weekly()],
    ['MASTERY TOWERS', () => towers()],
    ['UNDERMON', () => petHome(title)],
    ['PAST SCORES', scores],
  ], { tall: true });
}

function scores() {
  const when = (date) => new Date(date).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const rows = loadBattles().reverse().map((b) => `<tr>
      <td>${when(b.date)}</td>
      <td>${escapeHtml(b.list)}</td><td>${escapeHtml(b.result)}</td><td class="stars">${b.score} ${'★'.repeat(b.stars)}</td><td>${b.firstTry}/${b.total}</td><td>${b.misses}</td><td>${b.missedWords.map(escapeHtml).join(', ') || '-'}</td></tr>`).join('');
  show(`<div class="scores"><h2>PAST SCORES</h2><div class="scroll">${rows
    ? `<table><tr><th>When</th><th>List</th><th>Result</th><th>Score</th><th>1st try</th><th>Misses</th><th>Tricky words</th></tr>${rows}</table>`
    : '<p class="dim">No battles yet. Go meet somebody.</p>'}</div></div>`, [['BACK', title]]);
}
