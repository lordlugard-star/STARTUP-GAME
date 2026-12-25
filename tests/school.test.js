// University: your school and courses, the register, CAs, exams, school points, favours and classmates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { COURSES, SUBJECTS, SKILLS, BY_DOING } from '../public/lessons.js';
import { IDEAS } from '../public/story.js';
import { SCHOOLS, CLASSMATES, KINDS } from '../public/schools.js';
import { INTERIORS } from '../public/interiors.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const COURSE = 'finance',
  EXTRA = ['management', 'data']; // after accounting, economics and maths

// A student on day 1 with a school, a course and a product.
const student = (school = 'kolemba', seed = 7) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool(school);
  sim.chooseCourse(COURSE, EXTRA);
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

test('every school, subject and classmate has its words, its numbers and its place', () => {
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
  for (const id of Object.keys(SUBJECTS)) assert.ok(balance.campus.favours[id], id);
  const inClass = INTERIORS.school.staff.map(p => p.name);
  for (const [id, x] of Object.entries(CLASSMATES)) {
    assert.ok(balance.campus.mates[id], id);
    assert.ok(inClass.includes(x.name), `${x.name} is not in the lecture hall`);
  }
  const seats = INTERIORS.school.staff.map(p => p.seat).filter(Boolean);
  assert.equal(new Set(seats).size, seats.length, 'nobody shares a chair');
  assert.ok(!seats.includes('me') && seats.every(x => INTERIORS.school.chairs[x]));
});
test('you choose one course, and add only subjects that match it', () => {
  const sim = new Sim(structuredClone(balance), null, dice(3));
  assert.equal(sim.toEnrol, 'schools');
  sim.chooseSchool('poly');
  sim.chooseSchool('ndara');
  assert.equal(sim.s.campus.place, 'poly', 'only once');
  assert.equal(sim.toEnrol, 'courses');
  for (const extra of [[], ['marketing'], ['security'], ['hacking', 'hacking'], ['hacking', 'computing', 'databases']])
    sim.chooseCourse('cyber', extra);
  sim.chooseCourse('alchemy', []);
  assert.ok(!sim.term.chosen);
  assert.match(sim.whyCourse('cyber', ['marketing']), /does not match Cybersecurity/);
  sim.chooseCourse('cyber', ['hacking']);
  assert.equal(sim.toEnrol, '');
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(d => sim.planOf(d)?.id),
    ['security', 'networks', 'crypto', 'hacking', undefined],
  );
  assert.equal(sim.planOf(6), null);
  assert.ok(sim.planOf(15).exam && !sim.planOf(8).exam);
  sim.s.cash = 90000;
  sim.payFees();
  live(sim, 19);
  assert.equal(sim.s.school.past[0].average, 100, 'the exams end on Thursday');
  assert.deepEqual([sim.term.course, sim.term.from], ['cyber', 22]);
  sim.chooseCourse('data', ['ai']);
  assert.equal(sim.term.course, 'data', 'you can change every semester');
});
test('every course is made of real subjects, and every subject is in some course', () => {
  const { extraMin, extraMax } = balance.semester,
    used = new Set();
  for (const [id, x] of Object.entries(COURSES)) {
    const all = [...x.core, ...x.options];
    assert.equal(new Set(all).size, all.length, id);
    assert.ok(
      all.every(s => SUBJECTS[s] && used.add(s)),
      id,
    );
    assert.ok(x.options.length >= extraMax && x.core.length + extraMin >= 4 && x.core.length + extraMax <= 5, id);
    assert.ok(!Object.values(SUBJECTS).some(s => s.name === x.name), `${x.name} is also a subject`);
  }
  assert.deepEqual([...used].sort(), Object.keys(SUBJECTS).sort());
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
test('every subject gives one CA in the two weeks, on a day nobody told you', () => {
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
        given[p.subject] = (given[p.subject] || 0) + 1;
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
  assert.match(sim.why('class'), /never in Economics/i);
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
  const sent = id => student(id).weeklyMoney;
  assert.ok(sent('aurelia') < sent('kolemba') && sent('aurelia') > 0);
});
test('every Sunday Dad sends money, more when he is prouder, and sometimes a surprise', () => {
  const sunday = trust => {
    const sim = live(student(), 7);
    sim.s.school.trust = trust;
    // Midnight before Sunday is behind us, so look at the next one.
    live(sim, 13);
    sim.s.school.trust = trust;
    sim.s.soon = [];
    sim.step(17 * 60);
    return sim.s.news.find(n => n.id === 'sunday');
  };
  assert.equal(sunday(5).money, 0, 'he trusts you 15 now, and that is not enough');
  assert.ok(sunday(30).money < sunday(55).money && sunday(55).money < sunday(90).money);
  const surprises = trust => {
    const sim = student();
    let n = 0;
    sim.dadSends = () => n++;
    for (let d = 1; d <= 300; d++) {
      sim.s.t = d * 1440 + 420;
      sim.s.school.trust = trust;
      sim.familyMorning();
      sim.s.t += 12 * 60;
      sim.runSoon();
    }
    return n;
  };
  assert.equal(surprises(5), 0);
  assert.ok(surprises(30) < surprises(65) && surprises(65) < surprises(95));
  const sim = student(),
    { cash } = sim.s;
  sim.s.school.trust = 95;
  sim.dadSends();
  assert.ok(sim.s.cash > cash && sim.s.log.at(-1).who === 'dad');
  // Without a place at school he still sends what he thinks you deserve.
  live(sim, 13);
  sim.loseSchool();
  sim.s.school.trust = 50;
  const before = sim.s.cash;
  sim.familyNight(13);
  assert.equal(sim.s.cash - before, sim.weeklyMoney);
});
test('the class button: there on every school day, until you go, say no, or it is too late', () => {
  const sim = student(),
    s = sim.s;
  assert.ok(sim.classCalls && !sim.rawDay, 'nothing is decided yet');
  sim.skipClass();
  assert.ok(!sim.classCalls && sim.rawDay);
  assert.equal(sim.why('class'), '', 'you can still change your mind');
  live(sim, 2, () => false);
  assert.ok(sim.classCalls, 'a new day, a new question');
  sim.enqueue('class');
  assert.ok(!sim.classCalls);
  s.queue = [];
  s.t = 1440 + 15 * 60;
  assert.ok(!sim.classCalls && sim.rawDay, 'after 14:00');
  s.t = 5 * 1440 + 9 * 60;
  assert.ok(!sim.classCalls, 'not on Saturday');
});
test('school points buy each favour once a semester', () => {
  const sim = student('ndara'),
    s = sim.s;
  assert.equal(sim.favours.length, 6);
  assert.match(sim.whyFavour('maths'), /points/);
  assert.ok(sim.whyFavour('physics'), 'not one of your subjects');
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
  const evenings = [],
    { alert } = sim;
  sim.alert = a => {
    if (a.title === 'Your classmates worked tonight') evenings.push(sim.day);
    alert.call(sim, a);
  };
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
test('a course or a subject that is gone from the game is replaced in a save', () => {
  for (const change of [t => (t.course = 'alchemy'), t => (t.subjects[2] = 'alchemy')]) {
    const old = JSON.parse(JSON.stringify(student().s));
    change(old.school.term);
    old.campus.place = 'atlantis';
    const sim = new Sim(structuredClone(balance), old, dice(3));
    assert.ok(COURSES[sim.term.course] && sim.term.subjects.every(id => SUBJECTS[id]));
    assert.equal(sim.s.campus.place, null);
    live(sim, 30);
  }
});
test('a save from the first test version, with five loose courses, starts again next Monday', () => {
  const old = JSON.parse(JSON.stringify(live(student(), 9).s)),
    { term } = old.school;
  term.courses = ['computing', 'maths', 'marketing', 'physics', 'economics'];
  delete term.course;
  delete term.subjects;
  delete old.school.skill;
  delete old.way;
  delete old.campus.left;
  const sim = new Sim(structuredClone(balance), old, dice(3));
  assert.equal(sim.toEnrol, 'courses');
  assert.equal(sim.term.from, 15);
  assert.equal(sim.s.way.id, '');
  live(sim, 40);
  assert.ok(sim.s.school.past.length);
});
test('every subject does something for a startup, and most of them fit one', () => {
  for (const id of Object.keys(SUBJECTS)) assert.ok(SKILLS[id].includes('{n}') && balance.campus.skills[id] > 0, id);
  for (const [name, x] of Object.entries(IDEAS))
    for (const id of Object.keys(x.subjects)) assert.ok(SUBJECTS[id] && x.subjects[id], `${name}: ${id}`);
  assert.deepEqual(Object.keys(BY_DOING).sort(), Object.keys(balance.campus.doing).sort());
  assert.ok(new Set(Object.values(IDEAS).flatMap(x => Object.keys(x.subjects))).size > 12);
});
test('class makes you better, and staying away takes nothing from you', () => {
  const good = live(student(), 20);
  assert.equal(good.skillIn('maths'), 5, 'two classes, a CA and an exam');
  assert.equal(live(good, 41).skillIn('maths'), 10, 'the most, after two semesters');
  live(good, 48, () => false);
  assert.equal(good.skillIn('maths'), 10);
  good.loseSchool();
  assert.equal(good.skillIn('maths'), 10, 'nobody can take away what you learned');
});
test('without class you work faster, and learn by doing', () => {
  const sim = student(),
    s = sim.s;
  sim.skipClass();
  assert.ok(sim.rawDay);
  const { workSpeed } = sim;
  s.today.class = 1;
  assert.ok(!sim.rawDay && sim.workSpeed < workSpeed);
  s.today.class = 0;
  for (let h = 0; h < 40; h++) sim.learnByDoing('software');
  assert.ok(sim.skillIn('software') >= 5, 'a week of building without class');
  s.t = 5 * 1440 + 600;
  assert.ok(!sim.rawDay, 'the weekend is the same for everybody');
});
test('a skill helps the startup, and twice as much when the subject fits it', () => {
  const sim = student(),
    s = sim.s,
    all = v => (s.school.skill = Object.fromEntries(Object.keys(SUBJECTS).map(id => [id, v]))),
    now = () => {
      s.talk = { who: 'solange' };
      return {
        build: sim.ideaSpeed,
        need: -sim.sellNeed,
        pays: sim.payEach,
        fee: sim.weeklyFee,
        share: sim.payingShare,
        grows: sim.growthBoost,
        stay: -sim.lossBoost,
        servers: -sim.dailyCosts.servers,
      };
    };
  s.users = 1000;
  s.idea = 'invoice';
  all(0);
  const before = now();
  all(10);
  const after = now();
  for (const k in before) assert.ok(after[k] > before[k], `${k}: ${before[k]} ${after[k]}`);
  assert.ok(sim.fitOf('accounting') && !sim.fitOf('ai'));
  assert.equal(sim.boost('accounting'), 0.15);
  assert.equal(sim.boost('ai'), 0.2);
  s.idea = 'past';
  assert.equal(sim.boost('ai'), 0.4);
  assert.match(sim.skillText('ai'), /40%/);
});
test('work at the desk goes faster with the right subjects', () => {
  const after = (id, idea, skill) => {
    const sim = student(),
      s = sim.s;
    Object.assign(s, { idea, bugs: 40, hype: 10 });
    s.school.skill = skill;
    for (const k in s.needs) s.needs[k] = 90;
    s.moment = null;
    s.nextMoment = 0;
    const { points, bugs, hype } = s;
    sim.act({ id, m: 0 }, 30, 0.5);
    return { points: s.points - points, bugs: s.bugs - bugs, hype: s.hype - hype };
  };
  assert.ok(after('build', 'invoice', { software: 10 }).points > after('build', 'invoice', {}).points * 1.25);
  assert.ok(after('build', 'pay', { physics: 10 }).bugs < after('build', 'pay', {}).bugs);
  assert.ok(after('fix', 'past', { ai: 10 }).bugs < after('fix', 'past', {}).bugs);
  assert.ok(after('promote', 'shop', { marketing: 10 }).hype > after('promote', 'shop', {}).hype);
});
test('alone: you get faster and easier to believe, but nobody can join', () => {
  const sim = student(),
    s = sim.s;
  s.cash = 1e6;
  sim.warmUp(10);
  sim.addMate('steve');
  assert.equal(s.way.id, 'team', 'the first person makes you a team');
  const { own } = s;
  sim.chooseWay('solo');
  assert.deepEqual([s.way.id, s.campus.mates.length, s.own], ['solo', 0, own], 'Steve keeps his part');
  assert.match(sim.whyHire(), /alone/);
  assert.match(sim.whyMate('steve'), /alone/);
  s.talk = { who: 'solange' };
  const speed = sim.workSpeed / (1 + sim.wayBoost('solo')),
    need = sim.sellNeed;
  for (let i = 0; i < 25; i++) sim.wayNight();
  assert.equal(sim.wayStep, 3);
  assert.ok(Math.abs(sim.workSpeed - speed * 1.36) < 1e-9);
  assert.equal(sim.sellNeed, need - 10);
  sim.chooseWay('team');
  assert.deepEqual([sim.wayStep, sim.wayBoost('solo'), sim.prideSells], [0, 0, 0]);
  sim.addMate('steve');
  assert.equal(s.own, own, 'he comes back for the part he has');
});
test('a team does more the longer it stays together, and sending somebody away hurts', () => {
  const sim = student(),
    s = sim.s;
  s.cash = 1e6;
  const p = sim.hire(0, 'month');
  assert.equal(s.way.id, 'team');
  assert.equal(sim.whyWay('solo'), 'Let your team go first');
  for (let i = 0; i < 10; i++) sim.wayNight();
  assert.equal(sim.wayBoost('team'), 0.24);
  sim.fire(p.id);
  assert.equal(s.way.days, 7);
  sim.wayNight();
  assert.equal(s.way.days, 7, 'an empty team does not grow');
  assert.equal(sim.whyWay('solo'), '');
});
test('the school closes in the evening and at the weekend', () => {
  const sim = new Sim(structuredClone(balance), null, dice(3)),
    at = (day, hour) => (sim.s.t = (day - 1) * 1440 + hour * 60);
  at(1, 10);
  assert.ok(sim.schoolOpen && !sim.why('enter', 'school'));
  at(1, balance.school.closesAt);
  assert.ok(!sim.schoolOpen);
  assert.match(sim.why('enter', 'school'), /Closed/);
  assert.equal(sim.why('enter', 'cafe'), '');
  at(6, 10);
  assert.ok(!sim.schoolOpen);
});
