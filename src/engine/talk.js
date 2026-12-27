// Bosses were written for spelling. In a typing battle they talk about lines
// and typing instead, and in a math battle about numbers and solving, so one
// boss file serves every kind of battle.

const TYPING_WORDS = { spell: 'type', spells: 'types', spelled: 'typed', spelling: 'typing', speller: 'typist', spellers: 'typists', word: 'line', words: 'lines' };
const MATH_WORDS = { spell: 'solve', spells: 'solves', spelled: 'solved', spelling: 'solving', speller: 'solver', spellers: 'solvers', word: 'number', words: 'numbers', letter: 'number', letters: 'numbers' };

/** Every line of a boss with some words swapped for others, keeping capitals. */
function swapWords(lines, words) {
  const pattern = new RegExp(`\\b(${Object.keys(words).join('|')})\\b`, 'gi');
  const swap = (text) => text.replace(pattern, (was) => {
    const now = words[was.toLowerCase()];
    if (was === was.toUpperCase()) return now.toUpperCase();
    return was[0] === was[0].toUpperCase() ? now[0].toUpperCase() + now.slice(1) : now;
  });
  return Object.fromEntries(Object.entries(lines).map(([kind, line]) => [kind, Array.isArray(line) ? line.map(swap) : swap(line)]));
}

export const typingTalk = (boss) => ({ ...boss, lines: swapWords(boss.lines, TYPING_WORDS) });

/** A boss's own `math` lines win over the swapped ones. */
export const mathTalk = (boss) => ({ ...boss, lines: { ...swapWords(boss.lines, MATH_WORDS), ...boss.math } });
