// The nights when your AI learns: what goes wrong, who helps, and the test at the end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Sim } from '../public/sim.js';
import { TROUBLES, FAILS, answerTo, attemptOf } from '../public/night.js';

const balance = JSON.parse(readFileSync(new URL('../public/balance.json', import.meta.url)));
// A game where the training can start. n: examples of each kind.
function start(seed = 3, n = 110) {
  let r = seed;
  const sim = new Sim(structuredClone(balance), null, () => (r = (r * 16807) % 2147483647) / 2147483647);
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  sim.s.lab.open = ['rhythm'];
  sim.startStudy('rhythm');
  for (const k in sim.sources) sim.s.study.have[k] = n;
  sim.s.cash = 1e6;
  sim.s.nextMoment = 0;
  return sim;
}
const planOf = (sim, place = 'cloud', nights = 2) => ({ kinds: Object.keys(sim.sources), place, nights });
// The clock goes on, and nothing else is in the way.
function wait(sim, minutes, each = () => {}) {
  for (let i = 0; i < minutes; i += 5) {
    for (const k in sim.s.needs) sim.s.needs[k] = 80;
    sim.s.moment = null;
    sim.step(5);
    each();
  }
}
const until = (sim, done, most = 9 * 1440) => {
  for (let i = 0; i < most && !done(); i += 5) wait(sim, 5);
  assert.ok(done(), 'it happened');
};

test('you pay when it starts, it learns only at night, and then it is ready', () => {
  const sim = start(),
    plan = planOf(sim),
    { cash } = sim.trainPrice(plan),
    before = sim.s.cash;
  sim.startNight(plan);
  assert.equal(sim.s.cash, before - cash);
  assert.ok(sim.whyPlan(plan), 'one at a time');
  assert.equal(sim.nightPart, 0, 'nothing by day');
  assert.ok(sim.whyWatch());
  until(sim, () => sim.evening);
  assert.equal(sim.whyWatch(), '');
  until(sim, () => sim.s.study.night?.done === 1);
  const part = sim.nightPart;
  assert.equal(part, 0.5);
  until(sim, () => sim.s.study.ready);
  assert.equal(sim.s.study.night, null);
  assert.ok(sim.s.alerts.some(a => a.go === 'train:plan'));
});

test('who looks after it gets a better AI than who sleeps', () => {
  const score = (seed, awake) => {
    const sim = start(seed);
    sim.startNight(planOf(sim));
    until(sim, () => {
      if (awake && sim.s.study.night?.trouble) sim.fixNight(0);
      return sim.s.study.ready;
    });
    return sim.s.study.ready.score;
  };
  const sum = awake => [1, 2, 3, 4, 5, 6].reduce((a, s) => a + score(s * 11, awake), 0);
  assert.ok(sum(true) > sum(false) * 1.15);
});

test('a wrong fix costs, the right one is remembered', () => {
  const sim = start();
  sim.startNight(planOf(sim));
  until(sim, () => sim.s.study.night.trouble);
  const N = sim.s.study.night,
    { id } = N.trouble;
  assert.equal(sim.fixNight(1), false);
  assert.ok(N.care < 1);
  const care = N.care;
  sim.fixNight(1);
  assert.equal(N.care, care, 'the same one does not cost twice');
  assert.equal(sim.fixNight(0), true);
  assert.equal(N.trouble, null);
  assert.deepEqual(sim.s.study.tricks, [id]);
});

test('builders on the internet: three answers, one is right at least, once a night', () => {
  const sim = start(5);
  sim.startNight(planOf(sim));
  until(sim, () => sim.s.study.night.trouble);
  const N = sim.s.study.night;
  sim.s.lab.mods.cable = 1;
  sim.askNet();
  assert.equal(N.trouble.replies, null, 'not without internet');
  delete sim.s.lab.mods.cable;
  sim.askNet();
  const { replies } = N.trouble,
    good = replies.find(r => r.fix === 0);
  assert.equal(new Set(replies.map(r => r.name)).size, 3);
  assert.ok(good);
  sim.fixNight(0);
  assert.equal(sim.s.study.helped[good.name], 1);
  assert.ok(sim.whyAskNet(), 'they sleep now');
});

test('a night without internet does not count', () => {
  const sim = start(7);
  sim.startNight(planOf(sim));
  until(sim, () => sim.evening);
  const day = sim.day;
  until(sim, () => {
    sim.s.lab.mods.cable = 1;
    return sim.day > day && sim.minuteOfDay > 7.2 * 60;
  });
  assert.equal(sim.s.study.night.done, 0);
});

test('a failure tells you why, and makes the next one better', () => {
  const sim = start(9, 12);
  sim.startNight(planOf(sim, 'home', 1));
  const plan = planOf(sim, 'home', 1),
    before = sim.scoreFor(plan);
  until(sim, () => sim.s.study.ready);
  assert.ok(FAILS[sim.s.study.ready.why]);
  assert.equal(sim.testedStudy(), false);
  assert.equal(sim.s.study.fails, 1);
  assert.equal(sim.s.study.ready, null);
  assert.ok(sim.scoreFor(plan) > before);
  assert.equal(sim.whyPlan(plan), '');
});

test('the answer to your rhythm is yours when it works, and not when it fails', () => {
  const taps = [0, 0.3, 0.9, 1.2],
    claps = how =>
      answerTo(taps, how, 5)
        .hits.filter(h => h.row)
        .map(h => h.t);
  assert.deepEqual(claps('good').slice(0, 4), taps);
  assert.ok(claps('good').length > taps.length);
  for (const how of Object.keys(FAILS)) {
    const a = answerTo(taps, how, 5);
    assert.ok(a.flaw || JSON.stringify(claps(how)) !== JSON.stringify(taps), how);
    assert.ok(a.hits.every(h => h.t >= 0 && h.t < a.secs));
  }
  assert.ok(attemptOf(4, 1).hits.length > attemptOf(4, 0).hits.length);
});

test('every trouble has three fixes, and a save in the middle of it still loads', () => {
  for (const x of Object.values(TROUBLES)) assert.ok(x.fixes.length === 3 && x.fixes.every(f => f.length === 4));
  const sim = start();
  sim.startNight(planOf(sim));
  until(sim, () => sim.s.study.night.trouble);
  const again = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)));
  assert.equal(again.s.study.night.trouble.id, sim.s.study.night.trouble.id);
  const old = JSON.parse(JSON.stringify(start().s));
  for (const k of ['night', 'ready', 'models', 'mine', 'fails', 'tricks', 'helped']) delete old.study[k];
  const loaded = new Sim(structuredClone(balance), old);
  assert.deepEqual(loaded.s.study.models, []);
  loaded.startNight(planOf(loaded));
  assert.ok(loaded.s.study.night);
});
