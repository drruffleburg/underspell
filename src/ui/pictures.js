// Math pictures, drawn as plain HTML: ten-frames, dot arrays, a number line,
// and the fact chart. Each function returns an HTML string.
import { factState } from '../engine/facts.js';

/** Ten-frames: `a` white dots, then `b` yellow ones, five to a row, ten to a frame. */
export function tenFrames({ a, b = 0 }, size = 'small') {
  const total = Math.max(a + b, 1);
  const frames = Math.ceil(total / 10);
  let html = '';
  for (let f = 0; f < frames; f++) {
    let cells = '';
    for (let i = 0; i < 10; i++) {
      const n = f * 10 + i;
      cells += `<i class="${n < a ? 'dot' : n < a + b ? 'dot add' : ''}"></i>`;
    }
    html += `<div class="frame">${cells}</div>`;
  }
  return `<div class="frames ${size}">${html}</div>`;
}

/** rows x cols dots: 6 x 7 is six rows of seven. */
export function dotArray({ rows, cols }) {
  const size = Math.max(5, Math.min(14, Math.floor(104 / rows) - 3));
  const dots = Array.from({ length: rows }, () => `<div>${'<i></i>'.repeat(cols)}</div>`).join('');
  return `<div class="array" style="--dot:${size}px">${dots}</div>`;
}

/** 14 - 6 on a number line: jump back to 10, then the rest. */
export function numberLine({ from, take }) {
  const to = from - take, lo = Math.max(0, to - 1), hi = from + 1;
  const width = 520, step = width / (hi - lo), x = (n) => Math.round((n - lo) * step);
  const ticks = [];
  for (let n = lo; n <= hi; n++) ticks.push(`<line x1="${x(n)}" y1="44" x2="${x(n)}" y2="${n === 10 ? 34 : 38}"/><text x="${x(n)}" y="62" class="${n === 10 ? 'ten' : ''}">${n}</text>`);
  const arc = (a, b, label) => {
    const mid = (x(a) + x(b)) / 2, h = Math.min(30, 8 + Math.abs(x(a) - x(b)) / 6);
    return `<path d="M${x(a)} 40 Q${mid} ${40 - 2 * h} ${x(b)} 40"/><text x="${mid}" y="${36 - h}" class="jump">${label}</text>`;
  };
  const jumps = from > 10 && to < 10 ? arc(from, 10, `−${from - 10}`) + arc(10, to, `−${10 - to}`) : arc(from, to, `−${take}`);
  return `<svg class="numline" viewBox="-14 -4 ${width + 28} 70" width="${width + 28}" height="70"><line x1="0" y1="44" x2="${width}" y2="44"/>${ticks.join('')}${jumps}</svg>`;
}

export function picture(model) {
  if (!model) return '';
  if (model.type === 'tenFrame') return tenFrames(model);
  if (model.type === 'array') return dotArray(model);
  if (model.type === 'numberLine') return numberLine(model);
  return '';
}

/** A question's text, with the blank or ? drawn as a box. */
export const problemHtml = (text, escape) => escape(text).replace(/(^|\s)([_?])(?=\s|$)/g, '$1<span class="blank">$2</span>');

const LEGEND = [['known', 'Known: quick on two days'], ['quick', 'Quick once'], ['slow', 'Right, still slow'], ['missed', 'Missed last time'], ['new', 'Not met yet']];
export const chartLegend = () => `<div class="legend">${LEGEND.map(([s, label]) => `<span><i class="${s}"></i>${label}</span>`).join('')}</div>`;

/** A 0-10 grid for + or x. Each square lit by how well that fact is known. */
export function factGrid(op, memory) {
  const sign = op === '+' ? '+' : '×';
  let html = `<div class="grid"><b class="corner">${sign}</b>`;
  for (let b = 0; b <= 10; b++) html += `<b>${b}</b>`;
  const counts = { known: 0, quick: 0, slow: 0, missed: 0, new: 0 };
  for (let a = 0; a <= 10; a++) {
    html += `<b>${a}</b>`;
    for (let b = 0; b <= 10; b++) {
      const state = factState(memory.facts[`${a}${op}${b}`]);
      counts[state]++;
      html += `<i class="${state}" title="${a} ${sign} ${b}"></i>`;
    }
  }
  return { html: `${html}</div>`, counts };
}
