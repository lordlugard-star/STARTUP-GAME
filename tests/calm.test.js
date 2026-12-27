// The calm rules: what you must not miss, and a phone that grows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { COMES } from '../public/rules/calm.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const founder = () => {
  const sim = new Sim(structuredClone(balance), null, dice(3));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  Object.assign(sim.s, { feesDue: false, soon: [] });
  return sim;
};
test('a new phone is small, and grows with the startup', () => {
  const sim = founder(),
    there = () => Object.keys(COMES).filter(id => sim.hasApp(id));
  assert.deepEqual(there(), ['startup']);
  sim.addPoints(80);
  assert.ok(there().includes('team') && !there().includes('ads'));
  sim.s.sales = 1;
  assert.ok(there().includes('ads'));
  assert.ok(sim.newApp('ads'));
  sim.sawApp('ads');
  sim.s.sales = 0;
  assert.ok(sim.hasApp('ads') && !sim.newApp('ads'), 'what came once stays');
});
test('Pitch Night asks you once, and no is no', () => {
  const sim = founder();
  sim.addPoints(80);
  Object.assign(sim.s, { sales: 3, users: 150, t: 4 * 1440 + (balance.pitchNight.fromHour + 0.1) * 60 });
  while (sim.weekday !== 5) sim.s.t += 1440;
  assert.equal(sim.mustNow?.id, 'pitch');
  assert.ok(sim.mustsAhead.length === 0 || sim.mustsAhead[0].day >= sim.day);
  sim.skipMust('pitch');
  assert.equal(sim.mustNow, undefined);
});
test('Colette says it the evening before and an hour before, and tells you what she did', () => {
  const sim = founder();
  sim.addPoints(80);
  Object.assign(sim.s, { sales: 3, users: 150, cash: 200000, t: 5 * 1440 + 9.5 * 60 });
  sim.s.t = (Math.floor(sim.day / 7) * 7 + 4) * 1440 + 9.5 * 60; // Friday
  sim.hireSecretary('month');
  sim.s.sec.day = { day: sim.day, brief: 1 };
  const about = () => sim.s.sec.chat.filter(m => m.loud && /Pitch Night/.test(m.text)).length;
  sim.s.t += 10 * 60;
  sim.secAhead();
  sim.secAhead();
  assert.equal(about(), 1);
  sim.s.t = sim.day * 1440 + (balance.pitchNight.fromHour - 1) * 60;
  sim.s.sec.day = { day: sim.day, brief: 1 };
  sim.secAhead();
  sim.secAhead();
  assert.equal(about(), 2);
  assert.match(sim.order_did(), /reminded you/);
});
