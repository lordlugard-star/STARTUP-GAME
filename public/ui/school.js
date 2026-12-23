// The School app: today, your marks, lessons to catch up on, and the people you know there.
import { WEEK, money } from '../sim.js';
import { COURSES, SUBJECTS, BY_DOING } from '../lessons.js';
import { PRIDE } from '../family.js';
import { SCHOOLS, CLASSMATES } from '../schools.js';
import { g, balance } from './state.js';
import { esc, line, face, fxChips } from './parts.js';

const TABS = { '': 'Today', marks: 'Marks', lessons: 'Catch up', friends: 'People' };
const STATE = { here: ['Here', 'yes'], signed: ['Signed', 'yes'], missed: ['Missed', 'nope'], leave: ['Free', ''] };
const LIST = {
  signed: 'You signed it',
  asked: 'Somebody wrote your name',
  missed: 'It passed you. Ask for your name',
  out: 'You were crossed out',
};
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
        did = c.days[d] || '',
        [label, tone] = STATE[did] || [c.leave === d ? 'Free' : d === sim.day ? 'Today' : p?.exam ? 'Exam' : '', ''];
      return `<div class="${tone}${d === sim.day ? ' now' : ''}"><small>${WEEK[i].slice(0, 3)}</small><b>${p ? p.subject.short : 'No class'}</b><small>${label || '&nbsp;'}</small></div>`;
    })
    .join('')}</div>`;
}
// The whole semester: which subject on which day, with whom.
const timetable = sim =>
  sim.term.chosen
    ? `<h3>Your timetable</h3><table class="table"><tbody>${WEEK.slice(0, 5)
        .map((name, i) => {
          const x = SUBJECTS[sim.term.subjects[i]];
          return `<tr class="${sim.weekday === i ? 'now' : ''}"><th>${name}</th><td>${x ? `<b>${esc(x.name)}</b><small>${esc(x.by)}</small>` : 'Free for your startup'}</td></tr>`;
        })
        .join(
          '',
        )}</tbody></table><p class="none">Every day from ${balance.school.classFromHour}:00, come before ${balance.school.classUntilHour}:00. Classes from day ${sim.term.from} to ${sim.examsFrom - 3}, exams from day ${sim.examsFrom}, one a day in the same order.</p>`
    : '';
const examsText = sim => {
  const days = sim.examsFrom - sim.day;
  return days > 0 ? `In ${days} day${days > 1 ? 's' : ''}` : 'This week';
};

// The marks of a semester, one line for each subject. Also used in the window with the results.
const mark = (v, max) => `<td>${v === null ? '<i>-</i>' : v}<small>/${max}</small></td>`;
export function markTable(marks) {
  const B = balance.semester;
  return `<table class="marks"><thead><tr><th>Subject</th><th>Class</th><th>CA</th><th>Exam</th><th>All</th></tr></thead><tbody>${marks
    .map(
      m =>
        `<tr><th>${esc(m.name)}<span class="register">${m.register
          .map(
            x =>
              `<i class="${STATE[x]?.[1] || ''}" title="${STATE[x]?.[0] || 'Still to come'}">${{ here: '✓', signed: '✓', missed: '✗', leave: 'F' }[x] || '·'}</i>`,
          )
          .join(
            '',
          )}</span></th>${mark(m.present, B.presentMarks)}${mark(m.ca, B.caMarks)}${mark(m.exam, B.examMarks)}<td class="${m.exam === null ? '' : m.total >= B.passMark ? 'yes' : 'nope'}"><b>${m.total}</b></td></tr>`,
    )
    .join('')}</tbody></table>`;
}

// How proud Dad is, and what that is worth.
const dad = sim => {
  const { extraChance } = balance.family,
    often = Math.round(1 / extraChance[sim.pride]);
  return `${line("Dad's trust", Math.round(sim.s.school.trust) + '%', sim.s.school.trust < 25)}${line('Dad today', PRIDE[sim.pride].name, sim.pride < 2)}${line('He sends every Sunday', money(sim.weeklyMoney), !sim.weeklyMoney)}
    <p class="none">${sim.weeklyMoney ? `And a surprise about every ${often} days. The prouder he is, the more and the more often.` : 'Pay your fees, get good marks and answer the phone, and he starts to send again.'}</p>`;
};

// The other way: no class today, and the whole day for your startup.
const skipText = sim =>
  sim.rawDay
    ? `<p class="none">No class for you today. You work ${Math.round(balance.semester.rawWork * 100)}% faster at your desk, and learn faster by doing.</p>`
    : '';

// What you are good at. How it came, by class or by work, makes no difference.
function skills(sim) {
  const max = balance.campus.skillMax,
    mine = Object.keys(SUBJECTS).filter(id => sim.skillIn(id) || (sim.term.chosen && sim.term.subjects.includes(id))),
    byWork = Object.entries(BY_DOING).map(([id, work]) => `${SUBJECTS[id].name} by ${work}`);
  return `<h3>What you are good at</h3><p class="none">It helps your startup for good. You learn in class, or without it: ${esc(byWork.join(', '))}.</p>${mine
    .sort((a, b) => sim.skillIn(b) - sim.skillIn(a))
    .map(id => {
      const n = sim.skillIn(id),
        fit = sim.fitOf(id);
      return `<div class="skill"><b>${esc(SUBJECTS[id].name)}</b><small>${n} of ${max}</small><div class="bar" role="img" aria-label="${n} out of ${max}"><i style="width:${(n / max) * 100}%"></i></div><small>${n ? 'Now' : 'At best'}: ${esc(sim.skillText(id, n || max))}</small>${fit ? `<span class="fits">Fits your startup. ${esc(fit)}.</span>` : ''}</div>`;
    })
    .join('')}`;
}

const PAGES = {
  '': sim => {
    const c = sim.s.school,
      S = balance.school,
      place = SCHOOLS[sim.s.campus.place],
      h = c.homework,
      open = !sim.whyHomework(),
      enrol = sim.toEnrol;
    return `<p class="none"><b>${place ? esc(place.name) : 'Your university'}</b>, ${sim.term.chosen ? `${esc(COURSES[sim.term.course].name)}, ` : ''}semester ${sim.term.n}</p>
      ${enrol ? `<div class="acts one">${button('enrol', { schools: 'Choose your university', courses: 'Choose what you study', subjects: 'Choose your extra subjects' }[enrol], 'Before your next class')}</div>` : ''}
      <div class="ring" style="--p:${c.grade * 5}"><b>${c.grade.toFixed(1)}</b><small>out of 20</small></div>
      <p class="none">${c.grade >= S.passGrade ? 'You are passing.' : `You need ${S.passGrade} to pass.`}${c.fails ? ' You have one warning. One more bad semester and you lose your place.' : ''}</p>
      ${week(sim)}
      ${sim.day < sim.term.from ? `<p class="none">${sim.whenTermStarts}.</p>` : line('Exams', examsText(sim))}
      ${skipText(sim)}
      ${sim.plan && !sim.plan.exam ? `<div class="acts one">${button('app:register', 'The register of today', LIST[sim.s.list.state] || 'Your name is not on it yet')}</div>` : ''}
      ${timetable(sim)}
      ${line('Classes missed this semester', sim.missedNow, sim.missedNow > 2)}
      ${line('Fees', c.paid ? 'Paid' : c.late ? `${money(sim.feesNow)}, late` : `${money(sim.feesNow)} by Friday`, c.late)}
      ${c.paid ? '' : `<div class="acts one">${button('payfees', 'Pay the fees now', 'From your phone', sim.whyFees())}</div>`}
      ${h ? line('Homework for Thursday', { '': 'To do', done: 'Given in', copied: 'Given in', none: 'Not done' }[h.state], h.state === 'none') : ''}
      ${open ? `<div class="acts">${button('act:homework', 'Do it now', '1 hour at your desk')}${button('copywork', 'Copy from Junior', 'Fast, but risky')}</div>` : ''}
      ${dad(sim)}
      <div class="acts one">${button('leave', 'Ask for a free day', `${WEEK[(sim.leaveDay - 1) % 7]}. The register is signed for you`, sim.whyLeave())}</div>`;
  },
  marks: sim => {
    const c = sim.s.school,
      B = balance.semester;
    return `${markTable(sim.markSheet)}
      <p class="none">Each subject has 100 marks. Being in class gives ${B.presentMarks}, the CA ${B.caMarks} and the exam ${B.examMarks}. A lecturer can give the CA on any day of class. If you are not there, you get 0. You need ${B.passMark} on average.</p>
      ${skills(sim)}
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
      ${known.length ? `<h3>You know these</h3>${known.map(p => `<div class="lesson"><b>${esc(p.lesson.title)}</b> <small>${p.subject.name}</small><p>${esc(p.lesson.teach)}</p></div>`).join('')}` : ''}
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
          return `<div class="group">${face(x.name)}<span><b>${esc(x.name)}</b><small>${esc(x.role)}. ${esc(mine || !warm ? x.about : `"${x.ask}"`)}</small>${mine ? '' : `<div class="bar" role="img" aria-label="You know them ${warm} out of ${M.warm}"><i style="width:${(warm / M.warm) * 100}%"></i></div>`}</span><button data-do="mate:${id}" ${why ? 'disabled' : ''}>${esc(why || (sim.partOf(id) ? `Join, for ${M.own}%` : 'Come back'))}</button></div>`;
        })
        .join('')}
      <h3>Ask for a favour</h3>${line('School points', c.points)}
      <p class="none">You get points in class, from a good CA and when you pass a subject. Each favour works once a semester.</p>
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
      body: `<p class="none">You are not registered any more. The whole day is yours: you work ${Math.round(balance.semester.rawWork * 100)}% faster on weekdays and learn by doing. The school kept your marks, so you can come back if you want.</p>${skills(sim)}<div class="acts one">${button('register', 'Register again', money(sim.backCost), sim.whyBack())}</div>${dad(sim)}`,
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
