// Pets, which the player knows as Undermon: every incubator, a tower's pets and its egg, and the pets of the week.
// One pet's page and hatching are in pet-page.js. The rules are in
// src/engine/pets.js, and the names and numbers in pets/catalog.json.
//
// The odds of every egg are shown before he picks it, and hatching looks the
// same whatever comes out: no spinning, no near misses.
import { cardScreen, coloured, eggArt, incubatorArt, incubatorView, myPets, nameOf, petArt, shortName, some, typesHtml } from './pet-parts.js';
import { hatch, petPage } from './pet-page.js';
import { countFound, hasGoldenEgg, isWeekDoneToday, isWeekReady, placeEgg, weekPet, weekWarmth } from '../engine/pets.js';
import { loadProgress, savePets } from '../engine/storage.js';
import { game, thisWeek, towersOf } from '../game.js';
import { escapeHtml, restartAnimation } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const petsOf = (setId) => game.pets.sets.find((s) => s.id === setId).pets;
const foundOf = (setId, state) => `${countFound(state, setId, game.pets)}/${petsOf(setId).length}`;
/** Makes the menu sound, then opens another screen. */
const opens = (screen) => () => { sfx.select(); screen(); };
const no = (b) => { sfx.wrong(); restartAnimation(b, 'nudge'); };

// ------------------------------------------------------------- every incubator
/** selected: the id of a tower, or 'weekly'. */
export function petHome(leave, selected) {
  const state = myPets(), progress = loadProgress();
  const again = (id) => () => petHome(leave, id);
  const card = (id, name, art, ready, about, choose) => ({
    label: name,
    cls: ready ? 'ready' : '',
    html: `${incubatorArt(art, 1)}<span class="what"><b>${escapeHtml(name)}</b><span>${foundOf(id, state)}</span>${ready ? '<span>READY!</span>' : ''}</span>`,
    about,
    ready,
    selected: id === selected,
    choose: opens(choose),
  });

  const towerCard = (tower) => {
    const view = incubatorView(tower, state, progress), golden = hasGoldenEgg(state, tower, progress, game.pets);
    const about = golden ? `<span class="gold">You finished ${tower.name}! A ${game.pets.towerEgg.name} is waiting.</span>`
      : view.ready ? `<span class="gold">The ${view.egg.name} is ready to hatch!</span>`
        : view.egg ? `${view.egg.name}  ·  ${view.set.points} of ${view.cost} hatch points`
          : view.pickable.length ? 'The incubator is empty. Pick an egg!' : 'No egg to warm right now.';
    const art = golden ? { machine: view.level, egg: game.pets.towerEgg.art, points: 1 } : view.art;
    return card(tower.id, shortName(tower), art, golden || view.ready, `<p>${about}</p>`, () => towerPets(tower, again(tower.id)));
  };
  const week = thisWeek(), { points, cost } = weekWarmth(state, week, game.pets), hatchable = game.weeks.some((l) => isWeekReady(state, l, game.pets));
  const weekCard = card('weekly', 'WEEKLY WORDS', { machine: 'week', egg: state.pets[week.id] && !hatchable ? null : game.pets.weekEgg.art, points: hatchable ? cost : points, cost }, hatchable, `<p>${hatchable ? `<span class="gold">A ${game.pets.weekEgg.name} is ready to hatch!</span>`
    : state.pets[week.id] ? "This week's Undermon is yours! Past weeks have one too." : `This week's ${game.pets.weekEgg.name}  ·  ${points} of ${cost} hatch points`}</p>`, () => weekPets(again('weekly')));

  const follower = game.pets.pets.find((p) => p.id === state.follower);
  const followCard = {
    label: 'The Undermon that follows you',
    cls: 'follow',
    html: follower ? `${petArt(follower)}<span class="what"><b>${escapeHtml(nameOf(follower, state))}</b><span>follows you</span></span>` : '<span class="what"><b>NOBODY</b><span>follows you</span></span>',
    about: `<p>${follower ? `${escapeHtml(nameOf(follower, state))} comes along when you wander below.` : 'Pick one of your Undermon, then FOLLOW ME, and it comes along when you wander below.'}</p>`,
    choose: (b) => (follower ? opens(() => petPage(follower, again()))() : no(b)),
  };

  const groups = [towersOf('spelling').map(towerCard), towersOf('math').map(towerCard), [...towersOf('typing').map(towerCard), weekCard, followCard]];
  const cards = groups.flat();
  if (!cards.some((c) => c.selected)) (cards.find((c) => c.ready) ?? cards[0]).selected = true;
  cardScreen({
    cls: 'incubators',
    heading: 'UNDERMON',
    note: `${Object.keys(state.pets).length} of ${game.pets.pets.length} found  ·  Beat bosses to warm the eggs`,
    groups: groups.map((some) => ({ cls: 'row', cards: some })),
    back: leave,
  });
}

// ------------------------------------------------------------- one tower
/** A pet's place in a collection: the pet, or its shadow while he doesn't have it. */
const petCard = (pet, state, { hint, back }) => {
  const have = state.pets[pet.id];
  return {
    label: have ? nameOf(pet, state) : 'Not found yet',
    cls: have ? 'found' : 'unmet',
    html: `${petArt(pet)}<i class="rank" style="background:${pet.rank.color}"></i>`,
    about: have ? `<p>${escapeHtml(nameOf(pet, state))}  ·  ${coloured(pet.rank)}  ·  ${typesHtml(pet)}</p><p class="dim">${escapeHtml(pet.about)}</p>`
      : `<p>???  ·  ${coloured(pet.rank)}</p><p class="dim">${hint}</p>`,
    choose: (b) => (have ? opens(() => petPage(pet, back))() : no(b)),
  };
};

/** A tower's incubator and its pets. selected: the pet to start on, or the incubator. */
export function towerPets(tower, leave, selected) {
  const state = myPets(), progress = loadProgress(), catalog = game.pets;
  const view = incubatorView(tower, state, progress), { set, egg, choices, pickable } = view;
  const again = (id) => () => towerPets(tower, leave, id);
  const golden = hasGoldenEgg(state, tower, progress, catalog);
  const canChange = pickable.some((e) => e.level !== set.egg);

  const locked = choices.find((e) => !e.open);
  let about, choose;
  if (view.ready) {
    about = `<p>${egg.name}</p><p class="gold">Something is moving in there! Press Enter to hatch it.</p>`;
    choose = () => hatch({ tower }, again());
  } else if (egg) {
    about = `<p>${egg.name}  ·  ${set.points} of ${view.cost} hatch points</p><p class="dim">Beat this tower's bosses to warm it.${canChange ? ' Enter: change the egg.' : ''}</p>`;
    choose = canChange && opens(() => pickEgg(tower, again()));
  } else if (pickable.length) {
    about = `<p class="gold">Which egg is next? Press Enter to pick one.</p><p class="dim">${set.spare ? `${some(set.spare, 'hatch point')} already waiting for it.` : 'Better eggs take longer.'}</p>`;
    choose = opens(() => pickEgg(tower, again()));
  } else if (locked) {
    about = `<p>You found every Undermon these eggs hold!</p><p class="dim">Beat floor ${locked.opensAt} for a ${catalog.incubators[locked.level - 1]}. It holds a ${locked.name}.</p>`;
  } else {
    about = `<p class="gold">Every egg here has hatched!</p><p class="dim">${golden || state.pets[petsOf(tower.id).find((p) => p.level === 'tower').id] ? 'What a crowd.' : `One more: finish the tower for its ${catalog.towerEgg.name}.`}</p>`;
  }
  const incubator = {
    label: view.name,
    cls: view.ready ? 'ready' : '',
    html: `${incubatorArt(view.art, 2)}<span>${view.ready ? 'READY!' : egg ? `${set.points}/${view.cost}` : 'EMPTY'}</span>`,
    about,
    choose: (b) => (choose ? choose() : no(b)),
  };

  const pets = petsOf(tower.id).map((pet) => {
    if (pet.level === 'tower' && golden) {
      return {
        label: catalog.towerEgg.name,
        cls: 'ready',
        html: `${eggArt(catalog.towerEgg.art, 'hatching')}<i class="rank" style="background:${pet.rank.color}"></i>`,
        about: `<p>${catalog.towerEgg.name}  ·  ${coloured(pet.rank)}</p><p class="gold">You finished the tower! Press Enter to hatch it.</p>`,
        choose: () => hatch({ tower, golden: true }, again(pet.id)),
      };
    }
    const from = catalog.eggs[pet.level - 1];
    const hint = !from ? `Finish the tower to get its ${catalog.towerEgg.name}.` : `Hatches from a ${from.name}${from === catalog.eggs.at(-1) ? '' : ', or a better one'}.`;
    return { ...petCard(pet, state, { hint, back: again(pet.id) }), selected: pet.id === selected };
  });
  if (selected === undefined) incubator.selected = true;
  cardScreen({
    cls: 'tower-pets',
    heading: tower.name,
    note: `${foundOf(tower.id, state)} Undermon found  ·  ${view.name}`,
    groups: [{ cls: 'machine', cards: [incubator] }, { cls: 'grid', cards: pets }],
    back: leave,
  });
}

/** Which egg to warm next, with what could be inside each. */
function pickEgg(tower, back) {
  const state = myPets(), progress = loadProgress(), { set, egg: current, choices, pickable } = incubatorView(tower, state, progress);
  const oddsHtml = (odds) => odds.map(({ rank, left, percent }) => `<span>${coloured(rank)}</span><i><b style="width:${percent}%;background:${rank.color}"></b></i><span>${percent}%</span><span class="dim">${left} to find</span>`).join('');
  let sure = null; // the egg he pressed once, when changing would lose points
  cardScreen({
    cls: 'pick-egg',
    heading: 'PICK AN EGG',
    note: "It always hatches an Undermon you don't have yet.",
    groups: [{ cls: 'row', cards: choices.map((egg) => {
      const isIn = egg.level === set.egg, can = egg.open && egg.left > 0;
      return {
        label: egg.name,
        cls: `${can ? '' : 'no'} ${isIn ? 'warm' : ''}`,
        html: `${eggArt(egg.art)}<span>${egg.name}</span><span class="dim">${isIn ? 'IN THE INCUBATOR' : egg.open ? `${egg.cost} hatch points` : `beat floor ${egg.opensAt}`}</span>`,
        about: !egg.open ? `<p>Beat floor ${egg.opensAt} for a ${game.pets.incubators[egg.level - 1]}.</p><p class="dim">This egg only fits in one of those.</p>`
          : egg.left ? `<p class="dim">What could be inside:</p><div class="odds">${oddsHtml(egg.odds)}</div>` : '<p>You found every Undermon in this one!</p>',
        selected: isIn || (!set.egg && egg === pickable.at(-1)),
        choose(b, about) {
          if (!can) return no(b);
          if (isIn) return opens(back)();
          if (set.points && sure !== egg) {
            sure = egg;
            sfx.wrong();
            about.innerHTML = `<p>Let the ${current.name} go? Its ${some(set.points, 'hatch point')} would be lost.</p><p class="gold">Press Enter again to swap it for the ${egg.name}.</p>`;
            return;
          }
          sfx.streak();
          savePets(placeEgg(state, tower, egg.level, progress, game.pets));
          back();
        },
      };
    }) }],
    back,
  });
}

// ------------------------------------------------------------- the pets of the week
/** One for each weekly list. Past weeks can still be earned. */
export function weekPets(leave, focus = thisWeek()) {
  const state = myPets();
  const again = (list) => () => weekPets(leave, list);
  const cards = game.weeks.map((list) => {
    const pet = weekPet(list, game.pets), { points, cost } = weekWarmth(state, list, game.pets);
    const week = `Week ${list.week}${list === thisWeek() ? ' (this week)' : ''}`;
    const shared = { selected: list === focus, now: list === thisWeek() ? 'now' : '' };
    if (isWeekReady(state, list, game.pets)) {
      return {
        ...shared,
        label: `${week}: ready to hatch`,
        cls: 'ready',
        html: eggArt(game.pets.weekEgg.art, 'hatching'),
        about: `<p>${week}  ·  ${game.pets.weekEgg.name}</p><p class="gold">Something is moving in there! Press Enter to hatch it.</p>`,
        choose: () => hatch({ list }, again(list)),
      };
    }
    const card = petCard(pet, state, { hint: isWeekDoneToday(state, list, game.pets) ? 'Done for today! These words count again tomorrow.' : `Win, with each word right first try on ${game.pets.weekEgg.times} days.`, back: again(list) });
    return {
      ...card,
      ...shared,
      cls: `${card.cls} ${shared.now}`,
      html: `${petArt(pet)}${state.pets[pet.id] ? '' : `<i class="gauge"><b style="width:${(100 * points) / cost}%"></b></i>`}`,
      about: state.pets[pet.id] ? `<p>${week}  ·  ${escapeHtml(nameOf(pet, state))}  ·  ${typesHtml(pet)}</p><p class="dim">${escapeHtml(pet.about)}</p>` : card.about.replace(/<p>.*?<\/p>/, `<p>${week}  ·  ${game.pets.weekEgg.name} ${points} of ${cost} hatch points</p>`),
    };
  });
  cardScreen({
    cls: 'week-pets',
    heading: 'UNDERMON OF THE WEEK',
    note: `${foundOf('weekly', state)} found  ·  Every week has its own`,
    groups: [{ cls: 'grid', cards }],
    back: leave,
  });
}
