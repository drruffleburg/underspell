// The cave's layout: which tile is what, where each tower stands, and the
// scenery around them. It is worked out the same way every time. No drawing
// here, so it is unit tested.
import { seeded } from '../engine/random.js';

/** The map is MW by MH tiles, each TILE pixels wide. */
export const TILE = 16, MW = 40, MH = 25;

export const FLOOR = 0, ROCK = 1, WATER = 2, BRIDGE = 3, PATH = 4, STAIRS = 5;
const TAKEN = 10; // something stands here: solid, drawn as floor

export const areaAt = (x, y) => (x < 13 ? 'spelling' : x < 26 ? 'hub' : y < 12 ? 'typing' : 'math');

/**
 * Where each tower stands: at is its top left tile (it fills 2x2, with its door
 * below), and path is where the walk from its door joins the main paths.
 */
export const SPOTS = {
  k1: { at: [10, 13], path: [8, 15] },
  g2: { at: [4, 14], path: [8, 16] },
  g3: { at: [4, 7], path: [8, 9] },
  g4: { at: [9, 5], path: [8, 7] },
  keys: { at: [30, 4], path: [31, 7] },
  tenkey: { at: [35, 3], path: [36, 7] },
  'math-ten': { at: [30, 14], path: [31, 17] },
  'math-twenty': { at: [35, 14], path: [36, 17] },
  'math-times': { at: [30, 19], path: [31, 21] },
  'math-parts': { at: [35, 19], path: [36, 21] },
};
/** Spare spots for towers added later, by area. */
const SPARE = {
  spelling: [{ at: [2, 19] }, { at: [1, 3] }],
  typing: [{ at: [33, 8] }, { at: [37, 8] }],
  math: [{ at: [37, 16] }, { at: [27, 21] }],
};

/** What grows or stands in each area, and how much of it. */
const SCENERY = {
  spelling: { count: 18, kinds: ['shelf', 'shelf', 'books', 'rune', 'rune'] },
  typing: { count: 12, kinds: ['keycap', 'keycap', 'crystal', 'crystal'] },
  math: { count: 16, kinds: ['shroom', 'shroom', 'shroom', 'dice'] },
  hub: { count: 5, kinds: ['crystal', 'crystal'] },
};
const FLAT = ['books', 'rune']; // these can be walked over

const NEXT_TO = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** The way in, just under the stairs from the surface. */
export const ENTRANCE = { x: 20 * TILE, y: 5 * TILE + 4 };

export const tileOf = ({ x, y }) => [Math.floor(x / TILE), Math.floor(y / TILE)];
export const tileKey = ([x, y]) => y * MW + x;

/** Every tile that can be walked to from `start`, by tileKey, with the tile before it on the shortest way there. */
export function walkFrom(start, solid) {
  const before = new Map([[tileKey(start), null]]);
  const queue = [start];
  while (queue.length) {
    const tile = queue.shift();
    for (const [dx, dy] of NEXT_TO) {
      const next = [tile[0] + dx, tile[1] + dy];
      if (before.has(tileKey(next)) || solid(...next)) continue;
      before.set(tileKey(next), tile);
      queue.push(next);
    }
  }
  return before;
}

/**
 * Returns { get(x, y), solid(x, y), objects }. An object is something that
 * stands in the cave: { kind, x, base } with base its bottom edge, and for the
 * places he can go into, a `door` to stand at.
 */
export function buildMap(towers) {
  const random = seeded(11);
  const tiles = Array.from({ length: MH }, () => Array(MW).fill(FLOOR));
  const inside = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
  const get = (x, y) => (inside(x, y) ? tiles[y][x] : ROCK);
  const set = (x, y, tile) => { if (inside(x, y)) tiles[y][x] = tile; };
  const solid = (x, y) => [ROCK, WATER, TAKEN].includes(get(x, y));
  const objects = [];

  // ----- the ground
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const fromEdge = Math.min(x, y, MW - 1 - x, MH - 1 - y);
      if (fromEdge < 1 || (fromEdge < 2 && random() < 0.55) || (fromEdge < 3 && random() < 0.12)) set(x, y, ROCK);
    }
  }
  // Lantern Square sits in a pocket between two cliffs.
  for (let x = 15; x <= 25; x++) {
    for (let y = 0; y <= 4; y++) set(x, y, ROCK);
    for (let y = 21; y < MH; y++) set(x, y, ROCK);
    if ((x < 18 || x > 22) && random() < 0.5) set(x, 5, ROCK);
    if (random() < 0.5) set(x, 20, ROCK);
  }
  // A ridge parts the Clackety Caverns from the Counting Garden.
  for (let x = 28; x < MW; x++) {
    set(x, 12, ROCK);
    if (random() < 0.4) set(x, 11, ROCK);
    if (random() < 0.4) set(x, 13, ROCK);
  }
  // Two glowing streams, each with bridges.
  const stream = (x0, bridges) => {
    for (let y = 0; y < MH; y++) {
      const x = x0 + Math.round(Math.sin(y * 0.55 + x0) * 0.9);
      for (const dx of [0, 1]) set(x + dx, y, bridges.includes(y) ? BRIDGE : WATER);
    }
  };
  stream(13, [12]);
  stream(26, [7, 17]);
  set(19, 4, STAIRS); set(20, 4, STAIRS); // up to the surface

  // ----- the paths
  /** Along to x1, then up or down to y1. */
  const path = (x0, y0, x1, y1) => {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (get(x, y0) !== BRIDGE) set(x, y0, PATH);
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) if (get(x1, y) !== BRIDGE) set(x1, y, PATH);
  };
  path(19, 5, 19, 12); path(20, 5, 20, 12); // down from the stairs
  for (let y = 9; y <= 15; y++) for (let x = 17; x <= 22; x++) if ((x - 19.5) ** 2 + (y - 12) ** 2 < 8) set(x, y, PATH); // the square
  path(19, 12, 8, 12); path(8, 7, 8, 16); // west over the bridge, to the spelling towers
  path(19, 12, 23, 7); path(23, 7, 36, 7); // to the typing towers
  path(23, 12, 23, 17); path(23, 17, 37, 17); // to the math towers
  path(33, 17, 33, 21); path(31, 21, 36, 21);

  // ----- the towers
  const spare = structuredClone(SPARE);
  for (const tower of towers) {
    const spot = SPOTS[tower.id] ?? spare[tower.kind].shift();
    if (!spot) continue;
    const [x, y] = spot.at;
    for (const dx of [0, 1]) for (const dy of [0, 1]) set(x + dx, y + dy, TAKEN);
    path(x, y + 2, x + 1, y + 2); // the doorstep
    if (spot.path) path(x + 1, y + 2, ...spot.path);
    objects.push({ kind: 'tower', tower, x: x * TILE, base: (y + 2) * TILE, door: { x: (x + 1) * TILE, y: (y + 2) * TILE + 7 }, seed: x * 7 + y });
  }

  // ----- Lantern Square: lamps, the weekly board and a fountain of light
  const addTo = (x, y, object) => { set(x, y, TAKEN); objects.push(object); };
  for (const [x, y] of [[17, 9], [22, 9], [17, 15], [22, 15], [18, 6], [21, 6]]) addTo(x, y, { kind: 'lamp', x: x * TILE + 8, base: y * TILE + 14 });
  addTo(24, 10, { kind: 'board', x: 24 * TILE, base: 11 * TILE, door: { x: 24 * TILE + 8, y: 11 * TILE + 7 } });
  path(24, 11, 23, 12);
  set(19, 17, TAKEN);
  addTo(20, 17, { kind: 'fountain', x: 20 * TILE, base: 18 * TILE });

  // ----- scenery, kept off the paths and never cutting a place off
  const doorTiles = objects.filter((o) => o.door).map(({ door }) => tileOf({ x: door.x - TILE / 2, y: door.y }));
  const allReachable = () => {
    const walked = walkFrom(tileOf({ x: ENTRANCE.x - TILE, y: ENTRANCE.y }), solid);
    return doorTiles.every((tile) => walked.has(tileKey(tile)));
  };
  const nearTower = (x, y) => objects.some((o) => o.kind === 'tower' && Math.abs(o.x / TILE + 1 - x) < 3 && y > o.base / TILE - 4 && y < o.base / TILE + 2);
  for (const [area, { count, kinds }] of Object.entries(SCENERY)) {
    let made = 0;
    for (let tries = 0; tries < 600 && made < count; tries++) {
      const x = 1 + Math.floor(random() * (MW - 2)), y = 1 + Math.floor(random() * (MH - 2));
      if (areaAt(x, y) !== area || get(x, y) !== FLOOR || nearTower(x, y)) continue;
      if (area === 'hub' && NEXT_TO.some(([dx, dy]) => get(x + dx, y + dy) === PATH)) continue;
      const kind = kinds[Math.floor(random() * kinds.length)];
      if (!FLAT.includes(kind)) {
        set(x, y, TAKEN);
        if (!allReachable()) { set(x, y, FLOOR); continue; }
      }
      objects.push({ kind, x: x * TILE + 8, base: y * TILE + 14, seed: Math.floor(random() * 1000), area });
      made++;
    }
  }
  return { get, solid, objects };
}
