// The Builders page on Social: people who already built something, and the investors. The rules are in rules/network.js.
import { money } from '../sim.js';
import { BUILDERS, INVESTORS_ONLINE, OPENING } from '../builders.js';
import { g, balance } from './state.js';
import { esc, num, face, fxChips } from './parts.js';

let said = null; // what the builder on the screen just told you

const row = (id, x, note, isNew) =>
  `<button class="thread${isNew ? ' new' : ''}" data-do="social:b,${id}">${face(x.name)}<span><b>${esc(x.name)}</b><small>${esc(note)}</small></span></button>`;
export const levelLine = sim =>
  `<p class="none">You are: <b>${esc(sim.founderName)}</b>. ${esc(sim.nextFounderLevel)}</p>`;

export const buildersList = sim =>
  `${levelLine(sim)}<h3>They built something</h3>${Object.entries(BUILDERS)
    .map(([id, x]) => row(id, x, `${x.built}. ${x.what}`))
    .join('')}<h3>Investors</h3>${Object.entries(INVESTORS_ONLINE)
    .map(([id, x]) =>
      row(
        id,
        x,
        sim.s.net.letters[id]?.state === 'offer' ? 'Made you an offer' : x.job,
        sim.s.net.letters[id]?.state === 'offer',
      ),
    )
    .join('')}`;

const act = (what, label, why, note) =>
  `<button data-do="${what}" ${why ? 'disabled' : ''}>${label}<small>${esc(why || note)}</small></button>`;

function builder(sim, id) {
  const x = BUILDERS[id],
    chance = sim.showChance(id);
  return `<div class="card-of">${face(x.name)}<h3>${esc(x.name)}</h3><p><b>${esc(x.built)}</b>. ${esc(x.what)}</p></div><p>${esc(x.story)}</p><p class="says plain">“${esc(x.post)}”</p>
    ${said?.id === id ? `<p class="outcome ${said.good === false ? 'nope' : 'yes'}">${esc(said.text)}</p><p class="notes">${fxChips(said.fx)}</p>` : ''}
    <div class="acts">${act(`advice:${id}`, 'Ask for advice', sim.whyAdvice(id), 'Something you can use today')}${act(`showit:${id}`, 'Show what you built', sim.whyShow(id), chance > 0.6 ? 'They may tell everybody' : 'They will be honest')}</div>`;
}
function investor(sim, id) {
  const x = INVESTORS_ONLINE[id],
    l = sim.s.net.letters[id],
    why = sim.whyWrite(id),
    fill = t =>
      t
        .replace('{users}', num(sim.s.users))
        .replace('{paying}', num(sim.paying))
        .replaceAll('{it}', sim.idea?.short || 'my app');
  return `<div class="card-of">${face(x.name)}<h3>${esc(x.name)}</h3><p>${esc(x.job)}</p></div><p>${esc(x.wants)}</p><p class="says plain">“${esc(x.post)}”</p>
    ${l ? `<div class="chat"><p class="me">${esc(fill(OPENING[l.how].say))}</p>${l.text ? `<p>${esc(l.text)}</p>` : ''}</div>` : ''}
    ${
      l?.state === 'offer'
        ? `<div class="big two"><div><small>You get, FCFA</small><b>${num(l.offer.cash)}</b></div><div><small>You give</small><b>${l.offer.own}%</b><small>of the company</small></div></div><button class="choice" data-do="investor:${id},1">Take the money<small>You own ${sim.s.own}% now</small></button><button class="choice" data-do="investor:${id},">Say no, thank you<small>You keep everything</small></button>`
        : why
          ? `<p class="none">${esc(why)}.</p>`
          : `<h3>Write to them</h3>${Object.entries(OPENING)
              .map(
                ([k, o]) =>
                  `<button class="choice" data-do="write:${id},${k}">${esc(o.label)}<small>${['Weak for you today', 'Okay for you today', 'Strong for you today'][sim.openingWorth(k)]}</small></button>`,
              )
              .join(
                '',
              )}<p class="none">One message a day. If they say no, wait ${balance.network.waitDays} days. Around ${money(balance.network.investors[id].cash)} is possible here.</p>`
    }`;
}
export function personPage(sim, id) {
  if (sim.s.net.letters[id]) sim.sawPage(`social:b,${id}`);
  return {
    title: BUILDERS[id] ? 'Builder' : 'Investor',
    body: BUILDERS[id] ? builder(sim, id) : investor(sim, id),
    back: 'social:builders',
  };
}
const after = () => {
  g.samePlace('phone');
  g.save();
};
export const networkClicks = {
  advice(id) {
    said = { id, ...g.sim.askAdvice(id) };
    after();
  },
  showit(id) {
    said = { id, ...g.sim.showBuilder(id) };
    if (said.good) g.beep(523, 659, 784);
    after();
  },
  write(arg) {
    g.sim.writeInvestor(...arg.split(','));
    after();
  },
  investor(arg) {
    const [id, yes] = arg.split(',');
    g.sim.answerInvestor(id, !!yes);
    if (yes) g.cheer();
    after();
  },
};
