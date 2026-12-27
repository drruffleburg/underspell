// Draws the pets, eggs and incubators into assets/. How to add a pet is in pets/README.md.
//   npm run pets                        everything
//   npm run pets -- g3                  one set
//   npm run pets -- g3-04 week-12 eggs  some pets, or the eggs and incubators
//   npm run pets -- g3 --sheet g3.png   also one big picture of them all, to look at
//   npm run pets -- --todo              lists the pets still to draw
// Re-running OVERWRITES the PNGs. A pet painted by hand has no drawing in
// scripts/pets/ and no "placeholder" in its set file, so it is left alone.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { Pix } from './png.mjs';
import { CELL, paint, problems, S } from './pets/draw.mjs';
import { EGGS } from './pets/eggs.mjs';
import { INCUBATORS } from './pets/incubators.mjs';
import { placeholder } from './pets/placeholder.mjs';
import { buildCatalog } from '../src/engine/pet-catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root)));
const options = process.argv.slice(2);
const sheetFile = options.includes('--sheet') ? options.splice(options.indexOf('--sheet'), 2)[1] : null;
const only = options.filter((o) => !o.startsWith('--'));

const settings = read('pets/catalog.json');
const catalog = buildCatalog(settings, Object.fromEntries(settings.sets.map(({ id }) => [id, read(`pets/sets/${id}.json`)])));

/** The drawings of a set: scripts/pets/<set>.mjs, if anyone has started it. */
async function drawingsOf(id) {
  const file = new URL(`scripts/pets/${id}.mjs`, root);
  return existsSync(file) ? (await import(file)).default : {};
}

function save(folder, id, pictures) {
  const dir = new URL(`assets/${folder}/${id ? `${id}/` : ''}`, root).pathname;
  mkdirSync(dir, { recursive: true });
  for (const [name, p] of Object.entries(pictures)) p.save(`${dir}${name}.png`);
}

const known = new Set(['eggs', ...catalog.sets.map((s) => s.id), ...catalog.pets.map((p) => p.id)]);
for (const name of only) if (!known.has(name)) throw new Error(`No set or pet called "${name}"`);

const drawn = [], todo = [], byHand = [], notes = [];
for (const set of catalog.sets) {
  const drawings = await drawingsOf(set.id);
  for (const id of Object.keys(drawings)) if (!set.pets.some((p) => p.id === id)) notes.push(`${id} is drawn, but it is not in pets/sets/${set.id}.json`);
  for (const pet of set.pets) {
    const drawing = drawings[pet.id];
    if (!drawing) (pet.placeholder ? todo : byHand).push(pet);
    else if (pet.placeholder) notes.push(`${pet.id} is drawn now: take "placeholder" out of pets/sets/${set.id}.json`);
    if (only.length && !only.includes(set.id) && !only.includes(pet.id)) continue;
    if (!drawing && !pet.placeholder) continue;
    let pictures;
    try {
      pictures = paint(drawing ?? placeholder(pet));
    } catch (error) {
      throw new Error(`${pet.id} ${pet.name}: ${error.message}`, { cause: error });
    }
    if (drawing) for (const problem of problems(pictures)) notes.push(`${pet.id} ${pet.name}: ${problem}`);
    drawn.push({ pet, pictures });
  }
}

const list = (pets) => pets.map((p) => p.id).join(' ');
if (options.includes('--todo')) {
  console.log(`${todo.length} of ${catalog.pets.length} pets still to draw:\n${catalog.sets.map((s) => list(todo.filter((p) => p.set === s.id))).filter(Boolean).join('\n')}`);
} else {
  for (const { pet, pictures } of drawn) save('pets', pet.id, pictures);
  const eggs = !only.length || only.includes('eggs');
  if (eggs) {
    for (const [id, pictures] of Object.entries(EGGS)) save('eggs', id, pictures);
    save('incubators', '', INCUBATORS);
  }
  console.log(`Drew ${drawn.length} pets${eggs ? `, ${Object.keys(EGGS).length} eggs and ${Object.keys(INCUBATORS).length} incubators` : ''}.${byHand.length ? ` Left alone, painted by hand: ${list(byHand)}` : ''}`);
}
for (const note of notes) console.warn(`! ${note}`);

// ------------------------------------------------------------- the sheet
/** Every pet drawn in this run, two to a row: idle, happy, and the two walking steps. */
if (sheetFile) {
  const scale = 4, wide = S * scale, gap = 16, step = CELL * scale;
  const width = wide * 2 + step + gap * 4, height = wide + gap;
  const sheet = new Pix(width * 2, height * Math.ceil(drawn.length / 2) + gap).rect(0, 0, width * 2, height * Math.ceil(drawn.length / 2) + gap, '#14121f');
  drawn.forEach(({ pictures: { idle, happy, walk } }, i) => {
    const x = (i % 2) * width + gap, y = Math.floor(i / 2) * height + gap;
    sheet.stamp(idle, x, y, scale).stamp(happy, x + wide + gap, y, scale);
    for (const n of [0, 1]) {
      const one = new Pix(CELL, CELL);
      walk.each((wx, wy, c) => { if (c && Math.floor(wx / CELL) === n) one.set(wx % CELL, wy, c); });
      sheet.rect(x + (wide + gap) * 2, y + n * (step + gap), step, step, '#3a3450').stamp(one, x + (wide + gap) * 2, y + n * (step + gap), scale);
    }
  });
  sheet.save(sheetFile);
  console.log(`${sheetFile}: ${drawn.map(({ pet }) => pet.id).join(' ')}, left to right, top to bottom`);
}
