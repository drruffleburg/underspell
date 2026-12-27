// The things that stand in the cave besides the towers. Each draws itself with
// its bottom edge at `base`, and adds the light it gives off:
// [x, y, radius, colour].
import { BOOKS, rect } from './pixels.js';
import { calm } from '../ui/dom.js';

const flicker = (t, x) => (calm ? 1 : 0.9 + 0.1 * Math.sin(t * 9 + x));

const THINGS = {
  lamp(ctx, { x, base: y }, t, lights) {
    rect(ctx, 'rgba(0,0,0,.35)', x - 4, y - 1, 8, 2);
    rect(ctx, '#2a2432', x - 1, y - 18, 2, 18);
    rect(ctx, '#2a2432', x - 3, y - 2, 6, 2);
    rect(ctx, '#1a1020', x - 3, y - 25, 6, 7);
    rect(ctx, '#ffd36b', x - 2, y - 24, 4, 5);
    rect(ctx, '#fff3c0', x - 1, y - 23, 2, 2);
    lights.push([x, y - 21, 46 * flicker(t, x), '#ffcf6b']);
  },
  /** The weekly words. It glows when he is near enough to read it. */
  board(ctx, { x, base: y, near }, t) {
    rect(ctx, 'rgba(0,0,0,.35)', x + 1, y - 2, 14, 3);
    rect(ctx, '#4a2c18', x + 2, y - 8, 2, 8); rect(ctx, '#4a2c18', x + 12, y - 8, 2, 8);
    rect(ctx, '#7a4a2a', x, y - 22, 16, 15);
    rect(ctx, '#a06a3a', x + 1, y - 21, 14, 13);
    rect(ctx, '#f2ead8', x + 2, y - 20, 5, 6); rect(ctx, '#ffe14a', x + 8, y - 19, 6, 5); rect(ctx, '#f2ead8', x + 4, y - 13, 7, 4);
    rect(ctx, '#e8545e', x + 4, y - 20, 1, 1); rect(ctx, '#e8545e', x + 10, y - 19, 1, 1);
    if (near) rect(ctx, `rgba(255,225,74,${0.35 + 0.25 * Math.sin(t * 6)})`, x, y - 22, 16, 15);
  },
  fountain(ctx, { x, base: y }, t, lights) {
    rect(ctx, 'rgba(0,0,0,.35)', x - 14, y - 3, 28, 4);
    rect(ctx, '#4a4060', x - 14, y - 10, 28, 9); rect(ctx, '#6a5e86', x - 14, y - 10, 28, 2);
    rect(ctx, '#2c4d8a', x - 12, y - 8, 24, 5);
    const h = calm ? 10 : 10 + Math.sin(t * 3) * 2;
    rect(ctx, '#8fd8ff', x - 1, y - 10 - h, 2, h);
    for (let i = 0; i < 6; i++) {
      const a = (t * 1.5 + i / 6) % 1;
      rect(ctx, '#bfeaff', x + Math.round((i % 2 ? 1 : -1) * a * 9), y - 10 - h + Math.round(a * a * h), 1, 1);
    }
    lights.push([x, y - 14, 40, '#8fd8ff']);
  },
  shelf(ctx, { x, base: y, seed }) {
    rect(ctx, 'rgba(0,0,0,.35)', x - 7, y - 1, 14, 2);
    rect(ctx, '#4a2c18', x - 7, y - 22, 14, 22);
    for (let s = 0; s < 3; s++) {
      rect(ctx, '#2a1810', x - 6, y - 21 + s * 7, 12, 6);
      for (let b = 0; b < 5; b++) rect(ctx, BOOKS[(seed + b * 3 + s) % BOOKS.length], x - 6 + b * 2 + (b > 2 ? 1 : 0), y - 20 + s * 7 + (b % 2), 2, 5 - (b % 2));
    }
  },
  books(ctx, { x, base: y, seed }) {
    for (let b = 0; b < 3; b++) rect(ctx, BOOKS[(seed + b) % BOOKS.length], x - 4 + (b % 2), y - 3 - b * 2, 8, 2);
  },
  /** A floating glyph-stone. Its marks are made up, never letters. */
  rune(ctx, { x, base: y, seed }, t, lights) {
    const bob = calm ? 0 : Math.round(Math.sin(t * 2 + seed) * 2);
    rect(ctx, 'rgba(0,0,0,.3)', x - 3, y - 1, 6, 2);
    rect(ctx, '#3a2c58', x - 3, y - 13 + bob, 6, 8);
    for (let i = 0; i < 6; i++) if ((seed >> i) & 1) rect(ctx, '#d0a8ff', x - 2 + (i % 2) * 3, y - 12 + bob + Math.floor(i / 2) * 2, 1 + (i % 2), 1);
    lights.push([x, y - 9, 18 * flicker(t, x), '#b080ff']);
  },
  crystal(ctx, { x, base: y, area }, t, lights) {
    const c = area === 'typing' ? ['#5fe0ff', '#2a8ab0'] : ['#ff9ad8', '#a04a88'];
    rect(ctx, 'rgba(0,0,0,.3)', x - 6, y - 1, 12, 2);
    rect(ctx, c[1], x - 5, y - 9, 3, 9); rect(ctx, c[0], x - 1, y - 15, 3, 15); rect(ctx, c[1], x + 3, y - 7, 3, 7);
    rect(ctx, '#fff', x, y - 13, 1, 3);
    lights.push([x, y - 8, 22 * flicker(t, x), c[0]]);
  },
  keycap(ctx, { x, base: y, seed }) {
    const c = [['#e8e8f2', '#a4a4bc'], ['#ffd84a', '#b8962a'], ['#5be37a', '#2e8a48'], ['#ff7a8a', '#b03a4a']][seed % 4];
    rect(ctx, 'rgba(0,0,0,.35)', x - 7, y - 1, 14, 2);
    rect(ctx, '#111019', x - 7, y - 12, 14, 12);
    rect(ctx, c[1], x - 6, y - 11, 12, 10);
    rect(ctx, c[0], x - 5, y - 11, 10, 7);
    if (seed % 3 === 0) rect(ctx, c[1], x - 2, y - 6, 4, 1);
  },
  shroom(ctx, { x, base: y, seed }, t, lights) {
    const c = [['#ff9ad8', '#c05aa0'], ['#9affc8', '#4ab080'], ['#ffd84a', '#c09020'], ['#8fd8ff', '#4a90c0']][seed % 4];
    const n = 1 + (seed % 3);
    for (let k = 0; k < n; k++) {
      const mx = x - 4 + k * 5, h = 6 + ((seed + k) % 3) * 2;
      rect(ctx, '#e8dcc8', mx, y - h, 2, h);
      rect(ctx, c[1], mx - 2, y - h - 3, 6, 3); rect(ctx, c[0], mx - 1, y - h - 4, 4, 2);
      lights.push([mx + 1, y - h - 2, 14 * flicker(t, x), c[0]]);
    }
  },
  dice(ctx, { x, base: y, seed }) {
    rect(ctx, 'rgba(0,0,0,.35)', x - 6, y - 1, 12, 2);
    rect(ctx, '#d8d0c0', x - 6, y - 12, 12, 11); rect(ctx, '#f6f0e4', x - 6, y - 12, 12, 2);
    const pips = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]][seed % 5];
    for (const [px, py] of pips) rect(ctx, '#2a2238', x - 1 + px * 3, y - 7 + py * 3, 2, 2);
  },
};

export const drawThing = (ctx, thing, t, lights) => THINGS[thing.kind](ctx, thing, t, lights);
