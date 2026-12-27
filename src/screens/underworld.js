// WANDER BELOW: the same towers and battles, reached by walking a cave (drawn
// by src/ui/underworld.js). While exploring, every way back to "the tower"
// leads to the tower's rooms instead of its floor list.
import { claimScreen, openScreen } from './menu.js';
import { factsDue, mathButtons } from './math-tools.js';
import { title } from './title.js';
import { startFloor } from './towers.js';
import { weekly } from './weekly.js';
import { countCleared, highestUnlocked, isUnlocked } from '../engine/towers.js';
import { loadProgress } from '../engine/storage.js';
import { game, loadBoss } from '../game.js';
import { bossImages } from '../ui/scene.js';
import { sfx, TRACKS } from '../ui/sound.js';
import { openRoom, openWorld } from '../ui/underworld.js';

let exploring = false;
export const isExploring = () => exploring;
export const stopExploring = () => { exploring = false; };

/** The cave. at: the tower id (or 'board') to stand outside, or nothing for the stairs down from the title. */
export function underworld(at) {
  exploring = true;
  const progress = loadProgress();
  openWorld(openScreen('', title), {
    towers: game.towers.map((tower) => ({ tower, cleared: countCleared(tower, progress[tower.id] ?? {}), total: tower.floors.length })),
    at,
    onTower: (tower) => towerRoom(tower, -1, 'door'),
    onBoard: () => weekly(),
    onLeave: title,
    sfx,
  });
}

/** One floor of a tower, as a room. index -1 is the lobby. arrive says where he comes in: 'door', 'board', 'boss'... */
export async function towerRoom(tower, index, arrive) {
  const stillWanted = claimScreen();
  const progress = loadProgress()[tower.id] ?? {};
  const isOpen = index < 0 || (index < tower.floors.length && isUnlocked(tower, progress, index));
  const at = isOpen ? index : highestUnlocked(tower, progress);
  const bosses = await Promise.all(tower.floors.map((f) => loadBoss(f.boss)));
  const boss = at >= 0 ? { data: bosses[at], images: await bossImages(tower.floors[at].boss, bosses[at]) } : null;
  if (!stillWanted()) return;
  const leave = () => underworld(tower.id);
  const isMath = tower.kind === 'math';
  openRoom(openScreen('', leave, TRACKS[tower.kind]), {
    tower,
    kind: tower.kind,
    index: at,
    arrive,
    boss,
    floors: tower.floors.map((f, i) => ({
      name: f.name,
      bossName: bosses[i].name,
      open: isUnlocked(tower, progress, i),
      cleared: Boolean(progress[f.id]),
      stars: progress[f.id]?.stars ?? 0,
    })),
    extras: isMath ? mathButtons(tower, progress) : [],
    panelNote: isMath ? [`${countCleared(tower, progress)} of ${tower.floors.length} floors cleared`, factsDue(tower, progress)].filter(Boolean).join('  ·  ') : '',
    onFight: () => startFloor(tower, at),
    goFloor: (i, how) => towerRoom(tower, i, how),
    onExit: leave,
    sfx,
  });
}
