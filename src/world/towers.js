// The towers as they stand in the cave. Each is 32 wide (two tiles), and lights
// up from the bottom as its floors are cleared.
import { BOOKS, drawStar, rect } from './pixels.js';
import { seeded } from '../engine/random.js';
import { calm } from '../ui/dom.js';

const ROOF = { k1: '#59c26b', g2: '#4f8ef0', g3: '#a466e8', g4: '#e8545e' };
const SPELL_HEIGHT = { k1: 58, g2: 70, g3: 82, g4: 94 };

/** One counting cube, with a light top-left and dark bottom-right edge. */
function cube(ctx, x, y, s, color, lit) {
  rect(ctx, '#0e0c16', x, y, s, s);
  rect(ctx, lit ? color[0] : color[3], x, y, s - 1, s - 1);
  rect(ctx, lit ? color[1] : color[2], x + 1, y + 1, s - 2, s - 2);
  rect(ctx, lit ? '#fff' : color[3], x, y, s - 1, 1);
}
// Each: light edge, face, face when not lit yet, edge when not lit yet.
const CUBES = { 'math-ten': ['#fff2a8', '#ffd84a', '#7a6624', '#9a8434'], 'math-twenty': ['#b8ffc4', '#5ccf6a', '#2a6a38', '#3a8a4a'], 'math-times': ['#c4ddff', '#6aa8ff', '#2f4f82', '#4068a8'], 'math-parts': ['#ecd4ff', '#c58cff', '#5a3a80', '#7a52a8'] };
const cubesOf = (id) => CUBES[id] ?? CUBES['math-ten'];
const TWENTY_TOP = ['#ffd0e0', '#ff7aa8', '#7a3050', '#a04068'];

/** A tower's own colour, outside and in. */
export const towerColor = ({ id, kind }) => ({
  spelling: ROOF[id] ?? '#c58cff',
  typing: id === 'tenkey' ? '#ffe14a' : '#5be37a',
  math: cubesOf(id)[1],
}[kind]);

// ------------------------------------------------------------- one for each kind
// Each draws a tower with (x, base) as its bottom-left corner, and returns the
// y of its top. o: { id, color, seed, isLit(part, parts), lights }.
/** Bricks, a band of books and a pointed roof. */
function spellTower(ctx, x, base, o) {
  const h = SPELL_HEIGHT[o.id] ?? 72, top = base - h, x0 = x + 3, w = 26;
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
    const lit = o.isLit(k, windows.length);
    rect(ctx, '#2a2238', x + 14, y - 1, 4, 7);
    rect(ctx, lit ? '#ffd36b' : '#120e1c', x + 15, y, 2, 5);
    if (lit) o.lights.push([x + 16, y + 2, 12, '#ffcf6b']);
  });
  // Battlements and a pointed roof.
  rect(ctx, '#6c6284', x0 - 2, top - 3, w + 4, 4);
  for (let i = 0; i < 5; i++) rect(ctx, '#6c6284', x0 - 2 + i * 7, top - 6, 4, 3);
  for (let r = 0; r < 20; r++) {
    const half = Math.max(1, Math.round(15 - (r * 15) / 20));
    rect(ctx, o.color, x + 16 - half, top - 7 - r, half * 2, 1);
    rect(ctx, 'rgba(0,0,0,.25)', x + 16, top - 7 - r, half, 1);
  }
  return top - 27;
}

/** A wobbly stack of keycaps. The ten-key one is dark, with a keypad on top. */
function keyTower(ctx, x, base, o) {
  const dark = o.id === 'tenkey';
  const keys = dark ? 6 : 7;
  const r = seeded(o.seed + 3);
  let top = base;
  for (let i = 0; i < keys; i++) {
    const kw = 28 - (i % 2) * 2 - (i > 4 ? 2 : 0), kx = x + 16 - kw / 2 + Math.round((r() - 0.5) * 3), y = base - (i + 1) * 11;
    const [side, face, edge] = dark ? ['#25253a', '#3b3b58', '#55557c'] : ['#9a9ab8', '#dcdcec', '#ffffff'];
    rect(ctx, '#111019', kx - 1, y - 1, kw + 2, 12);
    rect(ctx, side, kx, y, kw, 11);
    rect(ctx, face, kx + 2, y + 1, kw - 4, 7);
    rect(ctx, edge, kx + 2, y + 1, kw - 4, 1);
    const lit = o.isLit(i, keys);
    rect(ctx, lit ? o.color : '#2a2a38', kx + kw - 6, y + 3, 2, 2);
    if (lit) o.lights.push([kx + kw - 5, y + 4, 8, o.color]);
    if (i === 3 && !dark) { rect(ctx, '#7a7a96', kx + kw / 2 - 3, y + 6, 6, 1); }
    top = y;
  }
  if (dark) {
    // A tiny keypad on top.
    for (let k = 0; k < 9; k++) rect(ctx, k === 4 ? '#ffe14a' : '#8a8ab0', x + 10 + (k % 3) * 4, top - 13 + Math.floor(k / 3) * 4, 3, 3);
    top -= 13;
  }
  return top;
}

/** A round tower with a pie for a roof, one slice missing. */
function pieTower(ctx, x, base, o, color) {
  rect(ctx, '#3d2658', x + 5, base - 58, 22, 44);
  rect(ctx, color[1], x + 7, base - 58, 16, 44);
  rect(ctx, color[0], x + 8, base - 58, 2, 44);
  [0, 1, 2].forEach((k) => {
    const lit = o.isLit(k, 3);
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
  return cy - 14;
}

/** Counting cubes on a stone plinth. */
function mathTower(ctx, x, base, o) {
  const color = cubesOf(o.id);
  rect(ctx, '#4a5a50', x + 1, base - 14, 30, 14);
  rect(ctx, '#62766a', x + 1, base - 14, 30, 2);
  const stack = (cols, rows, s, colorOf = () => color) => {
    const w = cols * s, left = x + 16 - w / 2, total = cols * rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const n = row * cols + col;
        cube(ctx, left + col * s, base - 14 - (row + 1) * s, s, colorOf(row), o.isLit(n, total));
      }
    }
    return base - 14 - rows * s;
  };
  if (o.id === 'math-twenty') return stack(2, 10, 7, (row) => (row < 5 ? color : TWENTY_TOP)); // two tens, two colours
  if (o.id === 'math-times') return stack(4, 7, 7); // an array
  if (o.id === 'math-parts') return pieTower(ctx, x, base, o, color);
  return stack(2, 5, 9); // a ten-frame, stood on end
}

// ------------------------------------------------------------- all of them
const KINDS = { spelling: { paint: spellTower, door: 13 }, typing: { paint: keyTower, door: 11 }, math: { paint: mathTower, door: 11 } };

/** The door glows when he is near enough to go in. */
function drawDoor(ctx, x, base, h, near, t) {
  const w = 10, dx = x + 11;
  rect(ctx, '#3a2414', dx - 1, base - h - 1, w + 2, h + 1);
  rect(ctx, near ? `rgba(255,214,107,${0.55 + 0.3 * Math.sin(t * 6)})` : '#120a06', dx, base - h, w, h);
  rect(ctx, '#3a2414', dx, base - h, 1, 1); rect(ctx, '#3a2414', dx + w - 1, base - h, 1, 1);
}
/** done: a star over the flag, for a tower with every floor cleared. */
function drawFlag(ctx, x, top, color, t, done) {
  rect(ctx, '#d0d0dc', x, top - 10, 1, 10);
  const wave = calm ? 0 : Math.round(Math.sin(t * 4));
  rect(ctx, color, x + 1, top - 10, 6, 2); rect(ctx, color, x + 1, top - 8 + wave, 5, 2);
  if (done) drawStar(ctx, x, top - 14, '#ffe14a');
}

/** Draws one tower and adds its lights. Returns the y just over its flag. */
export function drawTower(ctx, { tower, x, base, seed, near }, { cleared, total }, t, lights) {
  const color = towerColor(tower), { paint, door } = KINDS[tower.kind];
  // Any floor cleared lights at least the first part.
  const isLit = (part, parts) => part < Math.max(cleared ? 1 : 0, Math.round((cleared / total) * parts));
  rect(ctx, 'rgba(0,0,0,.4)', x - 2, base - 4, 36, 6);
  const top = paint(ctx, x, base, { id: tower.id, color, seed, isLit, lights });
  drawFlag(ctx, x + 16, top, color, t, cleared >= total);
  drawDoor(ctx, x, base, door, near, t);
  return top - 14;
}
