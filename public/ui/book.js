// The list of your money: all that came in and went out, and why. The words are in money-book.js.
import { money, WEEK } from '../sim.js';
import { BOOK } from '../money-book.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';
import { priceLink } from './price.js';

const NAMES = 3; // how many names a line shows
const nameOf = l => BOOK[l.id][0],
  signed = n => (n > 0 ? '+' : '') + money(n);
// What it was: the names, then the reason.
function why(l, day) {
  const more = l.names.length - NAMES,
    names = l.names.slice(0, NAMES).join(', ') + (more > 0 ? ` and ${more} more` : '');
  // The team is paid at midnight, so on a free day you still see the pay of the day before.
  const worked = l.id === 'team' && day && `For their work on ${WEEK[(day - 1) % 7]}. A free day costs nothing`;
  return [names && names[0].toUpperCase() + names.slice(1), worked || BOOK[l.id][1]].filter(Boolean).join('. ');
}
const part = (title, lines, day) =>
  lines.length
    ? `<h3>${title}<b>${signed(lines.reduce((a, l) => a + l.n, 0))}</b></h3>${lines
        .sort((a, b) => Math.abs(b.n) - Math.abs(a.n))
        .map(
          l =>
            `<div class="line"><span>${esc(nameOf(l))}<small>${esc(why(l, day))}</small>${l.id === 'users' ? priceLink() : ''}</span><b class="${l.n < 0 ? 'neg' : 'yes'}">${signed(l.n)}</b></div>`,
        )
        .join('')}`
    : '';
export const bookLines = ({ lines, day }) =>
  `<div class="book">${part(
    'Money out',
    lines.filter(l => l.n < 0),
    day,
  )}${part(
    'Money in',
    lines.filter(l => l.n > 0),
  )}</div>`;

// One sentence that says it all.
function inShort({ from, to, lines }) {
  const d = Math.round(to - from),
    [most] = lines.filter(l => l.n > 0 === d > 0).sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
  if (!d || !most) return 'You have the same as yesterday morning.';
  return `You have ${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than yesterday morning. ${lines.length > 1 ? 'Most of it' : 'That is'}: ${nameOf(most).toLowerCase()}${most.names.length === 1 ? ` (${esc(most.names[0])})` : ''}.`;
}
// What you see every morning.
export function morningWindow(team) {
  const { sim } = g,
    { debt, report: r } = sim.s,
    left = balance.end.bustAfterDaysInDebt - debt;
  return `<h2>${WEEK[sim.weekday]}, day ${sim.day}</h2>${debt ? `<p>You owe money. ${left} more midnight${left > 1 ? 's' : ''} like this and it is over. Work at the chantier or freelance to get back above zero.</p>` : ''}
    <p>${inShort(r.book)}</p>
    <div class="big"><div><small>Yesterday morning</small><b>${num(r.book.from)}</b></div><div><small>Now, FCFA</small><b class="${r.book.to < 0 ? 'neg' : ''}">${num(r.book.to)}</b></div><div><small>Users</small><b>${num(r.users)}</b><small>${r.gained >= 0 ? '+' : ''}${num(r.gained)}</small></div></div>
    ${bookLines(r.book)}${team}<div class="foot"><button class="go" data-do="close">Start the day</button></div>`;
}
