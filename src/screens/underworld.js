// WANDER BELOW: the same towers and battles, reached by walking a cave
// (src/world/). While exploring, every way back to "the tower" leads to the
// tower's rooms instead of its floor list.
import { claimScreen, openScreen } from './menu.js';
import { factsDue, mathButtons } from './math-tools.js';
import { incubatorView, myPets } from './pet-parts.js';
import { towerPets } from './pets.js';
import { title } from './title.js';
import { startFloor } from './towers.js';
import { weekly } from './weekly.js';
import { countFound, hasGoldenEgg } from '../engine/pets.js';
import { countCleared, highestUnlocked, isUnlocked } from '../engine/towers.js';
import { loadProgress } from '../engine/storage.js';
import { game, loadBoss } from '../game.js';
import { bossImages } from '../ui/boss-art.js';
import { TRACKS } from '../ui/sound.js';
import { openWorld } from '../world/cave.js';
import { openRoom } from '../world/room.js';

let exploring = false;
export const isExploring = () => exploring;
export const stopExploring = () => { exploring = false; };

/** The pet he picked to follow him, if any. */
const follower = () => game.pets.pets.find((p) => p.id === myPets().follower);

/** The lobby's incubator, as the room draws it. A golden egg goes first. */
function incubatorIn(tower, progress) {
  const state = myPets(), { towerEgg } = game.pets, golden = hasGoldenEgg(state, tower, progress, game.pets);
  const { art, egg, set, cost, name, ready, pickable } = incubatorView(tower, state, progress);
  const picture = (src) => Object.assign(new Image(), { src: `assets/${src}.png` });
  const shown = golden ? towerEgg.art : egg?.art, isReady = golden || ready;
  return {
    name,
    found: `${countFound(state, tower.id, game.pets)} Undermon found`,
    ready: isReady,
    fill: golden ? 1 : egg ? set.points / cost : 0,
    text: golden ? `<span class="gold">A ${towerEgg.name} is waiting for you!</span>` : ready ? '<span class="gold">Something is moving in there!</span>'
      : egg ? `${egg.name}: ${set.points} of ${cost} hatch points` : pickable.length ? 'Empty. Pick an egg!' : 'Empty for now.',
    images: { machine: picture(`incubators/${art.machine}`), egg: shown && picture(`eggs/${shown}/${isReady ? 'hatching' : set.points * 2 >= cost ? 'cracked' : 'whole'}`) },
  };
}

/** The cave. at: the tower id (or 'board') to stand outside, or nothing for the stairs down from the title. */
export function underworld(at) {
  exploring = true;
  const progress = loadProgress();
  openWorld(openScreen('', title), {
    towers: game.towers.map((tower) => ({ tower, cleared: countCleared(tower, progress[tower.id] ?? {}), total: tower.floors.length })),
    at,
    pet: follower(),
    onTower: (tower) => towerRoom(tower, -1, 'door'),
    onBoard: () => weekly(),
    onLeave: title,
  });
}

/** One floor of a tower, as a room. index -1 is the lobby. arrive says where he comes in: 'door', 'board', 'eggs', 'boss'... */
export async function towerRoom(tower, index, arrive) {
  const stillWanted = claimScreen();
  const all = loadProgress(), progress = all[tower.id] ?? {};
  const isOpen = index < 0 || (index < tower.floors.length && isUnlocked(tower, progress, index));
  const at = isOpen ? index : highestUnlocked(tower, progress);
  const bosses = await Promise.all(tower.floors.map((f) => loadBoss(f.boss)));
  const boss = at >= 0 ? { data: bosses[at], images: await bossImages(tower.floors[at].boss, bosses[at]) } : null;
  if (!stillWanted()) return;
  const leave = () => underworld(tower.id);
  const isMath = tower.kind === 'math';
  openRoom(openScreen('', leave, TRACKS[tower.kind]), {
    tower,
    index: at,
    arrive,
    boss,
    incubator: at < 0 ? incubatorIn(tower, all) : null,
    pet: follower(),
    floors: tower.floors.map((f, i) => ({
      name: f.name,
      bossName: bosses[i].name,
      open: isUnlocked(tower, progress, i),
      cleared: Boolean(progress[f.id]),
      stars: progress[f.id]?.stars ?? 0,
    })),
    tools: isMath ? mathButtons(tower, progress) : [],
    note: isMath ? [`${countCleared(tower, progress)} of ${tower.floors.length} floors cleared`, factsDue(tower, progress)].filter(Boolean).join('  ·  ') : '',
    onFight: () => startFloor(tower, at),
    onEggs: () => towerPets(tower, () => towerRoom(tower, -1, 'eggs')),
    goFloor: (i, how) => towerRoom(tower, i, how),
    onExit: leave,
  });
}
