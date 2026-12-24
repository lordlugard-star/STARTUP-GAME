// The sound of the game: the songs from music/, the first tune (drums and marimba, made in code) and short signals.
import { TRACKS } from '../tracks.js';

let ac,
  bus,
  timer,
  step = 0,
  next = 0,
  on = false;
export const wake = () => {
  try {
    ac ||= new AudioContext();
    if (ac.state === 'suspended') ac.resume();
  } catch {}
};
function note(f, t, len, vol, type = 'triangle', out = ac.destination) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
  return o;
}
export const beep = (...notes) => {
  if (ac) notes.forEach((f, i) => note(f, ac.currentTime + i * 0.09, 0.16, 0.09));
};
let hiss;
function shaker(t, vol, out = bus) {
  if (!hiss) {
    hiss = ac.createBuffer(1, 2205, 44100);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = hiss;
  f.type = 'highpass';
  f.frequency.value = 6000;
  g.gain.value = vol;
  s.connect(f).connect(g).connect(out);
  s.start(t);
}
// The sounds of the game house. v is how hard, 0 to 1.
let silent = false;
export const setSilent = v => {
  silent = v;
};
export function knock(kind, v = 1) {
  if (!ac || silent) return;
  const t = ac.currentTime,
    loud = Math.min(1, 0.15 + v) * 0.22;
  if (kind === 'ball') {
    note(1900 + Math.random() * 300, t, 0.045, loud, 'sine');
    note(820, t, 0.03, loud * 0.6, 'triangle');
  }
  if (kind === 'rail') note(150, t, 0.09, loud * 0.8, 'sine');
  if (kind === 'dart') note(240, t, 0.07, 0.2, 'square');
  if (kind === 'coin') [988, 1319].forEach((f, i) => note(f, t + i * 0.07, 0.14, 0.08));
  if (kind === 'pocket') {
    note(170, t, 0.16, 0.2, 'triangle');
    note(95, t + 0.09, 0.24, 0.24, 'sine');
  }
}
// The machines. You touch one and it sings: n is which one, low notes for the big ones.
export function sing(n, low = false) {
  if (!ac || silent) return;
  const t = ac.currentTime,
    f = SCALE[n % SCALE.length] * (low ? 0.5 : 1);
  note(f, t, 0.9, 0.12, 'sine');
  note(f * 2, t + 0.01, 0.5, 0.05, 'triangle');
  note(f * 3.01, t, 0.12, 0.03, 'sine');
}
// A recording, see hitsOf in training.js. flaw: wind or somebody who talks over it. wait: seconds until it starts.
// loud: 1 is close by. Returns how to stop it.
export function playTake(hits, secs, flaw, { wait = 0, loud = 1 } = {}) {
  if (!ac || silent) return () => {};
  const t0 = ac.currentTime + 0.05 + Math.max(0, wait),
    out = ac.createGain();
  out.gain.value = (flaw === 'noise' ? 0.4 : 0.9) * loud;
  out.connect(ac.destination);
  for (const { t, how, f, v, len = 0.2 } of hits) {
    const at = t0 + t;
    if (how === 'drum')
      note(f * 1.5, at, 0.28, 0.5 * v, 'sine', out).frequency.exponentialRampToValueAtTime(f * 0.7, at + 0.1);
    if (how === 'hum') [1, 1.5, 2.01].forEach((k, i) => note(f * k, at, len, (0.16 * v) / (i + 1), 'triangle', out));
    if (how === 'clap') [0, 0.012, 0.027].forEach(d => shaker(at + d, 0.5 * v, out));
    if (how === 'knock') note(f, at, 0.07, 0.3 * v, 'triangle', out);
    if (how === 'voice') [1, 3, 5].forEach((k, i) => note(f * k, at, len, (0.2 * v) / (i + 1), 'triangle', out));
    if (how === 'breath') shaker(at, 0.12 * v, out);
  }
  if (flaw === 'noise') {
    const wind = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate),
      d = wind.getChannelData(0),
      src = ac.createBufferSource(),
      low = ac.createBiquadFilter();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.7 + 0.3 * Math.sin(i / 9000));
    src.buffer = wind;
    low.frequency.value = 650;
    src.connect(low).connect(out);
    src.start(t0);
  }
  if (flaw === 'talk')
    for (let t = secs * 0.2; t < secs * 0.8; t += 0.13 + Math.random() * 0.12) {
      const f = 130 + Math.random() * 70;
      [1, 3, 5].forEach((k, i) => note(f * k, t0 + t, 0.15, 0.16 / (i + 1), 'sawtooth', out));
    }
  return () => out.disconnect();
}
// They wake up, or fall asleep: a long tone that climbs or drops.
export function boot(on) {
  if (!ac || silent) return;
  const t = ac.currentTime;
  for (const [f, vol] of [
    [55, 0.16],
    [82.5, 0.09],
    [220, 0.03],
  ]) {
    const o = note(on ? f : f * 3, t, on ? 1.7 : 1.1, vol, 'triangle');
    o.frequency.exponentialRampToValueAtTime(on ? f * 3 : f * 0.7, t + (on ? 1.3 : 0.9));
  }
  if (on) [659.3, 880, 1318.5].forEach((f, i) => note(f, t + 1.1 + i * 0.1, 0.7, 0.05, 'sine'));
}
// Sixteen steps a bar, four bars. Each row is one bar of the melody, as steps of the scale; -1 is silence.
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
const TUNE = [
  [4, -1, -1, 3, -1, -1, 4, -1, 5, -1, -1, 4, -1, 3, -1, -1],
  [2, -1, -1, 3, -1, -1, 2, -1, 0, -1, -1, 2, -1, 3, -1, -1],
  [4, -1, -1, 5, -1, -1, 7, -1, 6, -1, -1, 5, -1, 4, -1, -1],
  [3, -1, -1, 2, -1, -1, 3, -1, 4, -1, -1, -1, -1, -1, -1, -1],
];
const BASS = [130.8, 110, 174.6, 196],
  KICK = [0, 6, 8, 14],
  CLAP = [4, 12];
let calm = false;
export const setCalm = v => {
  calm = v;
};
function tick() {
  if (!ac || ac.state !== 'running') return;
  if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.3) {
    const bar = Math.floor(step / 16) % 4,
      i = step % 16,
      n = TUNE[bar][i],
      loud = Math.floor(step / 64) % 3 !== 2; // the melody rests every third round
    if (n >= 0 && loud) {
      note(SCALE[n], next, 0.35, 0.16, 'sine', bus);
      note(SCALE[n] * 4, next, 0.06, 0.03, 'sine', bus);
    }
    if (!calm) {
      if (KICK.includes(i)) {
        const o = note(110, next, 0.16, 0.3, 'sine', bus);
        o.frequency.exponentialRampToValueAtTime(45, next + 0.12);
      }
      if (CLAP.includes(i)) shaker(next, 0.35);
      shaker(next, i % 2 ? 0.06 : 0.12);
    }
    if (i === 0 || i === 8 || (i === 11 && !calm)) note(BASS[bar], next, 0.4, 0.2, 'triangle', bus);
    next += 60 / (calm ? 84 : 104) / 4;
    step++;
  }
}
function firstTune(play) {
  if (!ac || play === on) return;
  on = play;
  if (play) {
    bus ||= ac.createGain();
    bus.gain.value = 0.28;
    bus.connect(ac.destination);
    timer = setInterval(tick, 100);
  } else {
    clearInterval(timer);
    bus?.disconnect();
  }
}

/* ---- the songs ---- */
const LOUD = 0.34,
  SKIP = 0.1, // a sound file can start with a little silence, so the loop starts after it
  loaded = new Map(), // the two newest songs, because an open song takes about 20 MB of memory
  stopped = {}; // where each song was, so that it goes on from there
let playing = null,
  wanted = '',
  retryAt = 0;
async function fetchSong(id) {
  if (!loaded.has(id)) {
    const file = await fetch(`music/${id}.mp3`);
    if (!file.ok) throw new Error(`No song ${id}`);
    loaded.set(id, await ac.decodeAudioData(await file.arrayBuffer()));
    if (loaded.size > 2) loaded.delete(loaded.keys().next().value);
  }
  return loaded.get(id);
}
function stopSong() {
  if (!playing) return;
  const { id, src, gain, from, at } = playing,
    t = ac.currentTime;
  stopped[id] = (from + t - at) % TRACKS[id].secs;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(0, t, 0.5);
  src.stop(t + 3);
  playing = null;
}
function startSong(id, buffer) {
  const src = ac.createBufferSource(),
    gain = ac.createGain(),
    at = ac.currentTime,
    from = stopped[id] || 0;
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = SKIP;
  src.loopEnd = SKIP + TRACKS[id].secs;
  gain.gain.setValueAtTime(0, at);
  gain.gain.setTargetAtTime(LOUD, at, 0.6);
  src.connect(gain).connect(ac.destination);
  src.start(at, SKIP + from);
  playing = { id, src, gain, from, at };
}
// Plays this song and fades out the one before. '' is silence. Can be called all the time.
export async function music(id) {
  if (!ac || id === wanted || (id && Date.now() < retryAt)) return;
  wanted = id;
  firstTune(id === 'first');
  if (id && playing?.id === id) return; // back before the other song had loaded
  if (!TRACKS[id]?.secs) return stopSong();
  try {
    const buffer = await fetchSong(id);
    if (wanted !== id) return; // it changed again while the song was loading
    stopSong();
    startSong(id, buffer);
  } catch {
    if (wanted === id) wanted = playing?.id || ''; // no internet: the old song goes on, and we try again later
    retryAt = Date.now() + 10000;
  }
}
export const nowPlaying = () => playing?.id || (on ? 'first' : ''); // for testing
// The light goes: the fan slows down and stops. The light comes back: a click, the fan, and the whole quarter shouting.
export function power(kind, loud) {
  if (!ac || !loud) return;
  const t = ac.currentTime,
    on = kind === 'on',
    len = on ? 3.2 : 1.4,
    sound = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate),
    d = sound.getChannelData(0),
    src = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    out = ac.createGain();
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  src.buffer = sound;
  f.type = 'bandpass';
  f.Q.value = on ? 1.6 : 0.8;
  f.frequency.setValueAtTime(on ? 700 : 900, t);
  f.frequency.exponentialRampToValueAtTime(on ? 1300 : 90, t + (on ? 0.7 : len));
  out.gain.setValueAtTime(on ? 0.001 : 0.12, t);
  if (on) out.gain.exponentialRampToValueAtTime(0.22, t + 0.5);
  out.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(f).connect(out).connect(ac.destination);
  src.start(t);
  note(on ? 900 : 180, t, 0.06, 0.12, 'square');
  if (on)
    for (let i = 0; i < 9; i++) note(420 + Math.random() * 420, t + 0.3 + Math.random() * 1.3, 0.35, 0.03, 'sawtooth');
}
