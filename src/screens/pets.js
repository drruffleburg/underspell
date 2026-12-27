// The pet screens: the nest, the egg shelf, the collection, and hatching. Also
// what the results screen says about eggs. The rules are in src/engine/pets.js
// and everything named or numbered is in pets/pets.json (the `catalog`).
//
// The odds of every egg are on its card, and hatching looks the same whatever
// comes out: no spinning, no near misses.
import { bossCredit, isReady, inNest, buyProblem, buyEgg, moveToNest, beatBoss, hatchEgg } from '../engine/pets.js';
import { loadPets, savePets } from '../engine/storage.js';
import { calm } from '../ui/scene.js';

const find = (list, id) => list.find((x) => x.id === id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const petArt = (id, look) => `<img alt="" src="assets/pets/${id}/${look}.png">`;
const eggArt = (type, look) => `<img alt="" src="assets/eggs/${type}/${look}.png">`;
/** The small egg that marks bosses worth beating for eggs. */
const eggMark = (catalog) => `<img class="egg-mark" alt="warms your egg" src="assets/eggs/${catalog.eggs[0].id}/whole.png">`;

// ------------------------------------------------------------- outside the pet screens
/**
 * Saves what a win is worth and says so: { html, hatch } for the results
 * screen, where hatch is an egg id that is ready to hatch, if there is one.
 * `rules` is what bossCredit needs, with the progress from before the win.
 */
export function rewardWin(fight, stars, { catalog, ...rules }) {
  const credit = bossCredit(fight, { ...rules, rules: catalog.rules });
  if (credit.why === 'not-saved') return { html: '', hatch: null };
  const { state, coins, warmed, ready, found } = beatBoss(loadPets(), credit, stars, catalog);
  savePets(state);
  const name = (egg) => escapeHtml(find(catalog.eggs, egg.type).name);
  const line = (picture, text, cls = '') => ({ html: `<p class="egg-line ${cls}">${picture}<span>${text}</span></p>`, hatch: ready[0]?.id ?? null });
  if (credit.why === 'too-easy') return line('', `Too easy to warm an egg. Try a boss marked ${eggMark(catalog)}`, 'dim');
  if (credit.why === 'old-week') return line('', "You already beat this week, so it didn't warm an egg.", 'dim');
  const earned = `+${coins} ${escapeHtml(catalog.coins.name)}`;
  if (found) return line(eggArt(found.type, 'whole'), `You found a ${name(found)}! Beat bosses to hatch it.`);
  if (ready.length) return line(eggArt(ready[0].type, 'hatching'), `Your ${name(ready[0])} is ready to hatch!  ${earned}`);
  if (warmed.length) return line(eggArt(warmed[0].type, 'whole'), `${warmed.map((e) => `${name(e)} ${e.wins} of ${find(catalog.eggs, e.type).bosses}`).join(', ')}  ·  ${earned}`);
  return line('', `${earned}  ·  No egg in the nest. Pick one in PETS.`);
}

/** For the weeks and floors on the menus: a small egg if beating that boss would count, or nothing. */
export const creditMark = (fight, { catalog, ...rules }) => (bossCredit(fight, { ...rules, rules: catalog.rules }).counts ? eggMark(catalog) : '');

// ------------------------------------------------------------- the pet screens
/**
 * Opens the nest, or with `hatch` (an egg id), goes straight to hatching it.
 * enter(back) clears the stage for a menu screen and sets where Esc leads.
 */
export function openPets(screen, { catalog, enter, sfx, onLeave, hatch }) {
  const coins = (state) => `<span class="coins">${state.coins} ${escapeHtml(catalog.coins.name)}</span>`;
  const rarityOf = (pet) => find(catalog.rarities, pet.rarity);
  const petCount = (state) => `${catalog.pets.filter((p) => state.pets[p.id]).length} of ${catalog.pets.length} pets found`;

  /**
   * Draws a screen: a heading, cards to choose from, a box about the chosen
   * card, and a row of buttons. Arrow keys move around, Enter chooses.
   * cards: [{ html, cls, label, about(): html, choose() }]
   */
  function draw({ cls, heading, note, cards, columns, below = '', buttons, focus = 0, back }) {
    enter(back);
    screen.innerHTML = `<div class="pets ${cls}"><h2>${heading}</h2><p class="dim">${note}</p>
      <nav class="cards" style="--columns:${columns}"></nav><div class="about"></div>${below}<nav class="menu"></nav></div>`;
    const grid = screen.querySelector('.cards'), about = screen.querySelector('.about'), menu = screen.querySelector('.menu');
    const button = (parent, props, action) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', ...props });
      b.onclick = action;
      parent.append(b);
      return b;
    };
    for (const card of cards) {
      const b = button(grid, { innerHTML: card.html, className: `card ${card.cls ?? ''}`, ariaLabel: card.label }, () => card.choose?.(b, about));
      b.onfocus = () => { about.innerHTML = card.about(); };
    }
    for (const [label, action] of buttons) button(menu, { textContent: label }, () => { sfx.select(); action(); });
    screen.querySelector('.pets').onkeydown = (e) => {
      if (e.repeat && e.key === 'Enter') { e.preventDefault(); return; }
      if (!/^Arrow/.test(e.key)) return;
      e.preventDefault();
      const all = [...grid.children], row = [...menu.children], here = document.activeElement;
      const inMenu = row.includes(here), at = (inMenu ? row : all).indexOf(here);
      const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (side) (inMenu ? row : all).at((at + side) % (inMenu ? row : all).length).focus();
      else if (inMenu) { if (e.key === 'ArrowUp') all.at(-1)?.focus(); }
      else if (e.key === 'ArrowUp') all[at - columns]?.focus();
      else (all[at + columns] ?? row[0]).focus();
    };
    const first = grid.children[focus] ?? menu.firstChild;
    first.dataset.default = '';
    first.focus();
  }

  // ----------------------------------------------------------- the nest
  function nest(focusEgg) {
    const state = loadPets();
    const warm = inNest(state, catalog);
    const cards = state.eggs.map((egg) => {
      const type = find(catalog.eggs, egg.type);
      const name = escapeHtml(type.name);
      const ready = isReady(egg, catalog), warming = warm.includes(egg);
      const look = ready ? 'hatching' : egg.wins * 2 >= type.bosses ? 'cracked' : 'whole';
      const left = type.bosses - egg.wins;
      return {
        html: `${eggArt(egg.type, look)}<span>${ready ? 'READY!' : `${egg.wins}/${type.bosses}`}</span>`,
        cls: ready ? 'ready' : warming ? 'warm' : '',
        label: type.name,
        about: () => (ready ? `<p>${name}</p><p class="gold">Something is moving in there! Press Enter to hatch it.</p>`
          : warming ? `<p>${name}, in the nest</p><p class="dim">Beat ${left} more boss${left === 1 ? '' : 'es'} marked ${eggMark(catalog)} to hatch it.</p>`
            : `<p>${name}, waiting</p><p class="dim">Press Enter to put it in the nest. The other egg keeps its warmth.</p>`),
        choose: () => {
          if (ready) hatching(egg.id);
          else if (!warming) { sfx.heal(); savePets(moveToNest(state, egg.id)); nest(egg.id); }
        },
      };
    });
    if (state.eggs.length < catalog.rules.maxEggs) {
      cards.push({ html: '<b>+</b><span>GET ONE</span>', cls: 'add', label: 'Get an egg', about: () => `<p>Get an egg</p><p class="dim">${state.eggs.length ? 'Pick another egg from the shelf.' : 'The nest is empty. Pick an egg from the shelf.'}</p>`, choose: () => { sfx.select(); shelf(); } });
    }
    const home = Object.entries(state.pets).sort(([, a], [, b]) => b.first - a.first).slice(0, 6).filter(([id]) => find(catalog.pets, id));
    draw({
      cls: 'nest', heading: 'THE NEST', note: `${coins(state)}  ·  ${petCount(state)}`,
      cards, columns: cards.length, back: onLeave,
      focus: Math.max(0, state.eggs.findIndex((e) => (focusEgg ? e.id === focusEgg : isReady(e, catalog)))),
      below: `<div class="home">${home.map(([id]) => petArt(id, 'idle')).join('')}</div>`,
      buttons: [['MY PETS', () => collection()], ['BACK', onLeave]],
    });
  }

  // ----------------------------------------------------------- the egg shelf
  function shelf() {
    const state = loadPets();
    const cards = catalog.eggs.filter((e) => e.price != null).map((egg) => {
      const problem = buyProblem(state, egg.id, catalog);
      return {
        html: `${eggArt(egg.id, 'whole')}<span>${escapeHtml(egg.name)}</span><span class="${problem ? 'dim' : 'gold'}">${egg.price ? `${egg.price} ${escapeHtml(catalog.coins.name)}` : 'FREE'}</span>`,
        cls: problem ? 'no' : '',
        label: egg.name,
        about: () => `<p class="dim">Hatches after ${egg.bosses} bosses. What could be inside:</p>
          <div class="odds">${catalog.rarities.map((r) => `<span style="color:${r.color}">${escapeHtml(r.name)}</span><i><b style="width:${egg.odds[r.id] ?? 0}%;background:${r.color}"></b></i><span>${egg.odds[r.id] ?? 0}%</span>`).join('')}</div>`,
        choose: (b, about) => {
          if (!problem) {
            const after = buyEgg(state, egg.id, catalog);
            savePets(after);
            sfx.streak();
            nest(after.lastEgg);
            return;
          }
          sfx.wrong();
          b.classList.remove('nudge');
          void b.offsetWidth; // restarts the animation
          b.classList.add('nudge');
          about.querySelector('p').textContent = problem === 'too-many-eggs' ? 'Your hands are full! Hatch an egg first.'
            : `You need ${egg.price - state.coins} more ${catalog.coins.name}. Bosses that warm your egg earn it.`;
        },
      };
    });
    draw({ cls: 'shelf', heading: 'PICK AN EGG', note: `You have ${coins(state)}`, cards, columns: cards.length, buttons: [['BACK', () => nest()]], back: () => nest() });
  }

  // ----------------------------------------------------------- the collection
  function collection(focusPet) {
    const state = loadPets();
    const cards = catalog.pets.map((pet) => {
      const have = state.pets[pet.id], rarity = rarityOf(pet);
      return {
        html: `${petArt(pet.id, 'idle')}${have?.count > 1 ? `<span class="count">x${have.count}</span>` : ''}`,
        cls: have ? '' : 'unmet',
        label: have ? pet.name : 'Not found yet',
        about: () => `<p>${have ? escapeHtml(pet.name) : '???'}  ·  <span style="color:${rarity.color}">${escapeHtml(rarity.name)}</span></p>
          <p class="dim">${have ? escapeHtml(pet.about) : 'Still in an egg somewhere.'}</p>`,
        choose: (b) => {
          if (!have) return;
          sfx.heal();
          b.querySelector('img').src = `assets/pets/${pet.id}/happy.png`;
          setTimeout(() => { if (b.isConnected) b.querySelector('img').src = `assets/pets/${pet.id}/idle.png`; }, 900);
        },
      };
    });
    draw({ cls: 'collection', heading: 'MY PETS', note: petCount(state), cards, columns: 5, focus: Math.max(0, catalog.pets.findIndex((p) => p.id === focusPet)), buttons: [['BACK', () => nest()]], back: () => nest() });
  }

  // ----------------------------------------------------------- hatching
  async function hatching(eggId) {
    const before = loadPets();
    const result = hatchEgg(before, eggId, catalog);
    if (!result) { nest(); return; }
    savePets(result.state); // saved first, so reloading can't roll again
    const { pet, isNew, state } = result;
    const { type } = find(before.eggs, eggId);
    const rarity = rarityOf(pet);
    new Image().src = `assets/pets/${pet.id}/happy.png`;
    enter(null);
    screen.innerHTML = `<div class="pets hatching"><div class="big shaking">${eggArt(type, 'hatching')}</div><p class="dim">Something is moving...</p></div>`;
    for (let i = 0; i < 6; i++) { sfx.letter(i * 2); await sleep(calm ? 120 : 260); }
    sfx.win();
    enter(() => nest());
    screen.innerHTML = `<div class="pets hatching" style="--rarity:${rarity.color}"><div class="big pop">${petArt(pet.id, 'happy')}</div>
      <h2>${escapeHtml(pet.name)}</h2><p class="rarity">${escapeHtml(rarity.name)}${isNew ? '' : `  ·  you have ${state.pets[pet.id].count} now`}</p>
      <p>${escapeHtml(pet.about)}</p><nav class="menu"></nav></div>`;
    const menu = screen.querySelector('.menu');
    for (const [label, action] of [['MY PETS', () => collection(pet.id)], ['NEST', () => nest()]]) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      b.onclick = () => { sfx.select(); action(); };
      menu.append(b);
    }
    menu.onkeydown = (e) => {
      if (e.repeat && e.key === 'Enter') e.preventDefault();
      if (!/^Arrow/.test(e.key)) return;
      e.preventDefault();
      [...menu.children].find((b) => b !== document.activeElement).focus();
    };
    menu.firstChild.focus();
  }

  if (hatch) hatching(hatch);
  else nest();
}
