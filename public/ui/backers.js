// Your investors on the screen: who owns the company and what you promised (in the Funding app), and the meeting once a week.
// The rules are in rules/backers.js, the words in backers.js.
import { money } from '../sim.js';
import { POWER, PROMISES, SIZES } from '../backers.js';
import { FINANCE } from '../finance.js';
import { g } from './state.js';
import { esc, face, line } from './parts.js';

const feels = t => (t >= 65 ? ['yes', 'Trusts you'] : t >= 35 ? ['', 'Watches you'] : ['nope', 'Worried']);
const sign = n => `${n > 0 ? '+' : ''}${n}`;

// A bar with everybody's part.
function parts(sim) {
  const { s } = sim,
    other = Math.max(0, 100 - s.own - sim.outside),
    one = (kind, n) =>
      n > 0 ? `<i class="${kind}" style="flex-grow:${n}">${n >= 8 ? `${Math.round(n)}%` : ''}</i>` : '';
  return `<div class="owners" role="img" aria-label="You own ${s.own}%, investors ${sim.outside}%">${one('you', s.own)}${s.backers.map(b => one('they', b.own)).join('')}${one('rest', other)}</div>
    <p class="none">You ${Math.round(s.own)}%, your investors ${sim.outside}%${other >= 1 ? `, friends and others ${Math.round(other)}%` : ''}.</p>`;
}
export function promiseCard(sim) {
  const p = sim.s.promise;
  return p
    ? `<div class="promise"><small>You promised, for ${sim.dayName(sim.reviewDay).replace(/^To/, 'to')}</small><b>${esc(sim.promiseText())}</b><div class="bar"><i style="width:${sim.promisePart * 100}%"></i></div><small>Now: ${sim.show(p.kind, sim.promiseNow(p.kind))}${sim.promiseKept ? '. Kept, if it stays like this' : ''}</small></div>`
    : '';
}
export function ownersPart(sim) {
  const { s } = sim;
  if (!s.backers.length) return '';
  const [title, says] = POWER[sim.control];
  return `<h3>Who owns ${esc(s.name)}</h3>${parts(sim)}${promiseCard(sim)}
    <p class="outcome ${sim.control === 'held' ? 'nope' : ''}"><b>${title}.</b> ${says}</p>
    ${[...s.backers]
      .sort((a, b) => b.own - a.own)
      .map(b => {
        const [tone, word] = feels(b.trust),
          why = sim.whyBuyBack(b);
        return `<div class="lead">${face(b.who)}<span><b>${esc(b.who)}</b><small>${b.who === b.name ? '' : `${esc(b.name)}. `}${b.own}% for ${money(b.paid)}</small></span><span class="chip ${tone}">${word}</span></div>
          <button class="choice" data-do="buyback:${esc(b.name)}" ${why ? 'disabled' : ''}>Buy back their ${b.own}%<small>${esc(why || `${money(sim.buyBackPrice(b))}, and it is yours again`)}</small></button>`;
      })
      .join(
        '',
      )}<h3>More money</h3>${sim.whyNewMoney() ? `<p class="none">${sim.whyNewMoney()}. Investors talk to each other.</p>` : ''}`;
}
// On the main screen, with the price and the revenue.
export const promiseRow = sim => {
  const p = sim.s.promise;
  if (!p) return '';
  return `<button data-promise class="${sim.promiseKept ? 'kept' : ''}"><b>Promise: ${sim.show(p.kind, sim.promiseNow(p.kind))} of ${sim.show(p.kind, p.want)}</b><small>${PROMISES[p.kind][2]}, by ${sim.dayName(sim.reviewDay).replace(/^To/, 'to')}</small></button>`;
};

/* ---- the meeting ---- */
const STEPS = {
  ask: r => `<p class="outcome ${r.kept ? 'yes' : 'nope'}">You promised: ${esc(r.promised)}. It is ${esc(r.now)}. <b>${r.kept ? 'Kept' : 'Not kept'}</b></p>
    <p class="spoken">${esc(r.hello)}</p>
    ${line(r.profit < 0 ? 'The company lost, this week' : 'The company earned, this week', money(r.profit), r.profit < 0)}${r.share ? line('Their part of it', money(-r.share), true) : ''}
    ${r.help ? `<p class="notes">${FINANCE.name} puts the papers on the table. <b class="yes">+${r.help} trust</b></p>` : ''}<p class="spoken">${esc(r.ask)}</p>${r.answers.map((a, i) => `<button class="choice" data-do="reviewsay:${i}">${esc(a.say)}</button>`).join('')}`,
  promise:
    r => `<p class="mine">You: ${esc(r.heard.said)}</p><p class="outcome ${r.heard.trust > 0 ? 'yes' : 'nope'}">${esc(r.heard.back)}</p><p class="notes"><b class="${r.heard.trust > 0 ? 'yes' : 'nope'}">${sign(r.heard.trust)} trust</b></p>
    <h3>What do you promise for next Thursday?</h3>${r.offers
      .map(
        (p, i) =>
          `<button class="choice" data-do="reviewpromise:${i}">“${esc(g.sim.promiseText(p))}”<small>${SIZES[p.size].join('. ')}. Now: ${g.sim.show(p.kind, g.sim.promiseNow(p.kind))}</small></button>`,
      )
      .join('')}`,
  end: r => `<p class="spoken">${esc(r.bye)}</p>
    ${line('Trust after this meeting', `${r.mood} of 100 (${sign(r.change)})`, r.change < 0)}${line('Next Thursday', esc(r.next))}
    ${r.held ? `<p class="outcome nope"><b>${POWER.held[0]}.</b> ${POWER.held[1]}</p>` : r.kept ? '<p class="outcome yes">You kept your word, so other investors will talk to you too.</p>' : ''}
    <div class="foot"><button class="go" data-do="reviewbye">Walk them to the door</button></div>`,
};
export const reviewWindows = {
  review: () => {
    const r = g.sim.s.review,
      { backers } = g.sim.s;
    return `<div class="who"><h2>${esc(r.who)}</h2><small>${backers.length > 1 ? `Speaks for ${backers.length} investors. ` : ''}They own ${g.sim.outside}%, you own ${Math.round(g.sim.s.own)}%</small></div>${STEPS[r.step](r)}`;
  },
};
const again = () => {
  g.open('review');
  g.save();
};
export const backersClicks = {
  reviewsay(i) {
    g.sim.answerReview(+i);
    g.beep(...(g.sim.s.review.heard.trust > 0 ? [523, 659, 784] : [294, 220]));
    again();
  },
  reviewpromise(i) {
    g.sim.makePromise(+i);
    g.beep(523, 659);
    again();
  },
  reviewbye() {
    const { kept } = g.sim.s.review;
    g.visitorLeaves();
    g.close();
    g.sim.endReview();
    if (kept) g.cheer();
    g.save();
  },
  buyback(name) {
    if (!g.sim.buyBack(name)) return;
    g.cheer();
    g.samePlace('phone');
    g.save();
  },
};
export const dealMeans = own => `<p class="means">${esc(g.sim.dealMeans(own))}</p>`;
