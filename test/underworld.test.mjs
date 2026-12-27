// The Underworld's cave: src/world/map.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readAll } from './files.mjs';
import { buildMap, ENTRANCE, SPOTS, tileKey, tileOf, walkFrom } from '../src/world/map.js';

const towers = [...readAll('towers').map((t) => ({ ...t, kind: 'spelling' })), ...readAll('typing'), ...readAll('math')];

test('every tower has a spot in the Underworld', () => {
  for (const { id } of towers) assert.ok(SPOTS[id], `tower ${id} has no spot in SPOTS (it would take a spare spot)`);
});

test('every door can be walked to, with today\'s towers and with new ones in the spare spots', () => {
  const more = ['spelling', 'typing', 'math'].map((kind) => ({ id: `new-${kind}`, kind }));
  for (const list of [towers, [...towers, ...more]]) {
    const map = buildMap(list);
    assert.equal(map.objects.filter((o) => o.kind === 'tower').length, list.length);
    const walked = walkFrom(tileOf(ENTRANCE), map.solid);
    for (const { door, tower } of map.objects.filter((o) => o.door)) assert.ok(walked.has(tileKey(tileOf(door))), `${tower?.id ?? 'the weekly board'} is cut off`);
  }
});

test('the cave is laid out the same way every time', () => {
  assert.deepEqual(buildMap(towers).objects, buildMap(towers).objects);
});
