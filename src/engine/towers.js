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
  return { ...progress, [floorId]: { ...progress[floorId], stars: Math.max(stars, progress[floorId]?.stars ?? 0) } };
}

/** Typing: keeps the best speed for a floor, as `wpm` (or `kpm`, keys a minute, on ten-key towers). */
export function recordBest(progress, floorId, speed, unit = 'wpm') {
  return { ...progress, [floorId]: { ...progress[floorId], [unit]: Math.max(speed, progress[floorId]?.[unit] ?? 0) } };
}

/**
 * The lines for one typing battle: the floor's own lines, plus review lines
 * from floors below. By default reviews come from the few floors just below
 * (tower.reviewWindow), so old keys keep coming back without early drills
 * filling late floors. A floor with `review` (floor ids, or "all") and
 * `count` mixes that many from those floors instead.
 */
export function floorLines(tower, index, random = Math.random) {
  const floor = tower.floors[index];
  const below = tower.floors.slice(0, index).filter((f) => f.lines?.length);
  const own = floor.lines ?? [];
  const sources = floor.review === 'all' ? below
    : floor.review ? below.filter((f) => floor.review.includes(f.id))
      : below.slice(-(tower.reviewWindow ?? 4));
  const count = floor.review ? floor.count : (tower.reviewLines ?? 0);
  const pool = [...new Set(sources.flatMap((f) => f.lines))].filter((l) => !own.includes(l));
  return [...own, ...shuffle(pool, random).slice(0, count)].map((text) => ({ text }));
}
