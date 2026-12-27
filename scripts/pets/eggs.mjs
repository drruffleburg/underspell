// Draws the eggs: whole, cracked (half warm) and hatching.
import { Pix } from '../png.mjs';
import { K, MID, outlines, round, S } from './draw.mjs';

/** Each egg's three pictures: { speckled: { whole, cracked, hatching } } */
export const EGGS = {};

/** Half the width of an egg at each height: round at the bottom, narrow at the top. */
const eggHalf = (y) => { const t = (y - 25) / (y < 25 ? 21 : 18); return Math.abs(t) > 1 ? 0 : 16 * Math.sqrt(1 - t * t) * (y < 25 ? 1 - 0.1 * Math.abs(t) : 1); };
const inEgg = (x, y) => Math.abs(x - MID) <= eggHalf(y);
const CRACK = [[7, 23], [12, 27], [16, 22], [21, 28], [25, 22], [30, 27], [34, 23], [40, 26]];

function egg(id, base, dark, light, decorate) {
  const paint = (stage) => {
    const p = new Pix(S, S);
    p.each((x, y) => { if (inEgg(x, y)) p.set(x, y, base); });
    decorate(p);
    const all = [...p.d];
    round(p, base, dark, MID, 25, 16.5, 20);
    p.ellipse(16, 14, 2.5, 4, light);
    // Cracks open as it warms: a hairline, then a gap with light coming out.
    if (stage === 'cracked') p.path(CRACK.slice(2, 6), K);
    if (stage === 'hatching') {
      p.path(CRACK, '#ffb02c', 4).path(CRACK, '#fff6c8', 2);
      p.path([[21, 28], [19, 34], [22, 38]], K).path([[30, 27], [33, 33]], K).path([[25, 22], [27, 15], [24, 11]], K);
      p.each((x, y) => { if (all[y * S + x] === null) p.set(x, y, null); });
    }
    return outlines(p);
  };
  EGGS[id] = { whole: paint('whole'), cracked: paint('cracked'), hatching: paint('hatching') };
}
const onEgg = (p, x, y, c) => { if (inEgg(x, y)) p.set(x, y, c); };

egg('speckled', '#f0dfb8', '#c9ab78', '#fffaf0', (p) => {
  for (const [x, y, r] of [[30, 13, 2.5], [21, 20, 1.6], [34, 24, 2], [13, 27, 2.6], [25, 31, 2], [33, 35, 2.4], [18, 37, 1.8], [11, 20, 1.2], [26, 8, 1.2], [27, 39, 1.2]]) {
    p.each((x1, y1) => { if (((x1 - x) / r) ** 2 + ((y1 - y) / r) ** 2 <= 1) onEgg(p, x1, y1, '#9a6a3c'); });
  }
});
egg('crystal', '#5fd8d0', '#2a8f9a', '#eafffb', (p) => {
  // Facets: a few flat faces, each its own shade.
  const faces = [[[23, 4], [12, 18], [23, 22]], [[23, 4], [35, 18], [23, 22]], [[12, 18], [6, 30], [18, 33], [23, 22]], [[35, 18], [41, 30], [29, 33], [23, 22]], [[18, 33], [29, 33], [23, 22]], [[18, 33], [29, 33], [23, 45]]];
  const tones = ['#8ff0e6', '#5fd8d0', '#5fd8d0', '#3cb4b8', '#b8fff4', '#3cb4b8'];
  faces.forEach((f, i) => { const m = new Pix(S, S).poly(f, tones[i]); m.each((x, y, c) => { if (c) onEgg(p, x, y, c); }); });
  for (const f of faces) for (let i = 1; i < f.length; i++) { const m = new Pix(S, S).line(...f[i - 1], ...f[i], '#d8fffa'); m.each((x, y, c) => { if (c) onEgg(p, x, y, c); }); }
});
egg('starry', '#2b2f86', '#171a52', '#8f9aff', (p) => {
  p.shade('#2b2f86', '#4a3fb0', (x, y) => y < 18 && (x + y) % 2 === 0).shade('#2b2f86', '#4a3fb0', (x, y) => y < 13);
  const star = (x, y, c, r) => { for (let i = -r; i <= r; i++) { onEgg(p, x + i, y, c); onEgg(p, x, y + i, c); } onEgg(p, x - 1, y - 1, c); onEgg(p, x + 1, y - 1, c); onEgg(p, x - 1, y + 1, c); onEgg(p, x + 1, y + 1, c); };
  star(30, 17, '#ffd84a', 3);
  star(14, 28, '#ffd84a', 3);
  star(30, 35, '#ffd84a', 3);
  for (const [x, y] of [[22, 9], [24, 25], [36, 26], [20, 38], [11, 21], [18, 18], [26, 42], [35, 31]]) onEgg(p, x, y, '#ffffff');
});
egg('golden', '#ffd84a', '#d8941c', '#fffbe0', (p) => { // for finishing a tower: a crown runs around it
  const bandTop = 24, gem = (x, y, c) => { for (const [dx, dy] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) onEgg(p, x + dx, y + dy, c); };
  p.each((x, y) => {
    const point = Math.abs(((x + 0.5) % 9) - 4.5); // the tips of the crown
    if (y >= bandTop - 6 + point * 1.6 && y <= bandTop + 6) onEgg(p, x, y, '#b86a1a');
    if (y >= bandTop - 4 + point * 1.6 && y <= bandTop + 5) onEgg(p, x, y, '#fff1a0');
  });
  for (const [x, c] of [[14, '#ff5a72'], [23, '#5fb4ff'], [32, '#6fdc7a']]) gem(x, bandTop + 2, c);
  for (const [x, y] of [[20, 11], [29, 14], [17, 37], [30, 36], [24, 40]]) onEgg(p, x, y, '#ffffff');
});
egg('word', '#f6f1e2', '#c9c0a4', '#ffffff', (p) => { // the pet of the week: writing paper, with a pencil stripe
  for (let y = 9; y < 46; y += 5) for (let x = 0; x < S; x++) onEgg(p, x, y, '#9cc4e8');
  for (let y = 0; y < S; y++) onEgg(p, 14, y, '#f08a9a');
  // A pencil line looping across, like writing but not any letters.
  let last = null;
  for (let x = 17; x <= 38; x++) {
    const at = [x, 26 + Math.round(Math.sin(x * 0.9) * 3)];
    if (last) { const m = new Pix(S, S).line(...last, ...at, '#4a4a5a'); m.each((mx, my, c) => { if (c) onEgg(p, mx, my, c); }); }
    last = at;
  }
});
