// Small pieces of the windows: text helpers, chips, rows and the choices for your look.
import { money as usd, WEEK } from '../sim.js';
import { g, balance } from './state.js';

export const SHIRTS = [0xe8492f, 0x13807b, 0xffc83d, 0x3b62c4, 0x8a4fbf, 0x2a2f3a],
  SKINS = [0x5c3a24, 0x8a5a34, 0xb97f50, 0xdba877, 0xf3cfab],
  HAIRS = [0x1d1512, 0x4a2c1a, 0xa8642a, 0xe0b95a, 0x9a9a9a];
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const num = n => Math.floor(n).toLocaleString('en');
export const hex = c => '#' + c.toString(16).padStart(6, '0');
export const ROLE = {
  builder: ['Builder', 'builds the product'],
  tester: ['Tester', 'removes bugs'],
  promoter: ['Promoter', 'brings people and hype'],
  social: ['Social media manager', 'runs your Social and your messages'],
  finance: ['Finance manager', 'watches your money'],
  secretary: ['Secretary', 'looks after you and the team'],
};
// What the next level of your product brings, or the level that you have now, compared with the one before.
export const gainOf = (sim, now = false) => {
  const { levels } = sim.b.product,
    i = sim.s.level - (now ? 1 : 0),
    x = levels[i],
    was = levels[i - 1];
  if (!x) return '';
  if (!was) return `At ${x.pointsToReach} your app is ready for its first customers.`;
  const more = Math.round((x.incomePerUserPerDay / was.incomePerUserPerDay - 1) * 100);
  return `${now ? 'Each' : `Next level, ${x.name}: each`} user brings ${more}% more money${sim.s.spread ? `, and more strangers find you: ${x.baseNewUsers} a day, not ${was.baseNewUsers}` : ''}.`;
};
export const effectText = f => {
  const L = {
    cash: 'cash',
    bugs: 'bugs',
    hype: 'hype',
    buildPoints: 'build points',
    usersPercent: '% users',
    energy: 'Energy',
    food: 'Food',
    fun: 'Fun',
    company: 'Company',
  };
  return (
    Object.entries(f)
      .map(([k, v]) =>
        k === 'cash'
          ? (v > 0 ? '+' : '') + usd(v)
          : k === 'usersPercent'
            ? `${v}% users`
            : `${v > 0 ? '+' : ''}${v} ${L[k]}`,
      )
      .join(', ') || 'Nothing changes'
  );
};
// all: also show what needs an idea first.
export const fxChips = (f, all = false) =>
  Object.entries(f || {})
    .filter(([k]) => !['users', 'people', 'points'].includes(k) || all || g.sim.s.idea)
    .map(([k, v]) => {
      const n = k === 'users' ? v[1] : v,
        up = k === 'bugs' ? n < 0 : n > 0,
        L = {
          cash: 'FCFA',
          trust: "Dad's trust",
          grade: 'Grade',
          points: 'Building points',
          own: '% of the company',
          users: 'People',
          people: 'People',
          hype: 'Hype',
          bugs: 'Bugs',
          energy: 'Energy',
          food: 'Food',
          fun: 'Fun',
          company: 'Company',
          fans: 'Followers',
          school: 'School points',
          friends: 'Friendship',
        };
      return `<b class="${up ? 'yes' : 'nope'}">${n > 0 ? '+' : ''}${n.toLocaleString('en')} ${L[k]}</b>`;
    })
    .join('');
export const row = (title, sub, act, label, why, cls = 'go') =>
  `<div class="item"><div><b>${title}</b><small>${sub}</small></div><button class="${cls}" data-do="${act}" ${why ? 'disabled' : ''}>${why || label}</button></div>`;
// The three ways to hire somebody, or to keep them. act is the button's name; the contract is added to it.
export const contracts = (c, act) =>
  `<div class="prices three">${Object.entries(balance.staff.contracts)
    .map(([id, C]) => {
      const poor = g.sim.s.cash < C.fee;
      return `<button data-do="${act},${id}" ${poor ? 'disabled' : ''}><b>${C.name}</b><small>${usd(g.sim.payFor(c, id))} a day</small><small>${poor ? 'You need ' + usd(C.fee) : C.fee ? usd(C.fee) + ' to sign' : 'Nothing to sign'}</small></button>`;
    })
    .join('')}</div>`;
export const SHOP_TEXT = {
  goodBed: 'You rest faster',
  goodDesk: 'You work 15% faster',
  coffeeMachine: 'Coffee is free and stronger',
  bigArcade: 'Playing gives more Fun',
  sofa: 'You stay in a good mood for longer',
  art: 'Your home feels less lonely',
  bike: 'You move twice as fast in town, and okada rides pay more',
};
export const swatches = (k, list) =>
  `<div class="sw" role="group">${list.map(c => `<button type="button" data-look="${k}:${c}" style="background:${hex(c)}" aria-label="${k} colour" aria-pressed="${g.sim.s.look[k] === c}"></button>`).join('')}</div>`;
export const ago = t => {
  const m = Math.floor((Date.now() - t) / 60000),
    say = (n, w) => `${n} ${w}${n > 1 ? 's' : ''} ago`;
  return !t
    ? 'earlier'
    : m < 1
      ? 'just now'
      : m < 60
        ? say(m, 'minute')
        : m < 1440
          ? say(Math.floor(m / 60), 'hour')
          : say(Math.floor(m / 1440), 'day');
};
export const HAIRSTYLES = ['short', 'afro', 'locs', 'bun', 'bob', 'fade', 'hijab', 'none'];
export const pickBy = (a, n) => a[n % a.length];

const two = n => String(Math.floor(n)).padStart(2, '0');
export const clock = m => `${two(m / 60)}:${two(m % 60)}`;
export const svg = d =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const FACES = ['#e8492f', '#13807b', '#3b62c4', '#8a4fbf', '#e89a12', '#1f9d55', '#d6336c'];
export const face = name =>
  `<span class="face" style="background:${FACES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 7]}">${esc(name.replace(/^(Ma|Mr|Madame|Tantine|Chef) /, '')[0])}</span>`;
// When something happened in the game: an hour, Yesterday or a weekday.
export const when = (sim, t) => {
  const d = sim.day - 1 - Math.floor(t / 1440);
  return d < 1 ? clock(t % 1440) : d === 1 ? 'Yesterday' : WEEK[Math.floor(t / 1440) % 7];
};
export const line = (l, v, bad) => `<div class="line"><span>${l}</span><b class="${bad ? 'neg' : ''}">${v}</b></div>`;
// A window is drawn again after a click, so this gives the keyboard its place back.
export const focusOn = what => document.querySelector(`#modal ${what}`)?.focus({ preventScroll: true });
