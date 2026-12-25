// The day of the team: signing in, being stuck, helping, and asking for more hands.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { ISSUES } from '../public/teamwork.js';
import { TASKS } from '../public/team-life.js';
import { IDEAS } from '../public/story.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const team = (roles, { seed = 7, idea = 'past', skill = 1.2, stuck = {} } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.ideas = [idea];
  sim.chooseIdea(idea);
  sim.addPoints(60);
  sim.s.cash = 900000;
  Object.assign(sim.s, { workplace: 'floor', paidUntil: 99 });
  sim.b.staff.life.stuck = stuck;
  sim.b.staff.issueChance = 0;
  sim.s.askedHands = 99;
  sim.s.candidates = roles.map((role, i) => ({
    name: ['Ada', 'Tobi', 'Mina', 'Kofi'][i],
    role,
    skill,
    pay: 5000,
    seed: i,
    flaky: false,
    asked: [],
  }));
  while (sim.s.candidates.length) assert.ok(sim.hire(0, 'month'));
  return sim;
};
const heard = (sim, p) => sim.s.chat.filter(m => m.who === (p?.id ?? p)).map(m => m.text);
const until = (sim, hour) => sim.step((hour * 60 - sim.minuteOfDay + 1440) % 1440 || 1440);

test('every idea has work for a builder', () => {
  for (const id of Object.keys(IDEAS)) assert.ok(TASKS.build[id]?.length >= 5, id);
});
test('each morning everybody signs in once, with what they work on', () => {
  const sim = team(['builder', 'tester']);
  assert.equal(sim.here.length, 0);
  assert.match(sim.whyQuiet, /start at 9:00/);
  for (let day = 1; day <= 6; day++) {
    until(sim, 10);
    const signs = sim.s.chat.filter(m => m.as === 'sign' && Math.floor(m.t / 1440) + 1 === day);
    assert.equal(signs.length, 2, `day ${day}`);
    for (const p of sim.s.staff) {
      const text = signs.find(m => m.who === p.id).text.toLowerCase();
      assert.ok(text.includes(p.task.name.toLowerCase()) || p.last, text);
    }
  }
});
test('on Sunday and after work nobody is there, works, is paid or answers', () => {
  const sim = team(['builder', 'tester']);
  until(sim, 18);
  assert.ok(sim.whySay('food') && sim.whyQuiet.includes('went home'));
  sim.step(5 * 1440);
  until(sim, 12);
  assert.equal(sim.day, 7);
  const { points } = sim.s,
    n = sim.s.chat.length,
    { cash } = sim.s;
  sim.sayToTeam('food');
  sim.step(120);
  assert.equal(sim.s.chat.length, n);
  assert.equal(sim.s.cash, cash);
  assert.equal(sim.s.points, points);
  assert.match(sim.whyQuiet, /Sunday/);
  sim.step(1440 - sim.minuteOfDay);
  assert.equal(sim.s.report.pay, 0);
  until(sim, 10);
  assert.equal(sim.here.length, 2, 'back on Monday');
});
test('a contract does not end on a Sunday, and one day is one day of work', () => {
  const sim = team(['builder']);
  for (const start of [5, 6, 7])
    for (const contract of ['day', 'week', 'month']) {
      sim.s.t = (start - 1) * 1440 + 18 * 60;
      sim.s.candidates = [{ name: 'Zuri', role: 'tester', skill: 1, pay: 1000, seed: 3, asked: [], flaky: false }];
      const p = sim.hire(0, contract);
      assert.ok(!sim.restDay(p.until));
      sim.leaves(p);
    }
});
test('somebody who is stuck is slower, and a teammate helps', () => {
  const sim = team(['builder', 'builder']);
  until(sim, 10);
  const [a, b] = sim.s.staff;
  sim.getStuck(a);
  assert.equal(sim.stuckOne, a);
  assert.ok(!sim.openAlerts.some(x => x.kind === 'team'), 'you are not disturbed when somebody can help');
  const pa = a.done.points,
    pb = b.done.points;
  sim.step(20);
  assert.ok(a.done.points - pa < 0.6 * (b.done.points - pb));
  const problem = sim.problemOf(a);
  sim.step(100);
  assert.equal(a.stuck, null);
  assert.ok(heard(sim, b).includes(problem.help));
  assert.ok(heard(sim, a).some(t => t === sim.fill(problem.thanks, a)));
});
test('bad help makes it worse, then you have to do something', () => {
  const sim = team(['builder', 'builder'], { skill: 0.6 });
  sim.b.staff.life.wrongChance = 1;
  until(sim, 10);
  const [a] = sim.s.staff,
    { bugs } = sim.s;
  sim.getStuck(a);
  sim.step(90);
  assert.ok(a.stuck && sim.s.bugs > bugs + 1.5);
  assert.equal(sim.helperFor(a), null);
  sim.answerStuck('look');
  sim.step(15);
  assert.equal(a.stuck, null);
});
test('somebody alone waits for you, and finds it alone after some hours', () => {
  const sim = team(['tester']);
  sim.s.bugs = 30;
  until(sim, 10);
  const [p] = sim.s.staff;
  sim.getStuck(p);
  assert.ok(sim.openAlerts.some(x => x.go === 'app:work'));
  assert.equal(sim.whyStuckSay('ask'), 'Nobody else is free');
  sim.step(200);
  assert.equal(p.stuck, null);

  sim.getStuck(p);
  const { task } = p;
  sim.answerStuck('drop');
  assert.ok(!p.stuck && p.task !== task);
});
test('they ask for the job that is missing, by the real numbers, and remember what you said', () => {
  const sim = team(['builder', 'promoter']);
  assert.notEqual(sim.handsNeeded, 'tester');
  sim.s.bugs = 23;
  assert.equal(sim.handsNeeded, 'tester');
  sim.s.askedHands = -9;
  sim.step(1440);
  until(sim, 15);
  assert.equal(sim.s.issue?.id, 'hands-tester');
  assert.ok(sim.s.chat.some(m => /\b\d\d bugs/.test(m.text)));
  sim.answerIssue(0);
  assert.equal(sim.s.wish.role, 'tester');
  const kept = structuredClone(sim.s);

  const moods = sim.s.staff.map(p => p.mood);
  sim.step(4 * 1440);
  assert.equal(sim.s.wish, null);
  assert.ok(sim.s.chat.some(m => m.text.includes('you said you would find somebody')));
  assert.ok(sim.s.staff.every((p, i) => p.mood < moods[i] - 9));

  const next = new Sim(structuredClone(balance), kept, dice(3));
  next.s.candidates = [{ name: 'Zuri', role: 'tester', skill: 1, pay: 1000, seed: 3, asked: [] }];
  next.hire(0, 'week');
  next.step(20);
  assert.equal(next.s.wish, null);
  assert.ok(next.s.chat.some(m => m.text.includes('Welcome, Zuri')));
});
test('every way to ask for hands exists', () => {
  assert.deepEqual(
    ISSUES.filter(x => x.hands)
      .map(x => x.hands)
      .sort(),
    ['builder', 'promoter', 'tester'],
  );
});
test('one person tells you how it goes, and hears that the work is good', () => {
  const sim = team(['builder', 'tester']);
  until(sim, 11);
  const [p] = sim.s.staff;
  sim.s.cash = -500;
  sim.askHow(p.id);
  sim.step(15);
  assert.ok(heard(sim, p).at(-1).includes('paid'), heard(sim, p).at(-1));
  assert.equal(sim.whyTalk(p, 'how'), 'Done today');
  assert.ok(p.last || sim.whyTalk(p, 'praise'));
  p.last = { name: 'the timer', day: sim.day };
  const { mood } = p;
  sim.praise(p.id);
  assert.ok(p.mood > mood);
});
test('sixty days of chat: no broken words, little that repeats, few interruptions', () => {
  for (const idea of Object.keys(IDEAS)) {
    const sim = team(['builder', 'tester', 'promoter', 'builder'], {
        idea,
        seed: idea.length * 31,
        stuck: balance.staff.life.stuck,
      }),
      all = [];
    sim.b.staff.issueChance = balance.staff.issueChance;
    sim.s.askedHands = 0;
    const { write } = sim;
    let days = 0,
      need = 0;
    sim.write = function (p, text, asks, as) {
      if (p) all.push({ day: sim.day, text });
      if (asks) need++;
      write.call(this, p, text, asks, as);
    };
    for (; days < 60 && sim.s.staff.length; days++) {
      Object.assign(sim.s, { cash: 900000, queue: [], bust: false });
      Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
      sim.step(1440);
      if (sim.s.issue) sim.answerIssue(0);
      for (const p of sim.s.staff) Object.assign(p, { mood: 70, until: sim.day + 9 });
    }
    assert.equal(days, 60);
    for (const { text } of all) assert.ok(!/[{}]|undefined|NaN/.test(text), text);
    const perDay = all.length / days;
    assert.ok(perDay > 6 && perDay < 22, `${idea}: ${perDay} messages a day`);
    assert.ok(need / days < 1.2, `${idea}: ${need} times waiting for you`);
    // The same words do not come back within the same two days.
    let twice = 0;
    all.forEach((m, i) => {
      if (all.slice(0, i).some(x => x.text === m.text && m.day - x.day < 2)) twice++;
    });
    assert.ok(twice / all.length < 0.02, `${idea}: ${twice} repeated of ${all.length}`);
  }
});
test('nobody is called late who came in time', () => {
  const sim = team(['builder', 'tester', 'promoter']);
  until(sim, 11);
  const [, b] = sim.s.staff;
  for (let i = 0; i < 80; i++) {
    sim.startIssue();
    assert.notEqual(sim.s.issue?.id, 'late');
    sim.s.issue = null;
  }
  sim.mark(b, 'late');
  sim.startIssue('late');
  assert.equal(sim.s.issue.b, b.id);
  assert.notEqual(sim.s.issue.a, b.id);
});
test('a save from before this, in the middle of the day, goes on', () => {
  const sim = team(['builder', 'tester']);
  until(sim, 12);
  const s = JSON.parse(JSON.stringify(sim.s));
  for (const k of ['teamSaid', 'teamSaidOn', 'wish', 'askedHands']) delete s[k];
  for (const p of s.staff) for (const k of ['comes', 'signed', 'task', 'last', 'week', 'stuck']) delete p[k];
  const next = new Sim(structuredClone(balance), s, dice(5));
  next.step(10);
  assert.equal(next.here.length, 2);
  assert.ok(next.here.every(p => p.task));
  next.step(3 * 1440);
  assert.ok([next.s.cash, next.s.points, next.s.bugs].every(Number.isFinite));
});
