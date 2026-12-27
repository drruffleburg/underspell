# Adding and drawing pets

There are 136 pets: 10 for each of the 10 towers, and one for each of the 36 weekly lists. All of them are drawn. A new one can start as a placeholder (`"placeholder": true`): it gets a stand-in picture and works in the game until it is drawn. Players know them as Undermon, for one or many, so write that wherever they can read it.

To see them all, run `npm start` and open http://localhost:5173/pets.html (`pets.html?set=g3` for one set).

## Finishing a pet

1. **Describe it** in `pets/sets/<set>.json`: change its name, types and line, and take out `"placeholder": true`.
2. **Draw it** in `scripts/pets/<set>.mjs`, under its id. Make that file if it isn't there; `scripts/pets/k1.mjs` is the example to copy.
3. **Make the pictures:** `npm run pets -- g3-04 --sheet /tmp/look.png`. The sheet shows them all enlarged. Warnings start with `!`.
4. **Check:** `npm test` checks the names, types, sizes and pictures. `npm run pets -- --todo` lists what is left.

You can also paint the three PNGs in a pixel editor instead of step 2. A pet with no drawing and no `placeholder` is never overwritten.

## What a pet has

```json
{ "id": "k1-06", "name": "NIMBAT", "level": 2, "types": ["storm", "shadow"], "moves": "float", "about": "Half bat, half rain cloud. Sleeps upside down, drips up." }
```

| Part | Rules |
| --- | --- |
| `id` | The set and a number. **Never change or reuse one:** it is what gets saved when he hatches the pet. Everything else can change at any time |
| `name` | Capitals, 14 letters at most, and no two alike |
| `level` | Which egg it hatches from: `1`, `2`, `3`, or `"tower"` for the one pet he gets by finishing the tower. Weekly pets have none |
| `types` | From `pets/catalog.json`: `fire` `water` `leaf` `storm` `ice` `stone` `shadow` `light`. Level 1 has one, level 2 has one or two, level 3 and `"tower"` have two. The first is its main one |
| `moves` | How it follows him: leave it out to walk, or `"hop"` or `"float"` |
| `about` | One line, 60 letters at most. Funny is good. This is a spelling game, so spell everything right |
| `placeholder` | `true` until it is drawn |

Its rarity isn't written here: it comes from its level and its set (`sets` in `catalog.json`). A set can have more than 10 pets. Add them at the end with the next number.

A set file's `theme` is a note for whoever draws the set. The game doesn't show it.

## The pictures

All are PNGs with a see-through background, in `assets/pets/<id>/`:

| File | Size | What it is |
| --- | --- | --- |
| `idle.png` | 48x48 | Looking at us, calm. Shown at 2x in the collection and larger on its own page |
| `happy.png` | 48x48 | The same pose, delighted: eyes closed in a smile, plus something of its own (wings up, a puff of fire) |
| `walk.png` | 32x16 | Two steps side by side, 16x16 each, **facing right** (the game flips it for left). It follows him around the cave, where he is 10 wide and 14 tall, so keep the pet about 12 to 14 tall. Feet on the bottom row |

## The style

- Round, chunky and cute, with a big head. Even the scary ones are friendly.
- Fill the 48x48, but keep 2 pixels free all around for the outlines. `outlines(p)` adds them: black, then white.
- Colours come from its types, so a fire pet looks like fire. `colors` in `catalog.json` are a starting point, not a limit.
- Two or three shades of each colour, light from the upper left. `round()` does the checkered shadow the bosses have too.
- One clear idea each, recognizable from its shape alone, because pets he hasn't found show as a dark shadow in the collection.
- **No letters or words on a pet**, so stray letters never distract a speller. Digits and math signs are fine for math pets.
- All original: nothing that looks like a character from a show or game.
- Higher levels should look more special than lower ones, and a `"tower"` pet the grandest of its set.

## Drawing in code

A drawing has two parts. `draw(p, happy)` paints a 48x48 picture and runs twice, for idle and for happy. `walk` is written as rows of letters, one letter per colour.

```js
import { eyes, cheeks, mouth, outlines, round, steps, K, MID } from './draw.mjs';

export default {
  'g3-04': { // NAME: what it is
    draw(p, happy) {
      p.ellipse(MID, 28, 15, 14, '#4f9dff');                   // body: middle x, middle y, half width, half height
      round(p, '#4f9dff', '#2456b4', MID, 28, 15, 14);         // its shadow side
      outlines(p);                                             // then the face goes on top
      eyes(p, [17, 30], 25, happy);
      cheeks(p, [13, 34], 29);
      mouth(p, 23.5, 29, happy);
    },
    walk: {
      colors: { o: K, b: '#4f9dff' },
      frames: steps([ // the rows both steps share, then the feet of each
        '..oooooooo..',
        '.obbbbbbbbo.',
        'obbbbobbobbo',
        'obbbbbbbbbbo',
        '..oooooooo..',
      ], ['..oo...oo...'], ['...oo.oo....']),
    },
  },
};
```

`frames` can also be two whole pictures, for a pet that flaps or swims (see NIMBAT). The shapes `p` knows (`ellipse`, `poly`, `line`, `path`, `rect`, `ring`, `shade`, `mirror`, `rows`...) are in `scripts/png.mjs`.

`scripts/pets/draw.mjs` has the parts many pets share, each with a comment on how to use it:

| Helper | What it draws |
| --- | --- |
| `ball`, `tube` | A round part with its own light and shadow, and a tail or neck that follows a curve |
| `over` | A part with a line around it, so a head or an arm stands out from the body |
| `pair`, `flip` | The same thing on both sides |
| `flame`, `leaf`, `bolt`, `spark`, `heart`, `star` | Small details |
| `little` | A walk written without its black line, which it adds |
| `blank` | An empty picture to draw on first, for a pet that is then cut up or moved |
