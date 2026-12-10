// Records every word in words/ and towers/ and writes audio/manifest.json.
// Clips already recorded with the same text and voice are kept, so re-running
// after adding a list only records the new words.
// Usage: npm run audio
//        npm run audio -- --voice Daniel --rate 130
// The default, "system", is the voice set in System Settings (currently a Siri voice).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { listIds, readList, readTowers } from './words.mjs';
import { speak } from './say.mjs';

const { values } = parseArgs({ options: { voice: { type: 'string', default: 'system' }, rate: { type: 'string', default: '140' } } });
const root = fileURLToPath(new URL('..', import.meta.url));
const cacheFile = `${root}audio/cache.json`;

// Check everything before recording anything, so a typo can't leave things half done.
const ids = listIds();
if (!ids.length) throw new Error('No lists found in words/ (they are named week-NN.txt)');
const lists = ids.map((id) => ({ id, ...readList(id) }));
for (const { id, boss } of lists) if (boss && !existsSync(`${root}bosses/${boss}.json`)) throw new Error(`words/${id}.txt: no boss called ${boss}`);
const towers = readTowers();

const oldCache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {};
const cache = {};
let recorded = 0;
let kept = 0;

function clip(text, path) {
  const key = createHash('sha1').update(`${values.voice}|${values.rate}|${text}`).digest('hex').slice(0, 12);
  if (oldCache[path] === key && existsSync(`${root}${path}`)) kept++;
  else {
    mkdirSync(dirname(`${root}${path}`), { recursive: true });
    speak(text, `${root}${path}`, values);
    recorded++;
    if (recorded % 25 === 0) console.log(`  ${recorded} clips recorded...`);
  }
  cache[path] = key;
  return path;
}

/** The word alone, and (like a spelling test) the word, a sentence, then the word again. */
function record({ word, sentence }, base) {
  return {
    word,
    audio: clip(word, `${base}.m4a`),
    ...(sentence && { sentence, sentenceAudio: clip(`${word}. [[slnc 500]] ${sentence} [[slnc 600]] ${word}.`, `${base}-sentence.m4a`) }),
  };
}

const slug = (word) => word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const manifest = {
  voice: values.voice,
  lists: lists.map(({ id, week, boss, words }) => ({ id, week, boss, words: words.map((w, i) => record(w, `audio/${id}/${String(i + 1).padStart(2, '0')}`)) })),
  towers: towers.map((tower) => ({
    ...tower,
    floors: tower.floors.map((floor) => (floor.words ? { ...floor, words: floor.words.map((w) => record(w, `audio/towers/${tower.id}/${slug(w.word)}`)) } : floor)),
  })),
};

// Remove recordings nothing uses any more (voice samples are kept).
let removed = 0;
for (const entry of readdirSync(`${root}audio`, { recursive: true })) {
  if (entry.endsWith('.m4a') && !entry.startsWith('voices/') && !cache[`audio/${entry}`]) { rmSync(`${root}audio/${entry}`); removed++; }
}

writeFileSync(`${root}audio/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(cacheFile, `${JSON.stringify(cache, null, 2)}\n`);
console.log(`Done with voice "${values.voice}": ${recorded} clips recorded, ${kept} unchanged, ${removed} unused removed.`);
console.log(`Weekly lists: weeks ${lists[0].week} to ${lists.at(-1).week}. Towers: ${towers.map((t) => t.name).join(', ')}.`);
