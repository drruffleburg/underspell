// A math battle: the question shows big in its own box, he types a number.
// Time is measured but never shown. A first try that is right and quicker
// than his threshold gets a QUICK! and lights its square on the fact chart.
import { now } from './now.js';
import { showCard, showDialogue } from './talk.js';
import { ask, throwLetters } from './answer.js';
import { missThenRepair } from './miss.js';
import { MathProvider, floorQuestions, filterAnswer, ANSWER_NOTE } from '../challenges/math.js';
import { quickLimit, recordCopy, recordFact, weakness } from '../engine/facts.js';
import { loadFacts, saveFacts } from '../engine/storage.js';
import { game } from '../game.js';
import { $, escapeHtml } from '../ui/dom.js';
import { picture, problemHtml, tenFrames } from '../ui/pictures.js';
import { setFace } from '../ui/scene.js';

const problem = $('#problem'), input = $('#answer');
let answerKind = null; // the kind of answer the box expects, while a math question is open

// Letters are ignored on number floors; on < > = floors, comma and period stand in for < and >.
input.addEventListener('input', () => {
  if (!answerKind) return;
  const typed = answerKind === 'compare' ? input.value.replace(/,/g, '<').replace(/\./g, '>') : input.value;
  const kept = filterAnswer(typed, answerKind);
  if (kept !== input.value) input.value = kept;
});

// ------------------------------------------------------------- the question on screen
function showProblem(q) {
  showDialogue(false);
  answerKind = q.answer;
  input.inputMode = ['number', 'estimate'].includes(q.answer) ? 'decimal' : 'text';
  const pic = q.picture ? tenFrames(q.picture, 'big') : '';
  const howTo = ANSWER_NOTE[q.answer] ? `<span class="problem-note">${escapeHtml(ANSWER_NOTE[q.answer])}</span>` : '';
  problem.innerHTML = `${pic}<p class="problem-text">${problemHtml(q.text)}</p>${howTo}`;
  problem.classList.toggle('long', q.text.length > 18);
  problem.classList.toggle('with-pic', Boolean(pic));
  problem.hidden = false;
}
function hideProblem() {
  answerKind = null;
  problem.hidden = true;
  showDialogue(true);
}

/** Asks one question. Resolves with what was typed and how long it took, in ms. */
export async function askProblem(q) {
  setFace('idle');
  showProblem(q);
  const start = performance.now();
  const given = await ask();
  const ms = performance.now() - start;
  hideProblem();
  return { given, ms };
}

const SAY = { y: 'yes', n: 'no', p: 'prime', c: 'composite' };
const answerText = (value) => escapeHtml(SAY[value] ?? value);
/** The question with its answer filled in: "9 + 6 = 15". */
function solved(q) {
  const right = `<span class="good">${answerText(q.expected)}</span>`;
  if (q.picture) return `It's ${right}`;
  const html = problemHtml(q.text);
  return html.includes('class="blank"') ? html.replace(/<span class="blank">[_?]<\/span>/, right) : `${html}: ${right}`;
}

/** What he typed, the right answer, and the trick worked through with a picture. */
function showSolution(q, { given }, hint) {
  showCard(`
    <p class="card-title"><span class="dim">You typed</span> <span class="bad">${answerText(given.toLowerCase())}</span><span class="dim">  ·  </span>${solved(q)}</p>
    ${q.explain ? `<p class="worked">${escapeHtml(q.explain)}</p>` : ''}
    <div class="pic">${picture(q.model ?? (q.picture && { ...q.picture, type: 'tenFrame' }))}</div>
    <div class="hint">${hint}</div>`, 'math-miss');
}

/** How a question is named in the practice list and Past Scores: "9 + 6", "7 dots". */
function factLabel(questions, id) {
  const q = questions.find((x) => x.id === id);
  if (!q) return id;
  return q.picture ? `${q.expected} dots` : q.text.replace(/ = \?$/, '');
}

// ------------------------------------------------------------- fact memory
/** Saves a first try to fact memory, and says whether it was quick. Plays from review.html aren't saved. */
export function remember(q, correct, ms) {
  const memory = loadFacts();
  const quick = Boolean(correct && q.timed && ms <= quickLimit(memory, q.timed, game.config.math));
  if (now.setup.preview) return quick;
  if (q.copy && correct) saveFacts(recordCopy(memory, ms));
  else if (q.fact) saveFacts(recordFact(memory, q.fact, { correct, quick }));
  return quick;
}

/** Weak facts come up more on review floors. */
function weakFirst() {
  const { facts } = loadFacts();
  return (q) => (q.fact ? weakness(facts[q.fact]) : 1);
}

export const math = {
  floor: (tower, index) => ({ questions: floorQuestions(tower, index, { weight: weakFirst() }) }),
  provider: ({ questions, placement }, options) => new MathProvider(questions, { ordered: Boolean(placement), ...options }),
  clips: () => [],

  async ask(battle) {
    const q = battle.current;
    const first = !battle.attempted.has(q.id);
    const { given, ms } = await askProblem(q);
    const result = battle.submit(given);
    const quick = first && remember(q, result.correct, ms);
    if (quick) battle.quick++;
    return { ...result, quick };
  },

  hit: (result) => throwLetters(result.given),
  missed: ({ questions }, summary) => summary.missedWords.map((id) => factLabel(questions, id)),
  /** By fact, so 9 + 6 missed and 6 + 9 right later is the same fact put right. */
  tried(battle, { questions }) {
    const facts = (ids) => questions.filter((q) => ids.has(q.id) && !q.copy).map((q) => q.fact ?? q.id);
    return { right: facts(battle.firstTry), wrong: facts(battle.missed) };
  },

  miss: (battle, result) => missThenRepair(battle, result, {
    show: (shown, hint) => showSolution(battle.current, shown, hint),
    again: async () => (await askProblem(battle.current)).given,
    hints: { next: "It'll be back soon. Press Enter to go on.", repair: 'Take a good look, then press Enter to try it again.' },
    repaired: '* You worked it out!',
  }),

  end: hideProblem,
};
