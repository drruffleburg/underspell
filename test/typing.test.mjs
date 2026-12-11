import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LineTyper, TypingProvider, keyFor, keysNeeded, keysTaught, wpm } from '../src/challenges/typing.js';
import { floorLines, recordBest, recordClear } from '../src/engine/towers.js';
import { Battle, typingStars } from '../src/engine/battle.js';

const towers = readdirSync(new URL('../typing/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../typing/${f}`, import.meta.url))));
const keys = towers.find((t) => t.id === 'keys');
const bosses = readdirSync(new URL('../bosses/', import.meta.url)).map((f) => f.replace('.json', ''));

test('every line uses only keys taught on that floor or below', () => {
  const bad = [];
  for (const tower of towers) tower.floors.forEach((floor, i) => {
    const taught = keysTaught(tower, i);
    for (const line of floor.lines ?? []) {
      const extra = [...keysNeeded(line)].filter((k) => !taught.has(k));
      if (extra.length) bad.push(`${floor.id}: "${line}" uses ${extra.join(' ')}`);
    }
  });
  assert.deepEqual(bad, []);
});

test('every floor has a boss, a tip, ids are unique, reviews point below, and lines fit on screen', () => {
  for (const tower of towers) {
    const ids = new Set();
    for (const floor of tower.floors) {
      assert.ok(bosses.includes(floor.boss), `${floor.id}: no boss called ${floor.boss}`);
      assert.ok(floor.tip, `${floor.id}: no tip`);
      assert.ok(!ids.has(floor.id), `${floor.id} used twice`);
      if (Array.isArray(floor.review)) for (const id of floor.review) assert.ok(ids.has(id), `${floor.id} reviews ${id}, not below`);
      for (const line of floor.lines ?? []) assert.ok(line.length <= 64, `${floor.id}: line too long: ${line}`);
      assert.equal(new Set(floor.lines ?? []).size, (floor.lines ?? []).length, `${floor.id} repeats a line`);
      assert.ok(floor.lines?.length || floor.review || floor.dictation, `${floor.id} has nothing to type`);
      ids.add(floor.id);
    }
  }
});

test('the Tower of Keys has 28 floors, each new key taught once', () => {
  assert.equal(keys.floors.length, 28);
  const all = keys.floors.flatMap((f) => f.keys ?? []);
  assert.equal(new Set(all).size, all.length);
  for (const k of 'abcdefghijklmnopqrstuvwxyz;,./\'') assert.ok(all.includes(k), `${k} is never taught`);
});

test('every floor builds a battle of 8 to 10 lines with no repeats, reviews only from below', () => {
  for (let run = 0; run < 20; run++) keys.floors.forEach((floor, i) => {
    if (floor.dictation) return;
    const lines = floorLines(keys, i).map((l) => l.text);
    assert.ok(lines.length >= 8 && lines.length <= 10, `${floor.id}: ${lines.length} lines`);
    assert.equal(new Set(lines).size, lines.length, floor.id);
    const below = new Set(keys.floors.slice(0, i + 1).flatMap((f) => f.lines ?? []));
    assert.ok(lines.every((l) => below.has(l)), floor.id);
  });
});

test('a wrong key never gets through, and every wrong press counts', () => {
  const t = new LineTyper('ad;');
  assert.equal(t.press('a', 0), 'right');
  assert.equal(t.press('s', 100), 'wrong');
  assert.equal(t.press('f', 150), 'wrong');
  assert.equal(t.at, 1);
  assert.equal(t.press('d', 200), 'right');
  assert.equal(t.press(';', 600), 'done');
  assert.deepEqual(t.log(), { mistakes: 2, slipped: ['d'], ms: 600 });
});

test('keys, shifts and fingers', () => {
  assert.deepEqual(keyFor('F'), { key: 'f', shift: true, finger: 'left pointer', shiftKey: 'right shift' });
  assert.deepEqual(keyFor('?'), { key: '/', shift: true, finger: 'right pinky', shiftKey: 'left shift' });
  assert.equal(keyFor('k').shift, false);
  assert.deepEqual([...keysNeeded("It's")].sort(), ["'", 'i', 's', 'shift', 't']);
  assert.equal(wpm(50, 60000), 10);
});

test('a line with 1 mistake hits, 2 costs a heart and comes back; stars follow accuracy, not speed', () => {
  const lines = ['aaa', 'sss', 'ddd', 'fff'].map((text) => ({ text }));
  const provider = new TypingProvider(lines, { allowMistakes: 1, random: () => 0 });
  const battle = new Battle({ provider, hearts: 5 });
  battle.nextChallenge();
  assert.ok(battle.submit({ mistakes: 1, slipped: ['a'], ms: 1000 }).correct);
  battle.nextChallenge();
  const miss = battle.submit({ mistakes: 2, slipped: ['s'], ms: 1000 });
  assert.ok(!miss.correct);
  assert.equal(battle.hearts, 4);
  while (battle.nextChallenge()) battle.submit({ mistakes: 0, slipped: [], ms: 1000 });
  const s = battle.summary(true);
  assert.equal(s.total, 4);
  assert.equal(s.accuracy, Math.round(1000 * 15 / 18) / 10);
  assert.equal(s.stars, 1);
  assert.deepEqual(s.slippedKeys.sort(), ['a', 's']);
  assert.equal(typingStars(true, 0, 50), 3);
  assert.equal(typingStars(true, 1, 95), 2);
  assert.equal(typingStars(false, 0, 100), 0);
});

test('the best speed and best stars are both kept', () => {
  let p = recordClear({}, 'f-j', 2);
  p = recordBest(p, 'f-j', 12);
  p = recordBest(p, 'f-j', 9);
  p = recordClear(p, 'f-j', 1);
  assert.deepEqual(p, { 'f-j': { stars: 2, wpm: 12 } });
});
