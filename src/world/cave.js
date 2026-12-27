// The Underworld: a small cave to walk around, with every tower standing in it.
// It is a menu you can walk through. Spelling towers stand in the Whispering
// Stacks (west), typing towers in the Clackety Caverns (north-east) and math
// towers in the Counting Garden (south-east). Their insides are in room.js.
import { newFollower } from './follower.js';
import { drawShimmer, paintGround } from './ground.js';
import { areaAt, buildMap, ENTRANCE, MH, MW, TILE, tileKey, tileOf, walkFrom } from './map.js';
import { drawKid, H, W } from './pixels.js';
import { drawThing } from './scenery.js';
import { drawTower } from './towers.js';
import { DIRECTIONS, drawDarkness, htmlSetter, moveLegs, newWalker, openView, promptHtml, pull } from './view.js';
import { calm, escapeHtml, restartAnimation } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const AREAS = {
  hub: ['LANTERN SQUARE', 'The middle of the Underworld'],
  spelling: ['THE WHISPERING STACKS', 'Spelling towers'],
  typing: ['THE CLACKETY CAVERNS', 'Typing towers'],
  math: ['THE COUNTING GARDEN', 'Math towers'],
};
const SPEED = 72; // pixels a second
const TALLEST = 130; // a tower's base can be this far below the screen with its top still showing

const LABELS = { tower: (o) => o.tower.name, board: () => 'WEEKLY WORDS', exit: () => 'UP TO THE SURFACE' };
const PROMPTS = {
  tower: ({ tower, info: { cleared, total } }) => ({
    name: escapeHtml(tower.name),
    note: escapeHtml(tower.grade ?? ''),
    text: cleared >= total ? '<span class="gold">Every floor cleared!</span>' : `${cleared} of ${total} floors cleared`,
    key: 'Enter: go in',
  }),
  board: () => ({ name: 'WEEKLY WORDS', note: "This week's spelling list", text: 'A board of word battles, one for every week.', key: 'Enter: read it' }),
  exit: () => ({ name: 'STAIRS UP', note: 'Back to the title screen', text: 'Daylight, far above.', key: 'Enter: climb out' }),
};
const NOTHING_NEAR = `<p class="dim">Walk with the arrow keys, or tap where to go.</p><p class="dim">Walk up to a tower's door and press Enter.<span class="key">Esc: leave</span></p>`;

let map = null, ground = null; // made on the first visit, and the same every time

/**
 * towers: [{ tower, cleared, total }]. at: a tower's id or 'board' to stand
 * outside it, or nothing for the stairs from the surface. pet: the one that
 * follows him, or nothing.
 */
export function openWorld(screen, { towers, at, pet, onTower, onBoard, onLeave }) {
  map ??= buildMap(towers.map((t) => t.tower));
  ground ??= paintGround(map);
  const objects = map.objects.map((o) => ({ ...o, info: towers.find((t) => t.tower === o.tower) }));
  const places = [...objects.filter((o) => o.door), { kind: 'exit', door: ENTRANCE }]; // what he can go into

  const from = places.find((o) => (o.kind === 'tower' ? o.tower.id : o.kind) === at);
  const me = { ...newWalker(ENTRANCE.x, 'down'), y: ENTRANCE.y + TILE, ...(from && { x: from.door.x, y: from.door.y + 6 }) };
  const follower = pet && newFollower(pet, me);
  let route = [], routeEnd = null; // the steps left after a tap, and the place to go into at the end
  let near = null; // the place he stands at
  let entered = false; // he went into one: another screen is on its way
  let area = '';

  const root = openView(screen, `
      <div class="place"><b></b><span></span></div>
      <div class="tag" hidden></div>
      <div class="prompt box"></div>`, { onKey, onFrame, onTap });
  const banner = root.querySelector('.place'), tag = root.querySelector('.tag'), setPrompt = htmlSetter(root.querySelector('.prompt'));

  function enter(place) {
    if (entered || !place) return;
    entered = true;
    sfx.select();
    if (place.kind === 'tower') onTower(place.tower);
    else if (place.kind === 'board') onBoard();
    else onLeave();
  }

  // ----------------------------------------------------------- walking
  const isRock = (x, y) => map.solid(...tileOf({ x, y }));
  const isFree = (x, y) => ![-4, 4].some((dx) => isRock(x + dx, y - 3) || isRock(x + dx, y));

  function onKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) enter(near);
      return false;
    }
    if (DIRECTIONS[e.key]) route = [];
  }

  /** The way over the tiles to a point, or null if there is none. */
  function routeTo(goal) {
    const before = walkFrom(tileOf({ x: me.x, y: me.y - 2 }), map.solid);
    if (!before.has(tileKey(tileOf(goal)))) return null;
    const steps = [goal];
    for (let tile = tileOf(goal); tile; tile = before.get(tileKey(tile))) steps.unshift({ x: tile[0] * TILE + 8, y: tile[1] * TILE + 11 });
    return steps.slice(1); // he is already on the first
  }

  /** A tap on a tower, the board or the stairs walks there and goes in. */
  function onTap(tapX, tapY) {
    const cam = camera(), x = tapX + cam.x, y = tapY + cam.y;
    const place = places.find((o) => (o.kind === 'tower' ? x >= o.x && x < o.x + 32 && y > o.base - 110 && y < o.base + 14
      : Math.abs(x - o.door.x) < 14 && y > o.door.y - 30 && y < o.door.y + 10));
    const steps = routeTo(place ? { x: place.door.x, y: place.door.y + 2 } : { x, y });
    if (steps) [route, routeEnd] = [steps, place];
  }

  function followRoute() {
    const [next] = route, dx = next.x - me.x, dy = next.y - me.y, far = Math.hypot(dx, dy);
    if (far >= 2) return [dx / far, dy / far];
    route.shift();
    if (!route.length && routeEnd) {
      me.dir = 'up';
      enter(routeEnd);
      routeEnd = null;
    }
    return [0, 0];
  }

  /** Arrow keys first, then the route from a tap. */
  function walk(dt, held) {
    let dx = pull(held, 'left', 'right'), dy = pull(held, 'up', 'down');
    if (!dx && !dy && route.length) [dx, dy] = followRoute();
    const moving = (dx || dy) && !entered;
    moveLegs(me, moving ? dt * 8 : 0);
    if (!moving) return;
    const step = (SPEED * dt) / Math.hypot(dx, dy);
    if (isFree(me.x + dx * step, me.y)) me.x += dx * step;
    if (isFree(me.x, me.y + dy * step)) me.y += dy * step;
    if (Math.abs(dx) > Math.abs(dy)) me.dir = dx > 0 ? 'right' : 'left';
    else me.dir = dy > 0 ? 'down' : 'up';
  }

  // ----------------------------------------------------------- drawing
  /** The top left of what shows. The words cover the bottom of the screen, so it can go a little past the map. */
  const camera = () => ({
    x: Math.round(Math.max(0, Math.min(MW * TILE - W, me.x - W / 2))),
    y: Math.round(Math.max(0, Math.min(MH * TILE - H + 36, me.y - H / 2 + 10))),
  });

  function draw(ctx, cam, t) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(ground, -cam.x, -cam.y);
    drawShimmer(ctx, map, cam, W, H, t);

    const lights = [[20 * TILE, 4 * TILE + 6, 34, '#fff3c0']]; // daylight down the stairs
    const showing = objects.filter((o) => o.x > cam.x - 60 && o.x < cam.x + W + 60 && o.base > cam.y - 10 && o.base < cam.y + H + TALLEST);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    const walkers = [{ kind: 'me', base: me.y }, ...(follower ? [{ kind: 'pet', base: follower.y }] : [])];
    for (const o of [...showing, ...walkers].sort((a, b) => a.base - b.base)) {
      if (o.kind === 'me') drawKid(ctx, me.x, me.y, me.dir, me.step);
      else if (o.kind === 'pet') follower.draw(ctx, t);
      else if (o.kind === 'tower') {
        o.top = drawTower(ctx, o, o.info, t, lights);
        lights.push([o.door.x, o.door.y - 8, o.near ? 26 : 16, '#ffcf6b']);
      } else drawThing(ctx, o, t, lights);
    }
    ctx.restore();
    lights.push([me.x + 4, me.y - 8, 58 + (calm ? 0 : Math.sin(t * 7) * 2), '#ffe9a0']); // his lantern
    drawDarkness(ctx, lights.map(([x, y, r, color]) => [x - cam.x, y - cam.y, r, color]), 'rgba(4,2,12,.8)');
  }

  /** The area's name when it changes, a tag over the place he stands at, and what he can do there. */
  function showWords(cam) {
    const now = areaAt(...tileOf(me));
    if (now !== area) {
      area = now;
      [banner.querySelector('b').textContent, banner.querySelector('span').textContent] = AREAS[area];
      restartAnimation(banner, 'show');
    }
    tag.hidden = !near;
    setPrompt(near ? promptHtml({ ...PROMPTS[near.kind](near), dim: false }) : NOTHING_NEAR);
    if (!near) return;
    tag.textContent = LABELS[near.kind](near);
    const top = near.kind === 'tower' ? near.top - 12 : near.door.y - 44;
    tag.style.left = `${(near.door.x - cam.x) * 2}px`;
    tag.style.top = `${Math.max(4, (top - cam.y) * 2)}px`;
  }

  function onFrame(ctx, dt, t, held) {
    walk(dt, held);
    follower?.update(dt);
    near = places.find((o) => Math.hypot(o.door.x - me.x, o.door.y - me.y) < 13) ?? null;
    for (const o of places) o.near = o === near;
    const cam = camera();
    draw(ctx, cam, t);
    showWords(cam);
  }
}
