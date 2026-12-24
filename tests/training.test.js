// Training an AI of your own: the examples, the tests and the plan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim, placeFor } from '../public/sim.js';
import { CRACKS } from '../public/frontier.js';
import { SOURCES, FLAWS, PLACES, ADVICE, TEACHES, hitsOf } from '../public/training.js';

const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const balance = read('../public/balance.json'),
  T = balance.training;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function fresh(seed = 7) {
  const sim = new Sim(structuredClone(balance), null, dice(seed * 7919));
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  sim.rollFrontier();
  Object.assign(sim.s.lab, { began: true, open: ['rhythm'] });
  sim.startStudy('rhythm');
  return sim;
}
const all = Object.keys(SOURCES.rhythm);
const fill = (sim, n, known = 1) => {
  for (const k of all) {
    sim.s.study.have[k] = n / all.length;
    if (known) sim.s.study.known[k] = 1;
  }
};

test('the words, the places and the numbers fit together', () => {
  for (const [crack, kinds] of Object.entries(SOURCES)) {
    assert.ok(CRACKS[crack]);
    assert.equal(Object.keys(kinds).length, T.worth.length);
    for (const k in kinds) assert.equal(placeFor('record', k), kinds[k].at);
  }
  assert.deepEqual(Object.keys(FLAWS).sort(), [...T.flaws].sort());
  assert.deepEqual(Object.keys(PLACES), Object.keys(T.places));
  for (const w of T.worth) assert.ok(TEACHES.some(([from]) => w >= from));
});

test('a recording sounds the same every time, and you can hear what is wrong with it', () => {
  for (const kind of all)
    for (let seed = 0; seed < 60; seed++) {
      const good = hitsOf({ kind, seed, flaw: '' });
      assert.deepEqual(hitsOf({ kind, seed, flaw: '' }), good);
      assert.ok(good.hits.length > 8 && good.secs > 2 && good.secs < 6);
      assert.ok(good.hits.every(h => h.t >= 0 && h.t < good.secs && h.v > 0 && [0, 1, 2].includes(h.row)));
      const cut = hitsOf({ kind, seed, flaw: 'cut' });
      assert.ok(cut.hits.at(-1).t < cut.secs / 2);
      const lost = hitsOf({ kind, seed, flaw: 'lost' }).hits.map(h => h.t);
      const off = lost.reduce((a, t, i) => a + Math.abs(t - good.hits[i].t), 0) / lost.length;
      assert.ok(off > 0.02, `${kind} ${seed}: ${off}`);
    }
});

test('you go out, record, listen, and keep the good ones', () => {
  const sim = fresh(),
    S = sim.s.study;
  sim.s.t = 10 * 60;
  sim.s.queue = [];
  assert.equal(sim.enqueue('record', 'choir'), '');
  sim.begin();
  for (let i = 0; i < 13; i++) sim.step(5);
  assert.equal(S.takes.length, T.takes);
  assert.ok(sim.s.alerts.some(a => a.go === 'train:listen'));
  S.takes = [
    { kind: 'drums', seed: 1, flaw: '', n: 20 },
    { kind: 'drums', seed: 2, flaw: 'cut', n: 15 },
    { kind: 'drums', seed: 3, flaw: 'talk', n: 15 },
    { kind: 'drums', seed: 4, flaw: '', n: 10 },
  ];
  assert.deepEqual(
    [true, true, false, false].map(keep => sim.sortTake(keep).right),
    [true, false, true, false],
  );
  assert.deepEqual([S.have.drums, S.poor.drums], [35, 15]);
  assert.equal(sim.sortTake(true), undefined);
  sim.s.t = 23 * 60;
  assert.match(sim.why('record', 'drums'), /Between/);
  assert.ok(sim.why('record', 'nothing'));
});

test('a test tells you what one kind is worth, and the plan gets more exact', () => {
  const sim = fresh(),
    S = sim.s.study;
  assert.match(sim.whyTest('choir'), /Needs/);
  fill(sim, 300, 0);
  const plan = { kinds: all, place: 'cloud', nights: 3 },
    wide = p => p.to - p.from,
    before = wide(sim.forecast(plan)) / sim.scoreFor(plan);
  sim.startTest('choir');
  assert.equal(S.testing, 'choir');
  assert.ok(sim.whyTest('drums'));
  sim.s.t += T.test.most * 60 + 1;
  sim.runSoon();
  assert.ok(S.known.choir && !S.testing);
  assert.ok(wide(sim.forecast(plan)) / sim.scoreFor(plan) < before);
});

test('more of everything makes the plan better, bad examples make it worse', () => {
  const sim = fresh(),
    S = sim.s.study,
    plan = { kinds: all, place: 'cloud', nights: 2 };
  assert.equal(sim.forecast(plan).chance, 0);
  assert.equal(sim.adviceFor(plan), 'examples');
  fill(sim, 200);
  const base = sim.scoreFor(plan);
  assert.ok(sim.scoreFor({ ...plan, nights: 4 }) > base);
  S.poor.drums = 50;
  assert.ok(sim.scoreFor(plan) < base);
  S.poor = {};
  fill(sim, 400);
  assert.ok(sim.scoreFor(plan) > base);
  // An old laptop alone is never enough. Rented machines and enough examples are.
  assert.ok(sim.forecast({ kinds: all, place: 'home', nights: 3 }).chance < 0.1);
  assert.ok(sim.forecast({ kinds: all, place: 'cloud', nights: 4 }).chance > 0.8);
  for (const place in PLACES)
    for (let nights = 1; nights <= T.nights; nights++) {
      const f = sim.forecast({ kinds: all, place, nights });
      assert.ok(f.chance >= 0 && f.chance <= 1 && f.to <= 100 && Number.isFinite(f.from));
      assert.ok(ADVICE[sim.adviceFor({ kinds: all, place, nights })]);
    }
  assert.match(sim.whyPlan({ ...plan, nights: 10 }), /You need/);
  sim.s.lab.mods.cable = 9;
  assert.match(sim.whyPlan(plan), /cable/);
});

test('an old save has no study yet, and a new one keeps it', () => {
  const old = new Sim(balance, read('old-save.json'), dice(3));
  assert.equal(old.s.study.on, '');
  assert.ok(old.whyRecord('drums'));
  const sim = fresh();
  sim.addTakes('voices', 2);
  sim.startNight({ kinds: ['voices'], place: 'lab', nights: 2 });
  const again = new Sim(balance, structuredClone(sim.s), dice(3));
  assert.deepEqual(again.s.study, sim.s.study);
});
