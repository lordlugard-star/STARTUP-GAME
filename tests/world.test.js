// The world on Social: stories that go on by themselves, meet each other, and answer to the player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Sim } from '../public/sim.js';
import { TALES, ECHO } from '../public/world-stories.js';
import { BACK, MADE, WORK } from '../public/world-people.js';

const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const balance = read('../public/balance.json');
const rng = seed => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const fresh = (seed = 1, saved) => new Sim(balance, saved, rng(seed));
const SETTINGS = ['cast', 'weight', 'again', 'after', 'when', 'on', 'ai', 'you'];
const stepsOf = T => Object.entries(T).filter(([k]) => !SETTINGS.includes(k));
// Lets the days go by, for a player who is always well.
function live(sim, days, each = () => {}) {
  const { s } = sim;
  for (let i = 0; i < days * 144; i++) {
    Object.assign(s, { moment: null, pendingEvent: null, bust: false, debt: 0, cash: 1e6 });
    for (const k in s.needs) s.needs[k] = 80;
    each(i);
    sim.step(10);
  }
}

test('every story is whole: each step can be reached, and everything that it names exists', () => {
  const events = new Set(Object.keys(ECHO));
  for (const [id, T] of Object.entries(TALES)) {
    const steps = Object.fromEntries(stepsOf(T)),
      reached = new Set(['start', ...Object.values(T.on || {})]);
    for (const step of reached) {
      const x = steps[step];
      assert.ok(x, `${id}.${step}`);
      for (const n of [...Object.keys(x.next || {}), ...(x.choices || []).map(c => c[1])]) reached.add(n);
      assert.ok(x.rule || x.text?.length, `${id}.${step} says something`);
      if (x.by && !['press', 'lab', 'lab2', 'town'].includes(x.by)) assert.ok(T.cast[x.by], `${id}.${step}: ${x.by}`);
      if (['lab', 'lab2'].includes(x.by)) assert.ok(T.ai, `${id} needs the AI news`);
      if (x.back) assert.ok(BACK[x.back]);
      if (x.then) assert.ok(TALES[x.then]);
      if (x.says) assert.ok(events.has(x.says), `nobody hears ${x.says}`);
      for (const [label, , after] of x.choices || []) assert.ok(label && after);
    }
    assert.deepEqual(
      Object.keys(steps).filter(k => !reached.has(k)),
      [],
      `${id}: steps that never come`,
    );
    for (const kind of Object.values(T.cast || {})) assert.ok(kind === 'builder' || WORK[kind]);
  }
});

test('the world goes on for months: many posts a day, every word filled in, and it does not grow without end', () => {
  const sim = fresh(3),
    { s } = sim,
    posts = [],
    feed = sim.feed.bind(sim);
  sim.feed = p => {
    const x = feed(p);
    posts.push(x);
    return x;
  };
  s.name = 'Sika';
  sim.chooseIdea('chat');
  live(sim, 90, i => {
    if (i === 300) sim.firstNight('first');
    if (i === 700) Object.assign(s, { level: 1, users: 20 });
    if (i === 3000) s.lab.open.push('rhythm', 'tongues');
    const p = i % 60 === 0 && s.feed.findLast(p => sim.taleChoices(p).length);
    if (p) sim.chooseTale(p.id, 0);
  });
  assert.ok(posts.length > 90 * 8, `${posts.length} posts`);
  for (const p of posts)
    for (const t of [p.text, p.title || '', p.after || '', p.quote?.text || '', ...p.comments.map(c => c.text)])
      assert.ok(typeof t === 'string' && !/\{\w|undefined(?!")|NaN|null/.test(t), t);
  assert.ok(s.world.people.length <= balance.world.people + 5);
  assert.ok(s.world.tales.length < 30 && s.feed.length <= balance.world.feed);
  const kinds = new Set(Object.keys(s.world.seen));
  assert.ok(kinds.size > 25, `${kinds.size} kinds of story`);
  // Those who answer show what they answer to.
  assert.ok(posts.some(p => p.quote));
});

test('people answer to what you do', () => {
  const sim = fresh(5),
    { s } = sim;
  sim.chooseIdea('chat');
  live(sim, 1);
  assert.equal(s.world.seen.yourLaunch, undefined);
  Object.assign(s, { level: 1, users: 5 });
  live(sim, 1);
  assert.ok(s.world.seen.yourLaunch);
});

test('what you choose under a post changes the story, once', () => {
  const sim = fresh(2),
    { s } = sim;
  s.world.tales = [];
  const t = sim.startTale('scam');
  sim.taleStep({ k: t.k, turn: t.turn, step: 'start' });
  const p = s.feed.at(-1);
  assert.equal(sim.taleChoices(p).length, 2);
  sim.chooseTale(p.id, 0);
  assert.ok(p.chose && p.after);
  assert.equal(sim.taleChoices(p).length, 0);
  // Only the way that you chose goes on, not the one that was planned before.
  const next = s.soon.filter(x => x.rule === 'taleStep' && x.data.k === t.k && x.data.turn === t.turn);
  assert.deepEqual(
    next.map(x => x.data.step),
    ['saved'],
  );
});

test('something that happens in one story reaches the others', () => {
  const sim = fresh(4);
  sim.s.lab.began = true;
  sim.s.world.tales = [];
  const t = sim.startTale('bet'),
    { turn } = t;
  sim.releaseModel();
  assert.ok(t.turn > turn);
  assert.ok(sim.s.soon.some(x => x.rule === 'taleStep' && x.data.k === t.k && x.data.step === 'judged'));
  assert.ok(sim.s.soon.some(x => x.rule === 'echo' && x.data.what === 'release'));
});

test('an old save gets the world, a new one keeps it, and it has one clock', () => {
  const clocks = sim => sim.s.soon.filter(x => x.rule === 'worldTurns').length;
  const old = fresh(1, read('old-save.json'));
  assert.equal(clocks(old), 1);
  live(old, 3);
  assert.ok(old.s.world.people.length);
  const saved = structuredClone(old.s);
  saved.world.tales.push({ k: 9999, id: 'gone', cast: {}, words: {}, turn: 1 });
  const again = fresh(1, saved);
  assert.equal(clocks(again), 1);
  assert.ok(!again.s.world.tales.some(t => t.id === 'gone'));
  live(again, 2);
  assert.equal(new Set(MADE.map(m => m[0])).size, MADE.length);
});
