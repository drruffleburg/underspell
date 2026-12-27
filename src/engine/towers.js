// Mastery towers: which floors are open, and what a win saves.
// `progress` is what's saved for one tower: { [floorId]: { stars, wpm?, kpm? } }.
// No browser code here, so it is unit tested.

export const isUnlocked = (tower, progress, index) => index === 0 || Boolean(progress[tower.floors[index - 1].id]);

export const highestUnlocked = (tower, progress) => {
  let i = 0;
  while (i + 1 < tower.floors.length && isUnlocked(tower, progress, i + 1)) i++;
  return i;
};

/** How many floors are cleared. */
export const countCleared = (tower, progress) => tower.floors.filter((f) => progress[f.id]).length;

/** The highest floor cleared, or -1. */
export const topCleared = (tower, progress) => tower.floors.findLastIndex((f) => progress[f.id]);

/** The floors a review floor mixes: the ones it names, or with "all", every floor below it. */
export function reviewedFloors(tower, index) {
  const { review } = tower.floors[index];
  return tower.floors.slice(0, index).filter((f) => review === 'all' || review.includes(f.id));
}

// ------------------------------------------------------------- saving a win
/** Keeps the best stars per floor. Any win clears the floor. */
export function recordClear(progress, floorId, stars) {
  return { ...progress, [floorId]: { ...progress[floorId], stars: Math.max(stars, progress[floorId]?.stars ?? 0) } };
}

/** Typing: keeps the best speed for a floor, as `wpm` (or `kpm`, keys a minute, on ten-key towers). */
export function recordBest(progress, floorId, speed, unit = 'wpm') {
  return { ...progress, [floorId]: { ...progress[floorId], [unit]: Math.max(speed, progress[floorId]?.[unit] ?? 0) } };
}

/** Ten-key speed is keys a minute (a number is short). Other typing is words a minute. */
export const speedUnit = (tower) => (tower.pad ? 'kpm' : 'wpm');

/**
 * What a win changes. `all` is everything saved: one entry per tower, and
 * weekly words under "weekly". The battle's setup says what was fought, and
 * `summary` is the Battle's summary. A Refresh isn't a floor, so it changes nothing.
 * Returns { progress, firstClear, lastBest }: the new `all`, whether the floor
 * or week was beaten for the first time, and the best typing speed before this win.
 */
export function recordWin(all, { week, tower, index, refresh }, summary) {
  if (refresh) return { progress: all, firstClear: false, lastBest: 0 };
  const key = week ? 'weekly' : tower.id, id = week ? week.id : tower.floors[index].id;
  const before = all[key] ?? {};
  let after = recordClear(before, id, summary.stars);
  const unit = tower && speedUnit(tower), speed = summary[unit];
  if (speed !== undefined) after = recordBest(after, id, speed, unit);
  return { progress: { ...all, [key]: after }, firstClear: !before[id], lastBest: before[id]?.[unit] ?? 0 };
}
