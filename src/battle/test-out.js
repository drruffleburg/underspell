// A test out, on a math tower: two questions from each floor, climbing up from
// the first one not cleared. Both right (and quick, on fact floors) skips the
// floor. The first floor that doesn't pass is where the climb starts, and
// every floor below it is cleared with no stars yet. No hearts to lose.
import { now } from './now.js';
import { say, callout, drawHud } from './talk.js';
import { pause } from './waits.js';
import { showAnswerBox } from './answer.js';
import { allowRunning } from './run-away.js';
import { askProblem, remember } from './math.js';
import { floorQuestions, copyQuestion } from '../challenges/math.js';
import { recordClear, topCleared } from '../engine/towers.js';
import { loadProgress, saveProgress } from '../engine/storage.js';
import { calm } from '../ui/dom.js';
import { setFace, bossHit } from '../ui/scene.js';
import { sfx } from '../ui/sound.js';

/** Three "type this number" questions to time his typing, then two from each floor with something new to test. */
export function testOutQuestions(tower, from) {
  const questions = [0, 1, 2].map(() => copyQuestion());
  tower.floors.forEach((floor, floorIndex) => {
    if (floorIndex < from || floor.review || floorIndex === tower.floors.length - 1) return;
    const own = floorQuestions({ ...tower, reviewFacts: 0 }, floorIndex).filter((q) => !q.copy);
    for (const q of own.slice(0, 2)) questions.push({ ...q, id: `${floorIndex}: ${q.id}`, floorIndex });
  });
  return questions;
}

/** Asks until a floor doesn't pass. Resolves to that floor, or null if they all did. */
async function firstTrickyFloor(battle) {
  while (battle.nextChallenge()) {
    const q = battle.current;
    const { given, ms } = await askProblem(q);
    const { correct } = battle.provider.check(q, given);
    const quick = remember(q, correct, ms);
    battle.provider.master(q);
    if (!q.copy) {
      if (!correct || (q.timed && !quick)) return q.floorIndex;
      setFace('hurt');
      bossHit(1);
      sfx.hit();
    }
    drawHud();
    if (quick) callout('QUICK!');
    if (!q.copy) await pause(calm ? 200 : 600);
  }
  return null;
}

/** Runs the test and saves the skipped floors. Resolves to { start, climb }: the floors it began and ended at. */
export async function testOut(battle) {
  const { tower, preview } = now.setup;
  const tricky = await firstTrickyFloor(battle);
  allowRunning(false);
  showAnswerBox(false);
  const all = loadProgress();
  let progress = all[tower.id] ?? {};
  const start = topCleared(tower, progress) + 1;
  // Passed everything tested: the climb starts at the final floor.
  const climb = tricky ?? tower.floors.length - 1;
  for (const floor of tower.floors.slice(start, climb)) progress = recordClear(progress, floor.id, 0);
  if (!preview) saveProgress({ ...all, [tower.id]: progress });
  const skipped = climb - start;
  setFace(skipped > 0 ? 'beaten' : 'idle');
  await say(skipped > 0 ? `* You skip ${skipped} floor${skipped === 1 ? '' : 's'}! The climb starts at floor ${climb + 1}.` : '* Good to know! The climb starts right here.');
  return { start, climb };
}
