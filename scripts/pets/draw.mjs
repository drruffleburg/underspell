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

// ------------------------------------------------------------- the little walking picture
/** The two steps of a walk: the rows both have, then the rows of each (usually the feet). */
export const steps = (both, first, second) => [[...both, ...first], [...both, ...second]];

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
