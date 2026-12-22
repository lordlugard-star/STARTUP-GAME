// All sound is made in the browser, so there are no sound files. A soft loop of drums and marimba, and short signals.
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
function shaker(t, vol) {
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
  s.connect(f).connect(g).connect(bus);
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
export function music(play) {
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
