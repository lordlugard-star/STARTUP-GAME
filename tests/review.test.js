// Bugs that the code review of 0.53.0 found. Each test failed before its fix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const live = (sim, minutes) => {
  for (let i = 0; i < minutes / 5; i++) {
    Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
    sim.step(5);
  }
};
// A Tuesday at ten, with a famous product.
const founder = () => {
  const sim = new Sim(structuredClone(balance), null, dice(7));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.s.ideas = ['chat', 'shop'];
  sim.chooseIdea('chat');
  sim.addPoints(3500);
  Object.assign(sim.s, { cash: 1e6, feesDue: false, sales: 4, soon: [], users: 2000, spread: true, t: 1440 + 600 });
  return sim;
};

test('investors never leave you with less than nothing of your company', () => {
  const sim = founder();
  sim.s.own = 20;
  sim.rnd = () => 0; // they say yes
  sim.pitchResult('pitch');
  sim.pitchResult('pitch');
  assert.equal(sim.s.own, 1);
  // A save in which that already happened.
  const old = JSON.parse(JSON.stringify({ ...sim.s, own: -15 }));
  assert.equal(new Sim(structuredClone(balance), old).s.own, 1);
});

test('a new idea in place of the old one starts with its own price and without strangers', () => {
  const sim = founder();
  sim.setPrice(12000);
  sim.chooseIdea('shop');
  sim.addPoints(60);
  assert.equal(sim.price, sim.usualPrice);
  live(sim, 1440);
  assert.equal(sim.s.users, 0, 'nobody comes by themselves before the first sale');
});

test('answers that were on the way when you changed your idea do not stay open', () => {
  const sim = founder();
  sim.hireManager('week');
  sim.nayaOrder('find new users');
  while (!sim.s.orders.jobs.some(j => j.waits)) live(sim, 5);
  sim.reach('Moussa', 'link');
  sim.chooseIdea('shop');
  live(sim, 1440);
  assert.deepEqual(sim.s.dms, {}, 'nobody said no to an idea that they never saw');
  assert.equal(sim.s.orders.jobs.filter(j => j.waits).length, 0);
});

test('a save that cannot be opened is never lost', async () => {
  const kept = new Map();
  let room = Infinity;
  globalThis.fetch = async () => ({ json: async () => balance });
  globalThis.localStorage = {
    getItem: k => kept.get(k) ?? null,
    setItem(k, v) {
      const others = [...kept].reduce((a, [x, y]) => a + (x === k ? 0 : y.length), 0);
      if (others + v.length > room) throw new Error('full');
      kept.set(k, v);
    },
    removeItem: k => kept.delete(k),
  };
  const { KEY, setAside, takeBack } = await import('../public/ui/state.js');
  // Also with no space for a second copy, and when the text is damaged.
  for (const text of [JSON.stringify(founder().s), '{"v":2,"cash":5']) {
    kept.clear();
    kept.set(KEY, text);
    room = text.length + 10;
    setAside();
    assert.deepEqual([...kept], [[KEY + '-broken', text]]);
    takeBack();
    assert.deepEqual([...kept], [[KEY, text]], 'the next start tries it again');
  }
  // It never takes the place of the game that you play now.
  setAside();
  room = Infinity;
  kept.set(KEY, '{"v":2}');
  takeBack();
  assert.equal(kept.get(KEY), '{"v":2}');
});
