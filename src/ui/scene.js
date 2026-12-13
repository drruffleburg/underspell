// Everything drawn in pixels: the falling runes, the boss and the attack effects.
// The canvases are 320x240 and scaled up, which is what makes the pixels chunky.
const W = 320, H = 240, BOSS_X = 88, BOSS_Y = 22;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const back = document.querySelector('#back').getContext('2d');
const front = document.querySelector('#front').getContext('2d');
back.imageSmoothingEnabled = front.imageSmoothingEnabled = false;

// Made-up runes, not letters: stray letters on screen could confuse a speller.
const runes = Array.from({ length: 26 }, () => ({
  x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 9,
  bits: Array.from({ length: 15 }, () => Math.random() < 0.55),
}));

let boss = null;
let images = {};
let face = 'idle';
let shake = 0;
let gone = 0; // 0 = boss fully there, 1 = dissolved
let dissolving = false;
let bits = []; // particles
let marks = []; // ink splats and pen strokes

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`Missing image: ${src}`));
  img.src = src;
});

const loadedBosses = new Map();
/** A boss's pictures by name ('idle', 'wing'...), loaded once. */
export async function bossImages(id, data) {
  if (!loadedBosses.has(id)) {
    const names = [...new Set(data.layers.map((l) => l.image).filter((n) => n !== 'face')), 'idle', 'smug', 'hurt', 'beaten'];
    const loaded = await Promise.all(names.map((n) => loadImage(`assets/bosses/${id}/${n}.png`)));
    loadedBosses.set(id, Object.fromEntries(names.map((n, i) => [n, loaded[i]])));
  }
  return loadedBosses.get(id);
}
export async function loadBoss(id, data) {
  images = await bossImages(id, data);
  boss = data;
}

let visible = false;
export function showBoss(on) { visible = on; face = 'idle'; gone = 0; dissolving = false; bits = []; marks = []; }
export function setFace(name) { face = name; }
export function dissolve() { dissolving = true; }

const burst = (n, make) => { for (let i = 0; i < (calm ? n / 4 : n); i++) bits.push({ life: 1, g: 60, size: 2, ...make(i) }); };
const pickColor = (colors) => colors[Math.floor(Math.random() * colors.length)];
const spread = (n) => (Math.random() - 0.5) * 2 * n;

export function bossHit(power = 1) {
  shake = calm ? 0 : Math.min(10, 4 + power);
  burst(20 + power * 6, () => ({ x: 160 + spread(24), y: 74 + spread(20), vx: spread(90), vy: spread(80) - 20, color: Math.random() < 0.5 ? '#ffe14a' : '#fff' }));
}

/** Each boss has its own attack in the boss file: dust, ink, pen, bubble, rain, rocks, notes or zap. */
export function bossAttack() {
  const colors = boss.attackColors ?? [boss.attackColor ?? '#c9b3f5'];
  if (boss.attack === 'bubble') {
    for (let i = 0; i < 14; i++) marks.push({ type: 'bubble', x: 30 + Math.random() * 260, y: 215 + Math.random() * 20, r: 4 + Math.random() * 8, vx: spread(10), life: 1.6, wait: i * 0.05, color: pickColor(colors) });
  } else if (boss.attack === 'rain') {
    burst(90, () => ({ x: Math.random() * 320, y: 100 + spread(10), vx: -15, vy: 160 + Math.random() * 60, g: 0, life: 0.8 + Math.random() * 0.5, size: 2, tall: 5, color: pickColor(colors) }));
  } else if (boss.attack === 'rocks') {
    shake = calm ? 0 : 5;
    burst(36, () => ({ x: 20 + Math.random() * 280, y: 100 - Math.random() * 40, vx: spread(20), vy: 20, g: 420, life: 1.1, size: 3 + Math.floor(Math.random() * 4), color: pickColor(colors) }));
  } else if (boss.attack === 'notes') {
    for (let i = 0; i < 10; i++) marks.push({ type: 'note', x: 30 + Math.random() * 260, y: 120 + Math.random() * 80, life: 1.5, wait: i * 0.08, color: pickColor(colors) });
  } else if (boss.attack === 'zap') {
    for (let i = 0; i < 3; i++) { const x = 60 + i * 100 + spread(20); marks.push({ type: 'zap', points: zigzag(x), life: 0.9, wait: i * 0.15 }); }
  } else if (boss.attack === 'ink') {
    for (let i = 0; i < 9; i++) marks.push({ type: 'ink', x: 20 + Math.random() * 280, y: 110 + Math.random() * 100, r: 8 + Math.random() * 18, life: 1.5, wait: i * 0.05 });
  } else if (boss.attack === 'pen') {
    marks.push({ type: 'pen', from: [70, 118], to: [250, 205], life: 1.3, wait: 0 }, { type: 'pen', from: [250, 118], to: [70, 205], life: 1.3, wait: 0.2 });
  } else {
    burst(120, () => ({ x: 160 + spread(60), y: 60 + spread(20), vx: spread(170), vy: 60 + Math.random() * 110, g: 0, life: 1.4, color: pickColor(boss.attackColors ?? ['#c9b3f5', '#8d6fd1', '#ffd84a']) }));
  }
}

/** A lightning bolt from the boss down to the bottom of the screen. */
function zigzag(x) {
  const points = [[x, 110]];
  for (let y = 124; y <= 230; y += 14) points.push([x + spread(14), y]);
  return points;
}

/**
 * Draws one layer of a boss, moving as its layer says. (cx, foot) is the
 * bottom middle of the 144x104 picture. Also used for bosses in tower rooms.
 */
export function paintLayer(ctx, pictures, faceName, layer, t, cx, foot) {
  const img = pictures[layer.image === 'face' ? faceName : layer.image];
  const s = calm ? 0 : Math.sin(t * 2.4);
  let x = 0, y = 0, sx = layer.mirror ? -1 : 1, sy = 1;
  if (layer.motion === 'bob') y = s * 2;
  if (layer.motion === 'float') y = (calm ? 0 : Math.sin(t * 1.6)) * 5;
  if (layer.motion === 'bobLate') y = (calm ? 0 : Math.sin(t * 2.4 - 0.6)) * 3;
  if (layer.motion === 'flap') { sx *= 0.92 + (calm ? 0 : Math.sin(t * 5)) * 0.08; y = s * 2; }
  if (layer.motion === 'squash') { sx *= 1 + s * 0.025; sy = 1 - s * 0.035; }
  if (layer.motion === 'sway') { x = s * 2; y = (calm ? 0 : Math.cos(t * 2.4)) * 3; }
  if (layer.motion === 'hop') y = -Math.abs(calm ? 0 : Math.sin(t * 2.6)) * 7;
  let turn = 0;
  if (layer.motion === 'wobble') turn = s * 0.035;
  ctx.save();
  ctx.translate(cx + Math.round(x), foot + Math.round(y));
  ctx.rotate(turn);
  ctx.scale(sx, sy);
  ctx.drawImage(img, -72, -104);
  ctx.restore();
}
const drawLayer = (layer, t) => paintLayer(back, images, face, layer, t, BOSS_X + 72, BOSS_Y + 104);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  back.fillStyle = '#000';
  back.fillRect(0, 0, W, H);

  if (visible && boss) {
    back.save();
    if (shake > 0.3) back.translate(Math.round(Math.sin(t * 60) * shake), 0);
    shake *= 1 - dt * 5;
    for (const layer of boss.layers) drawLayer(layer, t);
    back.restore();
    if (dissolving) {
      gone = Math.min(1, gone + dt / 2.2);
      const edge = BOSS_Y - 8 + gone * 118;
      back.fillRect(0, 0, W, edge);
      if (gone < 1) burst(5, () => ({ x: 160 + spread(58), y: edge, vx: spread(14), vy: -20 - Math.random() * 40, g: -25, life: 1.3, color: Math.random() < 0.5 ? boss.accent : '#fff' }));
    }
  }

  back.fillStyle = '#24243a';
  back.globalCompositeOperation = 'lighten';
  for (const r of runes) {
    if (!calm) r.y += r.v * dt;
    if (r.y > H) { r.y = -6; r.x = Math.random() * W; }
    r.bits.forEach((on, i) => on && back.fillRect(Math.round(r.x) + (i % 3), Math.round(r.y) + Math.floor(i / 3), 1, 1));
  }
  back.globalCompositeOperation = 'source-over';

  front.clearRect(0, 0, W, H);
  for (const m of marks) {
    if ((m.wait -= dt) > 0) continue;
    m.life -= dt;
    const a = Math.min(1, m.life * 2);
    if (a <= 0) continue;
    front.globalAlpha = Math.ceil(a * 4) / 4;
    if (m.type === 'bubble') {
      m.y -= 70 * dt; m.x += m.vx * dt;
      front.fillStyle = m.color;
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; front.fillRect(Math.round(m.x + Math.cos(a) * m.r), Math.round(m.y + Math.sin(a) * m.r), 1, 1); }
      front.fillRect(Math.round(m.x - m.r / 2), Math.round(m.y - m.r / 2), 2, 2);
    } else if (m.type === 'note') {
      m.y -= 30 * dt;
      const x = Math.round(m.x + Math.sin(m.life * 6) * 6), y = Math.round(m.y);
      front.fillStyle = m.color;
      front.fillRect(x, y, 5, 4); front.fillRect(x + 4, y - 10, 2, 12); front.fillRect(x + 5, y - 10, 4, 2);
    } else if (m.type === 'zap') {
      front.fillStyle = boss.attackColor ?? '#fff1a0';
      for (let k = 1; k < m.points.length; k++) {
        const [x0, y0] = m.points[k - 1], [x1, y1] = m.points[k];
        for (let i = 0; i <= 14; i++) front.fillRect(Math.round(x0 + ((x1 - x0) * i) / 14) - 1, Math.round(y0 + ((y1 - y0) * i) / 14), 3, 2);
      }
    } else if (m.type === 'ink') {
      front.fillStyle = boss.attackColor ?? '#1c3fd6';
      for (let y = -m.r; y <= m.r; y++) { const w = Math.round(Math.sqrt(m.r * m.r - y * y)); front.fillRect(Math.round(m.x) - w, Math.round(m.y + y), w * 2, 1); }
      front.fillRect(Math.round(m.x) - 2, Math.round(m.y), 4, Math.round(m.r + (1.5 - m.life) * 22));
    } else {
      front.fillStyle = boss.attackColor ?? '#ff3b47';
      const grown = Math.min(1, (1.3 - m.life) * 6);
      for (let i = 0; i <= 120 * grown; i++) front.fillRect(Math.round(m.from[0] + ((m.to[0] - m.from[0]) * i) / 120), Math.round(m.from[1] + ((m.to[1] - m.from[1]) * i) / 120), 5, 4);
    }
  }
  front.globalAlpha = 1;
  marks = marks.filter((m) => m.life > 0);
  for (const p of bits) {
    p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    front.fillStyle = p.color;
    front.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.tall ?? p.size);
  }
  bits = bits.filter((p) => p.life > 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
