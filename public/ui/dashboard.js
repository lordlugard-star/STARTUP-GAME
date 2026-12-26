// Your startup's dashboard: what people do in your product, who pays, their messages, the price and the features.
import { money } from '../sim.js';
import { CIRCLES, FIRST_NAMES } from '../story.js';
import { g, balance } from './state.js';
import { esc, num, face, fxChips, gainOf } from './parts.js';
import { productBar, productSettings } from './products.js';

const TABS = { today: 'Today', people: 'Customers', inbox: 'Inbox', product: 'Product', big: 'Projects' };
const HELP = {
  pay: 'More people pay',
  keep: 'Fewer people leave',
  grow: 'More people come',
  bills: 'Bills are paid on time',
};
// How to ask for your money: [name in the rules, button, note].
const CHASE = [
  ['remind', 'Remind kindly', 'A short message'],
  ['call', 'Call them', 'Stronger, but may annoy'],
  ['wait', 'Give them time', 'They may pay everything later'],
  ['cut', 'Stop their access', 'You lose them, others take note'],
];
let tab = 'today',
  picked = 0; // the customer whose buttons are open

const stat = (label, value, bad) => `<div><small>${label}</small><b class="${bad ? 'neg' : ''}">${value}</b></div>`;

const PAGES = {
  today(sim) {
    const s = sim.s,
      A = sim.app,
      days = s.history.slice(-Math.min(14, Math.max(1, sim.day - s.since))).map(h => h[1]),
      top = Math.max(1, ...days),
      [label, each] = A.now,
      names = s.accounts.length ? s.accounts.map(a => a.name) : FIRST_NAMES,
      from = sim.cameFrom(),
      hour = Math.floor(s.t / 60); // the list changes every hour
    return `<div class="stats">${stat(A.people, num(s.users))}${stat('They pay', num(sim.paying))}${stat('Income a day', money(sim.dailyIncome))}${stat('Owed to you', money(sim.owed), sim.owed)}</div>
      ${s.toShip ? `<button class="tip" data-do="dash:product">You can add a new feature. Choose one.</button>` : ''}${sim.openAsks.length ? `<button class="tip" data-do="dash:inbox">${sim.openAsks.length === 1 ? 'A customer is' : sim.openAsks.length + ' customers are'} waiting for your answer.</button>` : ''}
      ${!s.project && startable(sim) ? `<button class="tip" data-do="dash:big">Your computer is strong enough for something big: ${esc(startable(sim).name)}.</button>` : ''}
      ${days.length > 1 ? `<h3>${A.people}, last ${days.length} days</h3><div class="hist" role="img" aria-label="From ${num(days[0])} to ${num(days.at(-1))}">${days.map(v => `<i style="height:${Math.max(3, (v / top) * 100)}%"></i>`).join('')}</div>` : ''}
      ${
        from.length
          ? `<h3>Where new people came from, last 7 days</h3><p>${from
              .slice(0, 3)
              .map(([name, n]) => `${esc(name)}: <b>${num(n)}</b>`)
              .join('<br />')}</p><button class="quiet" data-do="app:traffic">See all of it</button>`
          : ''
      }
      <h3>Right now</h3><p>${label}: <b>${num(Math.round(s.users * each))}</b></p>
      ${
        s.users >= 1
          ? A.does
              .slice(0, 4)
              .map(
                (_, i) =>
                  `<div class="live"><i></i>${esc(names[(hour * 3 + i * 5) % names.length])} ${esc(A.does[(hour + i) % A.does.length])}</div>`,
              )
              .join('')
          : '<p class="none">Nobody yet. Go out and make your first sale.</p>'
      }`;
  },
  people(sim) {
    const s = sim.s,
      list = [...s.accounts].sort((a, b) => b.owes - a.owes || a.since - b.since);
    if (!list.length)
      return '<p class="none">Your first customers appear here when you sell to them or a friend brings them.</p>';
    const wait = list.filter(a => a.owes).length;
    return `<p class="none">${!sim.weeklyFee ? 'Your product is free, so nobody gets a bill.' : `Each of them pays ${money(sim.weeklyFee)} a week. ${wait ? `${wait} did not pay. Tap a name.` : 'Everybody has paid.'}`}</p>
      ${list.map(a => customer(sim, a)).join('')}<p class="none">Everybody else pays a little every day through the app.</p>`;
  },
  inbox(sim) {
    const list = [...sim.s.inbox].reverse();
    if (!list.length) return '<p class="none">No messages from customers today.</p>';
    return list
      .map(m => {
        const ask = sim.app.asks[m.n],
          done = m.answer !== undefined && ask.choices[m.answer];
        return `<article class="ask">${face(m.who)}<div><b>${esc(m.who)}</b><p>${esc(ask.text)}</p>${
          done
            ? `<p class="mine">You: ${esc(done.label)}</p><p class="outcome">${esc(done.text)}</p><p class="notes">${fxChips(done.fx)}</p>`
            : ask.choices
                .map((c, i) => {
                  const poor = c.need && sim.s.cash < c.need;
                  return `<button class="choice" data-do="reply:${m.k},${i}" ${poor ? 'disabled' : ''}>${esc(c.label)}${c.hint ? `<small>${esc(poor ? 'You need ' + money(c.need) : c.hint)}</small>` : ''}</button>`;
                })
                .join('')
        }</div></article>`;
      })
      .join('');
  },
  product(sim) {
    const s = sim.s,
      next = sim.nextLevel;
    return `<h3>Level ${s.level}: ${sim.levelInfo.name}</h3><p>${next ? `${num(next.pointsToReach - s.points)} more building points to level ${next.level}. ${gainOf(sim)} Each level lets you add one feature.` : 'You reached the top level.'}</p>
      <h3>Price</h3><div class="prices">${Object.entries(balance.customers.prices)
        .map(([id, p]) => {
          const why = sim.whyPrice(id);
          return `<button data-do="price:${id}" class="${s.price === id ? 'on' : ''}" ${why ? 'disabled' : ''}><b>${p.name}</b><small>${id === 'free' ? 'Nobody pays, many come' : `About ${Math.round(p.share * 100)} in 100 pay`}</small><small>${p.grow > 1 ? 'Grows faster' : p.grow < 1 ? 'Grows slower' : 'Grows normally'}</small></button>`;
        })
        .join('')}</div>${s.daily.price ? '<p>You changed the price today. You can change it again tomorrow.</p>' : ''}
      <h3>Features</h3>${s.toShip ? `<p>You can add ${s.toShip} now.</p>` : ''}${sim.app.features
        .map(f => {
          const has = s.shipped.includes(f.id);
          return `<div class="item"><div><b>${esc(f.name)}</b><small>${esc(f.what)}. ${HELP[f.help]}.</small></div>${has ? '<span class="chip yes">Added</span>' : `<button class="go" data-do="ship:${f.id}" ${s.toShip ? '' : 'disabled'}>${s.toShip ? 'Add' : 'Next level'}</button>`}</div>`;
        })
        .join('')}${productSettings(sim)}`;
  },
  big(sim) {
    return `<p>Big projects need a good computer. While you work on one, your normal building waits.</p>${sim.bigProjects.map(p => big(sim, p)).join('')}<div class="foot"><button class="quiet" data-do="app:shop">See computers in the Shop</button></div>`;
  },
};
const startable = sim => sim.bigProjects.find(p => !sim.whyProject(p.id));
function big(sim, p) {
  const s = sim.s,
    B = balance.projects[p.power],
    ready = s.projects.includes(p.id),
    now = s.project?.id === p.id,
    why = sim.whyProject(p.id),
    needs = [sim.computerFor(p.power), p.screen && 'a better screen', `product level ${B.level}`]
      .filter(Boolean)
      .join(', ');
  return `<section class="bigwork${ready ? ' ready' : ''}"><div><b>${esc(p.name)}</b><small>${esc(p.what)}. ${HELP[p.help]}.</small></div>${ready ? '<span class="chip yes">Ready</span>' : ''}
    ${ready ? '' : `<p>${now ? `${Math.floor(sim.projectPart * 100)}% ready` : `About ${B.hours} hours at your desk. Needs: ${needs}.`}</p>`}${now ? `<div class="bar"><i style="width:${sim.projectPart * 100}%"></i></div><button class="go" data-do="act:project">Work on it now</button>` : ready ? '' : `<button class="${why ? 'quiet' : 'go'}" data-do="bigstart:${p.id}" ${why ? 'disabled' : ''}>${why || 'Start this project'}</button>`}</section>`;
}

function customer(sim, a) {
  const state = a.owes
      ? ['nope', 'Owes ' + money(a.owes)]
      : a.paid
        ? ['yes', 'Paid']
        : ['', sim.weeklyFee ? 'New' : 'Free'],
    open = picked === a.id,
    why = sim.whyChase(a.id),
    times = a.paid + a.missed;
  return `<button class="thread" data-do="customer:${a.id}" aria-expanded="${open}">${face(a.name)}<span><b>${esc(a.name)}</b><small>${CIRCLES[a.circle]?.name || 'Customer'}, ${esc(sim.app.each.replace('{n}', a.n))}</small></span><span class="chip ${state[0]}">${state[1]}</span></button>${
    open
      ? `<div class="under"><p>${times ? `Paid ${a.paid} of ${times} bill${times > 1 ? 's' : ''}.` : `First bill on day ${a.due}.`}</p>${a.said ? `<p class="says">${esc(a.said)}</p>` : ''}${
          !a.owes
            ? ''
            : why
              ? `<p>${why}. You can try again tomorrow.</p>`
              : `<div class="acts">${CHASE.map(([how, label, note]) => `<button data-do="chase:${a.id},${how}">${label}<small>${note}</small></button>`).join('')}</div>`
        }</div>`
      : ''
  }`;
}

export function dashboard() {
  const sim = g.sim,
    s = sim.s,
    ready = sim.launched && sim.app,
    marks = { people: s.accounts.filter(a => a.owes).length, inbox: sim.openAsks.length, product: s.toShip };
  return `<div class="dash"><header><span class="logo-chip">${esc(s.name[0].toUpperCase())}</span><span><b>${esc(s.name)}</b><small>${sim.idea ? esc(sim.idea.name) : 'No idea chosen yet'}</small></span><button class="quiet" data-do="close">Close</button></header>${productBar(sim)}
    ${
      ready
        ? `<nav>${Object.entries(TABS)
            .map(
              ([id, t]) =>
                `<button data-do="dash:${id}" class="${tab === id ? 'on' : ''}">${t}${marks[id] ? `<em>${marks[id]}</em>` : ''}</button>`,
            )
            .join('')}</nav>`
        : ''
    }
    <div class="screen">${ready ? PAGES[tab](sim) : `<p class="none">${sim.idea ? `You have ${num(s.points)} of ${sim.nextLevel.pointsToReach} building points. Your customers appear here when the product is ready.` : 'Sit at your desk and choose what to build. Your customers will appear here.'}</p>`}</div></div>`;
}

const again = () => {
  g.samePlace('dash');
  g.save();
};
// The buttons of this window. main.js joins them with the rest.
export const dashboardClicks = {
  dash(to) {
    tab = to || 'today';
    g.open('dash');
  },
  customer(id) {
    picked = picked === +id ? 0 : +id;
    g.samePlace('dash');
  },
  chase(arg) {
    const [id, how] = arg.split(','),
      r = g.sim.chase(+id, how);
    if (r?.gone) g.toast(r.text, 5000);
    again();
  },
  reply(arg) {
    const [k, i] = arg.split(',');
    g.sim.answerAsk(+k, +i);
    again();
  },
  price(id) {
    g.sim.setPrice(id);
    again();
  },
  bigstart(id) {
    g.sim.startProject(id);
    again();
  },
  ship(id) {
    g.sim.ship(id);
    again();
  },
};
export const dashboardNews = sim => sim.openAsks.length + (sim.app ? sim.s.toShip : 0);
