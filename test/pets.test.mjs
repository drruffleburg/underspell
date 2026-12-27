import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { emptyPets, floorsBelow, bossCredit, isReady, inNest, giveEgg, buyProblem, buyEgg, moveToNest, beatBoss, rollPet, hatchEgg } from '../src/engine/pets.js';
import { loadPets, savePets } from '../src/engine/storage.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url)));
const catalog = read('pets/pets.json');
const towers = ['towers', 'typing', 'math'].flatMap((dir) => readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => read(`${dir}/${f}`)));
const tower = (id) => towers.find((t) => t.id === id);

/** Progress with the first n floors of each tower beaten: beaten({ g3: 4 }) */
const beaten = (counts) => Object.fromEntries(Object.entries(counts).map(([id, n]) => [id, Object.fromEntries(tower(id).floors.slice(0, n).map((f) => [f.id, { stars: 2 }]))]));
const all = (id) => tower(id).floors.length;
const rules = { startAt: ['g3', 'math-times'], nearFloors: 5, nests: 1, maxEggs: 3 };
const credit = (fight, progress = {}) => bossCredit(fight, { progress, towers, currentWeek: 12, rules });
const floor = (id, number, progress) => credit({ tower: tower(id), index: number - 1 }, progress);

// ------------------------------------------------------------- pets/pets.json, whatever is in it
test('pets.json: ids are unique, and every egg and pet uses a rarity that exists', () => {
  const rarities = catalog.rarities.map((r) => r.id);
  for (const list of [catalog.rarities, catalog.eggs, catalog.pets]) assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  for (const p of catalog.pets) assert.ok(rarities.includes(p.rarity), `${p.id}: no rarity called ${p.rarity}`);
  for (const e of catalog.eggs) {
    assert.ok(Number.isInteger(e.bosses) && e.bosses > 0, `${e.id}: bosses`);
    assert.equal(Object.values(e.odds).reduce((a, b) => a + b, 0), 100, `${e.id}: odds should add up to 100`);
    for (const [id, chance] of Object.entries(e.odds)) {
      assert.ok(rarities.includes(id), `${e.id}: no rarity called ${id}`);
      if (chance > 0) assert.ok(catalog.pets.some((p) => p.rarity === id), `${e.id} can roll ${id}, but no pet has it`);
    }
  }
  for (const r of catalog.rarities) assert.ok(catalog.eggs.some((e) => e.odds[r.id] > 0), `no egg can hatch ${r.name}`);
});

test('pets.json: eggs are listed worst to best', () => {
  const rank = (e) => catalog.rarities.reduce((sum, r, i) => sum + i * (e.odds[r.id] ?? 0), 0);
  for (let i = 1; i < catalog.eggs.length; i++) assert.ok(rank(catalog.eggs[i]) > rank(catalog.eggs[i - 1]), `${catalog.eggs[i].id} should be better than ${catalog.eggs[i - 1].id}`);
});

test('pets.json: the starting towers exist, and every pet and egg has its pictures', () => {
  for (const id of catalog.rules.startAt) assert.ok(tower(id), `startAt: no tower called ${id}`);
  const art = (path) => assert.ok(existsSync(new URL(`../assets/${path}.png`, import.meta.url)), `missing assets/${path}.png`);
  for (const p of catalog.pets) for (const name of ['idle', 'happy']) art(`pets/${p.id}/${name}`);
  for (const e of catalog.eggs) for (const name of ['whole', 'cracked', 'hatching']) art(`eggs/${e.id}/${name}`);
});

// ------------------------------------------------------------- which bosses count
test('the 1st grade tower never counts, beaten or not', () => {
  for (const progress of [{}, beaten({ k1: 10 }), beaten({ k1: all('k1') }), beaten({ k1: all('k1'), g3: 8 })]) {
    tower('k1').floors.forEach((_, i) => assert.deepEqual(floor('k1', i + 1, progress), { counts: false, why: 'too-easy' }));
  }
  assert.equal(floor('math-ten', 1).counts, false);
});

test('his next floor counts, and so does practice on the few just below it', () => {
  const progress = beaten({ g3: 12 }); // floor 13 is next
  assert.equal(floor('g3', 13, progress).counts, true);
  assert.equal(floor('g3', 8, progress).counts, true);
  assert.equal(floor('g3', 7, progress).counts, false);
  assert.equal(floor('g3', 1, progress).counts, false);
});

test('starting out, the end of the tower just below his counts as near his level', () => {
  assert.equal(floor('g2', all('g2')).counts, true);
  assert.equal(floor('g2', all('g2') - 4).counts, true);
  assert.equal(floor('g2', all('g2') - 5).counts, false);
});

test('finishing a tower moves his level up to the next one', () => {
  const progress = beaten({ g3: all('g3'), g4: 3 });
  assert.equal(floorsBelow(tower('g3'), all('g3') - 1, { progress, towers, rules }), 4);
  assert.equal(floor('g3', all('g3'), progress).counts, true);
  assert.equal(floor('g3', all('g3') - 2, progress).counts, false);
  assert.equal(floor('g4', 1, progress).counts, true);
});

test('trying a harder tower counts, and never spoils the one he is climbing', () => {
  const progress = beaten({ g3: 6, g4: 9 });
  assert.equal(floor('g4', 10, progress).counts, true);
  assert.equal(floor('g4', 1, progress).counts, false, 'g4 floor 1 is far below what he can do now');
  assert.equal(floor('g3', 7, progress).counts, true);
  assert.equal(floor('g3', 2, progress).counts, true);
});

test('with every tower finished, the top floors still count', () => {
  const progress = beaten({ g3: all('g3'), g4: all('g4') });
  assert.equal(floor('g4', all('g4'), progress).counts, true);
  assert.equal(floor('g4', 1, progress).counts, false);
  assert.equal(floor('g3', all('g3'), progress).counts, false);
});

test('subjects are separate, and each typing tower is a climb of its own', () => {
  const progress = beaten({ g3: all('g3'), 'math-times': 2, keys: 20 });
  assert.equal(floor('math-times', 1, progress).counts, true);
  assert.equal(floor('tenkey', 1, progress).counts, true);
  assert.equal(floor('keys', 21, progress).counts, true);
  assert.equal(floor('keys', 1, progress).counts, false);
});

test("this week's words always count; another week counts once", () => {
  const progress = { weekly: { 'week-12': { stars: 3 }, 'week-03': { stars: 1 } } };
  const week = (n) => credit({ week: { id: `week-${String(n).padStart(2, '0')}`, week: n } }, progress);
  assert.deepEqual(week(12), { counts: true, why: 'this-week' });
  assert.deepEqual(week(4), { counts: true, why: 'new-week' });
  assert.deepEqual(week(3), { counts: false, why: 'old-week' });
});

test('Refresh counts by its tower; previews and Test Out never count', () => {
  const progress = beaten({ 'math-ten': all('math-ten'), 'math-times': 7 });
  assert.equal(credit({ tower: tower('math-times'), refresh: true }, progress).counts, true);
  assert.equal(credit({ tower: tower('math-ten'), refresh: true }, progress).counts, false);
  assert.equal(credit({ tower: tower('math-times'), index: 7, preview: true }, progress).why, 'not-saved');
  assert.equal(credit({ tower: tower('math-times'), placement: true }, progress).why, 'not-saved');
});

// ------------------------------------------------------------- eggs
// A small catalog of its own, so changing pets.json can't break these.
const mini = {
  rarities: [{ id: 'r1' }, { id: 'r2' }, { id: 'r3' }],
  coins: { win: 10, star: 5 },
  rules,
  eggs: [{ id: 'plain', price: 0, bosses: 2, odds: { r1: 70, r2: 30 } }, { id: 'fancy', price: 30, bosses: 3, odds: { r2: 50, r3: 50 } }, { id: 'prize', bosses: 1, odds: { r3: 100 } }],
  pets: [{ id: 'a', rarity: 'r1' }, { id: 'b', rarity: 'r1' }, { id: 'c', rarity: 'r2' }, { id: 'd', rarity: 'r3' }],
};
const YES = { counts: true, why: 'at-level' }, NO = { counts: false, why: 'too-easy' };

test('a counted win earns coins and warms only the egg in the nest; a win that does not count changes nothing', () => {
  const start = giveEgg(giveEgg(emptyPets(), 'plain'), 'plain');
  const after = beatBoss(start, YES, 3, mini);
  assert.equal(after.coins, 25);
  assert.deepEqual(after.state.eggs.map((e) => e.wins), [1, 0]);
  assert.deepEqual(after.warmed.map((e) => e.id), [1]);
  assert.deepEqual(after.ready, []);
  assert.deepEqual(start.eggs.map((e) => e.wins), [0, 0], 'the old state is untouched');
  assert.deepEqual(beatBoss(start, NO, 3, mini), { state: start, coins: 0, warmed: [], ready: [], found: null });
});

test('the first win that counts finds his first egg, once', () => {
  assert.equal(beatBoss(emptyPets(), NO, 3, mini).found, null);
  const first = beatBoss(emptyPets(), YES, 3, mini);
  assert.deepEqual(first.found, { id: 1, type: 'plain', wins: 0 });
  assert.deepEqual(first.state.eggs, [first.found]);
  const hatched = { ...first.state, eggs: [] };
  assert.equal(beatBoss(hatched, YES, 3, mini).found, null);
});

test('a ready egg leaves the nest to the next egg, and waits to be hatched', () => {
  let state = giveEgg(giveEgg(emptyPets(), 'plain'), 'fancy');
  state = beatBoss(state, YES, 1, mini).state;
  const win = beatBoss(state, YES, 1, mini);
  assert.deepEqual(win.ready.map((e) => e.id), [1]);
  assert.deepEqual(inNest(win.state, mini).map((e) => e.id), [2]);
  assert.deepEqual(beatBoss(win.state, YES, 1, mini).state.eggs.map((e) => e.wins), [2, 1]);
});

test('an egg can be moved into the nest, and the other keeps its wins', () => {
  let state = beatBoss(giveEgg(giveEgg(emptyPets(), 'plain'), 'fancy'), YES, 1, mini).state;
  state = beatBoss(moveToNest(state, 2), YES, 1, mini).state;
  assert.deepEqual(state.eggs, [{ id: 2, type: 'fancy', wins: 1 }, { id: 1, type: 'plain', wins: 1 }]);
  assert.equal(inNest(state, { ...mini, rules: { ...rules, nests: 2 } }).length, 2);
});

test('eggs cost coins, free ones cost nothing, and there is a limit', () => {
  let state = { ...emptyPets(), coins: 40 };
  state = buyEgg(state, 'fancy', mini);
  assert.equal(state.coins, 10);
  assert.equal(buyProblem(state, 'fancy', mini), 'too-few-coins');
  assert.equal(buyEgg(state, 'fancy', mini), state);
  assert.equal(buyProblem(state, 'prize', mini), 'not-for-sale');
  state = buyEgg(buyEgg(state, 'plain', mini), 'plain', mini);
  assert.equal(state.eggs.length, 3);
  assert.equal(buyProblem(state, 'plain', mini), 'too-many-eggs');
  assert.deepEqual(state.eggs.map((e) => e.id), [1, 2, 3]);
});

// ------------------------------------------------------------- hatching
/** A "random" that returns these numbers in turn. */
const rolls = (...numbers) => () => numbers.shift();

test('every egg hatches each rarity exactly as often as its odds say, and each pet of a rarity equally', () => {
  for (const c of [mini, catalog]) for (const egg of c.eggs) {
    const steps = 1000, picks = 60;
    const seen = {};
    for (let i = 0; i < steps; i++) for (let j = 0; j < picks; j++) {
      const { id } = rollPet(egg.id, c, rolls((i + 0.5) / steps, j / picks));
      seen[id] = (seen[id] ?? 0) + 1;
    }
    for (const p of c.pets) {
      const share = (egg.odds[p.rarity] ?? 0) / 100 / c.pets.filter((x) => x.rarity === p.rarity).length;
      assert.ok(Math.abs((seen[p.id] ?? 0) / (steps * picks) - share) < 0.02, `${egg.id}: ${p.id} came up ${seen[p.id] ?? 0} times`);
    }
  }
});

test('hatching needs a ready egg, uses it up, and counts pets he already has', () => {
  let state = giveEgg(emptyPets(), 'prize');
  assert.equal(hatchEgg(state, 1, mini), null);
  assert.equal(hatchEgg(state, 99, mini), null);
  state = beatBoss(state, YES, 1, mini).state;
  assert.ok(isReady(state.eggs[0], mini));
  const first = hatchEgg(state, 1, mini, { time: 1000 });
  assert.equal(first.pet.id, 'd');
  assert.equal(first.isNew, true);
  assert.deepEqual(first.state.eggs, []);
  assert.deepEqual(first.state.pets, { d: { count: 1, first: 1000 } });
  assert.equal(hatchEgg(first.state, 1, mini), null, 'the same egg never hatches twice');
  state = beatBoss(giveEgg(first.state, 'prize'), YES, 1, mini).state;
  const second = hatchEgg(state, 2, mini, { time: 2000 });
  assert.equal(second.isNew, false);
  assert.deepEqual(second.state.pets, { d: { count: 2, first: 1000 } });
});

test('pets survive a round trip through the save, and a new player starts empty', () => {
  let raw = null;
  const store = { getItem: () => raw, setItem: (_, v) => { raw = v; } };
  assert.deepEqual(loadPets(store), emptyPets());
  const state = giveEgg({ ...emptyPets(), coins: 15, pets: { pip: { count: 2, first: 5 } } }, 'speckled');
  savePets(state, store);
  assert.deepEqual(loadPets(store), state);
});
