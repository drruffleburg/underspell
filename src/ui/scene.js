// Everything drawn behind and over a battle: the falling runes, the boss and
// what flies about. The canvases are 320x240 and scaled up, which is what makes
// the pixels chunky.
import { ATTACKS, dissolveBits, drawBits, drawMarks, hitBits } from './attacks.js';
import { bossImages, paintLayer } from './boss-art.js';
import { $, calm } from './dom.js';

const W = 320, H = 240;
const BOSS_Y = 22, BOSS_MIDDLE = 160, BOSS_FOOT = BOSS_Y + 104;

const back = $('#back').getContext('2d'), front = $('#front').getContext('2d');
back.imageSmoothingEnabled = front.imageSmoothingEnabled = false;

// Made-up runes, not letters: stray letters on screen could confuse a speller.
const runes = Array.from({ length: 26 }, () => ({
  x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 9,
  bits: Array.from({ length: 15 }, () => Math.random() < 0.55),
}));

let boss = null, images = {}; // the boss's file and its pictures
let visible = false, face = 'idle', shake = 0;
let dissolving = false, gone = 0; // gone: 0 = fully there, 1 = dissolved
let bits = [], marks = []; // see attacks.js

export async function loadBoss(id, data) {
  images = await bossImages(id, data);
  boss = data;
}
/** Shows the boss whole again, or hides it. Clears whatever was flying. */
export function showBoss(on) {
  visible = on;
  face = 'idle';
  dissolving = false;
  gone = 0;
  bits = [];
  marks = [];
}
/** name: 'idle', 'smug', 'hurt' or 'beaten'. */
export function setFace(name) { face = name; }
export function dissolve() { dissolving = true; }

export function bossHit(power = 1) {
  shake = calm ? 0 : Math.min(10, 4 + power);
  bits.push(...hitBits(power));
}
export function bossAttack() {
  const attack = ATTACKS[boss.attack](boss);
  bits.push(...attack.bits ?? []);
  marks.push(...attack.marks ?? []);
  if (attack.shake) shake = calm ? 0 : attack.shake;
}

// ------------------------------------------------------------- every frame
function drawBoss(dt, t) {
  back.save();
  if (shake > 0.3) back.translate(Math.round(Math.sin(t * 60) * shake), 0);
  shake *= 1 - dt * 5;
  for (const layer of boss.layers) paintLayer(back, images, face, layer, t, BOSS_MIDDLE, BOSS_FOOT);
  back.restore();
  if (!dissolving) return;
  // Black covers it from the top, with crumbs flying off along the edge.
  gone = Math.min(1, gone + dt / 2.2);
  const edge = BOSS_Y - 8 + gone * 118;
  back.fillRect(0, 0, W, edge);
  if (gone < 1) bits.push(...dissolveBits(edge, boss.accent));
}

function drawRunes(dt) {
  back.fillStyle = '#24243a';
  back.globalCompositeOperation = 'lighten';
  for (const r of runes) {
    if (!calm) r.y += r.v * dt;
    if (r.y > H) { r.y = -6; r.x = Math.random() * W; }
    r.bits.forEach((on, i) => on && back.fillRect(Math.round(r.x) + (i % 3), Math.round(r.y) + Math.floor(i / 3), 1, 1));
  }
  back.globalCompositeOperation = 'source-over';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  back.fillStyle = '#000';
  back.fillRect(0, 0, W, H);
  if (visible && boss) drawBoss(dt, now / 1000);
  drawRunes(dt);
  front.clearRect(0, 0, W, H);
  marks = drawMarks(front, marks, dt);
  bits = drawBits(front, bits, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
