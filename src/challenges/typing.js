// The typing challenge provider, a sibling of spelling.js with the same five
// methods. A challenge is a line to type. The game sends each key press to
// `press`, and hands the finished line's keystroke log to `check`.
import { shuffle } from './spelling.js';

/** Which finger presses each key, for touch typing on a US keyboard. */
export const FINGERS = {
  'left pinky': 'qaz',
  'left ring': 'wsx',
  'left middle': 'edc',
  'left pointer': 'rfvtgb',
  'right pointer': 'yhnujm',
  'right middle': 'ik,',
  'right ring': 'ol.',
  'right pinky': "p;/'",
};
const fingerOf = Object.fromEntries(Object.entries(FINGERS).flatMap(([finger, keys]) => [...keys].map((k) => [k, finger])));
const SHIFTED = { '?': '/', ':': ';', '"': "'", '<': ',', '>': '.' };

/**
 * The key on the keyboard that makes a character, whether Shift is needed,
 * and which finger presses it. Shift is pressed by the other hand's pinky.
 */
export function keyFor(ch) {
  if (ch === ' ') return { key: ' ', shift: false, finger: 'thumb' };
  const base = SHIFTED[ch] ?? ch.toLowerCase();
  const shift = ch in SHIFTED || ch !== ch.toLowerCase();
  const finger = fingerOf[base] ?? null;
  return { key: base, shift, finger, shiftKey: shift ? (finger?.startsWith('left') ? 'right shift' : 'left shift') : null };
}

/**
 * The number keypad, for ten-key towers. The right hand rests on 4, 5 and 6
 * (5 has the bump), the thumb takes 0 and the pinky takes Enter. On a laptop
 * without a keypad, the number row and the big Enter type the same characters.
 * In a ten-key line, "\n" stands for Enter.
 */
export const PAD_FINGERS = {
  pointer: '147',
  middle: '258/',
  ring: '369.*',
  pinky: '\n+-',
  thumb: '0',
};
const padFingerOf = Object.fromEntries(Object.entries(PAD_FINGERS).flatMap(([finger, keys]) => [...keys].map((k) => [k, finger])));
export const padKeyFor = (ch) => ({ key: ch, shift: false, finger: padFingerOf[ch] ?? null });

/** The character a keypad key types, whether or not Num Lock is on. Enter is "\n". */
const NUMPAD = { NumpadDecimal: '.', NumpadComma: '.', NumpadDivide: '/', NumpadMultiply: '*', NumpadSubtract: '-', NumpadAdd: '+', NumpadEnter: '\n' };
export function padChar({ code = '', key = '' }) {
  if (/^Numpad\d$/.test(code)) return code.slice(-1);
  if (NUMPAD[code]) return NUMPAD[code];
  if (key === 'Enter') return '\n';
  return key.length === 1 ? key : null;
}

/** A ten-key line: numbers split by spaces, each one followed by Enter, like typing answers. */
export const enterLine = (text) => `${text.split(' ').filter(Boolean).join('\n')}\n`;

/** Every key a line needs: base keys, plus "shift" if it has capitals or ?. */
export function keysNeeded(text) {
  const keys = new Set();
  for (const ch of text) {
    const { key, shift } = keyFor(ch);
    keys.add(key);
    if (shift) keys.add('shift');
  }
  return keys;
}

/** The keys taught on floors 0..index of a typing tower. Space is always taught. */
export function keysTaught(tower, index) {
  return new Set([' ', ...tower.floors.slice(0, index + 1).flatMap((f) => f.keys ?? [])]);
}

/** Words per minute: five characters count as a word. */
export const wpm = (chars, ms) => (ms > 0 ? Math.round((chars / 5) / (ms / 60000)) : 0);

/**
 * Typing one line, key by key. A wrong key never gets through: the cursor
 * waits for the right one, and every wrong press is counted.
 */
export class LineTyper {
  constructor(text) {
    this.text = text;
    this.at = 0;
    this.mistakes = 0;
    this.slipped = new Set(); // the characters that had a wrong press
    this.startedAt = null;
    this.endedAt = null;
  }

  get done() { return this.at >= this.text.length; }
  get expected() { return this.text[this.at]; }

  /** One key press. Returns 'right', 'wrong' or 'done' (the last right key). */
  press(ch, now = performance.now()) {
    if (this.done) return 'done';
    this.startedAt ??= now;
    if (ch === this.expected || (this.expected === "'" && ch === '’')) {
      this.at++;
      if (this.done) this.endedAt = now;
      return this.done ? 'done' : 'right';
    }
    this.mistakes++;
    this.slipped.add(this.expected);
    return 'wrong';
  }

  /** Ends the line early, where the cursor is: one slip too many on a tower with endLineOnMiss. */
  cut(now = performance.now()) {
    this.endedAt = now;
    this.cutShort = true;
  }

  /** What check() is given. `typed` is how many characters went in (fewer than the line if it was cut). */
  log() {
    return { mistakes: this.mistakes, slipped: [...this.slipped], ms: (this.endedAt ?? 0) - (this.startedAt ?? 0), typed: this.at };
  }
}

export class TypingProvider {
  /**
   * @param {{ text: string, audio?: string, dictation?: boolean }[]} lines
   * @param {{ allowMistakes?: number, requeueAfter?: [number, number], random?: () => number }} [options]
   *   allowMistakes: a line with this many mistakes or fewer still hits the boss.
   */
  constructor(lines, { allowMistakes = 1, requeueAfter = [2, 3], random = Math.random } = {}) {
    this.random = random;
    this.requeueAfter = requeueAfter;
    this.allowMistakes = allowMistakes;
    this.total = lines.length;
    this.mastered = new Set();
    this.queue = shuffle(lines, random).map((l) => ({
      id: l.text,
      prompt: { text: l.text, audio: l.audio, dictation: Boolean(l.dictation) },
      expected: l.text,
    }));
    this.keys = 0; // keys typed right
    this.wrong = 0; // wrong presses
    this.chars = 0; // characters typed, for words per minute
    this.ms = 0;
    this.slipped = new Map(); // character -> times it slipped
  }

  next() {
    return this.queue.shift() ?? null;
  }

  /** answer: a LineTyper's log(). */
  check(challenge, { mistakes, slipped, ms, typed = challenge.expected.length }) {
    this.keys += typed;
    this.wrong += mistakes;
    this.chars += typed;
    this.ms += ms;
    for (const ch of slipped) this.slipped.set(ch, (this.slipped.get(ch) ?? 0) + 1);
    return { correct: mistakes <= this.allowMistakes, expected: challenge.expected, given: challenge.expected, mistakes, slipped };
  }

  master(challenge) {
    this.mastered.add(challenge.id);
  }

  requeue(challenge) {
    const [min, max] = this.requeueAfter;
    const gap = min + Math.floor(this.random() * (max - min + 1));
    this.queue.splice(Math.min(gap, this.queue.length), 0, challenge);
  }

  progress() {
    return { mastered: this.mastered.size, total: this.total };
  }

  /** Accuracy is the share of key presses that were right; speed is over every line typed. */
  stats() {
    const presses = this.keys + this.wrong;
    return {
      accuracy: presses ? Math.round((1000 * this.keys) / presses) / 10 : 100,
      wpm: wpm(this.chars, this.ms),
      kpm: this.ms > 0 ? Math.round(this.chars / (this.ms / 60000)) : 0, // keys a minute, for ten-key
      slippedKeys: [...this.slipped.entries()].sort((a, b) => b[1] - a[1]).map(([ch]) => ch),
    };
  }
}
