// The game house (pool, darts, okada) and the homes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Sim } from '../public/sim.js';
import { RIVALS } from '../public/play.js';
import { INTERIORS } from '../public/interiors.js';
import * as BAKED from '../public/baked-homes.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fresh = () => {
  const sim = new Sim(structuredClone(balance), null, dice(9));
  sim.feesCome();
  sim.s.cash = 100000;
  sim.s.needs = { energy: 90, food: 90, fun: 50, company: 50 };
  return sim;
};

test('playing pool: the stake, the first win and practice', () => {
  for (const id of Object.keys(RIVALS))
    for (const stake of RIVALS[id].stakes)
      for (const won of [true, false]) {
        const sim = fresh(),
          before = sim.s.cash;
        sim.step(60 * 9); // the afternoon
        const day = sim.s.cash - before;
        assert.ok(sim.startPool(id, stake));
        const r = sim.endPool(won);
        assert.equal(sim.s.cash, before + day - balance.play.cost.pool + (won ? stake : -stake));
        assert.equal(!!r.first, won);
        assert.equal(sim.s.poolGames, 1);
        assert.equal(sim.s.match, null);
      }
  const sim = fresh();
  assert.ok(!sim.startPool('bobo', 99999));
  sim.s.cash = 600;
  assert.ok(sim.whyStake('bobo', 500));
});
test('pool on the phone costs nothing, and a table that breaks gives the money back', () => {
  const sim = fresh();
  sim.step(60 * 9);
  const { cash } = sim.s,
    { fun } = sim.s.needs;
  assert.equal(sim.whyPhonePool(), '');
  sim.phonePoolDone(true);
  assert.equal(sim.s.poolGames, 0);
  sim.phonePoolDone(false);
  assert.equal(sim.s.poolGames, 1);
  assert.equal(sim.s.cash, cash);
  assert.ok(sim.s.needs.fun > fun);
  sim.s.queue = [{ id: 'class', on: true }];
  assert.ok(sim.whyPhonePool());
  sim.s.queue = [];
  sim.startPool('sam', 5000);
  sim.poolBroke();
  assert.equal(sim.s.cash, cash);
  assert.equal(sim.s.match, null);
});
test('a tired hand shakes, and class time at the game house can reach Dad', () => {
  const sim = fresh();
  assert.equal(sim.steady, 1);
  sim.s.needs.energy = 10;
  assert.ok(sim.steady < 0.4);
  sim.s.needs.energy = 90;
  sim.step(9 * 60 - sim.minuteOfDay);
  const trust = sim.s.school.trust;
  sim.rnd = () => 0;
  sim.leaveGames(5);
  assert.ok(sim.s.school.trust < trust);
  assert.ok(sim.s.log.some(m => m.who === 'dad' && m.text.includes('9:00')));
});
test('darts and okada pay what they say', () => {
  const sim = fresh();
  let cash = sim.s.cash;
  assert.deepEqual(sim.dartsDone(130), { record: true, prize: balance.play.dartsPrize });
  assert.equal(sim.s.cash, cash + balance.play.dartsPrize);
  assert.deepEqual(sim.dartsDone(50), { record: false, prize: 0 });
  assert.ok(sim.rushDone(400).record);
  assert.equal(sim.s.best.rush, 400);
  cash = sim.s.cash;
  assert.equal(sim.whyOkada(), '');
  sim.startOkada();
  assert.ok(sim.whyOkada());
  const r = sim.okadaDone(5000);
  assert.equal(r.pay, balance.play.okadaMax);
  assert.equal(sim.s.cash, cash + r.pay);
  sim.s.shop.push('bike');
  assert.ok(sim.okadaDone(5000).pay > r.pay);
  assert.equal(sim.okadaDone(20).repair, balance.play.okadaRepair);
});
test('homes: rent, buy, live without rent, and sell', () => {
  const sim = fresh();
  assert.ok(sim.whyMove('villa'));
  sim.s.cash = 9000000;
  sim.s.users = 3000;
  sim.move('flat');
  assert.equal(sim.s.office, 'flat');
  assert.equal(sim.s.cash, 9000000 - balance.offices.flat.moveCost);
  assert.equal(sim.rentNow, balance.offices.flat.rentPerDay);
  sim.buyHome('villa');
  assert.equal(sim.s.office, 'villa');
  assert.equal(sim.rentNow, 0);
  assert.equal(sim.dailyCosts.rent, 0);
  assert.ok(sim.s.log.some(m => m.text.includes('GRA')));
  sim.sellHome('villa'); // you live there
  assert.ok(sim.owns('villa'));
  sim.move('garage');
  const cash = sim.s.cash;
  sim.sellHome('villa');
  assert.ok(!sim.owns('villa'));
  assert.equal(sim.s.cash, cash + sim.sellPrice('villa'));
});
test('a better home and nice things make you lose needs more slowly', () => {
  const after = (home, shop) => {
    const sim = fresh();
    sim.s.office = home;
    sim.s.shop = shop;
    sim.step(240);
    return sim.s.needs;
  };
  const plain = after('garage', []),
    nice = after('villa', ['sofa', 'art']);
  for (const k of ['energy', 'fun', 'company']) assert.ok(nice[k] > plain[k], k);
});
test('saves from before the game house still load', () => {
  const old = JSON.parse(JSON.stringify(fresh().s));
  for (const k of ['match', 'beaten', 'poolGames', 'best', 'bought', 'lived']) delete old[k];
  const sim = new Sim(structuredClone(balance), old, dice(3));
  assert.deepEqual(sim.s.bought, []);
  assert.deepEqual(sim.s.best, { darts: 0, rush: 0 });
  sim.step(1440);
  assert.ok(sim.s.cash > 0);
});
test('every rival stands in the game house', () => {
  for (const r of Object.values(RIVALS))
    assert.ok(
      INTERIORS.gamehouse.staff.some(p => p.name === r.name),
      r.name,
    );
});

test('the file of every baked room is there, and you can stand where you play', () => {
  for (const [id, o] of Object.entries(INTERIORS)) {
    if (!o.baked) continue;
    const file = gunzipSync(fs.readFileSync(new URL(`../public/places/${o.baked}.bin`, import.meta.url))),
      size = file.readUInt32LE(0),
      { v, t, glass } = JSON.parse(file.subarray(4, 4 + size));
    assert.equal(file.length, 4 + size + t * 12 + glass * 28 + v * 16, `${id}: the file is cut off`);
    assert.ok(t < 100000, `${id}: too heavy for a small laptop`);
    for (const [act, at] of Object.entries(o.me)) {
      if (typeof at === 'string') continue;
      const [x, z] = at;
      assert.ok(x > 0 && x < o.w && z > 0 && z < o.d, `${id} ${act}: outside of the room`);
      assert.ok(
        !o.solids.some(([x0, z0, x1, z1, , , flat]) => !flat && x > x0 && x < x1 && z > z0 && z < z1),
        `${id} ${act}: in a thing`,
      );
    }
  }
});

test('the file and the picture of every baked home are there', () => {
  for (const [id, o] of Object.entries(BAKED)) {
    const file = gunzipSync(fs.readFileSync(new URL(`../public/places/${o.baked}.bin`, import.meta.url))),
      size = file.readUInt32LE(0),
      { v, t, glass } = JSON.parse(file.subarray(4, 4 + size));
    assert.equal(file.length, 4 + size + t * 12 + glass * 28 + v * 16, `${id}: the file is cut off`);
    assert.ok(t < 100000, `${id}: too heavy for a small laptop`);
    assert.ok(fs.existsSync(new URL(`../public/homes/${id}.webp`, import.meta.url)), `${id}: no picture`);
    assert.ok(balance.offices[id].price && balance.machines.room[id], `${id}: no numbers`);
  }
});
