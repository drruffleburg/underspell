// One battle, from the boss's entrance to its last words. The rules are in
// src/engine/battle.js; what differs between spelling, typing and math is in
// the file of that name in this folder.
import { now } from './now.js';
import { say, pick, callout, drawHud, showCard, hideCard, showDialogue } from './talk.js';
import { RanAway, resetWaits, pause, pressed, sleep } from './waits.js';
import { closeAnswerBox, dropClip, showAnswerBox } from './answer.js';
import { allowRunning } from './run-away.js';
import { testOut } from './test-out.js';
import { spelling } from './spelling.js';
import { typing } from './typing.js';
import { math } from './math.js';
import { Battle } from '../engine/battle.js';
import { mathTalk, typingTalk } from '../engine/talk.js';
import { loadMet, saveBattle, saveMet } from '../engine/storage.js';
import { game, loadBoss } from '../game.js';
import { $, escapeHtml } from '../ui/dom.js';
import * as scene from '../ui/scene.js';
import { loadClips, sfx, TRACKS } from '../ui/sound.js';
import { setMusic } from '../ui/switches.js';

/**
 * Each kind of battle has:
 *   floor(tower, index)    what a tower floor asks: the setup's words, lines or questions
 *   provider(setup, opts)  the questions, for the battle engine
 *   clips(setup)           recordings to load before starting
 *   begin()                optional: anything to do before the first question
 *   ask(battle)            asks battle.current and resolves to the battle's result
 *   hit(result)            optional: a right answer on its way to the boss
 *   miss(battle, result)   shows the right answer; resolves to whether he is out of hearts
 *   end()                  optional: puts its own boxes away
 *   missed(setup, summary) what to practice: words, keys or facts, as shown on screen
 *   tried(battle, setup)   { right, wrong }: the words, keys or facts he got right first try, and the
 *                          ones he missed. The pets remember these (src/engine/pets.js)
 */
export const KINDS = { spelling, typing, math };

/** Dictation is typed, but it is about spelling words, and music would talk over them. */
const isSpoken = ({ kind, typing: rules }) => kind === 'spelling' || Boolean(rules?.dictation);

/** Loads the boss and the recordings, so the battle starts without a wait. */
export async function loadBattle(setup) {
  const boss = await loadBoss(setup.bossId);
  await Promise.all([scene.loadBoss(setup.bossId, boss), loadClips(KINDS[setup.kind].clips(setup).filter(Boolean))]);
}

/**
 * Fights a battle, once it is loaded. Resolves to how it ended:
 *   { won, summary, tried }  to the end. summary is what goes in Past Scores.
 *   { ran: true }        he ran away
 *   { start, climb }     a test out: see test-out.js
 * @param {import('./now.js').Setup} setup
 */
export async function fight(setup) {
  const kind = KINDS[setup.kind], boss = await loadBoss(setup.bossId);
  const { hearts, rules, requeueAfter } = game.config;
  const battle = new Battle({ provider: kind.provider(setup, { requeueAfter }), hearts, rules });
  const talk = isSpoken(setup) ? boss : { typing: typingTalk, math: mathTalk }[setup.kind](boss);
  Object.assign(now, { setup, boss: talk, battle });
  resetWaits();
  openBattle();
  try {
    await introduce(kind);
    showAnswerBox(setup.kind !== 'typing');
    if (setup.placement) return await testOut(battle);
    const won = await rounds(kind, battle);
    allowRunning(false);
    if (won) await fall();
    return { won, summary: logBattle(battle.summary(won)), tried: kind.tried(battle, setup) };
  } catch (error) {
    if (!(error instanceof RanAway)) throw error;
    await leave(kind, battle);
    return { ran: true };
  } finally {
    kind.end?.();
    now.battle = null;
  }
}

function openBattle() {
  const { setup, boss } = now;
  $('#stage').style.setProperty('--accent', boss.accent);
  $('#screen').hidden = true;
  $('#battle').hidden = false;
  $('#battle').className = setup.kind;
  $('#hearts').hidden = Boolean(setup.placement); // a test out can't be lost
  $('#boss-name').textContent = boss.name;
  $('#player').textContent = game.config.playerName;
  showAnswerBox(false);
  showDialogue(true);
  drawHud();
  scene.showBoss(true);
  allowRunning(true);
  setMusic(isSpoken(setup) ? null : TRACKS[setup.kind]);
}

/** The boss's entrance, then (in a tower) a card explaining the floor's skill. */
async function introduce(kind) {
  const { setup, boss } = now;
  const met = loadMet();
  const floor = setup.card ?? setup.tower?.floors[setup.index];
  const lines = floor?.intro ?? (met.includes(setup.bossId) ? [pick('again')] : boss.lines.intro);
  for (const line of lines) await say(line);
  if (!met.includes(setup.bossId)) saveMet([...met, setup.bossId]);
  if (floor) {
    showCard(`<p class="card-title">${setup.card ? '' : `FLOOR ${setup.index + 1}  ·  `}${escapeHtml(floor.name)}</p>
    <p class="card-tip">${escapeHtml(floor.tip)}</p><div class="hint">Press Enter to start.</div>`);
    await pressed();
    hideCard();
  }
  await kind.begin?.();
}

/** Question after question until the boss falls (true) or the player does (false). */
async function rounds(kind, battle) {
  while (battle.nextChallenge()) {
    scene.setFace('idle');
    const result = await kind.ask(battle);
    if (result.correct) {
      await kind.hit?.(result);
      await hitBoss(battle, result);
      continue;
    }
    scene.setFace('smug');
    scene.bossAttack();
    sfx.hurt();
    drawHud();
    const outOfHearts = await kind.miss(battle, result);
    if (!outOfHearts) continue;
    if (!battle.rules.keepProgress) return false;
    await rest(battle);
  }
  return true;
}

const STREAKS = [3, 5, 8, 12, 16, 20];

/** quick: a math answer that was quick as well as right. */
async function hitBoss(battle, { comeback, won, quick }) {
  const { mastered, total } = battle.provider.progress();
  scene.setFace('hurt');
  scene.bossHit(battle.streak);
  sfx.hit();
  drawHud();
  if (comeback) callout('COMEBACK!');
  else if (STREAKS.includes(battle.streak)) { callout(`${battle.streak} IN A ROW!`); sfx.streak(); }
  else if (quick) callout('QUICK!');
  if (won) return pause(700);
  let line = comeback ? 'comeback' : 'hit';
  if (mastered === Math.ceil(total / 2)) line = 'half';
  if (mastered === total - 1) line = 'last';
  await say(pick(line));
}

/** Repair rules, at no hearts: they refill, and the battle goes on. */
async function rest(battle) {
  battle.rest();
  drawHud();
  sfx.heal();
  scene.setFace('idle');
  await say(pick('rest'));
}

/** The boss is beaten: its last words, then it dissolves. */
async function fall() {
  scene.setFace('beaten');
  for (const line of now.boss.lines.win) await say(line);
  showAnswerBox(false);
  sfx.win();
  scene.dissolve();
  await sleep(2400);
}

/** Adds the battle to Past Scores, and returns the summary with what to practice named as it is on screen. */
function logBattle(battleSummary) {
  const { setup, boss, battle } = now;
  const summary = { ...battleSummary, missedWords: KINDS[setup.kind].missed(setup, battleSummary) };
  if (setup.kind === 'math') summary.quick = battle.quick;
  saveBattle({ date: new Date().toISOString(), list: setup.label, boss: boss.name, rules: game.config.rules, ...summary });
  return summary;
}

/**
 * He ran away: clear everything the battle had open, and let the boss have the
 * last word. Nothing about the fight is kept but a note in Past Scores, and
 * only once a question was tried.
 */
async function leave(kind, battle) {
  dropClip();
  hideCard();
  closeAnswerBox();
  kind.end?.();
  if (battle.attempted.size) logBattle({ ...battle.summary(false), result: 'Ran away' });
  resetWaits();
  scene.setFace('smug');
  await say(pick('flee'));
}
