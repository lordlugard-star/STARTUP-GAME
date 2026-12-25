// The team chat on your phone: the chat, the page that says who is here and on what, and a page for each person.
// People write by themselves, also while you look: the clock goes on in here, see chatTick.
import { SAY } from '../teamwork.js';
import { STUCK_SAY } from '../team-life.js';
import { g } from './state.js';
import { esc, face, when, clock, ROLE } from './parts.js';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  MARK = { in: ['✓', 'here'], late: ['late', 'came late'], off: ['–', 'day off'] };
export const unreadTeam = s => s.chat.filter(m => !m.read).length;

export function teamPage(sim, at) {
  return at === 'today' ? today(sim) : sim.person(+at) ? person(sim, sim.person(+at)) : chat(sim);
}

/* ---- the chat ---- */
const button = (act, label, small, why) =>
  `<button data-do="${act}" ${why ? 'disabled' : ''}>${esc(label)}${why || small ? `<small>${esc(why || small)}</small>` : ''}</button>`;
const choice = (act, label, hint, why) =>
  `<button class="choice" data-do="${act}" ${why ? 'disabled' : ''}>${esc(label)}${why || hint ? `<small>${esc(why || hint)}</small>` : ''}</button>`;

function message(sim, m, before) {
  if (!m.who) return `<p class="note">${esc(m.text)}</p>`;
  if (m.as === 'sign')
    return `<p class="sign-in"><b>${esc(m.name)}</b> <small>${when(sim, m.t)}</small><span>${esc(m.text)}</span></p>`;
  const me = m.who === 'me',
    same = before?.who === m.who && !before.as;
  return `<div class="msg${me ? ' me' : ''}">${same || me ? '' : face(m.name)}<div>${same ? '' : `<b>${me ? 'You' : esc(m.name)}</b> <small>${when(sim, m.t)}</small>`}<p>${esc(m.text)}</p></div></div>`;
}
// What waits for your answer, or what you can say.
function answers(sim) {
  const s = sim.s,
    issue = sim.issueInfo,
    p = sim.stuckOne;
  if (issue) {
    const full = s.staff.length >= sim.officeInfo.maxStaff ? 'No free desk now. A bigger home has more' : '';
    return `<div class="answer"><small>They are waiting for you</small>${issue.choices.map((c, i) => choice(`answer:${i}`, sim.fillIn(c.label), c.hire && full ? full : c.hint)).join('')}</div>`;
  }
  if (sim.whyQuiet) return `<div class="answer"><p class="none">${esc(sim.whyQuiet)}</p></div>`;
  if (p) {
    const by = sim.helperFor(p)?.name;
    return `<div class="answer"><small>${esc(p.name)} is stuck and works slowly${by ? '. Somebody may help soon, or you do it' : ''}</small>${Object.entries(
      STUCK_SAY,
    )
      .filter(([how]) => how !== 'ask' || by)
      .map(([how, x]) => choice(`stucksay:${how}`, x.label.replace('{b}', by), x.hint, sim.whyStuckSay(how)))
      .join('')}</div>`;
  }
  return s.staff.length
    ? `<div class="answer acts">${Object.entries(SAY)
        .map(([k, x]) => button(`sayteam:${k}`, x.label, '', sim.whySay(k)))
        .join('')}</div>`
    : '';
}
function chat(sim) {
  const s = sim.s,
    { writing, here } = sim;
  sim.sawPage('app:work');
  return {
    title: '# team',
    body:
      (s.chat.map((m, i) => message(sim, m, s.chat[i - 1])).join('') ||
        '<p class="none">Nobody works for you yet. Hire someone from the Team app, and they will write here.</p>') +
      (writing ? `<p class="writes"><b>${esc(writing)}</b><i></i><i></i><i></i></p>` : ''),
    top: s.staff.length
      ? `<button class="who-today" data-do="teampage:today"><span><b>${here.length} of ${s.staff.length} here</b><small>${here.some(p => p.stuck) ? 'Somebody is stuck' : 'Who is here, and on what'}</small></span><em>Open the list</em></button>`
      : '',
    foot: answers(sim),
    end: true, // open at the newest message
  };
}

/* ---- the list of the day ---- */
const state = (sim, p) =>
  sim.isHere(p)
    ? p.stuck
      ? ['Stuck', 'nope']
      : ['Working', 'yes']
    : sim.restDay() || p.off === sim.day
      ? ['Day off', '']
      : p.signed
        ? ['Went home', '']
        : ['Not here yet', ''];
// How far somebody is with what they do.
const work = (sim, p) => {
  if (!p.task) return '<p class="none">They tell you what they do when they sign in.</p>';
  const part = Math.floor(sim.taskPart(p) * 100);
  return `<p>${esc(p.task.name[0].toUpperCase() + p.task.name.slice(1))}</p><div class="bar"><i style="width:${part}%"></i></div><small>${part}% done</small>`;
};
function today(sim) {
  return {
    title: 'Who is here',
    body:
      sim.s.staff
        .map(p => {
          const [now, tone] = state(sim, p);
          return `<button class="sheet" data-do="teampage:${p.id}">${face(p.name)}<span><b>${esc(p.name)}, ${ROLE[p.role][0].toLowerCase()}</b><small>${p.signed ? `Signed in at ${clock(p.signed % 1440)}` : 'Not signed in today'}</small>${work(sim, p)}</span><em class="chip ${tone}">${now}</em></button>`;
        })
        .join('') || '<p class="none">Nobody works for you now.</p>',
    back: 'app:work',
  };
}

/* ---- one person ---- */
function person(sim, p) {
  const [now, tone] = state(sim, p),
    problem = sim.problemOf(p);
  return {
    title: p.name,
    body: `<div class="card-of">${face(p.name)}<h3>${esc(p.name)}</h3><p>${ROLE[p.role][0]}, ${ROLE[p.role][1]}</p><em class="chip ${tone}">${now}</em></div>
      <h3>Works on</h3>${work(sim, p)}${problem ? `<p class="says">${esc(sim.fill(problem.text, p))}</p>` : ''}
      ${p.last ? `<h3>Finished last</h3><p>${esc(p.last.name[0].toUpperCase() + p.last.name.slice(1))}</p>` : ''}
      <h3>Today</h3><p>${p.done ? esc(sim.doneText(p.done)) : 'Nothing yet'}</p>${sim.workNote(p) ? `<p>${esc(sim.workNote(p))}</p>` : ''}
      ${p.week?.length ? `<h3>The last days</h3><div class="last-days">${p.week.map(({ day, how }) => `<span class="${how}" aria-label="${DAYS[(day - 1) % 7]}: ${MARK[how][1]}">${DAYS[(day - 1) % 7]}<b>${MARK[how][0]}</b></span>`).join('')}</div>` : ''}`,
    foot: `<div class="answer acts">${button(`askhow:${p.id}`, 'How is it going?', 'They answer in the chat', sim.whyTalk(p, 'how'))}${button(`praise:${p.id}`, 'Good work!', p.last ? 'For what they finished' : '', sim.whyTalk(p, 'praise'))}</div>`,
    back: 'teampage:today',
  };
}

/* ---- while you look ---- */
export const inTeamChat = () => g.modalOpen === 'phone' && g.ui.app === 'work';
let shown = {};
// Called a few times a second. Only what changed is drawn again, so a tap is never lost.
export function chatTick() {
  if (!inTeamChat()) return;
  const page = teamPage(g.sim, g.ui.person),
    screen = document.querySelector('#modal .screen'),
    time = document.querySelector('#modal .status b'),
    now = clock(g.sim.minuteOfDay);
  if (!screen) return;
  if (shown.screen !== screen) shown = { screen, body: page.body, top: page.top, foot: page.foot };
  if (time.textContent !== now) time.textContent = now;
  // At the newest message you stay there, also when the buttons below get higher. If you scrolled up to read, nothing moves.
  const atEnd = page.end && screen.scrollHeight - screen.scrollTop - screen.clientHeight < 60;
  for (const part of ['top', 'foot'])
    if (shown[part] !== page[part]) {
      document.querySelector(`#modal .page-${part}`).innerHTML = shown[part] = page[part];
    }
  if (shown.body !== page.body) {
    screen.innerHTML = shown.body = page.body;
  }
  if (atEnd) screen.scrollTop = screen.scrollHeight;
}

const again = () => {
  g.open('phone');
  g.save();
};
const toChat = () => {
  g.ui = { app: 'work', person: '' };
  again();
};
export const teamChatClicks = {
  answer(i) {
    const hires = g.sim.issueInfo?.choices[+i]?.hire;
    g.sim.answerIssue(+i);
    if (!hires) return again();
    g.save();
    g.open('team');
  },
  sayteam(kind) {
    g.sim.sayToTeam(kind);
    again();
  },
  stucksay(how) {
    g.sim.answerStuck(how);
    again();
  },
  teampage(at) {
    g.ui = { app: 'work', person: at };
    again();
  },
  askhow(id) {
    g.sim.askHow(+id);
    toChat();
  },
  praise(id) {
    g.sim.praise(+id);
    toChat();
  },
};
