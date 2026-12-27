// What follows a miss in a spelling or math battle: the boss gloats, the right
// answer is shown, and with the repair rules he gets one more go at it.
import { say, pick, callout, drawHud, hideCard } from './talk.js';
import { pressed } from './waits.js';
import { clearAnswer, dropClip } from './answer.js';
import { sfx } from '../ui/sound.js';

/**
 * Resolves to whether he is out of hearts.
 *   show(result, hint)   puts what he typed and the right answer on the card
 *   again()              repair: asks the same question again
 *   hints                the card's last line: { next, repair }
 *   repaired             the line said when the second go is right
 */
export async function missThenRepair(battle, result, { show, again, hints, repaired }) {
  let { outOfHearts } = result;
  const { repair } = battle.rules;
  await say(pick('miss'));
  show(result, repair ? hints.repair : hints.next);
  await pressed();
  hideCard();
  if (repair) {
    const second = battle.repair(await again());
    outOfHearts = second.outOfHearts;
    drawHud();
    if (second.correct) {
      sfx.heal();
      callout('HEART SAVED!');
      await say(repaired, { quiet: true });
    } else {
      show(second, 'So close! One more look, then press Enter.');
      await pressed();
      hideCard();
    }
  }
  dropClip();
  clearAnswer();
  return outOfHearts;
}
