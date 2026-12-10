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
// - Safari sometimes never comes back from an interruption: resume() hangs or
//   fails. Then the context is thrown away and a new one made. The decoded
//   clips still work in the new one.
// - iPads can also claim to be running while silent: the clock stops moving.
//   That's checked on each press, and the next press starts fresh.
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
  return context();
}

let resuming = null;
/** Browsers keep audio off until a key press or click, so call this from one. */
let stalled = false; // says "running" but its clock isn't moving
let checking = false;
export function unlock() {
  let c = context();
  // Built here, inside the press, so iPads let the new context start.
  if (stalled) { stalled = false; c = rebuild(); }
  if (c.state === 'running') {
    // iPads sometimes report "running" after an interruption while silent.
    // Check the clock moves; if not, the next press starts fresh.
    if (!checking && document.visibilityState === 'visible') {
      checking = true;
      const t0 = c.currentTime;
      setTimeout(() => {
        checking = false;
        if (c === ctx && c.state === 'running' && c.currentTime === t0 && document.visibilityState === 'visible') stalled = true;
      }, 500);
    }
    return;
  }
  if (c.state === 'closed' || resuming) return;
  // Safari can leave resume() pending forever after an interruption.
  const stuck = new Promise((resolve) => setTimeout(() => resolve('stuck'), 1500));
  resuming = Promise.race([c.resume().then(() => 'ok'), stuck])
    .catch(() => 'failed')
    .then((outcome) => {
      resuming = null;
      if (c !== ctx) return;
      if (outcome !== 'ok' || c.state !== 'running') rebuild().resume().catch(() => {});
    });
}

// Safari can leave a context "running", clock ticking, yet silent after its tab
// sat in the background or another tab played sound (WebKit bug 276687). So
// pause audio when the tab is hidden, and start a fresh context on the first
// press after coming back. Desktop browsers allow a resume without a press, so
// that is tried too, for sound before the first press.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.visibilityState === 'hidden') {
    stopClip();
    stalled = true;
    ctx.suspend().catch(() => {});
  } else if (ctx.state !== 'running') {
    ctx.resume().catch(() => {});
  }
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
  select: () => tune([520, 780], 0.06),
  letter: (i) => tone(380 * 2 ** (i / 12), 0.09, { volume: 0.04 }), // climbs a step per letter
  hit: () => { tone(320, 0.35, { type: 'sawtooth', slideTo: 50, volume: 0.09 }); tone(90, 0.25, { volume: 0.08 }); },
  streak: () => tune([660, 830, 990, 1320], 0.07),
  hurt: () => tone(210, 0.4, { type: 'sawtooth', slideTo: 60, volume: 0.06 }),
  heal: () => tune([523, 659, 784], 0.08, { type: 'triangle', volume: 0.1 }),
  win: () => tune([523, 523, 659, 784, 0, 659, 784, 1047], 0.13, { volume: 0.05 }),
  lose: () => tune([392, 349, 311, 262], 0.28, { type: 'triangle', volume: 0.09 }),
};
