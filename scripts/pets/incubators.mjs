// Draws the incubators, 64x64. The egg shows through the glass: the game puts
// it behind, 8 across and 4 down, and draws the gauge in the dark slot
// (12 across, 53 down, 40 wide, 5 tall).
import { Pix } from '../png.mjs';
import { K, WH } from './draw.mjs';

const W = 64, BASE = 48;

function incubator({ metal, light, dark, glass, decorate }) {
  const p = new Pix(W, W);
  // The dome, open below, and its shine.
  p.ring(31.5, 30, 28, 28, glass, 2.2);
  p.each((x, y) => { if (y >= BASE) p.set(x, y, null); });
  p.path([[11, 24], [13, 17], [18, 11]], WH, 2).rect(10, 28, 2, 4, WH);
  // The machine it stands on: a lip, a body with the gauge, and feet.
  p.rect(2, BASE, 60, 3, light).rect(4, BASE + 3, 56, 10, metal).rect(4, BASE + 11, 56, 2, dark);
  p.rect(8, BASE + 13, 8, 2, dark).rect(48, BASE + 13, 8, 2, dark);
  p.rect(11, 52, 42, 7, K).rect(12, 53, 40, 5, '#2a2438');
  p.rect(6, 53, 3, 3, light).rect(55, 53, 3, 3, light);
  decorate?.(p);
  return p.outline(K);
}

const star = (p, x, y, c) => p.poly([[x, y - 5], [x + 1.7, y - 1.6], [x + 5.4, y - 1.2], [x + 2.6, y + 1.2], [x + 3.4, y + 5], [x, y + 3], [x - 3.4, y + 5], [x - 2.6, y + 1.2], [x - 5.4, y - 1.2], [x - 1.7, y - 1.6]], c);

/** By the level of egg they can hold, and one for the pet of the week. */
export const INCUBATORS = {
  1: incubator({ metal: '#a8784a', light: '#d0a070', dark: '#6e4a2c', glass: '#b8c8d8' }),
  2: incubator({
    metal: '#2f9a98', light: '#8ff0e6', dark: '#1c5f66', glass: '#a8f4ec',
    decorate(p) { // crystals growing up the sides
      for (const [x, y, h] of [[4, 48, 12], [9, 48, 7], [59, 48, 12], [54, 48, 7]]) p.poly([[x - 3, y], [x - 2, y - h + 3], [x, y - h], [x + 3, y - h + 3], [x + 3, y]], '#5fd8d0').line(x, y - h + 1, x, y - 1, '#eafffb');
    },
  }),
  3: incubator({
    metal: '#3a3f9e', light: '#ffd84a', dark: '#22265f', glass: '#c0c8ff',
    decorate(p) { // a star on top
      star(p, 31.5, 5.5, '#ffd84a');
      for (const [x, y] of [[8, 14], [55, 16], [51, 8]]) p.set(x, y, '#fff6c8').set(x - 1, y, '#8f9aff').set(x + 1, y, '#8f9aff').set(x, y - 1, '#8f9aff').set(x, y + 1, '#8f9aff');
    },
  }),
  week: incubator({ metal: '#c25a4a', light: '#f0b49a', dark: '#7a3028', glass: '#e8e0d0' }),
};
