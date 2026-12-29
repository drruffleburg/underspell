// A typing battle: a line appears, he types it key by key. A wrong key never
// gets through: the cursor waits, the key flashes red, and the mistake counts.
// A line with too many mistakes costs a heart and comes back later.
import { now } from './now.js';
import { say, pick, showCard, hideCard, showDialogue } from './talk.js';
import { isHeld, pause, pressed, whenCancelled } from './waits.js';
import { hear, setClip, dropClip, fly } from './answer.js';
import { drawKeyboard, showKeyboard, keyOf, lightFor, lightKeys, lightNone, flashKey, shiftHeld } from './keyboard.js';
import { TypingProvider, LineTyper, floorLines, enterLine, keysTaught, keyName, padChar } from '../challenges/typing.js';
import { shuffle } from '../engine/random.js';
import { loadProgress } from '../engine/storage.js';
import { game, thisWeek, towersOf } from '../game.js';
import { $, calm, escapeHtml, restartAnimation } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const stage = $('#stage'), lineBox = $('#typeline'), lineText = $('#type-text'), noteEl = $('#type-note');

// ------------------------------------------------------------- the line on screen
/** Draws the line: typed in white, the next key in yellow, the rest grey. Hidden letters show as _. */
function drawLine({ text, at }, { hidden = false, bad = false, slips = new Set() } = {}) {
  // VT323 letters are 0.4em wide (+1px spacing). Long lines shrink, then wrap to two rows.
  const size = Math.max(26, Math.min(44, Math.floor(540 / (text.length * 0.4 + text.length / 30 + 1))));
  lineText.style.fontSize = `${size}px`;
  lineText.innerHTML = [...text].map((ch, i) => {
    const cls = [i < at ? 'ok' : i === at ? 'at' : '', slips.has(i) ? 'slip' : '', i === at && bad ? 'bad' : ''].join(' ');
    const shown = hidden && i >= at ? '_' : ch === '\n' ? '⏎' : ch;
    return `<span class="${cls}${ch === '\n' ? ' enter' : ''}">${escapeHtml(shown)}</span>`;
  }).join('');
}
function note(text, warn = false) {
  noteEl.textContent = text;
  noteEl.className = warn ? 'warn' : '';
}
/** The line takes the dialogue's place while he types. */
function showLine(on) {
  lineBox.hidden = !on;
  showDialogue(!on);
}

/** The letters of a finished word fly at the boss from where they sit on the line. */
function throwWord(from, to) {
  if (calm || to <= from) return;
  const box = stage.getBoundingClientRect(), scale = box.width / 640;
  [...lineText.children].slice(from, to).forEach((span, i) => {
    const r = span.getBoundingClientRect();
    const x = (r.left - box.left) / scale, y = (r.top - box.top) / scale;
    fly(span.textContent, i, { left: `${x}px`, top: `${y}px`, fontSize: lineText.style.fontSize }, { x: 316 - x, y: 120 - y, spread: 60, delay: i * 35, ms: 360 });
  });
}

// ------------------------------------------------------------- typing it
/** Types one line, key by key. Resolves when it ends with { log, slips }: slips are the positions that had a wrong press. */
function typeLine({ text, dictation }) {
  const { pad, hintDelay, allowMistakes, endOnMiss } = now.setup.typing;
  const typer = new LineTyper(text);
  const slips = new Set();
  const usualNote = dictation ? 'Tab: hear it again' : '';
  let revealed = !dictation; // a dictated word shows once too many keys slip, so he can finish it
  let wordStart = 0;
  let hintTimer;
  const draw = (bad = false) => drawLine(typer, { hidden: !revealed, bad });
  // The hint lights at once on early floors; later it waits, so eyes stay on the line. After a slip it lights at once.
  const hint = (atOnce = false) => {
    clearTimeout(hintTimer);
    lightNone();
    if (!revealed || typer.done) return;
    if (atOnce || !hintDelay) lightFor(typer.expected);
    else hintTimer = setTimeout(() => lightFor(typer.expected), hintDelay);
  };

  showLine(true);
  showKeyboard(true);
  lineBox.classList.remove('done');
  note(usualNote);
  if (document.activeElement !== document.body) document.activeElement?.blur?.();
  draw();
  hint();
  return new Promise((resolve, reject) => {
    const stop = () => { removeEventListener('keydown', onKey, true); clearTimeout(hintTimer); };
    const finish = () => {
      stop();
      lightNone();
      resolve({ log: typer.log(), slips });
    };

    function wrongKey(ch) {
      slips.add(typer.at);
      sfx.wrong();
      flashKey(ch, 'bad');
      restartAnimation(lineBox, 'shake');
      const tooMany = typer.mistakes > allowMistakes;
      if (!revealed && tooMany) { revealed = true; note('Here it is. Type it to go on.', true); }
      draw(true);
      if (!endOnMiss || !tooMany) return hint(true);
      // One slip too many: the line ends here and the boss hits, no need to finish it.
      typer.cut();
      finish();
    }

    function rightKey(ch, want) {
      sfx.key();
      flashKey(ch, 'down');
      const { shiftKey } = keyOf(want);
      if (shiftKey && shiftHeld() && shiftHeld() !== shiftKey) note(`Tip: the ${shiftKey} is easier for ${want}.`, true);
      else if (noteEl.className === 'warn' && revealed) note(usualNote);
      draw();
      const gap = want === ' ' || want === '\n';
      if (gap || typer.done) {
        throwWord(wordStart, gap ? typer.at - 1 : typer.at);
        wordStart = typer.at;
      }
      if (!typer.done) return hint();
      lineBox.classList.add('done');
      finish();
    }

    function onKey(e) {
      // On a ten-key tower the keypad types digits even with Num Lock off, and Enter ends each number.
      const ch = pad ? padChar(e) : e.key;
      if (isHeld() || e.metaKey || e.ctrlKey || e.altKey || ch?.length !== 1) return; // Shift, Enter, Esc, Tab...
      e.preventDefault(); // no scrolling on space, no quick find on ' and /
      if (e.repeat) return; // a held key doesn't type twice, and isn't a mistake
      if (e.getModifierState?.('CapsLock') && /[a-z]/i.test(ch)) return note('Caps Lock is on. Press it to turn it off.', true);
      const want = typer.expected;
      if (typer.press(ch) === 'wrong') wrongKey(ch);
      else rightKey(ch, want);
    }
    addEventListener('keydown', onKey, true);
    whenCancelled(reject, stop);
  });
}

/**
 * Before each battle: hands on the home keys. Waits for F and J pressed
 * together, or on a ten-key tower, 4, 5 and 6.
 */
async function handsHome() {
  const { pad } = now.setup.typing;
  const home = pad ? ['4', '5', '6'] : ['f', 'j'];
  const keyOfEvent = (e) => (pad ? padChar(e) : e.key.toLowerCase());
  drawKeyboard(now.setup.typing);
  showKeyboard(true);
  lightKeys(home, pad ? 'right hand' : 'pointers');
  say(pad ? '* Pointer on 4, middle on the bump on 5, ring on 6. Press all three together.'
    : '* Put your pointer fingers on the bumps, and press F and J together.', { wait: false, quiet: true });
  await new Promise((resolve, reject) => {
    const down = {}; // key -> when it went down, while held
    const stop = () => { removeEventListener('keydown', onDown, true); removeEventListener('keyup', onUp, true); };
    const onDown = (e) => {
      const k = keyOfEvent(e);
      if (isHeld() || !home.includes(k)) return;
      e.preventDefault();
      down[k] = e.timeStamp;
      flashKey(k, 'down');
      const times = home.map((h) => down[h]);
      if (times.every(Boolean) && Math.max(...times) - Math.min(...times) < 1500) { stop(); resolve(); }
    };
    const onUp = (e) => { delete down[keyOfEvent(e)]; };
    addEventListener('keydown', onDown, true);
    addEventListener('keyup', onUp, true);
    whenCancelled(reject, stop);
  });
  lightNone();
  sfx.select();
  await pause(250);
}

// ------------------------------------------------------------- a miss
/** The slipped keys, once each, named by `label`. */
const slippedKeys = (slipped, label, between) => [...new Set(slipped)].map(label).join(between);

/**
 * The line stopped at the slip. The slipped key shows for a moment, with no boss talk or box to close.
 * A dictated word stays up longer: this is the only time he sees how it's spelled.
 */
async function showSlip({ slipped, outOfHearts }, dictation) {
  const keys = slippedKeys(slipped, keyName, ', ');
  note(dictation ? `Slipped: ${keys}. Here's the word.` : `Slipped: ${keys}. New line!`, true);
  await pause(dictation ? 2500 : calm ? 500 : 900);
  if (outOfHearts) showLine(false);
}

/** The boss gloats, and a card shows the line with the slipped keys marked. */
async function showSlippedLine({ expected, slipped, slips }, dictation) {
  await say(pick('miss'));
  drawLine({ text: expected, at: expected.length }, { slips });
  const keys = slippedKeys(slipped, (ch) => `${keyName(ch)} <span class="dim">(${keyOf(ch).finger})</span>`, ',  ');
  showCard(`
    <p class="card-title">${dictation ? "It's spelled" : 'The line'}</p>
    <p class="slip-line">${lineText.innerHTML}</p>
    <p class="slipped">Slipped: ${keys}</p>
    <div class="hint">This one comes back soon. Press Enter to go on.</div>`, 'typing-miss');
  await pressed();
  hideCard();
}

// ------------------------------------------------------------- floors
/** Spelling words he has already beaten, said aloud, to type. */
function dictationLines(n) {
  const progress = loadProgress();
  const canType = (w) => w.audio && /^[a-z']+$/i.test(w.word);
  const beaten = [
    ...game.weeks.filter((l) => progress.weekly?.[l.id]).flatMap((l) => l.words),
    ...towersOf('spelling').flatMap((t) => t.floors.filter((f) => f.words && progress[t.id]?.[f.id]).flatMap((f) => f.words)),
  ].filter(canType);
  // Not enough beaten yet: this week's words, then any week's.
  const more = [...shuffle(thisWeek().words), ...shuffle(game.weeks.flatMap((l) => l.words))].filter(canType);
  const words = [...new Map([...shuffle(beaten), ...more].map((w) => [w.word.toLowerCase(), w])).values()].slice(0, n);
  return words.map((w) => ({ text: w.word, audio: game.config.exampleSentence && w.sentenceAudio ? w.sentenceAudio : w.audio, dictation: true }));
}

function typingFloor(tower, index) {
  const floor = tower.floors[index];
  const lines = floor.dictation ? dictationLines(floor.dictation)
    : floorLines(tower, index).map((l) => (tower.pad ? { text: enterLine(l.text) } : l));
  const waitFrom = tower.floors.findIndex((f) => f.id === tower.hintsWaitFrom);
  return {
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
  };
}

export const typing = {
  floor: typingFloor,
  provider: ({ lines, typing: { allowMistakes } }, options) => new TypingProvider(lines, { allowMistakes, ...options }),
  clips: ({ lines }) => lines.map((l) => l.audio),

  begin: handsHome,

  async ask(battle) {
    const { dictation, audio } = battle.current.prompt;
    if (dictation) { setClip(audio); hear(); }
    const { log, slips } = await typeLine(battle.current.prompt);
    const result = battle.submit(log);
    dropClip();
    if (!result.correct && now.setup.typing.endOnMiss) return result; // the line stays up, to show the slip
    await pause(calm ? 150 : 420); // the last word lands
    showLine(false);
    return { ...result, slips };
  },

  missed: (setup, summary) => summary.slippedKeys.map(keyName),
  /** By key: every one in the lines he typed, and the ones that slipped. */
  tried(battle) {
    const wrong = [...battle.provider.slipped.keys()];
    return { right: [...new Set([...battle.attempted].join(''))].filter((ch) => !/\s/.test(ch) && !wrong.includes(ch)), wrong };
  },

  async miss(battle, result) {
    const { dictation } = battle.current.prompt;
    if (now.setup.typing.endOnMiss) await showSlip(result, dictation);
    else await showSlippedLine(result, dictation);
    return result.outOfHearts;
  },

  end() {
    showLine(false);
    showKeyboard(false);
    lightNone();
  },
};
