// The math challenge provider, a sibling of spelling.js and typing.js with the
// same five methods. A question is a short text such as "9 + 6 = ?" with one
// right answer. No browser code here, so it is unit tested.
//
// A floor in math/*.json says which questions it asks in one of two ways:
//   facts + forms   Basic facts written as short strings with ranges, such as
//                   "9+2..9" (9 plus each of 2 to 9) or "6x1..10", and the
//                   forms each is asked in: "a+b", "c-a", "a*_=c", "c/a"...
//   make            A named generator for everything else (two-digit adding,
//                   remainders, fractions...), with its own settings.
import { shuffle } from './spelling.js';

/**
 * @typedef {{
 *   id: string, text: string, expected: string,
 *   answer: 'number'|'remainder'|'fraction'|'compare'|'yn'|'pc',
 *   fact?: string, timed?: 'add'|'mul', copy?: boolean,
 *   explain?: string, model?: object, picture?: object
 * }} Question
 */

// ------------------------------------------------------------- facts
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

const MINUS = '−', TIMES = '×', DIVIDE = '÷';
const show = { '+': '+', x: TIMES };

/**
 * One fact asked in one form. Returns null when the form makes no sense for
 * the fact (dividing by zero). The chart square is the fact as generated, so
 * 15 - 9 counts towards 9 + 6, and 42 / 7 towards 7 x 6.
 */
export function askFact({ op, a, b, c }, form) {
  const t = op === '+' ? 'add' : 'mul';
  const o = show[op];
  const forms = op === '+' ? {
    'a+b': [`${a} + ${b} = ?`, c, factKey('+', a, b)],
    'b+a': [`${b} + ${a} = ?`, c, factKey('+', b, a)],
    'a+_=c': [`${a} + _ = ${c}`, b, factKey('+', a, b)],
    '_+b=c': [`_ + ${b} = ${c}`, a, factKey('+', a, b)],
    'c=a+_': [`${c} = ${a} + _`, b, factKey('+', a, b)],
    'c-a': [`${c} ${MINUS} ${a} = ?`, b, factKey('+', a, b)],
    'c-b': [`${c} ${MINUS} ${b} = ?`, a, factKey('+', a, b)],
  } : {
    'a*b': [`${a} ${o} ${b} = ?`, c, factKey('x', a, b)],
    'b*a': [`${b} ${o} ${a} = ?`, c, factKey('x', b, a)],
    'a*_=c': a === 0 ? null : [`${a} ${o} _ = ${c}`, b, factKey('x', a, b)],
    '_*b=c': b === 0 ? null : [`_ ${o} ${b} = ${c}`, a, factKey('x', a, b)],
    'c/a': a === 0 ? null : [`${c} ${DIVIDE} ${a} = ?`, b, factKey('x', a, b)],
    'c/b': b === 0 ? null : [`${c} ${DIVIDE} ${b} = ?`, a, factKey('x', a, b)],
  };
  if (!(form in forms)) throw new Error(`Unknown form "${form}" for ${op}`);
  const f = forms[form];
  if (!f) return null;
  const [text, expected, fact] = f;
  return { id: text, text, expected: String(expected), answer: 'number', fact, timed: fact ? t : undefined, family: { op, a, b, c }, form };
}

// ------------------------------------------------------------- strategies
// What the miss box says: the floor's strategy, worked through with these numbers.
const sum = (a, b) => `${a} + ${b}`;
const familyLine = ({ op, a, b, c }, form) => {
  if (op === '+') {
    if (form === 'c-a') return `${a} + ${b} = ${c}, so ${c} ${MINUS} ${a} = ${b}`;
    if (form === 'c-b') return `${a} + ${b} = ${c}, so ${c} ${MINUS} ${b} = ${a}`;
    return null;
  }
  if (form === 'c/a') return `${a} ${TIMES} ${b} = ${c}, so ${c} ${DIVIDE} ${a} = ${b}`;
  if (form === 'c/b') return `${a} ${TIMES} ${b} = ${c}, so ${c} ${DIVIDE} ${b} = ${a}`;
  return null;
};

/** The worked strategy for a fact. `strategy` comes from the floor. */
export function explainFact(q, strategy) {
  const { op, a, b, c } = q.family;
  const swapped = q.form === 'b+a' || q.form === 'b*a';
  const [x, y] = swapped ? [b, a] : [a, b]; // as shown on screen
  const fam = familyLine(q.family, q.form);
  if (op === '+') {
    if (q.form.startsWith('c-')) {
      const take = q.form === 'c-a' ? a : b, left = c - take;
      if (strategy === 'backToTen' && c > 10 && take > c - 10) {
        const first = c - 10, rest = take - first;
        return `${c} ${MINUS} ${take} = ${c} ${MINUS} ${first} ${MINUS} ${rest} = 10 ${MINUS} ${rest} = ${left}`;
      }
      if (strategy === 'partners' && c === 10) return `${take} and ${left} make 10, so 10 ${MINUS} ${take} = ${left}`;
      if (strategy === 'countBack' && take <= 3 && take > 0) {
        const steps = Array.from({ length: take }, (_, i) => c - i - 1).join(', ');
        return `Start at ${c}, count back ${take}: ${steps}. So ${c} ${MINUS} ${take} = ${left}`;
      }
      return fam;
    }
    const missing = q.form.includes('_');
    const line = missing ? `${a} + ${b} = ${c}` : null;
    if (strategy === 'makeTen' && Math.max(a, b) >= 7 && c > 10) {
      // One of the small number goes over to finish the ten: 9 + 6 = 10 + 5.
      const big = Math.max(x, y), small = Math.min(x, y), need = 10 - big, rest = small - need;
      const worked = x >= y ? `${sum(x, y)} = 10 + ${rest} = ${c}` : `${sum(x, y)} = ${rest} + 10 = ${c}`;
      return missing ? `${big} + ${need} = 10, and 10 + ${rest} = ${c}. So ${line}` : worked;
    }
    if (strategy === 'doubles' && a === b) return `Double ${a} is ${c}: ${sum(a, a)} = ${c}`;
    if (strategy === 'nearDoubles' && Math.abs(a - b) === 1) {
      const m = Math.min(a, b);
      return `${sum(x, y)} = ${sum(m, m)} + 1 = ${2 * m} + 1 = ${c}`;
    }
    if (strategy === 'countOn' && Math.min(a, b) <= 2 && Math.min(a, b) > 0) {
      const big = Math.max(a, b), small = Math.min(a, b);
      const steps = Array.from({ length: small }, (_, i) => big + i + 1).join(', ');
      return `Start at ${big}, count on ${small}: ${steps}. So ${sum(x, y)} = ${c}`;
    }
    if (strategy === 'partners' && c === 10) return `${a} and ${b} make 10. So ${line ?? `${sum(x, y)} = ${c}`}`;
    if (strategy === 'teens' && (a === 10 || b === 10)) return `${c} is 10 and ${c - 10}. So ${line ?? `${sum(x, y)} = ${c}`}`;
    if (Math.min(a, b) === 0) return `Adding 0 changes nothing: ${line ?? `${sum(x, y)} = ${c}`}`;
    return line ?? `${sum(x, y)} = ${c}`;
  }
  // times
  if (fam) return fam;
  const missing = q.form.includes('_');
  const plain = `${x} ${TIMES} ${y} = ${c}`;
  const done = (text) => (missing ? `${text}. So ${a} ${TIMES} ${b} = ${c}` : text);
  // The strategy's factor: on a "times 9" floor one of the two is 9.
  const f = { x0: 0, x1: 1, x10: 10, x2: 2, x5: 5, x4: 4, x3: 3, x9: 9, x6: 6, x8: 8 }[strategy];
  const other = f === undefined ? null : a === f ? b : b === f ? a : null;
  const n = other;
  if (n !== null) {
    switch (strategy) {
      case 'x0': return done(`Anything times 0 is 0: ${plain}`);
      case 'x1': return done(`Anything times 1 is itself: ${plain}`);
      case 'x10': return done(`Times 10: put a 0 on the end. ${plain}`);
      case 'x2': return done(`Times 2 is a double: ${n} + ${n} = ${c}`);
      case 'x5': return done(`Times 5 is half of times 10: half of ${10 * n} is ${c}`);
      case 'x4': return done(`Times 4: double, double. ${n} + ${n} = ${2 * n}, ${2 * n} + ${2 * n} = ${c}`);
      case 'x3': return done(`Times 3: double, plus one more. ${2 * n} + ${n} = ${c}`);
      case 'x9': return done(`Times 9 is times 10, minus one more: ${10 * n} ${MINUS} ${n} = ${c}`);
      case 'x6': return done(`Times 6 is times 5, plus one more: ${5 * n} + ${n} = ${c}`);
      case 'x8': return done(`Times 8 is double times 4: ${4 * n} + ${4 * n} = ${c}`);
      default:
    }
  }
  if (strategy === 'squares' && a === b) return done(`${a} rows of ${a}: ${plain}`);
  return done(plain);
}

/** The miss picture for a fact, from the floor's model. */
export function modelFor(q, model) {
  if (!model || !q.family) return undefined;
  const { op, a, b } = q.family;
  if (model === 'tenFrame' && op === '+' && a + b <= 20) return { type: 'tenFrame', a: Math.max(a, b), b: Math.min(a, b) };
  if (model === 'array' && op === 'x' && a > 0 && b > 0) return { type: 'array', rows: Math.min(a, b), cols: Math.max(a, b) };
  if (model === 'numberLine' && op === '+' && q.form.startsWith('c-')) {
    const take = q.form === 'c-a' ? a : b;
    return { type: 'numberLine', from: q.family.c, take };
  }
  return undefined;
}

// ------------------------------------------------------------- generators
// Floors whose questions aren't basic facts. Each makes one random question.
const int = (random, lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
const pickOne = (random, items) => items[Math.floor(random() * items.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const q = (text, expected, more = {}) => ({ id: text, text, expected: String(expected), answer: 'number', ...more });
/** 1234 -> "1,234" */
const big = (n) => n.toLocaleString('en-US');
/** 0.25 -> "0.25" without float noise */
const dec = (n) => String(Math.round(n * 1000) / 1000);

export const GENERATORS = {
  /** How many dots? (a ten-frame picture) */
  dots: (r, { range = [1, 10] }) => {
    const n = int(r, ...range);
    return q(`How many dots? (${n})`, n, { text: 'How many dots?', picture: { type: 'tenFrame', a: n, b: 0 }, id: `dots ${n}`, explain: n > 5 ? `5 on top, and ${n - 5} more: ${n}` : `${n} dots` });
  },
  moreLess: (r, { range = [0, 19], step = 1 }) => {
    const n = int(r, ...range), more = r() < 0.5 || n < step;
    const word = step === 10 ? 'ten' : 'one';
    return q(`${word} ${more ? 'more' : 'less'} than ${n}`, more ? n + step : n - step, { explain: `${word} ${more ? 'more' : 'less'} than ${n} is ${more ? n + step : n - step}` });
  },
  /** 35, 40, 45, _ */
  skip: (r, { steps = [2, 5, 10], max = 100 }) => {
    const s = pickOne(r, steps);
    const start = s * int(r, 0, Math.max(0, Math.floor(max / s) - 4));
    const seq = [0, 1, 2, 3].map((i) => start + i * s);
    const text = `${seq.slice(0, 3).map(big).join(', ')}, _`;
    return q(text, seq[3], { explain: `Count by ${s}s: ${seq.map(big).join(', ')}` });
  },
  /** 47 + 10, 63 - 10 */
  /** 30 + 10, 50 - 10 */
  tens10: (r) => {
    const n = 10 * int(r, 1, 9), more = n === 10 ? true : n === 90 ? false : r() < 0.5;
    return q(`${n} ${more ? '+' : MINUS} 10 = ?`, more ? n + 10 : n - 10, { explain: `${n / 10} tens ${more ? 'and one more ten' : 'take away one ten'} is ${(more ? n + 10 : n - 10) / 10} tens: ${more ? n + 10 : n - 10}` });
  },
  tenMore: (r, { range = [11, 89] }) => {
    const n = int(r, ...range), more = r() < 0.5;
    return q(`${n} ${more ? '+' : MINUS} 10 = ?`, more ? n + 10 : n - 10, { explain: `Only the tens change: ${Math.floor(n / 10)} tens becomes ${Math.floor(n / 10) + (more ? 1 : -1)} tens. ${n} ${more ? '+' : MINUS} 10 = ${more ? n + 10 : n - 10}` });
  },
  /** 43 + 5, 47 + 6 */
  twoPlusOne: (r) => {
    const a = int(r, 11, 89), b = int(r, 2, 9);
    const c = a + b, toTen = 10 - (a % 10);
    const explain = b > toTen && toTen < 10
      ? `${a} + ${b} = ${a} + ${toTen} + ${b - toTen} = ${a + toTen} + ${b - toTen} = ${c}`
      : `${a % 10} + ${b} = ${(a % 10) + b}, so ${a} + ${b} = ${c}`;
    return q(`${a} + ${b} = ?`, c, { explain });
  },
  /** 35 + 24, 38 + 25 */
  twoPlusTwo: (r) => {
    const a = int(r, 12, 79), b = int(r, 11, 99 - a);
    if (b < 11) return GENERATORS.twoPlusTwo(r);
    const tens = b - (b % 10);
    return q(`${a} + ${b} = ?`, a + b, { explain: `Tens first: ${a} + ${tens} = ${a + tens}, then + ${b % 10} = ${a + b}` });
  },
  /** 52 - 18 by counting up */
  countUp: (r) => {
    const big = int(r, 21, 99), small = int(r, 11, big - 3);
    const toTen = (10 - (small % 10)) % 10, ten = small + toTen;
    const steps = toTen ? `${small} + ${toTen} = ${ten}, ` : '';
    return q(`${big} ${MINUS} ${small} = ?`, big - small, { explain: `Count up from ${small}: ${steps}${ten} + ${big - ten} = ${big}. ${toTen ? `${toTen} + ` : ''}${big - ten} = ${big - small}` });
  },
  /** 65 + _ = 100 */
  make100: (r, { by = 5 }) => {
    const a = by * int(r, 1, Math.floor(99 / by));
    return q(`${a} + _ = 100`, 100 - a, { explain: `${a} + ${100 - a} = 100` });
  },
  /** 40 + 30, 90 - 50 */
  tens: (r) => {
    const a = 10 * int(r, 1, 9), b = 10 * int(r, 1, 9);
    if (a + b <= 100 && r() < 0.5) return q(`${a} + ${b} = ?`, a + b, { explain: `${a / 10} tens + ${b / 10} tens = ${(a + b) / 10} tens = ${a + b}` });
    const [x, y] = a >= b ? [a, b] : [b, a];
    return q(`${x} ${MINUS} ${y} = ?`, x - y, { explain: `${x / 10} tens ${MINUS} ${y / 10} tens = ${(x - y) / 10} tens = ${x - y}` });
  },
  /** 300 + 40 + 7, 100 more than 256 */
  placeValue: (r) => {
    const h = int(r, 1, 9), t = int(r, 0, 9), o = int(r, 0, 9), n = 100 * h + 10 * t + o;
    const kind = int(r, 0, 3);
    if (kind === 0) return q(`${100 * h} + ${10 * t} + ${o} = ?`, n, { explain: `${h} hundreds, ${t} tens, ${o} ones: ${n}` });
    if (kind === 1 && n < 900) return q(`100 more than ${n}`, n + 100, { explain: `Only the hundreds change: ${n + 100}` });
    if (kind === 2 && n >= 110) return q(`10 less than ${n}`, n - 10, { explain: `Only the tens change: ${n - 10}` });
    return q(`How many tens in ${n}?`, Math.floor(n / 10), { explain: `${n} is ${Math.floor(n / 10)} tens and ${o} ones` });
  },
  /** double 35, half of 40 */
  doubleHalf: (r) => {
    const n = 5 * int(r, 1, 10) + (r() < 0.4 ? int(r, 1, 4) : 0);
    if (r() < 0.5) return q(`double ${n}`, 2 * n, { explain: `${n} + ${n} = ${2 * n}` });
    const m = 2 * int(r, 3, 50);
    return q(`half of ${m}`, m / 2, { explain: `${m / 2} + ${m / 2} = ${m}, so half of ${m} is ${m / 2}` });
  },
  /** 4 x 30, 60 x 5 */
  timesTens: (r) => {
    const a = int(r, 2, 9), b = int(r, 2, 9), c = a * b;
    const text = r() < 0.5 ? `${a} ${TIMES} ${b * 10} = ?` : `${b * 10} ${TIMES} ${a} = ?`;
    return q(text, c * 10, { explain: `${a} ${TIMES} ${b} = ${c}, so ${a} ${TIMES} ${b} tens = ${c} tens = ${c * 10}` });
  },
  /** round 347 to the nearest 10 */
  round: (r) => {
    const n = int(r, 101, 989), to = r() < 0.5 ? 10 : 100;
    const out = Math.round(n / to) * to;
    const keep = Math.floor(n / to) * to;
    return q(`round ${n} to the nearest ${to}`, out, { explain: `${n} is between ${keep} and ${keep + to}. It's closer to ${out}` });
  },
  /** 7 x 12 = 70 + 14 */
  breakApart: (r) => {
    const a = int(r, 3, 9), b = int(r, 11, 19);
    return q(`${a} ${TIMES} ${b} = ?`, a * b, { explain: `${a} ${TIMES} ${b} = ${a} ${TIMES} 10 + ${a} ${TIMES} ${b - 10} = ${10 * a} + ${a * (b - 10)} = ${a * b}` });
  },
  /** 1/4 of 20; with nonUnit, 3/4 of 20 */
  fractionOf: (r, { dens = [2, 3, 4], nonUnit = false }) => {
    const d = pickOne(r, dens), part = int(r, 2, 10), whole = d * part;
    const n = nonUnit ? int(r, 1, d - 1) : 1;
    if (gcd(n, d) !== 1) return GENERATORS.fractionOf(r, { dens, nonUnit });
    const explain = n === 1 ? `${whole} ${DIVIDE} ${d} = ${part}` : `${whole} ${DIVIDE} ${d} = ${part}, and ${n} of those is ${n * part}`;
    return q(`${n}/${d} of ${whole} = ?`, n * part, { explain });
  },
  /** 24 = 6 x _ */
  factorPair: (r) => {
    const a = int(r, 2, 9), b = int(r, 2, 12);
    return q(`${a * b} = ${a} ${TIMES} _`, b, { explain: `${a} ${TIMES} ${b} = ${a * b}` });
  },
  /** Is 135 divisible by 5? y/n */
  divisible: (r, { by = [2, 3, 5, 9, 10] }) => {
    const d = pickOne(r, by), yes = r() < 0.5;
    let n = d * int(r, 3, 60);
    if (!yes) n += int(r, 1, d - 1);
    const rule = { 2: 'Even numbers split by 2.', 3: 'Add the digits: if 3 goes into the sum, 3 goes into the number.', 5: 'Numbers ending in 0 or 5 split by 5.', 9: 'Add the digits: if 9 goes into the sum, 9 goes into the number.', 10: 'Numbers ending in 0 split by 10.' }[d];
    const ok = n % d === 0;
    return q(`Is ${n} divisible by ${d}?`, ok ? 'y' : 'n', { answer: 'yn', explain: `${rule} ${ok ? `${n} ${DIVIDE} ${d} = ${n / d}` : `${n} ${DIVIDE} ${d} leaves ${n % d} over`}` });
  },
  /** 51: prime or composite? */
  prime: (r) => {
    // Half primes, half not, so guessing "composite" doesn't win.
    const want = r() < 0.5;
    let n;
    do n = int(r, 2, 99); while (isPrime(n) !== want);
    const p = want;
    let d = 2;
    while (!p && n % d) d++;
    return q(`${n}: prime or composite?`, p ? 'p' : 'c', { answer: 'pc', explain: p ? `${n} has no factors but 1 and ${n}, so it's prime` : `${n} = ${d} ${TIMES} ${n / d}, so it's composite` });
  },
  /** 46 x 100, 3,000 / 10 */
  powersOfTen: (r) => {
    const p = pickOne(r, [10, 100, 1000]), n = int(r, 2, 99), zeros = String(p).length - 1;
    if (r() < 0.5) return q(`${n} ${TIMES} ${big(p)} = ?`, n * p, { explain: `Times ${big(p)}: ${zeros} zero${zeros > 1 ? 's' : ''} on the end. ${big(n * p)}` });
    return q(`${big(n * p)} ${DIVIDE} ${big(p)} = ?`, n, { explain: `Divide by ${big(p)}: take ${zeros} zero${zeros > 1 ? 's' : ''} off. ${n}` });
  },
  /** 23 x 4 */
  twoByOne: (r) => {
    const a = int(r, 12, 49), b = int(r, 2, 9), t = a - (a % 10);
    return q(`${a} ${TIMES} ${b} = ?`, a * b, { explain: `${t} ${TIMES} ${b} = ${t * b}, ${a % 10} ${TIMES} ${b} = ${(a % 10) * b}, ${t * b} + ${(a % 10) * b} = ${a * b}` });
  },
  /** 29 / 4 -> 7 r 1 */
  remainder: (r) => {
    const d = int(r, 2, 9), qq = int(r, 2, 10), rem = int(r, 1, d - 1), n = d * qq + rem;
    return q(`${n} ${DIVIDE} ${d} = ?`, `${qq} r ${rem}`, { answer: 'remainder', explain: `${d} ${TIMES} ${qq} = ${d * qq}, and ${rem} left over: ${qq} r ${rem}` });
  },
  /** 2/3 = _/12 */
  equivFraction: (r) => {
    const d = int(r, 2, 6), n = int(r, 1, d - 1), k = int(r, 2, 5);
    if (gcd(n, d) !== 1) return GENERATORS.equivFraction(r);
    return q(`${n}/${d} = _/${d * k}`, n * k, { explain: `${d} ${TIMES} ${k} = ${d * k}, so ${n} ${TIMES} ${k} = ${n * k}: ${n * k}/${d * k}` });
  },
  /** 5/8 _ 1/2 -> > */
  compareHalf: (r) => {
    const d = pickOne(r, [3, 4, 5, 6, 8, 10, 12]), n = int(r, 1, d - 1);
    const sign = 2 * n > d ? '>' : 2 * n < d ? '<' : '=';
    const half = d % 2 ? `${d / 2}` : `${d / 2}`;
    return q(`${n}/${d} _ 1/2`, sign, { answer: 'compare', explain: `Half of ${d} is ${half}. ${n} is ${sign === '>' ? 'more' : sign === '<' ? 'less' : 'the same'}, so ${n}/${d} ${sign} 1/2` });
  },
  /** 3/8 + 2/8 */
  addLike: (r) => {
    const d = pickOne(r, [3, 4, 5, 6, 8, 10, 12]), a = int(r, 1, d - 1), b = int(r, 1, d - a);
    return q(`${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, { answer: 'fraction', explain: `Same size pieces: ${a} + ${b} = ${a + b}, so ${a + b}/${d}${gcd(a + b, d) > 1 ? ` (which is ${simplest(a + b, d)})` : ''}` });
  },
  /** 0.3 = _/10, 0.45 = _/100 */
  tenths: (r) => {
    if (r() < 0.5) { const n = int(r, 1, 9); return q(`0.${n} = _/10`, n, { explain: `0.${n} is ${n} tenths: ${n}/10` }); }
    const n = int(r, 1, 99);
    return q(`${dec(n / 100)} = _/100`, n, { explain: `${dec(n / 100)} is ${n} hundredths: ${n}/100` });
  },
  /** 1/4 -> 0.25 */
  fracToDecimal: (r) => {
    const [n, d] = pickOne(r, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [1, 100], [3, 100], [27, 100]]);
    const v = dec(n / d);
    return q(`${n}/${d} as a decimal`, v, { explain: d === 10 || d === 100 ? `${n}/${d} = ${v}` : `${n}/${d} = ${n * (100 / d)}/100 = ${v}` });
  },
  /** 0.6 + _ = 1 */
  makeOne: (r) => {
    const hundredths = r() < 0.4, n = hundredths ? 5 * int(r, 1, 19) : int(r, 1, 9), unit = hundredths ? 100 : 10;
    const a = dec(n / unit);
    return q(`${a} + _ = 1`, dec((unit - n) / unit), { explain: `${a} is ${n} ${hundredths ? 'hundredths' : 'tenths'}. ${unit - n} more make 1: ${a} + ${dec((unit - n) / unit)} = 1` });
  },
  /** 48 x 21 is about _ */
  estimate: (r) => {
    const a = int(r, 12, 98), b = int(r, 11, 49);
    const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10;
    return q(`${a} ${TIMES} ${b} is about _`, ra * rb, { answer: 'estimate', exact: a * b, explain: `Round to tens: ${ra} ${TIMES} ${rb} = ${big(ra * rb)}` });
  },
};

const simplest = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };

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
  const facts = floor.facts.flatMap(parseFact).filter((f) => (floor.min === undefined || f.c >= floor.min) && (floor.max === undefined || f.c <= floor.max));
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
  if (floor.warmup) for (let i = 0; i < floor.warmup; i++) {
    let c;
    do c = copyQuestion(random, floor.warmupRange); while (taken.has(c.id));
    taken.add(c.id);
    out.push(c);
  }
  if (!floor.review) {
    const own = shuffle(floorPool(floor, random), random).slice(0, floor.count ?? tower.perFloor ?? 12);
    for (const one of own) taken.add(one.id);
    out.push(...own);
    const below = skillFloors(tower, index).flatMap((f) => floorPool(f, random, 12));
    out.push(...pickWeighted(below, tower.reviewFacts ?? 3, weight, random, taken));
    return out;
  }
  // A review floor with its own facts (every fact to 20) asks those. Otherwise it
  // mixes the floors it names, at most 20 from each so one big floor doesn't crowd out the rest.
  const sources = floor.review === 'all' ? skillFloors(tower, index) : tower.floors.filter((f) => floor.review.includes(f.id));
  const pool = floor.facts ? floorPool(floor, random) : sources.flatMap((f) => shuffle(floorPool(f, random, 20), random).slice(0, 20));
  out.push(...pickWeighted(pool, floor.count ?? 15, weight, random, taken));
  return out;
}

/** The facts on floors 0..index (the ones a kid has met), for the Refresh floor and the chart. */
export const poolBelow = (tower, index, random = Math.random) => tower.floors.slice(0, index + 1).filter((f) => !f.review).flatMap((f) => floorPool(f, random, 12));

// ------------------------------------------------------------- provider
export class MathProvider {
  /**
   * @param {Question[]} questions
   * @param {{ requeueAfter?: [number, number], random?: () => number }} [options]
   */
  constructor(questions, { requeueAfter = [2, 3], random = Math.random, ordered = false } = {}) {
    this.random = random;
    this.requeueAfter = requeueAfter;
    this.total = questions.length;
    this.mastered = new Set();
    // Typing-speed questions come first, then the rest shuffled (or in order, for a test out).
    const copies = questions.filter((x) => x.copy), rest = questions.filter((x) => !x.copy);
    this.queue = [...copies, ...(ordered ? rest : shuffle(rest, random))].map((x) => ({ ...x, prompt: { text: x.text } }));
  }

  next() { return this.queue.shift() ?? null; }

  check(challenge, answer) {
    return { correct: isRight(challenge, answer), expected: challenge.expected, given: answer.trim() };
  }

  master(challenge) { this.mastered.add(challenge.id); }

  requeue(challenge) {
    const [min, max] = this.requeueAfter;
    const gap = min + Math.floor(this.random() * (max - min + 1));
    this.queue.splice(Math.min(gap, this.queue.length), 0, challenge);
  }

  progress() { return { mastered: this.mastered.size, total: this.total }; }
}
