import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { bosses, names, read, readAll, root } from './files.mjs';
import { TOWER_FILES } from '../src/game.js';

// The dialogue box holds two lines of about 47 characters.
const FITS = 92;

test('every boss line fits in the dialogue box', () => {
  const tooLong = [];
  for (const id of bosses) {
    const boss = read(`bosses/${id}.json`);
    for (const line of Object.values(boss.lines).flat()) if (line.length > FITS) tooLong.push(`${id}: (${line.length}) ${line}`);
  }
  assert.deepEqual(tooLong, []);
});

test('every boss has the lines and art the game uses', () => {
  for (const id of bosses) {
    const boss = read(`bosses/${id}.json`);
    for (const kind of ['intro', 'again', 'hit', 'comeback', 'miss', 'half', 'last', 'win', 'rest', 'flee']) assert.ok(boss.lines[kind], `${id} needs "${kind}" lines`);
    for (const image of [...boss.layers.map((l) => l.image).filter((n) => n !== 'face'), 'idle', 'smug', 'hurt', 'beaten']) {
      assert.ok(existsSync(new URL(`assets/bosses/${id}/${image}.png`, root)), `${id}/${image}.png`);
    }
  }
});

test('every tower floor has a boss that exists, and sentences fit on screen', () => {
  for (const tower of readAll('towers')) {
    for (const floor of tower.floors) {
      assert.ok(bosses.includes(floor.boss), `${floor.id}: no boss called ${floor.boss}`);
      for (const line of floor.intro ?? []) assert.ok(line.length <= FITS, `${floor.id} intro too long: ${line}`);
      for (const w of floor.words ?? []) assert.ok(w.length < FITS, `${floor.id}: sentence too long: ${w}`);
    }
  }
});

test('there are enough bosses for a 30-floor tower, each using an attack and motions the game knows', () => {
  assert.ok(bosses.length >= 30, `only ${bosses.length} bosses`);
  const scene = readFileSync(new URL('src/ui/scene.js', root), 'utf8');
  for (const id of bosses) {
    const boss = read(`bosses/${id}.json`);
    assert.ok(['dust', 'ink', 'pen'].includes(boss.attack) || scene.includes(`boss.attack === '${boss.attack}'`), `${id}: unknown attack ${boss.attack}`);
    for (const { motion } of boss.layers) assert.ok(motion === 'still' || scene.includes(`layer.motion === '${motion}'`), `${id}: unknown motion ${motion}`);
  }
});

test('every weekly list has words, a boss that exists, and sentences that fit on screen', async () => {
  const { listIds, readList } = await import('../scripts/words.mjs');
  const ids = listIds();
  assert.ok(ids.length > 0);
  for (const id of ids) {
    const { week, boss, words } = readList(id); // also checks no sentence gives away another word
    assert.ok(Number.isInteger(week), id);
    assert.ok(bosses.includes(boss), `${id}: no boss called ${boss}`);
    for (const w of words) assert.ok(`* "${w.sentence}"`.length < FITS, `${id}: sentence too long: ${w.sentence}`);
  }
  const config = read('config.json');
  assert.ok(ids.includes(`week-${config.currentWeek}`), `config.json currentWeek ${config.currentWeek} has no list`);
});

test('every typing and math tower file is listed in the game', () => {
  for (const [dir, listed] of Object.entries(TOWER_FILES)) assert.deepEqual(names(dir).sort(), [...listed].sort(), `${dir}/ and TOWER_FILES in src/game.js`);
});
