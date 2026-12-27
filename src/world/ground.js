// Paints the cave's ground once: rock, floors, paths, streams, bridges and the
// stairs. Every tile is a little different, but the same every time.
import { areaAt, BRIDGE, FLOOR, MH, MW, PATH, ROCK, STAIRS, TILE as T, WATER } from './map.js';
import { newCanvas, rect } from './pixels.js';
import { seeded } from '../engine/random.js';
import { calm } from '../ui/dom.js';

/** floor: base, light and dark specks. path: worn flagstones, a little lighter than the floor. */
const COLORS = {
  hub: { floor: ['#2a2234', '#322940', '#1c1624'], path: ['#3c3249', '#4a3f5a'] },
  spelling: { floor: ['#271b36', '#30223f', '#1a1228'], path: ['#3a2d4e', '#4a3b62'] },
  typing: { floor: ['#16243a', '#1c2d47', '#0e1728'], path: ['#283a56', '#334866'] },
  math: { floor: ['#152a20', '#1b3428', '#0d1c14'], path: ['#2a4636', '#355642'] },
};

const paint = {
  /** below: what the next tile down is. Where rock meets floor, its cliff face shows. */
  rock(ctx, px, py, random, { below }) {
    rect(ctx, '#0d0a16', px, py, T, T);
    for (let i = 0; i < 3; i++) rect(ctx, '#17122a', px + Math.floor(random() * 14), py + Math.floor(random() * 10), 2, 1);
    if (below === ROCK) return;
    rect(ctx, '#2a2240', px, py + 8, T, 8);
    rect(ctx, '#3b3158', px, py + 8, T, 1);
    for (let i = 0; i < 3; i++) rect(ctx, '#1e1830', px + 2 + Math.floor(random() * 12), py + 10, 1, 5);
  },
  water(ctx, px, py, random, { left, right }) {
    rect(ctx, '#173063', px, py, T, T);
    if (left !== WATER) rect(ctx, '#2c4d8a', px, py, 2, T);
    if (right !== WATER) rect(ctx, '#2c4d8a', px + T - 2, py, 2, T);
  },
  bridge(ctx, px, py) {
    rect(ctx, '#173063', px, py, T, T);
    rect(ctx, '#7a5634', px, py + 2, T, 12);
    for (let i = 0; i < 4; i++) rect(ctx, '#5a3c22', px + i * 4 + 3, py + 2, 1, 12);
    rect(ctx, '#a07444', px, py + 1, T, 2); rect(ctx, '#a07444', px, py + 13, T, 2);
  },
  stairs(ctx, px, py) {
    rect(ctx, '#0d0a16', px, py, T, T);
    for (let i = 0; i < 4; i++) rect(ctx, i % 2 ? '#6a5a84' : '#8a7aa8', px + 1, py + 2 + i * 3, T - 2, 3);
  },
  floor(ctx, px, py, random, { colors }) {
    const [base, light, dark] = colors.floor;
    rect(ctx, base, px, py, T, T);
    for (let i = 0; i < 4; i++) rect(ctx, random() < 0.5 ? light : dark, px + Math.floor(random() * 15), py + Math.floor(random() * 15), 1 + Math.floor(random() * 2), 1);
  },
  path(ctx, px, py, random, around) {
    paint.floor(ctx, px, py, random, around);
    const [stone, edge] = around.colors.path, crack = around.colors.floor[2];
    rect(ctx, stone, px, py, T, T);
    for (let i = 0; i < 3; i++) rect(ctx, edge, px + Math.floor(random() * 14), py + Math.floor(random() * 14), 2, 1);
    const cx = 3 + Math.floor(random() * 10), cy = 3 + Math.floor(random() * 10);
    rect(ctx, crack, px + cx, py, 1, cy); rect(ctx, crack, px, py + cy, T, 1); rect(ctx, crack, px + Math.floor(random() * 15), py + cy, 1, T - cy);
  },
};
const PAINTERS = { [ROCK]: paint.rock, [WATER]: paint.water, [BRIDGE]: paint.bridge, [STAIRS]: paint.stairs, [PATH]: paint.path, [FLOOR]: paint.floor };

/** The whole map's ground, on a canvas. Tiles with something standing on them get plain floor. */
export function paintGround(map) {
  const canvas = newCanvas(MW * T, MH * T), ctx = canvas.getContext('2d');
  const random = seeded(5);
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const around = { below: map.get(x, y + 1), left: map.get(x - 1, y), right: map.get(x + 1, y), colors: COLORS[areaAt(x, y)] };
      (PAINTERS[map.get(x, y)] ?? paint.floor)(ctx, x * T, y * T, random, around);
    }
  }
  return canvas;
}

/** Glints drifting down the streams, on the part of the map the camera shows. */
export function drawShimmer(ctx, map, cam, width, height, t) {
  if (calm) return;
  for (let y = Math.floor(cam.y / T); y <= Math.floor((cam.y + height) / T); y++) {
    for (let x = Math.floor(cam.x / T); x <= Math.floor((cam.x + width) / T); x++) {
      const tile = map.get(x, y);
      if (tile !== WATER && tile !== BRIDGE) continue;
      for (const k of [0, 1]) {
        const down = (t * 14 + k * 8 + x * 5) % T;
        if (tile === BRIDGE && Math.floor(down) > 1 && Math.floor(down) < 15) continue; // under the planks
        rect(ctx, k ? '#4f86d9' : '#3a6ab8', x * T + 3 + k * 6 - cam.x, Math.floor(y * T + down) - cam.y, 3, 1);
      }
    }
  }
}
