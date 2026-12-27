// Basic facts: "9 + 6", the ways to ask it (9 + _ = 15, 15 - 9...), the trick
// that works it out, and the picture that shows it. The floors in math/*.json
// write facts as short strings with ranges, such as "9+2..9" (9 plus each of 2
// to 9) or "6x1..10".

export const MINUS = '−', TIMES = '×', DIVIDE = '÷';

/** "3..7" -> [3,4,5,6,7], "10..90:10" -> [10,20,...,90], "8" -> [8] */
export function parseRange(text) {
  const m = /^(\d+)(?:\.\.(\d+)(?::(\d+))?)?$/.exec(text.trim());
  if (!m) throw new Error(`Bad range "${text}"`);
  const from = Number(m[1]), to = m[2] === undefined ? from : Number(m[2]), step = Number(m[3] ?? 1);
  const out = [];
  for (let n = from; n <= to; n += step) out.push(n);
  return out;
}

/**
 * Expands a fact string into facts { op, a, b, c }.
 *   "9+2..9"     9 + 2, 9 + 3, ... 9 + 9
 *   "0..10+_=10" the partners of 10: 0 + 10, 1 + 9, ...
 *   "6x1..10"    6 x 1 ... 6 x 10
 */
export function parseFact(text) {
  const s = text.replace(/\s+/g, '');
  const partners = /^(.+)\+_=(\d+)$/.exec(s);
  if (partners) {
    const total = Number(partners[2]);
    return parseRange(partners[1]).filter((a) => a <= total).map((a) => ({ op: '+', a, b: total - a, c: total }));
  }
  const m = /^(.+?)([+x])(.+)$/.exec(s);
  if (!m) throw new Error(`Bad fact "${text}"`);
  const op = m[2];
  const out = [];
  for (const a of parseRange(m[1])) for (const b of parseRange(m[3])) out.push({ op, a, b, c: op === '+' ? a + b : a * b });
  return out;
}

/** Where a fact sits on the fact chart: "9+6" or "6x7". Only facts up to 10 and 10 are charted. */
export const factKey = (op, a, b) => (a <= 10 && b <= 10 ? `${a}${op}${b}` : null);

/**
 * One fact asked in one form. Returns null when the form makes no sense for
 * the fact (dividing by zero). The chart square is the fact as generated, so
 * 15 - 9 counts towards 9 + 6, and 42 / 7 towards 7 x 6.
 */
export function askFact({ op, a, b, c }, form) {
  const key = factKey(op, a, b), swapped = factKey(op, b, a);
  const forms = op === '+' ? {
    'a+b': [`${a} + ${b} = ?`, c, key],
    'b+a': [`${b} + ${a} = ?`, c, swapped],
    'a+_=c': [`${a} + _ = ${c}`, b, key],
    '_+b=c': [`_ + ${b} = ${c}`, a, key],
    'c=a+_': [`${c} = ${a} + _`, b, key],
    'c-a': [`${c} ${MINUS} ${a} = ?`, b, key],
    'c-b': [`${c} ${MINUS} ${b} = ?`, a, key],
  } : {
    'a*b': [`${a} ${TIMES} ${b} = ?`, c, key],
    'b*a': [`${b} ${TIMES} ${a} = ?`, c, swapped],
    'a*_=c': a !== 0 && [`${a} ${TIMES} _ = ${c}`, b, key],
    '_*b=c': b !== 0 && [`_ ${TIMES} ${b} = ${c}`, a, key],
    'c/a': a !== 0 && [`${c} ${DIVIDE} ${a} = ?`, b, key],
    'c/b': b !== 0 && [`${c} ${DIVIDE} ${b} = ?`, a, key],
  };
  if (!(form in forms)) throw new Error(`Unknown form "${form}" for ${op}`);
  if (!forms[form]) return null;
  const [text, expected, fact] = forms[form];
  const timed = fact ? (op === '+' ? 'add' : 'mul') : undefined;
  return { id: text, text, expected: String(expected), answer: 'number', fact, timed, family: { op, a, b, c }, form };
}

// ------------------------------------------------------------- strategies
// What the miss box says: the floor's strategy, worked through with these
// numbers. A strategy that doesn't fit the fact falls back to a plain line.

/** The worked strategy for a fact. `strategy` comes from the floor. */
export function explainFact(question, strategy) {
  if (question.form.startsWith('c-')) return explainTaking(question, strategy);
  if (question.form.startsWith('c/')) return explainDividing(question);
  return question.family.op === '+' ? explainAdding(question, strategy) : explainTimes(question, strategy);
}

/** "9, 8, 7": the numbers said out loud when counting on (or back) from a number. */
const counting = (from, steps, way) => Array.from({ length: steps }, (_, i) => from + way * (i + 1)).join(', ');

function explainTaking({ form, family: { a, b, c } }, strategy) {
  const [take, left] = form === 'c-a' ? [a, b] : [b, a];
  const answer = `${c} ${MINUS} ${take} = ${left}`;
  if (strategy === 'backToTen' && c > 10 && take > c - 10) {
    const first = c - 10, rest = take - first;
    return `${c} ${MINUS} ${take} = ${c} ${MINUS} ${first} ${MINUS} ${rest} = 10 ${MINUS} ${rest} = ${left}`;
  }
  if (strategy === 'partners' && c === 10) return `${take} and ${left} make 10, so ${answer}`;
  if (strategy === 'countBack' && take <= 3 && take > 0) return `Start at ${c}, count back ${take}: ${counting(c, take, -1)}. So ${answer}`;
  return `${a} + ${b} = ${c}, so ${answer}`;
}

function explainAdding({ form, family: { a, b, c } }, strategy) {
  const [x, y] = form === 'b+a' ? [b, a] : [a, b]; // as shown on screen
  const big = Math.max(a, b), small = Math.min(a, b);
  const missing = form.includes('_');
  const line = missing ? `${a} + ${b} = ${c}` : `${x} + ${y} = ${c}`;
  if (strategy === 'makeTen' && big >= 7 && c > 10) {
    // Some of the small number goes over to finish the ten: 9 + 6 = 10 + 5.
    const need = 10 - big, rest = small - need;
    if (missing) return `${big} + ${need} = 10, and 10 + ${rest} = ${c}. So ${line}`;
    return x >= y ? `${x} + ${y} = 10 + ${rest} = ${c}` : `${x} + ${y} = ${rest} + 10 = ${c}`;
  }
  if (strategy === 'doubles' && a === b) return `Double ${a} is ${c}: ${a} + ${a} = ${c}`;
  if (strategy === 'nearDoubles' && big - small === 1) return `${x} + ${y} = ${small} + ${small} + 1 = ${2 * small} + 1 = ${c}`;
  if (strategy === 'countOn' && small <= 2 && small > 0) return `Start at ${big}, count on ${small}: ${counting(big, small, 1)}. So ${x} + ${y} = ${c}`;
  if (strategy === 'partners' && c === 10) return `${a} and ${b} make 10. So ${line}`;
  if (strategy === 'teens' && (a === 10 || b === 10)) return `${c} is 10 and ${c - 10}. So ${line}`;
  if (small === 0) return `Adding 0 changes nothing: ${line}`;
  return line;
}

/** Each times strategy: the factor it is about, and how it works for that factor times n. */
const TIMES_TRICKS = {
  x0: [0, (n, c, plain) => `Anything times 0 is 0: ${plain}`],
  x1: [1, (n, c, plain) => `Anything times 1 is itself: ${plain}`],
  x2: [2, (n, c) => `Times 2 is a double: ${n} + ${n} = ${c}`],
  x3: [3, (n, c) => `Times 3: double, plus one more. ${2 * n} + ${n} = ${c}`],
  x4: [4, (n, c) => `Times 4: double, double. ${n} + ${n} = ${2 * n}, ${2 * n} + ${2 * n} = ${c}`],
  x5: [5, (n, c) => `Times 5 is half of times 10: half of ${10 * n} is ${c}`],
  x6: [6, (n, c) => `Times 6 is times 5, plus one more: ${5 * n} + ${n} = ${c}`],
  x8: [8, (n, c) => `Times 8 is double times 4: ${4 * n} + ${4 * n} = ${c}`],
  x9: [9, (n, c) => `Times 9 is times 10, minus one more: ${10 * n} ${MINUS} ${n} = ${c}`],
  x10: [10, (n, c, plain) => `Times 10: put a 0 on the end. ${plain}`],
};

function explainTimes({ form, family: { a, b, c } }, strategy) {
  const plain = form === 'b*a' ? `${b} ${TIMES} ${a} = ${c}` : `${a} ${TIMES} ${b} = ${c}`;
  const [factor, trick] = TIMES_TRICKS[strategy] ?? [];
  let text = plain;
  if (a === factor || b === factor) text = trick(a === factor ? b : a, c, plain);
  else if (strategy === 'squares' && a === b) text = `${a} rows of ${a}: ${plain}`;
  return form.includes('_') ? `${text}. So ${a} ${TIMES} ${b} = ${c}` : text;
}

function explainDividing({ form, family: { a, b, c } }) {
  const [by, answer] = form === 'c/a' ? [a, b] : [b, a];
  return `${a} ${TIMES} ${b} = ${c}, so ${c} ${DIVIDE} ${by} = ${answer}`;
}

/** The miss picture for a fact, from the floor's model. */
export function modelFor(q, model) {
  if (!model || !q.family) return undefined;
  const { op, a, b } = q.family;
  if (model === 'tenFrame' && op === '+' && a + b <= 20) return { type: 'tenFrame', a: Math.max(a, b), b: Math.min(a, b) };
  if (model === 'array' && op === 'x' && a > 0 && b > 0) return { type: 'array', rows: Math.min(a, b), cols: Math.max(a, b) };
  if (model === 'numberLine' && op === '+' && q.form.startsWith('c-')) {
    return { type: 'numberLine', from: q.family.c, take: q.form === 'c-a' ? a : b };
  }
  return undefined;
}
