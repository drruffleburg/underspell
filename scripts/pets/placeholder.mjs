// The stand-in for a pet nobody has drawn yet: a round little creature in the
// colours of its types. The id picks its ears, marks and feet, so they differ.
import { CELL, cheeks, eyes, K, MID, mouth, outlines, round } from './draw.mjs';

const TOPS = {
  ears: (p, a, b) => p.poly([[9, 20], [9, 4], [20, 13]], a).poly([[38, 20], [38, 4], [27, 13]], a).poly([[12, 13], [12, 8], [16, 12]], b).poly([[35, 13], [35, 8], [31, 12]], b),
  horns: (p, a, b) => p.poly([[12, 16], [8, 4], [20, 12]], b).poly([[35, 16], [39, 4], [27, 12]], b),
  feelers: (p, a, b) => p.path([[19, 14], [16, 7], [12, 5]], a, 2).path([[28, 14], [31, 7], [35, 5]], a, 2).ellipse(12, 5, 2.5, 2.5, b).ellipse(35, 5, 2.5, 2.5, b),
  sprout: (p, a, b) => p.line(23, 14, 23, 6, a, 2).ellipse(18, 5, 5, 2.6, b).ellipse(29, 5, 5, 2.6, b),
  crest: (p, a, b) => p.poly([[14, 15], [17, 5], [21, 11], [23.5, 2], [26, 11], [30, 5], [33, 15]], b),
  floppy: (p, a) => p.ellipse(8, 22, 4, 9, a).ellipse(39, 22, 4, 9, a),
};
const MARKS = {
  belly: (p, a, b) => p.ellipse(MID, 36, 9, 7, b),
  spots: (p, a, b) => { for (const [x, y] of [[15, 34], [31, 36], [23, 39], [12, 27], [35, 28]]) p.ellipse(x, y, 2.4, 2, b); },
  stripes: (p, a, b, isBody) => p.each((x, y) => { if (isBody(x, y) && y > 32 && y % 4 < 2) p.set(x, y, b); }),
};
const TINY_TOPS = {
  ears: ['..o......o..', '.oao....oao.', '.oaao..oaao.'],
  horns: ['.b........b.', '.bb......bb.', '..bo....ob..'],
  feelers: ['.b........b.', '..o......o..', '...o....o...'],
  sprout: ['...bb..bb...', '....bbbb....', '.....oo.....'],
  crest: ['.....bb.....', '...b.bb.b...', '...bobbob...'],
  floppy: ['............', '............', '.oo......oo.'],
};
const TINY_BODY = ['..oooooooo..', '.oaaaaaaaao.', 'oaaaaaaaaaao', 'oaaaaoaaoaao', 'oaaaaoaaoaao', 'oaaaaaaaaaao', 'oaabbbbbbaao', '.oabbbbbbao.', '..oooooooo..'];

const pick = (options, n) => options[Object.keys(options)[n % Object.keys(options).length]];

/** types: the pet's types from pets/catalog.json. */
export function placeholder({ id, types }) {
  const [main, dark, light] = types[0].colors;
  const accent = types[1]?.colors[0] ?? light;
  const n = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const top = n % Object.keys(TOPS).length, mark = Math.floor(n / 2);
  return {
    draw(p, happy) {
      const cy = happy ? 26 : 28, isBody = (x, y) => p.get(x, y) === main && ((x - MID) / 16) ** 2 + ((y - cy) / 14.5) ** 2 <= 1;
      pick(TOPS, top)(p, main, accent);
      p.ellipse(15, 43, 5, 2.6, dark).ellipse(32, 43, 5, 2.6, dark);
      p.ellipse(MID, cy, 16, 14.5, main);
      pick(MARKS, mark)(p, main, accent, isBody);
      round(p, main, dark, MID, cy, 16, 14.5);
      outlines(p);
      eyes(p, [17, 30], cy - 3, happy);
      cheeks(p, [13, 34], cy + 1);
      mouth(p, 23.5, cy + 1, happy);
    },
    walk: {
      colors: { o: K, a: main, b: accent },
      frames: [['..oo....oo..'], ['...oo..oo...']].map((feet) => [...pick(TINY_TOPS, top), ...TINY_BODY, ...feet].slice(-CELL)),
    },
  };
}
