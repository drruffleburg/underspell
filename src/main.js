// The game's script, read top to bottom: load -> menus -> battle -> results.
// Each step is an async function that "awaits" the player, so the flow reads
// like ordinary sequential code. Nothing here ever times the player out.
import { Battle, RULES } from './engine/battle.js';
import { SpellingProvider, blankOut, mentions } from './challenges/spelling.js';
import { diffLetters } from './engine/diff.js';
import { floorWords, isUnlocked, highestUnlocked, recordClear } from './engine/towers.js';
import { loadBattles, saveBattle, loadProgress, saveProgress, loadMet, saveMet } from './engine/storage.js';
import { sfx, loadClips, playClip, stopClip, unlock, isMuted, toggleMute } from './ui/sound.js';
import * as scene from './ui/scene.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage'), input = $('#answer'), replay = $('#replay'), lineEl = $('#line'), miss = $('#miss'), screen = $('#screen');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const starText = (n) => '★'.repeat(n) + `<span>${'☆'.repeat(3 - n)}</span>`;

let config, manifest;
let bossOverride = null; // ?boss= from review.html: every week uses that boss
let boss; // the current boss's data file
/**
 * The battle being fought: { words, bossId, label, back, retry } and, in a
 * tower, { tower, index }, or for weekly words, { week }. back() and retry() say where the buttons lead.
 */
let setup = null;
let activeBattle = null; // the Battle in progress, if any
let starting = false; // a battle is loading: ignore repeat presses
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
/** True if the line shows a word that is still to be spelled in this battle. */
const spoils = (text) => Boolean(activeBattle) && setup.words.some(({ word }) => !activeBattle.provider.mastered.has(word) && mentions(text, word));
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

async function fight(next) {
  if (starting) return;
  starting = true;
  try {
    setup = next;
    boss = await loadBossData(setup.bossId);
    await Promise.all([
      scene.loadBoss(setup.bossId, boss),
      loadClips(setup.words.flatMap((w) => [w.audio, config.exampleSentence && w.sentenceAudio]).filter(Boolean)),
    ]);
  } finally {
    starting = false;
  }
  stage.style.setProperty('--accent', boss.accent);
  escape = new AbortController();
  const provider = new SpellingProvider(setup.words, { requeueAfter: config.requeueAfter });
  const battle = new Battle({ provider, hearts: config.hearts, rules: config.rules });
  activeBattle = battle;
  screen.hidden = true;
  $('#battle').hidden = false;
  $('#answer-row').hidden = true;
  $('#boss-name').textContent = boss.name;
  $('#player').textContent = config.playerName;
  drawHud(battle);
  scene.showBoss(true);
  battleOn = true;
  try {
    await introduce();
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

/** The boss's entrance, then (in a tower) a card explaining the floor's skill. */
async function introduce() {
  const met = loadMet();
  const floor = setup.tower?.floors[setup.index];
  const lines = floor?.intro ?? (met.includes(setup.bossId) ? [pick('again')] : boss.lines.intro);
  for (const line of lines) await say(line);
  if (!met.includes(setup.bossId)) saveMet([...met, setup.bossId]);
  if (!floor) return;
  miss.innerHTML = `<p class="card-title">FLOOR ${setup.index + 1}  ·  ${escapeHtml(floor.name)}</p>
    <p class="card-tip">${escapeHtml(floor.tip)}</p><div class="hint">Press Enter to start.</div>`;
  miss.hidden = false;
  await pressed();
  miss.hidden = true;
}

const bosses = new Map();
async function loadBossData(id) {
  if (!bosses.has(id)) bosses.set(id, await getJson(`bosses/${id}.json`));
  return bosses.get(id);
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
    saveBattle({ date: new Date().toISOString(), list: setup.label, boss: boss.name, rules: config.rules, ...battle.summary(false), result: 'Ran away' });
  }
  escape = new AbortController();
  scene.setFace('smug');
  await say(pick('flee'));
  activeBattle = null;
  setup.back();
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
// Esc on any menu screen goes back, like its BACK button (on results: TOWER, WEEKS or TITLE).
// Each screen sets goBack as it opens; null means there is nowhere to go back to.
let goBack = null;
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.repeat || screen.hidden || !goBack) return;
  e.preventDefault();
  sfx.select();
  goBack();
});

/**
 * Shows a screen with a row of buttons; arrow keys move, Enter chooses.
 * Esc runs back, or the BACK button if there is one.
 */
function show(html, buttons, tall = false, back = buttons.find(([label]) => label === 'BACK')?.[1] ?? null) {
  $('#battle').hidden = true;
  screen.hidden = false;
  goBack = back;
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
  screen.querySelector('[data-default], .menu button')?.focus();
});

function title() {
  scene.showBoss(false);
  const letters = [...'UNDERSPELL'].map((c, i) => `<i style="transform:translateY(${[0, 3, -2, 4, 0, 14, 8, 12, 9, 16][i]}px)${i > 4 ? ';color:var(--yellow)' : ''}">${c}</i>`).join('');
  show(`<h1>${letters}</h1><p class="sub">Where lost words fall.</p>`, [['WEEKLY WORDS', weekly], ['MASTERY TOWERS', towers], ['PAST SCORES', scores]], true, null);
}

// ------------------------------------------------------------- weekly words
const weekProgress = () => loadProgress().weekly ?? {};
const thisWeek = () => manifest.lists.find((l) => l.week === config.currentWeek) ?? manifest.lists.at(-1);

function startWeek(list) {
  fight({
    words: list.words,
    bossId: bossOverride ?? list.boss ?? config.boss,
    label: `Week ${list.week}`,
    week: list,
    back: () => weekly(list),
    retry: () => startWeek(list),
  });
}

/** Every week of the year in a grid. This week is marked and selected to start. */
function weekly(focus = thisWeek()) {
  const progress = weekProgress();
  $('#battle').hidden = true;
  scene.showBoss(false);
  screen.hidden = false;
  goBack = title;
  screen.innerHTML = `<div class="weeks">
      <h2>WEEKLY WORDS</h2>
      <p class="dim">Pick a week to battle its words. This week is week ${thisWeek().week}.</p>
      <nav class="week-grid"></nav>
      <p class="week-info"></p>
      <nav class="menu"><button type="button">BACK</button></nav>
    </div>`;
  const grid = screen.querySelector('.week-grid');
  const info = screen.querySelector('.week-info');
  for (const list of manifest.lists) {
    const now = list === thisWeek();
    const done = progress[list.id];
    const b = Object.assign(document.createElement('button'), { type: 'button', className: now ? 'now' : '' });
    b.innerHTML = `<span class="label">WEEK</span><span class="num">${list.week}</span><span class="stars">${done ? starText(done.stars) : now ? 'NOW' : ''}</span>`;
    b.onfocus = async () => {
      const name = (await loadBossData(bossOverride ?? list.boss ?? config.boss)).name;
      if (document.activeElement === b) info.textContent = `Week ${list.week}${now ? ' (this week)' : ''}  ·  ${list.words.length} words  ·  vs ${name}`;
    };
    b.onclick = () => { sfx.select(); startWeek(list); };
    if (list === focus) b.dataset.default = '';
    grid.append(b);
  }
  screen.querySelector('.menu button').onclick = () => { sfx.select(); title(); };
  const columns = 9;
  screen.querySelector('.weeks').onkeydown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (!step) return;
    e.preventDefault();
    const weeks = [...grid.children];
    const back = screen.querySelector('.menu button');
    const at = weeks.indexOf(document.activeElement);
    if (at === -1) { if (step < 0) weeks.at(-1).focus(); return; } // from BACK, up returns to the grid
    const next = at + step;
    if (next >= weeks.length) back.focus();
    else if (next >= 0) weeks[next].focus();
  };
  const start = grid.querySelector('[data-default]') ?? grid.firstChild;
  start.focus();
}

// ------------------------------------------------------------- mastery towers
const towerProgress = (tower) => loadProgress()[tower.id] ?? {};
const cleared = (tower) => tower.floors.filter((f) => towerProgress(tower)[f.id]).length;

function towers() {
  scene.showBoss(false);
  show(`<div class="towers"><h2>MASTERY TOWERS</h2><p class="dim">Pick a tower, then climb it one floor at a time.<br>Each floor opens when you beat the one below it.</p>
      </div>`,
  [...manifest.towers.map((t) => [`${t.name} (${t.grade})  ${cleared(t)}/${t.floors.length}`, () => towerScreen(t)]), ['BACK', title]], true);
}

/** preview: opened from review.html, so a win isn't saved as tower progress. */
function startFloor(tower, index, preview = false) {
  fight({
    words: floorWords(tower, index),
    bossId: tower.floors[index].boss,
    label: `${tower.id.toUpperCase()} floor ${index + 1}: ${tower.floors[index].name}`,
    tower,
    index,
    preview,
    back: () => towerScreen(tower, index),
    retry: () => startFloor(tower, index, preview),
  });
}

/** The floors, bottom to top. Locked floors can't be chosen. */
function towerScreen(tower, focus) {
  const progress = towerProgress(tower);
  focus ??= highestUnlocked(tower, progress);
  $('#battle').hidden = true;
  scene.showBoss(false);
  screen.hidden = false;
  goBack = towers;
  screen.innerHTML = `<div class="tower">
      <h2>${escapeHtml(tower.name)}</h2>
      <p class="dim">${escapeHtml(tower.grade)}  ·  ${cleared(tower)} of ${tower.floors.length} floors cleared</p>
      <nav class="floors"></nav>
      <aside class="floor-info"></aside>
      <nav class="menu"><button type="button">BACK</button></nav>
    </div>`;
  const floorList = screen.querySelector('.floors');
  const info = screen.querySelector('.floor-info');
  tower.floors.forEach((floor, i) => {
    const open = isUnlocked(tower, progress, i);
    const stars = progress[floor.id]?.stars ?? 0;
    const b = Object.assign(document.createElement('button'), { type: 'button', disabled: !open });
    b.innerHTML = `<span class="num">${i + 1}</span>${open
      ? `<span class="name">${escapeHtml(floor.name)}</span><span class="stars">${progress[floor.id] ? starText(stars) : 'NEW'}</span>`
      : '<span class="name">· · · locked · · ·</span>'}`;
    b.onfocus = () => showFloorInfo(info, floor, i);
    b.onclick = () => { sfx.select(); startFloor(tower, i); };
    if (i === focus) b.dataset.default = '';
    floorList.prepend(b); // floor 1 at the bottom
  });
  screen.querySelector('.menu button').onclick = () => { sfx.select(); towers(); };
  screen.querySelector('.tower').onkeydown = (e) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...screen.querySelectorAll('.floors button:not(:disabled), .menu button')];
    const next = all[all.indexOf(document.activeElement) + step];
    next?.focus();
  };
  const start = floorList.querySelector('[data-default]');
  start.focus();
  start.scrollIntoView({ block: 'center' });
}

async function showFloorInfo(info, floor, i) {
  const data = await loadBossData(floor.boss);
  info.innerHTML = `<div class="art">${data.layers.map((l) => `<img alt="" class="${l.mirror ? 'flip' : ''}" src="assets/bosses/${floor.boss}/${l.image === 'face' ? 'idle' : l.image}.png">`).join('')}</div>
    <p class="boss">${escapeHtml(data.name)}</p>
    <p class="skill">Floor ${i + 1}: ${escapeHtml(floor.name)}</p>
    <p class="tip">${escapeHtml(floor.tip)}</p>`;
}
// ------------------------------------------------------------- results
function results(battle, won) {
  const s = battle.summary(won);
  saveBattle({ date: new Date().toISOString(), list: setup.label, boss: boss.name, rules: config.rules, ...s });
  scene.showBoss(false);
  if (!won) sfx.lose();
  const { tower, index, week } = setup;
  let heading = won ? 'YOU WON!' : 'THE WORDS SLIP AWAY...';
  let unlockedLine = '';
  let buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], ['TITLE', title]];
  if (week) {
    if (won) {
      const all = loadProgress();
      saveProgress({ ...all, weekly: recordClear(all.weekly ?? {}, week.id, s.stars) });
    }
    buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], ['WEEKS', () => weekly(week)]];
  }
  if (tower) {
    const next = tower.floors[index + 1];
    if (won) {
      const all = loadProgress();
      const before = all[tower.id] ?? {};
      if (!setup.preview) saveProgress({ ...all, [tower.id]: recordClear(before, tower.floors[index].id, s.stars) });
      heading = next ? `FLOOR ${index + 1} CLEARED!` : 'TOWER CLEARED!';
      if (setup.preview) unlockedLine = '<p class="dim">Preview from the options page: not saved to the tower.</p>';
      else if (next && !before[tower.floors[index].id]) unlockedLine = `<p class="unlocked">Floor ${index + 2} is open: ${escapeHtml(next.name)}</p>`;
      buttons = next ? [['NEXT FLOOR', () => startFloor(tower, index + 1, setup.preview)], ['TOWER', () => towerScreen(tower, index + 1)]] : [['TOWER', () => towerScreen(tower, index)], ['TITLE', title]];
    } else {
      buttons = [['TRY AGAIN', setup.retry], ['TOWER', () => towerScreen(tower, index)]];
    }
  }
  activeBattle = null;
  const practice = s.missedWords.length
    ? `<p class="dim">${won ? 'Tricky words you came back and beat:' : 'Words to practice before the rematch:'}</p><p class="practice">${s.missedWords.map(escapeHtml).join('  ·  ')}</p>`
    : '<p class="practice">Not a single miss!</p>';
  show(`<div class="results">
      <h2>${heading}</h2>
      ${won ? `<div class="stars">${starText(s.stars)}</div>` : '<p>But no word is lost for good.</p>'}
      ${unlockedLine}
      <p>Score ${s.score}  ·  ${s.firstTry}/${s.total} first try  ·  Best streak ${s.bestStreak}</p>
      ${practice}
    </div>`, buttons, false, (buttons.find(([label]) => ['TOWER', 'WEEKS'].includes(label)) ?? buttons.find(([label]) => label === 'TITLE'))[1]);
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
  if (/^[a-z0-9-]+$/.test(params.get('boss') ?? '')) bossOverride = params.get('boss');
  if (Object.hasOwn(RULES, params.get('rules') ?? '')) config.rules = params.get('rules');
  if (Number(params.get('hearts')) > 0) config.hearts = Math.min(12, Math.floor(Number(params.get('hearts'))));
  if (params.has('sentence')) config.exampleSentence = params.get('sentence') === '1';

  manifest = await getJson('audio/manifest.json');
  if (!manifest.lists.length) throw new Error('No weekly word lists. Run: npm run audio');
  manifest.towers ??= [];
  await document.fonts.load('28px VT323');
  // review.html can open any floor directly, locked or not: ?tower=k1&floor=12
  const tower = manifest.towers.find((t) => t.id === params.get('tower'));
  const floor = Number(params.get('floor'));
  if (tower && floor >= 1 && floor <= tower.floors.length) startFloor(tower, floor - 1, true);
  else title();
} catch (error) {
  console.error(error);
  screen.hidden = false;
  screen.innerHTML = `<div class="results"><h2>UH OH</h2><p>${escapeHtml(error.message)}</p></div>`;
}
