// Your investors after the deal: they come every week, a promise counts, and what you gave away has consequences.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import * as W from '../public/backers.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const B = balance.backers;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A startup that sold 10% on a Monday. Everything that comes by itself is switched off.
const founder = ({ seed = 5, own = 10, users = 400 } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, { cash: 900000, feesDue: false, sales: 5, soon: [], users, t: 7 * 1440 + 9.5 * 60 });
  sim.s.own -= own;
  sim.newBacker({ name: 'Madame Eyenga', likes: 'users', cash: 300000, own });
  return sim;
};
const toMeeting = sim => {
  sim.s.t = (sim.s.meets - 1) * 1440 + (B.fromHour + 0.2) * 60;
  sim.s.queue = [];
};
const meeting = (sim, answer = 0, promise = 1) => {
  toMeeting(sim);
  sim.startReview();
  const r = sim.s.review;
  sim.answerReview(answer);
  sim.makePromise(promise);
  sim.endReview();
  return r;
};

test('the first meeting is on a Thursday, some days after the deal, and the game asks you', () => {
  const sim = founder();
  assert.equal((sim.s.meets - 1) % 7, B.weekday);
  assert.ok(sim.s.meets >= sim.day + B.firstAfter);
  assert.match(sim.whyReview(), /They come/);
  assert.ok(sim.mustsAhead.length);
  toMeeting(sim);
  assert.equal(sim.mustNow.id, 'review');
  assert.equal(sim.why('review'), '');
});
test('a promise that you keep brings trust, opens the next round, and the next one is bigger', () => {
  const sim = founder(),
    { trust } = sim.s.backers[0];
  assert.match(sim.whyNewMoney(), /Keep one promise/);
  sim.s.users = sim.s.promise.want;
  const r = meeting(sim);
  assert.ok(r.kept);
  assert.ok(sim.s.backers[0].trust > trust);
  assert.equal(sim.whyNewMoney(), '');
  assert.equal(sim.s.kept, 1);
  assert.ok(sim.s.promise.want > sim.s.users);
  assert.equal(sim.s.meets, sim.day + 7);
  assert.equal(sim.reviewOpen, false);
});
test('a promise that you break costs trust, and a lie costs more than the truth', () => {
  const run = pick => {
    const sim = founder();
    toMeeting(sim);
    sim.startReview();
    assert.ok(!sim.s.review.kept);
    const a = sim.s.review.answers.map(x => x.trust);
    sim.answerReview(a.indexOf(Math[pick](...a)));
    sim.makePromise(0);
    return sim.s.backers[0].trust;
  };
  assert.ok(run('max') < B.start);
  assert.ok(run('min') < run('max'));
});
test('nobody at the meeting: they are angry, and the week goes on', () => {
  const sim = founder(),
    { meets } = sim.s;
  sim.s.t = meets * 1440 + 8 * 60;
  sim.backersMorning();
  assert.ok(sim.s.backers[0].trust <= B.start - B.noShow);
  assert.equal(sim.s.meets, meets + 7);
});
test('their part of the profit goes to them, and only of the profit', () => {
  const sim = founder({ own: 20 });
  sim.s.week.rev = 100000;
  sim.s.week.costs = 40000;
  const { cash } = sim.s;
  assert.equal(sim.paysShare(), 12000);
  assert.equal(sim.s.cash, cash - 12000);
  sim.s.week.costs = 200000;
  assert.equal(sim.paysShare(), 0);
});
test('the more you give, the more they decide', () => {
  const few = founder({ own: 10 }),
    some = founder({ own: 25 }),
    most = founder({ own: 55 });
  assert.deepEqual(
    [few, some, most].map(s => s.control),
    ['free', 'ask', 'vote'],
  );
  for (const s of [few, some, most]) s.s.backers[0].trust = 40;
  assert.equal(few.whyBackers(B.bigFrom), '');
  assert.match(some.whyBackers(B.bigFrom), /say no/);
  assert.equal(some.whyBackers(B.bigFrom, false), '', 'an office is for the company');
  assert.match(most.whyBackers(B.bigFrom, false), /say no/);
  assert.equal(most.whyBackers(B.bigFrom - 1), '');
});
test('they take the money away from you when you lost the vote and their trust, and give it back', () => {
  const sim = founder({ own: 55 });
  sim.s.backers[0].trust = 30;
  meeting(sim, 0, 0);
  assert.equal(sim.control, 'held');
  assert.match(sim.whyBackers(B.bigFrom, false), /hold the money/);
  sim.s.users = 1e4;
  sim.s.bugs = 0;
  sim.s.week.rev = 1e7;
  meeting(sim, 0, 0);
  assert.equal(sim.control, 'vote');
});
test('you can buy a part back, later, and only from somebody who trusts you', () => {
  const sim = founder(),
    [b] = sim.s.backers;
  assert.match(sim.whyBuyBack(b), /at least/);
  sim.s.t += B.backAfter * 1440;
  const price = sim.buyBackPrice(b);
  assert.ok(price > b.paid);
  sim.s.cash = price;
  assert.ok(sim.buyBack(b.name));
  assert.equal(sim.s.cash, 0);
  assert.equal(sim.s.own, 100);
  assert.equal(sim.reviewDay, 0);
  assert.equal(sim.s.promise, null);
});
test('an older save: whoever gave you money before is here now', () => {
  const sim = founder(),
    save = JSON.parse(JSON.stringify(sim.s));
  for (const k of ['backers', 'promise', 'meets', 'kept', 'keptNow', 'held', 'review', 'week', 'fin', 'apps'])
    delete save[k];
  delete save.sec.did;
  save.rounds = [{ by: Object.keys(balance.raising.funds || {})[0] || 'kindle', cash: 1, own: 2 }];
  save.raised = [{ by: 'eyenga', round: 0, cash: 150000, own: 8 }];
  save.rounds = [];
  const old = new Sim(structuredClone(balance), save, dice(2));
  assert.deepEqual(
    old.s.backers.map(b => [b.name, b.own]),
    [['Madame Eyenga', 8]],
  );
  assert.ok(old.s.promise && old.hasApp('funding'));
  old.step(10);
});
test('every question has three answers, and no line has a hole', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const sim = founder({ seed, own: 20 + seed * 5 });
    for (let i = 0; i < 6; i++) {
      if (i % 2) Object.assign(sim.s, { users: 5000, bugs: 0 });
      Object.assign(sim.s.week, { rev: 60000, you: i * 20000, costs: 30000 });
      sim.backerChecks();
      const r = meeting(sim, i % 3, i % 3);
      assert.equal(r.answers.length, 3);
      assert.equal(r.offers.length, 3);
      assert.doesNotMatch(JSON.stringify([r, sim.s.log, sim.s.feed]), /\{\w+\}|undefined|NaN/);
    }
  }
  for (const [k, q] of Object.entries(W.QUESTIONS)) assert.equal(q.answers.length, 3, k);
});
