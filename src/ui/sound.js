// Word recordings plus sound effects made on the fly (no effect files needed).
//
// Why sound can stop, and what this file does about each:
// - Safari on a Mac can go silent while claiming to play, after the tab was in
//   the background or another tab played sound. See visibilitychange below.
// - Browsers pause audio when the tab is hidden, the computer sleeps, or (on an
//   iPad or iPhone) the screen locks, a call comes in, or another app plays.
//   The context is then "suspended" or "interrupted" and has to be resumed,
//   which only works from a tap or key press. So every press tries again, and
//   so does coming back to the tab.
// - Safari sometimes never wakes a context back up. If a press didn't wake
//   it, the next press throws it away and makes a new one (inside the press,
//   where Safari allows it to start). Decoded clips still work in the new one.
// - iPhones play web audio through the ringer, so the silent switch mutes it.
//   Asking for "playback" makes it play like a video instead.
let ctx;
let clips = new Map();
let playing; // { source, done } for the clip now playing
let muted = false;
try { muted = localStorage.getItem('underspell.muted') === '1'; } catch { /* storage blocked */ }

// Only on touch devices: on a Mac this would make Underspell tabs cut each other off.
try { if (navigator.audioSession && navigator.maxTouchPoints > 0) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }

const context = () => (ctx ??= new AudioContext());

/** Swaps a stuck context for a new one. Clips decoded by the old one still play. */
function rebuild() {
  stopClip();
  const old = ctx;
  ctx = null;
  old?.close().catch(() => {});
  const c = context();
  music.playing = null; // its source died with the old context
  if (music.url) playMusic();
  return c;
}

let resuming = null; // a resume() started by a press, not yet finished
let triedAt = 0; // when a press last tried to wake a context that wasn't running
let fresh = false; // the next press should start a new context

/** Browsers keep audio off until a key press or click, so call this from one. */
export function unlock() {
  let c = context();
  // Only ever rebuilt here, inside a press: one made outside a press can't start.
  if (fresh) { fresh = false; triedAt = 0; c = rebuild(); }
  if (c.state === 'running') { triedAt = 0; return; }
  // The last press didn't wake it (resume can take a moment, e.g. with
  // Bluetooth headphones, so allow a few seconds first). Safari's resume()
  // can also hang forever.
  const waited = triedAt ? performance.now() - triedAt : 0;
  if (resuming && waited <= 3000) return;
  if (waited > 3000) c = rebuild();
  triedAt = performance.now();
  const attempt = c.resume()
    .catch(() => { if (c === ctx) fresh = true; })
    .finally(() => { if (resuming === attempt) resuming = null; });
  resuming = attempt;
}

// Safari can leave a context "running", clock ticking, yet silent after its tab
// sat in the background or another tab played sound (WebKit bug 276687). So
// pause audio when the tab is hidden, and start a fresh context on the first
// press after coming back.
document.addEventListener('visibilitychange', () => {
  if (!ctx || document.visibilityState !== 'hidden') return;
  stopClip();
  fresh = true;
  ctx.suspend().catch(() => {});
});

export const isMuted = () => muted;
/** Mutes the effects only. The spelling words always play. */
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('underspell.muted', muted ? '1' : '0'); } catch { /* storage blocked */ }
}

/** Load every clip up front, so a missing file is caught before the battle. Already-loaded clips are kept. */
export async function loadClips(urls) {
  const loaded = await Promise.all(urls.map(async (url) => {
    if (clips.has(url)) return [url, clips.get(url)];
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Missing audio: ${url}`);
    const data = await res.arrayBuffer();
    // Old Safari only has the callback form of decodeAudioData.
    const buffer = await new Promise((resolve, reject) => {
      const p = context().decodeAudioData(data, resolve, () => reject(new Error(`Can't decode audio: ${url}`)));
      p?.catch?.(() => {});
    });
    return [url, buffer];
  }));
  clips = new Map(loaded);
}

/** Resolves when the clip ends (or is replaced by another). */
export function playClip(url) {
  stopClip();
  const buffer = clips.get(url);
  if (!buffer) {
    console.warn(`Audio not loaded: ${url}`);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const c = context();
    if (c.state !== 'running') c.resume().catch(() => {});
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.connect(c.destination);
    const clip = { source, done: resolve };
    source.onended = () => {
      if (playing === clip) playing = null;
      resolve();
    };
    source.start(c.currentTime + 0.12); // a short lead-in so the first sound isn't clipped
    playing = clip;
    // If the context never runs (no press yet, or stuck), onended never fires.
    // Don't leave the replay button lit forever.
    setTimeout(resolve, (buffer.duration + 2) * 1000);
  });
}

export function stopClip() {
  if (!playing) return;
  const { source, done } = playing;
  playing = null;
  try { source.stop(); } catch { /* already finished */ }
  done();
}

function tone(freq, length, { type = 'square', volume = 0.05, delay = 0, slideTo } = {}) {
  if (muted) return;
  const c = context();
  // While paused they would pile up and all play at once later. Mid-unlock is fine.
  if (c.state !== 'running' && !resuming) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + length);
}
const tune = (notes, step, options) => notes.forEach((n, i) => n && tone(n, step * 1.6, { ...options, delay: i * step }));

export const sfx = {
  talk: (pitch) => tone(pitch * (0.94 + Math.random() * 0.12), 0.05, { volume: 0.025 }),
  key: () => tone(700, 0.03, { volume: 0.015 }),
  wrong: () => tone(150, 0.09, { volume: 0.035 }),
  select: () => tune([520, 780], 0.06),
  letter: (i) => tone(380 * 2 ** (i / 12), 0.09, { volume: 0.04 }), // climbs a step per letter
  hit: () => { tone(320, 0.35, { type: 'sawtooth', slideTo: 50, volume: 0.09 }); tone(90, 0.25, { volume: 0.08 }); },
  streak: () => tune([660, 830, 990, 1320], 0.07),
  hurt: () => tone(210, 0.4, { type: 'sawtooth', slideTo: 60, volume: 0.06 }),
  heal: () => tune([523, 659, 784], 0.08, { type: 'triangle', volume: 0.1 }),
  win: () => tune([523, 523, 659, 784, 0, 659, 784, 1047], 0.13, { volume: 0.05 }),
  lose: () => tune([392, 349, 311, 262], 0.28, { type: 'triangle', volume: 0.09 }),
};

// ------------------------------------------------------------- music
// Menus play the lobby theme; typing floors their own track. Spelling floors
// stay quiet so music never competes with a word. Changing track crossfades.
// Each track is a WAV cut to exactly one loop, so it repeats without a gap.
const VOLUME = 0.16, FADE = 1.2;
const music = { url: null, buffers: new Map(), playing: null }; // playing: { source, gain, url }
let musicOff = false;
try { musicOff = localStorage.getItem('underspell.music') === '0'; } catch { /* storage blocked */ }
export const isMusicOn = () => !musicOff;

async function loadTrack(url) {
  if (!music.buffers.has(url)) {
    const data = await (await fetch(url)).arrayBuffer();
    music.buffers.set(url, await new Promise((resolve, reject) => {
      const p = context().decodeAudioData(data, resolve, reject);
      p?.catch?.(() => {});
    }));
  }
  return music.buffers.get(url);
}

async function playMusic() {
  const url = music.url;
  if (!url || musicOff) { fadeOut(); return; }
  if (music.playing?.url === url) return;
  let buffer;
  try { buffer = await loadTrack(url); } catch (error) { console.warn(`Music not loaded: ${url}`, error); return; }
  if (music.url !== url || musicOff || music.playing?.url === url) return; // changed while loading
  fadeOut();
  const c = context();
  const t = c.currentTime;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(VOLUME, t + FADE);
  const source = c.createBufferSource();
  Object.assign(source, { buffer, loop: true });
  source.connect(gain).connect(c.destination);
  source.start(t);
  music.playing = { source, gain, url };
}

function fadeOut(seconds = FADE) {
  const p = music.playing;
  music.playing = null;
  if (!p) return;
  try {
    const t = context().currentTime;
    p.gain.gain.cancelScheduledValues(t);
    p.gain.gain.setValueAtTime(Math.max(p.gain.gain.value, 0.0001), t);
    p.gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    p.source.stop(t + seconds + 0.05);
  } catch { try { p.source.stop(); } catch { /* already stopped */ } }
}

/** Loops a track, crossfading from whatever was playing. The same track keeps playing. */
export function startMusic(url) {
  music.url = url;
  playMusic();
}

export function stopMusic() {
  music.url = null;
  fadeOut(0.8);
}

export function toggleMusic() {
  musicOff = !musicOff;
  try { localStorage.setItem('underspell.music', musicOff ? '0' : '1'); } catch { /* storage blocked */ }
  if (musicOff) fadeOut(0.3);
  else playMusic();
}
