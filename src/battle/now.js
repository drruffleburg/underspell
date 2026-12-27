// The battle being fought right now. fight() fills it in, and the other files
// in this folder read it.

/**
 * What a battle is made of. The screens build one and hand it to play().
 * @typedef {{
 *   kind: 'spelling'|'typing'|'math',
 *   words?: import('../challenges/spelling.js').Word[],   what to ask: one of these three
 *   lines?: { text: string, audio?: string, dictation?: boolean }[],
 *   questions?: import('../challenges/math.js').Question[],
 *   typing?: { allowMistakes: number, hintDelay: number, taught: Set<string>, dictation: boolean, pad: boolean, endOnMiss: boolean },
 *   bossId: string,
 *   label: string,                    its name in Past Scores
 *   card?: { name: string, tip: string },   shown before the battle, in place of the floor's own
 *   week?: object,                    weekly words: the list
 *   tower?: object, index?: number,   a tower floor
 *   refresh?: boolean,                math: a review of every floor cleared. Not a floor.
 *   placement?: boolean,              math: a test out
 *   preview?: boolean,                opened from review.html: nothing is saved to the tower
 *   back: () => void,                 where to go afterwards
 *   retry: () => void,
 * }} Setup
 */

export const now = {
  /** @type {Setup} */
  setup: null,
  /** The boss's file, with its lines changed to suit the kind of battle. */
  boss: null,
  /** @type {import('../engine/battle.js').Battle} null once the battle is over */
  battle: null,
};
