# Underspell

A spelling boss battle in the browser. Static files, no dependencies, no build step.

## Run it

`npm start`, then open http://localhost:5173/ to play or http://localhost:5173/review.html to compare design options.
(Opening `index.html` directly won't work: browsers block loading data files that way.)

## New words each week

1. Add `words/YYYY-MM-DD.txt`, one word per line. The newest file is used.
2. Run `npm run audio`. It uses the voice set in System Settings > Accessibility > Spoken Content > System voice (a Siri voice, chosen Dec 2026). Changing that setting changes future recordings. To use another voice: `npm run audio -- --voice Daniel`.
3. Play through once to check the audio.

## Settings: `config.json`

| Setting | Meaning |
| --- | --- |
| `list` | `"newest"`, or a list name such as `"2026-12-07"` |
| `boss` | `mothew`, `blotch` or `grammaw` |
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
| `bosses/*.json`, `assets/bosses/` | Boss dialogue and art. The PNGs can be repainted in any pixel editor. |
| `scripts/` | Local server, audio, art generator, balance simulator |

Other commands: `npm test`, `npm run simulate` (win-rate estimates), `npm run voices` (voice samples).
`npm run sprites` redraws the boss art and **overwrites** any hand edits to the PNGs.

The font is VT323 (SIL Open Font License, in `assets/fonts/`).
