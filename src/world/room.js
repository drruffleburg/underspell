// Inside a tower: every floor is a room. Its boss guards the stairs up, the
// stairs down lead back, and an elevator rides to any floor already open.
import { newFollower } from './follower.js';
import { openElevator, openTools, panelKey } from './panels.js';
import { drawKid, H, rect, W } from './pixels.js';
import { BOARD_X, BOSS_X, DOWN_X, drawRoom, EGGS_X, FLOOR_Y, LIFT_X, UP_X } from './room-art.js';
import { DIRECTIONS, drawDarkness, htmlSetter, moveLegs, newWalker, openView, promptHtml, pull, starsHtml } from './view.js';
import { escapeHtml } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const SPEED = 96; // pixels a second
const LEFT_WALL = 14, RIGHT_WALL = 304;

/** Where he comes in. */
const ARRIVE_X = { door: 40, below: 40, above: 262, lift: LIFT_X, boss: BOSS_X - 62, board: BOARD_X - 30, eggs: EGGS_X - 8 };

/** What the box at the bottom says at each spot. */
const PROMPTS = {
  down({ lobby, index, floors }) {
    if (lobby) return { name: 'THE DOOR OUT', note: 'to the Underworld', text: 'Back to the cave.', key: 'Enter: go out' };
    if (index === 0) return { name: 'STAIRS DOWN', note: 'to the lobby', text: 'Back by the door out.', key: '↓ or Enter' };
    return { name: 'STAIRS DOWN', note: `to floor ${index}`, text: escapeHtml(floors[index - 1].name), key: '↓ or Enter' };
  },
  lift: () => ({ name: 'ELEVATOR', note: 'to any open floor', text: 'Skip the stairs.', key: 'Enter: pick a floor' }),
  boss({ boss, floor }) {
    const name = escapeHtml(boss.data.name), floorName = escapeHtml(floor.name);
    if (floor.cleared) return { name, stars: floor.stars, text: `${floorName}: battle again for more stars?`, key: 'Enter: battle' };
    return { name, note: 'guards the stairs', text: floorName, dim: false, key: 'Enter: battle!' };
  },
  gate: ({ boss }) => ({ name: escapeHtml(boss.data.name), note: 'blocks the stairs up', text: 'Win the battle to open the gate.' }),
  board: ({ tower, floors, hasTools }) => ({
    name: escapeHtml(tower.name),
    note: escapeHtml(tower.grade ?? ''),
    text: `${floors.filter((f) => f.cleared).length} of ${floors.length} floors cleared`,
    dim: false,
    key: hasTools ? 'Enter: tower tools' : '',
  }),
  eggs: ({ incubator }) => ({ name: incubator.name, note: incubator.found, text: incubator.text, dim: !incubator.ready, key: 'Enter: look inside' }),
  up: ({ index, floors }) => ({ name: 'STAIRS UP', note: `to floor ${index + 2}`, text: escapeHtml(floors[index + 1].name), key: '↑ or Enter' }),
  top: ({ floor }) => (floor.cleared ? { name: '<span class="gold">TOWER CLEARED!</span>', text: 'The very top. The whole Underworld is down there.' }
    : { name: 'THE TOP', text: 'One last boss, and this trophy shines.' }),
};
const NOTHING_NEAR = '<p class="dim">Walk with ← and →, or tap where to go.</p><p class="dim">Stairs, elevator, boss: walk up and press Enter.<span class="key">Esc: leave</span></p>';

/**
 * One floor of a tower.
 *   tower, index     index -1 is the lobby
 *   floors           [{ name, bossName, open, cleared, stars }]
 *   boss             { data, images }, or null in the lobby
 *   incubator        lobby: { name, found, text, ready, fill, images: { machine, egg } }
 *   pet              the one that follows him, or nothing
 *   arrive           where he comes in: a key of ARRIVE_X
 *   tools, note      [label, action] for the lobby's board, and a line shown over them
 *   onFight(), onEggs(), goFloor(index, arrive), onExit()
 */
export function openRoom(screen, { tower, index, floors, boss, incubator, pet, arrive, tools, note, onFight, onEggs, goFloor, onExit }) {
  const lobby = index < 0, floor = floors[index], top = index === floors.length - 1;
  const open = lobby || floor.cleared; // the way up is open
  const room = { tower, index, floors, floor, boss, incubator, lobby, top, open, hasTools: tools.length > 0 };

  // What he can use, by where he stands, and where a tap on it lands.
  const spots = [
    { id: 'down', x: DOWN_X, reach: 24, tap: [0, 58] },
    { id: 'lift', x: LIFT_X, reach: 18, tap: [62, 106] },
    ...(lobby ? [{ id: 'eggs', x: EGGS_X, reach: 24, tap: [EGGS_X - 32, EGGS_X + 32] }, { id: 'board', x: BOARD_X - 6, reach: 30, tap: [BOARD_X - 28, BOARD_X + 28] }]
      : [{ id: 'boss', x: BOSS_X - 56, reach: 26, tap: [BOSS_X - 60, BOSS_X + 60] }]),
    // A boss still to beat blocks the way.
    ...(open ? [{ id: top ? 'top' : 'up', x: UP_X, reach: top ? 30 : 26, tap: [236, W] }] : []),
  ];
  const farthest = open ? RIGHT_WALL : BOSS_X - 40;

  const me = { ...newWalker(ARRIVE_X[arrive], arrive === 'above' ? 'left' : 'right'), y: FLOOR_Y + 2 };
  const follower = pet && newFollower(pet, me, { behind: 34, scale: 2 });
  let goal = null, useAtGoal = null; // after a tap: where he walks to, and the spot to use there
  let near = null; // the spot he stands at
  let panel = null; // the elevator's buttons or the lobby's tools, while open
  let busy = false; // he is on his way out: nothing more to press
  let fade = 1, leaving = null; // the room fades in, and out before leaving() is called
  let doors = arrive === 'lift' ? 0 : 1; // the elevator's: 0 open, 1 shut

  const root = openView(screen, `
      <header class="room-head"><b>${escapeHtml(tower.name)}</b><span>${lobby ? 'LOBBY' : `FLOOR ${index + 1}`} <span class="dim">of ${floors.length}</span>${floor?.cleared ? `  ${starsHtml(floor.stars)}` : ''}</span></header>
      <div class="prompt box"></div>`, { onKey, onFrame, onTap });
  const setPrompt = htmlSetter(root.querySelector('.prompt'));

  // ----------------------------------------------------------- using things
  function leave(next) {
    busy = true;
    leaving = next;
    sfx.select();
  }
  const uses = {
    down: () => leave(lobby ? onExit : () => goFloor(index - 1, 'above')),
    up: () => leave(() => goFloor(index + 1, 'below')),
    lift: () => { panel = openElevator(root, room, ride); },
    board: () => { if (tools.length) panel = openTools(root, { tower, tools, note }, () => { panel = null; }); },
    boss() {
      busy = true;
      sfx.select();
      onFight();
    },
    eggs() {
      busy = true;
      sfx.select();
      onEggs();
    },
  };
  function use(spot) {
    if (!busy && !panel) uses[spot?.id]?.();
  }
  function closePanel() {
    panel.remove();
    panel = null;
    root.focus({ preventScroll: true });
  }
  /** The elevator's doors slide shut, then he is on another floor. */
  function ride(to) {
    closePanel();
    if (to === index) return;
    busy = true;
    sfx.select();
    doors = 1;
    const shut = setInterval(() => {
      doors = Math.max(0, doors - 0.1);
      if (doors) return;
      clearInterval(shut);
      leaving = () => goFloor(to, 'lift');
    }, 30);
  }

  function onKey(e) {
    if (panel) {
      panelKey(panel, e, closePanel);
      return false;
    }
    const direction = DIRECTIONS[e.key];
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) use(near);
      return false;
    }
    if (direction === 'up' || direction === 'down') { // the stairs, or into the elevator
      e.preventDefault();
      if (near?.id === direction || (direction === 'up' && near?.id === 'lift' && !e.repeat)) use(near);
      return false;
    }
    if (direction) goal = useAtGoal = null;
  }

  /** A tap on a thing walks there and uses it. A tap on the floor just walks there. */
  function onTap(x, y) {
    if (panel || busy) return;
    useAtGoal = (y < FLOOR_Y + 20 && spots.find(({ tap: [from, to] }) => x >= from && x < to)) || null;
    goal = Math.max(LEFT_WALL, Math.min(farthest, useAtGoal?.x ?? x));
  }

  // ----------------------------------------------------------- every frame
  /** Which way he walks: the arrow keys first, then towards a tap. */
  function heading(held) {
    if (panel || busy) return 0;
    const way = pull(held, 'left', 'right');
    if (way || goal === null) return way;
    if (Math.abs(goal - me.x) >= 2) return Math.sign(goal - me.x);
    goal = null;
    if (useAtGoal) {
      near = useAtGoal;
      useAtGoal = null;
      use(near);
    }
    return 0;
  }

  function onFrame(ctx, dt, t, held) {
    const way = heading(held);
    moveLegs(me, way ? dt * 9 : 0);
    if (way) {
      me.x = Math.max(LEFT_WALL, Math.min(farthest, me.x + way * SPEED * dt));
      me.dir = way > 0 ? 'right' : 'left';
    }
    if (!busy) near = spots.find((s) => Math.abs(s.x - me.x) < s.reach) ?? null;

    const lights = [];
    drawRoom(ctx, room, { t, near: near?.id, doors, lights });
    let feet = FLOOR_Y + 2;
    if (leaving && near?.id === 'up') feet -= (1 - fade) * 30; // he climbs, or sinks, with the stairs
    if (leaving && near?.id === 'down' && !lobby) feet += (1 - fade) * 16;
    me.y = feet;
    follower?.update(dt);
    follower?.draw(ctx, t);
    drawKid(ctx, me.x, feet, near?.id === 'lift' && !way ? 'up' : me.dir, me.step, 2);
    lights.push([me.x + 8, feet - 14, 64, '#ffe9a0']); // his lantern
    drawDarkness(ctx, lights, 'rgba(6,3,14,.42)');

    if (arrive === 'lift' && !leaving && doors < 1 && fade < 0.2) doors = Math.min(1, doors + dt * 2.5);
    fade = Math.max(0, Math.min(1, fade + (leaving ? 3 : -3) * dt));
    if (leaving && fade === 1) {
      const next = leaving;
      leaving = null;
      return next();
    }
    if (fade) rect(ctx, `rgba(0,0,0,${fade})`, 0, 0, W, H);

    const atGate = !near && !open && me.x > BOSS_X - 80;
    setPrompt(near || atGate ? promptHtml(PROMPTS[near?.id ?? 'gate'](room)) : NOTHING_NEAR);
  }
}
