// The Revenue app: what your startup earned and spent in a month, a quarter or a year, and what investors see in it.
// The rules are in rules/reports.js, the words in reports.js.
import { money } from '../sim.js';
import { REVENUE, SPENT, CHECKS, MARKS } from '../reports.js';
import { BOOK } from '../money-book.js';
import { g, balance } from './state.js';
import { esc, num, line, fxChips } from './parts.js';
import { priceLink } from './price.js';

const TABS = { month: 'Months', quarter: 'Quarters', year: 'Years' },
  BARS = 6; // so many periods next to each other
const percent = n => `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString('en')}%`;
// Short enough to stand above a bar.
const short = n =>
  n >= 1e9
    ? `${+(n / 1e9).toFixed(1)}B`
    : n >= 1e6
      ? `${+(n / 1e6).toFixed(1)}M`
      : n >= 1e3
        ? `${Math.round(n / 1e3)}k`
        : `${Math.round(n)}`;

function bars(list, now) {
  const some = list.slice(-BARS),
    top = Math.max(1, ...some.map(p => p.revenue));
  if (some.length < 2) return '';
  return `<div class="periods">${some
    .map(
      p =>
        `<button data-do="reports:${p.kind},${p.i}" aria-pressed="${p === now}" aria-label="${p.name}: ${money(p.revenue)}"><small>${short(p.revenue)}</small><i style="height:${Math.max(3, (p.revenue / top) * 80)}px"></i><small>${p.name.replace(/^(.)\D*/, '$1')}</small></button>`,
    )
    .join('')}</div>`;
}
// A line with a bar: how big a part of all it is.
const part = (name, note, n, all) =>
  `<div class="part"><span><b>${esc(name)}</b><b>${money(n)}</b></span>${note ? `<small>${esc(note)}</small>` : ''}<div class="bar"><i style="width:${all ? (n / all) * 100 : 0}%"></i></div></div>`;
function revenueParts(sim, p) {
  if (!p.revenue) return '<p class="none">No customer has paid you in this time.</p>';
  const products = Object.keys(p.sold).filter(id => p.sold[id] > 0),
    kinds = REVENUE.filter(id => p.in[id]);
  return `${
    products.length > 1
      ? products
          .sort((a, b) => p.sold[b] - p.sold[a])
          .map(id => part(sim.isProduct(id) ? sim.productName(id) : 'A closed product', '', p.sold[id], p.revenue))
          .join('')
      : ''
  }${kinds.map(id => (products.length > 1 ? line(BOOK[id][0], money(p.in[id])) : part(...BOOK[id], p.in[id], p.revenue))).join('')}`;
}
function spentParts(p) {
  const list = Object.keys(p.spent).sort((a, b) => p.spent[b] - p.spent[a]),
    all = p.costs + (p.spent.you || 0);
  return list.length
    ? list.map(id => part(SPENT[id][0], SPENT[id][1], p.spent[id], all)).join('')
    : '<p class="none">Nothing yet.</p>';
}
const checks = (sim, p) =>
  Object.entries(sim.checksOf(p))
    .map(([id, mark]) => {
      const [name, says] = CHECKS[id];
      return `<div class="lead"><span class="chip ${['nope', '', 'yes'][mark] ?? ''}">${mark === null ? 'Too early' : MARKS[mark]}</span><span><b>${name}</b><small>${
        mark === null
          ? id === 'grows'
            ? `Needs two of them, with at least ${balance.reports.fewDays} days each.`
            : `After ${balance.reports.fewDays} days.`
          : says[mark].replace('{kind}', p.kind)
      }</small></span></div>`;
    })
    .join('');

export function reportsPage(sim, which) {
  const [kind, i] = (which || 'month').split(','),
    list = sim.periods(TABS[kind] ? kind : 'month'),
    p = list.find(x => x.i === +i && i) || list.at(-1),
    grew = sim.growthOf(p),
    { from } = sim.s.reports;
  return {
    title: 'Revenue',
    body: `<nav class="tabs">${Object.entries(TABS)
      .map(
        ([id, t]) =>
          `<button data-do="reports:${id}" class="${id === p.kind ? 'on' : ''}" aria-pressed="${id === p.kind}">${t}</button>`,
      )
      .join('')}</nav>
      <div class="balance"><small>${p.name}${p.now ? `, so far. It ends after day ${p.last}` : ''}</small><b>${num(p.revenue)}</b><small>FCFA of revenue${grew === null ? '' : `. ${percent(grew)} a day on the ${p.kind} before`}</small></div>
      ${bars(list, p)}
      ${p.now && sim.allIncome ? `<p class="outcome">If every day is like today, ${p.name.toLowerCase()} ends with about ${money(sim.paceOf(p))}.</p>` : ''}
      ${line('The company spent', money(p.costs))}${line(p.left < 0 ? 'Spent more than earned' : 'Left over', money(p.left), p.left < 0)}${line(p.now ? 'Users now' : 'Users at the end', num(p.users))}
      ${from > p.last - p.length + 1 && p.i === list[0].i ? `<p class="none">Counted since day ${from}.</p>` : ''}
      <h3>Where the revenue came from</h3>${revenueParts(sim, p)}${p.now ? priceLink() : ''}
      <h3>Where the money went</h3>${spentParts(p)}
      ${p.others ? `<h3>Other money that came in</h3>${p.in.investor ? line('Investors', money(p.in.investor)) : ''}${p.others - (p.in.investor || 0) >= 1 ? line('Your jobs, your family and the rest', money(p.others - (p.in.investor || 0))) : ''}<p class="none">This is not revenue, because no customer paid it.</p>` : ''}
      <h3>What investors see here</h3>${p.said ? `<p class="says">${esc(p.said.text)}</p><p class="none">${esc(p.said.who)}</p><p class="notes">${fxChips(p.said.fx)}</p>` : ''}${checks(sim, p)}
      <p class="none">Investors read your last month before they give you money. A good one makes a yes more likely.</p>`,
  };
}

/* ---- other places ---- */
// On the main screen, under the price.
export const revenueRow = sim => {
  if (!sim.launched || !sim.app) return '';
  const p = sim.periods('month').at(-1);
  return `<button data-reports><b>Revenue: ${short(p.revenue)}</b><small>${p.name}, so far. See it</small></button>`;
};
export const reportsClicks = {
  reports(which = '') {
    g.ui = { app: 'reports', person: which };
    g.open('phone');
  },
};
