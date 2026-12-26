// The price of your product: raise or lower it, see what that will do before you decide, and what would bring you more. The rules are in rules/price.js.
import { money } from '../sim.js';
import { put } from '../rules/common.js';
import { g } from './state.js';
import { esc, num } from './parts.js';

const NUDGE = 100; // what one tap on - or + does
const VERDICT = {
  free: [
    ['Free', 'Many people come, and nobody pays you.'],
    ['A gift', 'Everybody likes gifts. Your rent does not.'],
    ['Free', '{users} people use it, and all of them pay nothing.'],
    ['No price', 'Good to be known fast. Bad to be paid at all.'],
  ],
  low: [
    ['You undersell yourself', 'People would pay more for this.'],
    ['Too kind', 'They pay it without thinking. That is a sign.'],
    ['Room to go up', 'You leave money on the table every day.'],
    ['Cheap', 'Some even ask what is wrong with it.'],
    ['Below its worth', 'At level {level}, people expect to pay more.'],
  ],
  fine: [
    ['A good price', 'Enough people pay, and your users keep growing.'],
    ['This works', 'They grumble a little, and they pay. Perfect.'],
    ['Fair for both', 'You earn, and they stay.'],
    ['Right on it', 'More would send people away, less would cost you money.'],
    ['Well chosen', '{paying} pay you now, and the price is not what stops the others.'],
  ],
  high: [
    ['On the high side', 'Fewer people pay, fewer come and more leave.'],
    ['Brave', 'Those who pay bring a lot. But the others go.'],
    ['Many will hesitate', 'They look at the price first, and at the app second.'],
    ['A lot for level {level}', 'Make it better first, then this price will feel normal.'],
    ['Expensive', 'Some tell their friends about the price, not about the app.'],
  ],
};
// It stays the same for a day, so that it does not jump while you move the price.
const verdictOf = (sim, id) =>
  VERDICT[id][(sim.day + sim.s.sid) % VERDICT[id].length].map(t =>
    put(t, { users: num(sim.s.users), paying: num(sim.paying), level: sim.s.level }),
  );
// How to earn more: [what to do, where the button goes].
const WAYS = {
  code: ['Write a program that asks people for your money', 'laptop:python'],
  bugs: ['Fix all the bugs', 'act:fix'],
  feature: ['Add a feature that helps people pay', 'dash:product'],
  level: ['Reach the next level, then ask for more', 'act:build'],
  users: ['Bring 100 more users', 'app:ads'],
};
const in100 = n => Math.round(n * 100);
const a_month = n => (n ? `${money(n)} a month` : 'Free');

// The price you are looking at, before you say yes.
let draft = null;
export const forgetDraft = () => (draft = null);
const looking = sim => (draft?.sid === sim.s.sid ? draft.n : sim.price);

/* ---- the page in My startup ---- */
function compare(sim) {
  const n = looking(sim),
    same = n === sim.price,
    advised = sim.advisedPrice,
    [title, text] = verdictOf(sim, sim.priceVerdict(n, advised)),
    now = sim.priceForecast(sim.price),
    then = sim.priceForecast(n),
    row = (label, k, show) =>
      `<tr><th scope="row">${label}</th><td>${show(now[k])}</td>${same ? '' : `<td class="${then[k] > now[k] ? 'more' : then[k] < now[k] ? 'less' : ''}">${show(then[k])}</td>`}</tr>`,
    { days } = sim.b.price;
  return `<p class="price-now"><b>${a_month(n)}</b></p>
    <p class="price-says"><b>${title}.</b> ${text}</p>
    <table class="price-table"><thead><tr><td></td><th scope="col">Now</th>${same ? '' : '<th scope="col">New price</th>'}</tr></thead><tbody>
      ${row('People who pay', 'paying', num)}${row('FCFA a day', 'daily', num)}${row(`Users in ${days} days`, 'users', num)}${row(`FCFA in ${days} days`, 'earned', num)}
    </tbody></table>
    <small>If nothing else changes. Bills of customers with a name come on top.</small>
    <div class="foot">${same ? '' : `<button class="go" data-do="priceset">Ask ${a_month(n)}</button>`}${n === advised ? '' : `<button class="quiet" data-do="pricetry:${advised}">My advice: ${money(advised)}</button>`}</div>`;
}
function howToEarn(sim) {
  const list = sim.s.users >= 1 ? sim.waysToEarn.slice(0, 3) : [];
  return list.length
    ? `<h3>How to earn more</h3>${list.map(([id, n]) => `<button class="tip" data-do="${WAYS[id][1]}">${WAYS[id][0]}<small>About ${money(n)} more a day</small></button>`).join('')}`
    : '';
}
export function pricePage(sim) {
  const n = looking(sim),
    { step } = sim.b.price;
  return `<h3>What people pay for ${esc(sim.s.name)}</h3>
    <div class="price-set"><button data-do="pricestep:-1" aria-label="Lower the price">−</button><input id="price-slide" type="range" min="0" max="${sim.highestPrice}" step="${step}" value="${n}" aria-label="Price a month in FCFA"><button data-do="pricestep:1" aria-label="Raise the price">+</button></div>
    <div id="price-view">${compare(sim)}</div>
    ${howToEarn(sim)}`;
}

/* ---- other places ---- */
// On the first page of My startup, when the price is far from the advice.
export function priceTip(sim) {
  if (sim.s.users < 1) return '';
  const verdict = sim.priceVerdict(sim.price);
  return verdict === 'fine'
    ? ''
    : `<button class="tip" data-do="dash:price">Your price: ${a_month(sim.price)}. ${verdictOf(sim, verdict)[0]}. See what I advise.</button>`;
}
// On the main screen, one tap from the price.
export const priceRow = sim =>
  sim.launched && sim.app
    ? `<button><b>Price: ${sim.price ? num(sim.price) : 'free'}</b><small>${num(sim.paying)} of ${num(sim.s.users)} pay. Change it</small></button>`
    : '';
// Under the money that your users brought, in the list of every morning and in the Money app.
export const priceLink = () => '<button class="quiet" data-do="dash:price">Change your price</button>';
// Above the ideas, before you have a product.
export function howItEarns(sim) {
  const { price, share, daily } = sim.firstMoney(100);
  return `<p class="earns"><b>How you earn:</b> people pay you every month. For a first version, about ${in100(share)} in 100 users pay ${money(price)} a month. So 100 users bring about ${money(daily)} a day. You choose the price yourself.</p>`;
}

/* ---- the buttons ---- */
// Only what depends on the price is drawn again, so that the slider stays in your hand.
function look(n) {
  const { sim } = g;
  draft = { sid: sim.s.sid, n: sim.roundPrice(n) };
  const view = document.getElementById('price-view');
  if (!view) return;
  view.innerHTML = compare(sim);
  document.getElementById('price-slide').value = draft.n;
}
document.addEventListener('input', e => {
  if (e.target.id === 'price-slide') look(e.target.value);
});
export const priceClicks = {
  pricestep: way => look(looking(g.sim) + way * NUDGE),
  pricetry: n => look(n),
  priceset() {
    const { sim } = g;
    sim.setPrice(looking(sim));
    forgetDraft();
    g.toast(`${sim.s.name}: ${a_month(sim.price)} from now on`);
    g.samePlace('dash');
    g.save();
  },
};
