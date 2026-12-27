// Spelling: supplies the words for a battle and checks how they were spelled.
import { QuestionQueue } from './queue.js';
import { shuffle } from '../engine/random.js';
import { reviewedFloors } from '../engine/towers.js';

/** @typedef {{ word: string, sentence?: string, audio?: string, sentenceAudio?: string }} Word */

export function normalize(text) {
  return text.normalize('NFC').replace(/[‘’]/g, "'").trim().toLowerCase();
}

const BLANK = '_____';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * True if the text shows the word, or a word starting with it ("bag" in
 * "bags"). Used to keep answers from appearing on screen before they're asked.
 */
export function mentions(text, word) {
  return new RegExp(`(?<![\\w'])${escapeRegExp(word)}`, 'i').test(text);
}

/**
 * The sentence with the word replaced by a blank of fixed length, so the
 * blank doesn't give away how many letters the word has.
 */
export function blankOut(sentence, word) {
  return sentence.replace(new RegExp(`(?<![\\w'])${escapeRegExp(word)}(?![\\w'])`, 'gi'), BLANK);
}

// ------------------------------------------------------------- floors
/** Two words clash if either one's sentence would show the other on screen. */
const clash = (a, b) => a.word === b.word || (a.sentence && mentions(a.sentence, b.word)) || (b.sentence && mentions(b.sentence, a.word));

/** Adds up to n words from the pool to `chosen`, skipping any that clash with what's there. */
export function pickWords(pool, n, chosen = [], random = Math.random) {
  const out = [...chosen];
  for (const candidate of shuffle(pool, random)) {
    if (out.length - chosen.length >= n) break;
    if (!out.some((w) => clash(w, candidate))) out.push(candidate);
  }
  return out;
}

/**
 * The words for one battle on a floor.
 * A skill floor: its own words, plus a few review words from earlier floors, so
 * old patterns keep coming back. A review floor: a fresh mix from the floors it names.
 */
export function floorWords(tower, index, random = Math.random) {
  const floor = tower.floors[index];
  const wordsOf = (floors) => floors.flatMap((f) => f.words ?? []);
  if (floor.words) return pickWords(wordsOf(tower.floors.slice(0, index)), tower.reviewWords ?? 0, floor.words, random);
  return pickWords(wordsOf(reviewedFloors(tower, index)), floor.count, [], random);
}

// ------------------------------------------------------------- questions
export class SpellingProvider extends QuestionQueue {
  /** @param {Word[]} words */
  constructor(words, options = {}) {
    super(shuffle(words, options.random).map((w) => ({
      id: w.word,
      prompt: { audio: w.audio, sentenceAudio: w.sentenceAudio, text: w.sentence },
      expected: w.word,
    })), options);
  }

  /** @returns {import('./queue.js').Result} */
  check(question, answer) {
    const correct = normalize(answer) === normalize(question.expected);
    return { correct, expected: question.expected, given: answer.trim() };
  }
}
