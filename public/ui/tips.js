// One small tip at a time, and only when you sit still and do not know what to do. Time waits while you read it.
import { g } from './state.js';

const FIRST = 5, // seconds without a tap before the first tip of a game
  NEXT = 16, // and before the ones after it
  TIMES = 2; // how often you can see the same tip
const $ = id => document.getElementById(id);

// The first one that is true now is shown. look: a thing in the room, or something on the screen (#).
// show: what "Show me" does. busy: also while you work.
const hour = s => s.minuteOfDay / 60,
  item = type => () => g.showMenu(type),
  TIPS = [
    {
      id: 'food',
      busy: 1,
      when: s => s.s.needs.food < 25,
      text: 'You are hungry. The kitchen is right there.',
      look: 'kitchen',
      show: item('kitchen'),
    },
    {
      id: 'energy',
      busy: 1,
      when: s => s.s.needs.energy < 20,
      text: 'You can hardly stand. Go to bed before you fall down.',
      look: 'bed',
      show: item('bed'),
    },
    {
      id: 'room',
      when: s => s.s.feesDue,
      text: 'Tap anything in your room to see what you can do with it.',
      look: 'desk',
      show: item('desk'),
    },
    {
      id: 'class',
      when: s => s.classCalls,
      text: 'School is open. Go to class, or stay and build. Both can work.',
      look: '#classCall',
    },
    {
      id: 'idea',
      when: s => !s.s.idea,
      text: 'Your startup needs an idea. Sit at your desk and choose one.',
      look: 'desk',
      show: item('desk'),
    },
    {
      id: 'build',
      when: s => !s.launched && hour(s) < 21 && hour(s) >= 6,
      text: 'Sit at your desk and build. At 60 points it is ready for people.',
      look: 'desk',
      show: item('desk'),
    },
    {
      id: 'sleep',
      when: s => s.isNight,
      text: 'It is late. Sleep, and the night is over in a moment.',
      look: 'bed',
      show: item('bed'),
    },
    {
      id: 'fees',
      when: s => s.atSchool && !s.s.school.paid && !s.whyFees() && s.s.cash >= s.feesNow,
      text: 'The school wants its money by Friday. Pay it before you spend it.',
      look: '#map',
      show: () => g.goto('school'),
    },
    {
      id: 'sell',
      when: s => s.launched && !s.s.sales,
      text: 'It works, but nobody knows it. Open the map and find somebody who needs it.',
      look: '#map',
      show: () => g.open('town'),
    },
    {
      id: 'phone',
      when: s => s.openAlerts.length > 0,
      text: 'Something important waits on your phone.',
      look: '#phone',
      show: () => g.showApp('alerts'),
    },
    {
      id: 'cash',
      when: s => s.s.cash < 5000,
      text: 'Your money is almost gone. The Jobs app has work that pays the same day.',
      look: '#phone',
      show: () => g.showApp('jobs'),
    },
    {
      id: 'fun',
      when: s => s.s.needs.fun < 30,
      text: 'No fun, no speed. Play something for an hour.',
      look: 'arcade',
      show: item('arcade'),
    },
    {
      id: 'company',
      when: s => s.s.needs.company < 30,
      text: 'You have not talked to anybody. Call a friend.',
      look: 'phone',
      show: item('phone'),
    },
    { id: 'turn', when: s => s.day < 5, text: 'Drag to turn your room. Scroll or pinch to come closer.' },
    { id: 'speed', when: s => s.day < 7, text: 'Too slow? 3x and 8x make the day go faster.', look: '.speeds' },
  ];

let still = 0, // seconds without a tap
  now = null, // the tip on the screen
  first = true;
export const tipWaits = () => !!now && !g.sim.s.queue.length;
export function newTips() {
  hide();
  first = true;
}
function hide() {
  still = 0;
  if (!now) return;
  now = null;
  $('hint').hidden = true;
  g.world.glow.visible = false;
  document.querySelectorAll('.look').forEach(e => e.classList.remove('look'));
}
const fits = t =>
  (t.busy || !g.sim.s.queue.length) &&
  t.when(g.sim) &&
  (!t.look || t.look[0] === '#' || t.look[0] === '.' || !!g.world.items[t.look]);
// Called a few times a second. free: nothing else asks for your attention.
export function tips(dt, free) {
  if (!free || g.settings.tips === false) return hide();
  if (now) {
    if (!fits(now)) return hide();
    const foot = g.world.targets.find(t => t.userData.type === now.look)?.userData.foot;
    if (foot) g.world.showGlow(foot);
    g.world.glow.visible = !!foot && performance.now() % 1200 < 800;
    return;
  }
  if ((still += dt) < (first ? FIRST : NEXT)) return;
  const seen = g.sim.s.tips;
  now = TIPS.find(t => (seen[t.id] || 0) < TIMES && fits(t)) || null;
  if (!now) return (still = 0);
  first = false;
  seen[now.id] = (seen[now.id] || 0) + 1;
  $('hintT').textContent = now.text;
  $('hint').querySelector('[data-hint=show]').hidden = !now.show;
  $('hint').hidden = false;
  if (/^[#.]/.test(now.look || '')) document.querySelector(now.look)?.classList.add('look');
}
$('hint').onclick = e => {
  const b = e.target.closest('[data-hint]'),
    t = now;
  if (!b) return;
  hide();
  if (b.dataset.hint === 'show') t.show();
};
// Any tap or key means that you know what you are doing.
const awake = e => !e.target.closest?.('#hint') && hide();
for (const kind of ['pointerdown', 'keydown', 'wheel']) addEventListener(kind, awake, { passive: true });
