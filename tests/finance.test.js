// Ferdinand, the finance manager: he counts right, understands you, collects, warns, and helps in front of investors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { ADVICE, QUICK, SAYS } from '../public/finance.js';
import { sumIn } from '../public/rules/finance.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const founder = ({ seed = 5, day = 9, hired = true } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, {
    cash: 200000,
    feesDue: false,
    sales: 5,
    soon: [],
    users: 200,
    t: (day - 1) * 1440 + 9.5 * 60,
  });
  if (hired) assert.ok(sim.hireFinance('month'));
  return sim;
};
const last = sim => sim.s.fin.chat.at(-1).text;
const day = (sim, ...lines) => {
  for (const [n, id] of lines) sim.book(n, id);
  sim.financeMorning();
  sim.bookMorning();
};

test('are we gaining: the money of investors does not count', () => {
  const sim = founder();
  sim.s.book.lines = [];
  day(sim, [5000, 'users'], [300000, 'investor'], [-8000, 'team'], [-2000, 'rent']);
  const w = sim.weekSum;
  assert.deepEqual([w.in, w.gift, w.spent, w.left], [5000, 300000, 10000, -5000]);
  assert.equal(w.out.you, 2000);
  sim.finOrder('are we gaining?');
  assert.match(last(sim), /5,000/);
  assert.match(last(sim), /investor|borrowed|lie/i);
});
test('he understands sums and says what you can carry', () => {
  assert.equal(sumIn('can i afford 500000?'), 500000);
  assert.equal(sumIn('can i afford 1,500,000'), 1500000);
  assert.equal(sumIn('buy a car for 2 million'), 2000000);
  assert.equal(sumIn('250k ok?'), 250000);
  const sim = founder();
  sim.finOrder('Can I afford 900000?');
  assert.match(last(sim), /We have/);
  sim.finOrder('can i afford it');
  assert.match(last(sim), /number/);
});
test('every line that you can tap is understood, and none has a hole', () => {
  for (const text of QUICK) {
    const sim = founder();
    sim.finOrder(text);
    assert.ok(!SAYS.lost.includes(last(sim)), text);
    assert.doesNotMatch(last(sim), /\{\w+\}|undefined|NaN/);
  }
  assert.ok(ADVICE.build.length > 1);
});
test('on Monday he reports once, and asks for your budget', () => {
  const sim = founder({ day: 8, hired: false });
  sim.s.t -= 2 * 1440;
  sim.hireFinance('month');
  sim.s.t += 2 * 1440;
  day(sim, [5000, 'users'], [-9000, 'team']);
  sim.s.staff[0].day--;
  sim.teamHour();
  const n = () => sim.s.fin.chat.filter(m => m.loud).length;
  for (let i = 0; i < 30; i++) sim.finTick();
  assert.equal(n(), 1);
  assert.equal(sim.finChoices.length, 3);
  sim.finAnswer(1);
  assert.ok(sim.s.fin.budget > 0);
  assert.equal(sim.finChoices.length, 0);
});
test('he collects from one customer a day and loses nobody', () => {
  const sim = founder();
  sim.b.finance.collects = 1;
  sim.s.accounts = [
    { ...{ id: 1, name: 'A', kind: 'good' }, owes: 700, missed: 1, paid: 0, cross: 0 },
    { ...{ id: 2, name: 'B', kind: 'good' }, owes: 700, missed: 1, paid: 0, cross: 0 },
  ];
  const { cash } = sim.s;
  sim.collects();
  assert.equal(sim.s.cash, cash + 700);
  assert.equal(sim.s.accounts.length, 2);
  assert.equal(sim.s.fin.got, 700);
});
test('before the investors come he prepares you, and in the meeting he helps', () => {
  const sim = founder();
  sim.newBacker({ name: 'Madame Eyenga', cash: 300000, own: 10 });
  assert.ok(sim.financeHelps > 0);
  assert.match(sim.prepNow(), /people use it/);
  sim.fire(sim.finance.id);
  assert.equal(sim.financeHelps, 0);
});
test('weeks with him: nothing breaks', () => {
  for (const seed of [1, 2]) {
    const sim = founder({ seed });
    sim.hireSecretary('month');
    for (let i = 0; i < (20 * 1440) / 10; i++) {
      Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
      sim.s.cash = Math.max(sim.s.cash, 50000);
      sim.step(10);
    }
    assert.doesNotMatch(JSON.stringify([sim.s.fin.chat, sim.s.sec.chat]), /\{\w+\}|undefined|NaN/);
    assert.ok(sim.s.fin.chat.length > 3);
  }
});
