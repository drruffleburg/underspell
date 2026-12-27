// Checks the pets' files, whatever is in them. pets/README.md explains the rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { names, read, readAll, root } from './files.mjs';
import { buildCatalog } from '../src/engine/pet-catalog.js';

const settings = read('pets/catalog.json');
const files = Object.fromEntries(names('pets/sets').map((id) => [id, read(`pets/sets/${id}.json`)]));
const catalog = buildCatalog(settings, files);
const towers = ['towers', 'typing', 'math'].flatMap(readAll);
const HEX = /^#[0-9a-f]{6}$/;

/** Runs a check on every pet and lists all that fail, so one run shows everything there is to fix. */
const everyPet = (check, pets = catalog.pets) => assert.deepEqual(pets.flatMap((pet) => [check(pet)].flat().filter(Boolean).map((problem) => `${pet.id}: ${problem}`)), []);

test('there is a set for every tower and one for the weekly words, each with its file', () => {
  const ids = settings.sets.map((s) => s.id);
  assert.deepEqual([...ids].sort(), [...towers.map((t) => t.id), 'weekly'].sort());
  assert.deepEqual([...ids].sort(), Object.keys(files).sort(), 'pets/sets/ and "sets" in catalog.json');
  for (const set of settings.sets) if (set.id !== 'weekly') assert.equal(set.rarities?.length, 3, `${set.id} needs three rarities, one for each egg level`);
});

test('types, rarities and titles have names and colours', () => {
  for (const list of [settings.types, settings.rarities]) assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  for (const { id, name, colors, trail } of settings.types) {
    assert.ok(name && colors.length === 3 && colors.every((c) => HEX.test(c)), `${id}: a name and three colours like #ff8a3c`);
    assert.ok(['rise', 'fall', 'spark'].includes(trail), `${id}: trail`);
  }
  for (const { name, color } of [...settings.rarities, ...Object.values(settings.titles)]) assert.ok(name && HEX.test(color), name);
  for (const set of settings.sets) for (const id of set.rarities ?? []) assert.ok(settings.rarities.some((r) => r.id === id), `${set.id}: no rarity called ${id}`);
});

test('every pet has an id of its set, a short name of its own, a line and types that exist', () => {
  assert.equal(new Set(catalog.pets.map((p) => p.id)).size, catalog.pets.length, 'two pets share an id');
  const taken = new Map();
  everyPet((pet) => {
    const twin = taken.get(pet.name);
    taken.set(pet.name, pet.id);
    return [
      !new RegExp(pet.set === 'weekly' ? '^week-\\d\\d$' : `^${pet.set}-\\d\\d$`).test(pet.id) && `the id should be like ${pet.set === 'weekly' ? 'week' : pet.set}-01`,
      !/^[A-Z][A-Z0-9 '-]{0,13}$/.test(pet.name) && `"${pet.name}" should be capitals, 14 letters at most`,
      twin && `${twin} is called ${pet.name} too`,
      !(pet.about?.length <= 60) && `"about" should be 60 letters at most, not ${pet.about?.length}`,
      pet.types.some((t) => !t) && 'a type that is not in catalog.json',
      pet.moves && !['hop', 'float'].includes(pet.moves) && `moves: ${pet.moves}`,
      !pet.rank && 'no rarity: is its level 1, 2, 3 or "tower"?',
    ];
  });
});

test('every tower set has pets for each egg level, and one for finishing the tower', () => {
  for (const { id, pets } of catalog.sets) {
    if (id === 'weekly') continue;
    for (const level of [1, 2, 3]) assert.ok(pets.some((p) => p.level === level), `${id} has no level ${level} pet`);
    assert.equal(pets.filter((p) => p.level === 'tower').length, 1, `${id} needs exactly one "tower" pet`);
  }
});

test('level 1 pets have one type, level 3 and tower pets two, the others one or two', () => {
  everyPet(({ level, types }) => {
    const [min, max] = level === 1 ? [1, 1] : level === 3 || level === 'tower' ? [2, 2] : [1, 2];
    return (types.length < min || types.length > max || new Set(types).size !== types.length) && `${types.length} types`;
  });
});

test('every weekly list has its pet', () => {
  const lists = readdirSync(new URL('words/', root)).map((f) => f.replace('.txt', ''));
  assert.deepEqual(catalog.sets.find((s) => s.id === 'weekly').pets.map((p) => p.id), lists.sort());
});

test('every pet has its three pictures, in the right sizes', () => {
  const size = (path) => { const png = readFileSync(new URL(path, root)); return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`; };
  everyPet((pet) => Object.entries({ idle: '48x48', happy: '48x48', walk: '32x16' }).map(([name, want]) => {
    const path = `assets/pets/${pet.id}/${name}.png`;
    if (!existsSync(new URL(path, root))) return `no ${name}.png. Run: npm run pets -- ${pet.id}`;
    return size(path) !== want && `${name}.png is ${size(path)}, not ${want}`;
  }));
});

test('drawings and "placeholder" agree', async () => {
  for (const set of catalog.sets) {
    const file = new URL(`scripts/pets/${set.id}.mjs`, root);
    const drawings = existsSync(file) ? (await import(file)).default : {};
    for (const id of Object.keys(drawings)) assert.ok(set.pets.some((p) => p.id === id), `scripts/pets/${set.id}.mjs draws ${id}, which is not in its set`);
    everyPet((pet) => pet.placeholder && drawings[pet.id] && 'it is drawn now, so take "placeholder" out of its set file', set.pets);
  }
});
