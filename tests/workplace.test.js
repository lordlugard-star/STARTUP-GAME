// The office that you rent for your team: desks, rent, losing it, and saves from before it existed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { WORKPLACES } from '../public/workplaces.js';
import { OFFICE_ROOMS } from '../public/office-rooms.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url))),
  { floors, homeDesks, days, grace } = balance.workplaces;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const start = (cash = 5000000) => {
  const sim = new Sim(structuredClone(balance), null, dice(5));
  sim.s.cash = cash;
  return sim;
};
const hire = (sim, n) => {
  for (let i = 0; i < n; i++) {
    sim.s.candidates = [{ name: `P${i}`, role: 'tester', skill: 1, pay: 4000, seed: i, flaky: false, asked: [] }];
    if (!sim.hire(0, 'month')) return i;
  }
  return n;
};
const midnights = (sim, n) => {
  for (let i = 0; i < n; i++) {
    sim.s.t += 1440;
    sim.officeNight();
  }
};

test('every office has words, a room, and as many desks as it promises', () => {
  assert.deepEqual(Object.keys(WORKPLACES), Object.keys(floors));
  assert.deepEqual(Object.keys(OFFICE_ROOMS), Object.keys(floors));
  for (const [id, o] of Object.entries(floors)) assert.equal(OFFICE_ROOMS[id].desks.length, o.desks, id);
});
test('a home has the same few desks, however big it is, and an office has more', () => {
  const sim = start();
  sim.s.office = 'villa';
  assert.equal(hire(sim, 5), homeDesks);
  assert.match(sim.whyHire(), /Rent an office/);
  assert.ok(sim.rentOffice('small'));
  assert.equal(hire(sim, 9), floors.small.desks - homeDesks);
  assert.match(sim.whyHire(), /bigger office/);
});
test('changing floors counts the days you already paid, and a floor must fit the team', () => {
  const sim = start();
  sim.rentOffice('small');
  const before = sim.s.cash;
  assert.ok(sim.rentOffice('floor'));
  assert.equal(before - sim.s.cash, floors.floor.rent - floors.small.rent);
  hire(sim, 5);
  assert.equal(sim.whyRent('small'), 'Too small for your team');
});
test('the rent is taken once a month', () => {
  const sim = start();
  sim.rentOffice('small');
  const after = sim.s.cash;
  midnights(sim, days);
  assert.equal(sim.s.cash, after);
  midnights(sim, 1);
  assert.equal(sim.s.cash, after - floors.small.rent);
  assert.equal(sim.bookNow.lines.find(l => l.id === 'office').n, -2 * floors.small.rent);
  midnights(sim, days - 1);
  assert.equal(sim.s.cash, after - floors.small.rent);
  midnights(sim, 1);
  assert.equal(sim.s.cash, after - 2 * floors.small.rent);
});
test('without the rent you get some days, then everybody is back in your home and shares the desks', () => {
  const sim = start();
  sim.rentOffice('small');
  hire(sim, 4);
  sim.s.cash = 100;
  midnights(sim, days + grace);
  assert.equal(sim.s.workplace, 'small');
  assert.ok(sim.s.log.some(m => /gives you 1 day\./.test(m.text)));
  midnights(sim, 1);
  assert.equal(sim.s.workplace, '');
  assert.equal(sim.s.staff.length, 4); // nobody is sent away
  assert.equal(sim.placeSpeed, homeDesks / 4);
});
test('your team works faster in a better office, and while you are there', () => {
  const sim = start();
  assert.equal(sim.placeSpeed, 1);
  sim.rentOffice('top');
  assert.equal(sim.placeSpeed, floors.top.team);
  sim.s.bossHere = true;
  assert.ok(sim.placeSpeed > floors.top.team);
});
test('greeting your own team does not bring users', () => {
  const sim = start();
  hire(sim, 1);
  Object.assign(sim.s, { level: 1, users: 5, sales: 1 });
  const { users } = sim.s;
  sim.enqueue('chat', sim.s.staff[0].id);
  sim.begin();
  for (let i = 0; i < 30 && sim.s.queue.length; i++) sim.tick(1);
  assert.equal(sim.s.queue.length, 0);
  assert.equal(sim.s.users, users);
});
test('an older save with a big team gets an office, and a small team stays at home', () => {
  const old = n => {
    const sim = start();
    sim.rentOffice('top');
    hire(sim, n);
    const s = JSON.parse(JSON.stringify(sim.s));
    delete s.workplace;
    delete s.paidUntil;
    return new Sim(structuredClone(balance), s, dice(5));
  };
  const big = old(6);
  assert.equal(big.s.workplace, 'floor');
  assert.ok(big.s.paidUntil > big.day);
  assert.equal(big.noDesk, '');
  assert.equal(old(2).s.workplace, '');
});
