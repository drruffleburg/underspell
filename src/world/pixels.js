// Pixel drawing shared by the cave and the tower rooms. Everything is drawn in
// code on a 320x240 canvas, scaled up like the battle scene. No letters are
// drawn on it, only digits, so stray letters never distract a speller. Words
// go in the HTML boxes on top.
export const W = 320, H = 240;

export const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

export const newCanvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

/** Book spines, for towers, shelves and stacks. */
export const BOOKS = ['#e8545e', '#ffd84a', '#4f8ef0', '#59c26b', '#f08a3c', '#c58cff'];

/** A picture from rows of characters, one colour per character ('.' is see-through). */
function sprite(rows, pal) {
  const c = newCanvas(rows[0].length, rows.length);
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
export function drawKid(ctx, x, y, dir, step, scale = 1) {
  const img = kidFrames[dir === 'left' || dir === 'right' ? 'side' : dir][step];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir === 'left' ? -scale : scale, scale);
  rect(ctx, 'rgba(0,0,0,.35)', -5, -1, 10, 2);
  if (dir === 'up') lanternAt(ctx, 5, -6);
  ctx.drawImage(img, -5, -14);
  if (dir !== 'up') lanternAt(ctx, dir === 'down' ? 5 : 4, -6);
  ctx.restore();
}
function lanternAt(ctx, x, y) {
  rect(ctx, '#1a1020', x, y - 1, 3, 5);
  rect(ctx, '#ffe9a0', x + 1, y, 1, 3);
}

// Digits for elevator signs and floor plaques, 3x5 each.
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
/** Draws a number with its top middle at (x, y). */
export function drawNumber(ctx, n, x, y, color, size = 1) {
  const text = String(n), left = x - Math.round(((text.length * 4 - 1) * size) / 2);
  text.split('').forEach((d, k) => DIGITS[d].split('').forEach((bit, i) => bit === '1' && rect(ctx, color, left + (k * 4 + (i % 3)) * size, y + Math.floor(i / 3) * size, size, size)));
}
/** A little house: the lobby's sign. */
export function drawHouse(ctx, x, y, color) {
  rect(ctx, color, x + 1, y, 1, 1); rect(ctx, color, x, y + 1, 3, 1); rect(ctx, color, x, y + 2, 3, 3); rect(ctx, '#000', x + 1, y + 3, 1, 2);
}
/** A five-pointed sparkle star. */
export function drawStar(ctx, x, y, color) {
  rect(ctx, color, x - 1, y - 3, 3, 7); rect(ctx, color, x - 3, y - 1, 7, 3); rect(ctx, '#fff', x, y - 1, 1, 2);
}
