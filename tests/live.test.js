// Recording people live, see rules/live.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { BANDS, TROUBLE } from '../public/live.js';
import { SOURCES, hitsOf, LOOP } from '../public/training.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url))),
  B = balance.live;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function there(seed = 7, before = () => {}) {
  const sim = new Sim(structuredClone(balance), null, dice(seed * 7919));
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  sim.rollFrontier();
  Object.assign(sim.s.lab, { began: true, open: ['rhythm'] });
  sim.startStudy('rhythm');
  before(sim);
  sim.s.t = 10 * 60;
  sim.s.queue = [];
  assert.equal(sim.enqueue('record', 'drums'), '');
  sim.begin();
  return sim;
}

test('every line of the pattern has somebody who plays it, and every trouble has a sign', () => {
  for (const [kind, X] of Object.entries(BANDS)) {
    assert.ok(Object.values(SOURCES).some(all => all[kind]));
    const rows = new Set(hitsOf({ kind, seed: 3, flaw: '' }).hits.map(h => h.row));
    assert.deepEqual([...rows].sort(), X.people.map(p => p.row).sort());
    assert.ok(hitsOf({ kind, seed: 3, flaw: '' }).hits.every(h => h.t < LOOP));
  }
  for (const flaw of balance.training.flaws) assert.ok(TROUBLE[flaw].sign);
});

test('trouble never comes without a sign, and money makes it rare', () => {
  const troubles = tip => {
    const sim = there(5);
    sim.sayHello(tip);
    let sign = '',
      n = 0;
    for (let i = 0; i < 2000; i++) {
      const bar = sim.nextBar();
      assert.equal(bar.flaw, sign);
      if (i < B.start) assert.equal(bar.flaw + bar.sign, '');
      if (bar.flaw) n++;
      sign = bar.sign;
    }
    return n;
  };
  assert.ok(troubles(true) < troubles(false) * 0.7);
});

test('you say hello, go closer, record and keep it', () => {
  const sim = there(),
    { s } = sim,
    cash = s.cash;
  assert.equal(s.queue.length, 0);
  assert.ok(s.live && sim.whyCloser());
  sim.goCloser();
  assert.ok(!s.live.close);
  const far = sim.liveExamples(10);
  sim.sayHello(true);
  sim.sayHello(true);
  assert.equal(s.cash, cash - B.cost);
  sim.goCloser();
  assert.ok(sim.liveExamples(10) > far);
  assert.equal(sim.liveExamples(999), sim.liveExamples(B.most));
  sim.liveTake(B.least - 1, '');
  assert.equal(s.live.take, null);
  for (let i = 0; i < balance.training.takes; i++) {
    sim.liveTake(10, i ? 'talk' : '');
    assert.equal(sim.judgeLive(true).right, !i);
  }
  assert.equal(sim.judgeLive(true), undefined);
  assert.ok(sim.whyRecordNow());
  assert.ok(s.study.have.drums > s.study.poor.drums);
  const t = s.t;
  sim.leaveLive();
  assert.equal(s.live, null);
  assert.ok(s.t >= t + balance.careActions.record.minutes - 1);
});

test('they know you the next time, and a save in the middle of it loads', () => {
  const sim = there(3, x => (x.s.bands.drums = { tip: true }));
  assert.ok(sim.s.live.met && sim.s.live.close && sim.s.live.tip);
  const again = new Sim(balance, structuredClone(sim.s), dice(3));
  assert.deepEqual(again.s.live, sim.s.live);
  const lost = structuredClone(sim.s);
  lost.live.kind = 'nobody';
  assert.equal(new Sim(balance, lost, dice(3)).s.live, null);
});
