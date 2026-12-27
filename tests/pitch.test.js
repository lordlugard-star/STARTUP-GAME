// Pitch Night: when you can go, the questions, the score and the offer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { PITCH_QUESTIONS, JUDGES, STARTS } from '../public/pitch.js';
import { IDEAS } from '../public/story.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const N = balance.pitchNight;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SATURDAY = (5 * 24 + 17) * 60;
const ready = (users = 60, seed = 9, idea = 'past') => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.ideas = [idea];
  sim.chooseIdea(idea);
  sim.addPoints(60);
  Object.assign(sim.s, { users, sales: 5, t: SATURDAY });
  return sim;
};
// Plays a whole pitch. how: which answer to choose, by how good it is.
const pitch = (sim, how) => {
  const find = list => list.indexOf(how === 'best' ? Math.max(...list) : Math.min(...list));
  sim.startPitch();
  sim.beginPitch(find(sim.s.pitch.starts));
  sim.nextPitch();
  while (sim.s.pitch.step === 'ask') {
    sim.answerPitch(find(sim.s.pitch.questions[sim.s.pitch.at].answers.map(a => a.worth)));
    sim.nextPitch();
  }
  return sim.s.pitch;
};

test('the stage is open on Saturday evening, for a product with users', () => {
  const sim = ready();
  assert.equal(sim.why('pitchnight'), '');
  assert.equal(sim.daysToPitch, 0);
  sim.s.t = SATURDAY + 3 * 60;
  assert.match(sim.why('pitchnight'), /Every Saturday/);
  assert.equal(sim.daysToPitch, 7);
  sim.s.t = SATURDAY - 1440;
  assert.match(sim.why('pitchnight'), /Every Saturday/);
  assert.equal(sim.daysToPitch, 1);
  assert.match(ready(3).why('pitchnight'), /10 users/);
  assert.match(new Sim(structuredClone(balance)).why('pitchnight'), /Build something/);
});
test('every question has one best answer and somebody who asks it', () => {
  assert.equal(new Set(PITCH_QUESTIONS.map(q => q.id)).size, PITCH_QUESTIONS.length);
  for (const q of PITCH_QUESTIONS) {
    assert.ok(JUDGES[q.by] && q.ask, q.id);
    if (q.answers) assert.equal(q.answers.filter(a => a[1] === 2).length, 1, q.id);
  }
});
test('the best answer is not always the longest one', () => {
  const list = PITCH_QUESTIONS.filter(q => q.answers),
    longest = list.filter(q => [...q.answers].sort((a, b) => b[0].length - a[0].length)[0][1] === 2);
  assert.ok(longest.length < list.length * 0.75, `${longest.length} of ${list.length}`);
});
test('questions are different, fit the facts and are written out for every idea', () => {
  for (const idea of Object.keys(IDEAS))
    for (let seed = 1; seed < 60; seed++) {
      const sim = ready([10, 11, 60, 400, 2000][seed % 5], seed, idea);
      sim.s.own = seed % 2 ? 100 : 60;
      sim.s.bugs = seed % 30;
      if (seed % 3 === 0) sim.s.price = 0;
      if (seed % 4 === 0) sim.s.school.out = true;
      const f = sim.pitchFacts();
      sim.startPitch();
      const p = sim.s.pitch;
      assert.equal(p.questions.length, N.questions);
      assert.equal(new Set(p.questions.map(q => q.id)).size, N.questions);
      for (const q of p.questions) {
        const from = PITCH_QUESTIONS.find(x => x.id === q.id);
        assert.ok(!from.when || from.when(f), q.id);
        assert.equal(q.answers.length, 3);
        assert.equal(new Set(q.answers.map(a => a.say)).size, 3, q.id);
        assert.equal(q.answers.filter(a => a.worth === 2).length, 1);
        assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|null|\{\w+\}/);
      }
      assert.deepEqual(JSON.parse(JSON.stringify(p)), p, 'can be saved');
    }
});
test('the next pitch brings other questions first', () => {
  const sim = ready();
  pitch(sim, 'worst');
  const before = sim.s.askedBefore;
  sim.endPitch();
  sim.s.t = SATURDAY + 7 * 1440;
  sim.s.users = 60;
  sim.startPitch();
  assert.ok(sim.s.askedBefore.filter(id => before.includes(id)).length <= 2);
});
test('good answers bring money, bad ones do not', () => {
  for (let seed = 1; seed < 40; seed++) {
    const good = ready(60, seed),
      cash = good.s.cash,
      p = pitch(good, 'best');
    assert.equal(p.step, 'offer');
    assert.ok(p.score >= 50 && p.score <= 100);
    good.takeOffer();
    assert.equal(good.s.cash, cash + p.offer.cash);
    assert.equal(good.s.own, 100 - p.offer.own);
    good.takeOffer();
    assert.equal(good.s.cash, cash + p.offer.cash, 'only once');
    good.endPitch();
    assert.equal(good.s.pitch, null);
    assert.match(good.why('pitchnight'), /Keep one promise/);
    good.s.keptNow = true;
    assert.match(good.why('pitchnight'), /300 users/);
    const bad = ready(60, seed);
    assert.equal(pitch(bad, 'worst').result, 'no');
  }
});
test('the points add up to 100', () => {
  const { users, paying, bugs, mood } = N.startup;
  assert.equal(users + paying + bugs + mood + N.startPoints.at(-1) + N.questions * N.answerPoints.worth.at(-1), 100);
  assert.equal(STARTS.length, 3);
});
test('silence gives nothing, and a number that is too big costs points', () => {
  const sim = ready();
  sim.startPitch();
  sim.beginPitch(0);
  sim.nextPitch();
  const before = sim.s.pitch.score;
  sim.answerPitch(-1);
  assert.equal(sim.s.pitch.score, before);
  sim.answerPitch(0);
  assert.equal(sim.s.pitch.heard.length, 2, 'one answer for each question');
  sim.nextPitch();
  const q = sim.s.pitch.questions[1];
  q.answers[0].worth = -1;
  sim.answerPitch(0);
  assert.equal(sim.s.pitch.score, before + N.answerPoints.tooBig);
});
test('you can ask for better terms once, and it can go wrong', () => {
  const seen = new Set();
  for (let seed = 1; seed < 80; seed++) {
    const sim = ready(60, seed),
      p = pitch(sim, 'best'),
      { cash, own } = p.offer;
    p.score = 65;
    sim.haggle();
    const now = { ...p.offer };
    assert.ok((now.own < own && now.cash === cash) || (now.own === own && now.cash < cash));
    seen.add(now.own < own);
    sim.haggle();
    assert.deepEqual(p.offer, now);
    sim.refuseOffer();
    assert.equal(sim.s.own, 100);
  }
  assert.equal(seen.size, 2);
});
test('you are told about it on Saturday morning', () => {
  const sim = ready();
  sim.s.t = SATURDAY - 11 * 60;
  sim.step(120);
  assert.ok(sim.s.log.some(m => m.who === 'Nadia'));
});
test('an old save gets Pitch Night too', () => {
  const sim = new Sim(
    structuredClone(balance),
    JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url))),
  );
  assert.deepEqual([sim.s.pitch, sim.s.raised], [null, []]);
  if (sim.launched) sim.why('pitchnight');
});
