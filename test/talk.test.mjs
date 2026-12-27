// Bosses are written for spelling, and talk about lines or numbers in the other battles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bosses, read } from './files.mjs';
import { mathTalk, typingTalk } from '../src/engine/talk.js';

test('words are swapped whole, with their capitals', () => {
  const boss = { name: 'X', lines: { hit: ['* You SPELLED it! Words, words. Swordfish.'], win: '* Good Speller.' } };
  assert.deepEqual(typingTalk(boss), { name: 'X', lines: { hit: ['* You TYPED it! Lines, lines. Swordfish.'], win: '* Good Typist.' } });
  assert.deepEqual(mathTalk({ ...boss, math: { win: ['* Mine.'] } }).lines, { hit: ['* You SOLVED it! Numbers, numbers. Swordfish.'], win: ['* Mine.'] });
});

test('no boss talks about spelling in a typing battle', () => {
  for (const id of bosses) for (const line of Object.values(typingTalk(read(`bosses/${id}.json`)).lines).flat()) assert.doesNotMatch(line, /\bspell(s|ed|ing|ers?)?\b/i, id);
});
