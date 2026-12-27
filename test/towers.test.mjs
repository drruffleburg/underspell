import test from 'node:test';
import assert from 'node:assert/strict';
import { names, read } from './files.mjs';
import { isUnlocked, highestUnlocked, countCleared, topCleared, recordClear, recordWin } from '../src/engine/towers.js';
import { floorWords, mentions, pickWords } from '../src/challenges/spelling.js';
import { loadProgress, loadSwitch, saveProgress, saveSwitch } from '../src/engine/storage.js';
import { parseWords, readTowers } from '../scripts/words.mjs';

// The real towers, with word lines parsed the way the audio script does.
const readTower = (id) => {
  const t = read(`towers/${id}.json`);
  for (const f of t.floors) if (f.words) f.words = parseWords(f.words, f.id);
  return t;
};
const tower = readTower('k1');
const allTowers = names('towers').map(readTower);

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

test('a win saves stars and speed under its tower or week, and says what is new', () => {
  const typing = read('typing/keys.json'), pad = read('typing/tenkey.json'), week = { id: 'week-3' };
  const floor = typing.floors[0].id, other = { g2: { x: { stars: 1 } } };
  const first = recordWin(other, { tower: typing, index: 0 }, { stars: 2, wpm: 9 });
  assert.deepEqual(first, { progress: { ...other, keys: { [floor]: { stars: 2, wpm: 9 } } }, firstClear: true, lastBest: 0 });
  const second = recordWin(first.progress, { tower: typing, index: 0 }, { stars: 1, wpm: 7 });
  assert.deepEqual(second, { progress: first.progress, firstClear: false, lastBest: 9 }, 'the best stars and speed stay');
  assert.deepEqual(recordWin({}, { tower: pad, index: 0 }, { stars: 3, wpm: 1, kpm: 40 }).progress.tenkey, { [pad.floors[0].id]: { stars: 3, kpm: 40 } });
  assert.deepEqual(recordWin(other, { week }, { stars: 3 }), { progress: { ...other, weekly: { 'week-3': { stars: 3 } } }, firstClear: true, lastBest: 0 });
  assert.equal(recordWin(other, { tower: typing, refresh: true }, { stars: 3 }).progress, other, 'a Refresh is not a floor');
});

test('cleared floors are counted, and a test out can leave gaps below the top one', () => {
  const progress = { [tower.floors[0].id]: { stars: 0 }, [tower.floors[2].id]: { stars: 1 } };
  assert.equal(countCleared(tower, progress), 2);
  assert.equal(topCleared(tower, progress), 2);
  assert.equal(topCleared(tower, {}), -1);
});

test('the game plays on when the browser blocks storage, and switches are kept when it does not', (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.deepEqual(loadProgress(null), {});
  assert.doesNotThrow(() => saveProgress({ k1: {} }, null));
  assert.equal(loadSwitch('underspell.music', true, null), true);
  const saved = {}, store = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } };
  assert.equal(loadSwitch('underspell.music', true, store), true);
  saveSwitch('underspell.music', false, store);
  assert.equal(saved['underspell.music'], '0');
  assert.equal(loadSwitch('underspell.music', true, store), false);
});

test('towers are listed in grade order, and every word line passes the audio checks', () => {
  assert.deepEqual(readTowers().map((t) => t.id), ['k1', 'g2', 'g3', 'g4']);
});
