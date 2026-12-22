// Small pieces of the windows: text helpers, chips, rows and the choices for your look.
import { money as usd } from '../sim.js';
import { g } from './state.js';

export const SHIRTS = [0xe8492f, 0x13807b, 0xffc83d, 0x3b62c4, 0x8a4fbf, 0x2a2f3a],
  SKINS = [0x5c3a24, 0x8a5a34, 0xb97f50, 0xdba877, 0xf3cfab],
  HAIRS = [0x1d1512, 0x4a2c1a, 0xa8642a, 0xe0b95a, 0x9a9a9a];
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const num = n => Math.floor(n).toLocaleString('en');
export const hex = c => '#' + c.toString(16).padStart(6, '0');
export const ROLE = {
  builder: ['Builder', 'builds the product'],
  tester: ['Tester', 'removes bugs'],
  promoter: ['Promoter', 'adds hype'],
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
export const fxChips = f =>
  Object.entries(f)
    .filter(([k]) => (k !== 'users' && k !== 'points') || g.sim.s.idea)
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
          hype: 'Hype',
          bugs: 'Bugs',
          energy: 'Energy',
          food: 'Food',
          fun: 'Fun',
          company: 'Company',
        };
      return `<b class="${up ? 'yes' : 'nope'}">${n > 0 ? '+' : ''}${n.toLocaleString('en')} ${L[k]}</b>`;
    })
    .join('');
export const row = (title, sub, act, label, why, cls = 'go') =>
  `<div class="item"><div><b>${title}</b><small>${sub}</small></div><button class="${cls}" data-do="${act}" ${why ? 'disabled' : ''}>${why || label}</button></div>`;
export const SHOP_TEXT = {
  goodBed: 'You rest faster',
  goodDesk: 'You work 15% faster',
  coffeeMachine: 'Coffee is free and stronger',
  bigArcade: 'Playing gives more Fun',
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
