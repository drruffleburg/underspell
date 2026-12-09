// Reads word lists (words/*.txt) and towers (towers/*.json), and checks them.
// Each word line: word | optional sentence. "#" starts a comment line.
import { readFileSync, readdirSync } from 'node:fs';
import { blankOut, mentions } from '../src/challenges/spelling.js';

const dir = (name) => new URL(`../${name}/`, import.meta.url);

export function listIds() {
  return readdirSync(dir('words')).filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4)).sort();
}

export function parseWords(lines, where = 'list') {
  const words = lines.map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((line) => {
    const [word, sentence] = line.split('|').map((s) => s.trim());
    return { word, sentence: sentence || null };
  });
  if (!words.length) throw new Error(`${where}: the list is empty`);
  const seen = new Set();
  for (const { word, sentence } of words) {
    if (!word) throw new Error(`${where}: a line has a sentence but no word`);
    if (seen.has(word.toLowerCase())) throw new Error(`${where}: "${word}" is on the list twice`);
    seen.add(word.toLowerCase());
    if (!sentence) continue;
    if (blankOut(sentence, word) === sentence) {
      throw new Error(`${where}: the sentence for "${word}" must use the word exactly as spelled: ${sentence}`);
    }
    // The sentence is on screen while "word" is asked, so it must not show any other answer.
    const other = words.find((w) => w.word !== word && mentions(sentence, w.word));
    if (other) throw new Error(`${where}: the sentence for "${word}" gives away "${other.word}": ${sentence}`);
  }
  return words;
}

export const readList = (id) => parseWords(readFileSync(new URL(`${id}.txt`, dir('words')), 'utf8').split(/\r?\n/), `words/${id}.txt`);

export function readTowers() {
  return readdirSync(dir('towers')).filter((f) => f.endsWith('.json')).sort().map((file) => {
    const tower = JSON.parse(readFileSync(new URL(file, dir('towers')), 'utf8'));
    const ids = new Set();
    const everyWord = new Map();
    for (const floor of tower.floors) {
      const where = `towers/${file}, floor "${floor.id}"`;
      if (ids.has(floor.id)) throw new Error(`${where}: floor id used twice`);
      if (!floor.boss) throw new Error(`${where}: no boss`);
      if (floor.words) {
        floor.words = parseWords(floor.words, where);
        for (const { word } of floor.words) {
          if (everyWord.has(word)) throw new Error(`${where}: "${word}" is already on floor "${everyWord.get(word)}"`);
          everyWord.set(word, floor.id);
        }
      } else if (floor.review !== 'all') {
        if (!Array.isArray(floor.review) || !floor.count) throw new Error(`${where}: needs "words", or "review" and "count"`);
        for (const id of floor.review) if (!ids.has(id)) throw new Error(`${where}: reviews "${id}", which isn't an earlier floor`);
      }
      ids.add(floor.id);
    }
    return tower;
  }).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)); // "order" sets the menu order; ties keep file-name order
}
