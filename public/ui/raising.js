// The Funding app: the companies that raise money for you, the search while it runs, and your rounds. And two windows: an
// investor who comes to see you, and the day the money arrives. The rules are in rules/raising.js, the words in raising.js.
import { money } from '../sim.js';
import { RAISERS, FUNDS, WEAK } from '../raising.js';
import { STARTS } from '../pitch.js';
import { g, balance } from './state.js';
import { esc, num, face, line, when } from './parts.js';
import { productBar } from './products.js';
import { MARKS } from '../reports.js';
import { dealMeans, ownersPart } from './backers.js';

const B = balance.raising;
let start = ''; // how the letter begins, as you picked it

// "about $45,000", with only two digits that count.
const dollars = n => {
  const d = n / B.usd,
    unit = 10 ** Math.max(0, Math.floor(Math.log10(d)) - 1),
    r = Math.round(d / unit) * unit;
  return `about $${r >= 1e6 ? `${+(r / 1e6).toFixed(1)} million` : r.toLocaleString('en')}`;
};
const sign = (name, color) => `<span class="face firm" style="background:${color}">${esc(name[0])}</span>`;
const fundFace = f => face(f.name).replace('"face"', '"face firm"');
const roundName = i => B.rounds[i].name;

/* ---- before you sign ---- */
const firmRow = (sim, id) => {
  const x = RAISERS[id],
    F = B.firms[id],
    why = sim.whyRaise(id);
  return `<button class="thread" data-do="funding:${id}">${sign(x.name, x.color)}<span><b>${esc(x.name)}</b><small>${esc(x.ad)}</small><small>${why ? esc(why) : `${money(F.fee)} to start, then ${F.cut}%`}</small></span></button>`;
};
// They read your last month too, see booksCheck in rules/reports.js.
function booksLine(sim) {
  const { mood, worst } = sim.booksCheck();
  return `<button class="tip" data-do="reports">${worst ? `Investors read your monthly report. Yours looks ${MARKS[Math.round(mood) + 1].toLowerCase()}` : 'Investors read your monthly report. It is too early to judge yours'}. Look at it before you sign.</button>`;
}
function firmPage(sim, id) {
  const x = RAISERS[id],
    F = B.firms[id],
    r = sim.nextRound,
    why = sim.whyRaise(id),
    asked = sim.s.raiser.asked.includes(id),
    f = !why && sim.raiseFacts(sim.s.rounds.length);
  return {
    title: x.name,
    back: 'funding:',
    body: `<div class="card-of">${sign(x.name, x.color)}<h3>${esc(x.ad)}</h3><p>${esc(x.says)}</p></div>
      ${productBar(sim)}
      ${r ? `${line('They look for', `${money(r.cash)}<br><small>${dollars(r.cash)}, ${r.name}</small>`)}${line('Investors usually want', `about ${r.own}% of ${esc(sim.s.name)}`)}` : ''}
      ${line('You pay to start', money(F.fee), sim.s.cash < F.fee)}${line('They keep', `${F.cut}% of what arrives`)}
      ${booksLine(sim)}
      <h3>What the paper says</h3>${x.paper.map(t => `<p class="smallprint">${esc(t)}</p>`).join('')}
      <h3>Before you sign</h3>${asked ? `<p class="says">${esc(x.ref.says)}</p><p class="none">${esc(x.ref.who)}</p>` : `<button class="quiet" data-do="raiseref:${id}">Ask a founder who worked with them</button>`}
      ${
        why
          ? `<p class="none">${esc(why)}.</p>`
          : `<h3>How does the letter to investors begin?</h3>${STARTS.map(
              s =>
                `<button class="choice" data-do="raisestart:${id},${s.id}" aria-pressed="${start === s.id}">${esc(LETTER[s.id])}<small>${['Weak', 'Okay', 'Strong'][s.worth(f)]} for you today</small></button>`,
            ).join(
              '',
            )}<div class="foot"><button class="go" data-do="raisesign:${id}" ${start ? '' : 'disabled'}>${start ? `Sign, and pay ${money(F.fee)}` : 'Choose how it begins'}</button></div>`
      }`,
  };
}
const LETTER = {
  demo: 'With the product: "Try it, here is the link"',
  numbers: 'With your numbers',
  story: 'With the story of one customer',
};

/* ---- while they look ---- */
const STATE = {
  todo: ['', 'Next'],
  wrote: ['', 'Letter sent'],
  no: ['nope', 'No'],
  meet: ['yes', 'Wants to meet'],
  thinks: ['', 'Thinks about it'],
  offer: ['yes', 'Offer'],
  checks: ['yes', 'Checks everything'],
  out: ['', 'Closed'],
};
const ORDER = ['offer', 'checks', 'meet', 'thinks', 'wrote', 'todo', 'no', 'out'];
const daysLeft = (sim, l) => {
  const h = Math.max(1, Math.round((l.until - sim.s.t) / 60));
  return h < 24 ? 'today or never' : `${Math.round(h / 24)} day${h < 36 ? '' : 's'} left`;
};
function lead(sim, l) {
  const f = FUNDS[l.id],
    [tone, says] = STATE[l.state],
    o = l.state === 'offer' && l.offer,
    r = sim.s.raise,
    why = l.state === 'meet' && sim.whyMeet(),
    chance = o && !o.asked && sim.pushChance(l.id);
  return `<div class="lead">${fundFace(f)}<span><b>${esc(f.name)}</b><small>${esc(l.text || `${f.who}, ${f.from}`)}</small></span><span class="chip ${tone}">${says}</span></div>${
    l.state === 'meet'
      ? `<button class="choice" data-do="vcmeet:${l.id}" ${why ? 'disabled' : ''}>Meet ${esc(f.who)}<small>${esc(why || `They come to you, ${daysLeft(sim, l)}. Know your numbers`)}</small></button>`
      : ''
  }${
    o
      ? `<div class="big two"><div><small>You get, FCFA</small><b>${num(o.cash)}</b><small>${dollars(o.cash)}</small></div><div><small>You give</small><b>${o.own}%</b><small>You keep ${sim.s.own - o.own}%</small></div></div>${dealMeans(o.own)}
        <p>${o.half ? `<b>Half now, half later:</b> the second half comes when you have ${num(o.next)} users.` : '<b>All of it at once.</b>'} ${esc(RAISERS[r.firm].name)} keeps ${B.firms[r.firm].cut}%.</p>
        <button class="choice" data-do="vcyes:${l.id}">Say yes<small>The other funds are out then</small></button>
        ${chance ? `<button class="choice" data-do="vcpush:${l.id}">Let them ask for more<small>${chance > 0.5 ? 'It can go both ways' : 'Small chance, because nobody else made an offer'}. If the fund gets angry, the money gets less</small></button>` : ''}
        <button class="choice" data-do="vcno:${l.id}">Say no<small>${daysLeft(sim, l)} to decide</small></button>`
      : ''
  }`;
}
function searchPage(sim) {
  const r = sim.s.raise,
    x = RAISERS[r.firm],
    n = (...states) => r.leads.filter(l => states.includes(l.state)).length,
    stat = (label, v) => `<div><small>${label}</small><b>${num(v)}</b></div>`,
    rocket = r.firm === 'rocket',
    last = r.log.at(-1);
  return `<div class="lead">${sign(x.name, x.color)}<span><b>${esc(x.name)}</b><small>${roundName(r.round)} for ${esc(sim.productName(r.sid))}, since day ${r.day}</small></span></div>
    <p class="says">${esc(last.text)}</p><p class="none">${esc(x.who)}, ${when(sim, last.t)}</p>
    <div class="stats">${
      rocket
        ? `${stat('Emails', r.mails)}${stat('Meetings', 0)}${stat('Offers', 0)}`
        : `${stat('Letters', r.leads.length - n('todo'))}${stat('Said no', n('no'))}${stat('Met you', r.leads.filter(l => l.talk !== undefined).length)}${stat('Offers', n('offer', 'checks'))}`
    }</div>
    ${[...r.leads]
      .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state))
      .map(l => lead(sim, l))
      .join('')}
    ${
      r.log.length > 1
        ? `<h3>What they told you</h3>${[...r.log]
            .reverse()
            .slice(1)
            .map(m => `<p class="smallprint">${esc(m.text)} <small>${when(sim, m.t)}</small></p>`)
            .join('')}`
        : ''
    }
    <details><summary>Stop the search</summary><p>You do not get the start fee back, and offers that you have are gone.</p><button class="quiet" data-do="raisestop">Stop it</button></details>`;
}

/* ---- the app ---- */
const rounds = sim =>
  sim.s.rounds.length
    ? `<h3>Your rounds</h3>${sim.s.rounds
        .map(
          r =>
            `<div class="lead">${fundFace(FUNDS[r.by])}<span><b>${roundName(r.round)}: ${money(r.cash)}</b><small>${esc(FUNDS[r.by].name)}, day ${r.day}, for ${r.own}%</small>${r.later ? `<small>${money(r.later.cash)} still to come, at ${num(r.later.users)} users</small>` : ''}</span></div>`,
        )
        .join('')}`
    : '';
function lastSearch(sim) {
  const L = sim.s.raiser.last;
  if (!L) return '';
  const name = esc(RAISERS[L.firm].name);
  return L.how === 'gone'
    ? `<p class="outcome nope">${name} does not answer any more. ${num(L.mails)} emails, no meeting, and your money is gone. Some funds know your name now, from the wrong letter.</p>`
    : L.how === 'none'
      ? `<p class="outcome">${name} asked ${L.funds} funds, and nobody said yes. What to do before the next time:</p><ul>${L.weak.map(k => `<li>${esc(WEAK[k])}</li>`).join('')}</ul>`
      : `<p class="outcome">You stopped the search with ${name}.</p>`;
}
export function fundingPage(sim, id) {
  if (RAISERS[id]) return firmPage(sim, id);
  if (sim.s.raise) return { title: 'Funding', body: ownersPart(sim) + searchPage(sim) + rounds(sim) };
  const r = sim.nextRound;
  return {
    title: 'Funding',
    body: `${ownersPart(sim)}${lastSearch(sim)}${
      r
        ? `<div class="balance"><small>Your next round: ${r.name}</small><b>${num(r.cash)}</b><small>FCFA, ${dollars(r.cash)}. From ${num(r.minUsers)} users.</small></div>`
        : '<p class="none">You raised every round that there is.</p>'
    }
      <p>These companies look for investors for you. They write to the funds, bring you the ones who are interested, and take a part of the money.</p>
      ${productBar(sim)}${Object.keys(RAISERS)
        .map(id => firmRow(sim, id))
        .join('')}${rounds(sim)}`,
  };
}

/* ---- the windows ---- */
export const raisingWindows = {
  // An investor stands in front of you.
  vcmeet: () => {
    const m = g.sim.s.raise.meet,
      f = FUNDS[m.id],
      head = `<div class="who"><h2>${esc(f.who)}</h2><small>${esc(f.name)}, ${esc(f.from)}. ${m.bye ? 'Leaves now' : `Question ${m.at + 1} of ${m.questions.length}`}</small></div>`;
    if (m.bye) {
      const right = m.heard.filter(h => h.worth === 2).length;
      return `${head}<p class="says">${esc(m.bye)}</p><p>${right} of ${m.questions.length} answers were what they hoped to hear. They decide in the next day or two.</p><div class="foot"><button class="go" data-do="vcbye">Say goodbye</button></div>`;
    }
    const h = m.heard[m.at];
    return h
      ? `${head}<p class="mine">You: ${esc(h.said)}</p><p class="outcome ${h.worth === 2 ? 'yes' : h.worth === 1 ? '' : 'nope'}">${esc(h.back)}</p><div class="foot"><button class="go" data-do="vcnext">Continue</button></div>`
      : `${head}<p class="says">${esc(m.questions[m.at].ask)}</p>${m.questions[m.at].answers
          .map((a, i) => `<button class="choice" data-do="vcsay:${i}">${esc(a.say)}</button>`)
          .join('')}`;
  },
  // The money is there.
  raised: () => {
    const { s } = g.sim,
      r = s.rounds[s.raiser.party - 1] || s.rounds.at(-1),
      f = FUNDS[r.by],
      later = r.cash - r.now;
    return `<h2>${roundName(r.round)}: you did it!</h2><p>${esc(f.who)} from <b>${esc(f.name)}</b> signed this morning, with the pen of ${esc(RAISERS[r.firm].who)}.</p>
      <div class="balance"><small>${esc(s.name)} raised</small><b>${num(r.cash)}</b><small>FCFA, ${dollars(r.cash)}</small></div>
      ${later ? line('Later, when you have grown', money(later)) : ''}${line('Paid today', money(r.now))}${line(`${esc(RAISERS[r.firm].name)} keeps`, '-' + money(r.fee))}${line('On your account', money(r.now - r.fee))}${line('You own now', s.own + '%')}
      <p>People talk about it already. Look at Social, and at your team chat.</p><div class="foot"><button class="go" data-do="raisedok">Back to work</button></div>`;
  },
};
const page = person => {
    g.ui = { app: 'funding', person };
    g.open('phone');
  },
  after = () => {
    g.samePlace('phone');
    g.save();
  },
  meet = () => {
    g.open('vcmeet');
    g.save();
  };
export const raisingClicks = {
  funding(id) {
    start = '';
    page(id || '');
  },
  raiseref(id) {
    g.sim.askRef(id);
    after();
  },
  raisestart(arg) {
    start = arg.split(',')[1];
    g.samePlace('phone');
  },
  raisesign(id) {
    if (!g.sim.signRaise(id, start)) return;
    start = '';
    g.beep(523, 659, 784);
    page('');
    g.save();
  },
  raisestop() {
    g.sim.endRaise('stop');
    after();
  },
  vcmeet(id) {
    if (g.sim.startMeet(id)) meet();
  },
  vcsay(i) {
    g.sim.answerMeet(+i);
    const { worth } = g.sim.s.raise.meet.heard.at(-1);
    g.beep(...(worth === 2 ? [523, 659, 784] : worth === 1 ? [523] : [294, 220]));
    meet();
  },
  vcnext() {
    g.sim.nextMeet();
    meet();
  },
  vcbye() {
    g.visitorLeaves();
    g.close();
    g.sim.endMeet();
    g.save();
  },
  vcpush(id) {
    g.beep(...(g.sim.pushOffer(id) ? [523, 659, 784] : [294, 220]));
    after();
  },
  vcyes(id) {
    g.sim.acceptRaise(id);
    g.beep(523, 659, 784);
    after();
  },
  vcno(id) {
    g.sim.sayNoTo(id);
    after();
  },
  raisedok() {
    g.sim.s.raiser.party = 0;
    g.cheer();
    g.close();
    g.save();
  },
};
