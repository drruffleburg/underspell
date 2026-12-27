// The boxes that open inside a tower: the elevator's buttons, and a math
// tower's tools in the lobby. Each returns the panel's element. While one is
// open, the room sends it every key through panelKey().
import { starsHtml } from './view.js';
import { button } from '../ui/button.js';
import { escapeHtml } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

function openPanel(root, cls, html) {
  sfx.select();
  return root.appendChild(Object.assign(document.createElement('div'), { className: `lift ${cls} box`, innerHTML: html }));
}

const LIFT_COLUMNS = 8;

/** Lobby first, then every floor. Selects the floor he is on, or from the lobby, the highest one open. */
export function openElevator(root, { floors, index }, ride) {
  const panel = openPanel(root, '', `<p class="lift-title">ELEVATOR</p><nav class="lift-grid"></nav>
      <p class="lift-info"></p><p class="dim lift-help">Arrows pick · Enter rides · Esc closes</p>`);
  const info = panel.querySelector('.lift-info');
  const addButton = (i, { open, cleared }, label, about) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', disabled: !open, innerHTML: open ? label : '·' });
    b.classList.toggle('here', i === index);
    b.classList.toggle('done', Boolean(cleared));
    b.onfocus = () => { info.innerHTML = about; };
    b.onclick = () => ride(i);
    panel.querySelector('nav').append(b);
    return b;
  };
  addButton(-1, { open: true }, '<i class="house"></i>', 'The lobby, by the door out.');
  const buttons = floors.map((f, i) => addButton(i, f, i + 1, `<b>${i + 1}</b>  ${escapeHtml(f.name)}  <span class="dim">·  ${escapeHtml(f.bossName)}</span>${f.cleared ? `  ${starsHtml(f.stars)}` : '  <span class="gold">NEW</span>'}`));
  buttons[index < 0 ? floors.findLastIndex((f) => f.open) : index].focus();
  return panel;
}

/** tools: [label, action]. done() is called when one is chosen. */
export function openTools(root, { tower, tools, note }, done) {
  const panel = openPanel(root, 'panel', `<p class="lift-title">${escapeHtml(tower.name)}</p><p class="dim">${escapeHtml(note)}</p><nav class="panel-menu"></nav><p class="dim lift-help">Esc closes</p>`);
  const menu = panel.querySelector('nav');
  menu.append(...tools.map(([label, action]) => button(label, () => { done(); action(); })));
  menu.firstChild.focus();
  return panel;
}

/** Arrow keys move between a panel's buttons, skipping the locked ones. Esc calls close(). */
export function panelKey(panel, e, close) {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation(); // not the menu's Esc, which leaves the tower
    close();
  }
  // The elevator's buttons fill from the bottom, like a real one: up goes to higher floors.
  const isList = panel.classList.contains('panel');
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: isList ? -1 : LIFT_COLUMNS, ArrowDown: isList ? 1 : -LIFT_COLUMNS }[e.key];
  if (!step) return;
  e.preventDefault();
  const all = [...panel.querySelectorAll('button')];
  const at = Math.max(0, all.indexOf(document.activeElement));
  let to = Math.max(0, Math.min(all.length - 1, at + step));
  while (to !== at && all[to].disabled) to -= Math.sign(step);
  all[to].focus();
}
