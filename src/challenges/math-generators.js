// Questions that aren't basic facts: two-digit adding, remainders, fractions...
// A floor names one with "make" and can pass it settings. Each makes one random
// question from `random` and the floor's settings.
import { pickOne } from '../engine/random.js';
import { MINUS, TIMES, DIVIDE } from './math-facts.js';

/** A whole number from lo to hi. */
export const int = (random, lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const q = (text, expected, more = {}) => ({ id: text, text, expected: String(expected), answer: 'number', ...more });
/** 1234 -> "1,234" */
const big = (n) => n.toLocaleString('en-US');
/** 0.25 -> "0.25" without float noise */
const dec = (n) => String(Math.round(n * 1000) / 1000);
/** 4/8 -> "1/2" */
const simplest = (n, d) => { const g = gcd(n, d); return d === g ? String(n / g) : `${n / g}/${d / g}`; };

export const GENERATORS = {
  /** How many dots? (a ten-frame picture) */
  dots: (r, { range = [1, 10] }) => {
    const n = int(r, ...range);
    return q('How many dots?', n, { id: `dots ${n}`, picture: { type: 'tenFrame', a: n, b: 0 }, explain: n > 5 ? `5 on top, and ${n - 5} more: ${n}` : `${n} dots` });
  },
  /** one more than 6, ten less than 40 */
  moreLess: (r, { range = [0, 19], step = 1 }) => {
    const n = int(r, ...range), more = r() < 0.5 || n < step;
    const text = `${step === 10 ? 'ten' : 'one'} ${more ? 'more' : 'less'} than ${n}`, answer = more ? n + step : n - step;
    return q(text, answer, { explain: `${text} is ${answer}` });
  },
  /** 35, 40, 45, _ */
  skip: (r, { steps = [2, 5, 10], max = 100 }) => {
    const s = pickOne(steps, r);
    const start = s * int(r, 0, Math.max(0, Math.floor(max / s) - 4));
    const seq = [0, 1, 2, 3].map((i) => start + i * s);
    const text = `${seq.slice(0, 3).map(big).join(', ')}, _`;
    return q(text, seq[3], { explain: `Count by ${s}s: ${seq.map(big).join(', ')}` });
  },
  /** 30 + 10, 50 - 10 */
  tens10: (r) => {
    const n = 10 * int(r, 1, 9), more = n === 10 ? true : n === 90 ? false : r() < 0.5;
    const answer = more ? n + 10 : n - 10;
    return q(`${n} ${more ? '+' : MINUS} 10 = ?`, answer, { explain: `${n / 10} tens ${more ? 'and one more ten' : 'take away one ten'} is ${answer / 10} tens: ${answer}` });
  },
  /** 47 + 10, 63 - 10 */
  tenMore: (r, { range = [11, 89] }) => {
    const n = int(r, ...range), more = r() < 0.5;
    const problem = `${n} ${more ? '+' : MINUS} 10`, answer = more ? n + 10 : n - 10;
    return q(`${problem} = ?`, answer, { explain: `Only the tens change: ${Math.floor(n / 10)} tens becomes ${Math.floor(answer / 10)} tens. ${problem} = ${answer}` });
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
    const tens = b - (b % 10);
    return q(`${a} + ${b} = ?`, a + b, { explain: `Tens first: ${a} + ${tens} = ${a + tens}, then + ${b % 10} = ${a + b}` });
  },
  /** 52 - 18 by counting up */
  countUp: (r) => {
    const from = int(r, 21, 99), take = int(r, 11, from - 3);
    const toTen = (10 - (take % 10)) % 10, ten = take + toTen;
    const steps = toTen ? `${take} + ${toTen} = ${ten}, ` : '';
    return q(`${from} ${MINUS} ${take} = ?`, from - take, { explain: `Count up from ${take}: ${steps}${ten} + ${from - ten} = ${from}. ${toTen ? `${toTen} + ` : ''}${from - ten} = ${from - take}` });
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
    const d = pickOne(dens, r), part = int(r, 2, 10), whole = d * part;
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
    const d = pickOne(by, r), yes = r() < 0.5;
    let n = d * int(r, 3, 60);
    if (!yes) n += int(r, 1, d - 1);
    const rule = { 2: 'Even numbers split by 2.', 3: 'Add the digits: if 3 goes into the sum, 3 goes into the number.', 5: 'Numbers ending in 0 or 5 split by 5.', 9: 'Add the digits: if 9 goes into the sum, 9 goes into the number.', 10: 'Numbers ending in 0 split by 10.' }[d];
    const ok = n % d === 0;
    return q(`Is ${n} divisible by ${d}?`, ok ? 'y' : 'n', { answer: 'yn', explain: `${rule} ${ok ? `${n} ${DIVIDE} ${d} = ${n / d}` : `${n} ${DIVIDE} ${d} leaves ${n % d} over`}` });
  },
  /** 51: prime or composite? */
  prime: (r) => {
    // Half primes, half not, so guessing "composite" doesn't win.
    const prime = r() < 0.5;
    let n;
    do n = int(r, 2, 99); while (isPrime(n) !== prime);
    if (prime) return q(`${n}: prime or composite?`, 'p', { answer: 'pc', explain: `${n} has no factors but 1 and ${n}, so it's prime` });
    let d = 2;
    while (n % d) d++;
    return q(`${n}: prime or composite?`, 'c', { answer: 'pc', explain: `${n} = ${d} ${TIMES} ${n / d}, so it's composite` });
  },
  /** 46 x 100, 3,000 / 10 */
  powersOfTen: (r) => {
    const p = pickOne([10, 100, 1000], r), n = int(r, 2, 99), zeros = String(p).length - 1;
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
    const d = pickOne([3, 4, 5, 6, 8, 10, 12], r), n = int(r, 1, d - 1);
    const sign = 2 * n > d ? '>' : 2 * n < d ? '<' : '=';
    return q(`${n}/${d} _ 1/2`, sign, { answer: 'compare', explain: `Half of ${d} is ${d / 2}. ${n} is ${sign === '>' ? 'more' : sign === '<' ? 'less' : 'the same'}, so ${n}/${d} ${sign} 1/2` });
  },
  /** 3/8 + 2/8 */
  addLike: (r) => {
    const d = pickOne([3, 4, 5, 6, 8, 10, 12], r), a = int(r, 1, d - 1), b = int(r, 1, d - a);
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
    const [n, d] = pickOne([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [1, 100], [3, 100], [27, 100]], r);
    const v = dec(n / d);
    return q(`${n}/${d} as a decimal`, v, { explain: d === 10 || d === 100 ? `${n}/${d} = ${v}` : `${n}/${d} = ${n * (100 / d)}/100 = ${v}` });
  },
  /** 0.6 + _ = 1 */
  makeOne: (r) => {
    const hundredths = r() < 0.4, n = hundredths ? 5 * int(r, 1, 19) : int(r, 1, 9), unit = hundredths ? 100 : 10;
    const a = dec(n / unit), b = dec((unit - n) / unit);
    return q(`${a} + _ = 1`, b, { explain: `${a} is ${n} ${hundredths ? 'hundredths' : 'tenths'}. ${unit - n} more make 1: ${a} + ${b} = 1` });
  },
  /** 48 x 21 is about _ */
  estimate: (r) => {
    const a = int(r, 12, 98), b = int(r, 11, 49);
    const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10;
    return q(`${a} ${TIMES} ${b} is about _`, ra * rb, { answer: 'estimate', exact: a * b, explain: `Round to tens: ${ra} ${TIMES} ${rb} = ${big(ra * rb)}` });
  },
};
