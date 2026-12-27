// The Underworld: a small cave to walk around, with every tower standing in it.
// It is a menu you can walk through. Spelling towers stand in the Whispering
// Stacks (west), typing towers in the Clackety Caverns (north-east) and math
// towers in the Counting Garden (south-east). Inside, every floor of a tower
// is a room: its boss guards the stairs up, the stairs down lead back, and an
// elevator rides to any floor already open.
//
// Everything here is drawn in code, in pixels, on a 320x240 canvas scaled up
// like the battle scene. No letters are drawn on the canvas (only digits), so
// stray letters never distract a speller. Words go in the HTML boxes on top.
import { calm } from './dom.js';
import { paintLayer } from './scene.js';

const W = 320, H = 240, T = 16, MW = 40, MH = 25;
const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const stars = (n) => `<span class="st">${'★'.repeat(n)}</span><span class="st off">${'☆'.repeat(3 - n)}</span>`;

/** The same "random" every time, so the cave never rearranges itself. */
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------- tiny pictures
/** A picture from rows of characters, one colour per character ('.' is see-through). */
function sprite(rows, pal) {
  const c = Object.assign(document.createElement('canvas'), { width: rows[0].length, height: rows.length });
  const x = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, i) => { if (pal[ch]) rect(x, pal[ch], i, y, 1, 1); }));
  return c;
}

// The explorer: a small hooded kid with a yellow scarf and a lantern.
const KID = { o: '#1a1020', h: '#2f5fc4', H: '#1f3f8a', s: '#f2c79a', e: '#1a1020', y: '#ffe14a', c: '#3f6fd8', C: '#2a4a9c', b: '#5a3424', w: '#fff' };
const kidTop = {
  down: ['...oooo...', '..ohhhho..', '.ohhhhhho.', '.ohssssho.', '.osesseso.', '..osssso..'],
  up: ['...oooo...', '..ohhhho..', '.ohhhhhho.', '.ohhhhhho.', '.ohHHHHho.', '..ohhhho..'],
  side: ['...oooo...', '..ohhhho..', '.ohhhhhho.', '.ohhsssso.', '.ohhsseso.', '..osssso..'],
};
const kidBody = ['.oyyyyyyo.', 'occcycccco', 'osccccccso', '.occcccco.', '.oCCCCCCo.'];
const kidLegs = [
  ['.obo..obo.', '.obo..obo.', '.oo....oo.'],
  ['.obo..obo.', '.oo...obo.', '.......oo.'],
  ['.obo..obo.', '.obo...oo.', '.oo.......'],
];
const kidFrames = Object.fromEntries(Object.entries(kidTop).map(([dir, top]) => [dir, kidLegs.map((legs) => sprite([...top, ...kidBody, ...legs], KID))]));

/** Draws the kid with feet at (x, y). dir: down, up, left, right. */
function drawKid(ctx, x, y, dir, step, scale = 1, lantern = true) {
  const img = kidFrames[dir === 'left' || dir === 'right' ? 'side' : dir][step];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir === 'left' ? -scale : scale, scale);
  rect(ctx, 'rgba(0,0,0,.35)', -5, -1, 10, 2);
  if (lantern && dir === 'up') lanternAt(ctx, 5, -6);
  ctx.drawImage(img, -5, -14);
  if (lantern && dir !== 'up') lanternAt(ctx, dir === 'down' ? 5 : 4, -6);
  ctx.restore();
}
function lanternAt(ctx, x, y) {
  rect(ctx, '#1a1020', x, y - 1, 3, 5);
  rect(ctx, '#ffe9a0', x + 1, y, 1, 3);
}

// Digits for elevator signs and floor plaques, 3x5 each.
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
function drawNumber(ctx, n, x, y, color, size = 1) {
  const text = String(n);
  text.split('').forEach((d, k) => DIGITS[d].split('').forEach((bit, i) => bit === '1' && rect(ctx, color, x + (k * 4 + (i % 3)) * size, y + Math.floor(i / 3) * size, size, size)));
  return text.length * 4 * size - size;
}
/** A little house: the lobby's sign on the elevator. */
function drawHouse(ctx, x, y, color) {
  rect(ctx, color, x + 1, y, 1, 1); rect(ctx, color, x, y + 1, 3, 1); rect(ctx, color, x, y + 2, 3, 3); rect(ctx, '#000', x + 1, y + 3, 1, 2);
}
const digitsWidth = (n) => String(n).length * 4 - 1;

/** A five-pointed sparkle star. */
function drawStar(ctx, x, y, color) {
  rect(ctx, color, x - 1, y - 3, 3, 7); rect(ctx, color, x - 3, y - 1, 7, 3); rect(ctx, '#fff', x, y - 1, 1, 2);
}

// ------------------------------------------------------------- towers outside
// Every tower is 32 wide (two tiles). (x, base) is its bottom-left corner.
const ROOF = { k1: '#59c26b', g2: '#4f8ef0', g3: '#a466e8', g4: '#e8545e' };
const SPELL_HEIGHT = { k1: 58, g2: 70, g3: 82, g4: 94 };
const BOOKS = ['#e8545e', '#ffd84a', '#4f8ef0', '#59c26b', '#f08a3c', '#c58cff'];

function towerShadow(ctx, x, base) { rect(ctx, 'rgba(0,0,0,.4)', x - 2, base - 4, 36, 6); }
function towerDoor(ctx, x, base, near, t, w = 10, h = 13) {
  const dx = x + 16 - w / 2;
  rect(ctx, '#3a2414', dx - 1, base - h - 1, w + 2, h + 1);
  rect(ctx, near ? `rgba(255,214,107,${0.55 + 0.3 * Math.sin(t * 6)})` : '#120a06', dx, base - h, w, h);
  rect(ctx, '#3a2414', dx, base - h, 1, 1); rect(ctx, '#3a2414', dx + w - 1, base - h, 1, 1);
}
function topFlag(ctx, x, top, color, t, done) {
  rect(ctx, '#d0d0dc', x, top - 10, 1, 10);
  const wave = calm ? 0 : Math.round(Math.sin(t * 4));
  rect(ctx, color, x + 1, top - 10, 6, 2); rect(ctx, color, x + 1, top - 8 + wave, 5, 2);
  if (done) drawStar(ctx, x, top - 14, '#ffe14a');
}

function spellTower(ctx, x, base, o) {
  const h = SPELL_HEIGHT[o.id] ?? 72, top = base - h, x0 = x + 3, w = 26;
  towerShadow(ctx, x, base);
  rect(ctx, '#5b5270', x0, top, w, h);
  for (let y = top + 3, row = 0; y < base; y += 6, row++) {
    rect(ctx, '#463e59', x0, y, w, 1);
    for (let bx = x0 + (row % 2 ? 2 : 6); bx < x0 + w; bx += 8) rect(ctx, '#463e59', bx, y + 1, 1, 5);
  }
  rect(ctx, '#7d7396', x0, top, 2, h); rect(ctx, '#38314a', x0 + w - 3, top, 3, h);
  // A band of book spines.
  const by = top + Math.round(h * 0.42);
  rect(ctx, '#2a2238', x0, by, w, 8);
  for (let i = 0; i < 8; i++) rect(ctx, BOOKS[(i + o.seed) % BOOKS.length], x0 + 1 + i * 3, by + 1 + (i % 3 === 1 ? 1 : 0), 2, i % 3 === 1 ? 6 : 7);
  // Windows light up as floors are cleared, from the bottom.
  const windows = [];
  for (let y = base - 26; y > top + 8; y -= 13) if (Math.abs(y - by) > 8) windows.push(y);
  windows.forEach((y, k) => {
    const lit = k < Math.round(o.lit * windows.length) || (o.lit > 0 && k === 0);
    rect(ctx, '#2a2238', x + 14, y - 1, 4, 7);
    rect(ctx, lit ? '#ffd36b' : '#120e1c', x + 15, y, 2, 5);
    if (lit) o.lights.push([x + 16, y + 2, 12, '#ffcf6b']);
  });
  // Battlements and a pointed roof.
  rect(ctx, '#6c6284', x0 - 2, top - 3, w + 4, 4);
  for (let i = 0; i < 5; i++) rect(ctx, '#6c6284', x0 - 2 + i * 7, top - 6, 4, 3);
  const roof = ROOF[o.id] ?? '#c58cff';
  for (let r = 0; r < 20; r++) {
    const half = Math.max(1, Math.round(15 - (r * 15) / 20));
    rect(ctx, roof, x + 16 - half, top - 7 - r, half * 2, 1);
    rect(ctx, 'rgba(0,0,0,.25)', x + 16, top - 7 - r, half, 1);
  }
  topFlag(ctx, x + 16, top - 27, roof, o.t, o.done);
  towerDoor(ctx, x, base, o.near, o.t);
  return top - 40;
}

function keyTower(ctx, x, base, o) {
  const dark = o.id === 'tenkey';
  const keys = dark ? 6 : 7;
  const r = rng(o.seed + 3);
  towerShadow(ctx, x, base);
  let top = base;
  for (let i = 0; i < keys; i++) {
    const kw = 28 - (i % 2) * 2 - (i > 4 ? 2 : 0), kx = x + 16 - kw / 2 + Math.round((r() - 0.5) * 3), y = base - (i + 1) * 11;
    const [side, face, edge] = dark ? ['#25253a', '#3b3b58', '#55557c'] : ['#9a9ab8', '#dcdcec', '#ffffff'];
    rect(ctx, '#111019', kx - 1, y - 1, kw + 2, 12);
    rect(ctx, side, kx, y, kw, 11);
    rect(ctx, face, kx + 2, y + 1, kw - 4, 7);
    rect(ctx, edge, kx + 2, y + 1, kw - 4, 1);
    const lit = i < Math.round(o.lit * keys) || (o.lit > 0 && i === 0);
    rect(ctx, lit ? (dark ? '#ffe14a' : '#5be37a') : '#2a2a38', kx + kw - 6, y + 3, 2, 2);
    if (lit) o.lights.push([kx + kw - 5, y + 4, 8, dark ? '#ffe14a' : '#5be37a']);
    if (i === 3 && !dark) { rect(ctx, '#7a7a96', kx + kw / 2 - 3, y + 6, 6, 1); }
    top = y;
  }
  if (dark) {
    // A tiny keypad on top.
    for (let k = 0; k < 9; k++) rect(ctx, k === 4 ? '#ffe14a' : '#8a8ab0', x + 10 + (k % 3) * 4, top - 13 + Math.floor(k / 3) * 4, 3, 3);
    top -= 13;
  }
  topFlag(ctx, x + 16, top, dark ? '#ffe14a' : '#5be37a', o.t, o.done);
  towerDoor(ctx, x, base, o.near, o.t, 10, 11);
  return top - 14;
}

/** One counting cube, with a light top-left and dark bottom-right edge. */
function cube(ctx, x, y, s, color, lit) {
  rect(ctx, '#0e0c16', x, y, s, s);
  rect(ctx, lit ? color[0] : color[3], x, y, s - 1, s - 1);
  rect(ctx, lit ? color[1] : color[2], x + 1, y + 1, s - 2, s - 2);
  rect(ctx, lit ? '#fff' : color[3], x, y, s - 1, 1);
}
// Each: light edge, face, face when not lit yet, edge when not lit yet.
const CUBES = { 'math-ten': ['#fff2a8', '#ffd84a', '#7a6624', '#9a8434'], 'math-twenty': ['#b8ffc4', '#5ccf6a', '#2a6a38', '#3a8a4a'], 'math-times': ['#c4ddff', '#6aa8ff', '#2f4f82', '#4068a8'], 'math-parts': ['#ecd4ff', '#c58cff', '#5a3a80', '#7a52a8'] };
const TWENTY_TOP = ['#ffd0e0', '#ff7aa8', '#7a3050', '#a04068'];

function mathTower(ctx, x, base, o) {
  const color = CUBES[o.id] ?? CUBES['math-ten'];
  towerShadow(ctx, x, base);
  // A stone plinth with the door.
  rect(ctx, '#4a5a50', x + 1, base - 14, 30, 14);
  rect(ctx, '#62766a', x + 1, base - 14, 30, 2);
  let top = base - 14;
  const stack = (cols, rows, s, colorOf = () => color) => {
    const w = cols * s, left = x + 16 - w / 2, total = cols * rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const n = row * cols + col;
        cube(ctx, left + col * s, base - 14 - (row + 1) * s, s, colorOf(row), n < Math.round(o.lit * total) || (o.lit > 0 && n === 0));
      }
    }
    top = base - 14 - rows * s;
  };
  if (o.id === 'math-ten') stack(2, 5, 9); // a ten-frame, stood on end
  else if (o.id === 'math-twenty') stack(2, 10, 7, (row) => (row < 5 ? color : TWENTY_TOP)); // two tens, two colours
  else if (o.id === 'math-times') stack(4, 7, 7); // an array
  else {
    // Parts: a round tower with a pie for a roof, one slice missing.
    rect(ctx, '#3d2658', x + 5, base - 58, 22, 44);
    rect(ctx, color[1], x + 7, base - 58, 16, 44);
    rect(ctx, color[0], x + 8, base - 58, 2, 44);
    [0, 1, 2].forEach((k) => {
      const lit = k < Math.round(o.lit * 3) || (o.lit > 0 && k === 0);
      rect(ctx, lit ? '#ffd36b' : '#1a1226', x + 14, base - 26 - k * 11, 4, 6);
      if (lit) o.lights.push([x + 16, base - 23 - k * 11, 10, '#ffcf6b']);
    });
    const cx = x + 16, cy = base - 58;
    for (let dy = -14; dy <= 0; dy++) {
      const half = Math.round(Math.sqrt(196 - dy * dy));
      for (let dx = -half; dx < half; dx++) {
        const angle = Math.atan2(dy, dx + 0.5);
        const slice = Math.floor(((angle + Math.PI) / Math.PI) * 4);
        if (slice === 1) continue; // the missing slice
        rect(ctx, slice % 2 ? '#ffd84a' : '#f0a040', cx + dx, cy + dy, 1, 1);
      }
    }
    rect(ctx, '#6a3a20', cx - 14, cy, 28, 2);
    top = cy - 14;
  }
  topFlag(ctx, x + 16, top, color[1], o.t, o.done);
  towerDoor(ctx, x, base, o.near, o.t, 10, 11);
  return top - 14;
}

// ------------------------------------------------------------- the cave map
const ROCK = 1, FLOOR = 0, WATER = 2, BRIDGE = 3, PATH = 4, STAIRS = 5;
const AREAS = {
  hub: { name: 'LANTERN SQUARE', note: 'The middle of the Underworld', floor: ['#2a2234', '#322940', '#1c1624'], path: ['#3c3249', '#4a3f5a'] },
  spelling: { name: 'THE WHISPERING STACKS', note: 'Spelling towers', floor: ['#271b36', '#30223f', '#1a1228'], path: ['#3a2d4e', '#4a3b62'] },
  typing: { name: 'THE CLACKETY CAVERNS', note: 'Typing towers', floor: ['#16243a', '#1c2d47', '#0e1728'], path: ['#283a56', '#334866'] },
  math: { name: 'THE COUNTING GARDEN', note: 'Math towers', floor: ['#152a20', '#1b3428', '#0d1c14'], path: ['#2a4636', '#355642'] },
};
const areaAt = (x, y) => (x < 13 ? 'spelling' : x < 26 ? 'hub' : y < 12 ? 'typing' : 'math');

// Where each tower stands (its left tile and top tile; it fills 2x2 tiles, door below).
const SPOTS = {
  k1: [10, 13], g2: [4, 14], g3: [4, 7], g4: [9, 5],
  keys: [30, 4], tenkey: [35, 3],
  'math-ten': [30, 14], 'math-twenty': [35, 14], 'math-times': [30, 19], 'math-parts': [35, 19],
};
// Spare spots for towers added later, by area.
const SPARE = { spelling: [[2, 19], [1, 3]], typing: [[33, 8], [37, 8]], math: [[37, 16], [27, 21]] };
const kindOf = (tower) => (tower.kind === 'typing' ? 'typing' : tower.kind === 'math' ? 'math' : 'spelling');

function buildMap(towerList) {
  const r = rng(11);
  const g = Array.from({ length: MH }, () => Array(MW).fill(FLOOR));
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) g[y][x] = v; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < MW && y < MH ? g[y][x] : ROCK);
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const d = Math.min(x, y, MW - 1 - x, MH - 1 - y);
      if (d < 1 || (d < 2 && r() < 0.55) || (d < 3 && r() < 0.12)) g[y][x] = ROCK;
    }
  }
  // Lantern Square sits in a pocket between two cliffs.
  for (let x = 15; x <= 25; x++) {
    for (let y = 0; y <= 4; y++) set(x, y, ROCK);
    for (let y = 21; y < MH; y++) set(x, y, ROCK);
    if ((x < 18 || x > 22) && r() < 0.5) set(x, 5, ROCK);
    if (r() < 0.5) set(x, 20, ROCK);
  }
  // A ridge parts the Clackety Caverns from the Counting Garden.
  for (let x = 28; x < MW; x++) { set(x, 12, ROCK); if (r() < 0.4) set(x, 11, ROCK); if (r() < 0.4) set(x, 13, ROCK); }
  // Two glowing streams, each with bridges.
  const stream = (x0, bridges) => {
    for (let y = 0; y < MH; y++) {
      const x = x0 + Math.round(Math.sin(y * 0.55 + x0) * 0.9);
      for (const dx of [0, 1]) set(x + dx, y, bridges.includes(y) ? BRIDGE : WATER);
    }
  };
  stream(13, [12]);
  stream(26, [7, 17]);
  // The stairs up to the surface.
  set(19, 4, STAIRS); set(20, 4, STAIRS);
  // Paths.
  const path = (x0, y0, x1, y1) => {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (get(x, y0) !== BRIDGE) set(x, y0, PATH);
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) if (get(x1, y) !== BRIDGE) set(x1, y, PATH);
  };
  for (let y = 5; y <= 12; y++) { set(19, y, PATH); set(20, y, PATH); }
  for (let y = 9; y <= 15; y++) for (let x = 17; x <= 22; x++) if ((x - 19.5) ** 2 + (y - 12) ** 2 < 8) set(x, y, PATH);
  path(19, 12, 8, 12); // west, over the bridge
  for (let y = 7; y <= 16; y++) set(8, y, PATH);
  path(19, 12, 23, 7); path(23, 7, 36, 7); // to the typing towers
  path(23, 12, 23, 17); path(23, 17, 37, 17); // to the math towers
  for (let y = 17; y <= 21; y++) set(33, y, PATH);
  path(31, 21, 36, 21);

  // Towers.
  const placed = [];
  const spare = structuredClone(SPARE);
  for (const tower of towerList) {
    const kind = kindOf(tower);
    const spot = SPOTS[tower.id] ?? spare[kind].shift();
    if (!spot) continue;
    const [tx, ty] = spot;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(tx + dx, ty + dy, ROCK + 10); // solid, drawn as floor
    set(tx, ty + 2, PATH); set(tx + 1, ty + 2, PATH);
    placed.push({ kind: 'tower', tower, area: kind, x: tx * T, base: (ty + 2) * T, door: { x: (tx + 1) * T, y: (ty + 2) * T + 7 }, seed: tx * 7 + ty });
  }
  // Spurs from the paths to each door.
  const spur = (dx, dy, toX, toY) => path(dx, dy, toX, toY);
  spur(5, 9, 8, 9); spur(5, 16, 8, 16); spur(10, 7, 8, 7); spur(11, 15, 8, 15);
  spur(31, 6, 31, 7); spur(36, 5, 36, 7); spur(31, 16, 31, 17); spur(36, 16, 36, 17);
  for (const p of placed) { set(p.door.x / T - 1, p.door.y / T | 0, PATH); set(p.door.x / T, p.door.y / T | 0, PATH); }

  const objects = [...placed];
  const solid = (x, y) => { const v = get(x, y); return v === ROCK || v === WATER || v >= 10; };
  // Lanterns around the square, the weekly board and a fountain of light.
  const lamp = (x, y) => { set(x, y, ROCK + 20); objects.push({ kind: 'lamp', x: x * T + 8, base: y * T + 14 }); };
  lamp(17, 9); lamp(22, 9); lamp(17, 15); lamp(22, 15); lamp(18, 6); lamp(21, 6);
  set(24, 10, ROCK + 20);
  objects.push({ kind: 'board', x: 24 * T, base: 11 * T, door: { x: 24 * T + 8, y: 11 * T + 7 } });
  set(24, 11, PATH); set(23, 11, PATH); set(23, 12, PATH);
  set(19, 17, ROCK + 20); set(20, 17, ROCK + 20);
  objects.push({ kind: 'fountain', x: 20 * T, base: 18 * T });

  // Scenery, kept off the paths and never cutting a place off.
  const targets = () => [...placed.map((p) => p.door), objects.find((o) => o.kind === 'board').door];
  const reachable = () => {
    const seen = new Set(['19,5']);
    const queue = [[19, 5]];
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (seen.has(k) || solid(x + dx, y + dy)) continue;
        seen.add(k);
        queue.push([x + dx, y + dy]);
      }
    }
    return targets().every((d) => seen.has(`${Math.floor(d.x / T - 0.5)},${Math.floor(d.y / T)}`));
  };
  const SCENERY = { spelling: ['shelf', 'shelf', 'books', 'rune', 'rune'], typing: ['keycap', 'keycap', 'crystal', 'crystal'], math: ['shroom', 'shroom', 'shroom', 'dice'], hub: ['crystal', 'crystal'] };
  const want = { spelling: 18, typing: 12, math: 16, hub: 5 };
  for (const [area, count] of Object.entries(want)) {
    let made = 0;
    for (let tries = 0; tries < 600 && made < count; tries++) {
      const x = 1 + Math.floor(r() * (MW - 2)), y = 1 + Math.floor(r() * (MH - 2));
      if (areaAt(x, y) !== area || get(x, y) !== FLOOR) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === PATH && area === 'hub')) continue;
      if (objects.some((o) => o.kind === 'tower' && Math.abs(o.x / T + 1 - x) < 3 && y > o.base / T - 4 && y < o.base / T + 2)) continue;
      const kind = SCENERY[area][Math.floor(r() * SCENERY[area].length)];
      const blocks = kind !== 'books' && kind !== 'rune';
      if (blocks) {
        set(x, y, ROCK + 20);
        if (!reachable()) { set(x, y, FLOOR); continue; }
      }
      objects.push({ kind, x: x * T + 8, base: y * T + 14, seed: Math.floor(r() * 1000), area });
      made++;
    }
  }
  return { g, get, solid, objects };
}

/** Paints the ground once: rock, floors, paths, streams, bridges and the stairs. */
function paintGround(map) {
  const c = Object.assign(document.createElement('canvas'), { width: MW * T, height: MH * T });
  const ctx = c.getContext('2d');
  const r = rng(5);
  const kind = (x, y) => { const v = map.get(x, y); return v >= 10 ? FLOOR : v; };
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const v = kind(x, y), area = AREAS[areaAt(x, y)], px = x * T, py = y * T;
      if (v === ROCK) {
        rect(ctx, '#0d0a16', px, py, T, T);
        for (let i = 0; i < 3; i++) rect(ctx, '#17122a', px + Math.floor(r() * 14), py + Math.floor(r() * 10), 2, 1);
        if (kind(x, y + 1) !== ROCK) {
          // The cliff face that shows where rock meets floor.
          rect(ctx, '#2a2240', px, py + 8, T, 8);
          rect(ctx, '#3b3158', px, py + 8, T, 1);
          for (let i = 0; i < 3; i++) rect(ctx, '#1e1830', px + 2 + Math.floor(r() * 12), py + 10, 1, 5);
        }
        continue;
      }
      if (v === WATER) {
        rect(ctx, '#173063', px, py, T, T);
        if (kind(x - 1, y) !== WATER) rect(ctx, '#2c4d8a', px, py, 2, T);
        if (kind(x + 1, y) !== WATER) rect(ctx, '#2c4d8a', px + T - 2, py, 2, T);
        continue;
      }
      if (v === BRIDGE) {
        rect(ctx, '#173063', px, py, T, T);
        rect(ctx, '#7a5634', px, py + 2, T, 12);
        for (let i = 0; i < 4; i++) rect(ctx, '#5a3c22', px + i * 4 + 3, py + 2, 1, 12);
        rect(ctx, '#a07444', px, py + 1, T, 2); rect(ctx, '#a07444', px, py + 13, T, 2);
        continue;
      }
      if (v === STAIRS) {
        rect(ctx, '#0d0a16', px, py, T, T);
        for (let i = 0; i < 4; i++) rect(ctx, i % 2 ? '#6a5a84' : '#8a7aa8', px + 1, py + 2 + i * 3, T - 2, 3);
        continue;
      }
      const [base, light, dark] = area.floor;
      rect(ctx, base, px, py, T, T);
      for (let i = 0; i < 4; i++) rect(ctx, r() < 0.5 ? light : dark, px + Math.floor(r() * 15), py + Math.floor(r() * 15), 1 + Math.floor(r() * 2), 1);
      if (v === PATH) {
        // Worn flagstones: a little lighter than the floor, with dark cracks between.
        const [stone, edge] = area.path;
        rect(ctx, stone, px, py, T, T);
        for (let i = 0; i < 3; i++) rect(ctx, edge, px + Math.floor(r() * 14), py + Math.floor(r() * 14), 2, 1);
        const cx = 3 + Math.floor(r() * 10), cy = 3 + Math.floor(r() * 10);
        rect(ctx, dark, px + cx, py, 1, cy); rect(ctx, dark, px, py + cy, T, 1); rect(ctx, dark, px + Math.floor(r() * 15), py + cy, 1, T - cy);
      }
    }
  }
  return c;
}

// ------------------------------------------------------------- scenery
function drawThing(ctx, o, t, lights) {
  const { x, base: y } = o;
  const flick = calm ? 1 : 0.9 + 0.1 * Math.sin(t * 9 + x);
  switch (o.kind) {
    case 'lamp':
      rect(ctx, 'rgba(0,0,0,.35)', x - 4, y - 1, 8, 2);
      rect(ctx, '#2a2432', x - 1, y - 18, 2, 18);
      rect(ctx, '#2a2432', x - 3, y - 2, 6, 2);
      rect(ctx, '#1a1020', x - 3, y - 25, 6, 7);
      rect(ctx, '#ffd36b', x - 2, y - 24, 4, 5);
      rect(ctx, '#fff3c0', x - 1, y - 23, 2, 2);
      lights.push([x, y - 21, 46 * flick, '#ffcf6b']);
      break;
    case 'board':
      rect(ctx, 'rgba(0,0,0,.35)', x + 1, y - 2, 14, 3);
      rect(ctx, '#4a2c18', x + 2, y - 8, 2, 8); rect(ctx, '#4a2c18', x + 12, y - 8, 2, 8);
      rect(ctx, '#7a4a2a', x, y - 22, 16, 15);
      rect(ctx, '#a06a3a', x + 1, y - 21, 14, 13);
      rect(ctx, '#f2ead8', x + 2, y - 20, 5, 6); rect(ctx, '#ffe14a', x + 8, y - 19, 6, 5); rect(ctx, '#f2ead8', x + 4, y - 13, 7, 4);
      rect(ctx, '#e8545e', x + 4, y - 20, 1, 1); rect(ctx, '#e8545e', x + 10, y - 19, 1, 1);
      if (o.near) rect(ctx, `rgba(255,225,74,${0.35 + 0.25 * Math.sin(t * 6)})`, x, y - 22, 16, 15);
      break;
    case 'fountain': {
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
      break;
    }
    case 'shelf':
      rect(ctx, 'rgba(0,0,0,.35)', x - 7, y - 1, 14, 2);
      rect(ctx, '#4a2c18', x - 7, y - 22, 14, 22);
      for (let s = 0; s < 3; s++) {
        rect(ctx, '#2a1810', x - 6, y - 21 + s * 7, 12, 6);
        for (let b = 0; b < 5; b++) rect(ctx, BOOKS[(o.seed + b * 3 + s) % BOOKS.length], x - 6 + b * 2 + (b > 2 ? 1 : 0), y - 20 + s * 7 + (b % 2), 2, 5 - (b % 2));
      }
      break;
    case 'books':
      for (let b = 0; b < 3; b++) rect(ctx, BOOKS[(o.seed + b) % BOOKS.length], x - 4 + (b % 2), y - 3 - b * 2, 8, 2);
      break;
    case 'rune': {
      // A floating glyph-stone. Its marks are made up, never letters.
      const bob = calm ? 0 : Math.round(Math.sin(t * 2 + o.seed) * 2);
      rect(ctx, 'rgba(0,0,0,.3)', x - 3, y - 1, 6, 2);
      rect(ctx, '#3a2c58', x - 3, y - 13 + bob, 6, 8);
      const bits = o.seed;
      for (let i = 0; i < 6; i++) if ((bits >> i) & 1) rect(ctx, '#d0a8ff', x - 2 + (i % 2) * 3, y - 12 + bob + Math.floor(i / 2) * 2, 1 + (i % 2), 1);
      lights.push([x, y - 9, 18 * flick, '#b080ff']);
      break;
    }
    case 'crystal': {
      const c = o.area === 'typing' ? ['#5fe0ff', '#2a8ab0'] : ['#ff9ad8', '#a04a88'];
      rect(ctx, 'rgba(0,0,0,.3)', x - 6, y - 1, 12, 2);
      rect(ctx, c[1], x - 5, y - 9, 3, 9); rect(ctx, c[0], x - 1, y - 15, 3, 15); rect(ctx, c[1], x + 3, y - 7, 3, 7);
      rect(ctx, '#fff', x, y - 13, 1, 3);
      lights.push([x, y - 8, 22 * flick, c[0]]);
      break;
    }
    case 'keycap': {
      const c = [['#e8e8f2', '#a4a4bc'], ['#ffd84a', '#b8962a'], ['#5be37a', '#2e8a48'], ['#ff7a8a', '#b03a4a']][o.seed % 4];
      rect(ctx, 'rgba(0,0,0,.35)', x - 7, y - 1, 14, 2);
      rect(ctx, '#111019', x - 7, y - 12, 14, 12);
      rect(ctx, c[1], x - 6, y - 11, 12, 10);
      rect(ctx, c[0], x - 5, y - 11, 10, 7);
      if (o.seed % 3 === 0) rect(ctx, c[1], x - 2, y - 6, 4, 1);
      break;
    }
    case 'shroom': {
      const c = [['#ff9ad8', '#c05aa0'], ['#9affc8', '#4ab080'], ['#ffd84a', '#c09020'], ['#8fd8ff', '#4a90c0']][o.seed % 4];
      const n = 1 + (o.seed % 3);
      for (let k = 0; k < n; k++) {
        const mx = x - 4 + k * 5, h = 6 + ((o.seed + k) % 3) * 2;
        rect(ctx, '#e8dcc8', mx, y - h, 2, h);
        rect(ctx, c[1], mx - 2, y - h - 3, 6, 3); rect(ctx, c[0], mx - 1, y - h - 4, 4, 2);
        lights.push([mx + 1, y - h - 2, 14 * flick, c[0]]);
      }
      break;
    }
    case 'dice': {
      rect(ctx, 'rgba(0,0,0,.35)', x - 6, y - 1, 12, 2);
      rect(ctx, '#d8d0c0', x - 6, y - 12, 12, 11); rect(ctx, '#f6f0e4', x - 6, y - 12, 12, 2);
      const pips = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]][o.seed % 5];
      for (const [px, py] of pips) rect(ctx, '#2a2238', x - 1 + px * 3, y - 7 + py * 3, 2, 2);
      break;
    }
    default:
  }
}

// ------------------------------------------------------------- shared view plumbing
const ARROWS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };

/**
 * Puts a canvas and its word boxes on the screen and runs a frame loop.
 * The loop stops by itself once another screen replaces this one.
 */
function view(screen, html, { onKey, onFrame, onTap }) {
  screen.innerHTML = `<div class="world" tabindex="-1"><canvas width="${W}" height="${H}"></canvas>${html}</div>`;
  const root = screen.querySelector('.world');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const held = new Set();
  const alive = () => canvas.isConnected && !screen.hidden;
  const down = (e) => {
    if (!alive()) return stop();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (onKey(e) === false) return;
    const dir = ARROWS[e.key];
    if (dir) { e.preventDefault(); held.add(dir); }
  };
  const up = (e) => { const dir = ARROWS[e.key]; if (dir) held.delete(dir); };
  const blur = () => held.clear();
  const tap = (e) => {
    if (!alive() || e.target.closest('button, .lift, .panel')) return;
    const box = canvas.getBoundingClientRect();
    onTap(((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H);
  };
  addEventListener('keydown', down, true);
  addEventListener('keyup', up, true);
  addEventListener('blur', blur);
  root.addEventListener('pointerdown', tap);
  function stop() {
    removeEventListener('keydown', down, true);
    removeEventListener('keyup', up, true);
    removeEventListener('blur', blur);
  }
  let last = performance.now();
  const frame = (now) => {
    if (!alive()) return stop();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    onFrame(ctx, dt, now / 1000, held);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  root.focus({ preventScroll: true });
  return { root, ctx, held };
}

/** Darkness with holes of light, plus a soft coloured glow from each light. */
let shade;
function lighting(ctx, lights, darkness) {
  shade ??= Object.assign(document.createElement('canvas'), { width: W, height: H });
  const s = shade.getContext('2d');
  s.globalCompositeOperation = 'source-over';
  s.globalAlpha = 1;
  s.clearRect(0, 0, W, H);
  s.fillStyle = darkness;
  s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of lights) {
    if (x < -r || y < -r || x > W + r || y > H + r) continue;
    const g = s.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.45, 'rgba(0,0,0,.75)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = g;
    s.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.drawImage(shade, 0, 0);
  // A soft wash of each light's colour.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r, color] of lights) {
    if (!color || x < -r || y < -r || x > W + r || y > H + r) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.8);
    g.addColorStop(0, `${color}30`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** Sets a box's HTML only when it changes, so it doesn't flicker. */
const setHtml = (el, html) => { if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; } };

// ------------------------------------------------------------- walking the Underworld
let map = null, ground = null, mapKey = '';
let spot = null; // where the explorer stood last: { x, y, dir }

/**
 * opts: towers [{ tower, cleared, total }], at (a tower id, 'board', or nothing
 * for the stairs from the surface), onTower(tower), onBoard(), onLeave(), sfx.
 */
export function openWorld(screen, opts) {
  const key = opts.towers.map((t) => t.tower.id).join();
  if (key !== mapKey) { map = buildMap(opts.towers.map((t) => t.tower)); ground = paintGround(map); mapKey = key; }
  const info = new Map(opts.towers.map((t) => [t.tower.id, t]));
  const objects = map.objects.map((o) => ({ ...o, info: o.tower && info.get(o.tower.id) }));
  const towersHere = objects.filter((o) => o.kind === 'tower');
  const board = objects.find((o) => o.kind === 'board');
  const exit = { kind: 'exit', door: { x: 20 * T, y: 5 * T + 4 } };
  const targets = [...towersHere, board, exit];

  const me = { x: 20 * T, y: 6 * T + 4, dir: 'down', step: 0, walk: 0, route: [], then: null };
  const from = opts.at && targets.find((o) => (opts.at === 'board' ? o === board : o.tower?.id === opts.at));
  if (from) Object.assign(me, { x: from.door.x, y: from.door.y + 6, dir: 'down' });
  else if (opts.at === 'last' && spot) Object.assign(me, spot);

  let place = '', placeTimer = 0, busy = false, near = null;
  const { root } = view(screen, `
      <div class="place"><b></b><span></span></div>
      <div class="tag" hidden></div>
      <div class="prompt box"></div>`, { onKey, onFrame, onTap });
  const placeEl = root.querySelector('.place'), tag = root.querySelector('.tag'), prompt = root.querySelector('.prompt');

  const blocked = (x, y) => map.solid(Math.floor(x / T), Math.floor(y / T));
  const free = (x, y) => !blocked(x - 4, y - 3) && !blocked(x + 4, y - 3) && !blocked(x - 4, y) && !blocked(x + 4, y);

  function act(target) {
    if (busy || !target) return;
    busy = true;
    spot = { x: me.x, y: me.y, dir: me.dir };
    opts.sfx.select();
    if (target.kind === 'tower') opts.onTower(target.tower);
    else if (target.kind === 'board') opts.onBoard();
    else opts.onLeave();
  }
  function onKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) act(near);
      return false;
    }
    if (ARROWS[e.key]) me.route = [];
    return true;
  }
  /** Finds a way over the tiles to (tx, ty), so a tap can walk there. */
  function routeTo(goalX, goalY) {
    const start = [Math.floor(me.x / T), Math.floor((me.y - 2) / T)];
    const goal = [Math.floor(goalX / T), Math.floor(goalY / T)];
    const keyOf = ([x, y]) => y * MW + x;
    const prev = new Map([[keyOf(start), null]]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      if (cur[0] === goal[0] && cur[1] === goal[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next = [cur[0] + dx, cur[1] + dy];
        if (prev.has(keyOf(next)) || map.solid(next[0], next[1])) continue;
        prev.set(keyOf(next), cur);
        queue.push(next);
      }
    }
    if (!prev.has(keyOf(goal))) return null;
    const steps = [];
    for (let p = goal; p; p = prev.get(keyOf(p))) steps.unshift({ x: p[0] * T + 8, y: p[1] * T + 11 });
    steps.shift();
    steps.push({ x: goalX, y: goalY });
    return steps;
  }
  function onTap(sx, sy) {
    const cam = camera();
    const wx = sx + cam.x, wy = sy + cam.y;
    // A tap on a tower, the board or the stairs walks there and goes in.
    const hit = targets.find((o) => (o.kind === 'tower' ? wx >= o.x && wx < o.x + 32 && wy > o.base - 110 && wy < o.base + 14
      : Math.abs(wx - o.door.x) < 14 && wy > o.door.y - 30 && wy < o.door.y + 10));
    const goal = hit ? { x: hit.door.x, y: hit.door.y + 2 } : { x: wx, y: wy };
    const steps = routeTo(goal.x, goal.y);
    if (steps) { me.route = steps; me.then = hit ?? null; }
  }

  const camera = () => ({
    x: Math.round(Math.max(0, Math.min(MW * T - W, me.x - W / 2))),
    y: Math.round(Math.max(0, Math.min(MH * T - H + 36, me.y - H / 2 + 10))),
  });

  function onFrame(ctx, dt, t, held) {
    // Move: arrow keys first, then any route from a tap.
    let mx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    let my = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    if (!mx && !my && me.route.length) {
      const next = me.route[0];
      const dx = next.x - me.x, dy = next.y - me.y, d = Math.hypot(dx, dy);
      if (d < 2) {
        me.route.shift();
        if (!me.route.length && me.then) { const target = me.then; me.then = null; me.dir = 'up'; act(target); }
      } else { mx = dx / d; my = dy / d; }
    }
    const moving = (mx || my) && !busy;
    if (moving) {
      const len = Math.hypot(mx, my), speed = 72 * dt;
      const nx = me.x + (mx / len) * speed, ny = me.y + (my / len) * speed;
      if (free(nx, me.y)) me.x = nx;
      if (free(me.x, ny)) me.y = ny;
      me.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : my > 0 ? 'down' : 'up';
      me.walk += dt * 8;
      me.step = 1 + (Math.floor(me.walk) % 2);
    } else me.step = 0;

    // What's close enough to use.
    near = targets.find((o) => Math.hypot(o.door.x - me.x, o.door.y - me.y) < 13) ?? null;
    for (const o of targets) o.near = o === near;

    // Draw.
    const cam = camera();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(ground, -cam.x, -cam.y);
    // The streams shimmer.
    if (!calm) {
      for (let y = Math.floor(cam.y / T); y <= Math.floor((cam.y + H) / T); y++) {
        for (let x = Math.floor(cam.x / T); x <= Math.floor((cam.x + W) / T); x++) {
          const v = map.get(x, y);
          if (v !== WATER && v !== BRIDGE) continue;
          for (let k = 0; k < 2; k++) {
            const sy = (y * T + ((t * 14 + k * 8 + x * 5) % T)) | 0;
            if (v === BRIDGE && sy % T > 1 && sy % T < 15) continue;
            rect(ctx, k ? '#4f86d9' : '#3a6ab8', x * T + 3 + k * 6 - cam.x, sy - cam.y, 3, 1);
          }
        }
      }
    }
    const lights = [];
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    // The surface's light pours down the stairs.
    lights.push([20 * T, 4 * T + 6, 34, '#fff3c0']);
    const draws = objects.filter((o) => o.x > cam.x - 60 && o.x < cam.x + W + 60 && o.base > cam.y - 10 && o.base < cam.y + H + 130);
    draws.push({ kind: 'me', base: me.y });
    draws.sort((a, b) => a.base - b.base);
    for (const o of draws) {
      if (o.kind === 'me') drawKid(ctx, me.x, me.y, me.dir, me.step);
      else if (o.kind === 'tower') {
        const { cleared, total } = o.info;
        const look = { id: o.tower.id, seed: o.seed, lit: total ? cleared / total : 0, done: total && cleared >= total, near: o.near, t, lights };
        if (o.area === 'typing') o.top = keyTower(ctx, o.x, o.base, look);
        else if (o.area === 'math') o.top = mathTower(ctx, o.x, o.base, look);
        else o.top = spellTower(ctx, o.x, o.base, look);
        lights.push([o.door.x, o.door.y - 8, o.near ? 26 : 16, '#ffcf6b']);
      } else drawThing(ctx, o, t, lights);
    }
    lights.push([me.x + 4, me.y - 8, 58 + (calm ? 0 : Math.sin(t * 7) * 2), '#ffe9a0']);
    ctx.restore();
    lighting(ctx, lights.map(([x, y, r, c]) => [x - cam.x, y - cam.y, r, c]), 'rgba(4,2,12,.8)');

    // Words: the place's name when it changes, a tag over what's near, a prompt.
    const area = areaAt(Math.floor(me.x / T), Math.floor(me.y / T));
    if (area !== place) {
      place = area;
      placeEl.querySelector('b').textContent = AREAS[area].name;
      placeEl.querySelector('span').textContent = AREAS[area].note;
      placeEl.classList.remove('show');
      void placeEl.offsetWidth;
      placeEl.classList.add('show');
      placeTimer = 0;
    }
    placeTimer += dt;
    if (near) {
      tag.hidden = false;
      const label = near.kind === 'tower' ? near.tower.name : near.kind === 'board' ? 'WEEKLY WORDS' : 'UP TO THE SURFACE';
      setHtml(tag, escapeHtml(label));
      const top = near.kind === 'tower' ? (near.top ?? near.base - 90) - 12 : near.door.y - 44;
      tag.style.left = `${(near.door.x - cam.x) * 2}px`;
      tag.style.top = `${Math.max(4, (top - cam.y) * 2)}px`;
    } else tag.hidden = true;
    let html;
    if (near?.kind === 'tower') {
      const { cleared, total } = near.info;
      html = `<p><b>${escapeHtml(near.tower.name)}</b>  <span class="dim">${escapeHtml(near.tower.grade ?? '')}</span></p>
        <p>${cleared >= total ? '<span class="gold">Every floor cleared!</span>' : `${cleared} of ${total} floors cleared`}<span class="key">Enter: go in</span></p>`;
    } else if (near?.kind === 'board') {
      html = '<p><b>WEEKLY WORDS</b>  <span class="dim">This week\'s spelling list</span></p><p>A board of word battles, one for every week.<span class="key">Enter: read it</span></p>';
    } else if (near?.kind === 'exit') {
      html = '<p><b>STAIRS UP</b>  <span class="dim">Back to the title screen</span></p><p>Daylight, far above.<span class="key">Enter: climb out</span></p>';
    } else {
      html = `<p class="dim">Walk with the arrow keys, or tap where to go.</p><p class="dim">Walk up to a tower's door and press Enter.<span class="key">Esc: leave</span></p>`;
    }
    setHtml(prompt, html);
  }
}

// ------------------------------------------------------------- inside a tower
const FLOOR_Y = 172;
const WALLS = {
  spelling: { wall: '#2b2140', brick: '#362a50', trim: '#4a3a6a', floor: ['#5a3c26', '#3f2919'] },
  typing: { wall: '#1a263c', brick: '#22324e', trim: '#34476a', floor: ['#3a3f52', '#2a2e3e'] },
  math: { wall: '#1a3024', brick: '#22402f', trim: '#365a44', floor: ['#5a4a2a', '#3f3319'] },
};
// x positions in the room.
const DOWN_X = 30, LIFT_X = 84, BOSS_X = 186, UP_X = 280, BOARD_X = 186;

/**
 * One floor of a tower (index -1 is the lobby). opts: tower, kind, index,
 * floors [{ name, open, cleared, stars, boss }], boss { data, images } or null,
 * arrive ('door', 'below', 'above', 'lift', 'boss', 'board'), extras [[label, action]],
 * onFight(), goFloor(index, arrive), onExit(), sfx.
 */
export function openRoom(screen, opts) {
  const { tower, index, floors, boss } = opts;
  const kind = opts.kind;
  const look = WALLS[kind];
  const lobby = index < 0;
  const floor = floors[index];
  const top = index === floors.length - 1;
  const open = lobby || floor.cleared; // the way up is open
  const accent = { spelling: ROOF[tower.id] ?? '#a466e8', typing: tower.id === 'tenkey' ? '#ffe14a' : '#5be37a', math: (CUBES[tower.id] ?? CUBES['math-ten'])[1] }[kind];
  const startX = { door: 40, below: 40, above: 262, lift: LIFT_X, boss: BOSS_X - 62, board: BOARD_X - 30 }[opts.arrive] ?? 40;
  const me = { x: startX, dir: opts.arrive === 'above' ? 'left' : 'right', step: 0, walk: 0, goal: null, then: null };
  let lift = null; // the elevator panel, when open
  let busy = false, near = null, fade = 1, leaving = null, doors = opts.arrive === 'lift' ? 0 : 1;
  const shown = lobby ? 'LOBBY' : `FLOOR ${index + 1}`;

  const { root } = view(screen, `
      <header class="room-head"><b>${escapeHtml(tower.name)}</b><span>${shown} <span class="dim">of ${floors.length}</span>${floor?.cleared ? `  ${stars(floor.stars ?? 0)}` : ''}</span></header>
      <div class="prompt box"></div>`, { onKey, onFrame, onTap });
  const prompt = root.querySelector('.prompt');

  // The spots you can use, by where you stand.
  const spots = [
    { id: 'down', x: DOWN_X, reach: 24 },
    { id: 'lift', x: LIFT_X, reach: 18 },
    lobby ? { id: 'board', x: BOARD_X - 10, reach: 36 } : { id: 'boss', x: BOSS_X - 56, reach: 26 },
    top ? { id: 'top', x: UP_X, reach: 30 } : { id: 'up', x: UP_X, reach: 26 },
  ];
  const wallAt = open ? 304 : BOSS_X - 40; // a boss still to beat blocks the way
  if (!open) spots[3].x = 9999;

  function go(next) { if (busy) return; busy = true; leaving = next; opts.sfx.select(); }
  function use(s) {
    if (busy || lift || !s) return;
    if (s.id === 'down') return go(() => (lobby ? opts.onExit() : opts.goFloor(index - 1, 'above')));
    if (s.id === 'up') return go(() => opts.goFloor(index + 1, 'below'));
    if (s.id === 'lift') return openLift();
    if (s.id === 'boss') { busy = true; opts.sfx.select(); return opts.onFight(); }
    if (s.id === 'board' && opts.extras.length) return openPanel();
  }
  function onKey(e) {
    if (lift) return liftKey(e);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) use(near); return false; }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); if (near?.id === 'up') use(near); if (near?.id === 'lift' && !e.repeat) use(near); return false; }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); if (near?.id === 'down') use(near); return false; }
    if (ARROWS[e.key]) { me.goal = null; me.then = null; }
    return true;
  }
  function onTap(sx, sy) {
    if (lift || busy) return;
    // Tap a thing to walk to it and use it, or the floor to walk there.
    const zones = [
      { id: 'down', from: 0, to: 58 }, { id: 'lift', from: 62, to: 106 },
      lobby ? { id: 'board', from: BOARD_X - 30, to: BOARD_X + 30 } : { id: 'boss', from: BOSS_X - 60, to: BOSS_X + 60 },
      { id: top ? 'top' : 'up', from: 236, to: 320 },
    ];
    const zone = sy < FLOOR_Y + 20 ? zones.find((z) => sx >= z.from && sx < z.to) : null;
    const s = zone && spots.find((p) => p.id === zone.id && p.x < 9000);
    me.goal = Math.max(14, Math.min(wallAt, s ? s.x : sx));
    me.then = s ?? null;
  }

  // ----- the elevator panel: a grid of floor buttons
  function openLift() {
    opts.sfx.select();
    const best = floors.findLastIndex((f) => f.open);
    const buttons = [{ i: -1, label: '<i class="house"></i>', open: true }, ...floors.map((f, i) => ({ i, label: i + 1, open: f.open, f }))];
    lift = root.appendChild(Object.assign(document.createElement('div'), { className: 'lift box' }));
    lift.innerHTML = `<p class="lift-title">ELEVATOR</p><nav class="lift-grid">${buttons.map((b) => `<button type="button" data-i="${b.i}" ${b.open ? '' : 'disabled'} class="${b.i === index ? 'here' : ''} ${b.f?.cleared ? 'done' : ''}">${b.open ? b.label : '·'}</button>`).join('')}</nav>
      <p class="lift-info"></p><p class="dim lift-help">Arrows pick · Enter rides · Esc closes</p>`;
    const info = lift.querySelector('.lift-info');
    for (const b of lift.querySelectorAll('button')) {
      const i = Number(b.dataset.i);
      b.onfocus = () => {
        const f = floors[i];
        info.innerHTML = i < 0 ? 'The lobby, by the door out.' : `<b>${i + 1}</b>  ${escapeHtml(f.name)}  <span class="dim">·  ${escapeHtml(f.bossName)}</span>${f.cleared ? `  ${stars(f.stars ?? 0)}` : '  <span class="gold">NEW</span>'}`;
      };
      b.onclick = () => ride(i);
    }
    const start = lift.querySelector(`[data-i="${index === best || index < 0 ? best : index}"]`) ?? lift.querySelector('button');
    start.focus();
  }
  function closeLift() { lift?.remove(); lift = null; root.focus({ preventScroll: true }); }
  function liftKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeLift(); return false; }
    // The elevator's buttons fill from the bottom, like a real one: up goes to higher floors.
    const rows = lift.classList.contains('panel') ? 1 : 8;
    const dir = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: rows === 1 ? -1 : rows, ArrowDown: rows === 1 ? 1 : -rows }[e.key];
    if (!dir) return false;
    e.preventDefault();
    const all = [...lift.querySelectorAll('button')];
    const at = Math.max(0, all.indexOf(document.activeElement));
    const delta = dir;
    let k = Math.max(0, Math.min(all.length - 1, at + delta));
    while (k !== at && all[k].disabled) k -= Math.sign(delta);
    all[k].focus();
    return false;
  }
  function ride(i) {
    closeLift();
    if (i === index) return;
    busy = true;
    opts.sfx.select();
    doors = 1;
    const shut = setInterval(() => { doors = Math.max(0, doors - 0.1); if (!doors) { clearInterval(shut); leaving = () => opts.goFloor(i, 'lift'); } }, 30);
  }

  // ----- the lobby board on math towers: test out, refresh, fact chart
  function openPanel() {
    opts.sfx.select();
    lift = root.appendChild(Object.assign(document.createElement('div'), { className: 'lift panel box' }));
    lift.innerHTML = `<p class="lift-title">${escapeHtml(tower.name)}</p><p class="dim">${escapeHtml(opts.panelNote ?? '')}</p><nav class="panel-menu"></nav><p class="dim lift-help">Esc closes</p>`;
    const nav = lift.querySelector('nav');
    for (const [label, action] of opts.extras) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      b.onclick = () => { opts.sfx.select(); lift = null; action(); };
      nav.append(b);
    }
    nav.firstChild.focus();
  }

  // ----- drawing the room
  function drawRoom(ctx, t, lights) {
    rect(ctx, look.wall, 0, 0, W, H);
    for (let y = 22, row = 0; y < FLOOR_Y; y += 10, row++) {
      rect(ctx, look.brick, 0, y, W, 1);
      for (let x = (row % 2) * 10; x < W; x += 20) rect(ctx, look.brick, x, y, 1, 10);
    }
    // Ceiling beams.
    rect(ctx, '#100c18', 0, 0, W, 22);
    for (let x = 6; x < W; x += 40) rect(ctx, '#2a1c14', x, 14, 10, 8);
    rect(ctx, look.trim, 0, 20, W, 2);
    // Floor and skirting.
    rect(ctx, look.trim, 0, FLOOR_Y - 4, W, 4);
    rect(ctx, look.floor[0], 0, FLOOR_Y, W, 26);
    for (let y = FLOOR_Y + 6; y < FLOOR_Y + 26; y += 6) rect(ctx, look.floor[1], 0, y, W, 1);
    for (let x = 0, k = 0; x < W; x += 24, k++) rect(ctx, look.floor[1], x + (k % 2) * 12, FLOOR_Y, 1, 26);
    rect(ctx, '#000', 0, FLOOR_Y + 26, W, H);

    // Kind-of-tower decorations on the back wall.
    if (kind === 'spelling') {
      for (const sx of [118, 252]) {
        rect(ctx, '#3a2414', sx - 14, 60, 28, 50);
        for (let s = 0; s < 4; s++) {
          rect(ctx, '#1e120a', sx - 12, 62 + s * 12, 24, 10);
          for (let b = 0; b < 7; b++) rect(ctx, BOOKS[(b * 2 + s + index) % BOOKS.length], sx - 12 + b * 3 + (b > 3 ? 1 : 0), 63 + s * 12 + (b % 3 === 2 ? 2 : 0), 2, b % 3 === 2 ? 7 : 9);
        }
      }
    } else if (kind === 'typing') {
      for (let k = 0; k < 6; k++) {
        const kx = 112 + (k % 3) * 18 + (k > 2 ? 108 : 0), ky = 70 + (k % 2) * 16;
        rect(ctx, '#111019', kx - 1, ky - 1, 16, 14);
        rect(ctx, tower.id === 'tenkey' ? '#3b3b58' : '#b4b4c8', kx, ky, 14, 12);
        rect(ctx, tower.id === 'tenkey' ? '#55557c' : '#e8e8f2', kx + 2, ky + 1, 10, 8);
      }
      rect(ctx, '#0e1626', 104, 120, 4, FLOOR_Y - 124); rect(ctx, '#0e1626', 104, 120, 30, 3);
    } else {
      // A chalkboard with a dot array and a number line, no letters.
      rect(ctx, '#3a2414', 108, 56, 52, 40); rect(ctx, '#1f3a2a', 110, 58, 48, 36);
      const rows = 2 + (Math.max(0, index) % 4), cols = 3 + (Math.max(0, index) % 5);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) rect(ctx, '#e8f0e8', 114 + x * 5, 62 + y * 5, 2, 2);
      rect(ctx, '#e8f0e8', 114, 86, 40, 1);
      for (let x = 0; x <= 40; x += 8) rect(ctx, '#e8f0e8', 114 + x, 84, 1, 5);
      rect(ctx, '#3a2414', 216, 56, 52, 40); rect(ctx, '#1f3a2a', 218, 58, 48, 36);
      for (let k = 0; k < 10; k++) rect(ctx, k < 5 ? '#ffd84a' : '#e8f0e8', 222 + (k % 5) * 8, 64 + Math.floor(k / 5) * 8, 5, 5);
      drawNumber(ctx, 10, 232, 84, '#e8f0e8');
    }

    // Banners in the tower's colour, and torches.
    for (const bx of [146, 226]) {
      rect(ctx, '#2a2238', bx - 1, 26, 12, 2);
      rect(ctx, accent, bx, 28, 10, 22);
      rect(ctx, look.wall, bx + 3, 46, 4, 4); rect(ctx, look.wall, bx + 4, 45, 2, 1);
      rect(ctx, 'rgba(0,0,0,.25)', bx + 6, 28, 4, 18);
    }
    for (const tx of [112, 260]) {
      const f = calm ? 0 : Math.round(Math.sin(t * 11 + tx) * 1);
      rect(ctx, '#3a2414', tx - 1, 118, 3, 10); rect(ctx, '#2a1c14', tx - 3, 116, 7, 3);
      rect(ctx, '#ff8a3a', tx - 2, 110 + f, 5, 6); rect(ctx, '#ffd84a', tx - 1, 112 + f, 3, 4);
      lights.push([tx, 112, 48 + f * 2, '#ffb060']);
    }
    // The floor's number, on a plaque.
    const label = lobby ? null : index + 1;
    rect(ctx, '#2a1c14', 172, 26, 30, 20); rect(ctx, '#b08a4a', 173, 27, 28, 18); rect(ctx, '#7a5a2a', 174, 28, 26, 16);
    if (label) drawNumber(ctx, label, 187 - Math.round((digitsWidth(label) * 2) / 2), 31, '#ffe9a0', 2);
    else drawHouse(ctx, 185, 30, '#ffe9a0');

    // Left: the way down (or out).
    if (lobby) {
      rect(ctx, '#3a2414', 10, 96, 40, FLOOR_Y - 96);
      rect(ctx, '#ffe9a0', 14, 100, 32, FLOOR_Y - 100);
      rect(ctx, '#bfe0ff', 14, 100, 32, 40);
      rect(ctx, '#1a3a24', 14, 140, 32, FLOOR_Y - 140);
      rect(ctx, '#3a2414', 29, 100, 2, FLOOR_Y - 100);
      lights.push([30, 140, 60, '#fff3c0']);
    } else {
      // A stairwell going down through the floor.
      rect(ctx, '#05030a', 6, FLOOR_Y - 2, 50, 28);
      for (let k = 0; k < 4; k++) rect(ctx, k % 2 ? '#4a3a5a' : '#5e4c72', 50 - k * 12, FLOOR_Y + k * 6, 12, 4);
      rect(ctx, '#7a5634', 4, FLOOR_Y - 22, 2, 22); rect(ctx, '#7a5634', 56, FLOOR_Y - 22, 2, 22); rect(ctx, '#a07444', 4, FLOOR_Y - 24, 54, 2);
      // An arrow down.
      rect(ctx, '#ffe9a0', 28, FLOOR_Y - 46, 4, 8); rect(ctx, '#ffe9a0', 25, FLOOR_Y - 38, 10, 2); rect(ctx, '#ffe9a0', 27, FLOOR_Y - 36, 6, 2); rect(ctx, '#ffe9a0', 29, FLOOR_Y - 34, 2, 2);
    }

    // The elevator: brass frame, two doors, a floor sign above.
    rect(ctx, '#5a4420', LIFT_X - 22, 88, 44, FLOOR_Y - 88);
    rect(ctx, '#c89a4a', LIFT_X - 20, 90, 40, FLOOR_Y - 90);
    rect(ctx, '#16101e', LIFT_X - 17, 104, 34, FLOOR_Y - 104);
    const gap = Math.round((1 - doors) * 15);
    rect(ctx, '#ffe9a0', LIFT_X - gap, 104, gap * 2, FLOOR_Y - 104);
    rect(ctx, '#8a7a9a', LIFT_X - 17, 104, 17 - gap, FLOOR_Y - 104);
    rect(ctx, '#a898b8', LIFT_X - 17, 104, 2, FLOOR_Y - 104);
    rect(ctx, '#8a7a9a', LIFT_X + gap, 104, 17 - gap, FLOOR_Y - 104);
    rect(ctx, '#6a5a7a', LIFT_X - 1 - gap, 104, 1, FLOOR_Y - 104); rect(ctx, '#6a5a7a', LIFT_X + gap, 104, 1, FLOOR_Y - 104);
    rect(ctx, '#16101e', LIFT_X - 10, 92, 20, 10);
    if (label) drawNumber(ctx, label, LIFT_X - Math.round(digitsWidth(label) / 2), 94, '#ff8a3a');
    else drawHouse(ctx, LIFT_X - 1, 94, '#ff8a3a');
    rect(ctx, '#2a1c14', LIFT_X + 24, 124, 6, 12); rect(ctx, near?.id === 'lift' ? '#ffe14a' : '#ff8a3a', LIFT_X + 26, 126, 2, 3); rect(ctx, '#ff8a3a', LIFT_X + 26, 131, 2, 3);
    if (gap > 2) lights.push([LIFT_X, 140, 30, '#ffe9a0']);

    // Right: the way up, a gate if the boss still guards it, or the top.
    if (top) {
      rect(ctx, '#3a2414', 252, 50, 56, 66); rect(ctx, '#0a0a24', 256, 54, 48, 58);
      for (let k = 0; k < 9; k++) rect(ctx, (Math.floor(t * 2 + k) % 4) ? '#fff' : '#8fd8ff', 258 + ((k * 23) % 44), 56 + ((k * 17) % 52), 1, 1);
      rect(ctx, '#3a2414', 279, 54, 2, 58); rect(ctx, '#3a2414', 256, 82, 48, 2);
      // A trophy, gold once the tower is cleared.
      const gold = floor.cleared ? '#ffd84a' : '#5a5a6a';
      rect(ctx, '#4a3a5a', 266, FLOOR_Y - 22, 28, 22); rect(ctx, '#6a5a7a', 266, FLOOR_Y - 22, 28, 2);
      rect(ctx, gold, 272, FLOOR_Y - 42, 16, 10); rect(ctx, gold, 276, FLOOR_Y - 32, 8, 4); rect(ctx, gold, 278, FLOOR_Y - 28, 4, 3); rect(ctx, gold, 274, FLOOR_Y - 25, 12, 3);
      rect(ctx, gold, 268, FLOOR_Y - 40, 3, 6); rect(ctx, gold, 289, FLOOR_Y - 40, 3, 6);
      if (floor.cleared) { rect(ctx, '#fff', 275, FLOOR_Y - 40, 2, 4); lights.push([280, FLOOR_Y - 36, 40, '#ffd84a']); }
    } else {
      for (let k = 0; k < 10; k++) {
        const sx = 244 + k * 8, sy = FLOOR_Y - (k + 1) * 13;
        rect(ctx, '#4a3a5a', sx, sy, W - sx, 13);
        rect(ctx, '#6e5a86', sx, sy, 8, 3);
      }
      rect(ctx, '#05030a', 300, 0, 20, 22);
      // An arrow up.
      rect(ctx, '#ffe9a0', 258, 108, 4, 8); rect(ctx, '#ffe9a0', 255, 106, 10, 2); rect(ctx, '#ffe9a0', 257, 104, 6, 2); rect(ctx, '#ffe9a0', 259, 102, 2, 2);
      if (!open) {
        // A locked gate across the foot of the stairs.
        for (let k = 0; k < 6; k++) rect(ctx, '#8a8aa0', 240 + k * 7, FLOOR_Y - 60, 2, 60);
        rect(ctx, '#8a8aa0', 238, FLOOR_Y - 62, 44, 3); rect(ctx, '#8a8aa0', 238, FLOOR_Y - 32, 44, 2);
        rect(ctx, '#ffd84a', 256, FLOOR_Y - 38, 8, 7); rect(ctx, '#ffd84a', 257, FLOOR_Y - 42, 1, 4); rect(ctx, '#ffd84a', 262, FLOOR_Y - 42, 1, 4); rect(ctx, '#ffd84a', 257, FLOOR_Y - 43, 6, 1);
        rect(ctx, '#5a4a1a', 259, FLOOR_Y - 36, 2, 3);
      }
    }

    // The lobby's board, or this floor's boss.
    if (lobby) {
      rect(ctx, '#3a2414', BOARD_X - 26, 92, 52, 42);
      rect(ctx, '#a06a3a', BOARD_X - 24, 94, 48, 38);
      // One small square per floor, lit when cleared.
      const per = Math.ceil(floors.length / 4);
      floors.forEach((f, i) => rect(ctx, f.cleared ? '#ffd84a' : f.open ? '#f2ead8' : '#5a3c22', BOARD_X - 22 + (i % per) * Math.floor(44 / per), 98 + Math.floor(i / per) * 8, Math.max(2, Math.floor(44 / per) - 2), 5));
      rect(ctx, '#4a2c18', BOARD_X - 20, 134, 3, FLOOR_Y - 134); rect(ctx, '#4a2c18', BOARD_X + 17, 134, 3, FLOOR_Y - 134);
      if (near?.id === 'board' && opts.extras.length) rect(ctx, `rgba(255,225,74,${0.25 + 0.2 * Math.sin(t * 6)})`, BOARD_X - 26, 92, 52, 42);
    } else if (boss) {
      rect(ctx, 'rgba(0,0,0,.35)', BOSS_X - 40, FLOOR_Y - 2, 80, 6);
      for (const layer of boss.data.layers) paintLayer(ctx, boss.images, floor.cleared ? 'idle' : near?.id === 'boss' ? 'smug' : 'idle', layer, t, BOSS_X, FLOOR_Y + 4);
      lights.push([BOSS_X, FLOOR_Y - 50, 70, boss.data.accent]);
    }
  }

  function onFrame(ctx, dt, t, held) {
    // Move left and right; a tap sets a goal to walk to.
    let mx = lift || busy ? 0 : (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    if (!mx && me.goal != null && !lift && !busy) {
      const d = me.goal - me.x;
      if (Math.abs(d) < 2) {
        me.goal = null;
        if (me.then) { const s = me.then; me.then = null; near = s; use(s); }
      } else mx = Math.sign(d);
    }
    if (mx) {
      me.x = Math.max(14, Math.min(wallAt, me.x + mx * 96 * dt));
      me.dir = mx > 0 ? 'right' : 'left';
      me.walk += dt * 9;
      me.step = 1 + (Math.floor(me.walk) % 2);
    } else me.step = 0;
    if (!busy) near = spots.find((s) => Math.abs(s.x - me.x) < s.reach) ?? null;

    const lights = [];
    drawRoom(ctx, t, lights);
    // On the stairs, the kid climbs or sinks with them.
    let feet = FLOOR_Y + 2, scale = 2;
    if (leaving && near?.id === 'up') feet -= (1 - fade) * 30;
    if (leaving && near?.id === 'down' && !lobby) feet += (1 - fade) * 16;
    drawKid(ctx, me.x, feet, near?.id === 'lift' && !mx ? 'up' : me.dir, me.step, scale);
    lights.push([me.x + 8, feet - 14, 64, '#ffe9a0']);
    lighting(ctx, lights, 'rgba(6,3,14,.42)');

    // Fade in on arrival, fade out on leaving.
    if (opts.arrive === 'lift' && !leaving && doors < 1 && fade < 0.2) doors = Math.min(1, doors + dt * 2.5);
    if (leaving) {
      fade = Math.min(1, fade + dt * 3);
      if (fade >= 1) { const next = leaving; leaving = null; next(); return; }
    } else fade = Math.max(0, fade - dt * 3);
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }

    // The prompt says what's here and which key uses it.
    let html;
    const n = index + 1;
    if (near?.id === 'down') {
      html = lobby ? '<p><b>THE DOOR OUT</b>  <span class="dim">to the Underworld</span></p><p class="dim">Back to the cave.<span class="key">Enter: go out</span></p>'
        : `<p><b>STAIRS DOWN</b>  <span class="dim">to ${n === 1 ? 'the lobby' : `floor ${n - 1}`}</span></p><p class="dim">${n === 1 ? 'Back by the door out.' : escapeHtml(floors[index - 1].name)}<span class="key">↓ or Enter</span></p>`;
    } else if (near?.id === 'lift') {
      html = '<p><b>ELEVATOR</b>  <span class="dim">to any open floor</span></p><p class="dim">Skip the stairs.<span class="key">Enter: pick a floor</span></p>';
    } else if (near?.id === 'boss' && boss) {
      html = floor.cleared
        ? `<p><b>${escapeHtml(boss.data.name)}</b>  ${stars(floor.stars ?? 0)}</p><p class="dim">${escapeHtml(floor.name)}: battle again for more stars?<span class="key">Enter: battle</span></p>`
        : `<p><b>${escapeHtml(boss.data.name)}</b>  <span class="dim">guards the stairs</span></p><p>${escapeHtml(floor.name)}<span class="key">Enter: battle!</span></p>`;
    } else if (near?.id === 'board') {
      const done = floors.filter((f) => f.cleared).length;
      html = `<p><b>${escapeHtml(tower.name)}</b>  <span class="dim">${escapeHtml(tower.grade ?? '')}</span></p><p>${done} of ${floors.length} floors cleared${opts.extras.length ? '<span class="key">Enter: tower tools</span>' : ''}</p>`;
    } else if (near?.id === 'up') {
      html = `<p><b>STAIRS UP</b>  <span class="dim">to floor ${n + 1}</span></p><p class="dim">${escapeHtml(floors[index + 1].name)}<span class="key">↑ or Enter</span></p>`;
    } else if (near?.id === 'top') {
      html = floor.cleared ? '<p><b class="gold">TOWER CLEARED!</b></p><p class="dim">The very top. The whole Underworld is down there.</p>'
        : '<p><b>THE TOP</b></p><p class="dim">One last boss, and this trophy shines.</p>';
    } else if (!open && me.x > BOSS_X - 80 && boss) {
      html = `<p><b>${escapeHtml(boss.data.name)}</b>  <span class="dim">blocks the stairs up</span></p><p class="dim">Win the battle to open the gate.</p>`;
    } else {
      html = '<p class="dim">Walk with ← and →, or tap where to go.</p><p class="dim">Stairs, elevator, boss: walk up and press Enter.<span class="key">Esc: leave</span></p>';
    }
    setHtml(prompt, html);
  }
}
