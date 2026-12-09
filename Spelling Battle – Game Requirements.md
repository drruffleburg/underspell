# Spelling Battle – Game Requirements

Dec 8, 2026

## Overview

Spelling Battle is a browser game where a 9-year-old player defeats a boss by correctly typing his weekly spelling words. It borrows the look and feel of Undertale and Deltarune, the games the boys are into, but uses original characters and art.

Iteration 1 is a single boss battle driven by one weekly word list. The game speaks each word from pre-recorded audio, the player types it, and correct answers damage the boss while mistakes damage him. Longer term, the same battle engine will host math and typing challenges reached through a small overworld, and his 12-year-old brother will get his own content.

## Objective

*Added Dec 8, 2026. Working title: Underspell.*

The objective of this game is to be a fun and engaging way for the boys to practice their school work. It should combine engaging gameplay and audio/visuals with sound pedagogical theory, so that the boys master skills while having enough fun that they don't need nagging the way they do with homework.

## Scope of iteration 1

Iteration 1 ships one playable spelling boss battle for one player and one word list, with nothing else.

**In scope**

- One player and one weekly spelling list
- One boss battle, start to finish, with a win screen and a game-over screen
- Pre-generated audio for every word, with a replay button
- Correct spelling shown after every miss; missed words come back later in the battle
- An end-of-battle score, saved with past scores in browser local storage
- Undertale/Deltarune-inspired 8/16-bit visual style

**Out of scope for now**

- Time pressure of any kind: the player can take as long as he needs on every word
- Bullet-dodging or any Undertale mechanic other than the visual style
- Music and sound effects
- Math, typing drills, the overworld and a second player
- Entering word lists or generating audio inside the app
- Accounts, servers or cloud saves

## Core battle loop

The boss is defeated only once every word on the list has been spelled correctly at least once; each miss costs the player a heart and sends the word back into the queue.

&#91;embedded content: battle loop · 2 outcomes per turn, 2 ways to end\]

Every turn ends in a hit on the boss or a lost heart; a missed word always comes back until it is spelled right.

**Turn by turn**

1. The battle starts with all of the week's words shuffled into a queue.
2. The game takes the next word and plays its audio automatically.
3. The player types his answer in a text box and presses Enter. A replay button (and a keyboard shortcut) plays the word again as many times as he likes.
4. **Correct:** an attack animation plays and the boss loses HP. The word is marked mastered.
5. **Incorrect:** the boss attacks and the player loses HP. The correct spelling is shown next to what he typed until he presses a key to continue. The word goes back into the queue, a few words later rather than immediately.
6. Repeat until the boss's HP reaches zero (win) or the player's HP reaches zero (game over).

**Rules**

- No timers anywhere. The game waits on the player at every step.
- Answers are compared case-insensitively, with leading and trailing spaces ignored.
- Boss HP is set so it hits zero exactly when the last unmastered word is spelled correctly: each first-time correct word deals 1 / (number of words) of the boss's HP. A re-asked word that is then spelled correctly deals the same damage, since it had not yet counted.
- The player starts with a fixed number of hearts (starting value: 5, to be tuned). One miss costs one heart.
- On game over, the battle restarts from the beginning with a fresh shuffle.
- Typing feedback: letters appear as typed, in the game font; Backspace works normally. No hints or autocorrect, and browser spellcheck is turned off on the input.

## UI and visual style

The game should feel like an Undertale or Deltarune battle: black background, white pixel font, chunky bordered boxes and a sprite boss, all in original art.

**Style rules**

- 8/16-bit pixel art, rendered crisp (no smoothing when scaled)
- Black background, white and a few accent colours (yellow for selections, red for damage)
- A free pixel font with an Undertale-like feel, bundled with the game
- Text in dialogue boxes appears letter by letter, with a key to skip ahead
- Original boss characters and names only: no Sans, Toriel or other existing characters, sprites or fonts copied from the games
- Fixed game area (for example 640×480) scaled to fit the window, for a laptop with a keyboard

**Screens**

| Screen | What it shows |
| --- | --- |
| Title | Game name, "Press Enter to start", link to past scores |
| Battle intro | The boss appears with a line of flavour dialogue |
| Battle | Boss sprite and HP bar on top; dialogue box; player HP; word input box; replay button |
| Miss feedback | What the player typed next to the correct spelling, letters that differ highlighted |
| Victory | Boss defeated dialogue, score and stats for the battle |
| Game over | Undertale-style game over screen, option to try again |
| Scores | Past results with dates, newest first |

## Word lists and audio pipeline

Each week's words live in a plain text file in the project, and a script on the MacBook turns them into audio clips that ship with the site; the app itself never generates speech.

**Word list**

- One file per week, for example `words/2026-12-07.txt`, one word per line
- A small config (or the newest file) decides which list the game loads
- A build script produces a manifest (JSON) listing each word and its audio file, which the game reads at startup

**Audio generation (v1: macOS `say`)**

- A script reads the list and runs `say` for each word, saving one clip per word
- Use a downloaded high-quality voice (System Settings → Accessibility → Spoken Content → manage voices), chosen by name in the script
- Convert clips to a browser-friendly format (`.m4a` or `.mp3`, via `afconvert` or `ffmpeg`)
- Optionally say the word, a short sentence using it, then the word again, as spelling tests do; the sentence text would sit next to the word in the list file

**Audio generation (fallback: ElevenLabs)**

- If the Mac voices aren't natural enough, swap the generation step for the ElevenLabs API; the list format, manifest and game stay unchanged
- The API key stays on the MacBook (environment variable) and is never committed to the repo

**Weekly workflow**

1. Add the new list file.
2. Run the audio script.
3. Play through to check the audio.
4. Commit and push; the site updates.

## Scoring and progress

Every finished battle, won or lost, ends with a score that is saved in the browser's local storage so the player can see his progress over time.

**Score**

- Based mainly on accuracy: words right on the first try out of total words
- Shown at the end as a grade or star rating (for example 3 stars for no misses) plus the raw numbers
- A list of the words he missed, so they can be practised

**Saved per battle**

| Field | Example |
| --- | --- |
| Date and time | 2026-12-08 19:40 |
| Word list | 2026-12-07 |
| Result | Won / Lost |
| First-try correct | 12 of 15 |
| Total misses | 4 |
| Missed words | necessary, separate |
| Score | 80 |

**Notes**

- Local storage is per browser and per computer: scores won't follow the player to another device, and clearing browser data erases them.
- Store a version number with the data so later iterations can migrate it.
- An export to file button is a cheap safeguard worth adding later.

## Technical architecture

The game is a static, client-only website with no server, and its battle engine is built so the challenge inside a fight can be swapped from spelling to math or typing later.

**Platform**

- HTML, CSS and JavaScript (or TypeScript) running entirely in the browser
- Rendering on an HTML canvas or plain DOM; a light game library (for example Phaser or Kaboom/Kaplay) is fine if Claude Code prefers, but not required
- Works in current Chrome and Safari on a laptop; mobile is not a target
- Audio played with the Web Audio API or `<audio>`; audio starts only after a key press, since browsers block autoplay before user input

**Swappable challenges**

The battle engine handles HP, turns, animations, dialogue and scoring. It asks a challenge provider for each question and hands back the player's answer. Spelling is the first provider; math and typing come later.

```
interface ChallengeProvider {
  next(): Challenge            // the next question, or null when all are mastered
  check(challenge, answer): Result   // correct? what was expected?
  requeue(challenge): void     // a miss goes back into the queue
  progress(): { mastered, total }
}

interface Challenge {
  id: string
  prompt: { audio?: string, text?: string }   // spelling uses audio; math uses text
  expected: string
}
```

**Suggested project layout**

- `index.html`, `src/` (engine, screens, challenge providers), `assets/` (sprites, font)
- `words/` (weekly list files), `audio/` (generated clips), `scripts/` (audio generation)
- Boss definitions (name, sprite, HP, dialogue lines) as data files, so new bosses don't need code changes

## Hosting and deployment

The site is hosted free on GitHub Pages: develop on the MacBook, push to GitHub, and the boys open the game's web address on their own computers.

- One GitHub repository holds the code, word lists and generated audio
- GitHub Pages serves it at a `username.github.io/repo-name` address (a custom domain is optional)
- If a build step is used (TypeScript, a bundler), a GitHub Actions workflow builds and publishes on each push to `main`
- A public repo exposes the word lists and code, which is harmless; Pages on a private repo needs a paid GitHub plan
- Netlify or Cloudflare Pages work the same way if GitHub Pages ever falls short
- Bookmark the address on each boy's computer

## Roadmap

After the spelling battle works, the game grows into a small Undertale-style world of subject bosses, added roughly in this order.

1. **Polish the spelling battle:** tune hearts and damage, add music and sound effects, try ElevenLabs voices if needed.
2. **Math bosses:** addition, subtraction, multiplication and division problems as a second challenge provider, with difficulty settings per boy.
3. **Second player:** a player picker so the older brother gets his own word lists, difficulty and score history.
4. **Overworld:** a small top-down map walked with the arrow keys, where bumping into a boss starts its battle (spelling, math, typing).
5. **Typing boss:** typing drills that build speed and accuracy.
6. **Time pressure:** optional timed modes, introduced once the untimed versions are mastered, mainly for typing.

These stay out of iteration 1, but the swappable challenge design, data-driven bosses and versioned save data keep the door open for all of them.

## Open questions and tuning

These are defaults chosen to get started; each can change after the player plays it.

| Setting | Starting value | Notes |
| --- | --- | --- |
| Words per week | About 10 to 20 | Confirm with the player's actual lists |
| Player hearts | 5 | Too many misses ending the game early would frustrate a 9-year-old |
| Missed word returns after | 2 to 3 other words | Immediately feels like copying; too late and he forgets |
| Game over behaviour | Restart the whole battle | Alternative: resume with hearts refilled |
| Example sentence in audio | Off | Helps with homophones (there / their) |
| Score scale | 0 to 100, plus 1 to 3 stars | Stars are quicker to read for a 9-year-old |

- [x] Pick a working name for the game: Underspell
- [ ] Choose the Mac voice after listening to a few
- [ ] Design the first boss: name, look and a few lines of dialogue
