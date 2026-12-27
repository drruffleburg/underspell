// The Undermon that follows him, in the cave and inside the towers. It walks
// where he walked, a little behind, and leaves a trail in the colours of its types.
import { rect } from './pixels.js';
import { calm } from '../ui/dom.js';

const CELL = 16; // walk.png holds two steps, each 16x16, facing right
const FAR = 200; // points of his path to remember, one for each pixel or so he walks

/** How the bits of a trail move: [sideways, down], in pixels a second. */
const TRAILS = { rise: () => [Math.random() * 6 - 3, -14], fall: () => [Math.random() * 10 - 5, 9], spark: () => [Math.random() * 24 - 12, Math.random() * 16 - 12] };
const TRAIL_LIFE = 0.7; // seconds
const STEPS_BETWEEN = 7; // pixels it walks for each bit it leaves

/**
 * pet: from the catalog. me: the walker it follows, { x, y, dir } with its feet at (x, y).
 * behind: how far back it keeps. scale: 1 in the cave, 2 inside a tower.
 */
export function newFollower(pet, me, { behind = 15, scale = 1 } = {}) {
  const img = Object.assign(new Image(), { src: `assets/pets/${pet.id}/walk.png` });
  const back = { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }[me.dir] ?? [-1, 0];
  let path = [{ x: me.x, y: me.y }]; // where he has been, newest first
  const it = { x: me.x + back[0] * behind, y: me.y + back[1] * 6, left: me.dir === 'left', walked: 0, bits: [], sinceBit: 0 };

  /** Moves it along his path. Call it once a frame, after he has moved. */
  function update(dt) {
    const last = path[0], moved = Math.hypot(me.x - last.x, me.y - last.y);
    if (moved >= 1) path = [{ x: me.x, y: me.y }, ...path].slice(0, FAR);
    // The point on his path that is `behind` pixels back.
    let far = Math.hypot(me.x - path[0].x, me.y - path[0].y), goal = null;
    for (let i = 1; i < path.length && !goal; i++) {
      far += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
      if (far >= behind) goal = path[i];
    }
    it.moving = false;
    if (goal) {
      const dx = goal.x - it.x, dy = goal.y - it.y, away = Math.hypot(dx, dy);
      if (away > 0.75) {
        const step = Math.min(away, Math.max(60 * scale, away * 6) * dt);
        it.x += (dx / away) * step;
        it.y += (dy / away) * step;
        if (Math.abs(dx) > 0.3) it.left = dx < 0;
        it.walked += step / scale;
        it.sinceBit += step / scale;
        it.moving = true;
      }
    }
    if (!it.moving && Math.abs(me.x - it.x) > 4) it.left = me.x < it.x; // it stands looking at him
    for (const bit of it.bits) { bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.age += dt; }
    it.bits = it.bits.filter((bit) => bit.age < TRAIL_LIFE);
    if (calm || it.sinceBit < STEPS_BETWEEN) return;
    it.sinceBit = 0;
    const type = pet.types[Math.floor(Math.random() * pet.types.length)], [vx, vy] = TRAILS[type.trail]();
    it.bits.push({ x: it.x + (Math.random() * 8 - 4) * scale, y: it.y - (2 + Math.random() * 6) * scale, vx: vx * scale, vy: vy * scale, age: 0, color: type.colors[Math.random() < 0.5 ? 0 : 2] });
  }

  function draw(ctx, t) {
    for (const bit of it.bits) {
      const size = (bit.age < TRAIL_LIFE / 2 ? 2 : 1) * scale;
      rect(ctx, bit.color, bit.x, bit.y, size, size);
    }
    if (!img.complete || !img.naturalWidth) return;
    const step = it.moving ? Math.floor(it.walked / 6) % 2 : 0;
    // Floaters drift up and down, and hoppers leave the ground at every step.
    const lift = pet.moves === 'float' ? 3 + (calm ? 0 : Math.round(Math.sin(t * 3))) : pet.moves === 'hop' && it.moving && !calm ? Math.round(Math.abs(Math.sin((it.walked / 12) * Math.PI)) * 4) : 0;
    ctx.save();
    ctx.translate(Math.round(it.x), Math.round(it.y));
    ctx.scale(it.left ? -scale : scale, scale);
    rect(ctx, 'rgba(0,0,0,.35)', -5, -1, 10, 2);
    ctx.drawImage(img, step * CELL, 0, CELL, CELL, -CELL / 2, -CELL + 1 - lift, CELL, CELL);
    ctx.restore();
  }

  return { update, draw, get y() { return it.y; }, get x() { return it.x; } };
}
