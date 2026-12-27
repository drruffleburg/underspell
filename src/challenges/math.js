// Math: the questions for a battle, and checking the answers. A question is a
// short text such as "9 + 6 = ?" with one right answer. No browser code here,
// so it is unit tested.
//
// A floor in math/*.json says which questions it asks in one of two ways:
//   facts + forms   Basic facts, each asked in several forms: math-facts.js
//   make            A named generator for everything else (two-digit adding,
//                   remainders, fractions...): math-generators.js
import { QuestionQueue } from './queue.js';
import { parseFact, askFact, explainFact, modelFor } from './math-facts.js';
import { GENERATORS, int } from './math-generators.js';
import { shuffle } from '../engine/random.js';
import { reviewedFloors } from '../engine/towers.js';

/**
 * @typedef {{
 *   id: string, text: string, expected: string,
 *   answer: 'number'|'estimate'|'remainder'|'fraction'|'compare'|'yn'|'pc',
 *   fact?: string, timed?: 'add'|'mul', copy?: boolean,
 *   explain?: string, model?: object, picture?: object, exact?: number
 * }} Question
 */

// ------------------------------------------------------------- answers
/** What an answer box lets through, per kind of answer. */
export const ACCEPTS = {
  number: /[0-9.,]/,
  estimate: /[0-9.,]/,
  remainder: /[0-9rR ]/,
  fraction: /[0-9/]/,
  compare: /[<>=]/,
  yn: /[yYnN]/,
  pc: /[pPcC]/,
};
/** Single-key answers: the box holds one key, the last one pressed. */
export const SINGLE_KEY = new Set(['compare', 'yn', 'pc']);
/** A short note beside the answer box saying how to answer. */
export const ANSWER_NOTE = { remainder: 'Remainder: 7 r 1', fraction: 'Like 3/8', compare: '< > or =', yn: 'Y yes · N no', pc: 'P prime · C composite' };

/** Keeps only the keys the answer can use: letters are ignored on number floors. */
export function filterAnswer(text, kind) {
  const ok = ACCEPTS[kind] ?? ACCEPTS.number;
  const kept = [...text].filter((ch) => ok.test(ch)).join('');
  return SINGLE_KEY.has(kind) ? kept.slice(-1) : kept;
}

const toNumber = (text) => {
  const s = text.replace(/[,\s]/g, '');
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
};
const toFraction = (text) => {
  const s = text.replace(/\s/g, '');
  const m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
  return toNumber(s);
};

/** Numbers compare as numbers (08 is 8), remainders as 7r1, 7 r 1 or 7 R1, fractions by value. */
export function isRight(question, answer) {
  const given = answer.trim();
  switch (question.answer) {
    case 'remainder': {
      const want = /^(\d+) r (\d+)$/.exec(question.expected);
      const m = /^(\d+)\s*[rR]\s*(\d+)$/.exec(given);
      return Boolean(m && Number(m[1]) === Number(want[1]) && Number(m[2]) === Number(want[2]));
    }
    case 'fraction': {
      const [n, d] = question.expected.split('/').map(Number);
      return Math.abs(toFraction(given) - n / d) < 1e-9;
    }
    case 'estimate': {
      // The rounded product, or anything within a tenth of the real one.
      const v = toNumber(given);
      return v === Number(question.expected) || Math.abs(v - question.exact) <= question.exact * 0.1;
    }
    case 'compare': case 'yn': case 'pc':
      return given.toLowerCase() === question.expected.toLowerCase();
    default:
      return Math.abs(toNumber(given) - Number(question.expected)) < 1e-9;
  }
}

// ------------------------------------------------------------- floors
/**
 * Every question a floor can ask. Facts expand fully; generators make up to
 * `count` different random questions.
 */
export function floorPool(floor, random = Math.random, count = 40) {
  if (floor.make) {
    const make = GENERATORS[floor.make];
    if (!make) throw new Error(`Unknown generator "${floor.make}"`);
    const out = new Map();
    for (let tries = 0; out.size < count && tries < count * 8; tries++) {
      const one = make(random, floor);
      if (!out.has(one.id)) out.set(one.id, one);
    }
    return [...out.values()];
  }
  if (!floor.facts) return [];
  const { min = -Infinity, max = Infinity } = floor;
  const facts = floor.facts.flatMap(parseFact).filter((f) => f.c >= min && f.c <= max);
  const out = new Map();
  for (const fact of facts) for (const form of floor.forms ?? [fact.op === '+' ? 'a+b' : 'a*b']) {
    const one = askFact(fact, form);
    if (!one || out.has(one.id)) continue;
    one.explain = explainFact(one, floor.strategy);
    one.model = modelFor(one, floor.model);
    out.set(one.id, one);
  }
  return [...out.values()];
}

/** "Type the number you see": measures how long typing a number takes, so "quick" is fair. */
export function copyQuestion(random = Math.random, [lo, hi] = [10, 99]) {
  const n = int(random, lo, hi);
  return { id: `copy ${n}`, text: `Type this number: ${n}`, expected: String(n), answer: 'number', copy: true };
}

/**
 * Picks n questions from a pool, unlike each other, favouring higher weights.
 * Each pick is random, so a weak fact is likely but not certain to come up.
 */
export function pickWeighted(pool, n, weight = () => 1, random = Math.random, taken = new Set()) {
  const left = [...new Map(pool.filter((p) => !taken.has(p.id)).map((p) => [p.id, p])).values()];
  const out = [];
  while (out.length < n && left.length) {
    const ws = left.map(weight);
    let x = random() * ws.reduce((s, w) => s + w, 0);
    let i = 0;
    while (i < left.length - 1 && x >= ws[i]) x -= ws[i++];
    const [one] = left.splice(i, 1);
    out.push(one);
    taken.add(one.id);
  }
  return out;
}

/** The floors below that teach something new. */
const skillFloors = (tower, index) => tower.floors.slice(0, index).filter((f) => !f.review);

/**
 * The questions for one battle on a math floor.
 * A skill floor: `perFloor` of its own, plus `reviewFacts` from the floors
 * below, the weakest most likely. A review floor: `count` from the floors it
 * names ("all" means every floor below). `weight` comes from fact memory.
 */
export function floorQuestions(tower, index, { weight = () => 1, random = Math.random } = {}) {
  const floor = tower.floors[index];
  const taken = new Set();
  const out = [];
  for (let i = 0; i < (floor.warmup ?? 0); i++) {
    let c;
    do c = copyQuestion(random, floor.warmupRange); while (taken.has(c.id));
    taken.add(c.id);
    out.push(c);
  }
  if (!floor.review) {
    const own = shuffle(floorPool(floor, random), random).slice(0, floor.count ?? tower.perFloor ?? 12);
    for (const one of own) taken.add(one.id);
    out.push(...own);
    out.push(...pickWeighted(poolBelow(tower, index - 1, random), tower.reviewFacts ?? 3, weight, random, taken));
    return out;
  }
  // A review floor with its own facts (every fact to 20) asks those. Otherwise it
  // mixes the floors it names, at most 20 from each so one big floor doesn't crowd out the rest.
  const sources = floor.review === 'all' ? skillFloors(tower, index) : reviewedFloors(tower, index);
  const pool = floor.facts ? floorPool(floor, random) : sources.flatMap((f) => shuffle(floorPool(f, random, 20), random).slice(0, 20));
  out.push(...pickWeighted(pool, floor.count ?? 15, weight, random, taken));
  return out;
}

/** Questions from the skill floors 0..index (the ones a kid has met), for review questions and Refresh. */
export const poolBelow = (tower, index, random = Math.random) => skillFloors(tower, index + 1).flatMap((f) => floorPool(f, random, 12));

// ------------------------------------------------------------- questions
export class MathProvider extends QuestionQueue {
  /**
   * @param {Question[]} questions
   * @param {{ ordered?: boolean, requeueAfter?: [number, number], random?: () => number }} [options]
   *   ordered: ask them in the order given, for a test out.
   */
  constructor(questions, { ordered = false, ...options } = {}) {
    // Typing-speed questions come first.
    const copies = questions.filter((x) => x.copy), rest = questions.filter((x) => !x.copy);
    super([...copies, ...(ordered ? rest : shuffle(rest, options.random))].map((x) => ({ ...x, prompt: { text: x.text } })), options);
  }

  /** @returns {import('./queue.js').Result} */
  check(question, answer) {
    return { correct: isRight(question, answer), expected: question.expected, given: answer.trim() };
  }
}
