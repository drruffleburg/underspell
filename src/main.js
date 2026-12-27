// Start up: load the game, then show the title screen.
//   src/screens/     the menus, and what happens after a battle
//   src/battle/      a battle on screen
//   src/challenges/  the questions, and what counts as right
//   src/engine/      the rules and what is saved. No browser code, so it is unit tested.
//   src/ui/          drawing and sound
import { RULES } from './engine/battle.js';
import { preparePets } from './screens/pet-parts.js';
import { title } from './screens/title.js';
import { startFloor } from './screens/towers.js';
import { game, loadGame } from './game.js';
import { $, escapeHtml } from './ui/dom.js';
import { unlock } from './ui/sound.js';

// The game is 640 by 480, scaled to fit the window.
const fit = () => $('#stage').style.setProperty('--scale', Math.min(innerWidth / 640, innerHeight / 480));
addEventListener('resize', fit);
fit();

// Browsers start audio only on a press. iPads only count touchend and click.
for (const type of ['keydown', 'pointerdown', 'touchend', 'click']) addEventListener(type, unlock, true);

/** review.html previews options with links like ?boss=blotch&rules=repair&hearts=8 */
function applyOptions(params) {
  const boss = params.get('boss') ?? '', rules = params.get('rules') ?? '', hearts = Math.floor(Number(params.get('hearts')));
  if (/^[a-z0-9-]+$/.test(boss)) game.bossOverride = boss;
  if (Object.hasOwn(RULES, rules)) game.config.rules = rules;
  if (hearts > 0) game.config.hearts = Math.min(12, hearts);
  if (params.has('sentence')) game.config.exampleSentence = params.get('sentence') === '1';
}

try {
  const params = new URLSearchParams(location.search);
  await Promise.all([loadGame(), document.fonts.load('28px VT323')]);
  applyOptions(params);
  preparePets();
  // It can open any floor directly too, locked or not: ?tower=k1&floor=12
  const tower = game.towers.find((t) => t.id === params.get('tower'));
  const floor = Number(params.get('floor'));
  if (tower?.floors[floor - 1]) startFloor(tower, floor - 1, true);
  else title();
} catch (error) {
  console.error(error);
  $('#screen').hidden = false;
  $('#screen').innerHTML = `<div class="results"><h2>UH OH</h2><p>${escapeHtml(error.message)}</p></div>`;
}
