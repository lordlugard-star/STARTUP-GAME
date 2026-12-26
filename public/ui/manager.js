// The page of Naya, your social media manager, inside Social: who she is, what she did, and what you let her do.
import { MANAGER, TRAITS, SKILLS, YOURS } from '../manager.js';
import { put } from '../rules/common.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, num, when, contracts, row } from './parts.js';

const PICTURE = `<img class="naya-face" src="people/naya.webp" alt="${MANAGER.name}, with a violet jacket and yellow glasses" width="96" height="96">`,
  SHOWN = 30; // how many lines of her list you see
const today = (sim, x) => Math.floor(x.t / 1440) + 1 === sim.day;

// Every attribute with the number that is behind it.
const traits = sim =>
  `<div class="traits">${TRAITS.map(
    ([name, n, what]) =>
      `<div><b>${name}</b><span class="bar"><i style="width:${n * 10}%"></i></span><em>${n}</em><small>${esc(put(what, sim.managerFacts))}</small></div>`,
  ).join('')}</div>`;
const skills = sim =>
  Object.entries(SKILLS)
    .map(([id, [name, what]]) => {
      const on = !sim.s.manager.off.includes(id);
      return `<button class="skill" role="switch" aria-checked="${on}" data-do="nayaskill:${id}"><span><b>${name}</b><small>${esc(what)}</small></span><i></i></button>`;
    })
    .join('');

function profile(sim) {
  return {
    title: MANAGER.job,
    body: `<div class="naya">${PICTURE}<div><b>${MANAGER.name}</b><small>${MANAGER.job}</small></div></div>
      <p>${esc(MANAGER.about)}</p>
      <p>You write to her with your own words: “Find investors and pitch them”, “Message other founders”, “Post: we are live!”, “Do everything, every day”.</p>
      <h3>How good she is</h3>${traits(sim)}
      <h3>What she does for you</h3><p class="none">Switch off what you want to do yourself. You can change it any day.</p>${skills(sim)}
      <p class="none">${esc(YOURS)}</p>
      <h3>Hire her for how long?</h3><p class="none">She works from her phone, so she needs no desk. Monday to Saturday, ${balance.staff.fromHour}:00 to ${balance.staff.toHour}:00.</p>${contracts(sim.managerCard, 'hirenaya:1')}`,
    back: 'social:',
  };
}
// What she did, with the day above it.
function list(sim) {
  let day = '';
  return [...sim.s.manager.log]
    .reverse()
    .slice(0, SHOWN)
    .map(x => {
      const d = today(sim, x) ? 'Today' : when(sim, x.t).replace(/^\d.*/, 'Today'),
        head = d === day ? '' : `<h3>${(day = d)}</h3>`,
        time = d === 'Today' ? when(sim, x.t) : '';
      return `${head}<button class="did-it" data-do="${esc(x.go || 'social:manager')}"><span>${esc(x.text)}</span>${x.n ? `<em>+${x.n} user${x.n > 1 ? 's' : ''}</em>` : ''}<small>${[x.of && esc(x.of), time].filter(Boolean).join(', ')}</small></button>`;
    })
    .join('');
}
function atWork(sim) {
  const s = sim.s,
    p = sim.manager,
    left = sim.leftForYou,
    done = s.manager.log.filter(x => today(sim, x)),
    came = done.reduce((n, x) => n + x.n, 0),
    read = s.manager.read.day === sim.day ? s.manager.read.n : 0,
    here = sim.isHere(p),
    days = p.until - sim.day,
    cost = sim.endCost(p);
  return {
    title: MANAGER.name,
    body: `<div class="naya">${PICTURE}<div><b>${MANAGER.name}</b><small>${here ? (p.stuck ? 'Stuck. Look in the team chat' : 'Working now') : esc(sim.restDay() ? 'Off today, it is Sunday' : 'Not at work now. She does the rest when she is back')}</small></div></div>
      <button class="go" data-do="nayachat">Tell her what to do</button>
      <div class="stats three">${[
        ['Posts read today', read],
        ['Things done today', done.length],
        ['Joined through her', came],
      ]
        .map(([l, n]) => `<div><small>${l}</small><b>${num(n)}</b></div>`)
        .join('')}</div>
      <h3>Only for you</h3>${left.map(([text, go]) => `<button class="did-it mine" data-do="${esc(go)}"><span>${esc(text)}</span><em>Open</em></button>`).join('') || '<p class="none">Nothing. She has the rest.</p>'}
      ${list(sim) || '<h3>Today</h3><p class="none">She just started. Her first answers come in a moment.</p>'}
      <h3>What she does for you</h3>${skills(sim)}<p class="none">${esc(YOURS)}</p>
      <h3>How good she is</h3>${traits(sim)}
      <h3>Her contract</h3><p>${money(p.pay)} a day. ${days < 1 ? 'Today is her last day.' : `${days} day${days > 1 ? 's' : ''} left.`}</p>${days < 2 ? contracts(p, `keepnaya:${p.id}`) : ''}<button class="link" data-do="letnayago:${p.id}">Let her go${cost ? `, costs ${money(cost)}` : ''}</button>`,
    back: 'social:',
  };
}
export const managerPage = sim => (sim.manager ? atWork(sim) : profile(sim));

// One line at the top of Social.
export function managerStrip(sim) {
  const n = sim.s.manager.log.filter(x => today(sim, x)).length,
    left = sim.leftForYou.length;
  return `<button class="who-today naya-strip" data-do="social:manager"><img src="people/naya.webp" alt="" width="40" height="40"><span><b>${sim.manager ? `${MANAGER.name} runs this for you` : 'Too many messages?'}</b><small>${
    sim.manager
      ? `${n} thing${n === 1 ? '' : 's'} done today. ${left ? `${left} for you` : 'Nothing for you'}`
      : `${MANAGER.name} can answer them for you`
  }</small></span><em>${sim.manager ? 'Open' : 'Meet her'}</em></button>`;
}
// In the Team window.
export const managerRow = sim =>
  row(
    `${MANAGER.name}, social media manager`,
    sim.manager
      ? 'Runs your Social and your messages'
      : `Answers your comments and messages. Needs no desk, about ${money(balance.staff.roles.social.payPerDay)} a day`,
    'social:manager',
    sim.manager ? 'Open' : 'Meet her',
  );

const again = () => {
  g.samePlace('phone');
  g.save();
};
export const managerClicks = {
  hirenaya(arg) {
    const p = g.sim.hireManager(arg.split(',')[1]);
    if (!p) return;
    g.beep(523, 659, 784);
    const { fromHour, toHour } = balance.staff,
      hour = g.sim.minuteOfDay / 60;
    g.toast(
      hour < toHour && !g.sim.restDay()
        ? `${p.name} starts ${hour < fromHour ? `today at ${fromHour}:00` : 'right now'}`
        : `${p.name} starts on her next working day, at ${fromHour}:00`,
    );
    g.open('phone');
    g.save();
  },
  keepnaya(arg) {
    const [id, contract] = arg.split(',');
    g.sim.renew(+id, contract);
    again();
  },
  letnayago(id) {
    g.sim.fire(+id);
    again();
  },
  nayaskill(id) {
    g.sim.switchSkill(id);
    again();
  },
};
