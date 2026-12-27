// Typing: which finger presses which key, the lines for a battle, and checking
// them. A question is a line to type. The game sends each key press to a
// LineTyper's `press`, and hands the finished line's log to `check`.
import { QuestionQueue } from './queue.js';
import { shuffle } from '../engine/random.js';
import { reviewedFloors } from '../engine/towers.js';

// ------------------------------------------------------------- keys and fingers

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
/** { 'left pinky': 'qaz' } -> { q: 'left pinky', a: 'left pinky', z: 'left pinky' } */
const byKey = (fingers) => Object.fromEntries(Object.entries(fingers).flatMap(([finger, keys]) => [...keys].map((k) => [k, finger])));
const fingerOf = byKey(FINGERS);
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
const padFingerOf = byKey(PAD_FINGERS);
export const padKeyFor = (ch) => ({ key: ch, shift: false, finger: padFingerOf[ch] ?? null });

/** The character a keypad key types, whether or not Num Lock is on. Enter is "\n". */
const NUMPAD = { NumpadDecimal: '.', NumpadComma: '.', NumpadDivide: '/', NumpadMultiply: '*', NumpadSubtract: '-', NumpadAdd: '+', NumpadEnter: '\n' };
export function padChar({ code = '', key = '' }) {
  if (/^Numpad\d$/.test(code)) return code.slice(-1);
  if (NUMPAD[code]) return NUMPAD[code];
  if (key === 'Enter') return '\n';
  return key.length === 1 ? key : null;
}

/** How a key is named on the results screen and the miss box. */
const KEY_NAMES = { '\n': 'Enter', ' ': 'space', ';': 'semicolon', ',': 'comma', '.': 'period', '/': 'slash', "'": 'apostrophe', '?': 'Shift+?' };
export const keyName = (ch) => KEY_NAMES[ch] ?? (/[A-Z]/.test(ch) ? `Shift+${ch}` : ch.toUpperCase());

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

// ------------------------------------------------------------- floors
/**
 * The lines for one typing battle: the floor's own lines, plus review lines
 * from floors below. By default reviews come from the few floors just below
 * (tower.reviewWindow), so old keys keep coming back without early drills
 * filling late floors. A floor with `review` (floor ids, or "all") and
 * `count` mixes that many from those floors instead.
 */
export function floorLines(tower, index, random = Math.random) {
  const floor = tower.floors[index];
  const own = floor.lines ?? [];
  const withLines = (floors) => floors.filter((f) => f.lines?.length);
  const sources = floor.review ? withLines(reviewedFloors(tower, index))
    : withLines(tower.floors.slice(0, index)).slice(-(tower.reviewWindow ?? 4));
  const count = floor.review ? floor.count : (tower.reviewLines ?? 0);
  const pool = [...new Set(sources.flatMap((f) => f.lines))].filter((l) => !own.includes(l));
  return [...own, ...shuffle(pool, random).slice(0, count)].map((text) => ({ text }));
}

// ------------------------------------------------------------- typing a line
const perMinute = (n, ms) => (ms > 0 ? Math.round(n / (ms / 60000)) : 0);
/** Words per minute: five characters count as a word. */
export const wpm = (chars, ms) => perMinute(chars / 5, ms);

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
  }

  /** What check() is given. `typed` is how many characters went in (fewer than the line if it was cut). */
  log() {
    return { mistakes: this.mistakes, slipped: [...this.slipped], ms: (this.endedAt ?? 0) - (this.startedAt ?? 0), typed: this.at };
  }
}

// ------------------------------------------------------------- questions
export class TypingProvider extends QuestionQueue {
  /**
   * @param {{ text: string, audio?: string, dictation?: boolean }[]} lines
   * @param {{ allowMistakes?: number, requeueAfter?: [number, number], random?: () => number }} [options]
   *   allowMistakes: a line with this many mistakes or fewer still hits the boss.
   */
  constructor(lines, { allowMistakes = 1, ...options } = {}) {
    super(shuffle(lines, options.random).map((l) => ({
      id: l.text,
      prompt: { text: l.text, audio: l.audio, dictation: Boolean(l.dictation) },
      expected: l.text,
    })), options);
    this.allowMistakes = allowMistakes;
    this.keys = 0; // keys typed right
    this.wrong = 0; // wrong presses
    this.ms = 0;
    this.slipped = new Map(); // character -> times it slipped
  }

  /** answer: a LineTyper's log(). */
  check(question, { mistakes, slipped, ms, typed = question.expected.length }) {
    this.keys += typed;
    this.wrong += mistakes;
    this.ms += ms;
    for (const ch of slipped) this.slipped.set(ch, (this.slipped.get(ch) ?? 0) + 1);
    return { correct: mistakes <= this.allowMistakes, expected: question.expected, given: question.expected, mistakes, slipped };
  }

  /** Accuracy is the share of key presses that were right; speed is over every line typed. */
  stats() {
    const presses = this.keys + this.wrong;
    return {
      accuracy: presses ? Math.round((1000 * this.keys) / presses) / 10 : 100,
      wpm: wpm(this.keys, this.ms),
      kpm: perMinute(this.keys, this.ms), // keys a minute, for ten-key
      slippedKeys: [...this.slipped.entries()].sort((a, b) => b[1] - a[1]).map(([ch]) => ch),
    };
  }
}
