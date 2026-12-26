// Colette and Naya on the screen: the round button that is always there, the message that comes up, and the chats. They lie
// over the game, so you can walk around or play pool while you write. The page of Colette on the phone says what she may do.
import { SECRETARY, DUTIES, MODES, QUICK, YOURS_ALONE } from '../secretary.js';
import { MANAGER } from '../manager.js';
import { NAYA_QUICK } from '../orders.js';
import { put } from '../rules/common.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, when, contracts, row } from './parts.js';

const $ = id => document.getElementById(id),
  STAYS = 16, // seconds that a message stays on the screen
  FITS = 3; // so many answers fit under it
// The people you can write to. box: where their chat is saved. asks: does something wait for your answer? page: their work.
const WHO = {
  sec: {
    ...{ name: SECRETARY.name, img: 'people/colette.webp', quick: QUICK, page: 'app:secretary' },
    works: sim => sim.secretary,
    box: sim => sim.s.sec,
    choices: sim => sim.secChoices,
    asks: sim => !!sim.s.sec.q,
    answer: (sim, i) => sim.secAnswer(i),
    order: (sim, text) => sim.secOrder(text),
    says: (sim, text) => sim.secSays(text),
  },
  naya: {
    ...{ name: MANAGER.name, img: 'people/naya.webp', quick: NAYA_QUICK, page: 'social:manager' },
    works: sim => sim.manager,
    box: sim => sim.s.orders,
    choices: sim => sim.nayaChoices,
    asks: sim => sim.s.orders.offers.length > 0,
    answer: (sim, i) => sim.nayaAnswer(i),
    order: (sim, text) => sim.nayaOrder(text),
    says: (sim, text) => sim.nayaSays(text),
  },
};
const working = sim => Object.keys(WHO).filter(k => WHO[k].works(sim));
let open = false,
  who = 'sec', // whose chat you see
  now = null, // the message on the screen
  from = '', // and who wrote it
  left = 0,
  shown = '';

const answers = (k, list) =>
  list
    .map(
      (c, i) =>
        `<button class="choice" data-sec="say:${k},${i}" ${c.why ? 'disabled' : ''}>${esc(c.label)}${c.why || c.hint ? `<small>${esc(c.why || c.hint)}</small>` : ''}</button>`,
    )
    .join('');

const picture = (el, src) => el.getAttribute('src') !== src && el.setAttribute('src', src);
// Called a few times a second, also at the pool table.
export function drawSecretary(dt) {
  const { sim } = g,
    all = working(sim),
    here = g.started && all.length > 0 && (!g.modalOpen || g.modalOpen === 'table'),
    unread = k => WHO[k].box(sim).new;
  $('sec').hidden = !here;
  if (!here) return;
  if (!all.includes(who)) who = all[0];
  if (!open && !unread(who)) who = all.find(unread) || who; // the button shows who wrote to you
  $('sec').dataset.who = who;
  $('sec-open').hidden = open;
  $('sec-chat').hidden = !open;
  if (open) {
    const S = WHO[who].box(sim);
    S.new = 0;
    for (const m of S.chat) delete m.loud;
    if (from === who) now = null;
    drawChat(sim, all);
  }
  const n = all.reduce((a, k) => a + unread(k), 0),
    em = $('sec-open').querySelector('em');
  picture($('sec-open').querySelector('img'), WHO[who].img);
  em.hidden = !n;
  em.textContent = n;
  drawPop(sim, all, dt);
}
function drawPop(sim, all, dt) {
  if (now && !all.includes(from)) now = null;
  const loud = k => WHO[k].box(sim).chat.some(m => m.loud),
    k = now ? (loud(from) ? from : '') : all.find(loud); // you finish reading one before the other one comes up
  if (k) {
    const { chat } = WHO[k].box(sim);
    now = chat.findLast(m => m.loud);
    for (const m of chat) delete m.loud;
    from = k;
    left = STAYS;
    shown = '';
    g.beep(660, 880);
  } else if (now && (left -= dt) <= 0) now = null;
  $('sec-pop').hidden = !now;
  if (!now) return;
  const W = WHO[from],
    mine = W.asks(sim) && W.box(sim).chat.findLast(m => !m.me) === now,
    list = mine ? W.choices(sim) : [],
    html = `<b>${W.name}</b><p>${esc(now.text)}</p>${list.length && list.length <= FITS ? answers(from, list) : ''}<div><button class="${list.length > FITS ? 'go' : 'quiet'}" data-sec="open:${from}">${list.length > FITS ? 'Answer' : 'Write to her'}</button><button class="quiet" data-sec="hide">${list.length ? 'Later' : 'Okay'}</button></div>`;
  if (html !== shown) $('sec-pop').innerHTML = shown = html;
}
let chatShown = '',
  waysShown = '',
  tabsShown = '';
function drawChat(sim, all) {
  const W = WHO[who],
    S = W.box(sim),
    head = $('sec-chat').querySelector('header'),
    state = sim.isHere(W.works(sim)) ? 'At work' : 'At home. You can still write',
    list = S.chat
      .map(
        m =>
          `<div class="${m.me ? 'me' : ''}"><p>${esc(m.text)}</p>${m.go ? `<button data-sec="go:${esc(m.go)}">Look</button>` : ''}<small>${when(sim, m.t)}</small></div>`,
      )
      .join(''),
    choices = W.choices(sim),
    ways = choices.length
      ? `<div class="asks">${answers(who, choices)}</div>`
      : `<div class="quick">${W.quick.map(x => `<button data-sec="tell:${esc(x)}">${esc(x)}</button>`).join('')}</div>`,
    tabs = all
      .map(k => {
        const n = WHO[k].box(sim).new;
        return `<button data-sec="open:${k}" aria-pressed="${k === who}"><img src="${WHO[k].img}" alt="" width="28" height="28">${WHO[k].name}${n ? `<em>${n}</em>` : ''}</button>`;
      })
      .join('');
  picture(head.querySelector('img'), W.img);
  head.querySelector('b').textContent = W.name;
  head.querySelector('small').textContent = state;
  $('sec-who').hidden = all.length < 2;
  if (tabs !== tabsShown) $('sec-who').innerHTML = tabsShown = tabs;
  if (ways !== waysShown) $('sec-ways').innerHTML = waysShown = ways;
  if (list !== chatShown) {
    $('sec-list').innerHTML = chatShown = list;
    $('sec-list').scrollTop = $('sec-list').scrollHeight;
  }
}

function openChat(k) {
  if (g.modalOpen && g.modalOpen !== 'table') g.close();
  if (WHO[k]) who = k;
  open = true;
  drawSecretary(0);
  $('sec-list').scrollTop = $('sec-list').scrollHeight;
  if (innerWidth > 760) $('sec-say').focus(); // on a phone the keyboard would cover everything
}
// A page is on the phone, and that would close the pool table.
function toPage(page) {
  if (g.modalOpen === 'table') return WHO[who].says(g.sim, 'Finish your game first. This page does not run away.');
  open = false;
  g.follow(page);
}
const DOES = {
  open: openChat,
  shut() {
    open = false;
  },
  hide() {
    now = null;
  },
  say(arg) {
    const [k, i] = arg.split(',');
    now = null;
    WHO[k].answer(g.sim, +i);
  },
  tell(text) {
    WHO[who].order(g.sim, text);
  },
  page: () => toPage(WHO[who].page),
  go: toPage,
};
$('sec').onclick = e => {
  const b = e.target.closest('[data-sec]');
  if (!b) return;
  const [name, ...rest] = b.dataset.sec.split(':');
  DOES[name](rest.join(':'));
  drawSecretary(0);
  g.save();
};
$('sec-chat').addEventListener('submit', e => {
  e.preventDefault();
  WHO[who].order(g.sim, $('sec-say').value);
  $('sec-say').value = '';
  drawSecretary(0);
  g.save();
});
// What you type here must not move the stick or the town.
for (const what of ['keydown', 'keyup'])
  $('sec').addEventListener(what, e => {
    e.stopPropagation();
    if (what === 'keydown' && e.key === 'Escape') DOES.shut();
  });

/* ---- her page on the phone ---- */
const card = small =>
  `<div class="colette"><img src="people/colette.webp" alt="${SECRETARY.name}, with grey hair, red glasses and a green jacket" width="96" height="96"><div><b>${SECRETARY.name}</b><small>${esc(small)}</small></div></div>`;
const duties = sim =>
  Object.entries(DUTIES)
    .map(
      ([id, [name, what]]) =>
        `<div class="duty"><b>${name}</b><small>${esc(what)}</small><div role="group" aria-label="${name}">${Object.entries(
          id === 'day' ? { off: MODES.off, do: 'Tell me' } : MODES,
        )
          .map(
            ([mode, label]) =>
              `<button data-do="secduty:${id},${mode}" aria-pressed="${sim.s.sec.duty[id] === mode}">${label}</button>`,
          )
          .join('')}</div></div>`,
    )
    .join('');
export function secretaryPage(sim) {
  const p = sim.secretary;
  if (!p)
    return [
      SECRETARY.job,
      `${card(SECRETARY.job)}<p>${esc(SECRETARY.about)}</p><h3>What she does for you</h3><ul>${Object.values(DUTIES)
        .map(([name, what]) => `<li><b>${name}.</b> ${esc(what)}</li>`)
        .join(
          '',
        )}</ul><p>You write to her at any time, with your own words: “Find us a cheap tester”, “Remind me at 15:00”, “Food for the team”. She also reaches you while you walk around or play pool.</p>
      <h3>Hire her for how long?</h3><p class="none">She brings her own chair, so she needs no desk. Monday to Saturday, ${balance.staff.fromHour}:00 to ${balance.staff.toHour}:00. In the chat she answers day and night.</p>${contracts(sim.secretaryCard, 'hiresec:1')}`,
    ];
  const days = p.until - sim.day,
    cost = sim.endCost(p);
  return [
    SECRETARY.name,
    `${card(sim.isHere(p) ? 'At work' : 'At home. You can still write')}<button class="go" data-do="secchat">Write to her</button>
    <h3>What she may do</h3>${duties(sim)}<p class="none">${esc(YOURS_ALONE)}</p>
    <h3>Her contract</h3><p>${money(p.pay)} a day. ${days < 1 ? 'Today is her last day.' : `${days} day${days > 1 ? 's' : ''} left.`}</p>${days < 2 ? contracts(p, `keepsec:${p.id}`) : ''}<button class="link" data-do="letsecgo:${p.id}">Let her go${cost ? `, costs ${money(cost)}` : ''}</button>`,
  ];
}
// In the Team window.
export const secretaryRow = sim =>
  row(
    `${SECRETARY.name}, secretary`,
    sim.secretary
      ? 'Finds people, watches the team chat, and answers you any time'
      : put('Finds people for you and handles the team while you live. Needs no desk, about {pay} a day', {
          pay: money(balance.staff.roles.secretary.payPerDay),
        }),
    sim.secretary ? 'secchat' : 'secpage:',
    sim.secretary ? 'Write' : 'Meet her',
  );

const again = () => {
  g.samePlace('phone');
  g.save();
};
export const secretaryClicks = {
  secchat: () => openChat('sec'),
  nayachat: () => openChat('naya'),
  secpage: () => g.showApp('secretary'),
  hiresec(arg) {
    if (!g.sim.hireSecretary(arg.split(',')[1])) return;
    g.beep(523, 659, 784);
    g.save();
    openChat('sec');
  },
  keepsec(arg) {
    const [id, contract] = arg.split(',');
    g.sim.renew(+id, contract);
    again();
  },
  letsecgo(id) {
    g.sim.fire(+id);
    open = false;
    again();
  },
  secduty(arg) {
    g.sim.setDuty(...arg.split(','));
    again();
  },
};
