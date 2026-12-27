// Small helpers for the HTML side of the screen.
export const $ = (selector) => document.querySelector(selector);

export const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const starText = (n) => '★'.repeat(n) + `<span>${'☆'.repeat(3 - n)}</span>`;

/** The player asked their device for less movement. */
export const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Takes a class off and puts it back, so its animation plays from the start. */
export function restartAnimation(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/** A boss's picture as stacked <img> layers, for pages without the battle's canvas. */
export const bossPicture = (id, boss) => boss.layers
  .map((l) => `<img alt="" class="${l.mirror ? 'flip' : ''}" src="assets/bosses/${id}/${l.image === 'face' ? 'idle' : l.image}.png">`).join('');
