// The Pay button that you build by hand, see rules/pay-button.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { FAULTS, CHECKS, LINES } from '../public/pay-button.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
// Always the same numbers, so that a failure comes back.
function random(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
function founder(seed = 7) {
  const sim = new Sim(balance, null, random(seed)),
    { s } = sim;
  sim.choosePath('builder');
  s.idea = 'past';
  s.level = 1;
  s.points = 60;
  sim.join('friends', 10);
  s.t = 10 * 60;
  return sim;
}
// Builds it up to the first tap.
function written(seed) {
  const sim = founder(seed);
  sim.startPayButton();
  sim.shapePay({ x: 50, y: 80, label: 'Pay {price}' });
  sim.payLooksGood();
  for (const id of ['take', 'open', 'thank']) sim.addPayStep(id);
  return sim;
}
const repair = sim => sim.fixPay(0);

test('every fault has a line, a test that finds it or a first tap, and two changes', () => {
  for (const [id, x] of Object.entries(FAULTS)) {
    assert.ok(LINES[x.line], id);
    assert.equal(x.fixes.length, 2);
    assert.ok(x.fixes[1][1] && !x.fixes[0][1]);
    assert.equal(!!x.check, !!x.post);
    if (x.check) assert.ok(CHECKS[x.check]);
  }
});

test('slow and clean: place it, order the steps, find both faults, ship, and more people pay', () => {
  for (let seed = 1; seed < 30; seed++) {
    const sim = written(seed),
      w = sim.s.payButton;
    assert.ok(w.bug && w.flaw && FAULTS[w.bug].line !== FAULTS[w.flaw].line);
    assert.equal(sim.shipPay(), null, 'not before it works');
    assert.ok(sim.tryPay().what);
    const wrong = sim.payCode.filter(l => sim.payLineIsWrong(l.id));
    assert.equal(wrong.length, 1);
    assert.ok(sim.fixPay(1).text);
    assert.ok(sim.payHunts, 'the other change does not repair it');
    repair(sim);
    assert.ok(sim.tryPay().good);
    let found = 0;
    for (const id of Object.keys(CHECKS)) {
      if (sim.checkPay(id).good) continue;
      found++;
      repair(sim);
    }
    assert.equal(found, 1);
    const { cash } = sim.s,
      r = sim.shipPay();
    assert.equal(sim.s.cash, cash + r.paid);
    assert.ok(r.after.daily >= r.before.daily && !r.skipped);
    assert.ok(!sim.s.soon.some(x => x.rule === 'payBites'));
    assert.ok(!/[{}]\w+}/.test(sim.payCode.map(l => l.code + l.means).join()));
  }
});

test('the wrong order shows what goes wrong, and you can start the order again', () => {
  const sim = founder();
  sim.startPayButton();
  sim.payLooksGood();
  for (const id of ['open', 'take', 'thank']) sim.addPayStep(id);
  assert.ok(sim.tryPay().order);
  sim.clearPaySteps();
  for (const id of ['take', 'thank', 'open']) sim.addPayStep(id);
  assert.ok(!sim.tryPay().order);
});

test('fast and messy: later nobody can pay, it costs money until you fix it, and then it is over', () => {
  const sim = written(3),
    { s } = sim,
    w = s.payButton;
  sim.tryPay();
  repair(sim);
  const { bugs } = s;
  assert.equal(sim.shipPay().skipped, 3);
  assert.ok(s.bugs > bugs);
  s.users = 100;
  s.t = Math.floor(s.t / 1440) * 1440 + 11 * 60;
  s.soon.find(x => x.rule === 'payBites').t = s.t;
  sim.step(5);
  assert.ok(w.down && sim.payHunts);
  assert.ok(s.feed.some(p => p.shot === w.bug));
  assert.ok(sim.openAlerts.some(a => a.go === 'laptop:pay'));
  sim.step(120);
  assert.ok(w.down.lost > 0 && sim.payPart < 1);
  const r = repair(sim);
  assert.ok(r.good && r.lost > 0 && !w.down);
  assert.equal(w.stage, 'live');
  sim.payBites({ since: w.since - 1 });
  assert.ok(!w.down, 'an old button does not break a new one');
});

test('a wrong line that you see yourself does not bite later', () => {
  const sim = written(5),
    w = sim.s.payButton;
  sim.tryPay();
  repair(sim);
  sim.shipPay();
  const { flaw } = w;
  assert.ok(sim.spotPay(FAULTS[flaw].line));
  repair(sim);
  assert.equal(w.stage, 'live');
  sim.payBites({ since: w.since, flaw });
  assert.ok(!w.down);
});

test('few bugs are safe, many bugs break it, and a tester finds the line', () => {
  const sim = written(9),
    { s } = sim,
    w = s.payButton;
  sim.tryPay();
  repair(sim);
  sim.shipPay();
  w.flaw = '';
  w.calm = 0;
  s.soon = [];
  s.bugs = balance.payButton.safeBugs;
  for (let i = 0; i < 50; i++) sim.payMorning();
  assert.equal(s.soon.length, 0);
  s.bugs = 40;
  for (let i = 0; i < 50 && !s.soon.length; i++) sim.payMorning();
  assert.equal(s.soon.length, 1);
  s.t = Math.floor(s.t / 1440) * 1440 + 10 * 60;
  sim.payBites(s.soon.pop().data);
  assert.ok(w.down);
  s.staff.push({ role: 'tester', name: 'Nadia', id: 'x' });
  s.t += balance.payButton.testerHours * 60 + 1;
  sim.payTick(1);
  assert.ok(!w.down);
});

test('a new idea has no Pay button, and an old save can still build one', () => {
  const sim = written();
  sim.s.ideas.push('chat');
  sim.chooseIdea('chat');
  assert.equal(sim.s.payButton.stage, 'new');
  const old = JSON.parse(JSON.stringify(founder().s));
  delete old.payButton;
  const again = new Sim(balance, old);
  assert.ok(again.payOpen);
});
