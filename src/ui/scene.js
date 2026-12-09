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
export async function loadBoss(id, data) {
  if (!loadedBosses.has(id)) {
    const names = [...new Set(data.layers.map((l) => l.image).filter((n) => n !== 'face')), 'idle', 'smug', 'hurt', 'beaten'];
    const loaded = await Promise.all(names.map((n) => loadImage(`assets/bosses/${id}/${n}.png`)));
    loadedBosses.set(id, Object.fromEntries(names.map((n, i) => [n, loaded[i]])));
  }
  images = loadedBosses.get(id);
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

/** Each boss has its own attack: "dust", "ink" or "pen" in the boss file. */
export function bossAttack() {
  if (boss.attack === 'ink') {
    for (let i = 0; i < 9; i++) marks.push({ type: 'ink', x: 20 + Math.random() * 280, y: 110 + Math.random() * 100, r: 8 + Math.random() * 18, life: 1.5, wait: i * 0.05 });
  } else if (boss.attack === 'pen') {
    marks.push({ type: 'pen', from: [70, 118], to: [250, 205], life: 1.3, wait: 0 }, { type: 'pen', from: [250, 118], to: [70, 205], life: 1.3, wait: 0.2 });
  } else {
    burst(120, () => ({ x: 160 + spread(60), y: 60 + spread(20), vx: spread(170), vy: 60 + Math.random() * 110, g: 0, life: 1.4, color: pickColor(boss.attackColors ?? ['#c9b3f5', '#8d6fd1', '#ffd84a']) }));
  }
}

function drawLayer(layer, t) {
  const img = images[layer.image === 'face' ? face : layer.image];
  const s = calm ? 0 : Math.sin(t * 2.4);
  let x = 0, y = 0, sx = layer.mirror ? -1 : 1, sy = 1;
  if (layer.motion === 'bob') y = s * 2;
  if (layer.motion === 'float') y = (calm ? 0 : Math.sin(t * 1.6)) * 5;
  if (layer.motion === 'bobLate') y = (calm ? 0 : Math.sin(t * 2.4 - 0.6)) * 3;
  if (layer.motion === 'flap') { sx *= 0.92 + (calm ? 0 : Math.sin(t * 5)) * 0.08; y = s * 2; }
  if (layer.motion === 'squash') { sx *= 1 + s * 0.025; sy = 1 - s * 0.035; }
  if (layer.motion === 'sway') { x = s * 2; y = (calm ? 0 : Math.cos(t * 2.4)) * 3; }
  back.save();
  back.translate(BOSS_X + 72 + Math.round(x), BOSS_Y + 104 + Math.round(y));
  back.scale(sx, sy);
  back.drawImage(img, -72, -104);
  back.restore();
}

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
    if (m.type === 'ink') {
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
    front.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  bits = bits.filter((p) => p.life > 0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
