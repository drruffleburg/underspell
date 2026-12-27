// Everything saved in this browser's local storage. Each key holds a version
// number, so later versions of the game can upgrade old saves.
const store = () => globalThis.localStorage;

function load(key, version, fallback, from = store()) {
  try {
    const data = JSON.parse(from.getItem(key));
    return data?.version === version ? data.value : fallback;
  } catch {
    return fallback;
  }
}

function save(key, version, value, to = store()) {
  try {
    to.setItem(key, JSON.stringify({ version, value }));
  } catch (error) {
    console.warn(`Not saved: ${key}`, error);
  }
}

// Past battles. (Kept in the original { version, battles } shape so existing saves still load.)
export function loadBattles(from = store()) {
  try {
    const data = JSON.parse(from.getItem('underspell'));
    return data?.version === 1 ? data.battles : [];
  } catch {
    return [];
  }
}

export function saveBattle(battle, to = store()) {
  try {
    to.setItem('underspell', JSON.stringify({ version: 1, battles: [...loadBattles(to), battle] }));
  } catch (error) {
    console.warn('Score not saved', error);
  }
}

/** Tower progress: { [towerId]: { [floorId]: { stars } } }, and weekly words under "weekly": { [listId]: { stars } } */
export const loadProgress = (from) => load('underspell.towers', 1, {}, from);
export const saveProgress = (progress, to) => save('underspell.towers', 1, progress, to);

/** Bosses already met get a short hello instead of their full introduction. */
export const loadMet = (from) => load('underspell.met', 1, [], from);
export const saveMet = (met, to) => save('underspell.met', 1, met, to);

/** Math fact memory: see src/engine/facts.js. { facts: { "9+6": {...} }, copyMs: [...] } */
export const loadFacts = (from) => load('underspell.facts', 1, { facts: {}, copyMs: [] }, from);
export const saveFacts = (memory, to) => save('underspell.facts', 1, memory, to);

/** Pets, eggs and coins: see src/engine/pets.js. Not used by the game yet. */
export const loadPets = (from) => load('underspell.pets', 1, { coins: 0, lastEgg: 0, eggs: [], pets: {} }, from);
export const savePets = (pets, to) => save('underspell.pets', 1, pets, to);
