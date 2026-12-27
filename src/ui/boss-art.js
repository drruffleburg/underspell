// A boss's pictures and how each layer of them moves, for the battle and for
// the tower rooms.
import { calm } from './dom.js';

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`Missing image: ${src}`));
  img.src = src;
});

export const FACES = ['idle', 'smug', 'hurt', 'beaten'];

const loaded = new Map();
/** A boss's pictures by name ('idle', 'wing'...), loaded once. */
export async function bossImages(id, boss) {
  if (!loaded.has(id)) {
    const names = [...new Set(boss.layers.map((l) => l.image).filter((n) => n !== 'face')), ...FACES];
    const images = await Promise.all(names.map((n) => loadImage(`assets/bosses/${id}/${n}.png`)));
    loaded.set(id, Object.fromEntries(names.map((n, i) => [n, images[i]])));
  }
  return loaded.get(id);
}

const wave = (t, speed, late = 0) => (calm ? 0 : Math.sin(t * speed - late));
/** What a layer's `motion` can be: how far it is from its place at time t, stretched (wide, tall) and turned. */
export const MOTIONS = {
  still: () => ({}),
  bob: (t) => ({ y: wave(t, 2.4) * 2 }),
  bobLate: (t) => ({ y: wave(t, 2.4, 0.6) * 3 }),
  float: (t) => ({ y: wave(t, 1.6) * 5 }),
  hop: (t) => ({ y: -Math.abs(wave(t, 2.6)) * 7 }),
  sway: (t) => ({ x: wave(t, 2.4) * 2, y: (calm ? 0 : Math.cos(t * 2.4)) * 3 }),
  flap: (t) => ({ y: wave(t, 2.4) * 2, wide: 0.92 + wave(t, 5) * 0.08 }),
  squash: (t) => ({ wide: 1 + wave(t, 2.4) * 0.025, tall: 1 - wave(t, 2.4) * 0.035 }),
  wobble: (t) => ({ turn: wave(t, 2.4) * 0.035 }),
};

/** Draws one layer. (cx, foot) is the bottom middle of the 144x104 picture, and face is one of FACES. */
export function paintLayer(ctx, images, face, { image, mirror, motion }, t, cx, foot) {
  const { x = 0, y = 0, wide = 1, tall = 1, turn = 0 } = MOTIONS[motion](t);
  ctx.save();
  ctx.translate(cx + Math.round(x), foot + Math.round(y));
  ctx.rotate(turn);
  ctx.scale(mirror ? -wide : wide, tall);
  ctx.drawImage(images[image === 'face' ? face : image], -72, -104);
  ctx.restore();
}
