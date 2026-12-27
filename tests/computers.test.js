// How your computer feels: the old laptop hangs, a better one does not and lets you click more often.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const founder = (day = 3) => {
  const sim = new Sim(structuredClone(balance), null, dice(5));
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  Object.assign(sim.s, { cash: 2e6, feesDue: false, soon: [], t: (day - 1) * 1440 + 600 });
  sim.s.queue = [{ id: 'build', on: true, m: 0, k: 1 }];
  return sim;
};
// How often it hangs in so many clicks.
const click = (sim, times) => {
  let n = 0;
  for (let i = 0; i < times; i++) {
    assert.ok(sim.laptopClick(true));
    if (sim.hangs) {
      n++;
      assert.equal(sim.laptopClick(true), '');
      assert.ok(sim.s.pc.line);
      sim.s.t = sim.s.pc.until;
    }
    sim.s.t = Math.max(sim.s.t, sim.s.laptopNext);
  }
  return n;
};

test('the old laptop hangs now and then, but not on your first day', () => {
  assert.equal(click(founder(1), 20), 0);
  const n = click(founder(), 40);
  assert.ok(n >= 5 && n <= 10, String(n));
});

test('one hit can wake it up, and you have only one', () => {
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const sim = founder();
    sim.rnd = dice(i + 3);
    sim.s.pc.left = 1;
    sim.laptopClick(true);
    const good = sim.hitLaptop();
    seen.add(good);
    assert.equal(sim.hangs, !good);
    assert.equal(sim.hitLaptop(), undefined);
  }
  assert.equal(seen.size, 2);
});

test('every better computer lets you click sooner, never hangs, and waits to be switched on', () => {
  let last = founder().laptopGap;
  for (const id of ['fastLaptop', 'gamingPc', 'proPc']) {
    const sim = founder();
    sim.buy(id);
    assert.equal(sim.s.pc.fresh, id);
    assert.ok(sim.laptopGap < last, id);
    last = sim.laptopGap;
    assert.equal(click(sim, 30), 0);
    sim.s.needs.fun = 50;
    sim.switchOn();
    assert.equal(sim.s.needs.fun, 50 + balance.laptop.newFun);
    assert.equal(sim.s.pc.fresh, '');
  }
});
