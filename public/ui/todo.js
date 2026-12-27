// What cannot wait, at the side of the screen, under the goal. One tap does it. "More to do" shows other ideas too.
import { CUSTOMERS } from '../story.js';
import { g, store, SET } from './state.js';
import { esc } from './parts.js';

const SHOWN = 4,
  URGENT = 2,
  NEW_EVERY = 4 * 60; // minutes of the game until the list looks for other ideas
const $ = id => document.getElementById(id);

const act = (id, target) => () => g.act(id, target),
  can = (id, target) => sim => !sim.why(id, target),
  app = id => () => g.showApp(id),
  school = page => () => {
    g.ui = { app: 'school', person: page };
    g.open('phone');
  },
  low = (sim, k, v) => sim.s.needs[k] < v,
  percent = k => sim => `${Math.round(sim.s.needs[k])}% left`,
  hour = sim => sim.minuteOfDay / 60;

// An idea that you did not try yet.
const untried = sim => sim.s.lab.open.find(id => !sim.s.lab.asked[id]);

// first: it cannot wait, so it goes to the top. The others are drawn by chance, so that no two days look the same.
// when: can you do it now? note: a few words more, or a function that makes them.
const THINGS = [
  {
    id: 'switchon',
    first: 1,
    text: 'Switch on your new computer',
    note: 'It is on your desk',
    when: s => !!s.s.pc.fresh && !g.world.inside,
    go: () => g.follow('laptop:code'),
  },
  {
    id: 'deskask',
    first: 1,
    text: s => `${s.deskWaits.name} waits for you in the office`,
    note: 'They want to show you something',
    when: s => !!s.deskWaits && g.world.inside !== 'office',
    go: () => g.act('enter', 'office'),
  },
  {
    id: 'meal',
    first: 1,
    text: 'Cook something',
    note: percent('food'),
    when: s => low(s, 'food', 45) && can('meal')(s),
    go: act('meal'),
  },
  {
    id: 'sleep',
    first: 1,
    text: 'Go to sleep',
    note: percent('energy'),
    when: s => (low(s, 'energy', 30) || hour(s) >= 22) && can('sleep')(s),
    go: act('sleep'),
  },
  {
    id: 'fees',
    first: 1,
    text: 'Pay the school fees',
    note: 'By Friday',
    when: s => s.atSchool && !s.whyFees(),
    go: app('school'),
  },
  {
    id: 'name',
    first: 1,
    text: 'Get your name on the register',
    note: s => `Before ${s.b.register.closesAt}:00`,
    when: s => (s.s.today.class || s.s.today.skip) && !s.whyMark() && !s.whyAskHead(),
    go: () => g.showApp('register'),
  },
  {
    id: 'idea',
    first: 1,
    text: 'Choose what to build',
    note: 'At your desk',
    when: s => !s.s.idea && can('idea')(s),
    go: act('idea'),
  },
  {
    id: 'gig',
    first: 1,
    text: 'Work for your client',
    note: s => `By ${s.dueText(s.s.gig.due)}`,
    when: s => s.s.gig && can('gig')(s),
    go: act('gig'),
  },
  {
    id: 'homework',
    first: 1,
    text: 'Do your homework',
    note: 'By Thursday',
    when: can('homework'),
    go: act('homework'),
  },
  {
    id: 'pay',
    first: 1,
    text: 'Repair the payments',
    note: 'Fix some bugs. Nobody can pay you now',
    when: s => !!s.s.payButton.down,
    go: () => g.follow('laptop:bugs'),
  },
  {
    id: 'fix',
    first: 1,
    text: 'Fix the bugs',
    note: s => `${Math.round(s.s.bugs)} of them`,
    when: s => s.s.bugs > 12 && can('fix')(s),
    go: act('fix'),
  },
  {
    id: 'build',
    text: 'Build your product',
    note: s => s.idea.name,
    when: s => s.s.idea && can('build')(s),
    go: act('build'),
  },
  {
    id: 'ads',
    text: 'Run an ad',
    note: 'It should bring its money back',
    when: s => !s.whyAd(s.b.ads.budgets[0] * 3) && !s.adsOn.length && !!s.advisedAd,
    go: () => g.follow('ad:new'),
  },
  { id: 'promote', text: 'Tell people about it', note: 'More hype', when: can('promote'), go: act('promote') },
  {
    id: 'project',
    text: 'Work on your big project',
    note: s => `${Math.floor(s.projectPart * 100)}% ready`,
    when: can('project'),
    go: act('project'),
  },
  {
    id: 'study',
    text: 'Study',
    note: s => s.gaps.find(x => x.notes)?.title || 'Better marks',
    when: can('study'),
    go: act('study'),
  },
  {
    id: 'notes',
    text: 'Get the notes you miss',
    note: s => s.gaps.find(x => !x.notes).title,
    when: s => s.gaps.some(x => !x.notes),
    go: school('lessons'),
  },
  { id: 'lesson', text: 'Ask the lecturer for help', note: '45 minutes', when: can('lesson'), go: act('lesson') },
  {
    id: 'mate',
    text: 'Ask a classmate to join',
    note: 'They get a part of it',
    when: s => s.atSchool && Object.keys(s.b.campus.mates).some(id => !s.whyMate(id)),
    go: school('friends'),
  },
  {
    id: 'play',
    text: 'Play a game',
    note: percent('fun'),
    when: s => low(s, 'fun', 80) && can('play')(s),
    go: act('play'),
  },
  { id: 'pool', text: 'Beat Bobo at pool', note: 'Game house', when: can('pool'), go: act('pool') },
  { id: 'darts', text: 'Throw darts', note: 'Game house', when: can('darts'), go: act('darts') },
  { id: 'rush', text: 'Play Okada Rush', note: 'Game house', when: can('rush'), go: act('rush') },
  {
    id: 'call',
    text: 'Call a friend',
    note: percent('company'),
    when: s => low(s, 'company', 80) && can('call')(s),
    go: act('call', 'me'),
  },
  { id: 'home', text: 'Call Mum', note: 'She waits for it', when: can('home', 'mum'), go: act('home', 'mum') },
  {
    id: 'frontier',
    first: 1,
    text: 'Try your idea on the best AI',
    note: 'Frontier app',
    when: s => !!untried(s),
    go: () => g.follow(`frontier:${untried(g.sim)}`),
  },
  {
    id: 'trouble',
    first: 1,
    text: 'Save your AI',
    note: 'Something is wrong',
    when: s => !!s.s.study.night?.trouble,
    go: () => g.follow('train:plan'),
  },
  {
    id: 'watch',
    first: 1,
    text: 'Stay up with your AI',
    note: 'It learns now',
    when: s => !s.s.study.night?.trouble && can('watch')(s),
    go: () => (g.act('watch'), g.follow('train:plan')),
  },
  {
    id: 'ready',
    first: 1,
    text: 'Test your AI',
    note: 'It is ready',
    when: s => !!s.s.study.ready,
    go: () => g.follow('train:plan'),
  },
  {
    id: 'film',
    first: 1,
    text: 'Show your AI to the world',
    note: 'One video',
    when: s => !s.whyFilm(),
    go: () => g.follow('filmit:'),
  },
  {
    id: 'letter',
    first: 1,
    text: 'Read your letters',
    note: s => (s.openLetters.length ? `${s.openLetters.length} from the labs` : 'Somebody waits for you'),
    when: s => !s.s.offers.end && (s.openLetters.length || s.s.offers.kid === '' || s.s.offers.poach?.state === 'asks'),
    go: () => g.follow('offers:'),
  },
  { id: 'relax', text: 'Sit in the park', note: 'Free', when: can('relax'), go: act('relax') },
  {
    id: 'lunch',
    text: 'Eat at the café',
    note: 'With people',
    when: s => low(s, 'food', 80) && can('lunch')(s),
    go: act('lunch'),
  },
  { id: 'latte', text: 'Coffee with a stranger', note: 'Who knows', when: can('latte'), go: act('latte') },
  { id: 'network', text: 'Go to the meetup', note: 'Founders hub', when: can('network'), go: act('network') },
  {
    id: 'techevent',
    first: 1,
    text: 'Go to the event',
    note: s => `${s.techEvent.name}, until ${s.techEvent.until}:00`,
    when: can('techevent'),
    go: act('techevent'),
  },
  {
    id: 'funding',
    first: 1,
    text: 'Investors wait for you',
    note: s => (s.s.raise.leads.some(l => l.state === 'offer') ? 'You have an offer' : 'They want to meet you'),
    when: s => s.raiseWaits > 0,
    go: app('funding'),
  },
  {
    id: 'pitchnight',
    first: 1,
    text: 'Go on stage: Pitch Night',
    note: 'Founders hub',
    when: can('pitchnight'),
    go: act('pitchnight'),
  },
  {
    id: 'site',
    text: 'Carry blocks for a day',
    note: 'Cash today',
    when: s => s.s.cash < 60000 && can('site')(s),
    go: act('site'),
  },
  {
    id: 'jobs',
    text: 'Look for a job',
    note: 'Jobs app',
    when: s => !s.job && s.s.board.some(x => !x.state),
    go: app('jobs'),
  },
  { id: 'social', text: 'See what people say', note: 'Social', when: s => s.day > 1, go: app('social') },
  {
    id: 'walk',
    text: 'Walk through the town',
    note: 'New ideas are outside',
    when: s => !g.world.inside && !s.isNight,
    go: act('outside'),
  },
  { id: 'dash', text: 'Look at your numbers', note: 'My startup', when: s => s.launched, go: () => g.open('dash') },
  {
    id: 'workplace',
    text: 'Rent an office for your team',
    note: 'Your home is full',
    when: s => !s.s.workplace && !!s.noDesk,
    go: () => g.open('workplace'),
  },
  {
    id: 'visit',
    text: 'See your team in the office',
    note: 'They work faster while you are there',
    when: s => !!s.s.workplace && s.here.length > 0 && g.world.inside !== 'office',
    go: () => g.act('enter', 'office'),
  },
  { id: 'homes', text: 'Look at better homes', note: 'Homes app', when: s => s.day > 3, go: () => g.open('office') },
  // Everybody who may need what you build.
  ...Object.values(CUSTOMERS).map(c => ({
    id: 'sell-' + c.npc,
    text: `Sell to ${c.name}`,
    note: 'In town',
    when: s => !s.isNight && can('sell', c.npc)(s),
    go: act('sell', c.npc),
  })),
];

let now = [], // the ids on the screen
  since = 0,
  drawn = '';
export function newTodo() {
  now = [];
}
function choose(sim, more) {
  const { t } = sim.s,
    busy = sim.s.queue.map(a => a.id),
    ok = THINGS.filter(x => !busy.includes(x.id.split('-')[0]) && x.when(sim));
  if (t < since || t - since > NEW_EVERY) {
    now = [];
    since = t;
  }
  const kept = now.map(id => ok.find(x => x.id === id)).filter(Boolean),
    first = ok.filter(x => x.first),
    // One customer at the most, or the whole list would be about selling.
    free = ok.filter(x => !x.first && !kept.includes(x)),
    out = [...first, ...kept.filter(x => !x.first)].slice(0, SHOWN);
  if (!more) return first.slice(0, URGENT);
  while (out.length < SHOWN && free.length) {
    const [x] = free.splice(Math.floor(Math.random() * free.length), 1);
    if (!x.id.startsWith('sell-') || !out.some(y => y.id.startsWith('sell-'))) out.push(x);
  }
  now = out.map(x => x.id);
  return out;
}
// Called a few times a second. free: you can choose what to do, so nothing else covers the screen.
export function drawTodo(free) {
  const box = $('todo');
  box.hidden = !free;
  if (!free) return;
  const more = g.settings.todo === 'more',
    list = choose(g.sim, more),
    html = list
      .map(
        x =>
          `<button data-todo="${x.id}"><b>${esc(x.text.call ? x.text(g.sim) : x.text)}</b><small>${esc(x.note?.call ? x.note(g.sim) : x.note)}</small></button>`,
      )
      .join('');
  $('fold').setAttribute('aria-expanded', more);
  if (html === drawn) return;
  drawn = html;
  $('things').innerHTML = html;
}
$('todo').onclick = e => {
  if (e.target.closest('#fold')) {
    g.settings.todo = g.settings.todo === 'more' ? '' : 'more';
    store.set(SET, g.settings);
    return drawTodo(true);
  }
  const b = e.target.closest('[data-todo]'),
    x = b && THINGS.find(x => x.id === b.dataset.todo);
  if (x?.when(g.sim)) x.go();
};
