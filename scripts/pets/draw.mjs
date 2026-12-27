// What the pet drawings share. How to draw a pet is in pets/README.md.
import { Pix } from '../png.mjs';

/** The big pictures are 48x48, so the middle is between pixels 23 and 24. */
export const S = 48, MID = 23.5;
/** Each step of the walk is 16x16. */
export const CELL = 16;
export const K = '#000000', WH = '#ffffff', PINK = '#ff9fc0', TONGUE = '#ff5a72';

// ------------------------------------------------------------- faces
/** Two eyes: shiny when idle, closed and smiling (^ ^) when happy. */
export function eyes(p, xs, y, happy, color = K) {
  for (const x of xs) {
    if (happy) p.path([[x - 2, y + 1], [x, y - 1], [x + 2, y + 1]], color);
    else p.rect(x - 1, y - 2, 3, 5, color).rect(x - 1, y - 2, 1, 2, WH);
  }
}
export const cheeks = (p, xs, y, color = PINK) => { for (const x of xs) p.rect(x - 1, y, 3, 1, color); };
/** A small smile, or an open one when happy. */
export function mouth(p, x, y, happy, color = K) {
  if (happy) p.rect(x - 2, y, 5, 1, color).rect(x - 1, y + 1, 3, 2, TONGUE).rect(x - 2, y + 1, 1, 1, color).rect(x + 2, y + 1, 1, 1, color);
  else p.set(x - 2, y, color).set(x + 2, y, color).rect(x - 1, y + 1, 3, 1, color);
}

// ------------------------------------------------------------- shading
/** Darkens the lower right of a round part, with a checkered edge like the bosses have. */
export function round(p, from, to, cx, cy, rx, ry) {
  const far = (x, y, k) => ((x - cx + rx * 0.18) / (rx * k)) ** 2 + ((y - cy + ry * 0.2) / (ry * k)) ** 2 > 1;
  p.shade(from, to, (x, y) => far(x, y, 1.06) || (far(x, y, 0.92) && (x + y) % 2 === 0));
}
/** The black line and the white one around every big picture. Do this after the body and before the face. */
export const outlines = (p) => p.outline(K).outline(WH);

// ------------------------------------------------------------- parts many pets share
/** An empty picture to draw on first, for a pet that is then cut up or moved. */
export const blank = () => new Pix(S, S);
/** The same points on the other side of the picture. */
export const flip = (points) => points.map(([x, y]) => [S - 1 - x, y]);

/** Draws something twice: as it is, and mirrored on the other side. `there` swaps colours over there, for a shadow side: { '#light': '#dark' }. */
export function pair(p, draw, there = {}) {
  const one = new Pix(S, S);
  draw(one);
  const two = one.flipped();
  two.each((x, y, c) => { if (there[c]) two.set(x, y, there[c]); });
  return p.stamp(two, 0, 0).stamp(one, 0, 0);
}

/** Draws a part on top of what is there, with a line around it, so a head or an arm stands out from the body. */
export function over(p, draw, line = K) {
  const part = new Pix(S, S);
  draw(part);
  const lined = new Pix(S, S).stamp(part, 0, 0).outline(line);
  return lined.each((x, y, c) => { if (c && (part.get(x, y) || p.get(x, y))) p.set(x, y, c); }), p;
}

/** A round part with its own light and shadow: colours are [main, dark, light], and light can be left out. */
export function ball(p, cx, cy, rx, ry, [main, dark, light]) {
  return p.each((x, y) => {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, check = (x + y) % 2 === 0;
    if (dx * dx + dy * dy > 1) return;
    const far = Math.hypot(dx + 0.18, dy + 0.2), near = Math.hypot(dx + 0.38, dy + 0.42);
    p.set(x, y, far > 1.06 || (far > 0.92 && check) ? dark : light && (near < 0.22 || (near < 0.36 && check)) ? light : main);
  });
}

/** A smooth curve through the points, like a tail or a neck, that goes from one thickness to another (from the middle to the edge). */
export function tube(p, points, color, from, to = from) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))], n = 16;
  for (let i = 0; i < points.length - 1; i++) {
    for (let k = 0; k <= n; k++) {
      const t = k / n, r = from + ((to - from) * (i + t)) / (points.length - 1);
      const [x, y] = [0, 1].map((a) => {
        const [p0, p1, p2, p3] = [at(i - 1)[a], at(i)[a], at(i + 1)[a], at(i + 2)[a]];
        return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);
      });
      p.set(x, y, color);
      for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(x - r); u <= x + r; u++) if (Math.hypot(u - x, v - y) <= r) p.set(u, v, color);
    }
  }
  return p;
}

/** A flame standing on (x, y): colours from the outside in. */
export function flame(p, x, y, w, h, colors, lean = 0) {
  colors.forEach((color, i) => {
    const k = 1 - i * 0.3, a = (w / 2) * k, b = h * k;
    p.poly([[x - a * 0.6, y], [x - a, y - b * 0.25], [x - a * 0.85, y - b * 0.58], [x - a * 0.4 + lean * 0.3, y - b * 0.45], [x + lean, y - b], [x + a * 0.45 + lean * 0.4, y - b * 0.52], [x + a * 0.85 + lean * 0.3, y - b * 0.66], [x + a, y - b * 0.25], [x + a * 0.6, y]], color);
  });
  return p;
}

/** A leaf from its stalk to its tip, `w` wide on each side, with a vein. */
export function leaf(p, x0, y0, x1, y1, w, [main, dark]) {
  const dx = x1 - x0, dy = y1 - y0, long = Math.hypot(dx, dy), nx = (-dy / long) * w, ny = (dx / long) * w;
  const side = (t, k) => [x0 + dx * t + nx * k, y0 + dy * t + ny * k];
  return p.poly([[x0, y0], side(0.25, 0.8), side(0.55, 1), side(0.8, 0.6), [x1, y1], side(0.8, -0.6), side(0.55, -1), side(0.25, -0.8)], main).line(x0, y0, x0 + dx * 0.75, y0 + dy * 0.75, dark);
}

/** A lightning bolt that fits in w x h, from the top left. */
export const bolt = (p, x, y, w, h, color) => p.poly([[0.55, 0], [0.05, 0.56], [0.42, 0.56], [0.2, 1], [0.98, 0.38], [0.6, 0.38], [0.95, 0]].map(([a, b]) => [x + a * w, y + b * h]), color);
/** A twinkle: a dot with four arms, each `r` long. */
export const spark = (p, x, y, color, r = 1) => p.rect(x - r, y, r * 2 + 1, 1, color).rect(x, y - r, 1, r * 2 + 1, color);
/** Small shapes, 5 wide, from the top left. */
export const heart = (p, x, y, color) => p.rows(x, y, ['.#.#.', '#####', '#####', '.###.', '..#..'], { '#': color });
/** A five-pointed star around (x, y). */
export const star = (p, x, y, r, color, inner = 0.45) => p.poly(Array.from({ length: 10 }, (_, i) => [x + Math.sin((i * Math.PI) / 5) * r * (i % 2 ? inner : 1), y - Math.cos((i * Math.PI) / 5) * r * (i % 2 ? inner : 1)]), color);

// ------------------------------------------------------------- the little walking picture
/** The two steps of a walk: the rows both have, then the rows of each (usually the feet). */
export const steps = (both, first, second) => [[...both, ...first], [...both, ...second]];
/** A walk without its black line, which this adds (not under the feet): rows up to 14 wide and 13 tall. `k` is black. */
export const little = (colors, both, first, second) => ({
  colors: { k: K, ...colors, _: K },
  frames: steps(both, first, second).map((rows) => {
    const width = Math.max(...rows.map((r) => r.length)) + 2;
    const grid = ['', ...rows.map((r) => `.${r}`)].map((r) => r.padEnd(width, '.'));
    const solid = (x, y) => (grid[y]?.[x] ?? '.') !== '.';
    return grid.map((row, y) => [...row].map((ch, x) => (ch === '.' && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ? '_' : ch)).join(''));
  }),
});

// ------------------------------------------------------------- from a drawing to its pictures
/** Runs a drawing. Returns { idle, happy, walk }. */
export function paint({ draw, walk }) {
  const big = (happy) => { const p = new Pix(S, S); draw(p, happy); return p; };
  const strip = new Pix(CELL * 2, CELL);
  walk.frames.forEach((rows, step) => {
    const width = Math.max(...rows.map((r) => r.length));
    if (width > CELL || rows.length > CELL) throw new Error(`a walking step is ${width}x${rows.length}, and has to fit in ${CELL}x${CELL}`);
    strip.rows(step * CELL + Math.floor((CELL - width) / 2), CELL - rows.length, rows, walk.colors); // feet on the bottom row
  });
  return { idle: big(false), happy: big(true), walk: strip };
}

/** What looks wrong with a pet's pictures, as sentences. */
export function problems({ idle, happy, walk }) {
  const out = [];
  for (const [name, p] of Object.entries({ idle, happy })) {
    let cut = false, filled = 0;
    p.each((x, y, c) => {
      if (c) filled++;
      if (c && c !== WH && c !== K && (x === 0 || y === 0 || x === S - 1 || y === S - 1)) cut = true;
    });
    if (cut) out.push(`${name} touches the edge: keep 2 pixels free all around for the outlines`);
    if (filled < 500) out.push(`${name} is very small: fill most of the 48x48`);
  }
  if (`${idle.d}` === `${happy.d}`) out.push('idle and happy are the same picture');
  const steps = [0, 1].map((s) => walk.d.filter((_, i) => Math.floor((i % (CELL * 2)) / CELL) === s));
  if (`${steps[0]}` === `${steps[1]}`) out.push('both walking steps are the same picture');
  return out;
}
