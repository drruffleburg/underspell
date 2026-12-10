import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { floorWords, pickWords, isUnlocked, highestUnlocked, recordClear } from '../src/engine/towers.js';
import { mentions } from '../src/challenges/spelling.js';
import { loadProgress, saveProgress } from '../src/engine/storage.js';
import { parseWords, readTowers } from '../scripts/words.mjs';

// The real towers, with word lines parsed the way the audio script does.
const readTower = (id) => {
  const t = JSON.parse(readFileSync(new URL(`../towers/${id}.json`, import.meta.url)));
  for (const f of t.floors) if (f.words) f.words = parseWords(f.words, f.id);
  return t;
};
const tower = readTower('k1');
const allTowers = readdirSync(new URL('../towers/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => readTower(f.slice(0, -5)));

const noGiveaways = (words) => {
  for (const a of words) for (const b of words) {
    if (a !== b) assert.ok(!mentions(a.sentence, b.word), `"${a.sentence}" shows "${b.word}"`);
  }
};

test('every floor of every tower builds a battle with no repeats and no sentence showing another answer', () => {
  for (const tower of allTowers) for (let run = 0; run < 30; run++) {
    tower.floors.forEach((floor, i) => {
      const words = floorWords(tower, i);
      assert.equal(new Set(words.map((w) => w.word)).size, words.length, floor.id);
      noGiveaways(words);
      if (floor.words) {
        assert.ok(floor.words.every((w) => words.includes(w)), `${floor.id} keeps all its own words`);
        assert.equal(words.length, floor.words.length + (i === 0 ? 0 : tower.reviewWords), floor.id);
      } else {
        assert.equal(words.length, floor.count, floor.id);
      }
    });
  }
});

test('review words only come from floors below', () => {
  const i = tower.floors.findIndex((f) => f.id === 'sh');
  const below = new Set(tower.floors.slice(0, i).flatMap((f) => f.words ?? []).map((w) => w.word));
  for (let run = 0; run < 30; run++) {
    const extra = floorWords(tower, i).filter((w) => !tower.floors[i].words.includes(w));
    assert.ok(extra.every((w) => below.has(w.word)));
  }
});

test('pickWords skips words that clash', () => {
  const chosen = [{ word: 'cat', sentence: 'A cat.' }];
  const pool = [{ word: 'cats', sentence: 'Two cats.' }, { word: 'map', sentence: 'The cat map.' }, { word: 'dog', sentence: 'A dog.' }];
  assert.deepEqual(pickWords(pool, 3, chosen).map((w) => w.word), ['cat', 'dog']);
});

test('floors unlock one at a time, and the best stars are kept', () => {
  let progress = {};
  assert.ok(isUnlocked(tower, progress, 0));
  assert.ok(!isUnlocked(tower, progress, 1));
  progress = recordClear(progress, tower.floors[0].id, 3);
  progress = recordClear(progress, tower.floors[0].id, 1);
  assert.equal(progress[tower.floors[0].id].stars, 3);
  assert.ok(isUnlocked(tower, progress, 1));
  assert.ok(!isUnlocked(tower, progress, 2));
  assert.equal(highestUnlocked(tower, progress), 1);
});

test('progress survives a round trip', () => {
  let raw = null;
  const store = { getItem: () => raw, setItem: (_, v) => { raw = v; } };
  assert.deepEqual(loadProgress(store), {});
  saveProgress({ k1: { 'short-a': { stars: 2 } } }, store);
  assert.deepEqual(loadProgress(store), { k1: { 'short-a': { stars: 2 } } });
});

test('towers are listed in grade order, and every word line passes the audio checks', () => {
  assert.deepEqual(readTowers().map((t) => t.id), ['k1', 'g2', 'g3', 'g4']);
});
