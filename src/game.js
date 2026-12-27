// What the game is made of: the settings, the weekly lists, the towers, the
// bosses and the pets, all loaded from JSON. No screens here, so review.html
// and pets.html use it too.
import { buildCatalog } from './engine/pet-catalog.js';

/** The files to load from typing/ and math/. To add a tower, add its file and its name here. */
export const TOWER_FILES = {
  typing: ['keys', 'tenkey'],
  math: ['ten', 'twenty', 'times', 'parts'],
};

/**
 * Filled in by loadGame():
 *   config   config.json
 *   weeks    the weekly lists: { id, week, boss, words }
 *   towers   every tower: spelling, then typing, then math. Each has a `kind`.
 *   pets     every pet, egg and rarity, and their numbers: see src/engine/pet-catalog.js
 * bossOverride is set by review.html's ?boss= links: every week uses that boss.
 */
export const game = { config: {}, weeks: [], towers: [], pets: {}, bossOverride: null };

export async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return res.json();
}

/** Every pet, type and rarity: pets/catalog.json and the sets it lists, put together. */
export async function loadCatalog() {
  const settings = await getJson('pets/catalog.json');
  const sets = await Promise.all(settings.sets.map(async ({ id }) => [id, await getJson(`pets/sets/${id}.json`)]));
  return buildCatalog(settings, Object.fromEntries(sets));
}

const inOrder = (towers) => towers.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export async function loadGame() {
  const towersIn = (dir) => Promise.all(TOWER_FILES[dir].map((name) => getJson(`${dir}/${name}.json`)));
  // Weekly lists and spelling towers come with their recordings, from npm run audio.
  const [config, pets, recorded, typing, math] = await Promise.all([getJson('config.json'), loadCatalog(), getJson('audio/manifest.json'), towersIn('typing'), towersIn('math')]);
  if (!recorded.lists.length) throw new Error('No weekly word lists. Run: npm run audio');
  const spelling = (recorded.towers ?? []).map((t) => ({ ...t, kind: 'spelling' }));
  Object.assign(game, { config, pets, weeks: recorded.lists, towers: [...spelling, ...typing, ...inOrder(math)] });
}

export const towersOf = (kind) => game.towers.filter((t) => t.kind === kind);

export const thisWeek = () => game.weeks.find((w) => w.week === game.config.currentWeek) ?? game.weeks.at(-1);

const bosses = new Map();
/** A boss's file from bosses/, loaded once. */
export async function loadBoss(id) {
  if (!bosses.has(id)) bosses.set(id, await getJson(`bosses/${id}.json`));
  return bosses.get(id);
}
