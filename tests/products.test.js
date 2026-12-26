// Several products in one startup: both run, one team works on them, and the old one never disappears.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { OWN } from '../public/rules/products.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const live = (sim, minutes) => {
  for (let i = 0; i < minutes / 5; i++) {
    Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
    sim.step(5);
  }
};
// A startup with 200 users on a Tuesday at half past nine, and two people who work for it.
const founder = (seed = 7) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.s.ideas = ['chat', 'past', 'shop'];
  sim.chooseIdea('past');
  sim.addPoints(450);
  Object.assign(sim.s, { name: 'Old', cash: 900000, feesDue: false, sales: 5, soon: [], users: 200, spread: true });
  Object.assign(sim.s, { t: 1440 + 9.5 * 60, workplace: 'small', paidUntil: 99, chatPlan: [] });
  for (const role of ['builder', 'tester']) {
    const p = sim.hire(
      sim.s.candidates.findIndex(c => c.role === role && !sim.whyCandidate(c)),
      'month',
    );
    p.flaky = false;
  }
  sim.step(1);
  return sim;
};
const two = seed => {
  const sim = founder(seed);
  assert.ok(sim.openProduct('shop', 'New'));
  return sim;
};
const old = (sim, fn) => sim.inside(1, fn);
const copy = sim => structuredClone(Object.fromEntries(OWN.map(k => [k, sim.s[k]])));

test('a new product does not touch the old one', () => {
  const sim = founder(),
    before = copy(sim);
  assert.ok(sim.openProduct('shop', 'New'));
  assert.deepEqual([sim.s.name, sim.s.users, sim.s.points, sim.s.level], ['New', 0, 0, 0]);
  assert.deepEqual(
    old(sim, () => copy(sim)),
    before,
  );
  assert.equal(sim.s.staff.length, 2);
  assert.equal(sim.whyNewProduct(), 'You run 2 already. That is the most');
  assert.equal(sim.openProduct('chat'), false);
  assert.equal(sim.productList.length, 2);
});

test('both earn at midnight, and the sum is in the report', () => {
  const sim = two();
  sim.addPoints(70);
  Object.assign(sim.s, { users: 90, sales: 1, spread: true });
  const { cash } = sim.s;
  sim.s.staff = [];
  sim.s.t = 2 * 1440 - 3;
  sim.step(5);
  const { products, income, users } = sim.s.report;
  assert.deepEqual(
    products.map(x => x.name),
    ['New', 'Old'],
  );
  assert.ok(products.every(x => x.income > 0));
  assert.equal(income, products[0].income + products[1].income);
  assert.equal(users, products[0].users + products[1].users);
  assert.ok(sim.s.cash !== cash);
  assert.equal(
    old(sim, () => sim.s.history.length),
    1,
  );
});

test('the old team stays on the old product until you move them', () => {
  const sim = two(),
    p = sim.s.staff[0],
    points = old(sim, () => sim.s.points);
  sim.s.issue = null;
  live(sim, 120);
  assert.equal(sim.s.points, 0);
  assert.ok(old(sim, () => sim.s.points) > points);
  sim.setWork(p.id, [2]);
  live(sim, 60);
  assert.ok(sim.s.points > 0);
  assert.match(p.task.name, /\(New\)$/);
});

test('whoever works on both helps both a little less, gets unhappy, and asks for more pay', () => {
  const one = two(3),
    both = two(3);
  const work = sim => {
    const p = sim.s.staff[0];
    p.mood = 60;
    const was = [sim.s.points, old(sim, () => sim.s.points)];
    sim.worksFor(p, 0.5);
    return [sim.s.points - was[0], old(sim, () => sim.s.points) - was[1]];
  };
  both.setWork(both.s.staff[0].id, [1, 2]);
  both.s.staff[0].stuck = null;
  const [, a] = work(one),
    [b, c] = work(both);
  assert.ok(b > 0 && c < a && b + c > a, `${a} against ${b} and ${c}`);
  assert.ok(Math.abs(both.s.staff[0].done.part - one.s.staff[0].done.part) < 0.01, 'they are paid for the same hours');

  const p = both.s.staff[0];
  assert.equal(both.twiceNight(p), balance.products.both.night);
  let asked = false;
  for (let i = 0; i < 4 * 288 && !asked; i++) {
    live(both, 5);
    if (both.s.issue && both.s.issue.id !== 'twice') both.s.issue = null;
    asked = both.s.issue?.id === 'twice';
    p.mood = 60;
  }
  assert.ok(asked);
  assert.match(both.s.chat.map(m => m.text).join(), /two jobs/);
  const { pay } = p;
  both.answerIssue(0);
  assert.ok(p.pay > pay * 1.25);
  assert.equal(both.twiceNight(p), balance.products.both.nightPaid);
  both.setWork(p.id, [1]);
  assert.equal(both.twiceNight(p), 0);
});

test('the team hears about it in the one group chat, and your answer decides who works on what', () => {
  for (const [i, on] of [
    [0, [1]],
    [1, [1, 2]],
  ]) {
    const sim = two();
    live(sim, 25);
    assert.equal(sim.s.issue?.id, 'another');
    assert.match(sim.s.chat.map(m => m.text).join(), /Another app\? New\? We are still busy with Old/);
    sim.answerIssue(i);
    for (const p of sim.s.staff) assert.deepEqual(sim.worksOn(p), on);
    assert.equal(!!sim.s.wish, i === 0);
  }
});

test('there is somebody for every job who knows the new idea, and they are faster on it', () => {
  const sim = two();
  for (const role of ['builder', 'tester', 'promoter'])
    assert.ok(sim.s.candidates.some(c => c.role === role && sim.knowsIt(c) && !sim.whyCandidate(c)));
  const i = sim.s.candidates.findIndex(c => c.role === 'builder' && sim.knowsIt(c) && !sim.whyCandidate(c)),
    p = sim.hire(i, 'week');
  assert.deepEqual(sim.worksOn(p), [2]);
  assert.ok(sim.outputOf(p) > old(sim, () => sim.outputOf(p)));
});

test('notifications and later events belong to the right product', () => {
  const sim = founder();
  sim.soon(30, 'postBrings', { id: 0, n: 3 });
  sim.alert({ kind: 'startup', title: 'A', text: 'b', go: 'dash:inbox' });
  sim.openProduct('shop', 'New');
  const users = old(sim, () => sim.s.users);
  live(sim, 40);
  assert.equal(sim.s.users, 0);
  assert.equal(old(sim, () => sim.s.users) - users, 3);
  assert.ok(sim.s.alerts.some(a => a.go === 'in:1,dash:inbox'));
  old(sim, () => sim.alert({ kind: 'startup', title: 'C', text: 'd', go: 'ad:3' }));
  const a = sim.s.alerts.at(-1);
  assert.deepEqual([a.title, a.go], ['Old: C', 'in:1,ad:3']);
  sim.sawPage('ad:3'); // the same page of the product in front is another page
  assert.ok(!a.read);
  sim.workOn(1);
  sim.sawPage('ad:3');
  assert.ok(a.read);
});

test('a level of the product that you do not look at is a notification, not a party', () => {
  const sim = two(),
    heard = [];
  sim.on = kind => heard.push(kind);
  old(sim, () => sim.addPoints(99999));
  assert.ok(!heard.includes('level'));
  assert.ok(sim.s.alerts.some(a => a.title === 'Old: New level'));
  sim.addPoints(60);
  assert.ok(heard.includes('level'));
});

test('the price, invitations and sales of a day count for each product', () => {
  const sim = two();
  old(sim, () => sim.setPrice('high'));
  assert.equal(sim.whyPrice('low') || '', '');
  sim.setPrice('low');
  assert.equal(
    old(sim, () => sim.s.price),
    'high',
  );
  assert.equal(sim.s.price, 'low');
});

test('you can close one, and the team works on the one that is left', () => {
  const sim = two();
  sim.setWork(sim.s.staff[0].id, [2]);
  assert.ok(sim.closeProduct(2));
  assert.equal(sim.s.name, 'Old');
  assert.ok(!sim.severalProducts);
  for (const p of sim.s.staff) assert.deepEqual(sim.worksOn(p), [1]);
  assert.equal(sim.closeProduct(1), false);
  live(sim, 3 * 1440);
  assert.ok(sim.openProduct('chat'));
  assert.equal(sim.s.sid, 3);
});

test('an old save works as before, and a new save keeps both', () => {
  const s = JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url))),
    was = new Sim(structuredClone(balance), s, dice(2));
  assert.deepEqual([was.s.sid, was.s.parked, was.s.lost], [1, [], null]);
  const sim = two(),
    next = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(2));
  assert.deepEqual(next.productList, sim.productList);
  live(next, 1440);
});

test('the product that an older version threw away can come back', () => {
  const sim = founder();
  sim.s.history = [
    [1000, 120],
    [1000, 180],
    [1000, 200],
    [1000, 0],
    [1000, 2],
  ];
  Object.assign(sim.s, {
    t: 5 * 1440 + 9.5 * 60,
    idea: 'chat',
    users: 2,
    points: 90,
    level: 1,
    people: {},
    accounts: [],
  });
  sim.s.ads.list = [];
  const late = sim.hire(
    sim.s.candidates.findIndex(c => c.role === 'promoter' && !sim.whyCandidate(c)),
    'month',
  );
  const save = JSON.parse(JSON.stringify(sim.s));
  for (const k of ['sid', 'sids', 'since', 'daily', 'parked', 'lost']) delete save[k];
  const next = new Sim(structuredClone(balance), save, dice(2));
  assert.equal(next.s.lost.users, 200);
  assert.equal(next.s.lost.from, 3);
  assert.ok(next.s.alerts.some(a => a.go === 'lost:'));
  assert.ok(next.bringBack('past', 'Back'));
  const back = next.productList.find(x => x.name === 'Back');
  assert.equal(back.users, 200);
  assert.ok(back.income > 0 && back.launched);
  assert.equal(next.s.lost, null);
  assert.equal(next.s.idea, 'chat');
  for (const p of next.s.staff) assert.deepEqual(next.worksOn(p), [p.id === late.id ? 1 : 2]);
  live(next, 1440);
});

test('Naya works for both, and what she does lands at the right one', () => {
  const sim = two();
  sim.addPoints(70);
  sim.s.sales = 1;
  sim.hireManager('month');
  live(sim, 6 * 60);
  const of = new Set(sim.s.manager.log.map(x => x.of));
  assert.ok(of.has('New') && of.has('Old'), [...of].join());
  const post = old(sim, () => sim.feed({ who: 'me', kind: 'story', text: 'x', likes: 0 }));
  assert.equal(post.in, 1);
  old(sim, () => sim.s.inbox.push({ k: 9999, n: 0, who: 'Ada', day: sim.day }));
  sim.s.manager.off = ['messages'];
  assert.ok(sim.leftForYou.some(([text, go]) => go === 'in:1,dash:inbox' && text.startsWith('Old: ')));
});

test('Colette asks for the right product, knows both numbers, and hires for the one that you name', () => {
  const sim = two();
  sim.hireSecretary('month');
  Object.assign(sim.s.sec.duty, { day: 'off', team: 'off', food: 'off', contracts: 'off' });
  sim.s.inbox = [];
  old(sim, () => (sim.s.inbox = [{ k: 9999, n: 0, who: 'Ada', day: sim.day }]));
  sim.s.issue = null;
  live(sim, 15);
  assert.equal(sim.s.sec.q?.kind, 'customer');
  assert.match(sim.s.sec.chat.at(-1).text, /^Old: Ada, a customer/);
  assert.ok(sim.secChoices.length);
  sim.secAnswer(sim.secChoices.findIndex(c => !c.why));
  assert.ok(old(sim, () => sim.s.inbox[0].answer !== undefined));
  sim.secOrder('how are the numbers');
  assert.match(sim.s.sec.chat.at(-1).text, /• New: [\s\S]*• Old: /);
  sim.s.issue = null;
  sim.secOrder('find a developer for Old');
  assert.equal(sim.s.sec.looks[0]?.in, 1);
  live(sim, 90);
  assert.equal(sim.s.sec.q?.kind, 'hire');
  sim.secAnswer(0);
  assert.deepEqual(sim.worksOn(sim.s.staff.at(-1)), [1]);
});

test('two products for forty days: nothing breaks and every word is filled in', () => {
  for (const seed of [11, 12, 13]) {
    const sim = two(seed);
    sim.hireManager('month');
    sim.hireSecretary('month');
    for (const k in sim.s.sec.duty) sim.s.sec.duty[k] = 'do';
    sim.setWork(sim.s.staff[0].id, [1, 2]);
    sim.addPoints(60);
    sim.s.sales = 1;
    for (let d = 0; d < 40; d++) {
      live(sim, 1440);
      sim.s.cash = Math.max(sim.s.cash, 500000);
      if (sim.s.issue) sim.answerIssue(d % 2);
      if (d % 5 === 0) sim.workOn(sim.productIds[d % 2]);
      if (sim.s.staff.length < 4)
        sim.hire(
          sim.s.candidates.findIndex(c => !sim.whyCandidate(c)),
          'week',
        );
    }
    const words = JSON.stringify([sim.s.chat, sim.s.alerts, sim.s.sec.chat, sim.s.manager.log, sim.s.log]);
    assert.doesNotMatch(words, /undefined|NaN|\{(it|other|best|a|b)\}/);
    assert.ok(Number.isFinite(sim.s.cash) && sim.productList.every(x => Number.isFinite(x.users)));
    assert.equal(sim.front || 0, 0);
  }
});
