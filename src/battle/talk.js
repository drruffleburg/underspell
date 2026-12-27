// What the boss says, and the boxes and bars around it.
import { now } from './now.js';
import { sleep, pressed } from './waits.js';
import { mentions } from '../challenges/spelling.js';
import { pickOne } from '../engine/random.js';
import { $ } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const lineEl = $('#line'), more = $('#more'), card = $('#miss');

// ------------------------------------------------------------- dialogue
let lineNumber = 0;
/** Types a line out letter by letter. With wait, a key skips ahead, then continues. */
export async function say(text, { wait = true, quiet = false } = {}) {
  const mine = ++lineNumber;
  more.hidden = true;
  lineEl.textContent = '';
  let skip = false;
  const typing = (async () => {
    for (let i = 1; i <= text.length && !skip; i++) {
      if (mine !== lineNumber) return;
      lineEl.textContent = text.slice(0, i);
      if (!quiet && i % 2 && text[i - 1] !== ' ') sfx.talk(now.boss.voice);
      await sleep(24);
    }
    if (mine === lineNumber) lineEl.textContent = text;
  })();
  if (!wait) return;
  const key = pressed();
  const first = await Promise.race([key.then(() => 'key'), typing.then(() => 'typed')]);
  skip = true;
  lineEl.textContent = text;
  more.hidden = false;
  await (first === 'key' ? pressed() : key);
  more.hidden = true;
}

/** True if the line shows a word that is still to be spelled in this battle. */
const spoils = (text) => Boolean(now.battle) && (now.setup.words ?? []).some(({ word }) => !now.battle.provider.mastered.has(word) && mentions(text, word));

const lastPick = {};
/** A random boss line, never one that would show a word from the list, or the same one twice running. */
export function pick(kind) {
  const safe = [now.boss.lines[kind]].flat().filter((l) => !spoils(l));
  const options = safe.length > 1 ? safe.filter((l) => l !== lastPick[kind]) : safe;
  return (lastPick[kind] = pickOne(options) ?? '* ...');
}

export const showDialogue = (on) => { $('#dialogue').hidden = !on; };

// ------------------------------------------------------------- the card
// One box over the battle: a floor's tip before the battle, and the right answer after a miss.
/** kind: 'typing-miss' or 'math-miss' for their own layout. */
export function showCard(html, kind = '') {
  card.innerHTML = html;
  card.className = `box ${kind}`.trim();
  card.hidden = false;
}
export function hideCard() {
  card.hidden = true;
  card.className = 'box';
}

/** Big yellow words over the boss: COMEBACK! */
export function callout(text) {
  const el = $('#callout');
  el.textContent = text;
  el.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.15 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0 }], 1700);
}

// ------------------------------------------------------------- the bars
const HEART = '<path d="M2 0h3v1h1v1h-1 1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H8v1H7v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z"/>';
const COUNTS = { spelling: 'WORDS', typing: 'LINES', math: 'FACTS' };

/** The boss's health, the hearts, and how many are done. */
export function drawHud() {
  const { battle, setup } = now;
  $('#boss-hp').style.width = `${battle.bossHp * 100}%`;
  $('#hearts').innerHTML = Array.from({ length: battle.maxHearts }, (_, i) => `<svg viewBox="0 0 12 10" class="${i < battle.hearts ? '' : 'lost'}">${HEART}</svg>`).join('');
  const { mastered, total } = battle.provider.progress();
  $('#count').textContent = `${COUNTS[setup.kind]} ${mastered}/${total}`;
}
