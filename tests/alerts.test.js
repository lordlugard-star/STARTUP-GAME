// Notifications: what comes up on the screen, when, and what only waits in the list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url))),
  { gap, again, days, keep } = balance.alerts;
const game = saved => new Sim(structuredClone(balance), saved, () => 0.5);
const quiet = () => {
  const sim = game();
  Object.assign(sim.s, { alerts: [], alertAt: 0 });
  return sim;
};

test('only what is important comes up', () => {
  const sim = quiet();
  sim.tell('kevin', 'Hello.');
  sim.alert({ kind: 'social', title: 'Ada on Social', text: 'Nice', go: 'social:1' });
  sim.tell('dad', 'Good.', false);
  assert.equal(sim.nextAlert, null);
  assert.equal(sim.s.alerts.length, 3, 'but the list has them');
  sim.tell('dad', 'Call me.');
  assert.equal(sim.nextAlert.text, 'Call me.');
});
test('one at a time, with a pause, and an unread one comes back', () => {
  const sim = quiet();
  sim.tell('dad', 'One.');
  sim.tell('school', 'Two.');
  const one = sim.nextAlert;
  sim.alertShown(one.k);
  assert.equal(sim.nextAlert, null);
  sim.s.t += gap;
  const two = sim.nextAlert;
  assert.equal(two.text, 'Two.');
  sim.readAlert(two.k);
  assert.equal(sim.nextAlert, null, 'one is still waiting for its time');
  sim.s.t += again - gap;
  assert.equal(sim.nextAlert, one);
  sim.s.t += days * 1440;
  assert.equal(sim.nextAlert, null, 'it does not come back forever');
  assert.ok(sim.openAlerts.includes(one), 'but it stays in the list');
});
test('reading works both ways: in the list and in the chat', () => {
  const sim = quiet();
  sim.tell('dad', 'One.');
  sim.tell('dad', 'Two.');
  sim.readAlert(sim.nextAlert.k);
  assert.ok(sim.s.log.filter(m => m.who === 'dad').every(m => m.read));
  assert.equal(sim.openAlerts.length, 0);
  sim.tell('mum', 'Three.');
  sim.sawPage('chat:mum');
  assert.equal(sim.openAlerts.length, 0);
});
test('the list does not grow forever, keeps what is important, and is saved', () => {
  const sim = quiet();
  sim.tell('dad', 'Important.');
  for (let i = 0; i < keep * 2; i++) sim.tell('kevin', `${i}`);
  assert.equal(sim.s.alerts.length, keep);
  const again = game(JSON.parse(JSON.stringify(sim.s)));
  assert.equal(again.nextAlert.text, 'Important.');
});
test('what you saw does not come up again, however you got there', () => {
  const sim = quiet();
  const post = () => sim.alert({ kind: 'frontier', title: 'News', text: 'Something', go: 'social:77', need: true });
  post();
  post();
  assert.equal(sim.s.alerts.length, 1); // the same thing waits only once
  sim.sawPage('social:77');
  assert.equal(sim.nextAlert, null);
});
