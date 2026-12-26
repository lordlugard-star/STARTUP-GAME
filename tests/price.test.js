// Your own price: what it does, the advice, and prices from older saves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const running = (own = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(5));
  sim.s.ideas = ['past', 'shop'];
  sim.chooseIdea('past');
  sim.addPoints(60);
  Object.assign(sim.s, { users: 300, spread: true, soon: [], cash: 500000 }, own);
  return sim;
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('a higher price: fewer pay, fewer come and more leave', () => {
  const sim = running(),
    seen = [];
  for (let n = 100; n <= sim.highestPrice; n += 100) {
    sim.setPrice(n);
    assert.equal(sim.price, n);
    seen.push([sim.payingShare, sim.growthBoost, -sim.lossBoost]);
  }
  for (const k of [0, 1, 2])
    for (let i = 1; i < seen.length; i++) assert.ok(seen[i][k] <= seen[i - 1][k], `${k}, ${i}`);
});

test('any price is possible, but not below zero or above the limit', () => {
  const sim = running();
  for (const [n, is] of [
    [-50, 0],
    ['1312', 1300],
    [1e9, sim.highestPrice],
    ['x', 0],
  ]) {
    sim.setPrice(n);
    assert.equal(sim.s.price, is);
  }
  assert.equal(sim.highestPrice, 4 * sim.usualPrice);
});

test('the advice is in the middle, and beats much lower and much higher prices', () => {
  for (const own of [
    {},
    { users: 20, spread: false },
    { bugs: 40 },
    { level: 3, users: 900 },
    { level: 5, users: 5000 },
  ]) {
    const sim = running(own),
      best = sim.advisedPrice,
      earned = n => sim.priceForecast(n).earned;
    assert.ok(best > 0.4 * sim.usualPrice && best < 2 * sim.usualPrice, `${best}`);
    assert.ok(earned(best) >= earned(best / 2) && earned(best) >= earned(best * 2));
    assert.equal(sim.priceVerdict(best), 'fine');
    assert.equal(sim.priceVerdict(0), 'free');
    assert.equal(sim.priceVerdict(best / 2), 'low');
    assert.equal(sim.priceVerdict(best * 2), 'high');
    assert.equal(sim.s.price, null, 'looking changes nothing');
  }
});

test('the forecast says what really happens in the first night', () => {
  const sim = running({ hype: 20 }),
    { daily } = sim.priceForecast(2000);
  sim.setPrice(2000);
  assert.equal(sim.dailyIncome, daily);
  sim.b.price.days = 1;
  const { users } = sim.priceForecast(2000);
  sim.s.accounts = [];
  assert.equal(sim.productNight(1).users, users);
});

test('the ways to earn more are real, the best first', () => {
  const sim = running({ bugs: 12 }),
    ways = sim.waysToEarn,
    before = sim.payingShare;
  assert.ok(ways.length && ways.every(([, n], i) => n > 0 && (!i || n <= ways[i - 1][1])));
  sim.s.bugs = 0;
  const [, more] = ways.find(([id]) => id === 'bugs');
  assert.equal(more, Math.round((sim.payingShare - before) * sim.s.users * sim.payEach));
});

test('a price that you chose stays when the product gets better, and the game tells you', () => {
  const sim = running();
  sim.setPrice(500);
  sim.addPoints(400);
  assert.equal(sim.s.level, 2);
  assert.equal(sim.price, 500);
  assert.ok(sim.s.alerts.some(a => a.go === 'dash:price'));
  const other = running();
  other.addPoints(400);
  assert.equal(other.price, other.usualPrice, 'never chosen: it goes up by itself');
});

test('the four prices of older saves are the same parts of the usual price, which went up in 0.48.0', () => {
  // [old price, level, the part who pay, what each paid a day in 0.45.0]
  for (const [old, level, share, each] of [
    ['free', 1, 0, 0],
    ['low', 2, 0.55, 37.5],
    ['fair', 3, 0.4, 75],
    ['high', 5, 0.24, 180],
    ['nonsense', 1, 0.4, 50],
  ]) {
    const save = JSON.parse(JSON.stringify(running({ level, points: 1 }).s));
    save.price = old;
    const sim = new Sim(structuredClone(balance), save, dice(5));
    near(sim.payingShare, share);
    const { incomePerUserPerDay } = balance.product.levels[level - 1];
    near(sim.payEach, (each * incomePerUserPerDay) / balance.price.before48[level - 1]);
  }
});

test('a waiting product of an older save keeps its price too', () => {
  const first = running();
  assert.ok(first.openProduct('shop', 'New'));
  const save = JSON.parse(JSON.stringify(first.s));
  save.parked[0].price = 'high';
  save.price = 'low';
  const sim = new Sim(structuredClone(balance), save, dice(5));
  assert.equal(sim.s.price, 0.6 * sim.usualPrice);
  assert.equal(
    sim.inside(1, () => sim.price),
    sim.inside(1, () => 1.8 * sim.usualPrice),
  );
});

test('a price from before 0.48.0 goes up once, with the usual price, and nobody leaves because of it', () => {
  const save = JSON.parse(JSON.stringify(running({ price: 1200, level: 2, points: 450 }).s));
  delete save.payers; // how a save of 0.46.0 looks
  delete save.bugsTold;
  const sim = new Sim(structuredClone(balance), save, dice(5));
  assert.equal(sim.s.price, 2650); // 1200 of 1875 is as much as 2650 of 4125
  assert.ok(sim.s.alerts.some(a => a.title.includes('more money')));
  const again = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(5));
  assert.equal(again.s.price, 2650);
  assert.equal(again.s.alerts.length, sim.s.alerts.length);
  const free = JSON.parse(JSON.stringify(running({ price: 0 }).s));
  delete free.payers;
  assert.equal(new Sim(structuredClone(balance), free, dice(5)).s.price, 0);
});

test('bugs send people away, but never so many that the work was for nothing, and you hear it', () => {
  const sim = running({ bugs: 40 }),
    { s } = sim;
  assert.ok(sim.leavingPart > sim.leavingWith(10) && sim.leavingWith(10) > sim.leavingWith(0));
  assert.equal(sim.leavingWith(400), sim.leavingWith(1000));
  const heard = () => s.alerts.filter(a => /^Bugs sent \d+ people/.test(a.title)).length;
  s.alerts = [];
  sim.productNight(1);
  sim.productNight(1);
  assert.equal(heard(), 1, 'not every night');
  s.t += balance.product.bugNews.days * 1440;
  s.alerts = [];
  s.bugs = 0;
  sim.productNight(1);
  assert.equal(heard(), 0);
});
