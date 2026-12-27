// One pet: hatching it, and its own page, where he can name it and ask it to follow him.
import { openScreen, show } from './menu.js';
import { coloured, eggArt, myPets, nameOf, petArt, typesHtml } from './pet-parts.js';
import { countFound, follow, hatchEgg, hatchGoldenEgg, hatchWeek, incubatorOf, LONGEST_NAME, rename } from '../engine/pets.js';
import { loadProgress, savePets } from '../engine/storage.js';
import { game } from '../game.js';
import { calm, escapeHtml } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

/** Shows a pet's happy picture for a moment. */
function cheer(img, pet) {
  img.src = `assets/pets/${pet.id}/happy.png`;
  clearTimeout(img.calmDown);
  img.calmDown = setTimeout(() => { img.src = `assets/pets/${pet.id}/idle.png`; }, 1100);
}

/** A pet he has. leave: where BACK goes. */
export function petPage(pet, leave, selected = 0) {
  const state = myPets(), have = state.pets[pet.id], name = nameOf(pet, state), follows = state.follower === pet.id;
  const hatched = new Date(have.first).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
  show(`<div class="pets pet-page">
      <h2>${escapeHtml(name)}</h2>
      <div class="big">${petArt(pet)}</div>
      <div class="facts">
        ${have.name ? `<p>${escapeHtml(pet.name)}</p>` : ''}
        <p>${coloured(pet.rank)}</p>
        <p>${typesHtml(pet)}</p>
        <p class="line">${escapeHtml(pet.about)}</p>
        <p class="dim">Hatched ${hatched}</p>
        ${follows ? '<p class="gold">Follows you in the Underworld</p>' : ''}
      </div>
      <form class="name-it" hidden><label>Name: <input class="box" type="text" maxlength="${LONGEST_NAME}" autocomplete="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"></label><p class="dim">Enter keeps it. Leave it empty for ${escapeHtml(pet.name)}.</p></form>
    </div>`, [
    [follows ? 'STAY HOME' : 'FOLLOW ME', () => { savePets(follow(state, follows ? null : pet.id)); petPage(pet, leave); if (!follows) cheerHere(pet); }],
    ['NAME', () => askName(pet, leave)],
    ['BACK', leave],
  ], { selected, back: leave });
  const picture = document.querySelector('.pet-page .big');
  picture.onclick = () => { sfx.heal(); cheerHere(pet); };
}
const cheerHere = (pet) => cheer(document.querySelector('.pet-page .big img'), pet);

function askName(pet, leave) {
  const page = document.querySelector('.pet-page'), form = page.querySelector('.name-it'), input = form.querySelector('input'), menu = page.parentElement.querySelector('.menu');
  const done = () => { petPage(pet, leave, 1); cheerHere(pet); };
  input.value = myPets().pets[pet.id].name ?? '';
  form.hidden = false;
  menu.hidden = true;
  input.focus();
  input.onkeydown = (e) => {
    e.stopPropagation(); // the arrows and Esc are the box's own while he types
    if (e.key === 'Escape') { e.preventDefault(); done(); }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    savePets(rename(myPets(), pet.id, input.value));
    sfx.heal();
    done();
  };
}

// ------------------------------------------------------------- hatching
/**
 * The egg shakes, and out comes a pet. what: { tower } for the egg in its
 * incubator, { tower, golden: true } for its golden egg, or { list } for a week's.
 */
export async function hatch({ tower, golden, list }, leave) {
  const before = myPets(), progress = loadProgress(), catalog = game.pets;
  const hatched = list ? hatchWeek(before, list, catalog) : golden ? hatchGoldenEgg(before, tower, progress, catalog) : hatchEgg(before, tower, progress, catalog);
  if (!hatched) return leave();
  const { state, pet } = hatched;
  savePets(state); // saved first, so reloading the page can't be used to roll again
  const egg = list ? catalog.weekEgg : golden ? catalog.towerEgg : catalog.eggs[incubatorOf(before, tower, progress, catalog).egg - 1];
  new Image().src = `assets/pets/${pet.id}/happy.png`; // loads while the egg shakes
  openScreen(`<div class="pets hatching"><div class="big shaking">${eggArt(egg.art, 'hatching')}</div>
      <p class="dim">Something is moving...</p></div>`, null);
  for (let i = 0; i < 6; i++) {
    sfx.letter(i * 2);
    await new Promise((done) => { setTimeout(done, calm ? 120 : 260); });
  }
  sfx.win();
  const set = catalog.sets.find((s) => s.id === pet.set), left = set.pets.length - countFound(state, set.id, catalog);
  show(`<div class="pets hatching">
      <div class="big pop">${petArt(pet, 'happy')}</div>
      <h2>${escapeHtml(pet.name)}</h2>
      <p class="rarity">${coloured(pet.rank)}  ·  ${typesHtml(pet)}</p>
      <p>${escapeHtml(pet.about)}</p>
      <p class="dim">${list ? 'Your Undermon of the week!' : left ? `${left} Undermon left to find in this tower` : '<span class="gold">You found every Undermon in this tower!</span>'}</p>
    </div>`, [['SAY HI', () => petPage(pet, leave)], ['DONE', leave]], { back: leave });
}
