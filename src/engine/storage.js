// Everything saved in this browser's local storage. Each key holds a version
// number, so later versions of the game can upgrade old saves.
import { emptyMemory } from './facts.js';

/** Null when the browser blocks storage: then nothing is saved, and the game still plays. */
function store() {
  try { return globalThis.localStorage; } catch { return null; }
}

function read(key, from) {
  try { return JSON.parse(from.getItem(key)); } catch { return null; }
}
function write(key, data, to) {
  try {
    to.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn(`Not saved: ${key}`, error);
  }
}

function load(key, version, fallback, from = store()) {
  const data = read(key, from);
  return data?.version === version ? data.value : fallback;
}
const save = (key, version, value, to = store()) => write(key, { version, value }, to);

// Past battles. (Kept in the original { version, battles } shape so existing saves still load.)
export function loadBattles(from = store()) {
  const data = read('underspell', from);
  return data?.version === 1 ? data.battles : [];
}
export const saveBattle = (battle, to = store()) => write('underspell', { version: 1, battles: [...loadBattles(to), battle] }, to);

/** Tower progress: { [towerId]: { [floorId]: { stars } } }, and weekly words under "weekly": { [listId]: { stars } } */
export const loadProgress = (from) => load('underspell.towers', 1, {}, from);
export const saveProgress = (progress, to) => save('underspell.towers', 1, progress, to);

/** Bosses already met get a short hello instead of their full introduction. */
export const loadMet = (from) => load('underspell.met', 1, [], from);
export const saveMet = (met, to) => save('underspell.met', 1, met, to);

/** Math fact memory: see src/engine/facts.js. */
export const loadFacts = (from) => load('underspell.facts', 1, emptyMemory(), from);
export const saveFacts = (memory, to) => save('underspell.facts', 1, memory, to);

/** Pets, eggs and incubators: see src/engine/pets.js. Null when none were saved yet. */
export const loadPets = (from) => load('underspell.pets', 2, null, from);
export const savePets = (pets, to) => save('underspell.pets', 2, pets, to);
/** The first version's pets and eggs (a few days in December 2026). */
export const loadOldPets = (from) => load('underspell.pets', 1, null, from);

/** On/off switches ("underspell.muted", "underspell.music") are a bare 1 or 0. */
export const loadSwitch = (key, fallback, from = store()) => ({ 1: true, 0: false }[read(key, from)] ?? fallback);
export const saveSwitch = (key, on, to = store()) => write(key, on ? 1 : 0, to);
