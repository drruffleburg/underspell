# Underspell

A spelling boss battle in the browser. Static files, no dependencies, no build step.

## Run it

`npm start`, then open http://localhost:5173/ to play or http://localhost:5173/review.html to compare design options.
(Opening `index.html` directly won't work: browsers block loading data files that way.)

## New words each week

1. Add `words/YYYY-MM-DD.txt`, one word per line. The newest file is used.
2. Run `npm run audio`. It uses the voice set in System Settings > Accessibility > Spoken Content > System voice (a Siri voice, chosen Dec 2026). Changing that setting changes future recordings. To use another voice: `npm run audio -- --voice Daniel`.
3. Play through once to check the audio.

## Mastery towers

Each tower is a file in `towers/`, for example `towers/k1.json`. A tower is a list of floors climbed in order:

- **A skill floor** has a `tip` (shown on a card before the battle) and `words`, written like a weekly list: `"word | sentence"`. Each battle also mixes in `reviewWords` (default 2) from floors below.
- **A review floor** has `review` (the floor ids to mix, or `"all"`) and a `count`.
- `boss` is a file name from `bosses/`. A floor can have its own `intro` lines. There are 30 bosses, so a tower of up to 30 floors can give every floor its own.

`npm run audio` checks every list and tower before recording: each sentence must use its word exactly, and must not show any other word from the same floor. Only new or changed words get recorded.

Progress is saved per browser, like scores. `review.html` can open any floor directly, for checking; those plays don't count as progress.

## Settings: `config.json`

| Setting | Meaning |
| --- | --- |
| `list` | `"newest"`, or a list name such as `"2026-12-07"` |
| `boss` | Any file name from `bosses/`, such as `mothew`, `blotch` or `grammaw` |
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
