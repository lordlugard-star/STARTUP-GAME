// School, jobs, the social app and calls with your parents.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { SUBJECTS } from '../public/lessons.js';
import { SHIFTS, GIGS, SCAMS } from '../public/jobs.js';
import { CALLS } from '../public/calls.js';
import { COMMENTS, OPENERS, REMARKS } from '../public/social.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fresh = (seed = 9) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.cash = 500000;
  return sim;
};
const well = sim => (sim.s.needs = { energy: 90, food: 90, fun: 90, company: 90 });
const launched = () => {
  const sim = fresh();
  sim.s.ideas = ['past'];
  sim.chooseIdea('past');
  sim.addPoints(60);
  return sim;
};
// Lives until this day and hour. school(day) says whether to go to class.
function live(sim, day, hour, school = () => true) {
  while (sim.day < day || sim.minuteOfDay < hour * 60) {
    well(sim);
    if (!sim.s.school.paid) sim.payFees();
    if (school(sim.day) && !sim.s.queue.length && !sim.enqueue('class')) sim.begin();
    if (sim.s.queue.length && !sim.s.queue[0].on) sim.begin();
    sim.step(10);
  }
  return sim;
}
const real = s => [s.cash, s.users, s.fans, s.stars, s.school.grade, s.school.trust].every(Number.isFinite);

test('every subject has four lessons, and every question has three different answers', () => {
  for (const [id, c] of Object.entries(SUBJECTS)) {
    assert.equal(c.lessons.length, 4, id);
    for (const l of c.lessons) {
      assert.equal(l.quiz.length, 2, l.title);
      for (const q of l.quiz) assert.equal(new Set(q).size, 4, q[0]);
    }
  }
});
test('going to class teaches the lesson, missing it leaves a gap that notes and study close', () => {
  const sim = live(fresh(), 3, 12, d => d !== 1),
    c = sim.s.school;
  assert.equal(c.days[1], 'missed');
  assert.equal(c.known[2], 1);
  assert.deepEqual(
    sim.gaps.map(g => g.day),
    [1],
  );
  sim.studyDone();
  assert.equal(sim.gaps.length, 1, 'no notes, no lesson');
  sim.getNotes(1);
  sim.studyDone();
  assert.equal(sim.gaps.length, 0);
});
test('too many bad semesters: a warning, then you lose your place, and you can come back', () => {
  const sim = live(launched(), 15, 7.5, () => false);
  assert.match(sim.why('class'), /never/);
  live(sim, 20, 8, () => false);
  assert.equal(sim.s.school.fails, 1);
  assert.ok(sim.s.news.some(n => n.id === 'examBarred' && n.marks.length === 5));
  live(sim, 40, 8, () => false);
  sim.s.people.class = 20;
  live(sim, 41, 8, () => false);
  assert.ok(sim.s.school.out);
  assert.equal(sim.s.people.class, 10, 'classmates leave');
  assert.ok(sim.dailyCosts.rent > 0 && sim.why('class') && sim.why('study') && sim.whyFees());
  sim.step(1440 * 7);
  sim.registerAgain();
  assert.ok(!sim.s.school.out && sim.atSchool);
  assert.ok(sim.why('class') && sim.term.from > sim.day && sim.weekday !== 0, 'classes start on Monday');
  assert.ok(sim.gaps.length === 0 && real(sim.s));
});
test('homework, copying and a free day', () => {
  const a = fresh(),
    g = a.s.school.grade;
  a.homeworkDone();
  assert.ok(a.s.school.grade > g && a.whyHomework());
  const b = fresh();
  b.rnd = () => 0;
  b.copyHomework();
  assert.ok(b.s.school.grade < g);
  const c = fresh();
  c.askLeave();
  assert.ok(c.whyLeave());
  c.step(1440);
  assert.equal(c.s.school.days[1], 'leave');
  assert.equal(c.missedNow, 0);
  assert.equal(c.markSheet[0].present, 5, 'the register is signed');
});
test('every fixed job: apply, work, get paid, or get sent away', () => {
  for (const [id, j] of Object.entries(SHIFTS)) {
    const sim = fresh();
    sim.s.school.grade = 15;
    sim.s.stars = 5;
    sim.s.board = [{ id, until: 9, state: '' }];
    sim.rnd = () => 0.5;
    sim.apply(id);
    assert.ok(sim.whyApply(id));
    sim.jobAnswer(id);
    assert.equal(sim.job, j);
    assert.ok(sim.hoursLeft(j) > 5 && (sim.clash(j) === null || sim.clash(j).text));
    while (!sim.shiftToday || sim.minuteOfDay < j.from * 60) {
      well(sim);
      sim.s.queue = [];
      sim.step(10);
    }
    const cash = sim.s.cash;
    assert.equal(sim.enqueue('shift', sim.shiftTarget), '', id);
    sim.begin();
    sim.step((j.to - j.from) * 60);
    assert.equal(sim.s.today.shift, 'done');
    assert.ok(sim.s.cash >= cash + j.pay);
    for (let i = 0; i < 40 && sim.s.job; i++) {
      well(sim);
      sim.step(720);
    }
    assert.equal(sim.s.job, null, 'two missed shifts');
  }
});
test('small jobs pay when they are done, and cost your name when they are late', () => {
  for (const [id, k] of Object.entries(GIGS)) {
    const sim = fresh();
    sim.s.board = [{ id, until: 9, state: '' }];
    sim.rnd = () => 0.5;
    sim.jobAnswer(id);
    const cash = sim.s.cash,
      stars = sim.s.stars;
    sim.enqueue('gig');
    sim.begin();
    sim.gigWork(k.hours);
    assert.equal(sim.s.gig, null);
    assert.ok(sim.s.stars > stars);
    if (k.slow) for (const x of sim.s.soon.filter(x => x.rule === 'gigPaid')) sim.gigPaid(x.data);
    assert.equal(sim.s.cash, cash + k.pay);
  }
  const late = fresh();
  late.s.gig = { id: 'logo', left: 4, due: late.s.t + 60 };
  late.step(120);
  assert.ok(!late.s.gig && late.s.stars < 3);
});
test('a false job takes your money and gives nothing', () => {
  for (const [id, x] of Object.entries(SCAMS)) {
    const sim = fresh();
    sim.s.board = [{ id, until: 9, state: '' }];
    const cash = sim.s.cash;
    sim.apply(id);
    sim.jobAnswer(id);
    assert.equal(sim.s.cash, cash - x.asks);
    assert.equal(sim.s.job, null);
  }
});
test('comments come after a post, and every answer works', () => {
  const sim = launched();
  sim.post('advert');
  sim.step(600);
  const p = sim.s.feed.find(p => p.who === 'me');
  assert.ok(p.comments.length >= 2);
  for (const [kind, K] of Object.entries(COMMENTS))
    K.answers.forEach((a, i) => {
      const n = p.comments.push({ who: 'Bih', kind, text: K.text[0] }) - 1;
      sim.answerComment(p.id, n, i);
      assert.ok(p.comments[n].back, kind);
      assert.ok(real(sim.s));
    });
});
test('a private message or a mention can bring users', () => {
  const sim = launched();
  sim.rnd = () => 0.1;
  for (const how of Object.keys(OPENERS)) {
    const users = sim.s.users;
    sim.reach('Bih ' + how, how);
    assert.ok(sim.whyReach('Bih ' + how));
    sim.runSoon();
    sim.step(90);
    assert.equal(sim.s.dms['Bih ' + how], 'yes');
    assert.ok(sim.s.users > users);
  }
  for (const kind of Object.keys(REMARKS)) {
    const p = sim.feed({ who: 'Kevin', text: 'Hello', likes: 1 });
    sim.remark(p.id, kind);
    assert.equal(p.comments.length, 2);
  }
});
test('calls: every subject, every answer and every wish', () => {
  for (const [who, C] of Object.entries(CALLS)) {
    for (const t of C.topics)
      t.choices.forEach((_, i) => {
        const sim = launched();
        sim.startCall(who);
        sim.s.call.picks = [t.id];
        sim.answerCall(i);
        for (const [, text] of sim.s.call.lines) assert.ok(text && !text.includes('{'), text);
        assert.ok(real(sim.s));
      });
    for (const id of Object.keys(C.asks)) {
      const sim = launched();
      sim.startCall(who);
      sim.answerCall(0);
      sim.answerCall(0);
      sim.askFor(id);
      assert.ok(sim.s.call.done, id);
      sim.hangUp();
      assert.equal(sim.s.call, null);
      assert.ok(sim.whyCall(who));
    }
  }
});
test('a lie helps today and hurts when the school writes', () => {
  const sim = fresh();
  sim.startCall('mum');
  sim.s.call.picks = ['marks'];
  sim.answerCall(1);
  assert.equal(sim.s.lies, 1);
  const t = sim.s.school.trust;
  sim.liesComeOut();
  assert.ok(sim.s.caught && sim.s.school.trust < t);
  sim.s.called = {};
  sim.startCall('mum');
  assert.equal(sim.topic.id, 'caught');
  sim.answerCall(0);
  assert.ok(!sim.s.caught && sim.s.lies === 0);
});
test('Mum rings when you are silent', () => {
  const sim = fresh();
  sim.s.feesDue = false;
  for (let i = 0; i < 6 * 24 && !sim.s.ringing; i++) {
    well(sim);
    sim.s.queue = [];
    sim.step(60);
  }
  assert.equal(sim.s.ringing, 'mum');
  sim.declineCall();
  assert.equal(sim.s.ringing, null);
});
test('the first morning: Dad sends the fees, rings, and talks only about them', () => {
  const sim = new Sim(structuredClone(balance), null, dice(4)),
    { start, school } = balance;
  sim.meetFamily({ me: 'Ada', path: 'builder', school: 'aurelia', course: 'cyber', startup: 'Sika', said: 'honest' });
  assert.deepEqual([sim.s.name, sim.s.path, sim.toEnrol], ['Sika', 'builder', 'subjects']);
  assert.equal(sim.term.course, 'cyber');
  assert.equal(sim.chooseCourse('cyber', ['hacking']), undefined);
  assert.equal(sim.toEnrol, '');
  assert.equal(sim.s.cash, start.cash);
  // He does not ring in the middle of a class.
  sim.s.queue = [{ id: 'class', target: '', on: true, m: 0, k: 99 }];
  sim.step(school.feesComeAfter + 5);
  assert.equal(sim.s.cash, start.cash + school.fees);
  assert.equal(sim.s.ringing, null);
  sim.s.queue = [];
  sim.step(65);
  assert.equal(sim.s.ringing, 'dad');
  // You do not answer, and call him back later.
  sim.declineCall();
  assert.equal(sim.s.log.at(-1).text, CALLS.dad.missed);
  sim.startCall('dad');
  assert.deepEqual(sim.s.call.picks, ['newFees']);
  const said = sim.s.call.lines.map(l => l[1]).join(' ');
  for (const words of ['Ada', 'Saint Aurelia', 'You told me you want to try']) assert.ok(said.includes(words), words);
  assert.ok(!/[{}]|undefined/.test(said), said);
  sim.answerCall(0);
  assert.equal(sim.topic, undefined);
  sim.hangUp();
  sim.step(300);
  assert.equal(sim.s.cash, start.cash + school.fees - balance.careActions.home.cost, 'the money comes once');
});
test('a save from when Dad brought the money goes on, and does not get it twice', () => {
  const s = JSON.parse(JSON.stringify(new Sim(balance, null, dice(4)).s));
  for (const k of ['me', 'said', 'tips', 'feesDue', 'feesCall', 'soon']) delete s[k];
  Object.assign(s, { scene: 1, cash: 65000 });
  const sim = new Sim(balance, s, dice(4));
  sim.step(300);
  assert.ok(!('scene' in sim.s) && sim.s.cash === 65000 && !sim.s.ringing);
});
