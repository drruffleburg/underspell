# Open questions

Each has a default in place, so nothing is blocked. Compare options in `review.html`.

| # | Question | Default for now | Suggestion |
| --- | --- | --- | --- |
| 1 | ~~Which miss rules?~~ | Decided: classic, 5 hearts | Word repair stays available to compare; see below |
| 2 | ~~What are this week's real words?~~ | Answered: the 15 long-i words are in | |
| 3 | ~~Example sentences?~~ | Decided: on, shown on screen with the word blanked out | |
| 4 | Which boss first? | Mothew | Let the player choose; having a say helps motivation |
| 5 | ~~Which voice?~~ | Decided: Siri Voice 1, through the system voice setting | |
| 6 | Are sound effects OK? | On, with a switch | Your spec left sound out; I added effects because the new objective asks for engaging audio. No music, since it competes with hearing the word. |
| 7 | ~~Show the player's name in the game?~~ | Decided: no, it shows "YOU" since the site is public | |
| 8 | Should old words come back in later weeks? | No | Yes, next iteration: a few tricky words from past weeks in each battle |

## Mastery towers (added Dec 9, 2026)

| # | Question | Default for now | Suggestion |
| --- | --- | --- | --- |
| 9 | Should a kid be able to skip floors he already knows? | **Decided: strict order.** Every floor must be beaten in order; a kid who's past a level starts a higher tower instead. Revisit after play-testing. | (Considered: a test-out, beating a chapter's review boss early to open that whole chapter.) |
| 10 | How many words per floor? | 8 new + 2 review from lower floors; review floors 10 to 15 | Short floors (about 5 minutes) keep each session winnable |
| 11 | Should cleared floors come back for review over the weeks? | Only as the 2 review words per floor | A "refresh" boss that pulls from floors cleared a week or more ago |
| 12 | Same hearts in towers as in weekly words? | Yes, 5 | Fine to start; watch whether early floors feel too easy |
| 13 | Start the tower with single letter sounds? | No, it starts at short-vowel words | The Mac voice can't reliably say a lone sound like the a in apple. Recorded human audio would make that possible. |

## Undermon: pets and eggs (added Dec 27, 2026)

These are settings in `pets/catalog.json`, except where noted.

| # | Question | Default for now | Suggestion |
| --- | --- | --- | --- |
| 14 | Is "etherial" spelled that way on purpose? | No: the game says ETHEREAL, the dictionary spelling | Keep it, since this is a spelling game |
| 15 | What are the rarities of an area's fourth tower? | LEGEND, SUPER LEGEND, UBER LEGEND | Let Barrett name the last two |
| 16 | Are the types right? | Fire, Water, Leaf, Storm, Ice, Stone, Shadow, Light | Let Barrett change the names. They are only labels and colors |
| 17 | What are the eggs and incubators called? | SPECKLED, CRYSTAL and STARRY EGG; BASIC, CRYSTAL and STAR INCUBATOR | Names only, so they can change at any time |
| 18 | Do eggs hatch at the right pace? | About one egg every 3 to 6 wins | Watch him play a tower, then change `perFloor` |
| 19 | Do floors beaten before today count? | Yes, towards his first eggs. Needs code to change | Keep it, so his old wins aren't wasted |

## Why I suggest word repair

Restarting is hardest on the kid who knows the fewest words. Simulated chance of finishing 15 words without running out of hearts:

| Words already known | Classic, 5 hearts | Classic, 8 hearts | Repair, 5 hearts |
| --- | --- | --- | --- |
| 50% | 2% | 18% | 97% |
| 70% | 29% | 67% | 100% |
| 90% | 88% | 98% | 100% |

These come from a pretend player, not a real child: 70% chance of getting a missed word right when it returns, 85% chance of rebuilding it right after seeing it. Change the numbers in `scripts/simulate.mjs`.

The trade-off: with repair, hearts are rarely in danger, so the tension comes from stars and streaks instead. If that feels too safe, start with 3 hearts.

## What the research supports

- **Spelling from memory beats copying.** In three classroom experiments, retrieval practice beat "rainbow writing", lasted to a test five weeks later, and children liked it at least as much. The samples were small. [Jones et al.](https://link.springer.com/article/10.1007/s10648-015-9330-6), [summary](https://www.learningscientists.org/blog/2018/8/16-1)
- **Look, cover, rebuild is promising but not proven.** In one small study it clearly helped 6 of 10 students, and 9 of 10 preferred it. [Study](https://core.ac.uk/works/44712214)
- **Game trappings alone do little.** A review of 35 interventions found a small motivation benefit, held back when students didn't feel capable or in control. [Review](https://link.springer.com/article/10.1007/s11423-023-10337-7)

So the game never rushes him, always shows the right spelling, brings missed words back, celebrates comebacks, and no boss ever makes fun of a mistake. Several short battles across the week should beat one long one the night before the test.

## Known gaps

- If one of the last words is missed, it comes back almost immediately because few others are left.
- Sound was checked by measurement only; nobody has listened to it yet.
- Tested in the Claude app's built-in browser (Chrome-based), not in Safari.
