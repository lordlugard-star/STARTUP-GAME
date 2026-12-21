// Plays whole games without a screen, to check that the rules hold together.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim, ACTIONS } from '../public/sim.js';
const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function play(seed, choose, days = 60) {
  const sim = new Sim(structuredClone(balance), null, dice(seed)), s = sim.s; let collapses = 0; sim.on = k => { if (k === 'collapse') collapses++; };
  while (sim.day < days && !s.won && !s.bust) {
    if (s.pendingEvent) sim.choose(0);
    const now = s.queue[0];
    if (!now || (now.on && ACTIONS[now.id]?.work && now.m >= 60)) { const want = choose(sim); if (want && want !== now?.id) { if (now) sim.cancel(now.k); if (sim.enqueue(want)) sim.enqueue('build'); } }
    sim.step(5); if (s.queue[0] && !s.queue[0].on) { sim.step(15); sim.begin(); }
    assert.ok([s.cash, s.users, s.points, ...Object.values(s.needs)].every(Number.isFinite), 'numbers stay real');
  }
  return { sim, s, collapses };
}
const sensible = sim => {
  const s = sim.s, n = s.needs, h = sim.minuteOfDay / 60;
  if (n.food < 35) return 'meal'; if (h >= 23 || h < 7) return 'sleep'; if (n.fun < 25) return 'play'; if (n.company < 25) return 'call';
  if (s.cash < 150) return 'freelance'; if (s.bugs > 10 && sim.launched) return 'fix'; if (!sim.why('meet')) return 'meet';
  return sim.launched && s.hype < 40 ? 'promote' : 'build';
};
test('sensible play wins without collapsing', () => { for (const seed of [1, 2, 3]) { const r = play(seed, sensible); assert.ok(r.s.won); assert.equal(r.collapses, 0); } });
test('doing nothing goes bust', () => { assert.ok(play(4, () => null).s.bust); });
test('a founder can skip food for a full working day', () => { const sim = new Sim(balance, null, dice(5)); sim.step(16 * 60); assert.ok(sim.s.needs.food > 0 && sim.s.needs.energy > 25); });
test('every action has numbers, and saves survive a round trip', () => {
  for (const [id, a] of Object.entries(ACTIONS)) assert.ok(a.panel || a.work || balance.careActions[id] || ['pitch', 'meet'].includes(id), id);
  const { s } = play(6, sensible, 6), again = new Sim(balance, JSON.parse(JSON.stringify(s))); again.step(600); assert.ok(Number.isFinite(again.s.cash));
});
test('a version 1 save still loads', () => { const old = new Sim(balance).fresh(); delete old.today; old.staff = [{ id: 1, name: 'Ada', role: 'builder', skill: 1, pay: 120, day: 1 }]; assert.equal(new Sim(balance, old).s.staff[0].pay, balance.staff.roles.builder.payPerDay); });
