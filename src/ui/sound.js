// Word recordings plus sound effects made on the fly (no effect files needed).
let ctx;
let clips = new Map();
let playing;
let muted = false;
try { muted = localStorage.getItem('underspell.muted') === '1'; } catch { /* storage blocked */ }

const context = () => (ctx ??= new AudioContext());

/** Browsers keep audio off until a key press or click, so call this from one. */
export const unlock = () => { if (context().state !== 'running') context().resume(); };

export const isMuted = () => muted;
/** Mutes the effects only. The spelling words always play. */
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('underspell.muted', muted ? '1' : '0'); } catch { /* storage blocked */ }
}

/** Load every clip up front, so a missing file is caught before the battle. */
export async function loadClips(urls) {
  clips = new Map(await Promise.all(urls.map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Missing audio: ${url}`);
    return [url, await context().decodeAudioData(await res.arrayBuffer())];
  })));
}

/** Resolves when the clip ends (or is replaced by another). */
export function playClip(url) {
  stopClip();
  return new Promise((resolve) => {
    const source = context().createBufferSource();
    source.buffer = clips.get(url);
    source.connect(context().destination);
    source.onended = resolve;
    source.start(context().currentTime + 0.12); // a short lead-in so the first sound isn't clipped
    playing = source;
  });
}

export function stopClip() {
  try { playing?.stop(); } catch { /* already finished */ }
  playing = null;
}

function tone(freq, length, { type = 'square', volume = 0.05, delay = 0, slideTo } = {}) {
  if (muted) return;
  const t = context().currentTime + delay;
  const osc = context().createOscillator();
  const gain = context().createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(context().destination);
  osc.start(t);
  osc.stop(t + length);
}
const tune = (notes, step, options) => notes.forEach((n, i) => n && tone(n, step * 1.6, { ...options, delay: i * step }));

export const sfx = {
  talk: (pitch) => tone(pitch * (0.94 + Math.random() * 0.12), 0.05, { volume: 0.025 }),
  key: () => tone(700, 0.03, { volume: 0.015 }),
  select: () => tune([520, 780], 0.06),
  letter: (i) => tone(380 * 2 ** (i / 12), 0.09, { volume: 0.04 }), // climbs a step per letter
  hit: () => { tone(320, 0.35, { type: 'sawtooth', slideTo: 50, volume: 0.09 }); tone(90, 0.25, { volume: 0.08 }); },
  streak: () => tune([660, 830, 990, 1320], 0.07),
  hurt: () => tone(210, 0.4, { type: 'sawtooth', slideTo: 60, volume: 0.06 }),
  heal: () => tune([523, 659, 784], 0.08, { type: 'triangle', volume: 0.1 }),
  win: () => tune([523, 523, 659, 784, 0, 659, 784, 1047], 0.13, { volume: 0.05 }),
  lose: () => tune([392, 349, 311, 262], 0.28, { type: 'triangle', volume: 0.09 }),
};
