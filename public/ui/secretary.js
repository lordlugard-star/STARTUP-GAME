// Colette on the screen: her round button that is always there, the message that comes up, and the chat. They lie over
// the game, so you can walk around or play pool while you write. Her page on the phone says what she may do.
import { SECRETARY, DUTIES, MODES, QUICK, YOURS_ALONE } from '../secretary.js';
import { put } from '../rules/common.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, when, contracts, row } from './parts.js';

const $ = id => document.getElementById(id),
  STAYS = 16, // seconds that a message stays on the screen
  FITS = 3; // so many answers fit under it
let open = false,
  now = null, // the message on the screen
  left = 0,
  shown = '';

const answers = (sim, list) =>
  list
    .map(
      (c, i) =>
        `<button class="choice" data-sec="say:${i}" ${c.why ? 'disabled' : ''}>${esc(c.label)}${c.why || c.hint ? `<small>${esc(c.why || c.hint)}</small>` : ''}</button>`,
    )
    .join('');

// Called a few times a second, also at the pool table.
export function drawSecretary(dt) {
  const { sim } = g,
    here = g.started && !!sim.secretary && (!g.modalOpen || g.modalOpen === 'table'),
    S = sim.s.sec;
  $('sec').hidden = !here;
  if (!here) return;
  $('sec-open').hidden = open;
  $('sec-chat').hidden = !open;
  if (open) {
    sim.secRead();
    for (const m of S.chat) delete m.loud;
    now = null;
    drawChat(sim);
  }
  const n = $('sec-open').querySelector('em');
  n.hidden = !S.new;
  n.textContent = S.new;
  drawPop(sim, dt);
}
function drawPop(sim, dt) {
  const S = sim.s.sec,
    next = S.chat.findLast(m => m.loud);
  if (next && next !== now) {
    for (const m of S.chat) delete m.loud;
    now = next;
    left = STAYS;
    shown = '';
    g.beep(660, 880);
  } else if (now && (left -= dt) <= 0) now = null;
  $('sec-pop').hidden = !now;
  if (!now) return;
  const mine = S.q && S.chat.findLast(m => !m.me) === now,
    list = mine ? sim.secChoices : [],
    html = `<b>${SECRETARY.name}</b><p>${esc(now.text)}</p>${list.length && list.length <= FITS ? answers(sim, list) : ''}<div><button class="${list.length > FITS ? 'go' : 'quiet'}" data-sec="open">${list.length > FITS ? 'Answer' : 'Write to her'}</button><button class="quiet" data-sec="hide">${list.length ? 'Later' : 'Okay'}</button></div>`;
  if (html !== shown) $('sec-pop').innerHTML = shown = html;
}
let chatShown = '',
  waysShown = '';
function drawChat(sim) {
  const S = sim.s.sec,
    p = sim.secretary,
    head = $('sec-chat').querySelector('header span'),
    state = sim.isHere(p) ? 'At work' : 'At home. You can still write',
    list = S.chat
      .map(m => `<div class="${m.me ? 'me' : ''}"><p>${esc(m.text)}</p><small>${when(sim, m.t)}</small></div>`)
      .join(''),
    choices = sim.secChoices,
    ways = choices.length
      ? `<div class="asks">${answers(sim, choices)}</div>`
      : `<div class="quick">${QUICK.map(x => `<button data-sec="tell:${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  head.firstElementChild.textContent = SECRETARY.name;
  head.lastElementChild.textContent = state;
  if (ways !== waysShown) $('sec-ways').innerHTML = waysShown = ways;
  if (list !== chatShown) {
    $('sec-list').innerHTML = chatShown = list;
    $('sec-list').scrollTop = $('sec-list').scrollHeight;
  }
}

function openChat() {
  if (g.modalOpen && g.modalOpen !== 'table') g.close();
  open = true;
  drawSecretary(0);
  $('sec-list').scrollTop = $('sec-list').scrollHeight;
  if (innerWidth > 760) $('sec-say').focus(); // on a phone the keyboard would cover everything
}
const DOES = {
  open: openChat,
  shut() {
    open = false;
  },
  hide() {
    now = null;
  },
  say(i) {
    now = null;
    g.sim.secAnswer(+i);
  },
  tell(text) {
    g.sim.secOrder(text);
  },
  // Her page is on the phone, and that would close the pool table.
  page() {
    if (g.modalOpen === 'table') return g.sim.secSays('Finish your game first. My page does not run away.');
    open = false;
    g.follow('app:secretary');
  },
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
  g.sim.secOrder($('sec-say').value);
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
  secchat: openChat,
  secpage: () => g.showApp('secretary'),
  hiresec(arg) {
    if (!g.sim.hireSecretary(arg.split(',')[1])) return;
    g.beep(523, 659, 784);
    g.save();
    openChat();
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
