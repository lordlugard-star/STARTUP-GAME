// A small guide for the AI training: one bubble at a time, next to the button that you need now. It shows the first time,
// goes away when you tap it or do what it says, and the ? in the corner brings it back.
import { g, balance } from './state.js';
import { trainPage } from './training.js';
import { nightOpen } from './night.js';

// For each page: [name, what it points at, the words, when]. The first one that you did not see and that fits is shown.
const record = '[data-do="record:drums"]:not(:disabled)',
  GUIDES = {
    pick: [
      [
        'pick',
        '[data-do^="study:"]:not(:disabled)',
        'AI is good with words, and bad with people. Choose what yours will learn first.',
      ],
    ],
    examples: [
      [
        'takes',
        '[data-do="train:listen"].tr-main',
        'Somebody brought you recordings. Listen to them, and keep only the good ones.',
      ],
      ['go', record, 'An AI learns from examples. Go to the park, there are drummers. Record them.'],
      [
        'test',
        '[data-do^="testkind:"]:not(:disabled)',
        'Not every kind teaches the same. A test tells you which one is worth your time.',
      ],
      [
        'plan',
        '[data-do="train:plan"]',
        'You have enough to make a plan. See your chance here.',
        sim => sim.examples >= balance.training.examples / 4,
      ],
    ],
    listen: [
      ['play', '[data-do="playtake"]', 'This is one recording. Play it, with your sound on.'],
      [
        'judge',
        '.tr-told [data-do="sorttake:keep"]:not(:disabled)',
        'Clean? Keep it. Wind, shouting or a lost beat? Throw it away, or your AI learns that too.',
      ],
    ],
    plan: [
      ['chance', '.tr-result h3', 'Your chance to win. More examples, more nights and stronger machines push it up.'],
      ['nights', '[data-do="plannights:1"]', 'More nights make it better. Tap, and watch the big number.'],
      ['where', '[data-do="planplace:cloud"]', 'Stronger machines learn more in one night. Some cost money.'],
      ['start', '[data-do="startplan"]:not(:disabled)', 'Happy with the chance and the price? Start.'],
    ],
    film: [['film', '[data-do="filmit"]', 'It works, and nobody knows. Make one video, and show it to the world.']],
    night: [
      ['wrong', '.nt-trouble h4', 'Read what is wrong, then choose what to do. The clock waits for you.'],
      [
        'net',
        '[data-do="nightask"]:not(:disabled)',
        'No idea? Ask. Builders answer you, but not all of them are right.',
      ],
      ['stay', '[data-do="nightwatch"]:not(:disabled)', 'Things break at night. Stay up, and you can save it.'],
      [
        'line',
        '.nt-line',
        'The black line is your AI. It must get above the dashed one, the best AI today.',
        sim => !sim.s.study.night.trouble,
      ],
      ['hear', '[data-do="nighthear"]', 'Hear how it plays now. Come back later and hear it again.'],
    ],
    test: [
      [
        'beat',
        '.nt-pad',
        'Tap a rhythm here, or with the space bar. When you stop, it answers.',
        () => !document.querySelector('.nt-lane i'),
      ],
    ],
    small: [
      ['small', '[data-do^="trainrun:"]:not(:disabled)', 'Tiny models, only to see how learning looks. Start one.'],
    ],
    live: [
      ['stop', '[data-do="livestop"]', 'It records. Stop before something goes wrong. Longer is worth more.'],
      [
        'keeplive',
        '[data-do="livejudge:keep"]',
        'Was it clean? Keep it. Did somebody shout, or did they lose the beat? Throw it away.',
      ],
      ['hello', '[data-do="livehello"]', 'You hear them, but from far away. Say hello first, then you can go closer.'],
      [
        'closer',
        '[data-do="livecloser"]',
        'They know you now. Go closer: the sound gets clean, and you get twice as much.',
      ],
      ['rec', '[data-do="liverecord"]:not(:disabled)', 'Listen. When they play well, record.'],
    ],
  };
export const helpButton = `<button class="helpme" data-do="guide" aria-label="Show me what to do">?</button>`;

const box = document.createElement('button');
box.id = 'guide';
box.hidden = true;
const ring = document.createElement('div'); // around the button that it is about
ring.id = 'guide-at';
ring.hidden = true;
document.body.append(ring, box);
let shown = null; // the entry of GUIDES on the screen
const told = () => (g.sim.s.study.told ||= []);
const pageNow = () =>
  g.modalOpen === 'live'
    ? 'live'
    : g.modalOpen !== 'laptop' || !document.querySelector('#modal .tool')
      ? ''
      : trainPage() !== 'small' && !g.sim.s.study.on
        ? 'pick'
        : trainPage() === 'plan' && nightOpen(g.sim)
          ? g.sim.s.study.night
            ? 'night'
            : 'test'
          : trainPage() === 'plan' && !g.sim.whyFilm()
            ? 'film'
            : trainPage();
// Only what you can really see, and not what you must scroll to.
const find = ([, look]) => {
  const el = document.querySelector(`#modal ${look}`),
    r = el?.getBoundingClientRect(),
    top = r && document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return top?.some(x => el.contains(x)) ? el : null;
};
const seen = () => {
  if (shown && !told().includes(shown[0])) told().push(shown[0]);
};
box.onclick = seen;
// Doing what it says is as good as a tap on it.
addEventListener('click', e => shown && e.target.closest?.(`#modal ${shown[1]}`) && seen(), true);

// Called for every picture.
export function guide() {
  const list = g.started && GUIDES[pageNow()],
    next = (list && list.find(x => !told().includes(x[0]) && find(x) && (!x[3] || x[3](g.sim)))) || null;
  if (next !== shown) {
    shown = next;
    box.hidden = ring.hidden = !next;
    if (next) box.textContent = next[2];
  }
  if (!next) return;
  // Above what it points at, and above the whole strip when you watch people. Below it only when there is no room.
  const at = find(next).getBoundingClientRect(),
    w = box.offsetWidth,
    h = box.offsetHeight,
    mid = at.left + at.width / 2,
    left = Math.max(8, Math.min(innerWidth - w - 8, mid - w / 2)),
    top = g.modalOpen === 'live' ? document.getElementById('modal').getBoundingClientRect().top : at.top,
    up = top - h - 14 > 4;
  box.className = up ? 'up' : '';
  box.style.left = `${left}px`;
  box.style.top = `${up ? top - h - 14 : at.bottom + 14}px`;
  Object.assign(ring.style, {
    left: `${at.left - 5}px`,
    top: `${at.top - 5}px`,
    width: `${at.width + 10}px`,
    height: `${at.height + 10}px`,
  });
  box.style.setProperty('--tip', `${Math.max(14, Math.min(w - 14, mid - left))}px`);
}
export const guideClicks = {
  // The ? in the corner: what this page is about, once more.
  guide() {
    const ids = GUIDES[pageNow()].map(x => x[0]);
    g.sim.s.study.told = told().filter(id => !ids.includes(id));
  },
};
