# Underspell

A spelling boss battle in the browser. Static files, no dependencies, no build step.

## Run it

`npm start`, then open http://localhost:5173/ to play or http://localhost:5173/review.html to compare design options.
(Opening `index.html` directly won't work: browsers block loading data files that way.)

## Weekly words

WEEKLY WORDS on the title screen opens a grid of weeks. This week is marked and selected; any week can be picked. Stars for each week are saved per browser.

- Each week is a file in `words/`, named `week-NN.txt` (weeks 1 to 36 are in). One word per line, written `word | sentence`. A `# boss: name` line picks that week's boss (any file name from `bosses/`).
- **Each Monday:** change `currentWeek` in `config.json`.
- After adding or changing a list, run `npm run audio` on the Mac. It uses the voice set in System Settings > Accessibility > Spoken Content > System voice (a Siri voice, chosen Dec 2026). Changing that setting changes future recordings. To use another voice: `npm run audio -- --voice Daniel`.

## Mastery towers

Each tower is a file in `towers/`, one per grade band:

| File | Tower | Grade |
| --- | --- | --- |
| `towers/k1.json` | Tower of Beginnings | K/1st grade |
| `towers/g2.json` | Tower of Patterns | 2nd grade: vowel teams, bossy r, soft c and g, silent letters, endings, prefixes, homophones |
| `towers/g3.json` | Tower of Syllables | 3rd grade: syllable types, longer words, ph and ough, -er/-est, -ness/-ment, irregular plurals, homophones |
| `towers/g4.json` | Tower of Roots | 4th grade: schwa, -tion/-ture/-ous/-able, ie and ei, Greek and Latin roots, silent consonants, homophones |

An optional `order` sets where a tower appears in the menu (no `order` counts as 0). A tower is a list of floors climbed in order:

- **A skill floor** has a `tip` (shown on a card before the battle) and `words`, written like a weekly list: `"word | sentence"`. Each battle also mixes in `reviewWords` (default 2) from floors below.
- **A review floor** has `review` (the floor ids to mix, or `"all"`) and a `count`.
- `boss` is a file name from `bosses/`. A floor can have its own `intro` lines. There are 30 bosses, so a tower of up to 30 floors can give every floor its own.

`npm run audio` checks every list and tower before recording: each sentence must use its word exactly, and must not show any other word from the same floor. Only new or changed words get recorded.

Progress is saved per browser, like scores. `review.html` can open any floor directly, for checking; those plays don't count as progress.

## Typing towers

MASTERY TOWERS opens a choice of SPELLING (the towers above) or TYPING. Typing towers are files in `typing/`, loaded straight by the game, so they need no recorded audio and no `npm run audio`. To add a tower, add its file and its id to `TYPING_TOWERS` in `src/main.js`.

`typing/keys.json` is the **Tower of Keys**: 28 floors of touch typing, home row first (floors 1 to 7), then the top row (8 to 14), the bottom row (15 to 20), then capitals and marks (21 to 28).

- A floor has `keys` (the new keys it teaches, or `"shift"`), a `tip`, a `boss` and its own `lines`. Each battle mixes in `reviewLines` (2) from the `reviewWindow` (4) floors just below. A floor with `review` (floor ids, or `"all"`) and `count` mixes that many from those floors instead, on top of its own lines.
- `allowMistakes`: a line with this many wrong keys or fewer still hits the boss (1 by default, 2 from floor 21). More, and the boss hits back, a heart is lost and the line returns later.
- From the floor named in `hintsWaitFrom`, the hint keyboard lights the next key only after `hintDelay` ms, so eyes stay on the line. After a wrong key it lights at once.
- `dictation: 8` (floor 25) says 8 spelling words he has already beaten, using their recorded audio, and he types them.
- `npm test` checks that every line uses only keys taught on that floor or below.

`typing/tenkey.json` is the **Tower of Ten Keys**: 14 floors of number-keypad typing, so answers in the math towers go in fast. Home keys 4, 5 and 6 (floor 1), then 7-8-9, 1-2-3 and 0 (floors 2 to 6), then answers to 20, times table answers and big numbers (7 to 10), then `/` for fractions, `.` for decimals, mixed math answers, and a boss floor (11 to 14).

- `"pad": "numpad"` makes a tower a ten-key tower. Its lines are numbers split by spaces; in the battle each number is followed by Enter (shown as ⏎), like typing an answer.
- The keypad works with Num Lock on or off. With no keypad, the number row and the main Enter type the same thing, so it works on a laptop too.
- Each battle starts with 4, 5 and 6 pressed together (the hand on the keypad's home keys). The hint keypad names the finger: pointer 1-4-7, middle 2-5-8 and /, ring 3-6-9 and ., thumb 0, pinky Enter.
- Speed is kept as keys a minute (a personal best per floor), not words a minute.

How a battle works: press F and J together to start (hands on the bumps). A wrong key never gets through: it flashes red and the cursor waits. Stars: 3 for no hearts lost, 2 for at least 95% of keys right, 1 for a win. Words per minute is shown only on the results screen, as a personal best per floor, never as a star. Menus loop the lobby theme and typing floors loop *Home Row Hustle* (`assets/music/`, made with the project's own `chipsynth.py`), crossfading between them. Spelling floors and floor 25 stay silent so music never competes with a spoken word. The MUSIC switch sits under SFX.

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
| `src/challenges/typing.js` | The typing sibling: lines, key-by-key checking, fingers, accuracy and speed |
| `typing/*.json` | Typing tower floors and lines |
| `src/main.js` | The flow of the game, screen by screen. Start reading here. |
| `src/ui/` | Pixel drawing and sound |
| `src/engine/towers.js` | Which words a tower floor uses, and which floors are unlocked |
| `towers/*.json` | Mastery tower floors and words |
| `bosses/*.json`, `assets/bosses/` | Boss dialogue and art. The PNGs can be repainted in any pixel editor. |
| `scripts/` | Local server, audio, art generator, balance simulator |

Other commands: `npm test`, `npm run simulate` (win-rate estimates), `npm run voices` (voice samples).
`npm run sprites` redraws the boss art and **overwrites** any hand edits to the PNGs. `npm run sprites -- cheeks dollop` redraws only those bosses.

The font is VT323 (SIL Open Font License, in `assets/fonts/`).
