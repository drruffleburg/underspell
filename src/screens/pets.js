// Pets: the nest, the egg shelf, the collection and hatching, and what a win is
// worth in eggs. The rules are in src/engine/pets.js, and everything with a name
// or a number is in pets/pets.json (game.pets).
//
// The odds of every egg are on its card, and hatching looks the same whatever
// comes out: no spinning, no near misses.
import { moveAlong, openScreen, show } from './menu.js';
import { beatBoss, bossCredit, buyEgg, buyProblem, hatchEgg, inNest, isReady, moveToNest } from '../engine/pets.js';
import { loadPets, loadProgress, savePets } from '../engine/storage.js';
import { game } from '../game.js';
import { button } from '../ui/button.js';
import { calm, escapeHtml, restartAnimation } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const find = (list, id) => list.find((x) => x.id === id);
const eggType = (egg) => find(game.pets.eggs, egg.type);
const rarityOf = (pet) => find(game.pets.rarities, pet.rarity);
const petArt = (id, look) => `<img alt="" src="assets/pets/${id}/${look}.png">`;
const eggArt = (type, look) => `<img alt="" src="assets/eggs/${type}/${look}.png">`;
const coins = (n) => `${n} ${escapeHtml(game.pets.coins.name)}`;
const petsFound = ({ pets }) => `${game.pets.pets.filter((p) => pets[p.id]).length} of ${game.pets.pets.length} pets found`;

// ------------------------------------------------------------- what a win is worth
/** A setup, or as much of one as says which boss it is: { week }, or { tower, index }. */
const creditFor = (setup) => bossCredit(setup, { progress: loadProgress(), towers: game.towers, currentWeek: game.config.currentWeek, rules: game.pets.rules });

const MARK = () => `<img class="egg-mark" alt="warms your egg" src="assets/eggs/${game.pets.eggs[0].id}/whole.png">`;
/** For the weeks and floors on the menus: a small egg if beating that boss would count, or nothing. */
export const eggMark = (setup) => (creditFor(setup).counts ? MARK() : '');

/**
 * Saves what a win is worth. Call it before the win is saved as progress.
 * Returns what the results screen says about it, and an egg that can now hatch, if any: { html, readyEgg }
 */
export function rewardWin(setup, stars) {
  const credit = creditFor(setup);
  if (credit.why === 'not-saved') return { html: '' };
  const { state, coins: earned, warmed, ready, found } = beatBoss(loadPets(), credit, stars, game.pets);
  if (credit.counts) savePets(state);
  const name = (egg) => escapeHtml(eggType(egg).name);
  const progress = (egg) => `${name(egg)} ${egg.wins} of ${eggType(egg).bosses}`;
  let picture = '', text = `+${coins(earned)}  ·  No egg in the nest. Pick one in PETS.`;
  if (credit.why === 'too-easy') text = `Too easy to warm an egg. Try a boss marked ${MARK()}`;
  else if (credit.why === 'old-week') text = "You already beat this week, so it didn't warm an egg.";
  else if (found) [picture, text] = [eggArt(found.type, 'whole'), `You found a ${name(found)}! Beat bosses to hatch it.`];
  else if (ready.length) [picture, text] = [eggArt(ready[0].type, 'hatching'), `Your ${name(ready[0])} is ready to hatch!  +${coins(earned)}`];
  else if (warmed.length) [picture, text] = [eggArt(warmed[0].type, 'whole'), `${warmed.map(progress).join(', ')}  ·  +${coins(earned)}`];
  return { html: `<p class="egg-line ${credit.counts ? '' : 'dim'}">${picture}<span>${text}</span></p>`, readyEgg: ready[0] };
}

// ------------------------------------------------------------- the screens
/**
 * What the nest, the shelf and the collection share: cards to choose from, a
 * line or two about the selected one, and buttons below. Arrow keys move, Enter chooses.
 * cards: [{ html, label, cls, about, choose(card's button, about box) }]
 */
function cardScreen({ cls, heading, note, cards, columns = cards.length, selected = 0, extra = '', buttons, back }) {
  const screen = openScreen(`<div class="pets ${cls}">
      <h2>${heading}</h2>
      <p class="dim">${note}</p>
      <nav class="cards" style="--columns:${columns}"></nav>
      <div class="about"></div>
      ${extra}
      <nav class="menu"></nav>
    </div>`, back);
  const grid = screen.querySelector('.cards'), about = screen.querySelector('.about'), menu = screen.querySelector('.menu');
  for (const card of cards) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: `card ${card.cls ?? ''}`, innerHTML: card.html, ariaLabel: card.label });
    b.onfocus = () => { about.innerHTML = card.about; };
    b.onclick = () => card.choose?.(b, about); // each makes its own sound
    grid.append(b);
  }
  menu.append(...[...buttons, ['BACK', back]].map(([label, action]) => button(label, action)));

  screen.querySelector('.pets').onkeydown = (e) => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], step = { ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (!side && !step) return;
    e.preventDefault();
    const inMenu = menu.contains(document.activeElement);
    if (side) moveAlong((inMenu ? menu : grid).children, side);
    else if (inMenu) {
      if (step < 0) grid.lastChild.focus();
    } else {
      const next = [...grid.children].indexOf(document.activeElement) + step;
      if (next >= 0) (grid.children[next] ?? menu.firstChild).focus();
    }
  };
  grid.children[selected].dataset.default = '';
  grid.children[selected].focus();
}

/** The eggs he has, with the newest of his pets hopping about below. Selects the egg given, or one that is ready. */
export function nest(leave, selectedEgg) {
  const state = loadPets();
  const warming = inNest(state, game.pets);
  const cards = state.eggs.map((egg) => {
    const { name, bosses } = eggType(egg);
    const card = { label: name, html: `${eggArt(egg.type, egg.wins * 2 >= bosses ? 'cracked' : 'whole')}<span>${egg.wins}/${bosses}</span>` };
    if (isReady(egg, game.pets)) {
      return {
        ...card,
        cls: 'ready',
        html: `${eggArt(egg.type, 'hatching')}<span>READY!</span>`,
        about: `<p>${escapeHtml(name)}</p><p class="gold">Something is moving in there! Press Enter to hatch it.</p>`,
        choose: () => hatch(egg.id, leave),
      };
    }
    if (warming.includes(egg)) {
      const left = bosses - egg.wins;
      return { ...card, cls: 'warm', about: `<p>${escapeHtml(name)}, in the nest</p><p class="dim">Beat ${left} more boss${left === 1 ? '' : 'es'} marked ${MARK()} to hatch it.</p>` };
    }
    return {
      ...card,
      about: `<p>${escapeHtml(name)}, waiting</p><p class="dim">Press Enter to put it in the nest. The other egg stays as warm as it is.</p>`,
      choose: () => {
        sfx.heal();
        savePets(moveToNest(state, egg.id));
        nest(leave, egg.id);
      },
    };
  });
  if (state.eggs.length < game.pets.rules.maxEggs) {
    cards.push({
      label: 'Get an egg',
      cls: 'add',
      html: '<b>+</b><span>GET ONE</span>',
      about: `<p>Get an egg</p><p class="dim">${state.eggs.length ? 'Pick another egg from the shelf.' : 'The nest is empty. Pick an egg from the shelf.'}</p>`,
      choose: () => {
        sfx.select();
        shelf(leave);
      },
    });
  }
  const newest = game.pets.pets.filter((p) => state.pets[p.id]).sort((a, b) => state.pets[b.id].first - state.pets[a.id].first).slice(0, 6);
  cardScreen({
    cls: 'nest',
    heading: 'THE NEST',
    note: `<span class="gold">${coins(state.coins)}</span>  ·  ${petsFound(state)}`,
    cards,
    selected: Math.max(0, state.eggs.findIndex((e) => (selectedEgg ? e.id === selectedEgg : isReady(e, game.pets)))),
    extra: `<div class="home">${newest.map((p) => petArt(p.id, 'idle')).join('')}</div>`,
    buttons: [['MY PETS', () => collection(leave)]],
    back: leave,
  });
}

/** Where eggs come from. The odds are shown before he picks. */
function shelf(leave) {
  const state = loadPets();
  const odds = (egg) => game.pets.rarities.map(({ id, name, color }) => `<span style="color:${color}">${escapeHtml(name)}</span><i><b style="width:${egg.odds[id] ?? 0}%;background:${color}"></b></i><span>${egg.odds[id] ?? 0}%</span>`).join('');
  cardScreen({
    cls: 'shelf',
    heading: 'PICK AN EGG',
    note: `You have <span class="gold">${coins(state.coins)}</span>`,
    cards: game.pets.eggs.filter((egg) => egg.price != null).map((egg) => {
      const problem = buyProblem(state, egg.id, game.pets);
      return {
        label: egg.name,
        cls: problem ? 'no' : '',
        html: `${eggArt(egg.id, 'whole')}<span>${escapeHtml(egg.name)}</span><span class="${problem ? 'dim' : 'gold'}">${egg.price ? coins(egg.price) : 'FREE'}</span>`,
        about: `<p class="dim">Hatches after ${egg.bosses} bosses. What could be inside:</p><div class="odds">${odds(egg)}</div>`,
        choose: (b, about) => {
          if (problem) {
            sfx.wrong();
            restartAnimation(b, 'nudge');
            about.querySelector('p').innerHTML = problem === 'too-many-eggs' ? 'Your hands are full! Hatch an egg first.'
              : `You need ${coins(egg.price - state.coins)} more. Bosses marked ${MARK()} earn it.`;
            return;
          }
          sfx.streak();
          const after = buyEgg(state, egg.id, game.pets);
          savePets(after);
          nest(leave, after.lastEgg);
        },
      };
    }),
    buttons: [],
    back: () => nest(leave),
  });
}

/** Every pet there is. The ones he hasn't found are shadows. */
function collection(leave, selectedPet) {
  const state = loadPets();
  cardScreen({
    cls: 'collection',
    heading: 'MY PETS',
    note: petsFound(state),
    columns: 5,
    cards: game.pets.pets.map((pet) => {
      const have = state.pets[pet.id], { name, color } = rarityOf(pet);
      return {
        label: have ? pet.name : 'Not found yet',
        cls: have ? '' : 'unmet',
        html: `${petArt(pet.id, 'idle')}${have?.count > 1 ? `<span class="count">x${have.count}</span>` : ''}`,
        about: `<p>${have ? escapeHtml(pet.name) : '???'}  ·  <span style="color:${color}">${escapeHtml(name)}</span></p>
          <p class="dim">${have ? escapeHtml(pet.about) : 'Still in an egg somewhere.'}</p>`,
        choose: have && ((b) => { // say hello, and it smiles
          sfx.heal();
          const img = b.querySelector('img');
          img.src = `assets/pets/${pet.id}/happy.png`;
          setTimeout(() => { img.src = `assets/pets/${pet.id}/idle.png`; }, 900);
        }),
      };
    }),
    selected: Math.max(0, game.pets.pets.findIndex((p) => p.id === selectedPet)),
    buttons: [],
    back: () => nest(leave),
  });
}

/** The egg shakes, and out comes a pet. */
export async function hatch(eggId, leave) {
  const before = loadPets();
  const { state, pet, isNew } = hatchEgg(before, eggId, game.pets);
  savePets(state); // saved first, so reloading the page can't be used to roll again
  new Image().src = `assets/pets/${pet.id}/happy.png`; // loads while the egg shakes
  openScreen(`<div class="pets hatching"><div class="big shaking">${eggArt(find(before.eggs, eggId).type, 'hatching')}</div>
      <p class="dim">Something is moving...</p></div>`, null);
  for (let i = 0; i < 6; i++) {
    sfx.letter(i * 2);
    await new Promise((done) => { setTimeout(done, calm ? 120 : 260); });
  }
  sfx.win();
  const { name, color } = rarityOf(pet);
  const toNest = () => nest(leave);
  show(`<div class="pets hatching">
      <div class="big pop">${petArt(pet.id, 'happy')}</div>
      <h2>${escapeHtml(pet.name)}</h2>
      <p class="rarity" style="color:${color}">${escapeHtml(name)}${isNew ? '' : `  ·  you have ${state.pets[pet.id].count} now`}</p>
      <p>${escapeHtml(pet.about)}</p>
    </div>`, [['MY PETS', () => collection(leave, pet.id)], ['NEST', toNest]], { back: toNest });
}
