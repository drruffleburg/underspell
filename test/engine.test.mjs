import test from 'node:test';
import assert from 'node:assert/strict';
import { SpellingProvider, blankOut } from '../src/challenges/spelling.js';
import { Battle } from '../src/engine/battle.js';
import { diffLetters } from '../src/engine/diff.js';
import { loadBattles, saveBattle } from '../src/engine/storage.js';

const words = (n) => Array.from({ length: n }, (_, i) => ({ word: `word${String.fromCharCode(97 + i)}` }));
const make = (n, options = {}) => new Battle({ provider: new SpellingProvider(words(n)), ...options });

test('boss HP hits zero exactly when the last word is mastered', () => {
  const b = make(7);
  for (let i = 1; i <= 7; i++) {
    const r = b.submit(b.nextChallenge().expected);
    assert.equal(r.won, i === 7);
    assert.ok(Math.abs(b.bossHp - (1 - i / 7)) < 1e-9);
  }
  assert.equal(b.nextChallenge(), null);
  assert.equal(b.summary(true).stars, 3);
});

test('answers ignore case, outer spaces and curly apostrophes, nothing else', () => {
  const p = new SpellingProvider([{ word: "don't" }]);
  const c = p.next();
  assert.ok(p.check(c, '  DON’T ').correct);
  assert.ok(!p.check(c, 'dont').correct);
});

test('a missed word returns after 2 or 3 others and then does full damage', () => {
  const gaps = new Set();
  for (let run = 0; run < 200; run++) {
    const b = make(10);
    const missed = b.nextChallenge().id;
    b.submit('zzz');
    let gap = 0;
    while (b.nextChallenge().id !== missed) { b.submit(b.current.expected); gap++; }
    gaps.add(gap);
    const before = b.bossHp;
    assert.equal(b.submit(missed).comeback, true);
    assert.ok(Math.abs(before - b.bossHp - 0.1) < 1e-9);
  }
  assert.deepEqual([...gaps].sort(), [2, 3]);
});

test('classic: five misses end the battle', () => {
  const b = make(10);
  for (let i = 1; i <= 5; i++) {
    b.nextChallenge();
    assert.equal(b.submit('zzz').outOfHearts, i === 5);
  }
  assert.equal(b.summary(false).stars, 0);
});

test('repair: rebuilding wins the heart back but not the word', () => {
  const b = make(10, { rules: 'repair', hearts: 1 });
  const c = b.nextChallenge();
  assert.equal(b.submit('zzz').outOfHearts, true);
  assert.equal(b.repair(c.expected).outOfHearts, false);
  assert.equal(b.hearts, 1);
  assert.equal(b.bossHp, 1);
  assert.ok(b.provider.queue.includes(c));
  assert.equal(b.summary(true).firstTry, 0);
});

test('sentences hide the word, whatever its case, but not longer words', () => {
  assert.equal(blankOut('Lion cubs follow the lion.', 'lion'), '_____ cubs follow the _____.');
  assert.equal(blankOut('The lions saw a lion.', 'lion'), 'The lions saw a _____.');
  assert.equal(blankOut("I can't. You can.", "can't"), 'I _____. You can.');
  const p = new SpellingProvider([{ word: 'iron', sentence: 'Iron is heavy.' }]);
  assert.equal(p.next().prompt.text, 'Iron is heavy.');
});

test('diff marks only the letters that differ', () => {
  const wrong = (side) => side.filter((l) => !l.ok).map((l) => l.ch).join('');
  let d = diffLetters('seperate', 'separate');
  assert.equal(wrong(d.given), 'e');
  assert.equal(wrong(d.expected), 'a');
  d = diffLetters('diferent', 'different');
  assert.equal(wrong(d.given), '');
  assert.equal(wrong(d.expected), 'f');
  d = diffLetters('', 'cat');
  assert.equal(wrong(d.expected), 'cat');
});

test('scores survive a round trip and corrupt data does not crash', () => {
  let raw = 'not json';
  const store = { getItem: () => raw, setItem: (_, v) => { raw = v; } };
  assert.deepEqual(loadBattles(store), []);
  saveBattle({ score: 80 }, store);
  saveBattle({ score: 90 }, store);
  assert.deepEqual(loadBattles(store).map((b) => b.score), [80, 90]);
});
