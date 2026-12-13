// The Underworld gives every tower its own spot in the cave (src/ui/underworld.js SPOTS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const source = readFileSync(new URL('../src/ui/underworld.js', import.meta.url), 'utf8');
const spots = source.slice(source.indexOf('const SPOTS = {'), source.indexOf('};', source.indexOf('const SPOTS = {')));

test('every tower has a spot in the Underworld', () => {
  for (const dir of ['towers', 'typing', 'math']) {
    for (const file of readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith('.json'))) {
      const { id } = JSON.parse(readFileSync(new URL(`../${dir}/${file}`, import.meta.url), 'utf8'));
      assert.ok(spots.includes(`${id}:`) || spots.includes(`'${id}':`), `${dir}/${file}: tower ${id} has no spot in SPOTS (it would take a spare spot)`);
    }
  }
});
