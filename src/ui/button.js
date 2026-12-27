import { sfx } from './sound.js';

/** A button that plays the menu sound, then does its thing. */
export function button(label, action, props = {}) {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label, ...props });
  b.addEventListener('click', () => { sfx.select(); action(); });
  return b;
}
