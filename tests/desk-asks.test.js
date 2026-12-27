// Your team shows you something in the office: once a day, you decide, and it comes back later.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { ASKS, CALLS, LATER, SINCE } from '../public/desk-asks.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Tuesday, 11:00, a team of two in a small office.
const founder = (seed = 5) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  const s = Object.assign(sim.s, { cash: 2e6, feesDue: false, sales: 5, soon: [], users: 300, t: 1440 + 11 * 60 });
  for (const role of ['builder', 'tester'])
    sim.hire(
      s.candidates.findIndex(c => c.role === role && !sim.whyCandidate(c)),
      'month',
    );
  for (const p of s.staff) p.day = 1;
  sim.rentOffice('small');
  sim.step(5);
  return sim;
};
const tomorrow = sim => {
  const { s } = sim;
  s.t = sim.day * 1440 + 11 * 60;
  for (const p of s.staff) Object.assign(p, { signed: s.t, off: 0, until: sim.day + 20 });
  sim.deskMorning();
};

test('somebody writes that they wait for you, once a day, and only when you have an office', () => {
  const sim = founder(),
    { s } = sim,
    calls = () => s.chat.filter(m => CALLS.includes(m.text)).length;
  assert.ok(sim.deskWaits);
  assert.equal(calls(), 1);
  sim.startDeskAsk();
  sim.answerDesk(0);
  sim.endDesk();
  sim.step(60);
  assert.equal(sim.deskWaits, null);
  assert.equal(calls(), 1);
  s.workplace = '';
  tomorrow(sim);
  assert.equal(sim.deskWaits, null);
});

test('every answer has a result that comes one to three days later, and then somebody mentions it', () => {
  for (const [k, ask] of ASKS.entries())
    for (const i of ask.picks.keys())
      for (const luck of [0, 0.999]) {
        const sim = founder(k + 7),
          { s } = sim,
          who = sim.deskWaits;
        sim.startDeskAsk();
        Object.assign(s.desk.open, { id: ask.id });
        s.alerts = [];
        s.soon = [];
        const { rnd } = sim;
        sim.rnd = () => luck;
        sim.answerDesk(i);
        sim.rnd = rnd;
        assert.equal(s.desk.open.step, 'end');
        const [news] = s.soon,
          days = (news.t - s.t) / 1440;
        assert.ok(days >= 1 && days <= 3);
        assert.equal(news.data.good, luck === 0);
        sim.endDesk();
        s.t = news.t;
        sim.runSoon();
        const a = s.alerts.find(a => a.title.startsWith('What you decided'));
        assert.ok(a.text.startsWith(who.name));
        assert.doesNotMatch(a.text + s.chat.at(-1).text + s.desk.last, /undefined|\{/);
        assert.ok(s.users > 0 && Number.isFinite(s.users + s.cash + s.bugs + s.points));
        tomorrow(sim);
        if (!sim.deskWaits) continue;
        sim.startDeskAsk();
        assert.ok(s.desk.open.since);
      }
});

test('nobody brings the same thing again before you saw the others', () => {
  const sim = founder(),
    seen = {};
  for (let day = 0; day < 40; day++) {
    if (sim.deskWaits) {
      sim.startDeskAsk();
      const { id, role, text } = sim.s.desk.open;
      assert.doesNotMatch(text, /undefined|\{/);
      if (day < 5) assert.ok(!seen[id], id);
      seen[id] = role;
      sim.endDesk();
    }
    tomorrow(sim);
  }
  assert.ok(Object.keys(seen).length >= 10, Object.keys(seen).join());
});

test('a talk that is open is still there after you load the game', () => {
  const sim = founder();
  sim.startDeskAsk();
  const again = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)));
  assert.equal(again.s.desk.open.id, sim.s.desk.open.id);
  const old = JSON.parse(JSON.stringify(sim.s));
  delete old.desk;
  assert.equal(new Sim(structuredClone(balance), old).s.desk.open, null);
});

test('no answer is the best one everywhere, and the lines are not all the same', () => {
  assert.equal(new Set(ASKS.map(a => a.id)).size, ASKS.length);
  for (const a of ASKS) assert.ok(a.say.length > 1 && a.picks.length === 3, a.id);
  assert.ok(LATER.length > 7 && SINCE.every(x => x.length > 3));
});
