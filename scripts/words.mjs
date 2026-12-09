// Reads words/*.txt. Each line: word | optional sentence. "#" starts a comment line.
import { readFileSync, readdirSync } from 'node:fs';
import { blankOut } from '../src/challenges/spelling.js';

const dir = new URL('../words/', import.meta.url);

export function listIds() {
  return readdirSync(dir).filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4)).sort();
}

export function parseWords(text) {
  const words = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((line) => {
    const [word, sentence] = line.split('|').map((s) => s.trim());
    return { word, sentence: sentence || null };
  });
  const seen = new Set();
  for (const { word, sentence } of words) {
    if (!word) throw new Error('A line has a sentence but no word');
    if (sentence && blankOut(sentence, word) === sentence) {
      throw new Error(`The sentence for "${word}" must use the word exactly as spelled: ${sentence}`);
    }
    if (seen.has(word.toLowerCase())) throw new Error(`"${word}" is on the list twice`);
    seen.add(word.toLowerCase());
  }
  if (!words.length) throw new Error('The list is empty');
  return words;
}

export const readList = (id) => parseWords(readFileSync(new URL(`${id}.txt`, dir), 'utf8'));
