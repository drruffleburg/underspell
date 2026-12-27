// Pets and eggs: which boss wins count, how eggs hatch, and what comes out.
// The screens are in src/screens/pets.js. The names, odds, prices and numbers all
// live in pets/pets.json, called the `catalog` here. No browser code, and every
// function returns a new state instead of changing the old one, so it is unit tested.

/**
 * What gets saved:
 *   coins    what counted wins earn, to spend on eggs
 *   lastEgg  the number given to the newest egg
 *   eggs     eggs not hatched yet, oldest first: { id, type, wins }
 *   pets     pets hatched: { [petId]: { count, first } }, first = when, in ms
 */
export const emptyPets = () => ({ coins: 0, lastEgg: 0, eggs: [], pets: {} });

const find = (list, id) => list.find((x) => x.id === id);

// ------------------------------------------------------------- does this boss count?
/** Floors beaten in a tower, which is also the index of the next one. They only open in order. */
const reached = (tower, progress) => {
  const next = tower.floors.findIndex((f) => !progress[tower.id]?.[f.id]);
  return next < 0 ? tower.floors.length : next;
};

/** The towers of one subject, easiest first, make one long climb. Typing towers teach different keys, so each is its own. */
const climbOf = (tower, towers) => (tower.kind === 'typing' ? [tower]
  : towers.filter((t) => t.kind === tower.kind).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));

/**
 * How many floors below his level a floor is (0 or less: at his level or above).
 * His level in a subject is the first floor he hasn't beaten, starting from the
 * tower named in rules.startAt, so towers under that one never count as his level.
 * A floor in a higher tower he has jumped ahead to is measured against how far he
 * got in that tower, so trying a harder tower never spoils the one he's climbing.
 */
export function floorsBelow(tower, index, { progress, towers, rules }) {
  const climb = climbOf(tower, towers);
  const bottom = (t) => climb.slice(0, climb.indexOf(t)).reduce((n, { floors }) => n + floors.length, 0);
  const start = Math.max(0, climb.findIndex((t) => rules.startAt.includes(t.id)));
  const climbing = climb.slice(start).find((t) => reached(t, progress) < t.floors.length) ?? climb.at(-1);
  const level = bottom(climbing) + reached(climbing, progress);
  return Math.max(level - (bottom(tower) + index), reached(tower, progress) - index);
}

/**
 * Does beating this boss count towards eggs and coins?
 * `fight` is the battle's `setup` (see src/battle/now.js), and `progress` is the saved
 * progress from BEFORE the win. Works before a battle too, to mark the floors that count.
 * Returns { counts, why }:
 *   this-week   the set week's words: always count, however often he plays them
 *   new-week    another week, beaten for the first time
 *   old-week    another week, already beaten: doesn't count
 *   at-level    a floor (or a Refresh) at, above or just below his level
 *   too-easy    more than rules.nearFloors below his level: doesn't count
 *   not-saved   a preview or a Test Out: doesn't count
 */
export function bossCredit(fight, { progress, towers, currentWeek, rules }) {
  const { week, tower, index, refresh, preview, placement } = fight;
  if (preview || placement) return { counts: false, why: 'not-saved' };
  if (week) {
    if (week.week === currentWeek) return { counts: true, why: 'this-week' };
    return progress.weekly?.[week.id] ? { counts: false, why: 'old-week' } : { counts: true, why: 'new-week' };
  }
  // A Refresh mixes every floor beaten so far, so it is as hard as the highest of them.
  const floor = refresh ? reached(tower, progress) - 1 : index;
  return floorsBelow(tower, floor, { progress, towers, rules }) <= rules.nearFloors
    ? { counts: true, why: 'at-level' } : { counts: false, why: 'too-easy' };
}

// ------------------------------------------------------------- eggs
export const isReady = (egg, catalog) => egg.wins >= find(catalog.eggs, egg.type).bosses;

/** The eggs in the nest: the first few that aren't ready. Only these get warmer; the rest wait their turn. */
export const inNest = (state, catalog) => state.eggs.filter((e) => !isReady(e, catalog)).slice(0, catalog.rules.nests);

/** Adds an egg for free, as a gift or a prize. */
export function giveEgg(state, type) {
  const id = state.lastEgg + 1;
  return { ...state, lastEgg: id, eggs: [...state.eggs, { id, type, wins: 0 }] };
}

/**
 * What stops him taking an egg: 'not-for-sale', 'too-many-eggs', 'too-few-coins', or null.
 * A price of 0 is a free egg. An egg with no price can only be given.
 */
export function buyProblem(state, type, catalog) {
  const { price } = find(catalog.eggs, type);
  if (price == null) return 'not-for-sale';
  if (state.eggs.length >= catalog.rules.maxEggs) return 'too-many-eggs';
  return state.coins < price ? 'too-few-coins' : null;
}

/** Pays for an egg. Changes nothing if he can't have it. */
export function buyEgg(state, type, catalog) {
  if (buyProblem(state, type, catalog)) return state;
  return giveEgg({ ...state, coins: state.coins - find(catalog.eggs, type).price }, type);
}

/** Puts an egg first in line for the nest. The egg it replaces keeps its wins. */
export function moveToNest(state, eggId) {
  const egg = find(state.eggs, eggId);
  return egg ? { ...state, eggs: [egg, ...state.eggs.filter((e) => e !== egg)] } : state;
}

/**
 * After a win: a boss that counts warms every egg in the nest and earns coins.
 * The very first one also finds him his first egg (the first in the catalog).
 * Returns { state, coins, warmed, ready, found }: coins earned, the eggs that
 * got warmer, those of them that can now hatch, and the egg found, if any.
 */
export function beatBoss(state, credit, stars, catalog) {
  if (!credit.counts) return { state, coins: 0, warmed: [], ready: [], found: null };
  const coins = catalog.coins.win + catalog.coins.star * stars;
  const nest = inNest(state, catalog).map((e) => e.id);
  const eggs = state.eggs.map((e) => (nest.includes(e.id) ? { ...e, wins: e.wins + 1 } : e));
  const warmed = eggs.filter((e) => nest.includes(e.id));
  let after = { ...state, coins: state.coins + coins, eggs };
  const first = after.lastEgg === 0;
  if (first) after = giveEgg(after, catalog.eggs[0].id);
  return { state: after, coins, warmed, ready: warmed.filter((e) => isReady(e, catalog)), found: first ? after.eggs[0] : null };
}

// ------------------------------------------------------------- hatching
/** Rolls the egg's odds for a rarity, then picks any pet of that rarity. */
export function rollPet(type, catalog, random = Math.random) {
  const { odds } = find(catalog.eggs, type);
  let roll = random() * Object.values(odds).reduce((a, b) => a + b, 0);
  let rarity;
  for (const { id } of catalog.rarities) {
    if (!odds[id]) continue;
    rarity = id;
    roll -= odds[id];
    if (roll < 0) break;
  }
  const pool = catalog.pets.filter((p) => p.rarity === rarity);
  return pool[Math.floor(random() * pool.length)];
}

/**
 * Hatches a ready egg. Returns { state, pet, isNew }, or null if the egg isn't
 * ready. Save the new state before showing the pet, so reloading the page
 * can't be used to roll again.
 */
export function hatchEgg(state, eggId, catalog, { random = Math.random, time = Date.now() } = {}) {
  const egg = find(state.eggs, eggId);
  if (!egg || !isReady(egg, catalog)) return null;
  const pet = rollPet(egg.type, catalog, random);
  const had = state.pets[pet.id];
  const pets = { ...state.pets, [pet.id]: had ? { ...had, count: had.count + 1 } : { count: 1, first: time } };
  return { state: { ...state, eggs: state.eggs.filter((e) => e !== egg), pets }, pet, isNew: !had };
}
