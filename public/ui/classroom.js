// Class on the screen: the bar with what you do now, the things that pop up, and the page where you ask for your name on
// the register. The rules are in rules/classroom.js and rules/register.js.
import { money } from '../sim.js';
import { MODES, DOOR, REGISTER, HEAD } from '../classroom.js';
import { SIGNERS } from '../rules/register.js';
import { g, balance } from './state.js';
import { esc, face, fxChips } from './parts.js';

const $ = id => document.getElementById(id);
const put = (text, friend) => text.replaceAll('{head}', HEAD.name).replaceAll('{friend}', friend);
let order = [], // the steps you tapped so far
  orderOf = null; // and for which card

const says = text => `<p class="says plain">${esc(text)}</p>`,
  choice = (v, label, note = '', off = false) =>
    `<button class="choice" data-do="inclass:${v}" ${off ? 'disabled' : ''}>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`,
  skip = label => `<button class="skip" data-do="classon">${label}</button>`,
  quiet = skip('Stay quiet');

const modeButtons = (sim, notes) =>
  Object.entries(MODES)
    .map(([id, m]) => {
      const why = sim.whyMode(id);
      return `<button class="choice" data-do="classmode:${id}" ${why ? 'disabled' : ''}>${m.label}<small>${esc(why || notes[id])}</small></button>`;
    })
    .join('');

const CARDS = {
  open(sim) {
    const { lesson } = sim.plan,
      { late } = sim.s.lecture;
    return `${late ? says(sim.classWords(DOOR)) : `<p class="step">On the board: ${esc(lesson.title)}</p>${says(lesson.teach)}`}
      ${modeButtons(sim, {
        listen: late ? 'You hear every third word' : 'You learn the lesson and get better at it',
        laptop: 'Your product grows, and nobody disturbs you. You miss the lesson, and maybe the register',
        friends: 'Fun, company, and people who help you later',
      })}<p class="none">You can change your mind at any time in class.</p>`;
  },
  list(sim, card) {
    const name = SIGNERS[card.friend]?.name;
    return `${says(put(REGISTER.comes))}${name ? says(put(REGISTER.asks, name)) : ''}${choice(0, 'Sign your name', name && `And tell ${name} that you cannot`)}${name ? choice(1, `Sign for you and for ${name}`, 'They will do it for you one day. She may see it') : ''}${skip('Let it pass')}`;
  },
  passed: () =>
    `${says(put(REGISTER.passed))}${choice(0, REGISTER.after, 'Maybe she lets you sign')}${choice(1, REGISTER.leave, 'Your name is not on it')}`,
  sums: (sim, card, { q }) =>
    `<p class="step">Work it out</p>${says(q)}<form class="sum"><input id="sum" inputmode="numeric" autocomplete="off" maxlength="9" aria-label="Your answer" /><button class="go" data-do="classsum">Answer</button></form>${quiet}`,
  orders(sim, card, { q, list }) {
    if (orderOf !== card) [order, orderOf] = [[], card];
    return `<p class="step">Tap them in the right order</p>${says(q)}${card.mix
      .map(i => {
        const at = order.indexOf(i);
        return `<button class="choice${at < 0 ? '' : ' picked'}" data-do="classorder:${i}">${at < 0 ? '' : `<em>${at + 1}</em>`}${esc(list[i])}</button>`;
      })
      .join('')}${quiet}`;
  },
  spots: (sim, card, { q, list }) =>
    `<p class="step">Look closely</p>${says(q)}${card.mix.map(i => choice(i, list[i])).join('')}${quiet}`,
  question: (sim, card, { q, list }) =>
    `<p class="step">You are asked</p>${says(q)}${card.mix.map(i => choice(i, list[i])).join('')}${quiet}`,
};
const event = (sim, info) =>
  `${says(sim.classWords(info.text))}${info.choices
    .map((c, i) => {
      const why = sim.whyChoice(c);
      return choice(i, c.label, why, !!why);
    })
    .join('')}${skip('Stay out of it')}`;
const result = r =>
  `<p class="outcome ${r.good === true ? 'yes' : r.good === false ? 'nope' : ''}">${esc(r.text)}</p>${r.answer ? `<p>The answer: <b>${esc(r.answer)}</b>.</p>` : ''}${r.why ? `<p>${esc(r.why)}</p>` : ''}<p class="notes">${fxChips(r.fx)}</p><div class="foot"><button class="go" data-do="classon">Continue</button></div>`;

export const classWindow = () => {
  const { sim } = g,
    card = sim.classCard,
    { subject } = sim.plan,
    info = sim.cardInfo(card),
    names = card.kind === 'list' || card.kind === 'passed',
    who = names ? HEAD.name : info?.choices ? sim.classWords(info.who) : subject.by;
  return `<div class="who"><h2>${esc(who)}</h2><small>${esc(names ? HEAD.job : subject.name)}</small></div>${
    card.result ? result(card.result) : info?.choices ? event(sim, info) : CARDS[card.kind](sim, card, info)
  }`;
};

// The bar at the bottom while class goes on.
export function drawLecture(set) {
  const { sim } = g,
    show = sim.canSwitch && !g.modalOpen;
  $('lecture').hidden = !show;
  if (!show) return;
  const { mode } = sim.s.lecture;
  set('lectureT', `${sim.plan.subject.name}: ${sim.plan.lesson.title}`);
  set('lectureH', MODES[mode].now);
  for (const b of $('lecture').querySelectorAll('[data-mode]')) {
    b.setAttribute('aria-pressed', b.dataset.mode === mode);
    b.disabled = !!sim.whyMode(b.dataset.mode);
  }
}
$('lecture').onclick = e => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  g.sim.classMode(b.dataset.mode);
  g.sitInClass();
};

/* ---- the register on your phone ---- */
export function registerPage(sim) {
  const { list, signs } = sim.s,
    p = sim.plan,
    why = sim.whyMark(),
    on = list.state === 'signed' || list.state === 'asked',
    ask = (act, name, note, no) =>
      `<div class="group">${face(name)}<span><b>${esc(name)}</b><small>${esc(note)}</small></span><button data-do="${act}" ${no ? 'disabled' : ''}>${esc(no || 'Ask')}</button></div>`,
    { headCost, closesAt } = balance.register;
  return {
    title: 'The register',
    back: 'app:school',
    end: list.lines.length > 0,
    body: `<p class="none"><b>${p ? esc(p.subject.name) : 'No class'}</b> today. ${
      on ? 'Your name is on the list.' : why || 'Your name is not on the list.'
    }${list.closed || !p ? '' : ` ${HEAD.name} gives it to the school at ${closesAt}:00.`}</p>
      ${why && !on ? '' : list.lines.length ? '' : `<p class="none">You were not there? Somebody can write your name, if they want to. But nobody can learn for you, and if the lecturer reads the names out loud, you both have a problem.</p>`}
      ${
        list.wants && !why
          ? ''
          : on || (why && !list.lines.length)
            ? ''
            : ask('askhead', HEAD.name, 'Class head. She holds the list', sim.whyAskHead()) +
              Object.entries(SIGNERS)
                .map(([id, x]) =>
                  ask(
                    `askfriend:${id}`,
                    x.name,
                    signs.burnt[id]
                      ? 'Was caught because of you'
                      : signs.owed[id]
                        ? 'Owes you one: you signed for them'
                        : 'Can sign for you in class',
                    sim.whyAskFriend(id),
                  ),
                )
                .join('')
      }
      <div class="chat">${list.lines.map(([who, text, name]) => `<p class="${who}">${name ? `<small>${esc(name)}</small>` : ''}${esc(text)}</p>`).join('')}</div>`,
    foot:
      list.wants && !why
        ? `<div class="answer"><button class="choice" data-do="payhead:1" ${sim.s.cash < headCost ? 'disabled' : ''}>${REGISTER.pay}<small>${money(headCost)}</small></button><button class="choice" data-do="payhead:">${REGISTER.dontPay}</button></div>`
        : '',
  };
}

const next = () => {
  const r = g.sim.classCard?.result;
  if (r?.good === true) g.beep(659, 880);
  if (r?.good === false) g.beep(220);
  g.open('lecture');
  g.save();
};
const answer = v => {
  g.sim.answerClass(v);
  next();
};
const asked = () => {
  g.samePlace('phone');
  g.save();
};
// On a laptop you can type the number at once. On a phone the keyboard would hide the question.
export const classroomStarts = { lecture: () => innerWidth > 760 && $('sum')?.focus() };
export const classroomClicks = {
  classmode(mode) {
    g.sim.classMode(mode);
    g.close();
    g.sitInClass();
  },
  inclass: v => answer(+v),
  classsum() {
    const text = $('sum').value.replace(/[\s,.]/g, '');
    if (/^-?\d+$/.test(text)) answer(+text);
    else $('sum').focus();
  },
  classorder(v) {
    const i = +v;
    order = order.includes(i) ? order.filter(x => x !== i) : [...order, i];
    if (order.length === g.sim.classCard.mix.length) answer(order);
    else g.open('lecture');
  },
  classon() {
    g.sim.endCard();
    g.close();
    g.sitInClass();
    g.save();
  },
  askhead() {
    g.sim.askHead();
    asked();
  },
  askfriend(id) {
    g.sim.askFriend(id);
    asked();
  },
  payhead(pay) {
    g.sim.payHead(!!pay);
    asked();
  },
};
