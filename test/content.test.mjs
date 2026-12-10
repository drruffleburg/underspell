import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// The dialogue box holds two lines of about 47 characters.
const FITS = 92;
const bosses = readdirSync(new URL('../bosses/', import.meta.url)).filter((f) => f.endsWith('.json'));

test('every boss line fits in the dialogue box', () => {
  const tooLong = [];
  for (const file of bosses) {
    const boss = JSON.parse(readFileSync(new URL(`../bosses/${file}`, import.meta.url)));
    for (const line of Object.values(boss.lines).flat()) if (line.length > FITS) tooLong.push(`${file}: (${line.length}) ${line}`);
  }
  assert.deepEqual(tooLong, []);
});

test('every boss has the lines and art the game uses', () => {
  for (const file of bosses) {
    const boss = JSON.parse(readFileSync(new URL(`../bosses/${file}`, import.meta.url)));
    for (const kind of ['intro', 'again', 'hit', 'comeback', 'miss', 'half', 'last', 'win', 'rest', 'flee']) assert.ok(boss.lines[kind], `${file} needs "${kind}" lines`);
    const id = file.replace('.json', '');
    for (const image of [...boss.layers.map((l) => l.image).filter((n) => n !== 'face'), 'idle', 'smug', 'hurt', 'beaten']) {
      assert.ok(readdirSync(new URL(`../assets/bosses/${id}/`, import.meta.url)).includes(`${image}.png`), `${id}/${image}.png`);
    }
  }
});

test('every tower floor has a boss that exists, and sentences fit on screen', () => {
  for (const file of readdirSync(new URL('../towers/', import.meta.url))) {
    const tower = JSON.parse(readFileSync(new URL(`../towers/${file}`, import.meta.url)));
    for (const floor of tower.floors) {
      assert.ok(bosses.includes(`${floor.boss}.json`), `${floor.id}: no boss called ${floor.boss}`);
      for (const line of floor.intro ?? []) assert.ok(line.length <= FITS, `${floor.id} intro too long: ${line}`);
      for (const w of floor.words ?? []) assert.ok(w.length < FITS, `${floor.id}: sentence too long: ${w}`);
    }
  }
});

test('there are enough bosses for a 30-floor tower, each using an attack and motions the game knows', () => {
  assert.ok(bosses.length >= 30, `only ${bosses.length} bosses`);
  const scene = readFileSync(new URL('../src/ui/scene.js', import.meta.url), 'utf8');
  for (const file of bosses) {
    const boss = JSON.parse(readFileSync(new URL(`../bosses/${file}`, import.meta.url)));
    assert.ok(['dust', 'ink', 'pen'].includes(boss.attack) || scene.includes(`boss.attack === '${boss.attack}'`), `${file}: unknown attack ${boss.attack}`);
    for (const { motion } of boss.layers) assert.ok(motion === 'still' || scene.includes(`layer.motion === '${motion}'`), `${file}: unknown motion ${motion}`);
  }
});

test('every weekly list has words, a boss that exists, and sentences that fit on screen', async () => {
  const { listIds, readList } = await import('../scripts/words.mjs');
  const ids = listIds();
  assert.ok(ids.length > 0);
  for (const id of ids) {
    const { week, boss, words } = readList(id); // also checks no sentence gives away another word
    assert.ok(Number.isInteger(week), id);
    assert.ok(bosses.includes(`${boss}.json`), `${id}: no boss called ${boss}`);
    for (const w of words) assert.ok(`* "${w.sentence}"`.length < FITS, `${id}: sentence too long: ${w.sentence}`);
  }
  const config = JSON.parse(readFileSync(new URL('../config.json', import.meta.url)));
  assert.ok(ids.includes(`week-${config.currentWeek}`), `config.json currentWeek ${config.currentWeek} has no list`);
});
