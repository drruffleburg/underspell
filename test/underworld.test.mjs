// The Underworld gives every tower its own spot in the cave (src/ui/underworld.js SPOTS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readAll, root } from './files.mjs';

const source = readFileSync(new URL('src/ui/underworld.js', root), 'utf8');
const spots = source.slice(source.indexOf('const SPOTS = {'), source.indexOf('};', source.indexOf('const SPOTS = {')));

test('every tower has a spot in the Underworld', () => {
  for (const dir of ['towers', 'typing', 'math']) {
    for (const { id } of readAll(dir)) {
      assert.ok(spots.includes(`${id}:`) || spots.includes(`'${id}':`), `${dir}: tower ${id} has no spot in SPOTS (it would take a spare spot)`);
    }
  }
});
