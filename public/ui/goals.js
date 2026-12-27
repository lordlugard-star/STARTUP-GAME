// The one goal on the screen: the next step of your story. One tap takes you there. Everything else can wait.
import { money as usd } from '../sim.js';
import { CHAPTERS } from '../chapters.js';
import { g, balance } from './state.js';
import { num } from './parts.js';

const B = balance,
  at = type => () => (g.world.inside || !g.world.items[type] ? g.toast('You find it at home.') : g.showMenu(type)),
  page = go => () => g.follow(go),
  act =
    (...a) =>
    () => {
      const why = g.sim.why(...a);
      why ? g.toast(why) : g.act(...a);
    };

// What a chapter waits for, see needs in chapters.js.
const SALE = 'sale';
// [title, how, done, how far (from 0 to 1), what the button does, a name]
const GOALS = [
  ['Good morning', 'Tap anything in your room. Your phone will ring soon.', s => !s.feesDue],
  [
    'Pay the late school fees',
    'You are out of class until you do. The chantier pays the same day.',
    s => !s.school?.late || s.school.out,
    s => s.cash / (B.school.fees + B.school.lateFine),
    s => (s.cash >= B.school.fees + B.school.lateFine ? page('app:school')() : act('site')()),
  ],
  [
    'Go to class',
    'Be there before 14:00. Or skip it and build: both can work.',
    s => !s.school || s.did.class,
    null,
    act('class'),
  ],
  ['Choose what to build', 'Do more in town to notice better ideas.', s => !s.school || s.idea, null, act('idea')],
  ['Start your product', 'Your first version needs 60 points.', s => s.did.build || s.level > 0, null, act('build')],
  ['Eat something', 'You cannot build on an empty stomach.', s => s.did.meal || s.did.snack, null, act('meal')],
  ['Get a night of sleep', 'Once it is past 20:00.', s => s.did.sleep, null, at('bed')],
  [
    'Launch your product',
    'Keep building. At 60 points people can use it.',
    s => s.level > 0,
    s => s.points / 60,
    act('build'),
  ],
  [
    'Make your first sale',
    'Find somebody in town who has the problem.',
    s => !s.school || s.sales,
    null,
    () => g.open('town'),
    SALE,
  ],
  [
    'Pay the school fees',
    `${usd(B.school.fees)}, by Friday at midnight.`,
    s => !s.school || s.school.paid || s.school.out,
    s => s.cash / B.school.fees,
    page('app:school'),
  ],
  [
    'Get 50 people to use it',
    'Ask the people you know to spread it. At 50, strangers begin to come.',
    s => !s.school || s.spread,
    s => s.users / 50,
    page('app:first'),
  ],
  [
    'Reach your first 100',
    'Friends, class, neighbours, market, chantier and family.',
    s => !s.school || s.hundred,
    s => s.users / 100,
    page('app:first'),
  ],
  [
    'Build alone, or hire somebody',
    'You cannot do everything yourself. Or can you?',
    s => s.did.hired || s.way.id === 'solo',
    null,
    page('app:team'),
  ],
  [
    'Reach level 2',
    'A better product keeps people, and they pay more.',
    s => s.level > 1,
    s => s.points / 400,
    act('build'),
  ],
  [
    'Get 200 users',
    'Hype brings them in. Bugs send them away.',
    s => s.users >= 200 || s.office !== 'garage',
    s => s.users / 200,
    page('dash:today'),
  ],
  [
    'Win over an investor, or stay free',
    'Money makes you faster, but then part of the company is theirs, and they want answers. Pitch Night is on Saturday.',
    s => s.backers.length || s.users >= 1500,
    null,
    page('app:funding'),
  ],
  [
    'Keep the promise to your investors',
    'They come once a week and look at one number. Nobody gives you more money before you kept one promise.',
    s => !s.backers.length || s.kept > 0,
    null,
    page('app:funding'),
  ],
  ['Reach level 3', 'Build, or let your team build.', s => s.level > 2, s => s.points / 900, page('app:team')],
  [
    'Give your team a place',
    'Rent an office. Your investors come there too.',
    s => s.workplace || s.way.id === 'solo' || s.users >= 1500,
    null,
    () => g.open('workplace'),
  ],
  [
    'Try your idea on the best AI',
    'You noticed something that it cannot do.',
    s => !s.lab.open.length || Object.keys(s.lab.asked).length,
    null,
    page('app:frontier'),
  ],
  [
    'Build the AI that they cannot build',
    'Everything you earn until now leads here. Collect real examples, then train it on your laptop.',
    s => !Object.keys(s.lab.asked).length || s.offers.shown || s.offers.end,
    null,
    page('train:plan'),
  ],
  [
    `Reach ${num(B.end.winUsers)} users`,
    'And make a profit that day. That is the win.',
    s => s.won,
    s => s.users / B.end.winUsers,
    page('dash:today'),
  ],
  [
    'Live from your customers',
    'A whole month in which the company earns more than it spends, without the money of investors.',
    () => g.sim.periods('month').some(p => !p.now && p.days >= B.reports.fewDays && p.left > 0),
    null,
    page('app:reports'),
  ],
  ['Keep growing', 'You already won. See how big it can get.', () => false, null, page('app:reports')],
];

let now = null;
// The story comes first: when a chapter waits for something, that is the goal.
function chapterGoal(sim, goal) {
  const { story } = sim.s,
    want = sim.chapterWaits && CHAPTERS[story.chapter]?.needs?.users;
  if (!want || GOALS.indexOf(goal) < GOALS.findIndex(x => x[5] === SALE)) return null;
  return [
    sim.chapterWaits.replace(/\.$/, ''),
    'Then your story goes on.',
    null,
    s => s.users / want,
    want > 50 ? page('dash:today') : page('app:first'),
  ];
}
export function goalNow(sim) {
  const { s } = sim,
    normal = GOALS.find(x => !x[2](s)),
    story = chapterGoal(sim, normal),
    [title, how, , part, go] = story || normal,
    C = s.story.begun && sim.chapter;
  now = go && (() => go(s));
  return {
    of: story
      ? `To open chapter ${s.story.chapter + 1}`
      : C
        ? `Chapter ${s.story.chapter + 1}: ${C.title}`
        : 'Next goal',
    title,
    how,
    part: part ? Math.min(1, part(s)) : null,
    go: !!go,
  };
}
document.getElementById('goalGo').onclick = () => now?.();
