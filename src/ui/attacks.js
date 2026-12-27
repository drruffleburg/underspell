// What flies when somebody is hit: `bits` are square particles that fall, and
// `marks` are bigger things that are drawn over the screen and fade.
import { calm } from './dom.js';

const spread = (n) => (Math.random() - 0.5) * 2 * n;
const pickColor = (colors) => colors[Math.floor(Math.random() * colors.length)];
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));

/** Fewer when the player wants less movement. */
const bits = (n, make) => many(calm ? Math.ceil(n / 4) : n, () => ({ life: 1, g: 60, size: 2, ...make() }));

/** The spray when a boss is hit. power grows with the streak. */
export const hitBits = (power) => bits(20 + power * 6, () => ({ x: 160 + spread(24), y: 74 + spread(20), vx: spread(90), vy: spread(80) - 20, color: Math.random() < 0.5 ? '#ffe14a' : '#fff' }));
/** Crumbs along the line a boss is dissolving at. */
export const dissolveBits = (y, accent) => bits(5, () => ({ x: 160 + spread(58), y, vx: spread(14), vy: -20 - Math.random() * 40, g: -25, life: 1.3, color: Math.random() < 0.5 ? accent : '#fff' }));

/** A lightning bolt from the boss down to the bottom of the screen. */
function zigzag(x) {
  const points = [[x, 110]];
  for (let y = 124; y <= 230; y += 14) points.push([x + spread(14), y]);
  return points;
}

const colorsOf = (boss) => boss.attackColors ?? [boss.attackColor ?? '#c9b3f5'];
/** What a boss file's `attack` can be. Each returns { bits, marks, shake }, whichever it has. A mark waits `wait` seconds to show. */
export const ATTACKS = {
  dust: ({ attackColors = ['#c9b3f5', '#8d6fd1', '#ffd84a'] }) => ({
    bits: bits(120, () => ({ x: 160 + spread(60), y: 60 + spread(20), vx: spread(170), vy: 60 + Math.random() * 110, g: 0, life: 1.4, color: pickColor(attackColors) })),
  }),
  rain: (boss) => ({
    bits: bits(90, () => ({ x: Math.random() * 320, y: 100 + spread(10), vx: -15, vy: 160 + Math.random() * 60, g: 0, life: 0.8 + Math.random() * 0.5, tall: 5, color: pickColor(colorsOf(boss)) })),
  }),
  rocks: (boss) => ({
    shake: 5,
    bits: bits(36, () => ({ x: 20 + Math.random() * 280, y: 100 - Math.random() * 40, vx: spread(20), vy: 20, g: 420, life: 1.1, size: 3 + Math.floor(Math.random() * 4), color: pickColor(colorsOf(boss)) })),
  }),
  bubble: (boss) => ({
    marks: many(14, (i) => ({ type: 'bubble', x: 30 + Math.random() * 260, y: 215 + Math.random() * 20, r: 4 + Math.random() * 8, vx: spread(10), life: 1.6, wait: i * 0.05, color: pickColor(colorsOf(boss)) })),
  }),
  notes: (boss) => ({
    marks: many(10, (i) => ({ type: 'note', x: 30 + Math.random() * 260, y: 120 + Math.random() * 80, life: 1.5, wait: i * 0.08, color: pickColor(colorsOf(boss)) })),
  }),
  zap: ({ attackColor: color = '#fff1a0' }) => ({
    marks: many(3, (i) => ({ type: 'zap', points: zigzag(60 + i * 100 + spread(20)), life: 0.9, wait: i * 0.15, color })),
  }),
  ink: ({ attackColor: color = '#1c3fd6' }) => ({
    marks: many(9, (i) => ({ type: 'ink', x: 20 + Math.random() * 280, y: 110 + Math.random() * 100, r: 8 + Math.random() * 18, life: 1.5, wait: i * 0.05, color })),
  }),
  pen: ({ attackColor: color = '#ff3b47' }) => ({
    marks: [{ type: 'pen', from: [70, 118], to: [250, 205], life: 1.3, wait: 0, color }, { type: 'pen', from: [250, 118], to: [70, 205], life: 1.3, wait: 0.2, color }],
  }),
};

/** A thick line of w by h dots, drawn as far as `end` of its `steps`. */
function dotted(ctx, [x0, y0], [x1, y1], steps, w, h, { end = steps, dx = 0 } = {}) {
  for (let i = 0; i <= end; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / steps) + dx, Math.round(y0 + ((y1 - y0) * i) / steps), w, h);
}

/** Moves a mark on by dt seconds and draws it. The fill is already its colour. */
const PAINT = {
  bubble(ctx, m, dt) {
    m.y -= 70 * dt;
    m.x += m.vx * dt;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.fillRect(Math.round(m.x + Math.cos(angle) * m.r), Math.round(m.y + Math.sin(angle) * m.r), 1, 1);
    }
    ctx.fillRect(Math.round(m.x - m.r / 2), Math.round(m.y - m.r / 2), 2, 2);
  },
  note(ctx, m, dt) {
    m.y -= 30 * dt;
    const x = Math.round(m.x + Math.sin(m.life * 6) * 6), y = Math.round(m.y);
    ctx.fillRect(x, y, 5, 4); ctx.fillRect(x + 4, y - 10, 2, 12); ctx.fillRect(x + 5, y - 10, 4, 2);
  },
  zap(ctx, { points }) {
    for (let k = 1; k < points.length; k++) dotted(ctx, points[k - 1], points[k], 14, 3, 2, { dx: -1 });
  },
  /** A splat, with a drip that runs down. */
  ink(ctx, { x, y, r, life }) {
    for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); ctx.fillRect(Math.round(x) - w, Math.round(y + dy), w * 2, 1); }
    ctx.fillRect(Math.round(x) - 2, Math.round(y), 4, Math.round(r + (1.5 - life) * 22));
  },
  /** A stroke that is drawn quickly, end to end. */
  pen: (ctx, { from, to, life }) => dotted(ctx, from, to, 120, 5, 4, { end: 120 * Math.min(1, (1.3 - life) * 6) }),
};

/** Moves and draws the marks, fading at the end. Returns the ones still to be seen. */
export function drawMarks(ctx, marks, dt) {
  for (const m of marks) {
    if ((m.wait -= dt) > 0) continue;
    m.life -= dt;
    if (m.life <= 0) continue;
    ctx.globalAlpha = Math.ceil(Math.min(1, m.life * 2) * 4) / 4;
    ctx.fillStyle = m.color;
    PAINT[m.type](ctx, m, dt);
  }
  ctx.globalAlpha = 1;
  return marks.filter((m) => m.life > 0);
}

/** The same for the bits. */
export function drawBits(ctx, falling, dt) {
  for (const p of falling) {
    p.life -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.tall ?? p.size);
  }
  return falling.filter((p) => p.life > 0);
}
