// What the cave and the tower rooms share: a canvas with word boxes on top, a
// frame loop, the keys, the legs of the walker and the light.
import { H, newCanvas, W } from './pixels.js';
import { starText } from '../ui/dom.js';

/** Arrow keys and WASD. */
export const DIRECTIONS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };

/**
 * Puts a canvas and its word boxes on the screen, runs a frame loop, and
 * returns the element around them. It all stops by itself once another screen
 * replaces this one.
 *   onKey(e)                    a key went down. false: it is used up, so it doesn't walk
 *   onFrame(ctx, dt, t, held)   held: the directions held down
 *   onTap(x, y)                 a click or tap on the canvas, in its own pixels
 */
export function openView(screen, html, { onKey, onFrame, onTap }) {
  screen.innerHTML = `<div class="world" tabindex="-1"><canvas width="${W}" height="${H}"></canvas>${html}</div>`;
  const root = screen.querySelector('.world'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const held = new Set();
  const alive = () => canvas.isConnected && !screen.hidden;
  const down = (e) => {
    if (!alive()) return stop();
    if (e.metaKey || e.ctrlKey || e.altKey || onKey(e) === false) return;
    const direction = DIRECTIONS[e.key];
    if (direction) { e.preventDefault(); held.add(direction); }
  };
  const up = (e) => held.delete(DIRECTIONS[e.key]);
  const letGo = () => held.clear();
  addEventListener('keydown', down, true);
  addEventListener('keyup', up, true);
  addEventListener('blur', letGo);
  function stop() {
    removeEventListener('keydown', down, true);
    removeEventListener('keyup', up, true);
    removeEventListener('blur', letGo);
  }
  root.addEventListener('pointerdown', (e) => {
    if (!alive() || e.target.closest('button, .lift')) return;
    const box = canvas.getBoundingClientRect();
    onTap(((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H);
  });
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
  return root;
}

/** -1, 0 or 1 for a pair of directions: pull(held, 'left', 'right'). */
export const pull = (held, back, forth) => (held.has(forth) ? 1 : 0) - (held.has(back) ? 1 : 0);

/** A walker for drawKid: { x, dir, step }, plus how far through a step he is. */
export const newWalker = (x, dir) => ({ x, dir, step: 0, strides: 0 });
/** Moves his legs. strides: how many steps he takes in this frame, 0 when he stands. */
export function moveLegs(walker, strides) {
  walker.strides += strides;
  walker.step = strides ? 1 + (Math.floor(walker.strides) % 2) : 0;
}

/** Returns a function that sets a box's HTML, but only when it changes: it is called every frame. */
export function htmlSetter(el) {
  let shown = null;
  return (html) => { if (html !== shown) el.innerHTML = shown = html; };
}

export const starsHtml = (n) => `<span class="stars">${starText(n)}</span>`;

/** The words at the bottom: what he stands at with a note or stars beside it, a line about it, and the key that uses it. */
export const promptHtml = ({ name, note = '', stars = null, text, dim = true, key = '' }) => `<p><b>${name}</b>${note && `  <span class="dim">${note}</span>`}${stars === null ? '' : `  ${starsHtml(stars)}`}</p>
  <p${dim ? ' class="dim"' : ''}>${text}${key && `<span class="key">${key}</span>`}</p>`;

const shade = newCanvas(W, H);
/** Darkness with a hole and a soft coloured glow for each light: [x, y, radius, colour]. */
export function drawDarkness(ctx, lights, darkness) {
  const s = shade.getContext('2d');
  s.globalCompositeOperation = 'source-over';
  s.globalAlpha = 1;
  s.clearRect(0, 0, W, H);
  s.fillStyle = darkness;
  s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = 'destination-out';
  const seen = lights.filter(([x, y, r]) => x >= -r && y >= -r && x <= W + r && y <= H + r);
  for (const [x, y, r] of seen) {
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
  for (const [x, y, r, color] of seen) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.8);
    g.addColorStop(0, `${color}30`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}
