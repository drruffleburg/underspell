# Underspell

A spelling boss battle in the browser. Static files, no dependencies, no build step.

## Run it

`npm start`, then open http://localhost:5173/ to play or http://localhost:5173/review.html to compare design options.
(Opening `index.html` directly won't work: browsers block loading data files that way.)

## Weekly words

WEEKLY WORDS on the title screen opens a grid of weeks. This week is marked and selected; any week can be picked. Stars for each week are saved per browser.

- Each week is a file in `words/`, named `week-NN.txt` (weeks 11 to 36 are in). One word per line, written `word | sentence`. A `# boss: name` line picks that week's boss (any file name from `bosses/`).
- **Each Monday:** change `currentWeek` in `config.json`.
- After adding or changing a list, run `npm run audio` on the Mac. It uses the voice set in System Settings > Accessibility > Spoken Content > System voice (a Siri voice, chosen Dec 2026). Changing that setting changes future recordings. To use another voice: `npm run audio -- --voice Daniel`.

## Mastery towers

Each tower is a file in `towers/`, one per grade band:

| File | Tower | Grade |
| --- | --- | --- |
| `towers/k1.json` | Tower of Beginnings | Kindergarten & 1st grade |
| `towers/g2.json` | Tower of Patterns | 2nd grade: vowel teams, bossy r, soft c and g, silent letters, endings, prefixes, homophones |
| `towers/g3.json` | Tower of Syllables | 3rd grade: syllable types, longer words, ph and ough, -er/-est, -ness/-ment, irregular plurals, homophones |
| `towers/g4.json` | Tower of Roots | 4th grade: schwa, -tion/-ture/-ous/-able, ie and ei, Greek and Latin roots, silent consonants, homophones |

An optional `order` sets where a tower appears in the menu (no `order` counts as 0). A tower is a list of floors climbed in order:

- **A skill floor** has a `tip` (shown on a card before the battle) and `words`, written like a weekly list: `"word | sentence"`. Each battle also mixes in `reviewWords` (default 2) from floors below.
- **A review floor** has `review` (the floor ids to mix, or `"all"`) and a `count`.
- `boss` is a file name from `bosses/`. A floor can have its own `intro` lines. There are 30 bosses, so a tower of up to 30 floors can give every floor its own.

`npm run audio` checks every list and tower before recording: each sentence must use its word exactly, and must not show any other word from the same floor. Only new or changed words get recorded.

Progress is saved per browser, like scores. `review.html` can open any floor directly, for checking; those plays don't count as progress.

## Settings: `config.json`

| Setting | Meaning |
| --- | --- |
| `currentWeek` | The week marked as this week on the weekly words screen, such as `11` |
| `boss` | Boss for a weekly list with no `# boss:` line: any file name from `bosses/` |
| `rules` | `classic` or `repair` (explained in `src/engine/battle.js`) |
| `hearts` | Starting hearts |
| `requeueAfter` | A missed word returns after this many others, `[min, max]` |
| `exampleSentence` | Say a sentence with each word; needed for homophones |
| `playerName` | Shown beside the hearts |

## Where things are

| Path | What it does |
| --- | --- |
| `src/engine/` | Rules, scoring, saved scores, letter comparison. No graphics, unit tested. |
| `src/challenges/spelling.js` | Supplies and checks questions. Math would be a sibling of this file. |
| `src/main.js` | The flow of the game, screen by screen. Start reading here. |
| `src/ui/` | Pixel drawing and sound |
| `src/engine/towers.js` | Which words a tower floor uses, and which floors are unlocked |
| `towers/*.json` | Mastery tower floors and words |
| `bosses/*.json`, `assets/bosses/` | Boss dialogue and art. The PNGs can be repainted in any pixel editor. |
| `scripts/` | Local server, audio, art generator, balance simulator |

Other commands: `npm test`, `npm run simulate` (win-rate estimates), `npm run voices` (voice samples).
`npm run sprites` redraws the boss art and **overwrites** any hand edits to the PNGs. `npm run sprites -- cheeks dollop` redraws only those bosses.

The font is VT323 (SIL Open Font License, in `assets/fonts/`).
