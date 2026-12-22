// The School app: today, your marks, lessons to catch up on, and the people you know there.
import { WEEK, money } from '../sim.js';
import { SCHOOLS, CLASSMATES } from '../schools.js';
import { g, balance } from './state.js';
import { esc, line, face, fxChips } from './parts.js';

const TABS = { '': 'Today', marks: 'Marks', lessons: 'Catch up', friends: 'People' };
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
        p = sim.planOf(d),
        did = c.days[d] || (d === sim.day && sim.s.today.class ? 'here' : ''),
        [label, tone] = STATE[did] || [c.leave === d ? 'Free' : d === sim.day ? 'Today' : p?.exam ? 'Exam' : '', ''];
      return `<div class="${tone}${d === sim.day ? ' now' : ''}"><small>${WEEK[i].slice(0, 3)}</small><b>${p ? p.course.short : 'No class'}</b><small>${label || '&nbsp;'}</small></div>`;
    })
    .join('')}</div>`;
}
const examsText = sim => {
  const days = sim.examsFrom - sim.day;
  return days > 0 ? `In ${days} day${days > 1 ? 's' : ''}` : 'This week';
};

// The marks of a semester, one line for each course. Also used in the window with the results.
const mark = (v, max) => `<td>${v === null ? '<i>-</i>' : v}<small>/${max}</small></td>`;
export function markTable(marks) {
  const B = balance.semester;
  return `<table class="marks"><thead><tr><th>Course</th><th>Class</th><th>CA</th><th>Exam</th><th>All</th></tr></thead><tbody>${marks
    .map(
      m =>
        `<tr><th>${esc(m.name)}<span class="register">${m.register
          .map(
            x =>
              `<i class="${STATE[x]?.[1] || ''}" title="${STATE[x]?.[0] || 'Still to come'}">${{ here: '✓', missed: '✗', leave: 'F' }[x] || '·'}</i>`,
          )
          .join(
            '',
          )}</span></th>${mark(m.present, B.presentMarks)}${mark(m.ca, B.caMarks)}${mark(m.exam, B.examMarks)}<td class="${m.exam === null ? '' : m.total >= B.passMark ? 'yes' : 'nope'}"><b>${m.total}</b></td></tr>`,
    )
    .join('')}</tbody></table>`;
}

const PAGES = {
  '': sim => {
    const c = sim.s.school,
      S = balance.school,
      place = SCHOOLS[sim.s.campus.place],
      h = c.homework,
      open = !sim.whyHomework(),
      enrol = sim.toEnrol;
    return `<p class="none"><b>${place ? esc(place.name) : 'Your university'}</b>, semester ${sim.term.n}</p>
      ${enrol ? `<div class="acts one">${button('enrol', enrol === 'schools' ? 'Choose your university' : 'Choose your five courses', 'Before your next class')}</div>` : ''}
      <div class="ring" style="--p:${c.grade * 5}"><b>${c.grade.toFixed(1)}</b><small>out of 20</small></div>
      <p class="none">${c.grade >= S.passGrade ? 'You are passing.' : `You need ${S.passGrade} to pass.`}${c.fails ? ' You have one warning. One more bad semester and you lose your place.' : ''}</p>
      ${week(sim)}
      ${sim.day < sim.term.from ? `<p class="none">${sim.whenTermStarts}.</p>` : line('Exams', examsText(sim))}
      ${line('Classes missed this semester', sim.missedNow, sim.missedNow > 2)}
      ${line('Fees', c.paid ? 'Paid' : c.late ? `${money(sim.feesNow)}, late` : `${money(sim.feesNow)} by Friday`, c.late)}
      ${c.paid ? '' : `<div class="acts one">${button('payfees', 'Pay the fees now', 'From your phone', sim.whyFees())}</div>`}
      ${h ? line('Homework for Thursday', { '': 'To do', done: 'Given in', copied: 'Given in', none: 'Not done' }[h.state], h.state === 'none') : ''}
      ${open ? `<div class="acts">${button('act:homework', 'Do it now', '1 hour at your desk')}${button('copywork', 'Copy from Junior', 'Fast, but risky')}</div>` : ''}
      ${line("Dad's trust", Math.round(c.trust) + '%', c.trust < 25)}
      <div class="acts one">${button('leave', 'Ask for a free day', `${WEEK[(sim.leaveDay - 1) % 7]}. The register is signed for you`, sim.whyLeave())}</div>`;
  },
  marks: sim => {
    const c = sim.s.school,
      B = balance.semester;
    return `${markTable(sim.markSheet)}
      <p class="none">Each course has 100 marks. Being in class gives ${B.presentMarks}, the CA ${B.caMarks} and the exam ${B.examMarks}. A lecturer can give the CA on any day of class. If you are not there, you get 0. You need ${B.passMark} on average.</p>
      ${
        c.past.length
          ? `<h3>Before this semester</h3>${[...c.past]
              .reverse()
              .map(p => line(`Semester ${p.n}`, `${p.average} / 100`, p.average < B.passMark))
              .join('')}`
          : ''
      }
      ${line('Letters to your parents', c.notices || 0, c.notices)}${line('Warnings', `${c.fails} of ${balance.school.failsAllowed}`, c.fails)}`;
  },
  lessons: sim => {
    const c = sim.s.school,
      gaps = sim.gaps,
      known = Object.keys(c.known).map(d => sim.planOf(+d));
    return `<p class="none">${gaps.length ? 'The exams will ask about these. Without notes you can only guess.' : 'You understand every lesson so far.'}</p>
      ${gaps
        .map(
          x =>
            `<div class="group"><span><b>${esc(x.title)}</b><small>${x.subject}, ${WEEK[(x.day - 1) % 7]}. ${x.notes ? 'Now study at your desk.' : 'You do not have the notes.'}</small></span>${
              x.notes
                ? `<button data-do="act:study" ${sim.why('study') ? 'disabled' : ''}>${sim.why('study') || 'Study it'}</button>`
                : `<button data-do="notes:${x.day}" ${sim.whyNotes(x.day) ? 'disabled' : ''}>${sim.whyNotes(x.day) || `Get notes, ${money(balance.school.notesCost)}`}</button>`
            }</div>`,
        )
        .join('')}
      ${known.length ? `<h3>You know these</h3>${known.map(p => `<div class="lesson"><b>${esc(p.lesson.title)}</b> <small>${p.course.name}</small><p>${esc(p.lesson.teach)}</p></div>`).join('')}` : ''}
      <p class="none">A lecturer can also explain a missed lesson. Go and see them at school.</p>`;
  },
  friends: sim => {
    const c = sim.s.campus,
      C = balance.campus;
    return `${c.said ? `<p class="says">${esc(c.said.by)}: ${esc(c.said.text)}</p><p class="notes">${fxChips(c.said.fx)}</p>` : ''}
      <h3>Build with a classmate</h3><p class="none">Go to class and say hello to know them better. They work for you every evening from ${C.matesFrom}:00, but not during exams. They get no pay, they get a part of your company. You can have ${C.maxMates}.</p>
      ${Object.entries(CLASSMATES)
        .map(([id, x]) => {
          const M = C.mates[id],
            why = sim.whyMate(id),
            warm = Math.min(M.warm, c.warm[id] || 0),
            mine = c.mates.includes(id);
          return `<div class="group">${face(x.name)}<span><b>${esc(x.name)}</b><small>${esc(x.role)}. ${esc(mine || !warm ? x.about : `"${x.ask}"`)}</small>${mine ? '' : `<div class="bar" role="img" aria-label="You know them ${warm} out of ${M.warm}"><i style="width:${(warm / M.warm) * 100}%"></i></div>`}</span><button data-do="mate:${id}" ${why ? 'disabled' : ''}>${esc(why || `Join, for ${M.own}%`)}</button></div>`;
        })
        .join('')}
      <h3>Ask for a favour</h3>${line('School points', c.points)}
      <p class="none">You get points in class, from a good CA and when you pass a course. Each favour works once a semester.</p>
      ${sim.favours
        .map(f => {
          const why = sim.whyFavour(f.id);
          return `<div class="group"><span><b>${esc(f.label)}</b><small>${esc(f.by)}, ${esc(f.from[0].toLowerCase() + f.from.slice(1))}</small><p class="notes">${fxChips(f.fx)}</p></span><button data-do="favour:${f.id}" ${why ? 'disabled' : ''}>${esc(why || `${f.cost} points`)}</button></div>`;
        })
        .join('')}`;
  },
};

export function schoolPage(sim, tab) {
  const c = sim.s.school;
  if (!c) return { title: 'School', body: '<p class="none">This save is from before school was added.</p>' };
  if (c.out)
    return {
      title: 'School',
      body: `<p class="none">You are not registered any more. The school kept your marks, so you can come back.</p><div class="acts one">${button('register', 'Register again', money(sim.backCost), sim.whyBack())}</div>`,
    };
  return {
    title: 'School',
    body: `<nav class="tabs four">${Object.entries(TABS)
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
    if (tab !== 'friends') g.sim.s.campus.said = null;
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
  favour(id) {
    g.sim.askFavour(id);
    g.open('phone');
    g.save();
  },
  mate(id) {
    g.sim.addMate(id);
    after();
  },
};
