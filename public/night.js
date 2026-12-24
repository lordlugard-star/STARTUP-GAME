// The nights when your AI learns: what goes wrong, what you can do about it, what builders on the internet write back, and
// the test at the end. Words and sounds only. The rules are in rules/night.js, the screens in ui/night.js.
import { hitsOf } from './training.js';

// sees: what you notice. ask: what you write on the internet. curve: what the line does, up, flat or gone.
// fixes: the first one is right. [what you do, the same as code, what a builder says about it, what happens then].
// needs: only when this is true.
export const TROUBLES = {
  fast: {
    sees: 'It claps everything at once, faster and faster. The line jumps up and down.',
    ask: 'my AI claps like rain on a zinc roof and gets faster every minute',
    curve: 'up',
    fixes: [
      [
        'Let it learn in smaller steps',
        'step = step / 10',
        'It takes steps that are too big, so it jumps over the answer every time.',
        'It slows down. Now it listens before it claps.',
      ],
      [
        'Give it more power',
        'power = power * 2',
        'If it runs, let it run. More power!',
        'Now it does the wrong thing twice as fast.',
      ],
      [
        'Start again from zero',
        'model = new Model()',
        'Kill it and start fresh. Always works.',
        'It forgot everything, and then it did the same again.',
      ],
    ],
  },
  parrot: {
    sees: 'No mistakes for an hour. Not one. Nobody is that good.',
    ask: 'zero mistakes. ZERO. should I be happy or afraid',
    curve: 'flat',
    fixes: [
      [
        'Test it with songs that it never heard',
        'test = songs.hidden',
        'Be afraid. It learned your recordings by heart. Ask it something new.',
        'It fails, and that is good. Now it has to really listen.',
      ],
      [
        'Stop here, it is perfect',
        'stop()',
        'Congratulations bro, you are done, go to bed.',
        'You play it a new song. It answers with an old one.',
      ],
      [
        'Play it the same songs again',
        'repeat(songs)',
        'If it likes these songs, give it more of them.',
        'It now knows them backwards. Only them.',
      ],
    ],
  },
  memory: {
    sees: 'It stopped. The last line says: no memory left.',
    ask: 'it died with "no memory left". same, honestly',
    curve: 'gone',
    fixes: [
      [
        'Give it fewer songs at once',
        'batch = batch / 2',
        'You put too much on the plate. Smaller plates, same food.',
        'It eats slowly now, and it does not fall over.',
      ],
      [
        'Press start again',
        'start()',
        'Turn it off and on. Trust me.',
        'It runs for two minutes and stops at the same place.',
      ],
      [
        'Delete half of the examples',
        'examples.cut(0.5)',
        'Too many examples. Throw some away.',
        'You got them back from the bin just in time.',
      ],
    ],
  },
  flat: {
    sees: 'It does not get better any more. For an hour it hears the same kind of song, one after the other.',
    ask: 'my line is flat like the road to the airport. help',
    curve: 'flat',
    fixes: [
      [
        'Mix the songs',
        'songs.shuffle()',
        'It gets bored, like you in a lecture. Never the same thing twice in a row.',
        'A drum, a voice, a drum. The line moves again.',
      ],
      [
        'Wait, it will come',
        'wait(8)',
        'Patience. Go and sleep, it fixes itself.',
        'An hour later the line is still flat.',
      ],
      ['Play everything louder', 'volume = 11', 'Maybe it does not hear well?', 'Your neighbour hears it well.'],
    ],
  },
  loud: {
    sees: 'It follows the loudest person and forgets the others. When somebody whispers, it hears nobody.',
    ask: 'it only listens to people who shout. so it is my uncle',
    curve: 'flat',
    fixes: [
      [
        'Make every voice equally loud',
        'sounds.level()',
        'Loud is not the same as important. Put everybody on one level first.',
        'It hears the quiet one for the first time.',
      ],
      [
        'Take the quiet ones out',
        'drop(quiet)',
        'Quiet sounds are only noise. Clean them away.',
        'Now it knows even less about people.',
      ],
      [
        'Tell it to listen better',
        'please(listen)',
        'Have you tried asking it nicely?',
        'It is very polite. It is still deaf.',
      ],
    ],
  },
  pause: {
    sees: 'It claps in every pause. When somebody stops to breathe, it jumps in.',
    ask: 'how do I explain to a machine that silence also means something',
    curve: 'flat',
    fixes: [
      [
        'Teach it that silence counts too',
        'keep(pauses)',
        'Your program throws the silence away. Keep it. People say a lot when they say nothing.',
        'It waits. You did not know that a machine can wait.',
      ],
      [
        'Cut the pauses out',
        'cut(pauses)',
        'Pauses are empty, so remove them. Saves time.',
        'Now it thinks that people never breathe.',
      ],
      [
        'Make it clap half as often',
        'claps = claps / 2',
        'Too many claps? Divide by two.',
        'It claps in every second pause.',
      ],
    ],
  },
  dirty: {
    sees: 'Every few minutes it makes a sound like wind. You know that wind.',
    ask: 'my AI learned the WIND from my recording',
    curve: 'up',
    needs: sim => Object.values(sim.s.study.poor).some(n => n > 0),
    fixes: [
      [
        'Find the bad recording and take it out',
        'examples.drop(bad)',
        'It learns what you give it. One bad recording is in there. Find it.',
        'There it was. The wind stops.',
      ],
      ['Teach it more wind', 'add(wind)', 'Give it so much wind that it gets tired of it.', 'You trained a storm.'],
      ['Turn the sound down', 'volume = 2', 'Make it quiet and nobody will notice.', 'It is a quiet wind now.'],
    ],
  },
  light: {
    sees: 'The lamp blinks. Once. Twice. Everybody here knows what comes after that.',
    ask: 'light is about to go and my AI has been learning for hours. ideas?? fast??',
    curve: 'flat',
    needs: sim => sim.s.study.night.plan.place === 'home',
    fixes: [
      [
        'Save what it knows now',
        'save(model)',
        'SAVE. Then breathe. Then save again.',
        'It goes dark for ten minutes. When the light is back, it goes on where it was.',
      ],
      ['Hurry, learn faster', 'speed = max', 'Race the power company, you can win.', 'The power company wins.'],
      [
        'Switch all the lamps off',
        'lamps.off()',
        'Less lamps, more power for the AI.',
        'You sit in the dark, and then the laptop does too.',
      ],
    ],
  },
  number: {
    sees: 'The screen says: mistakes = not a number. It says it very calmly.',
    ask: 'mistakes = NOT A NUMBER. then what is it',
    curve: 'gone',
    fixes: [
      [
        'Go back to the last good save',
        'load(save.last)',
        'Something broke inside, and it spreads. Go back to when it was healthy.',
        'You lose half an hour, and keep the night.',
      ],
      [
        'Write a zero there yourself',
        'mistakes = 0',
        'Put a zero. Problem solved, no mistakes.',
        'It says zero, and it claps like a door in the wind.',
      ],
      ['Ignore it', 'hide(error)', 'It is only a warning. Close the window.', 'It is not only a warning.'],
    ],
  },
};
// How a builder begins. Nothing here says if they are right.
export const OPENERS = [
  'Had this last week.',
  'I know this one.',
  'Same thing happened with {app}.',
  'Listen to me.',
  'Been there, at three in the morning too.',
  'Easy.',
  'My cousin works with this.',
  'Try this and tell me.',
];
// Why it failed. sound: how it answers you, see answerTo.
export const FAILS = {
  examples: {
    says: 'It begins well, and then it does not know how to go on.',
    why: 'It has not heard enough people yet.',
    next: 'Bring more examples, then try again.',
  },
  compute: {
    says: 'It knows what you mean, but its hands come too late.',
    why: 'It needed more time, or stronger machines.',
    next: 'Add nights, or rent stronger machines.',
  },
  clean: {
    says: 'It answers with wind and somebody who shouts.',
    why: 'It learned from bad recordings.',
    next: 'Be strict when you listen. More clean ones make the bad ones count less.',
  },
  mix: {
    says: 'Whatever you tap, it plays the same song.',
    why: 'It heard only one kind of people.',
    next: 'Teach it with more than one kind.',
  },
  care: {
    says: 'It is close, and then it falls over its own feet.',
    why: 'Too much went wrong at night, and nobody saved it in time.',
    next: 'Stay up with it next time, or have people who can help you.',
  },
};
// You say it, with a long pause before the last word.
export const FINE = {
  you: 'I am... fine.',
  hits: [
    { t: 0, row: 1, how: 'voice', f: 178, v: 0.9, len: 0.16 },
    { t: 0.2, row: 1, how: 'voice', f: 170, v: 0.8, len: 0.18 },
    { t: 1.75, row: 1, how: 'voice', f: 142, v: 0.6, len: 0.42 },
  ],
  secs: 2.6,
  good: 'You waited before "fine". People who are fine do not wait. What happened?',
  bad: 'Great! I am happy to hear that you are fine.',
};

const rolls = seed => {
  let n = (Math.floor(seed) % 2147483646) + 1;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
};
// What your AI plays while it learns. skill: from 0, only noise, to 1, a real drummer.
export function attemptOf(seed, skill) {
  const rnd = rolls(seed),
    wild = 1 - Math.min(1, Math.max(0, skill)),
    { hits, secs } = hitsOf({ kind: 'drums', seed, flaw: '' });
  return {
    secs,
    hits: hits
      .filter(() => rnd() > wild * 0.35)
      .map(h => ({
        ...h,
        t: Math.max(0, Math.min(secs - 0.3, h.t + (rnd() - 0.5) * 0.7 * wild)),
        v: h.v * (1 - wild * 0.3),
      }))
      .sort((a, b) => a.t - b.t),
  };
}
// You tapped (seconds, the first one is 0), and your AI answers. how: 'good', or why it failed, a name in FAILS.
export function answerTo(taps, how, seed = 1) {
  const rnd = rolls(seed),
    clap = (t, v = 0.9) => ({ t, row: 1, how: 'drum', f: 210, v }),
    long = taps.at(-1),
    beat = Math.max(0.25, long / Math.max(1, taps.length - 1));
  let hits = taps.map(t => clap(t)),
    flaw = '';
  if (how === 'good') {
    // It has it, so it goes on, with a drum of its own under yours.
    const again = long + beat;
    hits = [
      ...hits,
      ...taps.map(t => clap(again + t)),
      ...taps.filter((_, i) => i % 2 === 0).map(t => ({ t: again + t, row: 0, how: 'drum', f: 92, v: 1 })),
      { t: again * 2, row: 0, how: 'drum', f: 92, v: 1 },
    ];
  }
  if (how === 'examples') hits = hits.slice(0, 2);
  if (how === 'compute') hits = hits.map((h, i) => ({ ...h, t: h.t + i * 0.09 + rnd() * 0.25 }));
  if (how === 'clean') flaw = 'noise';
  if (how === 'mix') hits = hitsOf({ kind: 'drums', seed, flaw: '' }).hits;
  if (how === 'care') hits = hits.map((h, i) => (i < hits.length / 2 ? h : { ...h, t: h.t + (rnd() - 0.5) * 0.6 }));
  hits = hits.map(h => ({ ...h, t: Math.max(0, h.t) })).sort((a, b) => a.t - b.t);
  return { hits, flaw, secs: Math.max(1.5, hits.at(-1).t + 0.6) };
}
