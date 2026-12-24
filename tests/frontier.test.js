// The frontier story and the machines: no two games are the same, everything can happen, and old saves keep working.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { CRACKS, SPARKS, SCENES, NEWS, LABS, NIGHT } from '../public/frontier.js';
import { SHELVES, MACHINES, DESK_LINES, MODES } from '../public/machines.js';
import { CUSTOMERS } from '../public/story.js';
import { BUILDERS, INVESTORS_ONLINE } from '../public/builders.js';
import { POSTS } from '../public/founder-posts.js';
import { CHOICES, GAPS, TINY } from '../public/laptop.js';

const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const balance = read('../public/balance.json');
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fresh = (seed = 7, saved = null) => {
  const sim = new Sim(structuredClone(balance), saved, dice(seed * 7919));
  if (!saved) {
    sim.choosePath('builder');
    sim.chooseIdea('chat');
  }
  return sim;
};
const words = (text, where) => assert.ok(text && !/undefined|NaN|\[object|\{|null/.test(text), `${where}: ${text}`);
const ALL = [...Object.values(SPARKS).flat(), ...SCENES];

// Lives on for some days. pick chooses the answer.
function live(sim, days, pick = () => 0) {
  const { s } = sim,
    met = [];
  for (let h = 0; h < days * 24; h++) {
    for (const k in s.needs) s.needs[k] = 90;
    s.cash = Math.max(s.cash, 90000);
    s.queue = [];
    s.news = [];
    s.pendingEvent = s.ringing = null;
    if (sim.firstNightNow) sim.firstNight('first');
    sim.step(60);
    if (!s.moment) continue;
    met.push(s.moment.id);
    const ok = sim.moment.choices.map((_, i) => i).filter(i => !sim.whyMoment(i));
    sim.chooseMoment(ok[Math.floor(pick() * ok.length)]);
    sim.endMoment();
  }
  return met;
}

test('every scene is complete', () => {
  assert.deepEqual(Object.keys(SPARKS), Object.keys(CRACKS));
  assert.equal(new Set(ALL.map(x => x.id)).size, ALL.length);
  for (const all of Object.values(SPARKS))
    assert.ok(
      all.some(x => !x.school),
      'somebody who left school needs an idea too',
    );
  const sim = fresh();
  for (const x of ALL) {
    assert.ok(x.look || x.phone || CUSTOMERS[x.customer], `${x.id} has nobody to show`);
    for (const t of [x.who, x.job, x.text]) words(t, x.id);
    assert.equal(x.choices.length, 3);
    for (const [i, c] of x.choices.entries()) {
      for (const t of [c.label, c.hint, c.text]) words(t, x.id);
      sim.s.cash = 90000;
      sim.startMoment(x.id);
      sim.chooseMoment(i);
      assert.equal(sim.s.moment.result.text, c.text);
      sim.s.moment = null;
    }
  }
  for (const C of Object.values(CRACKS)) for (const t of [C.name, C.can, C.idea, C.no]) words(t, C.name);
  for (const [, , after] of NIGHT.says) words(after, 'night');
});

test('every game has its own world, and it starts with the rhythm', () => {
  const worlds = Array.from({ length: 60 }, (_, i) => {
    const sim = fresh(i + 1);
    sim.rollFrontier();
    return sim.s.lab.world;
  });
  for (const w of worlds) {
    assert.equal(w.order[0], 'rhythm');
    assert.equal(w.order.at(-1), 'ideas');
    assert.deepEqual([...w.order].sort(), Object.keys(CRACKS).sort());
  }
  assert.ok(new Set(worlds.map(w => JSON.stringify([w.order, w.spark]))).size > 50);
  for (const [id, all] of Object.entries(SPARKS))
    for (const x of all)
      assert.ok(
        worlds.some(w => w.spark[id] === x.id),
        `${x.id} never comes`,
      );
});

test('the night comes in the first days, then every idea, one a day at most, next to the chapters', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 25; seed++) {
    const sim = fresh(seed),
      { lab, alerts } = sim.s,
      before = live(sim, 1);
    assert.ok(!before.some(id => id.startsWith('f-')), 'nothing before the first night');
    const met = live(sim, 59, dice(seed * 31));
    assert.ok(lab.began && lab.world.night <= 5);
    assert.deepEqual(lab.open, lab.world.order, `game ${seed} does not find all the ideas`);
    for (const id of lab.open) words(lab.how[id].choice, id);
    const mine = met.filter(id => id.startsWith('f-'));
    assert.equal(new Set(mine).size, mine.length, 'a scene came twice');
    assert.ok(
      met.some(id => id.startsWith('c1-')),
      'the chapters go on',
    );
    assert.ok(alerts.every(a => a.text));
    for (const id of mine) seen.add(id);
  }
  for (const x of ALL.filter(x => !x.when)) assert.ok(seen.has(x.id), `${x.id} never comes`);
});

test('the scenes that need something wait for it', () => {
  const own = (sim, x) => x.when(sim.s.story.marks, sim.storyFacts(), sim.s.machines),
    sim = fresh();
  sim.meetFamily({
    log: [],
    me: 'Ada',
    startup: 'Sika',
    path: 'builder',
    school: 'kolemba',
    course: 'software',
    said: 'honest',
  });
  sim.addPoints(60);
  const waits = SCENES.filter(x => x.when && !own(sim, x)).map(x => x.id);
  assert.ok(waits.includes('f-dad-meter') && waits.includes('f-guard'));
  sim.s.machines.own = { halo: 1, slate: 1 };
  for (const x of SCENES) assert.ok(!x.when || own(sim, x), x.id);
});

test('somebody who left school still gets every idea', () => {
  const sim = fresh();
  sim.rollFrontier();
  sim.s.lab.world.spark.rhythm = 'f-bench';
  sim.firstNight('show');
  sim.s.t += 1440;
  assert.equal(sim.ideaDue, 'f-bench');
  sim.s.school.out = true;
  assert.ok(!sim.atSchool);
  assert.ok(SPARKS.rhythm.some(x => x.id === sim.ideaDue && !x.school));
});

test('the news has words, comes once, and changes prices only for some days', () => {
  const sim = fresh(),
    { lab } = sim.s;
  for (const n of NEWS) sim.frontierNews(n.id);
  const posts = sim.s.feed.filter(p => p.ai);
  assert.equal(posts.length, NEWS.length);
  for (const p of posts) (words(p.title, 'news'), words(p.text, 'news'));
  assert.equal(new Set(lab.seen).size, NEWS.length);
  sim.frontierNews();
  assert.equal(lab.seen.length, NEWS.length);
  assert.deepEqual(Object.keys(lab.mods).sort(), ['cable', 'cheap', 'dear', 'light']);
  lab.mods = {};
  const price = sim.machinePrice('ember');
  sim.frontierNews('gold');
  assert.ok(sim.machinePrice('ember') > price);
  live(sim, 6);
  assert.ok(!lab.mods.dear);
});

test('machines: what fits, what they earn, and what they cost', () => {
  const sim = fresh(),
    { s } = sim,
    B = balance.machines;
  s.cash = 1e8;
  assert.equal(sim.compute, 1);
  assert.equal(sim.whyMachine('ember'), 'Needs the open rig first');
  sim.buyMachine('halo');
  assert.ok(sim.whyMachine('halo'));
  assert.deepEqual(sim.machineNight.earned, 0);
  assert.equal(sim.whyMachine('monolith'), 'Needs a bigger home');
  for (let i = 0; i < 20; i++) sim.buyMachine('ember');
  assert.equal(sim.machineCount('ember'), B.room.garage / B.items.ember.room);
  assert.equal(sim.whyMachine('nova'), 'No more sockets here');
  assert.equal(sim.whySellMachine('halo'), 'Sell the cards first');
  assert.ok(sim.compute > 1);
  assert.ok(sim.machineNight.earned > sim.machineNight.light);

  // No light tonight, no internet, and turbo that burns the fuse.
  s.lab.mods = { cable: 99 };
  assert.equal(sim.machineNight.earned, 0);
  s.lab.mods = {};
  const { cash } = s;
  sim.rnd = () => 0.99;
  sim.machinesNight();
  assert.equal(s.cash, cash + s.machines.last.earned - s.machines.last.light);
  sim.setMachineMode('turbo');
  sim.rnd = () => 0;
  sim.machinesNight();
  assert.ok(!s.machines.on && s.machines.last.note);
  assert.equal(sim.machineCompute, 0);

  // In the villa there is room for more cards than the rig can hold.
  s.office = 'villa';
  for (let i = 0; i < 20; i++) sim.buyMachine('nova');
  assert.equal(sim.whyMachine('nova'), 'The rig is full');
  assert.equal(sim.cardsIn, B.slots);
  for (const id of ['ember', 'nova', 'halo']) while (sim.machineCount(id)) sim.sellMachine(id);
  assert.equal(sim.plugged.length, 0);
});

test('the shop has words for everything it sells', () => {
  const all = SHELVES.flatMap(x => x.items);
  assert.deepEqual(all.filter(id => MACHINES[id]).sort(), Object.keys(balance.machines.items).sort());
  for (const id of all) assert.ok(MACHINES[id] || (DESK_LINES[id] && balance.shop[id].compute), id);
  assert.deepEqual(Object.keys(MODES), Object.keys(balance.machines.modes));
});

test('the labs take turns: a new model has a higher number and goes to the top', () => {
  const sim = fresh();
  for (let i = 0; i < 30; i++) {
    const { best, models } = structuredClone(sim.s.lab);
    sim.releaseModel();
    const now = sim.s.lab.best,
      post = sim.s.feed.at(-1);
    assert.notEqual(now, best);
    assert.equal(sim.s.lab.models[now], models[now] + 1);
    words(post.text, 'release');
    assert.equal(post.chart[0][0], sim.modelOf(now));
    assert.ok(post.chart.every(([, v], i) => v <= 100 && (!i || v < post.chart[0][1])));
  }
  for (const id in LABS) assert.ok(!sim.modelOf(id).includes('undefined'));
});

test('builders and investors post in the same feed, and nobody says the same thing twice in a row', () => {
  for (const p of POSTS) {
    assert.ok(p.by ? BUILDERS[p.by] || INVESTORS_ONLINE[p.by] : p.who && p.job, p.text);
    for (const t of [p.text, ...Object.values(p.app || {}), ...Object.values(p.raised || {}).map(String)])
      words(t, 'post');
  }
  const sim = fresh();
  assert.ok(
    sim.s.feed.some(p => p.by),
    'the app is not empty on the first day',
  );
  live(sim, 12);
  assert.ok(sim.s.feed.length <= balance.world.feed);
  const texts = sim.s.feed
    .filter(p => p.job || p.by)
    .slice(-20)
    .map(p => p.text);
  assert.equal(new Set(texts).size, texts.length);
});

test('machines get hot and break, and you repair them', () => {
  const sim = fresh(),
    { s } = sim,
    M = s.machines;
  s.office = 'villa';
  s.cash = 1e8;
  for (const id of ['halo', 'nova', 'ember', 'slate']) sim.buyMachine(id);
  const all = sim.machineCompute;
  sim.machineBreaks('hot');
  assert.equal(M.faults[0].kind, 'hot');
  assert.ok(sim.machineCompute < all);
  M.dust = 80;
  sim.repair(M.faults[0].id, 0);
  assert.equal(M.dust, 0);
  assert.equal(sim.machineCompute, all);

  // A dead disk: half speed, and a new one costs money.
  M.faults = [{ kind: 'disk', id: 'slate', n: 0, at: 3 }];
  assert.equal(all - sim.machineCompute, balance.machines.items.slate.compute / 2);
  s.cash = 0;
  assert.ok(sim.repair('slate', 0));
  s.cash = 1e6;
  assert.equal(sim.repair('slate', 0), '');
  assert.equal(s.cash, 1e6 - balance.machines.diskCost);

  // Dust alone makes turbo too hot. Selling the broken one takes the fault away.
  sim.setMachineMode('turbo');
  M.dust = 100;
  assert.ok(sim.machineHeat >= balance.machines.heat.limit);
  M.faults = [{ kind: 'cable', id: 'ember', n: 0 }];
  sim.sellMachine('ember');
  assert.deepEqual(M.faults, []);
  const kinds = new Set();
  for (let i = 0; i < 60; i++) {
    M.dust = i % 2 ? 100 : 0;
    M.faults = [];
    sim.machineBreaks();
    for (const f of M.faults) kinds.add(f.kind);
  }
  assert.deepEqual([...kinds].sort(), ['cable', 'disk', 'hot']);
});

test('the laptop: clicks help only while you work and not too often, and a small model learns', () => {
  for (const [line, parts, why] of GAPS) {
    assert.ok(line.includes('___') && why);
    assert.equal(new Set(parts).size, 3);
  }
  for (const x of Object.values(CHOICES)) {
    assert.ok(x.ask && x.part && x.icon);
    assert.equal(new Set(x.picks.map(p => p[0])).size, 3);
    assert.ok(x.picks.every(p => p.length === 3 && p[1] && p[2]));
  }
  assert.deepEqual(Object.keys(TINY), Object.keys(balance.laptop.models));
  const sim = fresh(),
    { s } = sim;
  assert.equal(sim.laptopClick(true), '');
  s.queue = [{ id: 'build', on: true, m: 0, k: 1 }];
  const { points } = s;
  assert.ok(sim.laptopClick(true));
  assert.equal(s.points, points + balance.laptop.points);
  assert.equal(sim.laptopClick(true), '');
  s.t += balance.laptop.gap;
  const { bugs } = s;
  sim.laptopClick(false);
  assert.equal(s.bugs, bugs + 1);
  // A good answer gives your app something new, with more points the first time.
  for (const n of [balance.laptop.points + balance.laptop.part, balance.laptop.points]) {
    s.t += balance.laptop.gap;
    const was = s.points;
    sim.laptopClick(true, 'join');
    assert.equal(s.points, was + n);
  }
  assert.deepEqual(s.appParts, ['join']);

  sim.startRun('names');
  sim.trainTick(60 * 5);
  assert.ok(sim.runPart > 0 && sim.runPart < 1);
  sim.trainTick(60 * 60);
  assert.equal(s.run, null);
  assert.deepEqual(s.runs, ['names']);
});

test('an old save gets the story, and a save with something unknown still opens', () => {
  const sim = fresh(3, read('old-save.json'));
  assert.equal(sim.compute >= 1, true);
  const met = live(sim, 30);
  assert.ok(sim.s.lab.began);
  assert.ok(met.some(id => id.startsWith('f-')));
  sim.s.machines.own = { toaster: 2, ember: 1 };
  sim.s.moment = { id: 'f-gone', result: null };
  const again = fresh(4, structuredClone(sim.s));
  assert.deepEqual(again.s.machines.own, { ember: 1 });
  assert.equal(again.s.moment, null);
});
