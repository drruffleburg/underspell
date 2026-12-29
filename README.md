# Underspell

A spelling boss battle in the browser. Static files, no dependencies, no build step.

## Run it

`npm start`, then open http://localhost:5173/ to play or http://localhost:5173/review.html to compare design options.
(Opening `index.html` directly won't work: browsers block loading data files that way.)

## Wander Below (the Underworld)

WANDER BELOW on the title screen opens a small cave to walk around: a menu you can walk through. Every other menu still works the same, for quick playtesting.

- **Lantern Square** in the middle: the stairs back up to the title, and the WEEKLY WORDS board.
- **The Whispering Stacks** (west): the spelling towers. **The Clackety Caverns** (north-east): the typing towers. **The Counting Garden** (south-east): the math towers.
- Walk with the arrow keys (or WASD), or tap where to go. Walk to a door and press Enter. Esc goes back out.
- Towers light a window (or a key, or a cube) for each part cleared, and fly a star when every floor is done.
- Inside, the door leads to the **lobby**. Every floor is a room: its boss guards the stairs up behind a locked gate, until the boss is beaten. Stairs down lead back. The **elevator** rides to any open floor. Math lobbies have a board with TEST OUT, REFRESH and FACT CHART. The top floor has a trophy that turns gold.
- After a battle, TOWER leads back to that floor's room.

All of it is drawn in code in `src/world/` (no image files besides the bosses). A new tower needs a spot in `SPOTS` in `src/world/map.js`; until it has one it takes a spare spot in its area (`npm test` checks).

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

MASTERY TOWERS opens a choice of SPELLING (the towers above), TYPING or MATH (below). Typing towers are files in `typing/`, loaded straight by the game, so they need no recorded audio and no `npm run audio`. To add a tower, add its file, and its name to `TOWER_FILES` in `src/game.js`.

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
- `"endLineOnMiss": true` (both typing towers): one slip more than `allowMistakes` ends the line on the spot. The boss hits, the slipped key shows for a moment, and the next line starts at once, with no boss talk or box to close. The missed line still comes back later. On floor 25 of the Tower of Keys the spelled word shows for 2.5 seconds first. Without the setting, he finishes the line and then the boss hits.

How a battle works: press F and J together to start (hands on the bumps). A wrong key never gets through: it flashes red and the cursor waits. Stars: 3 for no hearts lost, 2 for at least 95% of keys right, 1 for a win. Words per minute is shown only on the results screen, as a personal best per floor, never as a star. Menus loop the lobby theme and typing floors loop *Home Row Hustle* (`assets/music/`, made with the project's own `chipsynth.py`), crossfading between them. Spelling floors and floor 25 stay silent so music never competes with a spoken word. The MUSIC switch sits under SFX.

## Math towers

MASTERY TOWERS > MATH. Math towers are files in `math/`, loaded straight by the game (no audio). Each floor teaches one fact strategy (make ten, doubles, times 9 as times 10 minus one) rather than one times table. The design is in the project's `math-towers/math-towers-plan.html`.

| File | Tower | Grade |
| --- | --- | --- |
| `math/ten.json` | Tower of Ten | K & 1st: seeing dots, partners of 5 and 10, adding and taking away within 10, teen numbers (19 floors) |
| `math/twenty.json` | Tower of Twenty | 2nd: every add and subtract fact to 20, then tens, two-digit adding, making 100, place value (22 floors) |
| `math/times.json` | Tower of Times | 3rd: every times and divide fact to 100, then times tens, rounding, breaking apart, fractions of (23 floors) |
| `math/parts.json` | Tower of Parts | 4th & 5th: factors, primes, remainders, fractions, decimals, estimating (19 floors) |

The Tower of Ratios (6th & 7th) is planned but not built. To add a tower, add its file, and its name to `TOWER_FILES` in `src/game.js`.

- A floor asks **facts** in **forms**: `"facts": ["9+2..9"]` is 9 + 2 to 9 + 9, `"6x1..10"` is the 6 times table, `"0..10+_=10"` the partners of 10. `forms` says how each is asked: `a+b`, `b+a`, `a+_=c`, `_+b=c`, `c=a+_`, `c-a`, `c-b`, and for times `a*b`, `b*a`, `a*_=c`, `_*b=c`, `c/a`, `c/b`. `min` and `max` limit the answer. Or a floor uses `make`, a named generator in `src/challenges/math.js` (two-digit adding, remainders, fractions...).
- `strategy` picks the worked line shown after a miss (`9 + 6 = 10 + 5 = 15`), and `model` the picture: `tenFrame`, `array` or `numberLine`.
- Each battle is `perFloor` (12) of the floor's own questions plus `reviewFacts` (3) from floors below. Review floors (`review`, `count`) mix the floors they name; a review floor with its own `facts` asks those.
- Answers: numbers compare as numbers (08 is 8). Remainders as `7 r 1`, `7r1` or `7 R1`. Fractions by value. Letters are ignored on number floors; Y/N, P/C and < > = floors take one key.

**Fact memory and quiet speed.** Every first try at a fact is saved per browser: right or wrong, when, and whether it was quick. Time is never shown. Quick means faster than his own time to type a number (measured by three "type this number" questions on each tower's first floor and test out) plus `thinkAddMs` (2 s) or `thinkMulMs` (3 s); both are in `config.json`. A quick right answer gets a QUICK! flourish. A fact is **known** after quick answers on two different days with no miss since. Stars and floor clears never depend on speed.

On a math tower's screen:
- **FACT CHART**: a 0 to 10 grid for adding and one for times. Green: known. Bright yellow: quick once. Dark yellow: right, still slow. Red: missed last time. Grey: not met. Subtraction and division count towards the fact they come from (15 − 9 lights 9 + 6).
- **REFRESH**: 15 questions from the floors already cleared, the facts most due first. The header shows how many facts are due (not known yet, or known but not seen for a week).
- **TEST OUT**: two questions from each floor, climbing up from the first uncleared floor. Both right, and quick on fact floors, skips the floor. No hearts; the first floor that doesn't pass is where the climb starts. Skipped floors are cleared with no stars, so they can be replayed for stars.

Bosses use their `math` lines (in `bosses/*.json`) in math battles. Math floors loop *Number Garden*.

## Undermon: pets and eggs

Undermon is the name for the pets, for one or many. The code and files just say `pets`. UNDERMON on the title screen shows every tower's incubator and how much of each collection he has found. The same incubator stands in the tower's lobby in the Underworld.

**In a tower**

- Every tower has its own ten Undermon, its own incubator and its own egg, so spelling, typing and math each move along separately. Nothing earned in one tower helps another.
- Winning on a floor earns **hatch points** for that tower's egg. With enough points the egg shakes, and he hatches it when he likes.
- An egg **always hatches one he doesn't have yet**, so luck only decides which. PICK AN EGG shows the chance of each rarity before he takes one.
- Eggs are free, and come in three levels. The incubator holds level 1 at first, level 2 a third of the way up the tower, and level 3 two thirds of the way up. He can change the egg at any time, but the points in the old one are lost.
- Finishing the tower gives him a GOLDEN EGG with the tower's champion inside. It is ready at once.

**In the weekly words**, each week has one of its own. A win counts every word he spelled right first try, and the egg is ready once each word has counted on 3 different days. A word counts once a day, so the egg shows what he still knows days later. Any week can be earned at any time.

**A hatched Undermon** can be given a name, and he can pick one to follow him around the Underworld. They don't do anything in battles.

### What a win is worth

| Part | Points |
| --- | --- |
| The floor | 10, 15 or 20: the bottom, middle and top third of the tower. A win on the same floor within 3 days halves it each time, so there is little to gain from repeating an easy one. A math REFRESH counts as 10 |
| New stars | 5 for each star he didn't have on that floor |
| Old misses fixed | 3 for each word, fact or key he missed before and now got right first try, up to 5 of them |
| Best speed | 5, in the typing towers |

An egg costs more in a taller tower. The numbers are set so that he has most of a tower's collection by the time he reaches the top, and the rest after going back for stars. A lost battle earns nothing, and neither do TEST OUT and previews. Floors he beat before there were Undermon count towards his first eggs.

### Changing them

Undermon are saved per browser. **Adding or drawing one: see [pets/README.md](pets/README.md).** `http://localhost:5173/pets.html` shows them all; the game doesn't link to it.

The rest is in `pets/catalog.json`, and changing it needs no code:

| Part | Meaning |
| --- | --- |
| `sets` | Each tower's three rarities, for its level 1, 2 and 3 |
| `rarities`, `types`, `titles` | Their names and colors. `types` also have the trail one leaves when it follows him |
| `eggs` | The three levels. `perFloor`: the hatch points one needs, for each floor of the tower |
| `ownLevel` | The percent chance that a level 2 or 3 egg hatches one of its own level, and not a lower one he missed |
| `towerEgg`, `weekEgg`, `incubators` | Names. `times`: on how many days each weekly word must count |
| `points` | The table above |

Once players have saved Undermon, keep the ids the same. Anything else about them can change.

**Art:** `assets/eggs/` (48x48) and `assets/incubators/` (64x64) are drawn by `npm run pets -- eggs`, which **overwrites** any hand edits.

## Settings: `config.json`

| Setting | Meaning |
| --- | --- |
| `currentWeek` | The week marked as this week on the weekly words screen, such as `11` |
| `boss` | Boss for a weekly list with no `# boss:` line: any file name from `bosses/` |
| `rules` | `classic` or `repair` (explained in `src/engine/battle.js`). Math battles follow it too: with repair he answers the missed fact again after seeing the trick |
| `hearts` | Starting hearts |
| `requeueAfter` | A missed word returns after this many others, `[min, max]` |
| `exampleSentence` | Say a sentence with each word; needed for homophones |
| `playerName` | Shown beside the hearts |
| `math` | `copyMs`: typing time assumed before it is measured. `thinkAddMs`, `thinkMulMs`: thinking time added to make the quick threshold |

## Where things are

| Path | What it does |
| --- | --- |
| `src/main.js` | Start up: loads the game and opens the title screen. Start reading here |
| `src/game.js` | Loads the settings, weeks, towers and bosses. New typing and math towers are listed here |
| `src/screens/` | The menus. `results.js` takes a battle from start to finish: `play()` fights it, saves a win and shows how it went |
| `src/battle/` | A battle on screen. `fight.js` is the flow, and `spelling.js`, `typing.js` and `math.js` are what differs |
| `src/challenges/` | The questions and what counts as right, one file per kind of battle. No graphics, unit tested |
| `src/engine/` | The rules: hearts and stars (`battle.js`), open floors (`towers.js`), fact memory (`facts.js`), pets and eggs (`pets.js`), what is saved (`storage.js`). No graphics, unit tested |
| `src/world/` | The Underworld. `cave.js` is walking about outside, `room.js` is inside a tower, `map.js` is the layout, `follower.js` is the pet that follows him, and the rest draw things |
| `src/ui/` | The battle's drawing, sound and small page helpers. A boss file's `motion` and `attack` names are in `boss-art.js` and `attacks.js` |
| `towers/`, `typing/`, `math/` | Tower floors, with their words, lines or facts |
| `pets/`, `pets.html` | Undermon: `catalog.json` has the settings, `sets/` the pets of each tower, and the page shows them all. The screens are `src/screens/pets.js`, `pet-page.js` and `hatch-points.js` |
| `bosses/*.json`, `assets/bosses/` | Boss dialogue and art. The PNGs can be repainted in any pixel editor |
| `scripts/` | Local server, audio, art generator, balance simulator |

Other commands: `npm test`, `npm run simulate` (win-rate estimates), `npm run voices` (voice samples).
`npm run sprites` redraws the boss art and **overwrites** any hand edits to the PNGs. `npm run sprites -- cheeks dollop` redraws only those bosses.

The font is VT323 (SIL Open Font License, in `assets/fonts/`).
