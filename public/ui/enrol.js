// Choosing your university, your course, and the subjects you add to it.
import { COURSES, SUBJECTS } from '../lessons.js';
import { SCHOOLS, KINDS } from '../schools.js';
import { g, balance } from './state.js';
import { esc } from './parts.js';

const schoolCard = id => {
  const x = SCHOOLS[id];
  return `<button data-do="enrolat:${id}" class="path ${balance.schools[id].kind}"><b>${esc(x.name)}</b><span>${esc(x.line)}</span><small class="plus">${esc(x.good)}</small><small class="minus">${esc(x.bad)}</small></button>`;
};
const schools = () =>
  `<h2>Where do you study?</h2><p>It changes who you meet and what school can do for your startup.</p><button class="choice spin" data-do="enrolat:any">I cannot decide<small>Surprise me with one of the six</small></button>${Object.entries(
    KINDS,
  )
    .map(
      ([kind, [name, about]]) =>
        `<h3>${name}</h3><p>${esc(about)}</p><div class="paths">${Object.keys(SCHOOLS)
          .filter(id => balance.schools[id].kind === kind)
          .map(schoolCard)
          .join('')}</div>`,
    )
    .join(
      '',
    )}<div class="foot"><button class="quiet" data-do="${g.started ? 'close' : 'paths'}">${g.started ? 'Not now' : 'Back'}</button></div>`;

const names = ids => ids.map(id => SUBJECTS[id].name).join(', ');
const courseCard = id => {
  const x = COURSES[id],
    fits = [...x.core, ...x.options].filter(s => g.sim.fitOf(s));
  return `<button data-do="course:${id}"><b>${esc(x.name)}</b><span>${esc(x.line)}</span><small>${esc(names(x.core))}</small>${fits.length ? `<span class="fits">Fits your startup: ${esc(names(fits))}</span>` : ''}</button>`;
};
// A subject: who teaches it, and what it can do for your startup. tap: you can add it or take it away.
const subjectCard = (id, tap) => {
  const x = SUBJECTS[id],
    sim = g.sim,
    max = balance.campus.skillMax,
    skill = sim.skillIn(id),
    fit = sim.fitOf(id),
    on = g.extra.includes(id),
    full = !on && g.extra.length >= balance.semester.extraMax,
    text = `<b>${esc(x.name)}</b><small>${esc(x.by)}${skill ? `. You have ${skill} of ${max}` : ''}</small><span class="gives">${skill < max ? 'At best: ' : ''}${esc(sim.skillText(id, max))}</span>${fit ? `<span class="fits">Fits your startup. ${esc(fit)}.</span>` : ''}`;
  return tap
    ? `<button data-do="extra:${id}" aria-pressed="${on}" ${full ? 'disabled' : ''}>${text}</button>`
    : `<div>${text}</div>`;
};

export const enrolWindows = {
  uni: schools, // on the opening screens
  schools, // during the game, for saves from before you could choose
  courses: () =>
    `<h2>What do you study?</h2><p>One course. Each has its own subjects, and you add a few that match. ${g.sim.idea ? `Subjects that fit ${esc(g.sim.idea.short)} help twice as much.` : 'Later, the subjects that fit your startup help twice as much.'}</p>${[
      ...new Set(Object.values(COURSES).map(x => x.faculty)),
    ]
      .map(
        name =>
          `<h3>${name}</h3><div class="courses">${Object.keys(COURSES)
            .filter(id => COURSES[id].faculty === name)
            .map(courseCard)
            .join('')}</div>`,
      )
      .join('')}<div class="foot"><button class="quiet" data-do="close">Not now</button></div>`,
  subjects: () => {
    const x = COURSES[g.course],
      { extraMin, extraMax } = balance.semester,
      why = g.sim.whyCourse(g.course, g.extra);
    return `<h2>${esc(x.name)}</h2><p>${esc(x.line)}</p><h3>In this course</h3><div class="courses">${x.core
      .map(id => subjectCard(id))
      .join(
        '',
      )}</div><h3>Add ${extraMin} or ${extraMax}</h3><p>With ${extraMin} you have one more day a week for your startup.</p><div class="courses">${x.options
      .map(id => subjectCard(id, true))
      .join(
        '',
      )}</div><div class="foot"><button class="quiet" data-do="courses">Other courses</button><button class="go" data-do="signup" ${why ? 'disabled' : ''}>${why || 'Sign me up'}</button></div>`;
  },
};

// Opens the window that is still missing. then: go to class afterwards.
export function enrol(then = false) {
  g.toClass = then;
  g.open(g.sim.toEnrol);
}
export const enrolClicks = {
  enrol: () => enrol(),
  courses: () => g.open('courses'),
  uni: () => g.open('uni'),
  enrolat(id) {
    const all = Object.keys(SCHOOLS),
      pick = id === 'any' ? all[Math.floor(Math.random() * all.length)] : id;
    if (!g.started) {
      g.uniPick = pick;
      return g.open('start');
    }
    g.sim.chooseSchool(pick);
    g.save();
    if (g.sim.toEnrol) enrol(g.toClass);
    else this.enrolled();
  },
  course(id) {
    g.course = id;
    g.extra = [];
    g.open('subjects');
  },
  extra(id) {
    g.extra = g.extra.includes(id) ? g.extra.filter(x => x !== id) : [...g.extra, id];
    const box = document.getElementById('modal'),
      y = box.scrollTop;
    g.open('subjects');
    box.scrollTop = y;
  },
  signup() {
    g.sim.chooseCourse(g.course, g.extra);
    this.enrolled();
  },
  enrolled() {
    g.close();
    g.save();
    if (g.toClass) g.act('class');
    g.toClass = false;
  },
};
