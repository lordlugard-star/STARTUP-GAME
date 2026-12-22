// The five chapters: every scene can be reached, every answer works, and people remember.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { CHAPTERS, covered } from '../public/chapters.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scenes = CHAPTERS.flatMap(C => C.scenes);
const fresh = (seed = 7) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  return sim;
};
const real = s =>
  [s.cash, s.users, s.points, s.bugs, s.hype, s.own, s.school.trust, s.school.grade].every(Number.isFinite);
const words = (text, where) => assert.ok(text && !/undefined|NaN|\[object|=>|null/.test(text), `${where}: ${text}`);

// Plays the whole story. choose(moment, sim) picks an answer. The rest of life goes well.
function live(seed, choose, days = 70) {
  const sim = fresh(seed),
    s = sim.s,
    went = [];
  sim.addPoints(60);
  s.sales = 1;
  for (let h = 0; h < days * 24 && !s.story.end; h++) {
    for (const k in s.needs) s.needs[k] = 90;
    s.cash = Math.max(s.cash, 90000);
    s.users = Math.max(s.users, sim.day * 8);
    if (seed % 2) Object.assign(s.school, { grade: 12, out: false, paid: true }); // a good student
    s.queue = [];
    s.news = [];
    s.pendingEvent = s.ringing = null;
    sim.step(60);
    if (!s.moment) continue;
    const m = sim.moment,
      i = choose(m, sim);
    words(m.text, m.id);
    assert.ok(m.choices.length > 1 || m.id === 'c5-offer', `${m.id} needs a choice`);
    for (const c of m.choices) (words(c.label, m.id), words(c.hint, m.id));
    assert.equal(sim.whyMoment(i), '');
    sim.chooseMoment(i);
    words(s.moment.result.text, `${m.id} ${m.choices[i].label}`);
    assert.ok(real(s), m.id);
    if (m.id.startsWith('c')) went.push([m.id, m.choices[i].label, sim.day]);
    sim.endMoment();
  }
  return { sim, s, went };
}
const like = wishes => (m, sim) => {
  const i = m.choices.findIndex((c, n) => !sim.whyMoment(n) && wishes.some(w => c.label.includes(w)));
  return i < 0 ? m.choices.findIndex((c, n) => !sim.whyMoment(n)) : i;
};

test('every scene and every answer can happen, and the story always ends', () => {
  const seen = new Set(),
    titles = new Set();
  for (let seed = 1; seed <= 250; seed++) {
    const pick = dice(seed * 77 + 1);
    pick();
    const { s, went } = live(seed, (m, sim) => {
      const ok = m.choices.map((_, i) => i).filter(i => !sim.whyMoment(i));
      return ok[Math.floor(pick() * ok.length)];
    });
    assert.ok(s.story.end, `story ${seed} does not end: chapter ${s.story.chapter}`);
    titles.add(s.story.end.title);
    for (const [, text] of s.story.end.lines) words(text, 'ending');
    for (const [id, label] of went) seen.add(id + label);
  }
  for (const x of scenes)
    for (const c of x.choices) assert.ok(seen.has(x.id + c.label), `never happens: ${x.id}, ${c.label}`);
  assert.equal(titles.size, 4 - 1);
});
test('one scene a day at most, and each only once', () => {
  const { went } = live(5, like([]));
  assert.equal(new Set(went.map(w => w[2])).size, went.length);
  assert.equal(new Set(went.map(w => w[0])).size, went.length);
});
test('helping people comes back on the last day', () => {
  const kind = live(
      11,
      like(['Give him 20,000', 'Keep the rest', 'Give him 10%', 'Not yet', 'Go with her', 'fix my marks', 'Go to Dad']),
    ).s,
    cold = live(
      11,
      like([
        'cannot touch',
        'no choice',
        'Take the job',
        'You made your',
        'Not yet',
        'so much work',
        'Write my',
        'Stay for',
      ]),
    ).s;
  assert.equal(['client', 'exam', 'dad'].filter(p => covered(p, kind.story.marks)).length, 3);
  assert.equal(kind.story.end.title, 'You were never alone');
  assert.ok(!covered('dad', cold.story.marks));
  assert.notEqual(cold.story.end.title, kind.story.end.title);
});
test('a stolen list is used against you on the radio', () => {
  const sim = fresh();
  sim.addPoints(60);
  sim.s.users = 100;
  sim.s.story.marks = { dirty: 1 };
  sim.rnd = () => 0;
  sim.startMoment('c3-radio');
  sim.chooseMoment(1);
  assert.match(sim.s.moment.result.text, /customer list/);
  assert.equal(sim.s.story.marks.radio, 'lost');
  assert.ok(sim.s.users < 100);
});
test('a chapter waits until you are ready, and says for what', () => {
  const sim = fresh(),
    t = sim.s.story;
  Object.assign(t, { chapter: 1, begun: false });
  sim.storyMorning();
  assert.ok(!t.begun && sim.chapterWaits);
  sim.addPoints(60);
  sim.s.sales = 1;
  sim.storyMorning();
  assert.ok(t.begun && !sim.chapterWaits);
});
test('old saves: with school the story starts, without school nothing changes', () => {
  const o = JSON.parse(JSON.stringify(live(3, like([]), 12).s));
  delete o.story;
  const sim = new Sim(structuredClone(balance), o, dice(3));
  assert.equal(sim.s.story.day, sim.day);
  assert.equal(sim.sceneNow.id, 'c1-loan');
  const old = new Sim(
    structuredClone(balance),
    JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url))),
    dice(3),
  );
  assert.equal(old.sceneNow, undefined);
  old.step(1440);
});
test('a save in the middle of a scene goes on', () => {
  const sim = fresh();
  sim.feesCome();
  sim.startMoment();
  assert.equal(sim.s.moment.id, 'c1-loan');
  const next = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(2));
  next.chooseMoment(0);
  assert.deepEqual(next.s.moment.result.remember, ['Kevin']);
  next.endMoment();
  assert.equal(next.s.story.marks.kevin, 'helped');
});
test('people who come through the story also count for the 50 and the 100', () => {
  const sim = fresh();
  sim.addPoints(60);
  sim.s.users = 45;
  sim.give({ people: 12 });
  assert.ok(sim.s.spread && !sim.s.hundred);
  sim.give({ people: 45 });
  assert.ok(sim.s.hundred);
});
