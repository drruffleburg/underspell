// Mastery towers: which words a floor uses, and which floors are unlocked.
// No browser code here, so it is unit tested.
import { mentions, shuffle } from '../challenges/spelling.js';

/** Two words clash if either one's sentence would show the other on screen. */
const clash = (a, b) => a.word === b.word || (a.sentence && mentions(a.sentence, b.word)) || (b.sentence && mentions(b.sentence, a.word));

/** Adds up to n words from the pool to `chosen`, skipping any that clash with what's there. */
export function pickWords(pool, n, chosen = [], random = Math.random) {
  const out = [...chosen];
  for (const candidate of shuffle(pool, random)) {
    if (out.length - chosen.length >= n) break;
    if (!out.some((w) => clash(w, candidate))) out.push(candidate);
  }
  return out;
}

const wordFloorsBefore = (tower, index) => tower.floors.slice(0, index).filter((f) => f.words);

/**
 * The words for one battle on a floor.
 * A skill floor: its own words, plus a few review words from earlier floors, so
 * old patterns keep coming back. A review floor: a fresh mix from the floors it
 * names ("all" means every floor below it).
 */
export function floorWords(tower, index, random = Math.random) {
  const floor = tower.floors[index];
  if (floor.words) {
    const pool = wordFloorsBefore(tower, index).flatMap((f) => f.words);
    return pickWords(pool, tower.reviewWords ?? 0, floor.words, random);
  }
  const sources = floor.review === 'all'
    ? wordFloorsBefore(tower, index)
    : tower.floors.filter((f) => floor.review.includes(f.id));
  return pickWords(sources.flatMap((f) => f.words), floor.count, [], random);
}

/** progress looks like { [floorId]: { stars } } for one tower. */
export const isUnlocked = (tower, progress, index) => index === 0 || Boolean(progress[tower.floors[index - 1].id]);

export const highestUnlocked = (tower, progress) => {
  let i = 0;
  while (i + 1 < tower.floors.length && isUnlocked(tower, progress, i + 1)) i++;
  return i;
};

/** Keeps the best stars per floor. Any win clears the floor. */
export function recordClear(progress, floorId, stars) {
  return { ...progress, [floorId]: { stars: Math.max(stars, progress[floorId]?.stars ?? 0) } };
}
