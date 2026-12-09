// Past battles, kept in this browser's local storage.
const KEY = 'underspell';
const VERSION = 1;

export function loadBattles(store = globalThis.localStorage) {
  try {
    const data = JSON.parse(store.getItem(KEY));
    return data?.version === VERSION ? data.battles : [];
  } catch {
    return [];
  }
}

export function saveBattle(battle, store = globalThis.localStorage) {
  const battles = [...loadBattles(store), battle];
  try {
    store.setItem(KEY, JSON.stringify({ version: VERSION, battles }));
  } catch (error) {
    console.warn('Score not saved', error);
  }
}
