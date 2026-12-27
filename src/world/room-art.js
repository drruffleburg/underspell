// Draws one floor of a tower: the stairs down (or the door out) on the left,
// then the elevator, the boss (or the lobby's board), and the way up.
//
// `room` is what stays the same while he is in it: { tower, index, floors,
// floor, boss, incubator, lobby, top, open, hasTools }, made in room.js. `now` is this
// moment: { t, near, doors, lights }: what he stands at, how far the elevator
// is shut (1 to 0), and the lights to add to.
import { BOOKS, drawHouse, drawNumber, H, rect, W } from './pixels.js';
import { towerColor } from './towers.js';
import { paintLayer } from '../ui/boss-art.js';
import { calm } from '../ui/dom.js';

/** The top of the floor, and where things stand along it. */
export const FLOOR_Y = 172;
export const DOWN_X = 30, LIFT_X = 84, BOSS_X = 186, UP_X = 280;
/** In the lobby only. */
export const EGGS_X = 147, BOARD_X = 208;

const LOOKS = {
  spelling: { wall: '#2b2140', brick: '#362a50', trim: '#4a3a6a', floor: ['#5a3c26', '#3f2919'] },
  typing: { wall: '#1a263c', brick: '#22324e', trim: '#34476a', floor: ['#3a3f52', '#2a2e3e'] },
  math: { wall: '#1a3024', brick: '#22402f', trim: '#365a44', floor: ['#5a4a2a', '#3f3319'] },
};

export function drawRoom(ctx, room, now) {
  const look = LOOKS[room.tower.kind];
  drawWalls(ctx, look);
  DECOR[room.tower.kind](ctx, room);
  drawBannersAndTorches(ctx, room, look, now);
  drawPlaque(ctx, room);
  if (room.lobby) drawDoorOut(ctx, now);
  else drawStairsDown(ctx);
  drawElevator(ctx, room, now);
  if (room.top) drawTheTop(ctx, room, now);
  else drawStairsUp(ctx);
  if (!room.top && !room.open) drawGate(ctx);
  if (room.lobby) {
    drawBoard(ctx, room, now);
    drawIncubator(ctx, room, now);
  } else drawBoss(ctx, room, now);
}

function drawWalls(ctx, look) {
  rect(ctx, look.wall, 0, 0, W, H);
  for (let y = 22, row = 0; y < FLOOR_Y; y += 10, row++) {
    rect(ctx, look.brick, 0, y, W, 1);
    for (let x = (row % 2) * 10; x < W; x += 20) rect(ctx, look.brick, x, y, 1, 10);
  }
  // Ceiling beams.
  rect(ctx, '#100c18', 0, 0, W, 22);
  for (let x = 6; x < W; x += 40) rect(ctx, '#2a1c14', x, 14, 10, 8);
  rect(ctx, look.trim, 0, 20, W, 2);
  // Floor and skirting.
  rect(ctx, look.trim, 0, FLOOR_Y - 4, W, 4);
  rect(ctx, look.floor[0], 0, FLOOR_Y, W, 26);
  for (let y = FLOOR_Y + 6; y < FLOOR_Y + 26; y += 6) rect(ctx, look.floor[1], 0, y, W, 1);
  for (let x = 0, k = 0; x < W; x += 24, k++) rect(ctx, look.floor[1], x + (k % 2) * 12, FLOOR_Y, 1, 26);
  rect(ctx, '#000', 0, FLOOR_Y + 26, W, H);
}

// ------------------------------------------------------------- what hangs on the back wall
const DECOR = {
  /** Two bookcases. */
  spelling(ctx, { index }) {
    for (const sx of [118, 252]) {
      rect(ctx, '#3a2414', sx - 14, 60, 28, 50);
      for (let s = 0; s < 4; s++) {
        rect(ctx, '#1e120a', sx - 12, 62 + s * 12, 24, 10);
        for (let b = 0; b < 7; b++) rect(ctx, BOOKS[(b * 2 + s + index) % BOOKS.length], sx - 12 + b * 3 + (b > 3 ? 1 : 0), 63 + s * 12 + (b % 3 === 2 ? 2 : 0), 2, b % 3 === 2 ? 7 : 9);
      }
    }
  },
  /** Big keycaps. */
  typing(ctx, { tower }) {
    const [side, face] = tower.id === 'tenkey' ? ['#3b3b58', '#55557c'] : ['#b4b4c8', '#e8e8f2'];
    for (let k = 0; k < 6; k++) {
      const kx = 112 + (k % 3) * 18 + (k > 2 ? 108 : 0), ky = 70 + (k % 2) * 16;
      rect(ctx, '#111019', kx - 1, ky - 1, 16, 14);
      rect(ctx, side, kx, ky, 14, 12);
      rect(ctx, face, kx + 2, ky + 1, 10, 8);
    }
    rect(ctx, '#0e1626', 104, 120, 4, FLOOR_Y - 124); rect(ctx, '#0e1626', 104, 120, 30, 3);
  },
  /** Chalkboards with a dot array, a number line and a ten-frame, no letters. */
  math(ctx, { index }) {
    const n = Math.max(0, index);
    rect(ctx, '#3a2414', 108, 56, 52, 40); rect(ctx, '#1f3a2a', 110, 58, 48, 36);
    const rows = 2 + (n % 4), cols = 3 + (n % 5);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) rect(ctx, '#e8f0e8', 114 + x * 5, 62 + y * 5, 2, 2);
    rect(ctx, '#e8f0e8', 114, 86, 40, 1);
    for (let x = 0; x <= 40; x += 8) rect(ctx, '#e8f0e8', 114 + x, 84, 1, 5);
    rect(ctx, '#3a2414', 216, 56, 52, 40); rect(ctx, '#1f3a2a', 218, 58, 48, 36);
    for (let k = 0; k < 10; k++) rect(ctx, k < 5 ? '#ffd84a' : '#e8f0e8', 222 + (k % 5) * 8, 64 + Math.floor(k / 5) * 8, 5, 5);
    drawNumber(ctx, 10, 236, 84, '#e8f0e8');
  },
};

/** Banners in the tower's colour. */
function drawBannersAndTorches(ctx, { tower }, look, { t, lights }) {
  for (const bx of [146, 226]) {
    rect(ctx, '#2a2238', bx - 1, 26, 12, 2);
    rect(ctx, towerColor(tower), bx, 28, 10, 22);
    rect(ctx, look.wall, bx + 3, 46, 4, 4); rect(ctx, look.wall, bx + 4, 45, 2, 1);
    rect(ctx, 'rgba(0,0,0,.25)', bx + 6, 28, 4, 18);
  }
  for (const tx of [112, 260]) {
    const f = calm ? 0 : Math.round(Math.sin(t * 11 + tx) * 1);
    rect(ctx, '#3a2414', tx - 1, 118, 3, 10); rect(ctx, '#2a1c14', tx - 3, 116, 7, 3);
    rect(ctx, '#ff8a3a', tx - 2, 110 + f, 5, 6); rect(ctx, '#ffd84a', tx - 1, 112 + f, 3, 4);
    lights.push([tx, 112, 48 + f * 2, '#ffb060']);
  }
}

/** The floor's number, or a house for the lobby. */
function drawPlaque(ctx, { lobby, index }) {
  rect(ctx, '#2a1c14', 172, 26, 30, 20); rect(ctx, '#b08a4a', 173, 27, 28, 18); rect(ctx, '#7a5a2a', 174, 28, 26, 16);
  if (lobby) drawHouse(ctx, 185, 30, '#ffe9a0');
  else drawNumber(ctx, index + 1, 187, 31, '#ffe9a0', 2);
}

// ------------------------------------------------------------- the ways out
/** The lobby's door, with daylight behind it. */
function drawDoorOut(ctx, { lights }) {
  rect(ctx, '#3a2414', 10, 96, 40, FLOOR_Y - 96);
  rect(ctx, '#ffe9a0', 14, 100, 32, FLOOR_Y - 100);
  rect(ctx, '#bfe0ff', 14, 100, 32, 40);
  rect(ctx, '#1a3a24', 14, 140, 32, FLOOR_Y - 140);
  rect(ctx, '#3a2414', 29, 100, 2, FLOOR_Y - 100);
  lights.push([30, 140, 60, '#fff3c0']);
}

/** A stairwell going down through the floor, with an arrow over it. */
function drawStairsDown(ctx) {
  rect(ctx, '#05030a', 6, FLOOR_Y - 2, 50, 28);
  for (let k = 0; k < 4; k++) rect(ctx, k % 2 ? '#4a3a5a' : '#5e4c72', 50 - k * 12, FLOOR_Y + k * 6, 12, 4);
  rect(ctx, '#7a5634', 4, FLOOR_Y - 22, 2, 22); rect(ctx, '#7a5634', 56, FLOOR_Y - 22, 2, 22); rect(ctx, '#a07444', 4, FLOOR_Y - 24, 54, 2);
  rect(ctx, '#ffe9a0', 28, FLOOR_Y - 46, 4, 8); rect(ctx, '#ffe9a0', 25, FLOOR_Y - 38, 10, 2); rect(ctx, '#ffe9a0', 27, FLOOR_Y - 36, 6, 2); rect(ctx, '#ffe9a0', 29, FLOOR_Y - 34, 2, 2);
}

/** A brass frame, two doors that slide, and a floor sign above. */
function drawElevator(ctx, { lobby, index }, { near, doors, lights }) {
  rect(ctx, '#5a4420', LIFT_X - 22, 88, 44, FLOOR_Y - 88);
  rect(ctx, '#c89a4a', LIFT_X - 20, 90, 40, FLOOR_Y - 90);
  rect(ctx, '#16101e', LIFT_X - 17, 104, 34, FLOOR_Y - 104);
  const gap = Math.round((1 - doors) * 15);
  rect(ctx, '#ffe9a0', LIFT_X - gap, 104, gap * 2, FLOOR_Y - 104);
  rect(ctx, '#8a7a9a', LIFT_X - 17, 104, 17 - gap, FLOOR_Y - 104);
  rect(ctx, '#a898b8', LIFT_X - 17, 104, 2, FLOOR_Y - 104);
  rect(ctx, '#8a7a9a', LIFT_X + gap, 104, 17 - gap, FLOOR_Y - 104);
  rect(ctx, '#6a5a7a', LIFT_X - 1 - gap, 104, 1, FLOOR_Y - 104); rect(ctx, '#6a5a7a', LIFT_X + gap, 104, 1, FLOOR_Y - 104);
  rect(ctx, '#16101e', LIFT_X - 10, 92, 20, 10);
  if (lobby) drawHouse(ctx, LIFT_X - 1, 94, '#ff8a3a');
  else drawNumber(ctx, index + 1, LIFT_X, 94, '#ff8a3a');
  rect(ctx, '#2a1c14', LIFT_X + 24, 124, 6, 12); rect(ctx, near === 'lift' ? '#ffe14a' : '#ff8a3a', LIFT_X + 26, 126, 2, 3); rect(ctx, '#ff8a3a', LIFT_X + 26, 131, 2, 3);
  if (gap > 2) lights.push([LIFT_X, 140, 30, '#ffe9a0']);
}

/** Stairs up to the next floor, with an arrow over them. */
function drawStairsUp(ctx) {
  for (let k = 0; k < 10; k++) {
    const sx = 244 + k * 8, sy = FLOOR_Y - (k + 1) * 13;
    rect(ctx, '#4a3a5a', sx, sy, W - sx, 13);
    rect(ctx, '#6e5a86', sx, sy, 8, 3);
  }
  rect(ctx, '#05030a', 300, 0, 20, 22);
  rect(ctx, '#ffe9a0', 258, 108, 4, 8); rect(ctx, '#ffe9a0', 255, 106, 10, 2); rect(ctx, '#ffe9a0', 257, 104, 6, 2); rect(ctx, '#ffe9a0', 259, 102, 2, 2);
}
/** Locked across the foot of the stairs until the boss is beaten. */
function drawGate(ctx) {
  for (let k = 0; k < 6; k++) rect(ctx, '#8a8aa0', 240 + k * 7, FLOOR_Y - 60, 2, 60);
  rect(ctx, '#8a8aa0', 238, FLOOR_Y - 62, 44, 3); rect(ctx, '#8a8aa0', 238, FLOOR_Y - 32, 44, 2);
  rect(ctx, '#ffd84a', 256, FLOOR_Y - 38, 8, 7); rect(ctx, '#ffd84a', 257, FLOOR_Y - 42, 1, 4); rect(ctx, '#ffd84a', 262, FLOOR_Y - 42, 1, 4); rect(ctx, '#ffd84a', 257, FLOOR_Y - 43, 6, 1);
  rect(ctx, '#5a4a1a', 259, FLOOR_Y - 36, 2, 3);
}

/** The last floor: a window on the stars, and a trophy that turns gold once the tower is cleared. */
function drawTheTop(ctx, { floor }, { t, lights }) {
  rect(ctx, '#3a2414', 252, 50, 56, 66); rect(ctx, '#0a0a24', 256, 54, 48, 58);
  for (let k = 0; k < 9; k++) rect(ctx, (Math.floor(t * 2 + k) % 4) ? '#fff' : '#8fd8ff', 258 + ((k * 23) % 44), 56 + ((k * 17) % 52), 1, 1);
  rect(ctx, '#3a2414', 279, 54, 2, 58); rect(ctx, '#3a2414', 256, 82, 48, 2);
  const gold = floor.cleared ? '#ffd84a' : '#5a5a6a';
  rect(ctx, '#4a3a5a', 266, FLOOR_Y - 22, 28, 22); rect(ctx, '#6a5a7a', 266, FLOOR_Y - 22, 28, 2);
  rect(ctx, gold, 272, FLOOR_Y - 42, 16, 10); rect(ctx, gold, 276, FLOOR_Y - 32, 8, 4); rect(ctx, gold, 278, FLOOR_Y - 28, 4, 3); rect(ctx, gold, 274, FLOOR_Y - 25, 12, 3);
  rect(ctx, gold, 268, FLOOR_Y - 40, 3, 6); rect(ctx, gold, 289, FLOOR_Y - 40, 3, 6);
  if (floor.cleared) { rect(ctx, '#fff', 275, FLOOR_Y - 40, 2, 4); lights.push([280, FLOOR_Y - 36, 40, '#ffd84a']); }
}

// ------------------------------------------------------------- the middle of the room
/** The lobby's board: one small square per floor, lit when cleared. */
function drawBoard(ctx, { floors, hasTools }, { t, near }) {
  rect(ctx, '#3a2414', BOARD_X - 26, 92, 52, 42);
  rect(ctx, '#a06a3a', BOARD_X - 24, 94, 48, 38);
  const per = Math.ceil(floors.length / 4);
  floors.forEach((f, i) => rect(ctx, f.cleared ? '#ffd84a' : f.open ? '#f2ead8' : '#5a3c22', BOARD_X - 22 + (i % per) * Math.floor(44 / per), 98 + Math.floor(i / per) * 8, Math.max(2, Math.floor(44 / per) - 2), 5));
  rect(ctx, '#4a2c18', BOARD_X - 20, 134, 3, FLOOR_Y - 134); rect(ctx, '#4a2c18', BOARD_X + 17, 134, 3, FLOOR_Y - 134);
  if (near === 'board' && hasTools) rect(ctx, `rgba(255,225,74,${0.25 + 0.2 * Math.sin(t * 6)})`, BOARD_X - 26, 92, 52, 42);
}

/** The tower's incubator, with its egg behind the glass. It glows brighter as the egg gets warmer. */
function drawIncubator(ctx, { incubator: { images, fill, ready } }, { t, near, lights }) {
  const x = EGGS_X - 32, y = FLOOR_Y - 62;
  rect(ctx, 'rgba(0,0,0,.35)', x + 2, FLOOR_Y - 1, 60, 4);
  const shake = ready && !calm ? Math.round(Math.sin(t * 14)) : 0;
  if (images.egg?.complete) ctx.drawImage(images.egg, x + 8 + shake, y + 4);
  if (images.machine.complete) ctx.drawImage(images.machine, x, y);
  rect(ctx, ready ? '#7dff8a' : '#ffe14a', x + 12, y + 53, Math.round(40 * fill), 5);
  if (near === 'eggs') rect(ctx, `rgba(255,225,74,${0.18 + 0.12 * Math.sin(t * 6)})`, x + 4, y + 48, 56, 13);
  lights.push([EGGS_X, y + 30, 30 + 26 * fill, ready ? '#a0ffb0' : '#ffcf6b']);
}

/** The floor's boss. It looks smug when he walks up to it, until it is beaten. */
function drawBoss(ctx, { boss, floor }, { t, near, lights }) {
  rect(ctx, 'rgba(0,0,0,.35)', BOSS_X - 40, FLOOR_Y - 2, 80, 6);
  const face = near === 'boss' && !floor.cleared ? 'smug' : 'idle';
  for (const layer of boss.data.layers) paintLayer(ctx, boss.images, face, layer, t, BOSS_X, FLOOR_Y + 4);
  lights.push([BOSS_X, FLOOR_Y - 50, 70, boss.data.accent]);
}
