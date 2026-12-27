// Waiting for the player, or for a moment. Nothing here ever times the player
// out. Running away cancels the battle wherever it is waiting: every wait
// inside a battle rejects with RanAway when that happens.
export class RanAway extends Error {}

let running = new AbortController(); // the battle's "someone ran away" signal
let held = false; // the "Run away?" box is open: the battle ignores its keys

export const isHeld = () => held;
export const hold = (on) => { held = on; };
export const cancelBattle = () => running.abort();
export const isCancelled = () => running.signal.aborted;
export const resetWaits = () => { running = new AbortController(); };

/** Rejects a wait when the player runs away, after cleaning up its listeners. */
export function whenCancelled(reject, cleanup) {
  const { signal } = running;
  const stop = () => { cleanup?.(); reject(new RanAway()); };
  if (signal.aborted) stop();
  else signal.addEventListener('abort', stop, { once: true });
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Like sleep, but a battle's pause: running away cuts it short. */
export const pause = (ms) => new Promise((resolve, reject) => { setTimeout(resolve, ms); whenCancelled(reject); });

/** Waits for a fresh Enter/Space press or a click. A held-down key doesn't count, and neither do the buttons that do something else. */
export function pressed() {
  return new Promise((resolve, reject) => {
    const stop = () => {
      removeEventListener('keydown', done);
      removeEventListener('pointerdown', done);
    };
    const done = (e) => {
      if (held) return;
      if (e.type === 'keydown' && (e.repeat || !['Enter', ' '].includes(e.key))) return;
      if (e.target.closest?.('#mute, #music, #replay, #flee')) return;
      e.preventDefault();
      stop();
      resolve();
    };
    addEventListener('keydown', done);
    addEventListener('pointerdown', done);
    whenCancelled(reject, stop);
  });
}
