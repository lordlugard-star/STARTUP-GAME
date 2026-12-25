// The business side: customers, bills, price, features, the team and its chat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { APPS } from '../public/apps.js';
import { ISSUES, SAY } from '../public/teamwork.js';
import { IDEAS } from '../public/story.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const running = (idea = 'past', seed = 9) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.ideas = [idea];
  sim.chooseIdea(idea);
  sim.addPoints(60);
  sim.s.cash = 500000;
  sim.join('class', 20);
  return sim;
};
const withTeam = (...contracts) => {
  const sim = running();
  Object.assign(sim.s, { workplace: 'floor', paidUntil: 99 });
  for (const c of contracts) assert.ok(sim.hire(0, c));
  for (const p of sim.s.staff) p.day = 0;
  return sim;
};
const real = s => [s.cash, s.users, s.points, s.bugs, s.hype, s.own].every(Number.isFinite);

test('every idea has a dashboard, four features and messages from customers', () => {
  for (const id of Object.keys(IDEAS)) {
    const a = APPS[id];
    assert.deepEqual(a.features.map(f => f.help).sort(), ['bills', 'grow', 'keep', 'pay'], id);
    assert.ok(a.asks.length >= 2 && a.does.length >= 4 && a.each.includes('{n}'), id);
  }
});
test('every answer to every customer works', () => {
  for (const id of Object.keys(APPS))
    APPS[id].asks.forEach((ask, n) =>
      ask.choices.forEach((c, i) => {
        const sim = running(id);
        sim.s.inbox.push({ k: 1, n, who: 'Bih', day: 1 });
        sim.answerAsk(1, i);
        assert.equal(sim.s.inbox[0].answer, i);
        assert.ok(c.text && real(sim.s), id);
        const cash = sim.s.cash;
        sim.answerAsk(1, i);
        assert.equal(sim.s.cash, cash, 'only once');
      }),
    );
});
test('money comes from the people who pay', () => {
  const sim = running(),
    income = {};
  assert.ok(sim.paying > 0 && sim.paying < sim.s.users);
  for (const id of ['free', 'low', 'fair', 'high']) {
    sim.s.price = id;
    income[id] = sim.dailyIncome;
  }
  assert.equal(income.free, 0);
  assert.ok(income.fair > 0 && income.high > 0);
  sim.s.price = 'fair';
  sim.setPrice('low');
  sim.setPrice('high');
  assert.equal(sim.s.price, 'low', 'one change a day');
});
test('customers get a bill, and you can ask for your money once a day', () => {
  const sim = running();
  assert.ok(sim.s.accounts.length > 3);
  sim.rnd = () => 0.99; // nobody pays
  for (const a of sim.s.accounts) a.due = 0;
  sim.customersNight();
  assert.ok(sim.owed > 0);
  const [a, b, c] = sim.s.accounts,
    cash = sim.s.cash,
    owes = a.owes;
  sim.rnd = () => 0;
  sim.chase(a.id, 'remind');
  assert.equal(sim.s.cash, cash + owes);
  assert.equal(a.owes, 0);
  sim.chase(b.id, 'wait');
  sim.chase(b.id, 'remind');
  assert.ok(b.owes > 0, 'one try a day');
  sim.chase(c.id, 'cut');
  assert.ok(!sim.s.accounts.includes(c));
});
test('people who never pay leave in the end', () => {
  const sim = running();
  sim.rnd = () => 0.99;
  for (let i = 0; i < 4; i++) {
    for (const a of sim.s.accounts) a.due = 0;
    sim.customersNight();
  }
  assert.equal(sim.s.accounts.length, 0);
  assert.ok(sim.s.users >= 0);
});
test('each level lets you add one feature', () => {
  const sim = running(),
    share = sim.payingShare;
  sim.ship('exam');
  sim.ship('class');
  assert.deepEqual(sim.s.shipped, ['exam']);
  assert.ok(sim.payingShare > share);
});
test('contracts: a day ends by itself, a month is cheaper but hard to stop', () => {
  const sim = withTeam('day', 'month'),
    [d, m] = sim.s.staff;
  assert.ok(d.pay / d.base > m.pay / m.base);
  assert.equal(sim.endCost(d), 0);
  assert.ok(sim.endCost(m) > 0);
  sim.step(2 * 1440);
  assert.ok(!sim.person(d.id) && sim.person(m.id));
  const cash = sim.s.cash;
  sim.fire(m.id);
  assert.ok(sim.s.cash < cash);
});
test('every problem in the team chat can be answered', () => {
  for (const x of ISSUES)
    x.choices.forEach((c, i) => {
      const sim = withTeam('month', 'month', 'month');
      if (!sim.s.staff.some(p => p.role === 'builder')) sim.s.staff[0].role = 'builder';
      if (x.never) sim.s.debt = 1;
      sim.startIssue(x.id);
      assert.equal(sim.s.issue?.id, x.id);
      if (x.by) assert.equal(sim.person(sim.s.issue.a).role, x.by);
      sim.answerIssue(i);
      assert.equal(sim.s.issue, null);
      assert.ok(real(sim.s));
      for (const m of sim.s.chat) assert.ok(!/[{}]|undefined/.test(m.text), m.text);
    });
});
test('a team that is ignored gets unhappy and leaves', () => {
  const sim = withTeam('month', 'month');
  for (let d = 0; d < 12; d++) {
    if (sim.atWork.length) sim.startIssue('tired');
    sim.teamNight(sim.day);
  }
  assert.ok(sim.s.staff.length < 2);
});
test('what you say to the team works once a day', () => {
  const sim = withTeam('month', 'month'),
    [p] = sim.s.staff;
  sim.b.staff.life.stuck = {};
  sim.step(3 * 60); // 10:00
  for (const k of Object.keys(SAY)) {
    const mood = p.mood,
      n = sim.s.chat.length;
    sim.sayToTeam(k);
    assert.ok(sim.s.chat.length > n);
    assert.equal(p.mood, Math.min(100, mood + SAY[k].mood));
    assert.ok(sim.whySay(k));
  }
});
test('a team and users from an older save get contracts and names', () => {
  const o = JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url)));
  const sim = new Sim(structuredClone(balance), o, dice(4));
  assert.ok(sim.s.staff.every(p => p.contract && p.until > sim.day && Number.isFinite(p.mood)));
  sim.step(3 * 1440);
  assert.ok(real(sim.s));
});

/* ---- the work of the team ---- */
// One person with one job, on a normal day at 7:00.
const oneOf = (role, sim = running()) => {
  sim.b.staff.life.stuck = {}; // nobody gets stuck, see team-life.test.js
  sim.s.candidates = [
    { name: 'Ada', role, skill: 1, pay: balance.staff.roles[role].payPerDay, seed: 1, flaky: false, asked: [] },
  ];
  return [sim, sim.hire(0, 'month')];
};
test('work shows during the day, from the first day', () => {
  const [sim] = oneOf('builder'),
    p = sim.s.points;
  sim.step(2 * 60); // 9:00
  assert.equal(sim.s.points, p);
  sim.step(4 * 60);
  const noon = sim.s.points - p;
  assert.ok(noon > 15, 'half a day of work');
  sim.step(4 * 60);
  const day = sim.s.points - p;
  assert.ok(Math.abs(day - 2 * noon) < 0.01);
  assert.ok(Math.abs(day - balance.staff.roles.builder.perDay.buildPoints * sim.outputOf(sim.s.staff[0])) < 0.01);
  sim.step(3 * 60);
  assert.equal(sim.s.points - p, day, 'nobody works in the evening');
});
test('you pay the hours they worked, and the report says what they did', () => {
  const midnight = sim => sim.step(1440 - sim.minuteOfDay);
  let [sim, p] = oneOf('builder');
  midnight(sim);
  assert.equal(sim.s.report.pay, p.pay);
  assert.match(sim.s.report.team[0].did, /building points/);
  assert.equal(p.done, undefined, 'a new day starts from zero');

  sim = running();
  sim.step(6 * 60); // 13:00, half a day is left
  [sim, p] = oneOf('builder', sim);
  midnight(sim);
  assert.equal(sim.s.report.pay, Math.round(p.pay / 2));
  p.off = sim.day;
  sim.step(1440);
  assert.equal(sim.s.report.pay, 0);
  assert.equal(sim.s.report.team[0].did, 'did not work');

  sim = running();
  sim.step(11 * 60); // 18:00
  [sim, p] = oneOf('builder', sim);
  midnight(sim);
  assert.equal(sim.s.report.pay, 0);
});
test('sending somebody away at five does not make their day free', () => {
  const [sim, p] = oneOf('builder'),
    free = sim.endCost(p);
  sim.step(10 * 60);
  assert.equal(sim.endCost(p), free + p.pay);
});
test('a one day contract is one day of work', () => {
  for (const hour of [7, 18]) {
    const sim = running();
    sim.step((hour - 7) * 60);
    let paid = 0;
    const p = sim.hire(0, 'day');
    for (let d = 0; d < 3; d++) {
      sim.step(1440);
      paid += sim.s.report.pay;
    }
    assert.equal(paid, p.pay, `hired at ${hour}:00`);
    assert.equal(sim.person(p.id), undefined);
  }
});
test('a promoter brings people before strangers come, then hype does it', () => {
  const [sim, p] = oneOf('promoter');
  sim.s.sales = 1;
  sim.rnd = () => 0.5;
  const users = sim.s.users;
  sim.step(10 * 60);
  assert.ok(sim.s.users > users);
  assert.equal(p.done.users, sim.s.users - users);
  sim.s.spread = true;
  const now = sim.s.users;
  sim.workOf(p, 1);
  assert.equal(sim.s.users, now);
  assert.ok(sim.s.hype > 0);
});
test('a promoter cannot make the first sale for you', () => {
  const [sim, p] = oneOf('promoter');
  sim.s.sales = 0;
  sim.workOf(p, 1);
  assert.equal(p.done.users, 0);
  assert.match(sim.workNote(p), /first sale/);
});
test('a tester without bugs helps to build', () => {
  const [sim, p] = oneOf('tester'),
    points = sim.s.points;
  sim.s.bugs = 0;
  sim.workOf(p, 1);
  assert.equal(sim.s.bugs, 0);
  assert.ok(sim.s.points > points);
  sim.s.bugs = 50;
  const now = sim.s.points;
  sim.workOf(p, 1);
  assert.ok(sim.s.bugs < 50 && sim.s.points === now);
});
test('the team says once a day what it did', () => {
  const [sim] = oneOf('builder');
  sim.step(2 * 1440);
  const heard = sim.s.alerts.filter(a => a.go === 'app:team');
  assert.equal(heard.length, 2);
  assert.match(heard[0].text, /building points/);
});
test('a team in a save from the middle of the day goes on working', () => {
  const [sim] = oneOf('builder');
  sim.step(6 * 60);
  const s = JSON.parse(JSON.stringify(sim.s));
  delete s.staff[0].done; // saved by the version before this one
  s.report = { day: 0, income: 0, rent: 0, pay: 0, servers: 0, total: 0, profit: 0, users: 0, gained: 0, cash: 0 };
  const next = new Sim(structuredClone(balance), s, dice(3));
  next.step(1440);
  assert.ok(real(next.s) && next.s.report.team.length === 1);
});
