// University: your school and courses, the register, CAs, exams, school points, favours and classmates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { COURSES } from '../public/lessons.js';
import { SCHOOLS, CLASSMATES, KINDS } from '../public/schools.js';
import { INTERIORS } from '../public/interiors.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PICKED = ['computing', 'maths', 'marketing', 'physics', 'economics'];
// A student on day 1 with a school, five courses and a product.
const student = (school = 'kolemba', seed = 7) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool(school);
  sim.chooseCourses(PICKED);
  sim.chooseIdea('chat');
  sim.addPoints(60);
  sim.s.cash = 90000;
  sim.payFees();
  return sim;
};
// Lives until this day at 7:30. attend(day) says whether to go to class. write(paper) gives the right answers.
function live(sim, day, attend = () => true, write = p => p.questions.length) {
  const s = sim.s,
    until = (day - 1) * 1440 + 450;
  while (s.t < until && !s.over) {
    for (const k in s.needs) s.needs[k] = 90;
    s.cash = Math.max(s.cash, 90000);
    s.news = [];
    s.moment = s.pendingEvent = s.ringing = null;
    if (!sim.why('class') && attend(sim.day)) {
      const paper = sim.paper;
      if (paper) sim.markPaper(write(paper));
      sim.classDone();
      s.today.class = 1;
    }
    sim.step(30);
  }
  return sim;
}

test('every school, course and classmate has its words, its numbers and its place', () => {
  assert.deepEqual(
    Object.keys(SCHOOLS).sort(),
    Object.keys(balance.schools)
      .filter(k => k !== 'note')
      .sort(),
  );
  for (const [id, x] of Object.entries(SCHOOLS)) {
    assert.ok(KINDS[balance.schools[id].kind], id);
    assert.ok(balance.schools[id].favour && x.favour.text && x.look, id);
  }
  for (const id of Object.keys(COURSES)) assert.ok(balance.campus.favours[id], id);
  const inClass = INTERIORS.school.staff.map(p => p.name);
  for (const [id, x] of Object.entries(CLASSMATES)) {
    assert.ok(balance.campus.mates[id], id);
    assert.ok(inClass.includes(x.name), `${x.name} is not in the lecture hall`);
  }
  const seats = INTERIORS.school.staff.map(p => p.seat).filter(Boolean);
  assert.equal(new Set(seats).size, seats.length, 'nobody shares a chair');
  assert.ok(!seats.includes('me') && seats.every(x => INTERIORS.school.chairs[x]));
});
test('you choose five different courses, one for each day', () => {
  const sim = new Sim(structuredClone(balance), null, dice(3));
  assert.equal(sim.toEnrol, 'schools');
  sim.chooseSchool('poly');
  sim.chooseSchool('ndara');
  assert.equal(sim.s.campus.place, 'poly', 'only once');
  assert.equal(sim.toEnrol, 'courses');
  sim.chooseCourses(['maths', 'maths', 'physics', 'economics', 'computing']);
  sim.chooseCourses(PICKED.slice(1));
  assert.ok(!sim.term.chosen);
  sim.chooseCourses(PICKED);
  assert.equal(sim.toEnrol, '');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(d => sim.planOf(d).id),
    PICKED,
  );
  assert.equal(sim.planOf(6), null);
  assert.ok(sim.planOf(15).exam && !sim.planOf(8).exam);
});
test('a CA is 30, an exam is 70, and a perfect semester is 100', () => {
  const sim = live(student(), 20);
  // The marks of the semester that ended on day 19 are kept.
  const [last] = sim.s.school.past;
  assert.equal(last.average, 100);
  for (const m of last.marks) assert.deepEqual([m.present + m.ca, m.exam, m.total], [30, 70, 100]);
  assert.equal(sim.term.n, 2);
  assert.equal(sim.toEnrol, 'courses');
  assert.ok(sim.s.campus.points > 30);
});
test('every course gives one CA in the two weeks, on a day nobody told you', () => {
  const days = new Set();
  for (let seed = 1; seed < 30; seed++) {
    const sim = student('kolemba', seed * 31),
      given = {};
    live(
      sim,
      15,
      () => true,
      p => {
        if (p.exam) return 0;
        given[p.course] = (given[p.course] || 0) + 1;
        days.add(sim.day);
        assert.ok(p.max === 20 && p.start);
        return 2;
      },
    );
    assert.deepEqual(Object.values(given), [1, 1, 1, 1, 1]);
  }
  assert.ok(days.size > 6 && !days.has(1), [...days].join());
});
test('the register: not coming costs marks, and never coming costs the exam', () => {
  // Always away on Tuesdays, and on the first Wednesday.
  const sim = live(student(), 15, d => d % 7 !== 2 && d !== 3),
    [, tuesday, wednesday, thursday] = sim.markSheet;
  assert.deepEqual([tuesday.present, tuesday.ca], [0, 0]);
  assert.deepEqual(tuesday.register, ['missed', 'missed']);
  assert.equal(wednesday.present, 5);
  assert.equal(thursday.present, 10);
  assert.equal(sim.missedNow, 3);
  live(sim, 16);
  assert.match(sim.why('class'), /never in Maths/i);
  live(sim, 19);
  assert.equal(sim.markSheet[1].exam, 0);
  assert.equal(sim.markSheet[2].exam, 70);
});
test('late at the big university: you sign, but you hear nothing', () => {
  const sim = student('kolemba');
  sim.step(4 * 60);
  assert.ok(sim.noSeat);
  sim.classDone(false, true);
  assert.equal(sim.s.school.days[1], 'here');
  assert.ok(!sim.s.school.known[1] && sim.s.school.notes[1]);
  const small = student('brighthill');
  small.step(4 * 60);
  assert.ok(!small.noSeat);
});
test('private schools: Dad pays more, trusts less, and gives less pocket money', () => {
  const trust = id => student(id).s.school.trust;
  assert.ok(trust('aurelia') < trust('kolemba'));
  const pocket = id => {
    const sim = live(student(id), 6);
    sim.step(18 * 60);
    return sim.s.news.find(n => n.id.startsWith('goodWeek'));
  };
  assert.ok(pocket('kolemba').money > 0);
  assert.equal(pocket('horizon').id, 'goodWeekNoMoney');
});
test('school points buy each favour once a semester', () => {
  const sim = student('ndara'),
    s = sim.s;
  assert.equal(sim.favours.length, 6);
  assert.match(sim.whyFavour('maths'), /points/);
  assert.ok(sim.whyFavour('accounting'), 'not one of your courses');
  s.campus.points = 100;
  const { cash } = s;
  sim.askFavour('maths');
  sim.askFavour('maths');
  assert.equal(s.cash, cash + balance.campus.favours.maths.cash);
  sim.askFavour('ndara');
  assert.equal(s.campus.points, 100 - balance.campus.favourCost - balance.campus.schoolFavourCost);
  live(sim, 23);
  assert.equal(sim.term.n, 2);
  assert.notEqual(sim.whyFavour('maths'), 'Next semester');
});
test('classmates join for a part of the company, work in the evening, and stop for exams', () => {
  const sim = student(),
    s = sim.s;
  s.cash = 1e6;
  assert.equal(sim.whyMate('steve'), 'Get to know them');
  sim.greet('Steve');
  sim.greet('Steve');
  assert.equal(s.campus.warm.steve, 1, 'one hello a day');
  sim.warmUp(10);
  s.school.grade = 8;
  assert.match(sim.whyMate('nadine'), /out of 20/);
  s.school.grade = 14;
  for (const id of ['nadine', 'steve', 'larissa', 'eric']) sim.addMate(id);
  assert.deepEqual(s.campus.mates, ['nadine', 'steve', 'larissa']);
  assert.equal(s.own, 100 - 5 - 3 - 4);
  const evenings = [];
  const on = sim.on;
  sim.on = (k, v) => (k === 'matesday' && evenings.push(sim.day), on?.call(sim, k, v));
  live(sim, 20);
  assert.ok(evenings.length >= 10, evenings.join());
  assert.ok(!evenings.some(d => d >= 15 && d <= 19), 'not in the week of the exams');
});
test('old saves: from before courses, and from before school', () => {
  const old = JSON.parse(JSON.stringify(live(student(), 9).s));
  delete old.campus;
  delete old.school.term;
  delete old.school.past;
  Object.assign(old.school, { days: { 1: 'here', 2: 'missed' }, known: { 1: 1 }, tests: [12], exams: 1 });
  const sim = new Sim(structuredClone(balance), old, dice(3));
  assert.equal(sim.toEnrol, 'schools');
  assert.equal(sim.weekday, 1);
  assert.ok(sim.term.from > sim.day && (sim.term.from - 1) % 7 === 0);
  assert.match(sim.why('class'), /starts on Monday/);
  assert.equal(sim.gaps.length, 0);
  live(sim, 40);
  assert.ok(sim.s.school.past.length && Number.isFinite(sim.s.school.grade));
  const before = new Sim(
    structuredClone(balance),
    JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url))),
    dice(3),
  );
  assert.equal(before.toEnrol, '');
  before.step(1440 * 3);
});
test('a course that is gone from the game is replaced in a save', () => {
  const old = JSON.parse(JSON.stringify(student().s));
  old.school.term.courses[2] = 'alchemy';
  old.campus.place = 'atlantis';
  const sim = new Sim(structuredClone(balance), old, dice(3));
  assert.equal(new Set(sim.term.courses).size, 5);
  assert.ok(sim.term.courses.every(id => COURSES[id]));
  assert.equal(sim.s.campus.place, null);
});
