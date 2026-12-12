// Fact memory for the math towers: per fact, how often it was right, how
// recently, and whether it was quick. Spelling forgets everything when a battle
// ends; math keeps this so the fact chart can light up and review questions
// can favour the weak facts. No browser code here, so it is unit tested.
//
// Speed is recorded but never shown as a clock. A right answer faster than the
// threshold is "quick". A fact is "known" once it was quick on two different
// days, with no miss since. Stars and floor clears never depend on speed.

const DAY = 24 * 60 * 60 * 1000;
export const dayOf = (time) => new Date(time).toLocaleDateString('en-CA'); // 2026-12-12, local time

/** An empty memory: { facts: { "9+6": {...} }, copyMs: [recent times to type a number] } */
export const emptyMemory = () => ({ facts: {}, copyMs: [] });

const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/**
 * How long counts as quick for this question. The time it takes him to type a
 * number he can see (measured by "type this number" questions), plus thinking
 * time: about 2 seconds for adding, 3 for times. All of it set in config.json.
 */
export function quickLimit(memory, timed, settings = {}) {
  const copy = median(memory.copyMs) ?? settings.copyMs ?? 2500;
  return copy + (timed === 'mul' ? settings.thinkMulMs ?? 3000 : settings.thinkAddMs ?? 2000);
}

/** Notes a "type this number" time. Keeps the last 9, so it follows his typing as it speeds up. */
export function recordCopy(memory, ms) {
  return { ...memory, copyMs: [...memory.copyMs, Math.round(ms)].slice(-9) };
}

/**
 * Notes one first try at a fact. Retries after a miss in the same battle don't
 * count: they show the fact was just seen, not remembered.
 */
export function recordFact(memory, key, { correct, quick, time = Date.now() }) {
  const was = memory.facts[key] ?? { right: 0, wrong: 0, quickDays: [] };
  const day = dayOf(time);
  const quickDays = !correct ? [] // a miss starts the count again
    : quick && !was.quickDays.includes(day) ? [...was.quickDays, day].slice(-5) : was.quickDays;
  const fact = { right: was.right + (correct ? 1 : 0), wrong: was.wrong + (correct ? 0 : 1), quickDays, last: time, lastOk: correct, lastQuick: Boolean(correct && quick) };
  return { ...memory, facts: { ...memory.facts, [key]: fact } };
}

/**
 * Where a fact stands, as the chart colours it:
 *   new    not met yet (grey)
 *   missed the last try was wrong (red)
 *   slow   right, not yet quick (yellow)
 *   quick  right and quick, on one day so far (yellow with a lightning mark)
 *   known  quick on two different days (green)
 */
export function factState(fact) {
  if (!fact) return 'new';
  if (!fact.lastOk) return 'missed';
  if (fact.quickDays.length >= 2) return 'known';
  return fact.quickDays.length ? 'quick' : 'slow';
}

/** How much a fact needs practice: higher comes up more in reviews and Refresh. */
export function weakness(fact, now = Date.now()) {
  switch (factState(fact)) {
    case 'new': return 1.5;
    case 'missed': return 5;
    case 'slow': return 3;
    case 'quick': return 2;
    default: return 0.3 + Math.min(2, (now - fact.last) / (7 * DAY)); // known facts come back slowly
  }
}

/** Due for a Refresh: met, and not yet known, or known but not seen for a week. */
export function isDue(fact, now = Date.now()) {
  const state = factState(fact);
  if (state === 'new') return false;
  return state !== 'known' || now - fact.last >= 7 * DAY;
}
