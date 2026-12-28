import test from 'node:test';
import assert from 'node:assert/strict';
import { names, read } from './files.mjs';
import { afterBattle, afterWeek, countFound, eggChoices, eggCost, emptyPets, follow, hasGoldenEgg, hatchEgg, hatchGoldenEgg, hatchWeek, incubatorLevel, incubatorOf, isReady, isWeekDoneToday, isWeekReady, LONGEST_NAME, opensAt, placeEgg, pointsAhead, rename, startPets, towerPet, weekPet, weekWarmth } from '../src/engine/pets.js';
import { buildCatalog } from '../src/engine/pet-catalog.js';
import { seeded } from '../src/engine/random.js';
import { loadOldPets, loadPets, savePets } from '../src/engine/storage.js';

// A small tower and catalog of their own, so changing the real ones can't break these.
const tower = { id: 't', kind: 'spelling', floors: Array.from({ length: 12 }, (_, i) => ({ id: `f${i + 1}` })) };
const pet = (n, level) => ({ id: `t-${n}`, name: `P${n}`, level, types: ['x'] });
const catalog = buildCatalog({
  eggs: [{ name: 'ONE', perFloor: 2.5 }, { name: 'TWO', perFloor: 5 }, { name: 'THREE', perFloor: 10 }],
  ownLevel: 80,
  weekEgg: { times: 3 },
  points: { floor: [10, 15, 20], refresh: 10, again: 0.5, restDays: 3, star: 5, fixed: 3, mostFixed: 5, best: 5 },
  types: [{ id: 'x' }],
  rarities: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
  titles: { tower: { name: 'T' }, week: { name: 'W' } },
  sets: [{ id: 't', rarities: ['a', 'b', 'c'] }, { id: 'weekly' }],
}, { t: { pets: [pet(1, 1), pet(2, 1), pet(3, 2), pet(4, 2), pet(5, 3), pet(6, 'tower')] }, weekly: { pets: [{ id: 'week-01', name: 'W1', types: ['x'] }] } });

const DAY = 24 * 60 * 60 * 1000, NOW = 100 * DAY;
/** Progress with the first n floors beaten. */
const beaten = (n, stars = 2) => ({ t: Object.fromEntries(tower.floors.slice(0, n).map((f) => [f.id, { stars }])) });
const at = (progress = {}, time = NOW) => ({ progress, catalog, time });
const nothing = { right: [], wrong: [] };
const win = (state, index, { progress = {}, stars = 3, tried = nothing, time = NOW, ...summary } = {}) => afterBattle(state, { tower, index }, { won: true, summary: { stars, ...summary }, tried }, at(progress, time));
/** A state whose incubator holds this egg, with these points. */
const holding = (egg, points, pets = {}) => ({ ...emptyPets(), pets, sets: { t: { egg, points, spare: 0, wins: {}, slips: [] } } });
const have = (...ids) => Object.fromEntries(ids.map((n) => [`t-${n}`, { first: 1 }]));

// ------------------------------------------------------------- the incubator
test('the incubator gets better a third and two thirds of the way up', () => {
  assert.deepEqual([1, 2, 3].map((level) => opensAt(tower, level, catalog)), [0, 4, 8]);
  assert.deepEqual([0, 3, 4, 7, 8, 12].map((n) => incubatorLevel(tower, beaten(n), catalog)), [1, 1, 2, 2, 3, 3]);
});

test('a new tower starts with a level 1 egg in it, and costs go by its height', () => {
  assert.deepEqual(incubatorOf(emptyPets(), tower, {}, catalog), { egg: 1, points: 0, spare: 0, wins: {}, slips: [] });
  assert.equal(eggCost(tower, 1, catalog), 30);
  assert.equal(eggCost(tower, 3, catalog), 120);
});

test('floors beaten before there were pets count, but not ones skipped by a Test Out', () => {
  const set = incubatorOf(emptyPets(), tower, beaten(2, 3), catalog);
  assert.deepEqual([set.egg, set.points, set.spare], [1, 30, 20]); // 2 floors at 10, and 6 stars at 5
  assert.equal(incubatorOf(emptyPets(), tower, beaten(2, 0), catalog).points, 0);
});

test('with a choice of eggs he picks; a locked or empty one can not be placed', () => {
  const progress = beaten(5, 0);
  assert.equal(incubatorOf(emptyPets(), tower, progress, catalog).egg, null);
  const choices = eggChoices(emptyPets(), tower, progress, catalog);
  assert.deepEqual(choices.map((e) => [e.open, e.left]), [[true, 2], [true, 4], [false, 5]]);
  assert.equal(placeEgg(emptyPets(), tower, 2, progress, catalog).sets.t.egg, 2);
  assert.deepEqual(placeEgg(emptyPets(), tower, 3, progress, catalog), emptyPets());
  const noCommons = { ...emptyPets(), pets: have(1, 2) };
  assert.equal(eggChoices(noCommons, tower, progress, catalog)[0].left, 0);
  assert.equal(incubatorOf(noCommons, tower, progress, catalog).egg, 2, 'only one kind is left, so it goes in by itself');
});

test('an upgrade can be what lets the next egg in', () => {
  const state = { ...holding(null, 0, have(1, 2)) };
  state.sets.t.spare = 45;
  assert.equal(incubatorOf(state, tower, beaten(3), catalog).egg, null, 'every level 1 pet is found');
  const { egg, points } = incubatorOf(state, tower, beaten(4), catalog);
  assert.deepEqual([egg, points], [2, 45]);
});

test('letting an egg go loses its points, but not the spare ones', () => {
  const state = holding(1, 25);
  state.sets.t.spare = 7;
  assert.deepEqual([placeEgg(state, tower, 2, beaten(5), catalog).sets.t].map(({ egg, points, spare }) => [egg, points, spare]), [[2, 7, 0]]);
});

// ------------------------------------------------------------- hatch points
test('harder floors pay more, and each new star pays once', () => {
  assert.deepEqual(win(emptyPets(), 0).parts, { floor: 10, stars: 15 });
  assert.deepEqual(win(emptyPets(), 4, { progress: beaten(4) }).parts, { floor: 15, stars: 15 });
  assert.deepEqual(win(emptyPets(), 11, { progress: beaten(11) }).parts, { floor: 20, stars: 15 });
  assert.deepEqual(win(emptyPets(), 0, { progress: beaten(1, 2) }).parts, { floor: 10, stars: 5 });
  assert.deepEqual(win(emptyPets(), 0, { progress: beaten(1, 3) }).parts, { floor: 10 });
});

test('the same floor again pays half as much each time, and recovers in a few days', () => {
  let state = emptyPets();
  const progress = beaten(1, 3), pay = [];
  for (const time of [NOW, NOW + 1, NOW + 2, NOW + 3, NOW + 4 * DAY]) {
    const after = win(state, 0, { progress, time });
    pay.push(after.points);
    state = after.state;
  }
  assert.deepEqual(pay, [10, 5, 3, 2, 10]);
  assert.equal(win(state, 1, { progress, time: NOW + 4 * DAY + 1 }).parts.floor, 10, 'other floors are not tired');
  assert.equal(pointsAhead(state, tower, 0, progress, catalog, NOW + 4 * DAY + 1), 5);
  assert.equal(pointsAhead(state, tower, 1, progress, catalog, NOW), 25);
});

test('a word missed before pays when he gets it right first try, even if the miss was in a lost battle', () => {
  const lost = afterBattle(emptyPets(), { tower, index: 0 }, { won: false, summary: { stars: 0 }, tried: { right: ['cat'], wrong: ['dog', 'fish'] } }, at());
  assert.equal(lost.points, 0);
  assert.deepEqual(lost.state.sets.t.slips, ['dog', 'fish']);
  const won = win(lost.state, 0, { tried: { right: ['dog', 'cat'], wrong: ['fish', 'bird'] } });
  assert.equal(won.parts.fixed, 3);
  assert.deepEqual(won.state.sets.t.slips, ['fish', 'bird']);
  const many = { ...holding(1, 0) };
  many.sets.t.slips = [...'abcdefgh'];
  assert.equal(win(many, 0, { tried: { right: [...'abcdefgh'], wrong: [] } }).parts.fixed, 15, 'five at most');
});

test('typing: a careful new best speed pays a little more', () => {
  const progress = { t: { f1: { stars: 3, wpm: 12 } } };
  assert.equal(win(emptyPets(), 0, { progress, wpm: 13, accuracy: 97 }).parts.best, 5);
  assert.equal(win(emptyPets(), 0, { progress, wpm: 13, accuracy: 90 }).parts.best, undefined);
  assert.equal(win(emptyPets(), 0, { progress, wpm: 11, accuracy: 99 }).parts.best, undefined);
  assert.equal(win(emptyPets(), 0, { wpm: 11, accuracy: 99 }).parts.best, undefined, 'the first speed is not a record yet');
});

test('a Refresh pays too, and gets tired like a floor', () => {
  const refresh = (state) => afterBattle(state, { tower, refresh: true }, { won: true, summary: { stars: 3 }, tried: nothing }, at(beaten(3)));
  const first = refresh(emptyPets());
  assert.deepEqual(first.parts, { floor: 10 });
  assert.deepEqual([refresh(first.state).points, refresh(first.state).tired], [5, true]);
});

test('points an egg can not use are kept for the next one', () => {
  const after = win(holding(1, 20), 0); // 25 more, and it needs 10
  assert.deepEqual([after.state.sets.t.points, after.state.sets.t.spare], [30, 15]);
  assert.ok(isReady(after.state.sets.t, tower, catalog));
  const next = incubatorOf(hatchEgg(after.state, tower, beaten(1), catalog, { time: NOW }).state, tower, beaten(1), catalog);
  assert.deepEqual([next.egg, next.points, next.spare], [1, 15, 0]);
});

// ------------------------------------------------------------- hatching
test('an egg always hatches a new pet up to its level, until there are none', () => {
  const random = seeded(3), progress = beaten(12);
  let state = emptyPets();
  const found = [];
  for (let i = 0; i < 5; i++) {
    state = placeEgg(state, tower, 3, progress, catalog);
    state = { ...state, sets: { t: { ...state.sets.t, points: 120, spare: 0 } } };
    const { state: after, pet: p } = hatchEgg(state, tower, progress, catalog, { random });
    found.push(p.id);
    state = after;
  }
  assert.deepEqual(found.sort(), ['t-1', 't-2', 't-3', 't-4', 't-5']);
  assert.equal(state.sets.t.egg, null, 'nothing is left to hatch');
  assert.equal(countFound(state, 't', catalog), 5);
  assert.equal(win(state, 0).state.sets.t.egg, null);
});

test('a level 1 egg only ever hatches level 1 pets, and nothing hatches early', () => {
  assert.equal(hatchEgg(holding(1, 29), tower, beaten(12), catalog), null);
  for (const random of [() => 0, () => 0.5, () => 0.999]) assert.equal(hatchEgg(holding(1, 30), tower, beaten(12), catalog, { random }).pet.level, 1);
});

test('better eggs favour their own level, and the odds shown are the odds used', () => {
  const progress = beaten(12), [, two, three] = eggChoices(emptyPets(), tower, progress, catalog);
  assert.deepEqual(three.odds.map((o) => [o.rank.id, o.left, o.percent]), [['c', 1, 80], ['b', 2, 10], ['a', 2, 10]]);
  assert.deepEqual(two.odds.map((o) => o.percent), [80, 20]);
  const random = seeded(5), counts = { 1: 0, 2: 0, 3: 0 };
  for (let i = 0; i < 2000; i++) counts[hatchEgg(holding(3, 120), tower, progress, catalog, { random }).pet.level]++;
  assert.ok(Math.abs(counts[3] - 1600) < 80 && Math.abs(counts[2] - 200) < 60, JSON.stringify(counts));
  // With its own level all found, the others share everything.
  assert.deepEqual(eggChoices({ ...emptyPets(), pets: have(5) }, tower, progress, catalog)[2].odds.map((o) => o.percent), [50, 50]);
});

test('finishing the tower brings its golden egg, once', () => {
  assert.equal(hasGoldenEgg(emptyPets(), tower, beaten(11), catalog), false);
  assert.equal(hatchGoldenEgg(emptyPets(), tower, beaten(11), catalog), null);
  const { state, pet: p } = hatchGoldenEgg(emptyPets(), tower, beaten(12), catalog);
  assert.equal(p, towerPet(tower, catalog));
  assert.equal(hasGoldenEgg(state, tower, beaten(12), catalog), false);
});

// ------------------------------------------------------------- the pet of the week
const list = { id: 'week-01', week: 1, words: [{ word: 'cat' }, { word: 'dog' }] };

const noon = (day) => new Date(2026, 11, day, 12).getTime();

test('a weekly word counts once a day, and a word missed at first can still count later that day', () => {
  const win = (state, right, time) => afterWeek(state, list, right, catalog, { time });
  const first = win(emptyPets(), ['cat'], noon(1));
  assert.equal(first.points, 1);
  assert.equal(isWeekDoneToday(first.state, list, catalog, noon(1)), false, 'dog can still count');
  const second = win(first.state, ['cat', 'dog'], noon(1) + 1000);
  assert.equal(second.points, 1, 'only dog');
  assert.equal(isWeekDoneToday(second.state, list, catalog, noon(1)), true);
  assert.equal(win(second.state, ['cat', 'dog'], noon(1) + 2000).points, 0);
  const lateToEarly = [new Date(2026, 11, 1, 23, 59).getTime(), new Date(2026, 11, 2, 0, 1).getTime()];
  assert.equal(win(second.state, ['cat', 'dog'], lateToEarly[0]).points, 0);
  assert.equal(win(second.state, ['cat', 'dog'], lateToEarly[1]).points, 2, 'a new day starts at midnight');
  assert.equal(isWeekDoneToday(second.state, list, catalog, noon(2)), false);
});

test('weekly points saved before words counted by the day are kept', () => {
  const { weekDays, ...old } = { ...emptyPets(), weeks: { 'week-01': { cat: 2, dog: 1 } } };
  assert.equal(weekWarmth(old, list, catalog).points, 3);
  assert.equal(isWeekDoneToday(old, list, catalog, noon(1)), false);
  const { state, points } = afterWeek(old, list, ['cat', 'dog'], catalog, { time: noon(1) });
  assert.equal(points, 2);
  assert.deepEqual(state.weeks, { 'week-01': { cat: 3, dog: 2 } });
});

test('the pet of the week hatches once every word was right first try on three days', () => {
  let state = emptyPets();
  const points = [];
  [['cat'], ['cat', 'dog'], ['cat', 'dog'], ['cat', 'dog']].forEach((right, i) => {
    assert.equal(isWeekReady(state, list, catalog), false);
    const after = afterWeek(state, list, right, catalog, { time: noon(i + 1) });
    points.push(after.points);
    state = after.state;
  });
  assert.deepEqual(points, [1, 2, 2, 1]);
  assert.deepEqual(weekWarmth(state, list, catalog), { points: 6, cost: 6 });
  const hatched = hatchWeek(state, list, catalog);
  assert.equal(hatched.pet, weekPet(list, catalog));
  assert.equal(hatchWeek(hatched.state, list, catalog), null, 'only once');
});

test('starting out: weeks already won count, and pets from the first version stay his', () => {
  const battles = [
    { list: 'Week 1', result: 'Won', missedWords: ['dog'] }, { list: 'Week 1', result: 'Won', missedWords: [] },
    { list: 'Week 1', result: 'Won', missedWords: ['dog'] },
    { list: 'Week 1', result: 'Lost', missedWords: [] }, { list: 'Week 11', result: 'Won', missedWords: [] },
  ].map((b, i) => ({ ...b, date: new Date(noon([1, 2, 2, 3, 3][i])).toISOString() }));
  const state = startPets({ old: { coins: 5, eggs: [], pets: { pip: { count: 2, first: 9 }, emberling: { count: 1, first: 8 } } }, lists: [list], battles }, catalog);
  assert.deepEqual(state.weeks, { 'week-01': { cat: 2, dog: 1 } });
  assert.deepEqual(state.pets, { 'k1-01': { first: 9 }, 'k1-10': { first: 8 } });
  assert.deepEqual(startPets({ old: null, lists: [list], battles: [] }, catalog), emptyPets());
});

// ------------------------------------------------------------- his pets
test('he can name a pet, and pick one to follow him', () => {
  const state = { ...emptyPets(), pets: have(1) };
  assert.equal(rename(state, 't-1', '  Mr   Egg  ').pets['t-1'].name, 'Mr Egg');
  assert.equal(rename(state, 't-1', 'x'.repeat(40)).pets['t-1'].name.length, LONGEST_NAME);
  assert.deepEqual(rename(rename(state, 't-1', 'Bob'), 't-1', ' ').pets['t-1'], { first: 1 });
  assert.equal(follow(state, 't-1').follower, 't-1');
  assert.equal(follow(state, 't-2').follower, null, "not a pet he doesn't have");
  assert.equal(follow(follow(state, 't-1'), null).follower, null);
});

test('pets are saved, and the first version is still readable', () => {
  const data = new Map(), store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  assert.equal(loadPets(store), null);
  data.set('underspell.pets', JSON.stringify({ version: 1, value: { pets: { dot: { count: 1, first: 3 } } } }));
  assert.equal(loadPets(store), null);
  assert.equal(loadOldPets(store).pets.dot.first, 3);
  savePets(holding(2, 14), store);
  assert.deepEqual(loadPets(store), holding(2, 14));
});

// ------------------------------------------------------------- the real numbers
const settings = read('pets/catalog.json');
const real = buildCatalog(settings, Object.fromEntries(names('pets/sets').map((id) => [id, read(`pets/sets/${id}.json`)])));

test('finishing a tower finds most of its pets, and mastering it finds them all', () => {
  for (const id of ['towers/g3', 'typing/tenkey', 'math/twenty']) {
    const t = { ...read(`${id}.json`), kind: 'spelling' };
    const random = seeded(7);
    let state = emptyPets(), progress = {}, time = NOW;
    /** Beats a floor, then hatches whatever is ready, always taking the best egg. */
    const play = (index, stars) => {
      time += DAY / 4;
      state = afterBattle(state, { tower: t, index }, { won: true, summary: { stars }, tried: nothing }, { progress, catalog: real, time }).state;
      progress = { [t.id]: { ...progress[t.id], [t.floors[index].id]: { stars: Math.max(stars, progress[t.id]?.[t.floors[index].id]?.stars ?? 0) } } };
      while (true) {
        state = hatchEgg(state, t, progress, real, { random })?.state ?? state;
        if (incubatorOf(state, t, progress, real).egg) break;
        const best = eggChoices(state, t, progress, real).findLast((e) => e.open && e.left);
        if (!best) break;
        state = placeEgg(state, t, best.level, progress, real);
      }
    };
    t.floors.forEach((_, i) => play(i, 2)); // once up the tower, with two stars each
    const once = countFound(state, t.id, real);
    assert.ok(once >= 5 && once <= 8, `${t.id}: ${once} of 9 after one climb`);
    t.floors.forEach((_, i) => play(i, 3)); // and again for every third star
    assert.equal(countFound(state, t.id, real), 9, `${t.id}: every pet but the golden egg's`);
    assert.ok(hasGoldenEgg(state, t, progress, real));
  }
});
