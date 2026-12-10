// The game's script, read top to bottom: load -> title -> battle -> results.
// Each step is an async function that "awaits" the player, so the flow reads
// like ordinary sequential code. Nothing here ever times the player out.
import { Battle, RULES } from './engine/battle.js';
import { SpellingProvider, blankOut } from './challenges/spelling.js';
import { diffLetters } from './engine/diff.js';
import { loadBattles, saveBattle } from './engine/storage.js';
import { sfx, loadClips, playClip, stopClip, unlock, isMuted, toggleMute } from './ui/sound.js';
import * as scene from './ui/scene.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage'), input = $('#answer'), replay = $('#replay'), lineEl = $('#line'), miss = $('#miss'), screen = $('#screen');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const starText = (n) => '★'.repeat(n) + `<span>${'☆'.repeat(3 - n)}</span>`;

let config, list, boss;
let currentClip = null; // what the replay button plays; null when there is no question

// ------------------------------------------------------------- window + keys
const fit = () => stage.style.setProperty('--scale', Math.min(innerWidth / 640, innerHeight / 480));
addEventListener('resize', fit);
fit();
// iPads only count touchend and click as a press that may start audio.
for (const type of ['keydown', 'pointerdown', 'touchend', 'click']) addEventListener(type, unlock, true);

// Running away cancels the battle wherever it is waiting. Every wait inside a
// battle takes this signal, and rejects with RanAway when it fires.
class RanAway extends Error {}
let escape = new AbortController();
let confirming = false; // the "Run away?" box is open: ignore the battle's keys
const whenAborted = (reject, cleanup) => {
  const signal = escape.signal;
  if (signal.aborted) { cleanup?.(); reject(new RanAway()); return; }
  signal.addEventListener('abort', () => { cleanup?.(); reject(new RanAway()); }, { once: true });
};
/** Like sleep, but a battle's pause: running away cuts it short. */
const pause = (ms) => new Promise((resolve, reject) => { setTimeout(resolve, ms); whenAborted(reject); });

/** Waits for a fresh Enter/Space press or a click. A held-down key doesn't count. */
function pressed() {
  return new Promise((resolve, reject) => {
    const stop = () => {
      removeEventListener('keydown', done);
      removeEventListener('pointerdown', done);
    };
    const done = (e) => {
      if (confirming) return;
      if (e.type === 'keydown' && (e.repeat || !['Enter', ' '].includes(e.key))) return;
      if (e.target.closest?.('#mute, #replay, #flee')) return;
      e.preventDefault();
      stop();
      resolve();
    };
    addEventListener('keydown', done);
    addEventListener('pointerdown', done);
    whenAborted(reject, stop);
  });
}

function hear() {
  if (!currentClip) return;
  replay.classList.add('on');
  playClip(currentClip).then(() => replay.classList.remove('on'));
  focusInput();
}
function focusInput() { if (!input.disabled && !confirming) input.focus(); }
replay.addEventListener('click', hear);
addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && currentClip) { e.preventDefault(); if (!e.repeat) hear(); }
});
addEventListener('focus', focusInput);
stage.addEventListener('click', focusInput);
input.addEventListener('input', () => sfx.key());

const drawMute = () => { $('#mute').textContent = isMuted() ? 'SFX OFF' : 'SFX ON'; };
$('#mute').addEventListener('click', () => { toggleMute(); drawMute(); });
drawMute();

// ------------------------------------------------------------- dialogue
let lineNumber = 0;
/** Types a line out letter by letter. With wait, a key skips ahead, then continues. */
async function say(text, { wait = true, quiet = false } = {}) {
  const mine = ++lineNumber;
  $('#more').hidden = true;
  lineEl.textContent = '';
  let skip = false;
  const typing = (async () => {
    for (let i = 1; i <= text.length && !skip; i++) {
      if (mine !== lineNumber) return;
      lineEl.textContent = text.slice(0, i);
      if (!quiet && i % 2 && text[i - 1] !== ' ') sfx.talk(boss.voice);
      await sleep(24);
    }
    if (mine === lineNumber) lineEl.textContent = text;
  })();
  if (!wait) return;
  const key = pressed();
  const first = await Promise.race([key.then(() => 'key'), typing.then(() => 'typed')]);
  skip = true;
  lineEl.textContent = text;
  $('#more').hidden = false;
  await (first === 'key' ? pressed() : key);
  $('#more').hidden = true;
}

/** A random boss line, never one that would show a word from the list. */
const spoils = (text) => list.words.some(({ word }) => new RegExp(`\\b${word.replace(/[^\w ]/g, '.')}`, 'i').test(text));
const lastPick = {};
function pick(kind) {
  const safe = [boss.lines[kind]].flat().filter((l) => !spoils(l));
  const options = safe.length > 1 ? safe.filter((l) => l !== lastPick[kind]) : safe;
  return (lastPick[kind] = options[Math.floor(Math.random() * options.length)] ?? '* ...');
}

// ------------------------------------------------------------- answering
/** Opens the input box and resolves with what was typed. Blank answers don't count. */
function ask() {
  input.value = '';
  input.disabled = false;
  focusInput();
  return new Promise((resolve, reject) => {
    whenAborted(reject);
    $('#answer-row').onsubmit = (e) => {
      e.preventDefault();
      if (input.disabled || confirming || escape.signal.aborted) return;
      if (!input.value.trim()) {
        input.classList.remove('nudge');
        void input.offsetWidth; // restarts the animation
        input.classList.add('nudge');
        return;
      }
      input.disabled = true;
      stopClip();
      resolve(input.value);
    };
  });
}
// A held Enter key must not submit the next answer.
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });

/** The letters he typed fly up and hit the boss one after another. */
async function throwLetters(word) {
  input.value = '';
  if (scene.calm) return;
  await Promise.all([...word].map(async (ch, i) => {
    const el = Object.assign(document.createElement('span'), { className: 'fly', textContent: ch });
    el.style.left = `${52 + i * 22}px`;
    el.style.top = '360px';
    stage.append(el);
    await sleep(i * 55);
    sfx.letter(i);
    const dx = 310 - (52 + i * 22) + (Math.random() - 0.5) * 70;
    el.animate([{ transform: 'none' }, { transform: `translate(${dx}px, -235px) rotate(${i % 2 ? 200 : -200}deg) scale(.7)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
    await sleep(380);
    el.remove();
  }));
}

function callout(text) {
  const el = $('#callout');
  el.textContent = text;
  el.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.15 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0 }], 1700);
}

const HEART = '<path d="M2 0h3v1h1v1h-1 1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H8v1H7v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z"/>';
function drawHud(battle) {
  $('#boss-hp').style.width = `${battle.bossHp * 100}%`;
  $('#hearts').innerHTML = Array.from({ length: battle.maxHearts }, (_, i) => `<svg viewBox="0 0 12 10" class="${i < battle.hearts ? '' : 'lost'}">${HEART}</svg>`).join('');
  const { mastered, total } = battle.provider.progress();
  $('#count').textContent = `WORDS ${mastered}/${total}`;
}

// ------------------------------------------------------------- the battle
let battleOn = false; // true while running away is allowed

async function fight() {
  escape = new AbortController();
  const provider = new SpellingProvider(list.words, { requeueAfter: config.requeueAfter });
  const battle = new Battle({ provider, hearts: config.hearts, rules: config.rules });
  screen.hidden = true;
  $('#battle').hidden = false;
  $('#answer-row').hidden = true;
  $('#boss-name').textContent = boss.name;
  $('#player').textContent = config.playerName;
  drawHud(battle);
  scene.showBoss(true);
  battleOn = true;
  try {
    for (const line of boss.lines.intro) await say(line);
    $('#answer-row').hidden = false;
    if (await rounds(battle)) return results(battle, false);
  } catch (error) {
    if (error instanceof RanAway) return ranAway(battle);
    throw error;
  }
  battleOn = false;
  scene.setFace('beaten');
  for (const line of boss.lines.win) await say(line);
  $('#answer-row').hidden = true;
  sfx.win();
  scene.dissolve();
  await sleep(2400);
  results(battle, true);
}

/** Question after question until the boss falls (false) or the player does (true). */
async function rounds(battle) {
  while (battle.nextChallenge()) {
    const { audio, sentenceAudio, text } = battle.current.prompt;
    const withSentence = config.exampleSentence && sentenceAudio && text;
    currentClip = withSentence ? sentenceAudio : audio;
    scene.setFace('idle');
    // Typed out silently, so the word is easy to hear.
    say(withSentence ? `* "${blankOut(text, battle.current.expected)}"` : pick('turn'), { wait: false, quiet: true });
    hear();
    const result = battle.submit(await ask());
    currentClip = null;

    if (result.correct) await landHit(battle, result);
    else if (await takeHit(battle, result)) { battleOn = false; return true; }
  }
  return false;
}

// ------------------------------------------------------------- running away
/** Opens the "Run away?" box. STAY is selected, so a stray Enter keeps fighting. */
function askToRun() {
  if (!battleOn || confirming) return;
  confirming = true;
  const box = $('#run-box');
  box.innerHTML = `<p>Run away from ${escapeHtml(boss.name)}?</p><p class="dim">This fight won't be saved. Next time starts fresh.</p><nav class="menu"></nav>`;
  const close = (run) => {
    box.hidden = true;
    box.onkeydown = null;
    confirming = false;
    if (run) { battleOn = false; escape.abort(); } else focusInput();
  };
  for (const [label, run] of [['STAY', false], ['RUN AWAY', true]]) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    b.onclick = () => { sfx.select(); close(run); };
    box.querySelector('.menu').append(b);
  }
  box.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(false); }
    if (['ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
      e.preventDefault();
      [...box.querySelectorAll('button')].find((b) => b !== document.activeElement).focus();
    }
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
  };
  box.hidden = false;
  box.querySelector('button').focus();
}
$('#flee').addEventListener('click', askToRun);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !confirming) askToRun(); });

/** Nothing about the fight is kept. A run is only noted in Past Scores, and only once a word was tried. */
async function ranAway(battle) {
  currentClip = null;
  stopClip();
  miss.hidden = true;
  $('#answer-row').hidden = true;
  input.value = '';
  input.disabled = true;
  if (battle.attempted.size) {
    saveBattle({ date: new Date().toISOString(), list: list.id, boss: boss.name, rules: config.rules, ...battle.summary(false), result: 'Ran away' });
  }
  escape = new AbortController();
  scene.setFace('smug');
  await say(pick('flee'));
  title();
}

async function landHit(battle, result) {
  await throwLetters(result.given);
  const { mastered, total } = battle.provider.progress();
  scene.setFace('hurt');
  scene.bossHit(battle.streak);
  sfx.hit();
  drawHud(battle);
  if (result.comeback) callout('COMEBACK!');
  else if ([3, 5, 8, 12, 16, 20].includes(battle.streak)) { callout(`${battle.streak} IN A ROW!`); sfx.streak(); }

  let kind = result.comeback ? 'comeback' : 'hit';
  if (mastered === Math.ceil(total / 2)) kind = 'half';
  if (mastered === total - 1) kind = 'last';
  if (!result.won) await say(pick(kind));
  else await pause(700);
}

/** Returns true when the battle is lost. */
async function takeHit(battle, result) {
  const clip = battle.current.prompt.audio;
  scene.setFace('smug');
  scene.bossAttack();
  sfx.hurt();
  drawHud(battle);
  await say(pick('miss'));

  // Show both spellings and say the word again, linking the sound to the letters.
  currentClip = clip;
  const repairing = battle.rules.repair;
  showMiss(result, repairing ? 'Look closely, then press Enter to cover it up.' : 'Take a good look. Press Enter to go on.');
  hear();
  await pressed();
  let { outOfHearts } = result;

  if (repairing) {
    miss.hidden = true;
    say('* Now rebuild it from memory to win your heart back!', { wait: false, quiet: true });
    hear();
    const repair = battle.repair(await ask());
    outOfHearts = repair.outOfHearts;
    drawHud(battle);
    if (repair.correct) {
      sfx.heal();
      callout('HEART SAVED!');
      await say('* You put the word back together!', { quiet: true });
    } else {
      showMiss(repair, 'So close! One more look, then press Enter.');
      hear();
      await pressed();
    }
  }
  miss.hidden = true;
  currentClip = null;
  stopClip();
  input.value = '';

  if (!outOfHearts) return false;
  if (!battle.rules.keepProgress) return true;
  battle.rest();
  drawHud(battle);
  sfx.heal();
  scene.setFace('idle');
  await say(pick('rest'));
  return false;
}

function showMiss({ given, expected }, hint) {
  const d = diffLetters(given, expected);
  const word = (letters) => letters.map((l) => `<span class="${l.ok ? '' : 'bad'}">${escapeHtml(l.ch)}</span>`).join('');
  const size = Math.max(given.length, expected.length) > 16 ? 'long' : '';
  miss.innerHTML = `
    <div class="row typed"><span class="label">You typed</span><span class="word ${size}">${word(d.given)}</span></div>
    <div class="row right"><span class="label">It's spelled</span><span class="word ${size}">${word(d.expected)}</span></div>
    <div class="hint">${hint}</div>`;
  miss.hidden = false;
}

// ------------------------------------------------------------- other screens
/** Shows a screen with a row of buttons; arrow keys move, Enter chooses. */
function show(html, buttons, tall = false) {
  $('#battle').hidden = true;
  screen.hidden = false;
  screen.innerHTML = `${html}<nav class="menu ${tall ? 'tall' : ''}"></nav>`;
  const menu = screen.querySelector('.menu');
  for (const [label, action] of buttons) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    b.onclick = () => { sfx.select(); action(); };
    menu.append(b);
  }
  menu.onkeydown = (e) => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...menu.children];
    all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  };
  menu.firstChild.focus();
}
// If nothing is selected (say, after a click on empty space), any menu key selects the first button.
addEventListener('keydown', (e) => {
  if (screen.hidden || screen.contains(document.activeElement) || !/^(Enter|Arrow)/.test(e.key)) return;
  e.preventDefault();
  screen.querySelector('.menu button')?.focus();
});

function title() {
  scene.showBoss(false);
  const letters = [...'UNDERSPELL'].map((c, i) => `<i style="transform:translateY(${[0, 3, -2, 4, 0, 14, 8, 12, 9, 16][i]}px)${i > 4 ? ';color:var(--yellow)' : ''}">${c}</i>`).join('');
  show(`<h1>${letters}</h1><p class="sub">Where lost words fall.</p>`, [['PRESS ENTER TO START', fight], ['PAST SCORES', scores]], true);
}

function results(battle, won) {
  const s = battle.summary(won);
  saveBattle({ date: new Date().toISOString(), list: list.id, boss: boss.name, rules: config.rules, ...s });
  scene.showBoss(false);
  if (!won) sfx.lose();
  const practice = s.missedWords.length
    ? `<p class="dim">${won ? 'Tricky words you came back and beat:' : 'Words to practice before the rematch:'}</p><p class="practice">${s.missedWords.map(escapeHtml).join('  ·  ')}</p>`
    : '<p class="practice">Not a single miss!</p>';
  show(`<div class="results">
      <h2>${won ? 'YOU WON!' : 'THE WORDS SLIP AWAY...'}</h2>
      ${won ? `<div class="stars">${starText(s.stars)}</div>` : '<p>But no word is lost for good.</p>'}
      <p>Score ${s.score}  ·  ${s.firstTry}/${s.total} first try  ·  Best streak ${s.bestStreak}</p>
      ${practice}
    </div>`, [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', fight], ['TITLE', title]]);
}

function scores() {
  const rows = loadBattles().reverse().map((b) => `<tr>
      <td>${new Date(b.date).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
      <td>${escapeHtml(b.list)}</td><td>${escapeHtml(b.result)}</td><td class="stars">${b.score} ${'★'.repeat(b.stars)}</td><td>${b.firstTry}/${b.total}</td><td>${b.misses}</td><td>${b.missedWords.map(escapeHtml).join(', ') || '-'}</td></tr>`).join('');
  show(`<div class="scores"><h2>PAST SCORES</h2><div class="scroll">${rows
    ? `<table><tr><th>When</th><th>List</th><th>Result</th><th>Score</th><th>1st try</th><th>Misses</th><th>Tricky words</th></tr>${rows}</table>`
    : '<p class="dim">No battles yet. Go meet somebody.</p>'}</div></div>`, [['BACK', title]]);
}

// ------------------------------------------------------------- start up
async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return res.json();
}

try {
  config = await getJson('config.json');
  // review.html previews options with links like ?boss=blotch&rules=repair&hearts=8
  const params = new URLSearchParams(location.search);
  if (/^[a-z0-9-]+$/.test(params.get('boss') ?? '')) config.boss = params.get('boss');
  if (Object.hasOwn(RULES, params.get('rules') ?? '')) config.rules = params.get('rules');
  if (Number(params.get('hearts')) > 0) config.hearts = Math.min(12, Math.floor(Number(params.get('hearts'))));
  if (params.has('sentence')) config.exampleSentence = params.get('sentence') === '1';

  const [manifest, bossData] = await Promise.all([getJson('audio/manifest.json'), getJson(`bosses/${config.boss}.json`)]);
  boss = bossData;
  list = config.list === 'newest' ? manifest.lists.at(-1) : manifest.lists.find((l) => l.id === config.list);
  if (!list) throw new Error(`No word list called ${config.list}. Run: npm run audio`);
  stage.style.setProperty('--accent', boss.accent);
  const clips = list.words.flatMap((w) => [w.audio, config.exampleSentence && w.sentenceAudio]).filter(Boolean);
  await Promise.all([loadClips(clips), scene.loadBoss(config.boss, boss), document.fonts.load('28px VT323')]);
  title();
} catch (error) {
  console.error(error);
  screen.hidden = false;
  screen.innerHTML = `<div class="results"><h2>UH OH</h2><p>${escapeHtml(error.message)}</p></div>`;
}
