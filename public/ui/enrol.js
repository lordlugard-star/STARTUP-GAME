// Choosing your university and your five courses.
import { COURSES } from '../lessons.js';
import { SCHOOLS, KINDS } from '../schools.js';
import { WEEK } from '../sim.js';
import { g, balance } from './state.js';
import { esc, fxChips } from './parts.js';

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

export const enrolWindows = {
  uni: schools, // on the opening screens
  schools, // during the game, for saves from before you could choose
  courses: () => {
    const picked = g.courses,
      why = g.sim.whyCourses(picked);
    return `<h2>Choose five courses</h2><p>One for each day, in the order you tap them. Every lecturer can also do something for your startup.</p><div class="courses">${Object.entries(
      COURSES,
    )
      .map(([id, x]) => {
        const at = picked.indexOf(id);
        return `<button data-do="course:${id}" aria-pressed="${at >= 0}" ${at < 0 && picked.length >= balance.semester.courses ? 'disabled' : ''}><b>${esc(x.name)}</b><em>${at < 0 ? '' : WEEK[at].slice(0, 3)}</em><small>${esc(x.by)}. ${esc(x.favour.label)}</small><span class="notes">${fxChips(balance.campus.favours[id], true)}</span></button>`;
      })
      .join(
        '',
      )}</div><div class="foot"><button class="quiet" data-do="close">Not now</button><button class="go" data-do="signup" ${why ? 'disabled' : ''}>${why || 'Sign me up'}</button></div>`;
  },
};

// Opens the window that is still missing. then: go to class afterwards.
export function enrol(then = false) {
  g.toClass = then;
  if (g.sim.toEnrol === 'courses') g.courses = [];
  g.open(g.sim.toEnrol);
}
export const enrolClicks = {
  enrol: () => enrol(),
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
    g.courses = g.courses.includes(id) ? g.courses.filter(x => x !== id) : [...g.courses, id];
    const box = document.getElementById('modal'),
      y = box.scrollTop;
    g.open('courses');
    box.scrollTop = y;
  },
  signup() {
    g.sim.chooseCourses(g.courses);
    this.enrolled();
  },
  enrolled() {
    g.close();
    g.save();
    if (g.toClass) g.act('class');
    g.toClass = false;
  },
};
