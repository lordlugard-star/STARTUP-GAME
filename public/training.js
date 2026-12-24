// Training an AI of your own. Words and the sounds of the recordings. The rules are in rules/training.js, the numbers under
// training in balance.json, the screens in ui/training.js.

// What you collect for each crack, see CRACKS in frontier.js. A crack that is not here cannot be trained yet.
// at: the place in town. teaches: what an AI hears in it. color: the same on every screen.
export const SOURCES = {
  rhythm: {
    drums: {
      name: 'Drummers',
      where: 'In the park',
      teaches: 'Rhythm: when to come in, when to wait',
      at: 'park',
      color: '#d8431f',
    },
    choir: {
      name: 'The choir',
      where: 'In front of the school',
      teaches: 'Tone: high and low, soft and strong',
      at: 'school',
      color: '#2459c4',
    },
    market: {
      name: 'Market sellers',
      where: 'Next to the café',
      teaches: 'Energy: calling, joking, a price that is not serious',
      at: 'cafe',
      color: '#d99a00',
    },
    voices: {
      name: 'People talking',
      where: 'In front of the gear shop',
      teaches: 'Pauses, and what a voice does not say',
      at: 'gear',
      color: '#0d7a55',
    },
  },
};
// What can be wrong with a recording. told: what you hear once you decided.
export const FLAWS = {
  noise: 'The wind was louder than the people.',
  talk: 'Somebody talked over it.',
  cut: 'It stops in the middle.',
  lost: 'The timing is off.',
};
export const PLACES = {
  home: { name: 'Your computers', line: 'Your desk and your machines. Free.' },
  lab: { name: 'The school lab', line: 'For students, paid with school points.' },
  cloud: { name: 'Vidya by the night', line: 'Their machines, far away. Needs the internet cable.' },
};
// What helps this plan the most.
export const ADVICE = {
  examples: 'More examples would help the most.',
  compute: 'More nights or stronger machines would help the most.',
  clean: 'You kept bad recordings, and it learns the mistakes too.',
  test: 'You do not know yet which examples teach it well. Test them, and this gets more exact.',
  mix: 'Another kind of example would help. It should not hear only one thing.',
  ready: 'This can work.',
};
// How much one kind teaches, after a test. From this worth on.
export const TEACHES = [
  [1.4, 'Teaches a lot'],
  [1, 'Teaches well'],
  [0.7, 'Teaches a little'],
  [0, 'Teaches almost nothing'],
];

/* ---- the recordings. A seed gives the same one every time, so a save only keeps the seed ---- */
const BELLS = ['x.x.xx.x.x.x', 'x.x.x.xx.x.x', 'x.xx.x.x.xx.'],
  LOWS = ['x.....x.....', 'x.....x..x..', 'x..x..x.....'],
  SPOKEN = ['xxx.x...xx..xxx.....', 'x.....xx.xx....xxx..', 'xx.xxx....x......xx.'],
  CALLS = ['x..x..x.x..x..x.', 'x.xx..x...xx.x..', 'x...x.x..x..x.x.'],
  HUMS = [
    [262, 330, 392, 330],
    [294, 349, 440, 349],
    [262, 349, 392, 294],
  ];
const steps = (mask, gap, make) =>
  [...(mask + mask)].flatMap((c, i) => (c === 'x' ? [{ t: i * gap, ...make(i % mask.length) }] : []));
const MAKE = {
  drums: (any, rnd) => [
    ...steps(any(LOWS), 0.165, i => ({ row: 0, how: 'drum', f: 92, v: i ? 0.8 : 1 })),
    ...steps(any(BELLS), 0.165, () => ({ row: 2, how: 'drum', f: 330, v: 0.55 })),
    ...steps(any(BELLS), 0.165, () => ({ row: 1, how: 'drum', f: 185, v: 0.35 + rnd() * 0.3 })),
  ],
  choir: any => [
    ...steps('x...x...x...x...', 0.13, i => ({ row: 1, how: 'hum', f: any(HUMS)[(i / 4) % 4], v: 0.7, len: 0.5 })),
    ...steps(any(['....x.......x...', '....x..x....x...']), 0.13, () => ({ row: 2, how: 'clap', v: 0.9 })),
    ...steps('x.......x.......', 0.13, () => ({ row: 0, how: 'hum', f: 131, v: 0.8, len: 1 })),
  ],
  market: any => [
    ...steps(any(CALLS), 0.125, i => ({ row: 2, how: 'knock', f: i % 3 ? 900 : 1150, v: 0.7 })),
    ...steps('x...x...x...x...', 0.125, () => ({ row: 0, how: 'knock', f: 260, v: 0.9 })),
    ...steps(any(['..x...x...x...x.', '......x.......x.']), 0.125, () => ({ row: 1, how: 'clap', v: 0.5 })),
  ],
  // Two people: one asks, one answers. The holes are the pauses. The voice drops where somebody is not fine.
  voices: (any, rnd) => [
    ...steps(any(SPOKEN), 0.11, i => ({ row: 2, how: 'voice', f: 215 - i * 2 + rnd() * 26, v: 0.8, len: 0.13 })),
    ...steps(any(['............x......x', '................xx..']), 0.11, i => ({
      row: 0,
      how: 'voice',
      f: 128 - i + rnd() * 10,
      v: 0.6,
      len: 0.2,
    })),
    ...steps(any(['......x.............', '..........x.........']), 0.11, () => ({ row: 1, how: 'breath', v: 0.3 })),
  ],
};
// The sounds of a recording: when (t, in seconds), on which line, and how each one sounds.
export function hitsOf({ kind, seed, flaw }) {
  let n = (seed % 2147483646) + 1;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647,
    chosen = new Map(),
    // The same list gives the same choice, so that both halves fit together.
    any = list => chosen.get(list) || chosen.set(list, list[Math.floor(rnd() * list.length)]).get(list);
  rnd();
  let hits = MAKE[kind](any, rnd);
  const secs = Math.max(...hits.map(h => h.t)) + 0.6;
  if (flaw === 'cut') hits = hits.filter(h => h.t < secs * 0.42);
  if (flaw === 'lost')
    hits = hits.map(h => ({ ...h, t: Math.max(0, h.t + (rnd() - 0.5) * 0.34 * Math.min(1, (h.t * 2) / secs)) }));
  return { hits: hits.sort((a, b) => a.t - b.t), secs };
}
// How long the drummers' pattern is before it begins again, for the ones who play it live.
export const LOOP = 0.165 * 24;
