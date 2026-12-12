import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseFact, parseRange, askFact, explainFact, floorPool, floorQuestions, isRight, filterAnswer, MathProvider, GENERATORS, poolBelow } from '../src/challenges/math.js';
import { emptyMemory, recordFact, recordCopy, factState, quickLimit, isDue, weakness } from '../src/engine/facts.js';
import { Battle } from '../src/engine/battle.js';

const towers = readdirSync(new URL('../math/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../math/${f}`, import.meta.url))));
const bosses = readdirSync(new URL('../bosses/', import.meta.url)).map((f) => f.replace('.json', ''));
const MAIN = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

/** Works a question out from its text, independently of the generator. */
function solve(text) {
  const t = text.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '');
  let m;
  if ((m = /^(\d+) ([-+*/]) (\d+) = \?$/.exec(t))) return eval(`${m[1]}${m[2]}${m[3]}`);
  if ((m = /^(\d+) ([+*]) _ = (\d+)$/.exec(t))) return m[2] === '+' ? m[3] - m[1] : m[3] / m[1];
  if ((m = /^_ ([+*]) (\d+) = (\d+)$/.exec(t))) return m[1] === '+' ? m[3] - m[2] : m[3] / m[2];
  if ((m = /^(\d+) = (\d+) \+ _$/.exec(t))) return m[1] - m[2];
  return undefined;
}

test('fact strings expand ranges, steps and partners', () => {
  assert.deepEqual(parseRange('3..6'), [3, 4, 5, 6]);
  assert.deepEqual(parseRange('10..40:10'), [10, 20, 30, 40]);
  assert.deepEqual(parseFact('9+2..4').map((f) => f.c), [11, 12, 13]);
  assert.deepEqual(parseFact('0..10+_=10').map((f) => [f.a, f.b]).slice(0, 3), [[0, 10], [1, 9], [2, 8]]);
  assert.deepEqual(parseFact('6x7'), [{ op: 'x', a: 6, b: 7, c: 42 }]);
  assert.throws(() => parseFact('nine plus six'));
});

test('every form asks the right question and charts the fact it came from', () => {
  const add = { op: '+', a: 9, b: 6, c: 15 }, mul = { op: 'x', a: 7, b: 6, c: 42 };
  assert.deepEqual(['a+b', 'b+a', 'a+_=c', '_+b=c', 'c=a+_', 'c-a', 'c-b'].map((f) => [askFact(add, f).text, askFact(add, f).expected, askFact(add, f).fact]), [
    ['9 + 6 = ?', '15', '9+6'], ['6 + 9 = ?', '15', '6+9'], ['9 + _ = 15', '6', '9+6'], ['_ + 6 = 15', '9', '9+6'],
    ['15 = 9 + _', '6', '9+6'], ['15 − 9 = ?', '6', '9+6'], ['15 − 6 = ?', '9', '9+6']]);
  assert.equal(askFact(mul, 'c/a').text, '42 ÷ 7 = ?');
  assert.equal(askFact(mul, 'c/a').expected, '6');
  assert.equal(askFact({ op: 'x', a: 0, b: 5, c: 0 }, 'c/a'), null, 'never divides by zero');
});

test('strategies are worked through with the real numbers', () => {
  const q = (fact, form, strategy) => explainFact(askFact(fact, form), strategy);
  assert.equal(q({ op: '+', a: 9, b: 6, c: 15 }, 'a+b', 'makeTen'), '9 + 6 = 10 + 5 = 15');
  assert.equal(q({ op: '+', a: 6, b: 7, c: 13 }, 'a+b', 'nearDoubles'), '6 + 7 = 6 + 6 + 1 = 12 + 1 = 13');
  assert.equal(q({ op: '+', a: 8, b: 6, c: 14 }, 'c-b', 'backToTen'), '14 − 6 = 14 − 4 − 2 = 10 − 2 = 8');
  assert.equal(q({ op: 'x', a: 9, b: 6, c: 54 }, 'a*b', 'x9'), 'Times 9 is times 10, minus one more: 60 − 6 = 54');
  assert.equal(q({ op: 'x', a: 7, b: 6, c: 42 }, 'c/a'), '7 × 6 = 42, so 42 ÷ 7 = 6');
});

test('answers: numbers as numbers, remainders and fractions in any fair form, letters only where asked', () => {
  const n = { answer: 'number', expected: '8' };
  assert.ok(isRight(n, '08'));
  assert.ok(isRight(n, ' 8 '));
  assert.ok(!isRight(n, '9'));
  assert.ok(isRight({ answer: 'number', expected: '0.25' }, '.25'));
  assert.ok(isRight({ answer: 'number', expected: '3000' }, '3,000'));
  const r = { answer: 'remainder', expected: '7 r 1' };
  for (const ok of ['7r1', '7 r 1', '7 R1']) assert.ok(isRight(r, ok), ok);
  assert.ok(!isRight(r, '7'));
  const f = { answer: 'fraction', expected: '4/8' };
  assert.ok(isRight(f, '4/8') && isRight(f, '1/2'));
  assert.ok(!isRight(f, '3/8'));
  assert.ok(isRight({ answer: 'compare', expected: '>' }, '>'));
  assert.ok(isRight({ answer: 'estimate', expected: '1000', exact: 1008 }, '1000'));
  assert.ok(isRight({ answer: 'estimate', expected: '1000', exact: 1008 }, '1008'));
  assert.ok(!isRight({ answer: 'estimate', expected: '1000', exact: 1008 }, '500'));
  assert.equal(filterAnswer('1a2b', 'number'), '12');
  assert.equal(filterAnswer('7 r1x', 'remainder'), '7 r1');
  assert.equal(filterAnswer('ny', 'yn'), 'y', 'one key: the last one pressed');
});

test('every floor of every math tower builds a battle whose answers check out', () => {
  for (const tower of towers) for (let run = 0; run < 15; run++) tower.floors.forEach((floor, i) => {
    const qs = floorQuestions(tower, i);
    assert.ok(qs.length >= 5, `${floor.id}: only ${qs.length} questions`);
    assert.equal(new Set(qs.map((q) => q.id)).size, qs.length, `${floor.id} repeats a question`);
    for (const q of qs) {
      assert.ok(isRight(q, q.expected), `${floor.id}: "${q.text}" doesn't accept its own answer`);
      const worked = q.answer === 'number' ? solve(q.text) : undefined;
      if (worked !== undefined) assert.equal(Number(q.expected), worked, `${floor.id}: "${q.text}" -> ${q.expected}`);
      assert.ok(q.text.length <= 30, `${floor.id}: "${q.text}" is too long for the box`);
      assert.ok(!q.copy || floor.warmup, `${floor.id}: typing check on a floor without warmup`);
    }
  });
});

test('every floor has a boss with math lines, a tip, unique ids, and reviews point below', () => {
  for (const tower of towers) {
    const ids = new Set();
    assert.ok(bosses.includes(tower.refreshBoss), `${tower.id}: refresh boss`);
    for (const floor of tower.floors) {
      assert.ok(bosses.includes(floor.boss), `${floor.id}: no boss called ${floor.boss}`);
      assert.ok(floor.tip, `${floor.id}: no tip`);
      assert.ok(!ids.has(floor.id), `${floor.id} used twice`);
      if (Array.isArray(floor.review)) for (const id of floor.review) assert.ok(ids.has(id), `${floor.id} reviews ${id}, not below`);
      if (floor.make) assert.ok(GENERATORS[floor.make], `${floor.id}: no generator ${floor.make}`);
      ids.add(floor.id);
    }
    assert.ok(tower.floors.at(-1).review, `${tower.id} ends with a final`);
  }
  for (const id of bosses) {
    const { math } = JSON.parse(readFileSync(new URL(`../bosses/${id}.json`, import.meta.url)));
    for (const kind of ['intro', 'turn', 'hit', 'miss', 'win']) assert.ok(math?.[kind]?.length, `${id}: no math ${kind} lines`);
  }
});

test('every math tower is listed in the game', () => {
  for (const tower of towers) assert.ok(MAIN.includes(`'${tower.id.replace('math-', '')}'`), `${tower.id} missing from MATH_TOWERS`);
});

test('a skill floor asks its own facts plus a few review facts, weakest most likely', () => {
  const tower = towers.find((t) => t.id === 'math-twenty');
  const i = tower.floors.findIndex((f) => f.id === 'make-ten-9');
  const own = new Set(floorPool(tower.floors[i]).map((q) => q.id));
  let weakPicked = 0;
  for (let run = 0; run < 200; run++) {
    const qs = floorQuestions(tower, i, { weight: (q) => (q.text === '8 + 8 = ?' ? 50 : 1) });
    assert.ok(qs.slice(0, tower.perFloor).every((q) => own.has(q.id)));
    assert.equal(qs.length, tower.perFloor + tower.reviewFacts);
    if (qs.some((q) => q.text === '8 + 8 = ?')) weakPicked++;
  }
  assert.ok(weakPicked > 150, `the weak fact came up ${weakPicked} of 200 times`);
});

test('fact memory: quick on two days is known, a miss starts again, retries do not count', () => {
  const day1 = new Date(2026, 11, 12, 16).getTime(), day2 = day1 + 26 * 3600e3;
  let m = emptyMemory();
  assert.equal(factState(m.facts['9+6']), 'new');
  m = recordFact(m, '9+6', { correct: true, quick: false, time: day1 });
  assert.equal(factState(m.facts['9+6']), 'slow');
  m = recordFact(m, '9+6', { correct: true, quick: true, time: day1 });
  m = recordFact(m, '9+6', { correct: true, quick: true, time: day1 + 3600e3 });
  assert.equal(factState(m.facts['9+6']), 'quick', 'two quick answers on one day is still one day');
  m = recordFact(m, '9+6', { correct: true, quick: true, time: day2 });
  assert.equal(factState(m.facts['9+6']), 'known');
  assert.ok(!isDue(m.facts['9+6'], day2 + 3600e3));
  assert.ok(isDue(m.facts['9+6'], day2 + 8 * 24 * 3600e3), 'known facts come back after a week');
  m = recordFact(m, '9+6', { correct: false, quick: false, time: day2 });
  assert.equal(factState(m.facts['9+6']), 'missed');
  assert.ok(weakness(m.facts['9+6']) > weakness(undefined));
  assert.equal(m.facts['9+6'].right, 4);
});

test('quick means his own typing time plus thinking time', () => {
  let m = emptyMemory();
  assert.equal(quickLimit(m, 'add', { copyMs: 2500, thinkAddMs: 2000 }), 4500, 'unmeasured: the config default');
  for (const ms of [1200, 1400, 1000]) m = recordCopy(m, ms);
  assert.equal(quickLimit(m, 'add', { thinkAddMs: 2000 }), 3200);
  assert.equal(quickLimit(m, 'mul', { thinkMulMs: 3000 }), 4200);
});

test('a math battle plays through the battle engine untouched', () => {
  const tower = towers.find((t) => t.id === 'math-times');
  const battle = new Battle({ provider: new MathProvider(floorQuestions(tower, 0)), hearts: 5 });
  let turns = 0;
  while (battle.nextChallenge()) {
    const q = battle.current;
    // Miss the first question once, to check it comes back.
    const r = battle.submit(turns++ === 0 ? '999' : q.expected);
    assert.equal(r.correct, turns !== 1);
  }
  const s = battle.summary(true);
  assert.equal(s.misses, 1);
  assert.equal(s.stars, 2);
});

test('typing-speed questions come first', () => {
  const tower = towers.find((t) => t.id === 'math-twenty');
  const p = new MathProvider(floorQuestions(tower, 0));
  assert.ok([p.next(), p.next(), p.next()].every((q) => q.copy));
  assert.ok(!p.next().copy);
  assert.ok(poolBelow(tower, 3).every((q) => !q.copy));
});
