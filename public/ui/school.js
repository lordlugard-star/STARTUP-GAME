// The School app: marks, lessons you missed, homework, free days and paying the fees.
import { WEEK, money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, line } from './parts.js';

const TABS = { '': 'Today', lessons: 'Lessons', results: 'Results' };
const STATE = { here: ['Here', 'yes'], missed: ['Missed', 'nope'], leave: ['Free', ''] };
const button = (act, label, note, why) =>
  `<button data-do="${act}" ${why ? 'disabled' : ''}>${label}<small>${esc(why || note)}</small></button>`;

// Monday to Friday of this week: what you did, and what is still coming.
function week(sim) {
  const c = sim.s.school,
    monday = sim.day - sim.weekday;
  return `<div class="week">${[0, 1, 2, 3, 4]
    .map(i => {
      const d = monday + i,
        did = c.days[d] || (d === sim.day && sim.s.today.class ? 'here' : ''),
        [label, tone] = STATE[did] || [c.leave === d ? 'Free' : d === sim.day ? 'Today' : '', ''],
        what = sim.lessonOf(d)?.subject || (sim.isExam(d) ? 'Exam' : 'Test');
      return `<div class="${tone}${d === sim.day ? ' now' : ''}"><small>${WEEK[i].slice(0, 3)}</small><b>${what}</b><small>${label || '&nbsp;'}</small></div>`;
    })
    .join('')}</div>`;
}

const PAGES = {
  '': sim => {
    const s = sim.s,
      c = s.school,
      S = balance.school,
      left = sim.nextExam - sim.day,
      h = c.homework,
      open = !sim.whyHomework();
    return `<div class="ring" style="--p:${c.grade * 5}"><b>${c.grade.toFixed(1)}</b><small>out of 20</small></div>
      <p class="none">${c.grade >= S.passGrade ? 'You are passing.' : `You need ${S.passGrade} to pass.`}${c.fails ? ' You have one warning. One more bad exam and you lose your place.' : ''}</p>
      ${week(sim)}
      ${line('Next exam', left ? `Friday, in ${left} day${left > 1 ? 's' : ''}` : 'Today')}
      ${line('Classes missed before the exam', `${sim.missedNow} of ${S.barredAfter}`, sim.missedNow >= S.barredAfter - 1)}
      ${sim.barred ? `<p class="warn">You missed ${sim.missedNow} classes, so you cannot sit this exam.</p>` : ''}
      ${line('Fees', c.paid ? 'Paid' : c.late ? `${money(sim.feesNow)}, late` : `${money(sim.feesNow)} by Friday`, c.late)}
      ${c.paid ? '' : `<div class="acts one">${button('payfees', 'Pay the fees now', 'From your phone', sim.whyFees())}</div>`}
      ${h ? line('Homework for Thursday', { '': 'To do', done: 'Given in', copied: 'Given in', none: 'Not done' }[h.state], h.state === 'none') : ''}
      ${open ? `<div class="acts">${button('act:homework', 'Do it now', '1 hour at your desk')}${button('copywork', 'Copy from Junior', 'Fast, but risky')}</div>` : ''}
      ${line("Dad's trust", Math.round(c.trust) + '%', c.trust < 25)}
      <div class="acts one">${button('leave', 'Ask for a free day', `${WEEK[(sim.leaveDay - 1) % 7]}. It will not count as missed`, sim.whyLeave())}</div>`;
  },
  lessons: sim => {
    const c = sim.s.school,
      gaps = sim.gaps,
      known = Object.keys(c.known)
        .filter(d => +d >= sim.periodStart)
        .map(d => sim.lessonOf(+d));
    return `<p class="none">${gaps.length ? 'The Friday test will ask about these. Without notes you can only guess.' : 'You understand every lesson so far.'}</p>
      ${gaps
        .map(
          x =>
            `<div class="group"><span><b>${esc(x.title)}</b><small>${x.subject}, ${WEEK[(x.day - 1) % 7]}. ${x.notes ? 'Now study at your desk.' : 'You were not in class.'}</small></span>${
              x.notes
                ? `<button data-do="act:study" ${sim.why('study') ? 'disabled' : ''}>${sim.why('study') || 'Study it'}</button>`
                : `<button data-do="notes:${x.day}" ${sim.whyNotes(x.day) ? 'disabled' : ''}>${sim.whyNotes(x.day) || `Get notes, ${money(balance.school.notesCost)}`}</button>`
            }</div>`,
        )
        .join('')}
      ${known.length ? `<h3>You know these</h3>${known.map(x => `<div class="lesson"><b>${esc(x.title)}</b> <small>${x.subject}</small><p>${esc(x.teach)}</p></div>`).join('')}` : ''}
      <p class="none">Mr Ndi can also explain a missed lesson. Go and see him at school.</p>`;
  },
  results: sim => {
    const c = sim.s.school;
    return (
      [...c.results]
        .reverse()
        .map(r =>
          line(`${r.exam ? 'Exam' : 'Test'}, day ${r.day}`, `${r.mark} / 20`, r.mark < balance.school.passGrade),
        )
        .join('') +
        line('Letters to your parents', c.notices || 0, c.notices) +
        line('Warnings', `${c.fails} of ${balance.school.failsAllowed}`, c.fails) ||
      '<p class="none">No marks yet. The first test is on Friday.</p>'
    );
  },
};

export function schoolPage(sim, tab) {
  const c = sim.s.school;
  if (!c) return { title: 'School', body: '<p class="none">This save is from before school was added.</p>' };
  if (c.out)
    return {
      title: 'School',
      body: `<p class="none">You are not registered any more. The school kept your marks, so you can come back.</p><div class="acts one">${button('register', 'Register again', money(balance.school.backCost), sim.whyBack())}</div>`,
    };
  return {
    title: 'School',
    body: `<nav class="tabs">${Object.entries(TABS)
      .map(
        ([id, l]) =>
          `<button data-do="school:${id}" class="${id === tab ? 'on' : ''}" aria-pressed="${id === tab}">${l}${id === 'lessons' && sim.gaps.length ? `<em>${sim.gaps.length}</em>` : ''}</button>`,
      )
      .join('')}</nav>${(PAGES[tab] || PAGES[''])(sim)}`,
  };
}

const after = () => {
  g.samePlace('phone');
  g.save();
};
export const schoolClicks = {
  school(tab) {
    g.ui = { app: 'school', person: tab };
    g.open('phone');
  },
  payfees() {
    g.sim.payFees();
    after();
  },
  copywork() {
    g.sim.copyHomework();
    after();
  },
  leave() {
    g.sim.askLeave();
    after();
  },
  notes(day) {
    g.sim.getNotes(+day);
    after();
  },
  register() {
    g.sim.registerAgain();
    after();
  },
};
