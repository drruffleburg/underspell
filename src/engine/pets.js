// Pets: what a battle is worth in hatch points, the incubator of every tower,
// and what hatches. The screens are in src/screens/pets.js. The names and
// numbers are in pets/catalog.json, called the `catalog` here (put together by
// pet-catalog.js). No browser code, and every function returns a new state
// instead of changing the old one, so it is unit tested.
//
// Every tower has its own set of pets, its own incubator and its own egg. An
// egg always hatches a pet he doesn't have yet. A level 2 or 3 egg needs a
// better incubator, which he gets a third and two thirds of the way up.
import { countCleared, speedUnit } from './towers.js';

/**
 * What gets saved:
 *   sets      each tower's incubator, by tower id:
 *               egg      the level of the egg in it (1 to 3), or null
 *               points   the hatch points that egg has
 *               spare    points earned with no egg to warm, for the next one
 *               wins     { [floor id or 'refresh']: [when, ...] } the last few days' wins, in ms
 *               slips    words, facts or keys he missed and hasn't got right since
 *   weeks     { [list id]: { [word]: on how many days he spelled it right first try, in a win } }
 *   weekDays  { [list id]: { day, words } }: the last day that counted, like '2026-12-28', and the words that did.
 *             Saves from before December 28, 2026 don't have it
 *   pets      { [pet id]: { first, name? } }: when it hatched, in ms, and his own name for it
 *   follower  the id of the pet that follows him, or null
 */
export const emptyPets = () => ({ sets: {}, weeks: {}, weekDays: {}, pets: {}, follower: null });

/** The first ten pets, from before towers had their own sets, in the order they have now in k1. */
const FIRST_PETS = ['pip', 'dot', 'tadpop', 'sproutle', 'flicker', 'nimbat', 'axolittle', 'gemlin', 'starling', 'emberling'];
/**
 * What he starts with, the first time the game opens with these rules. Nothing
 * he did before is lost: pets from the first version (`old`, as it was saved)
 * stay his, and weeks he already won count, from Past Scores (`battles`).
 */
export function startPets({ old, lists, battles }, catalog) {
  const kept = FIRST_PETS.flatMap((id, i) => (old?.pets?.[id] ? [[`k1-${String(i + 1).padStart(2, '0')}`, { first: old.pets[id].first }]] : []));
  let state = { ...emptyPets(), pets: Object.fromEntries(kept) };
  for (const list of lists) {
    for (const b of battles) {
      if (b.list !== `Week ${list.week}` || b.result !== 'Won') continue;
      state = afterWeek(state, list, list.words.map((w) => w.word).filter((w) => !b.missedWords.includes(w)), catalog, { time: Date.parse(b.date) }).state;
    }
  }
  return state;
}

const DAY = 24 * 60 * 60 * 1000;
const SLIPS_KEPT = 40;
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const petsIn = (catalog, setId) => catalog.sets.find((s) => s.id === setId).pets;

// ------------------------------------------------------------- the incubator
/** How many floors must be cleared before a tower's incubator can hold an egg of this level: none, a third, two thirds. */
export const opensAt = (tower, level, catalog) => Math.ceil(((level - 1) * tower.floors.length) / catalog.eggs.length);

/** The highest level of egg that fits once this many floors are cleared. */
const levelAt = (tower, cleared, catalog) => catalog.eggs.findLastIndex((_, i) => cleared >= opensAt(tower, i + 1, catalog)) + 1;
export const incubatorLevel = (tower, progress, catalog) => levelAt(tower, countCleared(tower, progress[tower.id] ?? {}), catalog);

/** The hatch points an egg needs. It goes by the height of the tower, so a short tower's eggs hatch sooner. */
export const eggCost = (tower, level, catalog) => Math.round((catalog.eggs[level - 1].perFloor * tower.floors.length) / 5) * 5;

/** Pets an egg of this level could hatch into: any not found yet, up to its level. */
const inside = (state, tower, level, catalog) => petsIn(catalog, tower.id).filter((p) => p.level <= level && !state.pets[p.id]);

/**
 * The eggs of a tower, one for each level:
 *   open     its incubator can hold it
 *   left     how many pets it could still hatch into
 *   odds     [{ rank, left, percent }], best first: the chance of each rarity
 */
export function eggChoices(state, tower, progress, catalog) {
  const best = incubatorLevel(tower, progress, catalog);
  return catalog.eggs.map((egg, i) => {
    const level = i + 1, pets = inside(state, tower, level, catalog);
    const chances = oddsOf(pets, level, catalog);
    const levels = [...new Set(pets.map((p) => p.level))].sort((a, b) => b - a);
    const odds = levels.map((l) => {
      const some = pets.filter((p) => p.level === l);
      return { rank: some[0].rank, left: some.length, percent: Math.round(100 * sum(some.map((p) => chances.get(p)))) };
    });
    return { ...egg, level, cost: eggCost(tower, level, catalog), opensAt: opensAt(tower, level, catalog), open: level <= best, left: pets.length, odds };
  });
}

/** The chance of each pet: `ownLevel` percent goes to pets of the egg's own level, and the rest is shared by the others. */
function oddsOf(pets, level, catalog) {
  const own = pets.filter((p) => p.level === level).length, others = pets.length - own;
  const share = !others ? 1 : !own ? 0 : catalog.ownLevel / 100;
  return new Map(pets.map((p) => [p, p.level === level ? share / own : (1 - share) / others]));
}

/** A tower's incubator as it was saved. A new one gets points for the floors he beat before there were pets. */
function savedIncubator(state, tower, progress, catalog) {
  if (state.sets[tower.id]) return state.sets[tower.id];
  const done = progress[tower.id] ?? {};
  const earned = tower.floors.map((floor, i) => {
    const stars = done[floor.id]?.stars ?? 0; // no stars: skipped by a Test Out
    return stars && floorPoints(tower, i, catalog) + stars * catalog.points.star;
  });
  return { egg: null, points: 0, spare: sum(earned), wins: {}, slips: [] };
}

/** A tower's incubator now. An egg goes into an empty one by itself when there is only one kind to choose. */
export function incubatorOf(state, tower, progress, catalog) {
  const set = savedIncubator(state, tower, progress, catalog);
  if (set.egg) return set;
  const choices = eggChoices(state, tower, progress, catalog).filter((e) => e.open && e.left);
  return choices.length === 1 ? holding(set, choices[0].level, tower, catalog) : set;
}

/** Changes one tower's incubator. */
const withSet = (state, tower, changes, now) => ({ ...state, sets: { ...state.sets, [tower.id]: { ...now, ...changes } } });

/** Warms the egg with points and any spare ones. What it can't use is kept for the next egg. */
function warm(set, points, tower, catalog) {
  const all = set.points + set.spare + points;
  if (!set.egg) return { ...set, points: 0, spare: all };
  const used = Math.min(all, eggCost(tower, set.egg, catalog));
  return { ...set, points: used, spare: all - used };
}

/** The incubator with another egg in it. The points of the egg it held are lost. */
const holding = (set, level, tower, catalog) => warm({ ...set, egg: level, points: 0 }, 0, tower, catalog);

/** Puts an egg in the incubator, if it fits and has something new inside. The egg that was there is let go. */
export function placeEgg(state, tower, level, progress, catalog) {
  const choice = eggChoices(state, tower, progress, catalog)[level - 1];
  if (!choice.open || !choice.left) return state;
  const set = savedIncubator(state, tower, progress, catalog);
  return withSet(state, tower, holding(set, level, tower, catalog), set);
}

export const isReady = (set, tower, catalog) => Boolean(set.egg) && set.points >= eggCost(tower, set.egg, catalog);

// ------------------------------------------------------------- what a win is worth
/** A win on a floor: more in the middle of the tower, and most near the top. */
const floorPoints = (tower, index, catalog) => catalog.points.floor[levelAt(tower, index, catalog) - 1];

/** Wins on the same floor within the last few days. Each one halves what the next is worth. */
const recentWins = (set, id, time, catalog) => (set.wins[id] ?? []).filter((t) => time - t < catalog.points.restDays * DAY);

/**
 * The points for winning on a floor right now, before counting stars:
 * { points, tired }. tired: he beat it so lately that it pays less.
 */
function winPoints(set, tower, { index, refresh }, time, catalog) {
  const full = refresh ? catalog.points.refresh : floorPoints(tower, index, catalog);
  const lately = recentWins(set, refresh ? 'refresh' : tower.floors[index].id, time, catalog).length;
  return { points: Math.ceil(full * catalog.points.again ** lately), tired: lately > 0 };
}

/** The most a floor could pay today, with three stars. For the list of floors. */
export function pointsAhead(state, tower, index, progress, catalog, time = Date.now()) {
  const stars = progress[tower.id]?.[tower.floors[index].id]?.stars ?? 0;
  return winPoints(incubatorOf(state, tower, progress, catalog), tower, { index }, time, catalog).points + (3 - stars) * catalog.points.star;
}

/**
 * After a battle in a tower, won or lost.
 *   fight      the battle's setup: { tower, index } or { tower, refresh }
 *   won, summary   how it ended (summary has stars, and for typing accuracy and speed)
 *   tried      { right, wrong }: words, facts or keys he got right first try, and the ones he missed
 *   progress   what was saved BEFORE this win
 * Returns { state, points, parts, tired }. parts says where the points came
 * from: { floor, stars, fixed, best }, leaving out the ones that are 0.
 */
export function afterBattle(state, { tower, index, refresh }, { won, summary, tried }, { progress, catalog, time = Date.now() }) {
  const set = incubatorOf(state, tower, progress, catalog);
  const wrong = new Set(tried.wrong), right = tried.right.filter((x) => !wrong.has(x));
  const fixed = won ? right.filter((x) => set.slips.includes(x)) : [];
  const slips = [...set.slips.filter((x) => !wrong.has(x) && !fixed.includes(x)), ...wrong].slice(-SLIPS_KEPT);
  if (!won) return { state: withSet(state, tower, { slips }, set), points: 0, parts: {}, tired: false };

  const id = refresh ? 'refresh' : tower.floors[index].id, before = progress[tower.id]?.[id] ?? {}, unit = speedUnit(tower);
  const { points: floor, tired } = winPoints(set, tower, { index, refresh }, time, catalog);
  const p = catalog.points;
  const all = {
    floor,
    stars: refresh ? 0 : Math.max(0, summary.stars - (before.stars ?? 0)) * p.star,
    fixed: Math.min(fixed.length, p.mostFixed) * p.fixed,
    best: before[unit] && summary[unit] > before[unit] && summary.accuracy >= 95 ? p.best : 0, // typing: faster than ever, and careful
  };
  const points = sum(Object.values(all));
  const wins = { ...set.wins, [id]: [...recentWins(set, id, time, catalog), time] };
  return {
    state: withSet(state, tower, { slips, wins }, warm(set, points, tower, catalog)),
    points,
    parts: Object.fromEntries(Object.entries(all).filter(([, n]) => n)),
    tired,
  };
}

// ------------------------------------------------------------- hatching
const addPet = (state, pet, time) => ({ ...state, pets: { ...state.pets, [pet.id]: { first: time } } });

/**
 * Hatches a tower's egg into a pet he doesn't have. Returns { state, pet }, or
 * null if it isn't ready. Save the new state before showing the pet, so
 * reloading the page can't be used to roll again.
 */
export function hatchEgg(state, tower, progress, catalog, { random = Math.random, time = Date.now() } = {}) {
  const set = incubatorOf(state, tower, progress, catalog);
  if (!isReady(set, tower, catalog)) return null;
  const chances = [...oddsOf(inside(state, tower, set.egg, catalog), set.egg, catalog)];
  let roll = random();
  const [pet] = chances.find(([, chance]) => (roll -= chance) < 0) ?? chances.at(-1);
  return { state: withSet(addPet(state, pet, time), tower, { egg: null, points: 0 }, set), pet };
}

/** The pet for finishing the tower: every floor cleared, its last boss beaten. */
export const towerPet = (tower, catalog) => petsIn(catalog, tower.id).find((p) => p.level === 'tower');
export const isFinished = (tower, progress) => tower.floors.every((f) => progress[tower.id]?.[f.id]);
/** The golden egg: there as soon as the tower is finished, and ready at once. */
export const hasGoldenEgg = (state, tower, progress, catalog) => isFinished(tower, progress) && !state.pets[towerPet(tower, catalog).id];
export function hatchGoldenEgg(state, tower, progress, catalog, { time = Date.now() } = {}) {
  if (!hasGoldenEgg(state, tower, progress, catalog)) return null;
  const pet = towerPet(tower, catalog);
  return { state: addPet(state, pet, time), pet };
}

// ------------------------------------------------------------- the pet of the week
/** Each week's pet has the id of its list. */
export const weekPet = (list, catalog) => petsIn(catalog, 'weekly').find((p) => p.id === list.id);

/** How warm a week's egg is: a point for each day he won with a word right first try, up to `times` for each word. */
export function weekWarmth(state, list, catalog) {
  const { times } = catalog.weekEgg, counts = state.weeks[list.id] ?? {};
  return { points: sum(list.words.map(({ word }) => Math.min(times, counts[word] ?? 0))), cost: times * list.words.length };
}
export const isWeekReady = (state, list, catalog) => {
  const { points, cost } = weekWarmth(state, list, catalog);
  return points >= cost && !state.pets[list.id];
};

/** The date where he is, like '2026-12-28'. */
const dayOf = (time) => {
  const d = new Date(time);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};
/** The words of a week that have counted today. Each counts once a day, so the egg shows what he remembers. */
const countedOn = (state, list, day) => {
  const last = state.weekDays?.[list.id];
  return last?.day === day ? last.words : [];
};

/** Whether no word can warm the week's egg any more until tomorrow. */
export function isWeekDoneToday(state, list, catalog, time = Date.now()) {
  const counted = countedOn(state, list, dayOf(time)), counts = state.weeks[list.id] ?? {};
  return counted.length > 0 && list.words.every(({ word }) => counted.includes(word) || (counts[word] ?? 0) >= catalog.weekEgg.times);
}

/** After winning a week's battle: counts the words he spelled right first try, if they haven't counted today. Returns { state, points }. */
export function afterWeek(state, list, right, catalog, { time = Date.now() } = {}) {
  const day = dayOf(time), before = countedOn(state, list, day);
  const fresh = right.filter((word) => !before.includes(word));
  const counts = { ...state.weeks[list.id] };
  for (const word of fresh) counts[word] = Math.min(catalog.weekEgg.times, (counts[word] ?? 0) + 1);
  const after = {
    ...state,
    weeks: { ...state.weeks, [list.id]: counts },
    weekDays: { ...state.weekDays, [list.id]: { day, words: [...before, ...fresh] } },
  };
  return { state: after, points: weekWarmth(after, list, catalog).points - weekWarmth(state, list, catalog).points };
}

export function hatchWeek(state, list, catalog, { time = Date.now() } = {}) {
  if (!isWeekReady(state, list, catalog)) return null;
  const pet = weekPet(list, catalog);
  return { state: addPet(state, pet, time), pet };
}

// ------------------------------------------------------------- pets he has
/** Picks the pet that follows him. null: none. */
export const follow = (state, petId) => ({ ...state, follower: petId && state.pets[petId] ? petId : null });

export const LONGEST_NAME = 12;
/** Gives a pet a name of his own. An empty one goes back to the name it came with. */
export function rename(state, petId, name) {
  const { name: _, ...pet } = state.pets[petId], clean = name.trim().replace(/\s+/g, ' ').slice(0, LONGEST_NAME).trim();
  return { ...state, pets: { ...state.pets, [petId]: clean ? { ...pet, name: clean } : pet } };
}

export const countFound = (state, setId, catalog) => petsIn(catalog, setId).filter((p) => state.pets[p.id]).length;
