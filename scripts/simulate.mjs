// How often would a kid win? Runs the real battle engine thousands of times
// with a simple pretend player. Usage: npm run simulate
//
// The pretend player is an ASSUMPTION, not data about a real child:
//   known       chance of already knowing each word
//   RELEARN     chance of spelling a missed word when it returns
//   REBUILD     chance of rebuilding a word right after seeing it
import { SpellingProvider } from '../src/challenges/spelling.js';
import { Battle } from '../src/engine/battle.js';

const WORDS = 15;
const RUNS = 20000;
const RELEARN = 0.7;
const REBUILD = 0.85;

function play(rules, hearts, known) {
  const words = Array.from({ length: WORDS }, (_, i) => ({ word: `w${i}` }));
  const battle = new Battle({ provider: new SpellingProvider(words), rules, hearts });
  const seen = new Set();
  let turns = 0;
  while (battle.nextChallenge()) {
    turns++;
    const c = battle.current;
    const right = Math.random() < (seen.has(c.id) ? RELEARN : known);
    seen.add(c.id);
    let r = battle.submit(right ? c.expected : '?');
    if (!r.correct && battle.rules.repair) r = battle.repair(Math.random() < REBUILD ? c.expected : '?');
    if (r.outOfHearts) {
      if (!battle.rules.keepProgress) return { won: false, turns, rests: 0, seen: seen.size };
      battle.rest();
    }
  }
  return { won: true, turns, rests: battle.rests, seen: seen.size };
}

const rows = [];
for (const known of [0.5, 0.6, 0.7, 0.8, 0.9]) {
  const row = { 'words known': `${known * 100}%` };
  for (const [label, rules, hearts] of [['classic 5', 'classic', 5], ['classic 8', 'classic', 8], ['repair 5', 'repair', 5]]) {
    let wins = 0, turns = 0, rested = 0;
    for (let i = 0; i < RUNS; i++) {
      const g = play(rules, hearts, known);
      wins += g.won && !g.rests; turns += g.turns; rested += g.rests > 0;
    }
    row[`${label}: never out of hearts`] = `${Math.round((100 * wins) / RUNS)}%`;
    row[`${label}: turns`] = (turns / RUNS).toFixed(1);
  }
  rows.push(row);
}
console.table(rows);
