// A spelling battle: he hears a word and spells it.
import { say, pick, showCard } from './talk.js';
import { ask, hear, setClip, throwLetters } from './answer.js';
import { missThenRepair } from './miss.js';
import { SpellingProvider, blankOut, floorWords } from '../challenges/spelling.js';
import { diffLetters } from '../engine/diff.js';
import { game } from '../game.js';
import { escapeHtml } from '../ui/dom.js';
import { setFace } from '../ui/scene.js';

/** Both spellings, with the letters that differ marked. */
function showSpellings({ given, expected }, hint) {
  const d = diffLetters(given, expected);
  const word = (letters) => letters.map((l) => `<span class="${l.ok ? '' : 'bad'}">${escapeHtml(l.ch)}</span>`).join('');
  const size = Math.max(given.length, expected.length) > 16 ? 'long' : '';
  showCard(`
    <div class="row typed"><span class="label">You typed</span><span class="word ${size}">${word(d.given)}</span></div>
    <div class="row right"><span class="label">It's spelled</span><span class="word ${size}">${word(d.expected)}</span></div>
    <div class="hint">${hint}</div>`);
}

export const spelling = {
  floor: (tower, index) => ({ words: floorWords(tower, index) }),
  provider: ({ words }, options) => new SpellingProvider(words, options),
  clips: ({ words }) => words.flatMap((w) => [w.audio, game.config.exampleSentence && w.sentenceAudio]),

  async ask(battle) {
    const { prompt: { audio, sentenceAudio, text }, expected } = battle.current;
    const withSentence = game.config.exampleSentence && sentenceAudio && text;
    setClip(withSentence ? sentenceAudio : audio);
    setFace('idle');
    // Typed out silently, so the word is easy to hear.
    say(withSentence ? `* "${blankOut(text, expected)}"` : pick('turn'), { wait: false, quiet: true });
    hear();
    const result = battle.submit(await ask());
    setClip(null);
    return result;
  },

  hit: (result) => throwLetters(result.given),
  missed: (setup, summary) => summary.missedWords,
  tried: (battle) => ({ right: [...battle.firstTry], wrong: [...battle.missed.keys()] }),

  /** Shows both spellings and says the word again, linking the sound to the letters. */
  miss: (battle, result) => missThenRepair(battle, result, {
    show(shown, hint) {
      setClip(battle.current.prompt.audio);
      showSpellings(shown, hint);
      hear();
    },
    async again() {
      say('* Now rebuild it from memory to win your heart back!', { wait: false, quiet: true });
      hear();
      return ask();
    },
    hints: { next: 'Take a good look. Press Enter to go on.', repair: 'Look closely, then press Enter to cover it up.' },
    repaired: '* You put the word back together!',
  }),
};
