// What a battle did for the eggs: the hatch points on the results screen, and
// what each floor and week would pay, for the lists they are picked from.
import { eggArt, incubatorView, myPets, some } from './pet-parts.js';
import { hatch } from './pet-page.js';
import { towerPets, weekPets } from './pets.js';
import { afterBattle, afterWeek, hasGoldenEgg, isWeekDoneToday, isWeekReady, pointsAhead, weekWarmth } from '../engine/pets.js';
import { loadProgress, savePets } from '../engine/storage.js';
import { game } from '../game.js';

/** For a tower's list of floors: the most a win could pay now. '' once every egg has hatched. */
export function floorPay(tower) {
  const state = myPets(), progress = loadProgress();
  if (!incubatorView(tower, state, progress).choices.some((e) => e.left)) return () => '';
  return (index) => `<p class="pay">Up to ${pointsAhead(state, tower, index, progress, game.pets)} hatch points</p>`;
}

/** For the weekly grid: how warm the week's egg is. */
export function weekPay(list) {
  const state = myPets(), { points, cost } = weekWarmth(state, list, game.pets);
  return state.pets[list.id] ? 'Undermon found!' : `egg ${points}/${cost}`;
}

const line = (egg, look, text, small = '') => `<p class="egg-line">${eggArt(egg.art, look)}<span>${text}</span></p>${small && `<p class="egg-parts dim">${small}</p>`}`;
const NOTHING = { html: '', buttons: [] };

/**
 * Saves what a battle was worth. `before` is the progress from before this
 * battle; the progress from after it must be saved already.
 * Returns { html, buttons }: what the results screen says about it, and
 * buttons for it, [label, action(leave)], where leave is where to go afterwards.
 */
export function rewardBattle(setup, ending, before) {
  if (setup.preview) return NOTHING;
  return setup.week ? rewardWeek(setup.week, ending) : rewardTower(setup, ending, before);
}

function rewardWeek(list, { won, tried }) {
  if (!won) return NOTHING;
  const had = myPets(), { weekEgg } = game.pets;
  const { state, points } = afterWeek(had, list, tried.right, game.pets);
  savePets(state);
  if (state.pets[list.id]) return NOTHING;
  if (isWeekReady(state, list, game.pets)) return { html: line(weekEgg, 'hatching', `This week's ${weekEgg.name} is ready to hatch!`), buttons: [['HATCH', (leave) => hatch({ list }, leave)]] };
  const now = weekWarmth(state, list, game.pets);
  return {
    html: line(weekEgg, now.points * 2 >= now.cost ? 'cracked' : 'whole', `+${some(points, 'hatch point')}  ·  ${weekEgg.name} ${now.points}/${now.cost}`, isWeekDoneToday(state, list, game.pets) ? 'Done for today! These words count again tomorrow.' : `Each word right first try counts once a day, on ${weekEgg.times} days`),
    buttons: [['EGG', (leave) => weekPets(leave, list)]],
  };
}

const PARTS = { floor: 'floor', stars: 'new stars', fixed: 'old misses fixed', best: 'best speed' };

function rewardTower(setup, ending, before) {
  const { tower } = setup, catalog = game.pets;
  const had = incubatorView(tower, myPets(), before);
  const { state, points, parts, tired } = afterBattle(myPets(), setup, ending, { progress: before, catalog });
  savePets(state);
  if (!ending.won) return NOTHING;

  const progress = loadProgress(), view = incubatorView(tower, state, progress);
  const name = (part) => (part === 'floor' && setup.refresh ? 'refresh' : PARTS[part]);
  const small = Object.entries(parts).map(([part, n]) => `${name(part)} ${n}${part === 'floor' && tired ? ' (beaten lately)' : ''}`).join('  +  ');
  const toEgg = ['EGG', (leave) => towerPets(tower, leave)];
  if (hasGoldenEgg(state, tower, progress, catalog) && !hasGoldenEgg(state, tower, before, catalog)) {
    return { html: line(catalog.towerEgg, 'hatching', `You finished the tower! A ${catalog.towerEgg.name} is waiting.`), buttons: [['HATCH', (leave) => hatch({ tower, golden: true }, leave)]] };
  }
  if (view.level > had.level) {
    const best = catalog.eggs[view.level - 1];
    return { html: line(best, 'whole', `You got a ${view.name}! It holds a ${best.name}.`, `+${points} hatch points: ${small}`), buttons: [toEgg] };
  }
  if (view.ready) return { html: line(view.egg, 'hatching', `Your ${view.egg.name} is ready to hatch!`, `+${points} hatch points: ${small}`), buttons: [['HATCH', (leave) => hatch({ tower }, leave)]] };
  if (view.egg) return { html: line(view.egg, view.set.points * 2 >= view.cost ? 'cracked' : 'whole', `+${points} hatch points  ·  ${view.egg.name} ${view.set.points}/${view.cost}`, small), buttons: [toEgg] };
  if (view.pickable.length) return { html: line(view.pickable.at(-1), 'whole', `+${points} hatch points  ·  Pick an egg to use them on!`, small), buttons: [toEgg] };
  return NOTHING; // every pet his incubator can hatch is found
}
