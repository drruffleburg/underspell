// A "challenge provider": the battle engine asks it for questions and hands
// back answers. Math and typing can be added later as siblings of this file
// with the same five methods, without touching the battle engine.

/**
 * @typedef {{ id: string, prompt: { audio?: string, sentenceAudio?: string, text?: string }, expected: string }} Challenge
 * @typedef {{ correct: boolean, expected: string, given: string }} Result
 */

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

export function shuffle(items, random = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class SpellingProvider {
  /**
   * @param {{ word: string, sentence?: string, audio?: string, sentenceAudio?: string }[]} words
   * @param {{ requeueAfter?: [number, number], random?: () => number }} [options]
   */
  constructor(words, { requeueAfter = [2, 3], random = Math.random } = {}) {
    this.random = random;
    this.requeueAfter = requeueAfter;
    this.total = words.length;
    this.mastered = new Set();
    /** @type {Challenge[]} */
    this.queue = shuffle(words, random).map((w) => ({
      id: w.word,
      prompt: { audio: w.audio, sentenceAudio: w.sentenceAudio, text: w.sentence },
      expected: w.word,
    }));
  }

  /** The next question, or null when every word is mastered. */
  next() {
    return this.queue.shift() ?? null;
  }

  /** @returns {Result} */
  check(challenge, answer) {
    const correct = normalize(answer) === normalize(challenge.expected);
    return { correct, expected: challenge.expected, given: answer.trim() };
  }

  /** Counts towards defeating the boss. */
  master(challenge) {
    this.mastered.add(challenge.id);
  }

  /** Puts a missed word back a few words later (or last, if few remain). */
  requeue(challenge) {
    const [min, max] = this.requeueAfter;
    const gap = min + Math.floor(this.random() * (max - min + 1));
    this.queue.splice(Math.min(gap, this.queue.length), 0, challenge);
  }

  progress() {
    return { mastered: this.mastered.size, total: this.total };
  }
}
