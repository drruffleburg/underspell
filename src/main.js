// The game's script, read top to bottom: load -> menus -> battle -> results.
// Each step is an async function that "awaits" the player, so the flow reads
// like ordinary sequential code. Nothing here ever times the player out.
import { Battle, RULES } from './engine/battle.js';
import { SpellingProvider, blankOut, mentions, shuffle } from './challenges/spelling.js';
import { TypingProvider, LineTyper, keyFor, keysTaught, padKeyFor, padChar, enterLine } from './challenges/typing.js';
import { MathProvider, floorQuestions, poolBelow, pickWeighted, copyQuestion, filterAnswer, ANSWER_NOTE } from './challenges/math.js';
import { quickLimit, recordCopy, recordFact, weakness, isDue } from './engine/facts.js';
import { picture, problemHtml, tenFrames, factGrid, chartLegend } from './ui/pictures.js';
import { diffLetters } from './engine/diff.js';
import { floorWords, floorLines, isUnlocked, highestUnlocked, recordClear, recordBest } from './engine/towers.js';
import { loadBattles, saveBattle, loadProgress, saveProgress, loadMet, saveMet, loadFacts, saveFacts } from './engine/storage.js';
import { sfx, loadClips, playClip, stopClip, unlock, isMuted, toggleMute, startMusic, stopMusic, isMusicOn, toggleMusic } from './ui/sound.js';
import * as scene from './ui/scene.js';
import { openWorld, openRoom } from './ui/underworld.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage'), input = $('#answer'), replay = $('#replay'), lineEl = $('#line'), miss = $('#miss'), screen = $('#screen');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const starText = (n) => '★'.repeat(n) + `<span>${'☆'.repeat(3 - n)}</span>`;

let config, manifest;
let typingTowers = []; // typing/*.json: towers of lines to type, no recorded audio needed
const TYPING_TOWERS = ['keys', 'tenkey'];
const TYPING_MUSIC = 'assets/music/home-row-hustle.wav';
const MENU_MUSIC = 'assets/music/tower-lobby.wav';
let mathTowers = []; // math/*.json: towers of facts, no recorded audio needed
const MATH_TOWERS = ['ten', 'twenty', 'times', 'parts'];
const MATH_MUSIC = 'assets/music/number-garden.wav';
/** Every menu screen plays the lobby theme, with the MUSIC switch showing. */
function menuMusic() {
  $('#music').hidden = false;
  startMusic(MENU_MUSIC);
}
let bossOverride = null; // ?boss= from review.html: every week uses that boss
let boss; // the current boss's data file
/**
 * The battle being fought: { words, bossId, label, back, retry } and, in a
 * tower, { tower, index }, or for weekly words, { week }. back() and retry() say where the buttons lead.
 * A typing battle also has { lines, typing: { allowMistakes, hintDelay, taught, dictation, pad, endOnMiss } }.
 * endOnMiss: one slip too many ends the line at once and the boss hits (the tower's endLineOnMiss).
 * pad: a ten-key tower, typed on the number keypad (or the number row), with Enter after each number.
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
$('#mute').addEventListener('click', (e) => { toggleMute(); drawMute(); e.currentTarget.blur(); });
drawMute();
const drawMusic = () => { $('#music').textContent = isMusicOn() ? 'MUSIC ON' : 'MUSIC OFF'; };
$('#music').addEventListener('click', (e) => { toggleMusic(); drawMusic(); e.currentTarget.blur(); });
drawMusic();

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
const spoils = (text) => Boolean(activeBattle) && (setup.words ?? []).some(({ word }) => !activeBattle.provider.mastered.has(word) && mentions(text, word));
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
  $('#count').textContent = `${setup.lines ? 'LINES' : setup.questions ? 'FACTS' : 'WORDS'} ${mastered}/${total}`;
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
      setup.lines
        ? loadClips(setup.lines.map((l) => l.audio).filter(Boolean))
        : loadClips(setup.words.flatMap((w) => [w.audio, config.exampleSentence && w.sentenceAudio]).filter(Boolean)),
    ]);
    if (setup.lines && !setup.typing.dictation) boss = typingTalk(boss);
    if (setup.questions) boss = mathTalk(boss);
  } finally {
    starting = false;
  }
  stage.style.setProperty('--accent', boss.accent);
  escape = new AbortController();
  const provider = setup.lines
    ? new TypingProvider(setup.lines, { allowMistakes: setup.typing.allowMistakes, requeueAfter: config.requeueAfter })
    : setup.questions ? new MathProvider(setup.questions, { requeueAfter: config.requeueAfter, ordered: Boolean(setup.placement) })
      : new SpellingProvider(setup.words, { requeueAfter: config.requeueAfter });
  const battle = new Battle({ provider, hearts: config.hearts, rules: config.rules });
  activeBattle = battle;
  screen.hidden = true;
  $('#battle').hidden = false;
  $('#answer-row').hidden = true;
  $('#battle').classList.toggle('typing', Boolean(setup.lines));
  $('#battle').classList.toggle('math', Boolean(setup.questions));
  $('#typeline').hidden = $('#keyboard').hidden = $('#problem').hidden = true;
  $('#hearts').hidden = Boolean(setup.placement); // a placement run can't be lost
  answerKind = null;
  $('#dialogue').hidden = false;
  $('#boss-name').textContent = boss.name;
  $('#player').textContent = config.playerName;
  drawHud(battle);
  scene.showBoss(true);
  battleOn = true;
  const music = setup.questions ? MATH_MUSIC : setup.lines && !setup.typing.dictation ? TYPING_MUSIC : null;
  $('#music').hidden = !music;
  if (music) startMusic(music);
  else stopMusic(); // spelling and dictation floors speak words
  try {
    await introduce();
    if (setup.placement) { $('#answer-row').hidden = false; return await placementRounds(battle); }
    if (setup.lines) {
      if (await typingRounds(battle)) return results(battle, false);
    } else if (setup.questions) {
      $('#answer-row').hidden = false;
      if (await mathRounds(battle)) return results(battle, false);
    } else {
      $('#answer-row').hidden = false;
      if (await rounds(battle)) return results(battle, false);
    }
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
  const floor = setup.card ?? setup.tower?.floors[setup.index];
  const lines = floor?.intro ?? (met.includes(setup.bossId) ? [pick('again')] : boss.lines.intro);
  for (const line of lines) await say(line);
  if (!met.includes(setup.bossId)) saveMet([...met, setup.bossId]);
  if (!floor) return;
  miss.innerHTML = `<p class="card-title">${setup.card ? '' : `FLOOR ${setup.index + 1}  ·  `}${escapeHtml(floor.name)}</p>
    <p class="card-tip">${escapeHtml(floor.tip)}</p><div class="hint">Press Enter to start.</div>`;
  miss.hidden = false;
  await pressed();
  miss.hidden = true;
  if (setup.lines) await handsHome();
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

// ------------------------------------------------------------- typing
// A typing battle: a line appears, he types it key by key. A wrong key never
// gets through: the cursor waits, the key flashes red, and the mistake counts.
// A line with too many mistakes costs a heart and comes back later.
const typeline = $('#typeline'), typeText = $('#type-text'), typeNote = $('#type-note'), keyboard = $('#keyboard');
const ROWS = ['qwertyuiop', "asdfghjkl;'", 'zxcvbnm,./'];
/** How a key is named on the results screen and the miss box. */
const KEY_NAMES = { '\n': 'Enter', ' ': 'space', ';': 'semicolon', ',': 'comma', '.': 'period', '/': 'slash', "'": 'apostrophe', '?': 'Shift+?' };
const keyName = (ch) => KEY_NAMES[ch] ?? (/[A-Z]/.test(ch) ? `Shift+${ch}` : ch.toUpperCase());
const scoreOf = (s) => (s.slippedKeys ? { ...s, missedWords: s.slippedKeys.map(keyName) }
  : setup?.questions ? { ...s, missedWords: s.missedWords.map(factLabel), quick: activeBattle?.quickCount ?? 0 } : s);

// Bosses were written for spelling. In a typing battle they talk about lines and typing.
const TYPING_WORDS = { spell: 'type', spells: 'types', spelled: 'typed', spelling: 'typing', speller: 'typist', spellers: 'typists', word: 'line', words: 'lines' };
function typingTalk(data) {
  const swap = (text) => text.replace(/\b(spell(?:s|ed|ing|ers?)?|words?)\b/gi, (m) => {
    const to = TYPING_WORDS[m.toLowerCase()];
    if (m === m.toUpperCase()) return to.toUpperCase();
    return m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to;
  });
  return { ...data, lines: Object.fromEntries(Object.entries(data.lines).map(([kind, v]) => [kind, Array.isArray(v) ? v.map(swap) : swap(v)])) };
}

/** Which key, Shift and finger make a character, on this battle's keyboard. */
const keyOf = (ch) => (setup?.typing?.pad ? padKeyFor(ch) : keyFor(ch));

/** The number keypad, for ten-key towers. 5 has the bump. Enter is always lit. */
const PAD_ROWS = [['lock', '/', '*', '-'], ['7', '8', '9', '+'], ['4', '5', '6'], ['1', '2', '3', '\n'], ['0', '.']];
function buildPad(taught) {
  const key = (k, extra = '') => `<div class="k ${extra} ${k === '\n' || taught.has(k) ? '' : 'off'}" data-key="${escapeHtml(k)}">${{ '\n': 'ENTER', lock: 'NUM' }[k] ?? escapeHtml(k)}</div>`;
  keyboard.innerHTML = `<div class="pad">${PAD_ROWS.flat().map((k) => key(k, { 5: 'bump', '+': 'tall', '\n': 'tall enter', 0: 'wide', lock: 'lock' }[k] ?? '')).join('')}</div>
    <p class="pad-note">No keypad? The number row and the big Enter work too.</p>
    <span id="finger"></span>`;
}

/** The small keyboard. Keys not taught yet are dark. F and J have bumps. */
function buildKeyboard(taught) {
  if (setup.typing.pad) return buildPad(taught);
  const key = (k, label, extra = '') => `<div class="k ${extra} ${taught.has(k.endsWith('shift') ? 'shift' : k) ? '' : 'off'}" data-key="${escapeHtml(k)}">${escapeHtml(label)}</div>`;
  keyboard.innerHTML = `
    <div class="row" style="margin-left:62px">${[...ROWS[0]].map((k) => key(k, k.toUpperCase())).join('')}</div>
    <div class="row" style="margin-left:72px">${[...ROWS[1]].map((k) => key(k, k.toUpperCase(), k === 'f' || k === 'j' ? 'bump' : '')).join('')}</div>
    <div class="row" style="margin-left:28px">${key('left shift', 'SHIFT', 'wide')}${[...ROWS[2]].map((k) => key(k, k.toUpperCase())).join('')}${key('right shift', 'SHIFT', 'wide')}</div>
    <div class="row" style="margin-left:178px">${key(' ', '', 'space')}</div>
    <span id="finger"></span>`;
}
const keyEl = (k) => keyboard.querySelector(`[data-key="${CSS.escape(k)}"]`);

/** Lights the key (and Shift) for the next character, and names the finger. null clears it. */
function lightKeys(ch) {
  for (const el of keyboard.querySelectorAll('.next')) el.classList.remove('next');
  const finger = $('#finger');
  if (finger) finger.textContent = '';
  if (ch == null) return;
  const k = keyOf(ch);
  keyEl(k.key)?.classList.add('next');
  if (k.shift) keyEl(k.shiftKey)?.classList.add('next');
  if (finger) finger.textContent = (k.finger ?? '').toUpperCase();
}
function flashKey(k, cls) {
  const el = keyEl(k);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 160);
}

// Which Shift is held, to suggest the other hand's Shift.
let shiftHeld = null;
addEventListener('keydown', (e) => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') shiftHeld = e.code === 'ShiftLeft' ? 'left shift' : 'right shift'; }, true);
addEventListener('keyup', (e) => { if (e.key === 'Shift') shiftHeld = null; }, true);
addEventListener('blur', () => { shiftHeld = null; });

/** Draws the line: typed in white, the next key in yellow, the rest grey. Hidden letters show as _. */
function drawLine(typer, { hidden = false, bad = false, slips = new Set() } = {}) {
  const len = typer.text.length;
  // VT323 letters are 0.4em wide (+1px spacing). Long lines shrink, then wrap to two rows.
  const size = Math.max(26, Math.min(44, Math.floor(540 / (len * 0.4 + len / 30 + 1))));
  typeText.style.fontSize = `${size}px`;
  typeText.innerHTML = [...typer.text].map((ch, i) => {
    const cls = [i < typer.at ? 'ok' : i === typer.at ? 'at' : '', slips.has(i) ? 'slip' : '', i === typer.at && bad ? 'bad' : ''].join(' ');
    const shown = hidden && i >= typer.at ? '_' : ch === '\n' ? '⏎' : ch;
    return `<span class="${cls}${ch === '\n' ? ' enter' : ''}">${escapeHtml(shown)}</span>`;
  }).join('');
}
function typeNoteText(text, warn = false) {
  typeNote.textContent = text;
  typeNote.className = warn ? 'warn' : '';
}

/** The letters of a finished word fly at the boss from where they sit on the line. */
function throwWord(from, to) {
  if (scene.calm || to <= from) return;
  const stageBox = stage.getBoundingClientRect();
  const scale = stageBox.width / 640;
  const spans = [...typeText.children].slice(from, to);
  spans.forEach(async (span, i) => {
    const r = span.getBoundingClientRect();
    const x = (r.left - stageBox.left) / scale, y = (r.top - stageBox.top) / scale;
    const el = Object.assign(document.createElement('span'), { className: 'fly', textContent: span.textContent });
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, fontSize: typeText.style.fontSize });
    stage.append(el);
    await sleep(i * 35);
    const dx = 316 - x + (Math.random() - 0.5) * 60, dy = 120 - y;
    el.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) rotate(${i % 2 ? 200 : -200}deg) scale(.7)` }], { duration: 360, easing: 'ease-in', fill: 'forwards' });
    await sleep(360);
    el.remove();
  });
}

let lastSlips = new Set(); // positions in the last line that had a wrong press

/** Types one line, key by key. Resolves with the keystroke log when the last key is right. */
function typeLine(challenge) {
  const { text, dictation } = challenge.prompt;
  const typer = new LineTyper(text);
  const { hintDelay, allowMistakes, endOnMiss } = setup.typing;
  const slips = new Set();
  let revealed = !dictation; // a dictated word shows once too many keys slip, so he can finish it
  let hintTimer;
  let wordStart = 0;
  const draw = (bad = false) => drawLine(typer, { hidden: !revealed, bad });
  // The hint lights at once on early floors; later it waits, so eyes stay on the line. After a slip it lights at once.
  const hint = (now = false) => {
    clearTimeout(hintTimer);
    lightKeys(null);
    if (!revealed || typer.done) return;
    if (now || !hintDelay) lightKeys(typer.expected);
    else hintTimer = setTimeout(() => lightKeys(typer.expected), hintDelay);
  };
  $('#dialogue').hidden = true;
  typeline.hidden = keyboard.hidden = false;
  typeline.classList.remove('done');
  typeNoteText(dictation ? 'Tab: hear it again' : '');
  if (document.activeElement !== document.body) document.activeElement?.blur?.();
  draw();
  hint();
  return new Promise((resolve, reject) => {
    const stop = () => { removeEventListener('keydown', onKey, true); clearTimeout(hintTimer); };
    const onKey = (e) => {
      // On a ten-key tower the keypad types digits even with Num Lock off, and Enter ends each number.
      const ch = setup.typing.pad ? padChar(e) : e.key;
      if (confirming || e.metaKey || e.ctrlKey || e.altKey || ch?.length !== 1) return; // Shift, Enter, Esc, Tab...
      e.preventDefault(); // no scrolling on space, no quick find on ' and /
      if (e.repeat) return; // a held key doesn't type twice, and isn't a mistake
      if (e.getModifierState?.('CapsLock') && /[a-z]/i.test(ch)) { typeNoteText('Caps Lock is on. Press it to turn it off.', true); return; }
      const want = typer.expected;
      const result = typer.press(ch);
      if (result === 'wrong') {
        slips.add(typer.at);
        sfx.wrong();
        flashKey(keyOf(ch).key, 'bad');
        typeline.classList.remove('shake');
        void typeline.offsetWidth;
        typeline.classList.add('shake');
        if (!revealed && typer.mistakes > allowMistakes) { revealed = true; typeNoteText('Here it is. Type it to go on.', true); }
        draw(true);
        if (endOnMiss && typer.mistakes > allowMistakes) {
          // One slip too many: the line ends here and the boss hits, no need to finish it.
          stop();
          typer.cut();
          lightKeys(null);
          lastSlips = slips;
          resolve(typer.log());
          return;
        }
        hint(true);
        return;
      }
      sfx.key();
      flashKey(keyOf(ch).key, 'down');
      const k = keyOf(want);
      if (k.shift && shiftHeld && shiftHeld !== k.shiftKey) typeNoteText(`Tip: the ${k.shiftKey} is easier for ${want}.`, true);
      else if (typeNote.className === 'warn' && revealed) typeNoteText(dictation ? 'Tab: hear it again' : '');
      draw();
      const gap = want === ' ' || want === '\n';
      if (gap || result === 'done') {
        throwWord(wordStart, gap ? typer.at - 1 : typer.at);
        wordStart = typer.at;
      }
      if (result === 'done') {
        stop();
        lightKeys(null);
        typeline.classList.add('done');
        lastSlips = slips;
        resolve(typer.log());
        return;
      }
      hint();
    };
    addEventListener('keydown', onKey, true);
    whenAborted(reject, stop);
  });
}

/**
 * Before each battle: hands on the home keys. Waits for F and J pressed
 * together, or on a ten-key tower, 4, 5 and 6.
 */
async function handsHome() {
  const { pad } = setup.typing;
  const home = pad ? ['4', '5', '6'] : ['f', 'j'];
  const keyOfEvent = (e) => (pad ? padChar(e) : e.key.toLowerCase());
  buildKeyboard(setup.typing.taught);
  keyboard.hidden = false;
  lightKeys(null);
  for (const k of home) keyEl(k).classList.add('next');
  $('#finger').textContent = pad ? 'RIGHT HAND' : 'POINTERS';
  say(pad ? '* Pointer on 4, middle on the bump on 5, ring on 6. Press all three together.'
    : '* Put your pointer fingers on the bumps, and press F and J together.', { wait: false, quiet: true });
  await new Promise((resolve, reject) => {
    const down = {}; // key -> when it went down, while held
    const stop = () => { removeEventListener('keydown', onDown, true); removeEventListener('keyup', onUp, true); };
    const onDown = (e) => {
      const k = keyOfEvent(e);
      if (confirming || !home.includes(k)) return;
      e.preventDefault();
      down[k] = e.timeStamp;
      flashKey(k, 'down');
      const times = home.map((h) => down[h]);
      if (times.every(Boolean) && Math.max(...times) - Math.min(...times) < 1500) { stop(); resolve(); }
    };
    const onUp = (e) => { delete down[keyOfEvent(e)]; };
    addEventListener('keydown', onDown, true);
    addEventListener('keyup', onUp, true);
    whenAborted(reject, stop);
  });
  lightKeys(null);
  sfx.select();
  await pause(250);
}

/** Line after line until the boss falls (false) or the player does (true). */
async function typingRounds(battle) {
  while (battle.nextChallenge()) {
    scene.setFace('idle');
    const { dictation, audio } = battle.current.prompt;
    if (dictation) { currentClip = audio; hear(); }
    const result = battle.submit(await typeLine(battle.current));
    currentClip = null;
    stopClip();
    if (!result.correct && setup.typing.endOnMiss) {
      if (await quickTypingHit(battle, result)) { battleOn = false; return true; }
      continue;
    }
    await pause(scene.calm ? 150 : 420); // the last word lands
    typeline.hidden = true;
    $('#dialogue').hidden = false;
    if (result.correct) await landHit(battle, result);
    else if (await takeTypingHit(battle, result)) { battleOn = false; return true; }
  }
  return false;
}

/**
 * On a tower with endLineOnMiss: the line stopped at the slip. The boss hits
 * at once, the slipped key shows for a moment, and the next line comes up,
 * with no boss talk or box to close. The missed line comes back later.
 * Returns true when the battle is lost.
 */
async function quickTypingHit(battle, result) {
  scene.setFace('smug');
  scene.bossAttack();
  sfx.hurt();
  drawHud(battle);
  const keys = [...new Set(result.slipped)].map(keyName).join(', ');
  typeNoteText(`Slipped: ${keys}. New line!`, true);
  await pause(scene.calm ? 500 : 900);
  if (!result.outOfHearts) return false;
  typeline.hidden = true;
  $('#dialogue').hidden = false;
  if (!battle.rules.keepProgress) return true;
  battle.rest();
  drawHud(battle);
  sfx.heal();
  scene.setFace('idle');
  await say(pick('rest'));
  return false;
}

/** Too many slips: the boss hits back, and the line shows which keys slipped. Returns true when the battle is lost. */
async function takeTypingHit(battle, result) {
  scene.setFace('smug');
  scene.bossAttack();
  sfx.hurt();
  drawHud(battle);
  await say(pick('miss'));
  const typer = Object.assign(new LineTyper(result.expected), { at: result.expected.length });
  drawLine(typer, { slips: lastSlips });
  const keys = [...new Set(result.slipped)].map((ch) => `${keyName(ch)} <span class="dim">(${keyOf(ch).finger})</span>`).join(',  ');
  miss.innerHTML = `
    <p class="card-title">${battle.current.prompt.dictation ? "It's spelled" : 'The line'}</p>
    <p class="slip-line">${typeText.innerHTML}</p>
    <p class="slipped">Slipped: ${keys}</p>
    <div class="hint">This one comes back soon. Press Enter to go on.</div>`;
  miss.classList.add('typing-miss');
  miss.hidden = false;
  await pressed();
  miss.hidden = true;
  miss.classList.remove('typing-miss');
  if (!result.outOfHearts) return false;
  if (!battle.rules.keepProgress) return true;
  battle.rest();
  drawHud(battle);
  sfx.heal();
  scene.setFace('idle');
  await say(pick('rest'));
  return false;
}

function endTyping() {
  typeline.hidden = keyboard.hidden = true;
  $('#dialogue').hidden = false;
  lightKeys(null);
}

/** Floor 25 and the like: spelling words he has already beaten, said aloud, to type. */
function dictationLines(n) {
  const progress = loadProgress();
  const ok = (w) => w.audio && /^[a-z']+$/i.test(w.word);
  const beaten = [
    ...manifest.lists.filter((l) => progress.weekly?.[l.id]).flatMap((l) => l.words),
    ...manifest.towers.flatMap((t) => t.floors.filter((f) => f.words && progress[t.id]?.[f.id]).flatMap((f) => f.words)),
  ].filter(ok);
  // Not enough beaten yet: this week's words, then any week's.
  const more = [...shuffle(thisWeek().words), ...shuffle(manifest.lists.flatMap((l) => l.words))].filter(ok);
  const words = [...new Map([...shuffle(beaten), ...more].map((w) => [w.word.toLowerCase(), w])).values()].slice(0, n);
  return words.map((w) => ({ text: w.word, audio: config.exampleSentence && w.sentenceAudio ? w.sentenceAudio : w.audio, dictation: true }));
}

function startTypingFloor(tower, index, preview = false) {
  const floor = tower.floors[index];
  const lines = floor.dictation ? dictationLines(floor.dictation)
    : floorLines(tower, index).map((l) => (tower.pad ? { text: enterLine(l.text) } : l));
  const waitFrom = tower.floors.findIndex((f) => f.id === tower.hintsWaitFrom);
  fight({
    lines,
    words: floor.dictation ? lines.map((l) => ({ word: l.text })) : [], // so boss lines never show a dictated word
    typing: {
      allowMistakes: floor.allowMistakes ?? tower.allowMistakes ?? 1,
      hintDelay: waitFrom >= 0 && index >= waitFrom ? (tower.hintDelay ?? 1200) : 0,
      taught: keysTaught(tower, index),
      dictation: Boolean(floor.dictation),
      pad: Boolean(tower.pad),
      endOnMiss: Boolean(tower.endLineOnMiss),
    },
    bossId: floor.boss,
    label: `${tower.id.toUpperCase()} floor ${index + 1}: ${floor.name}`,
    tower,
    index,
    preview,
    back: () => towerScreen(tower, index),
    retry: () => startTypingFloor(tower, index, preview),
  });
}

// ------------------------------------------------------------- math
// A math battle: the question shows big in its own box, he types a number.
// Time is measured but never shown. A first try that is right and quicker
// than his threshold gets a QUICK! and lights its square on the fact chart.
const problem = $('#problem');
let answerKind = null; // the kind of answer the box expects, while a math question is open

// Bosses were written for spelling. In a math battle they use their math lines, and the rest talk about numbers.
const MATH_WORDS = { spell: 'solve', spells: 'solves', spelled: 'solved', spelling: 'solving', speller: 'solver', spellers: 'solvers', word: 'number', words: 'numbers', letter: 'number', letters: 'numbers' };
function mathTalk(data) {
  const swap = (text) => text.replace(/\b(spell(?:s|ed|ing|ers?)?|words?|letters?)\b/gi, (m) => {
    const to = MATH_WORDS[m.toLowerCase()];
    if (m === m.toUpperCase()) return to.toUpperCase();
    return m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to;
  });
  const lines = Object.fromEntries(Object.entries(data.lines).map(([kind, v]) => [kind, Array.isArray(v) ? v.map(swap) : swap(v)]));
  return { ...data, lines: { ...lines, ...data.math } };
}

// Letters are ignored on number floors; on < > = floors, comma and period stand in for < and >.
input.addEventListener('input', () => {
  if (!answerKind) return;
  const typed = answerKind === 'compare' ? input.value.replace(/,/g, '<').replace(/\./g, '>') : input.value;
  const kept = filterAnswer(typed, answerKind);
  if (kept !== input.value) input.value = kept;
});

function showProblem(q) {
  $('#dialogue').hidden = true;
  answerKind = q.answer;
  input.inputMode = ['number', 'estimate'].includes(q.answer) ? 'decimal' : 'text';
  const pic = q.picture ? tenFrames(q.picture, 'big') : '';
  problem.innerHTML = `${pic}<p class="problem-text">${problemHtml(q.prompt.text, escapeHtml)}</p>${ANSWER_NOTE[q.answer] ? `<span class="problem-note">${escapeHtml(ANSWER_NOTE[q.answer])}</span>` : ''}`;
  problem.classList.toggle('long', q.text.length > 18);
  problem.classList.toggle('with-pic', Boolean(pic));
  problem.hidden = false;
}
function hideProblem() {
  problem.hidden = true;
  $('#dialogue').hidden = false;
}

const SAY = { y: 'yes', n: 'no', p: 'prime', c: 'composite' };
const answerText = (q, value) => SAY[value] ?? value;
/** How a question is named in the practice list and Past Scores: "9 + 6", "7 dots". */
function factLabel(id) {
  const q = setup?.questions?.find((x) => x.id === id);
  if (!q) return id;
  if (q.picture) return `${q.expected} dots`;
  return q.text.replace(/ = \?$/, '');
}
/** The question with its answer filled in: "9 + 6 = 15". */
function solved(q) {
  const right = `<span class="good">${escapeHtml(answerText(q, q.expected))}</span>`;
  if (q.picture) return `It's ${right}`;
  const html = problemHtml(q.text, escapeHtml);
  return html.includes('class="blank"') ? html.replace(/<span class="blank">[_?]<\/span>/, right) : `${html}: ${right}`;
}

function showMathMiss(q, { given }, hint) {
  miss.innerHTML = `
    <p class="card-title"><span class="dim">You typed</span> <span class="bad">${escapeHtml(answerText(q, given.toLowerCase()))}</span><span class="dim">  ·  </span>${solved(q)}</p>
    ${q.explain ? `<p class="worked">${escapeHtml(q.explain)}</p>` : ''}
    <div class="pic">${picture(q.model ?? (q.picture && { ...q.picture, type: 'tenFrame' }))}</div>
    <div class="hint">${hint}</div>`;
  miss.classList.add('math-miss');
  miss.hidden = false;
}

/** Saves a first try to fact memory. Plays from review.html aren't saved. */
function remember(q, correct, ms) {
  let memory = loadFacts();
  const quick = Boolean(correct && q.timed && ms <= quickLimit(memory, q.timed, config.math));
  if (setup.preview) return quick;
  if (q.copy) { if (correct) memory = recordCopy(memory, ms); } else if (q.fact) memory = recordFact(memory, q.fact, { correct, quick });
  saveFacts(memory);
  return quick;
}

/** Asks one question. Resolves with what was typed and how long it took, in ms. */
async function askProblem(q) {
  scene.setFace('idle');
  showProblem(q);
  const start = performance.now();
  const given = await ask();
  return { given, ms: performance.now() - start };
}

/** Question after question until the boss falls (false) or the player does (true). */
async function mathRounds(battle) {
  battle.quickCount = 0;
  while (battle.nextChallenge()) {
    const q = battle.current;
    const first = !battle.attempted.has(q.id);
    const { given, ms } = await askProblem(q);
    const result = battle.submit(given);
    if (first) result.quick = remember(q, result.correct, ms);
    if (result.quick) battle.quickCount++;
    hideProblem();
    if (result.correct) await landHit(battle, result);
    else if (await takeMathHit(battle, result)) { battleOn = false; return true; }
  }
  answerKind = null;
  return false;
}

/** A miss: the boss hits back, then the trick is worked through with a picture. Returns true when the battle is lost. */
async function takeMathHit(battle, result) {
  const q = battle.current;
  scene.setFace('smug');
  scene.bossAttack();
  sfx.hurt();
  drawHud(battle);
  await say(pick('miss'));
  const repairing = battle.rules.repair;
  showMathMiss(q, result, repairing ? 'Take a good look, then press Enter to try it again.' : "It'll be back soon. Press Enter to go on.");
  await pressed();
  miss.hidden = true;
  miss.classList.remove('math-miss');
  let { outOfHearts } = result;
  if (repairing) {
    const { given } = await askProblem(q);
    const repair = battle.repair(given);
    hideProblem();
    outOfHearts = repair.outOfHearts;
    drawHud(battle);
    if (repair.correct) {
      sfx.heal();
      callout('HEART SAVED!');
      await say('* You worked it out!', { quiet: true });
    } else {
      showMathMiss(q, repair, 'So close! One more look, then press Enter.');
      await pressed();
      miss.hidden = true;
      miss.classList.remove('math-miss');
    }
  }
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

/** Fact memory as a weight: weak facts come up more in reviews and Refresh. */
const factWeight = (memory) => (q) => (q.fact ? weakness(memory.facts[q.fact]) : 1);

function startMathFloor(tower, index, preview = false) {
  const floor = tower.floors[index];
  fight({
    questions: floorQuestions(tower, index, { weight: factWeight(loadFacts()) }),
    words: [],
    bossId: floor.boss,
    label: `${tower.name} floor ${index + 1}: ${floor.name}`,
    tower,
    index,
    preview,
    back: () => towerScreen(tower, index),
    retry: () => startFloor(tower, index, preview),
  });
}

/** The highest floor cleared, or -1. */
const topCleared = (tower) => tower.floors.findLastIndex((f) => towerProgress(tower)[f.id]);

/** Facts met on cleared floors that are due: not known yet, or known but not seen for a week. */
function dueFacts(tower) {
  const memory = loadFacts();
  const keys = new Set(poolBelow(tower, topCleared(tower)).map((q) => q.fact).filter(Boolean));
  return [...keys].filter((k) => isDue(memory.facts[k])).length;
}
function factsDueText(tower) {
  if (topCleared(tower) < 0) return '';
  const n = dueFacts(tower);
  return n ? `  ·  <span class="due">${n} fact${n === 1 ? '' : 's'} due</span>` : '';
}

/** Refresh: 15 from the floors already cleared, the facts most due first. Not a floor, so it never locks or unlocks anything. */
function startRefresh(tower) {
  const memory = loadFacts();
  const weight = (q) => (q.fact ? weakness(memory.facts[q.fact]) * (isDue(memory.facts[q.fact]) ? 2 : 1) : 1);
  fight({
    questions: pickWeighted(poolBelow(tower, topCleared(tower)), 15, weight),
    words: [],
    bossId: tower.refreshBoss ?? tower.floors[0].boss,
    label: `${tower.name}: Refresh`,
    card: { name: 'REFRESH', tip: 'Facts from the floors you have cleared, the ones that need practice most.' },
    tower,
    refresh: true,
    back: () => towerScreen(tower),
    retry: () => startRefresh(tower),
  });
}

function mathTowerButtons(tower) {
  const buttons = [];
  if (topCleared(tower) < tower.floors.length - 2) buttons.push(['TEST OUT', () => startPlacement(tower)]);
  if (topCleared(tower) >= 0) buttons.push(['REFRESH', () => startRefresh(tower)]);
  buttons.push(['FACT CHART', () => chartScreen(tower)]);
  return buttons;
}

/** The fact chart: a 0-10 grid for adding and one for times, lit by how well each fact is known. */
function chartScreen(tower) {
  const memory = loadFacts();
  const add = factGrid('+', memory), mul = factGrid('x', memory);
  const known = (c) => `${c.known} known${c.quick ? `, ${c.quick} quick once` : ''}`;
  show(`<div class="chart">
      <h2>FACT CHART</h2>
      <div class="grids">
        <div><p>ADDING  <span class="dim">${known(add.counts)}</span></p>${add.html}</div>
        <div><p>TIMES  <span class="dim">${known(mul.counts)}</span></p>${mul.html}</div>
      </div>
      ${chartLegend()}
    </div>`, [['BACK', () => towerScreen(tower)]]);
}

// ------------------------------------------------------------- test out
// A placement run at the tower's door: two questions from each floor, in
// order, starting at the first floor not yet cleared. Both right (and quick,
// on fact floors) passes the floor. The first floor that doesn't pass is where
// the climb starts; every floor below it is cleared with no stars yet.
function startPlacement(tower) {
  const start = topCleared(tower) + 1;
  const questions = [0, 1, 2].map(() => copyQuestion());
  tower.floors.forEach((floor, i) => {
    if (i < start || floor.review || i === tower.floors.length - 1) return;
    const pool = floorQuestions({ ...tower, reviewFacts: 0, floors: tower.floors }, i).filter((q) => !q.copy);
    for (const q of pool.slice(0, 2)) questions.push({ ...q, id: `${i}: ${q.id}`, floorIndex: i });
  });
  fight({
    questions,
    words: [],
    bossId: tower.refreshBoss ?? tower.floors[0].boss,
    label: `${tower.name}: Test out`,
    card: { name: 'TEST OUT', tip: 'Two questions from each floor, climbing up. Get both right to skip the floor. No hearts to lose: when one is tricky, that is where your climb starts.' },
    tower,
    placement: true,
    back: () => towerScreen(tower),
    retry: () => startPlacement(tower),
  });
}

async function placementRounds(battle) {
  const { tower } = setup;
  let stopAt = null;
  while (battle.nextChallenge()) {
    const q = battle.current;
    const { given, ms } = await askProblem(q);
    const { correct } = battle.provider.check(q, given);
    const quick = remember(q, correct, ms);
    battle.provider.master(q);
    hideProblem();
    if (q.copy) { drawHud(battle); continue; }
    if (correct && (quick || !q.timed)) {
      scene.setFace('hurt');
      scene.bossHit(1);
      sfx.hit();
      drawHud(battle);
      if (quick) callout('QUICK!');
      await pause(scene.calm ? 200 : 600);
    } else {
      stopAt = q.floorIndex;
      break;
    }
  }
  battleOn = false;
  answerKind = null;
  $('#answer-row').hidden = true;
  const start = topCleared(tower) + 1;
  // Passed everything tested: the climb starts at the final floor.
  const climb = stopAt ?? tower.floors.length - 1;
  const all = loadProgress();
  let progress = all[tower.id] ?? {};
  for (let i = start; i < climb; i++) progress = recordClear(progress, tower.floors[i].id, 0);
  if (!setup.preview) saveProgress({ ...all, [tower.id]: progress });
  scene.setFace(climb > start ? 'beaten' : 'idle');
  await say(climb > start ? `* You skip ${climb - start} floor${climb - start === 1 ? '' : 's'}! The climb starts at floor ${climb + 1}.` : '* Good to know! The climb starts right here.');
  activeBattle = null;
  scene.showBoss(false);
  show(`<div class="results">
      <h2>${climb > start ? 'FLOORS SKIPPED!' : 'READY TO CLIMB'}</h2>
      <p>${climb > start ? `Floors ${start + 1} to ${climb} are cleared. Go back any time to win their stars.` : 'Start at the first floor. Every floor teaches a trick.'}</p>
      <p class="unlocked">Your climb starts at floor ${climb + 1}: ${escapeHtml(tower.floors[climb].name)}</p>
    </div>`, [['TOWER', () => towerScreen(tower, climb)], ['TITLE', title]], false, () => towerScreen(tower, climb));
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
  miss.classList.remove('typing-miss', 'math-miss');
  $('#answer-row').hidden = $('#problem').hidden = true;
  endTyping();
  input.value = '';
  input.disabled = true;
  if (battle.attempted.size) {
    saveBattle({ date: new Date().toISOString(), list: setup.label, boss: boss.name, rules: config.rules, ...scoreOf(battle.summary(false)), result: 'Ran away' });
  }
  escape = new AbortController();
  scene.setFace('smug');
  await say(pick('flee'));
  activeBattle = null;
  setup.back();
}

async function landHit(battle, result) {
  if (!setup.lines) await throwLetters(result.given);
  const { mastered, total } = battle.provider.progress();
  scene.setFace('hurt');
  scene.bossHit(battle.streak);
  sfx.hit();
  drawHud(battle);
  if (result.comeback) callout('COMEBACK!');
  else if ([3, 5, 8, 12, 16, 20].includes(battle.streak)) { callout(`${battle.streak} IN A ROW!`); sfx.streak(); }
  else if (result.quick) callout('QUICK!');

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
  menuMusic();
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
  exploring = false;
  scene.showBoss(false);
  const letters = [...'UNDERSPELL'].map((c, i) => `<i style="transform:translateY(${[0, 3, -2, 4, 0, 14, 8, 12, 9, 16][i]}px)${i > 4 ? ';color:var(--yellow)' : ''}">${c}</i>`).join('');
  show(`<h1>${letters}</h1><p class="sub">Where lost words fall.</p>`, [['WANDER BELOW', () => underworld()], ['WEEKLY WORDS', () => weekly()], ['MASTERY TOWERS', () => towers()], ['PAST SCORES', scores]], true, null);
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
  menuMusic();
  const leave = exploring ? () => underworld('board') : title;
  goBack = leave;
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
  screen.querySelector('.menu button').onclick = () => { sfx.select(); leave(); };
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

/** Mastery towers come in two kinds: spelling and typing. Progress is kept apart. */
function towers(focus) {
  scene.showBoss(false);
  show(`<div class="towers"><h2>MASTERY TOWERS</h2><p class="dim">Spelling towers climb through words.<br>Typing towers teach your fingers the keys.<br>Math towers make number facts automatic.</p>
      </div>`,
  [['SPELLING', spellingTowers], ['TYPING', typingTowerList], ['MATH', mathTowerList], ['BACK', title]], true);
  const at = { typing: 1, math: 2 }[focus];
  if (at) screen.querySelectorAll('.menu button')[at].focus();
}

const towerButton = (t) => [`${t.name} (${t.grade})  ${cleared(t)}/${t.floors.length}`, () => towerScreen(t)];

function spellingTowers() {
  scene.showBoss(false);
  show(`<div class="towers"><h2>SPELLING TOWERS</h2><p class="dim">Pick a tower, then climb it one floor at a time.<br>Each floor opens when you beat the one below it.</p>
      </div>`,
  [...manifest.towers.map(towerButton), ['BACK', () => towers()]], true);
}

function typingTowerList() {
  scene.showBoss(false);
  show(`<div class="towers"><h2>TYPING TOWERS</h2><p class="dim">Learn to type without looking, a few keys at a time.<br>No clock: careful beats quick.</p>
      </div>`,
  [...typingTowers.map(towerButton), ['BACK', () => towers('typing')]], true);
}
function mathTowerList() {
  scene.showBoss(false);
  show(`<div class="towers"><h2>MATH TOWERS</h2><p class="dim">Each floor teaches one trick for a set of facts.<br>No clock: think it through, then answer.</p>
      </div>`,
  [...mathTowers.map(towerButton), ['BACK', () => towers('math')]], true);
}
const towerList = (tower) => ({ typing: typingTowerList, math: mathTowerList }[tower.kind] ?? spellingTowers);

/** preview: opened from review.html, so a win isn't saved as tower progress. */
function startFloor(tower, index, preview = false) {
  if (tower.kind === 'typing') return startTypingFloor(tower, index, preview);
  if (tower.kind === 'math') return startMathFloor(tower, index, preview);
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
  // Wandering the Underworld, "the tower" is the tower itself: back to the floor's room, or the lobby.
  if (exploring) return towerRoom(tower, focus ?? -1, focus == null ? 'board' : 'boss');
  const progress = towerProgress(tower);
  focus ??= highestUnlocked(tower, progress);
  $('#battle').hidden = true;
  scene.showBoss(false);
  screen.hidden = false;
  menuMusic();
  goBack = towerList(tower);
  screen.innerHTML = `<div class="tower">
      <h2>${escapeHtml(tower.name)}</h2>
      <p class="dim">${escapeHtml(tower.grade)}  ·  ${cleared(tower)} of ${tower.floors.length} floors cleared${tower.kind === 'math' ? factsDueText(tower) : ''}</p>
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
    b.onfocus = () => showFloorInfo(info, floor, i, progress[floor.id]);
    b.onclick = () => { sfx.select(); startFloor(tower, i); };
    if (i === focus) b.dataset.default = '';
    floorList.prepend(b); // floor 1 at the bottom
  });
  const menu = screen.querySelector('.tower .menu');
  menu.querySelector('button').onclick = () => { sfx.select(); goBack(); };
  if (tower.kind === 'math') {
    for (const [label, action] of mathTowerButtons(tower).reverse()) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      b.onclick = () => { sfx.select(); action(); };
      menu.prepend(b);
    }
  }
  screen.querySelector('.tower').onkeydown = (e) => {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (side && menu.contains(document.activeElement)) {
      e.preventDefault();
      const all = [...menu.children];
      all[(all.indexOf(document.activeElement) + side + all.length) % all.length].focus();
      return;
    }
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

async function showFloorInfo(info, floor, i, done) {
  const data = await loadBossData(floor.boss);
  const best = done?.kpm ? `<p class="skill">Best: ${done.kpm} keys a minute</p>`
    : done?.wpm ? `<p class="skill">Best: ${done.wpm} words a minute</p>` : '';
  info.innerHTML = `<div class="art">${data.layers.map((l) => `<img alt="" class="${l.mirror ? 'flip' : ''}" src="assets/bosses/${floor.boss}/${l.image === 'face' ? 'idle' : l.image}.png">`).join('')}</div>
    <p class="boss">${escapeHtml(data.name)}</p>
    <p class="skill">Floor ${i + 1}: ${escapeHtml(floor.name)}</p>
    <p class="tip">${escapeHtml(floor.tip)}</p>${best}`;
}
// ------------------------------------------------------------- the underworld
// WANDER BELOW: the same towers and battles, reached by walking a cave
// (src/ui/underworld.js draws it). While exploring, every way back to "the
// tower" leads to the tower's rooms instead of its floor list.
let exploring = false;
const allTowers = () => [...manifest.towers, ...typingTowers, ...mathTowers];
const ROOM_MUSIC = { typing: TYPING_MUSIC, math: MATH_MUSIC };

function enterView(back, music = MENU_MUSIC) {
  $('#battle').hidden = true;
  scene.showBoss(false);
  screen.hidden = false;
  $('#music').hidden = false;
  startMusic(music);
  goBack = back;
}

/** The cave. at: the tower id (or 'board') to stand outside, or nothing for the stairs down from the title. */
function underworld(at) {
  exploring = true;
  enterView(title);
  openWorld(screen, {
    towers: allTowers().map((tower) => ({ tower, cleared: cleared(tower), total: tower.floors.length })),
    at,
    onTower: (tower) => towerRoom(tower, -1, 'door'),
    onBoard: () => weekly(),
    onLeave: title,
    sfx,
  });
}

/** One floor of a tower, as a room. index -1 is the lobby. */
let roomLoad = 0;
async function towerRoom(tower, index, arrive) {
  exploring = true;
  const mine = ++roomLoad;
  const progress = towerProgress(tower);
  if (index >= tower.floors.length || (index >= 0 && !isUnlocked(tower, progress, index))) index = highestUnlocked(tower, progress);
  const floor = tower.floors[index];
  const kind = tower.kind === 'typing' || tower.kind === 'math' ? tower.kind : 'spelling';
  const names = await Promise.all(tower.floors.map((f) => loadBossData(f.boss).then((b) => b.name)));
  let boss = null;
  if (floor) {
    const data = await loadBossData(floor.boss);
    boss = { data, images: await scene.bossImages(floor.boss, data) };
  }
  if (mine !== roomLoad) return; // another room was asked for meanwhile
  enterView(() => underworld(tower.id), ROOM_MUSIC[kind] ?? MENU_MUSIC);
  openRoom(screen, {
    tower,
    kind,
    index,
    arrive,
    boss,
    floors: tower.floors.map((f, i) => ({ name: f.name, bossName: names[i], open: isUnlocked(tower, progress, i), cleared: Boolean(progress[f.id]), stars: progress[f.id]?.stars ?? 0 })),
    extras: kind === 'math' ? mathTowerButtons(tower) : [],
    panelNote: kind === 'math' ? `${cleared(tower)} of ${tower.floors.length} floors cleared${factsDueText(tower).replace(/<[^>]+>/g, '')}` : '',
    onFight: () => startFloor(tower, index),
    goFloor: (i, how) => towerRoom(tower, i, how),
    onExit: () => underworld(tower.id),
    sfx,
  });
}

// ------------------------------------------------------------- results
function results(battle, won) {
  const s = battle.summary(won);
  saveBattle({ date: new Date().toISOString(), list: setup.label, boss: boss.name, rules: config.rules, ...scoreOf(s) });
  endTyping();
  scene.showBoss(false);
  if (!won) sfx.lose();
  const { tower, index, week } = setup;
  let heading = won ? 'YOU WON!' : setup.lines ? 'THE KEYS SLIP AWAY...' : setup.questions ? 'THE NUMBERS SLIP AWAY...' : 'THE WORDS SLIP AWAY...';
  let unlockedLine = '';
  let buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], ['TITLE', title]];
  if (week) {
    if (won) {
      const all = loadProgress();
      saveProgress({ ...all, weekly: recordClear(all.weekly ?? {}, week.id, s.stars) });
    }
    buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], ['WEEKS', () => weekly(week)]];
  }
  if (setup.refresh) {
    buttons = [[won ? 'FIGHT AGAIN' : 'TRY AGAIN', setup.retry], ['TOWER', () => towerScreen(tower)]];
  } else if (tower) {
    const next = tower.floors[index + 1];
    if (won) {
      const all = loadProgress();
      const before = all[tower.id] ?? {};
      let after = recordClear(before, tower.floors[index].id, s.stars);
      // Ten-key speed is keys a minute (a number is short); other typing is words a minute.
      const unit = tower.pad ? 'kpm' : 'wpm';
      const was = before[tower.floors[index].id]?.[unit] ?? 0;
      if (s[unit] !== undefined) after = recordBest(after, tower.floors[index].id, s[unit], unit);
      if (!setup.preview) saveProgress({ ...all, [tower.id]: after });
      if (s[unit] !== undefined) s.best = { speed: was, isNew: !setup.preview && s[unit] > was };
      heading = next ? `FLOOR ${index + 1} CLEARED!` : 'TOWER CLEARED!';
      if (setup.preview) unlockedLine = '<p class="dim">Preview from the options page: not saved to the tower.</p>';
      else if (next && !before[tower.floors[index].id]) unlockedLine = `<p class="unlocked">Floor ${index + 2} is open: ${escapeHtml(next.name)}</p>`;
      buttons = next ? [['NEXT FLOOR', () => startFloor(tower, index + 1, setup.preview)], ['TOWER', () => towerScreen(tower, exploring ? index : index + 1)]] : [['TOWER', () => towerScreen(tower, index)], ['TITLE', title]];
    } else {
      buttons = [['TRY AGAIN', setup.retry], ['TOWER', () => towerScreen(tower, index)]];
    }
  }
  const quick = battle.quickCount ?? 0;
  activeBattle = null;
  const thing = setup.questions ? 'facts' : 'words';
  const missed = setup.questions ? s.missedWords.map(factLabel) : s.missedWords;
  let practice = missed.length
    ? `<p class="dim">${won ? `Tricky ${thing} you came back and beat:` : `${thing[0].toUpperCase()}${thing.slice(1)} to practice before the rematch:`}</p><p class="practice">${missed.slice(0, 8).map(escapeHtml).join('  ·  ')}</p>`
    : '<p class="practice">Not a single miss!</p>';
  // Quick answers are counted, never timed on screen: stars stay about being right.
  let numbers = `<p>Score ${s.score}  ·  ${s.firstTry}/${s.total} first try  ·  Best streak ${s.bestStreak}</p>${setup.questions && quick ? `<p class="quick">${quick} quick answer${quick === 1 ? '' : 's'}</p>` : ''}`;
  if (s.accuracy !== undefined) {
    // Speed is a personal best, never a star: a slow careful run is still a perfect run.
    const rate = setup.typing?.pad ? `${s.kpm} keys a minute` : `${s.wpm} words a minute`;
    const speed = !won || !s.best || setup.preview ? rate
      : s.best.isNew && s.best.speed ? `<span class="best">NEW BEST: ${rate}</span>`
        : s.best.isNew ? `${rate}: your best so far`
          : `${rate}  ·  your best ${s.best.speed}`;
    numbers = `<p class="typing-line">${s.accuracy}% of keys right  ·  ${s.firstTry}/${s.total} lines clean</p><p>${speed}</p>`;
    const keys = s.slippedKeys.slice(0, 8).map((k) => `${keyName(k)}`);
    practice = keys.length ? `<p class="dim">Keys that slipped:</p><p class="practice">${keys.map(escapeHtml).join('  ·  ')}</p>` : '<p class="practice">Not a single slip!</p>';
  }
  show(`<div class="results">
      <h2>${heading}</h2>
      ${won ? `<div class="stars">${starText(s.stars)}</div>` : `<p>${s.accuracy !== undefined ? 'But every key gets easier.' : setup.questions ? 'But every fact gets easier.' : 'But no word is lost for good.'}</p>`}
      ${unlockedLine}
      ${numbers}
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
  typingTowers = await Promise.all(TYPING_TOWERS.map((id) => getJson(`typing/${id}.json`)));
  mathTowers = (await Promise.all(MATH_TOWERS.map((id) => getJson(`math/${id}.json`)))).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  await document.fonts.load('28px VT323');
  // review.html can open any floor directly, locked or not: ?tower=k1&floor=12
  const tower = [...manifest.towers, ...typingTowers, ...mathTowers].find((t) => t.id === params.get('tower'));
  const floor = Number(params.get('floor'));
  if (tower && floor >= 1 && floor <= tower.floors.length) startFloor(tower, floor - 1, true);
  else title();
} catch (error) {
  console.error(error);
  screen.hidden = false;
  screen.innerHTML = `<div class="results"><h2>UH OH</h2><p>${escapeHtml(error.message)}</p></div>`;
}
