// Where people come from: ads, what you write, a promoter's day, and the day when many come at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { IDEAS } from '../public/story.js';
import { ANGLES, LINES } from '../public/ads.js';
import { FLOODS, SOURCES } from '../public/traffic.js';
const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function running(seed = 7, idea = 'past') {
  const sim = new Sim(structuredClone(balance), null, dice(seed)),
    s = sim.s;
  sim.choosePath('builder');
  s.ideas = [idea];
  sim.chooseIdea(idea);
  sim.addPoints(60);
  s.sales = 1;
  s.cash = 1e6;
  s.soon = [];
  return sim;
}
const pass = (sim, minutes) => {
  for (let m = 0; m < minutes; m += 60) {
    Object.assign(sim.s.needs, { energy: 90, food: 90, fun: 90, company: 90 });
    sim.s.queue = [];
    sim.step(60);
  }
};
const ad = (sim, more) =>
  sim.startAd({ aud: 'students', angle: 'problem', text: 'Hello', color: '#13807b', perDay: 3000, days: 1, ...more });

test('every idea has ready words for every way of saying it, and they fit', () => {
  for (const id of Object.keys(IDEAS))
    for (const angle of Object.keys(ANGLES)) {
      assert.ok(LINES[id][angle].length > 2, `${id} ${angle}`);
      for (const text of LINES[id][angle]) assert.ok(text.length <= balance.ads.letters, text);
    }
  assert.equal(balance.ads.words.length, Object.keys(ANGLES).length);
});
test('an ad spends what you said, brings people, and then stops', () => {
  const sim = running(),
    { s } = sim;
  s.ads.taste = null;
  const a = ad(sim, { days: 3 });
  assert.equal(a.state, 'check');
  assert.equal(a.spent, 0);
  pass(sim, 120);
  assert.equal(a.state, 'on');
  assert.ok(sim.postOf(a.post).ad);
  pass(sim, 4 * 1440);
  assert.equal(a.state, 'done');
  assert.ok(Math.abs(a.spent - 9000) < 1, `${a.spent}`);
  assert.ok(a.came > 3 && a.taps > a.came && a.seen > a.taps, `${a.came}`);
  assert.ok(sim.cameFrom().some(([name, n]) => name === SOURCES.ads && n >= a.came));
});
test('people who need it cost much less than people who do not', () => {
  const price = aud => {
    let spent = 0,
      came = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const sim = running(seed),
        a = ad(sim, { aud, days: 3 });
      pass(sim, 4 * 1440);
      spent += a.spent;
      came += a.came;
    }
    return spent / came;
  };
  const right = price('students'),
    wrong = price('sites');
  if (process.env.SHOW) console.log({ right, wrong, all: price('all') });
  assert.ok(right * 2.5 < wrong, `${right} ${wrong}`);
  assert.ok(right > 80 && right < 800, `${right}`);
});
test('an ad brings about as many as it said, and the right group brings its money back', () => {
  let came = 0,
    from = 0,
    to = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const sim = running(seed),
      f = sim.adForecast({ aud: 'students', angle: 'problem', perDay: 3000, days: 3 });
    assert.ok(f.money > f.cost && !f.known, `${f.money}`);
    const a = ad(sim, { days: 3 });
    pass(sim, 4 * 1440);
    came += a.came;
    from += f.from;
    to += f.to;
    assert.equal(sim.adForecast(a).known, true, 'now you know these words');
  }
  assert.ok(came > from && came < to, `${from} ${came} ${to}`);
});
test('the advice: people who need it, an amount that you can lose, or no ad at all', () => {
  const sim = running();
  sim.s.cash = 40000;
  const best = sim.advisedAd;
  assert.equal(best.aud, 'students');
  assert.ok(best.perDay * best.days <= 40000 * balance.ads.part);
  assert.notEqual(best.angle, 'big');
  sim.s.ads.list = [{ id: 1, ...best, state: 'done', seen: 5000, taps: 20, came: 1, spent: 5000 }];
  assert.notEqual(sim.advisedAd.angle, best.angle, 'those words did not work');
  sim.s.ads.list[0].taps = 600;
  assert.equal(sim.advisedAd.angle, best.angle, 'and now they did');
  sim.setPrice(0);
  assert.equal(sim.advisedAd, null);
});
test('no money, stopping, and a promise that nobody can prove', () => {
  let sim = running(),
    a = ad(sim);
  pass(sim, 120);
  sim.s.cash = 0;
  sim.adTick(60);
  assert.equal(a.state, 'broke');
  assert.equal(sim.s.cash, 0);
  sim = running();
  a = ad(sim);
  pass(sim, 180);
  sim.endAd(a.id);
  const { spent } = a;
  pass(sim, 180);
  assert.ok(a.state === 'stopped' && a.spent === spent && spent > 0);
  sim = running();
  a = ad(sim, { angle: 'big', text: sim.adWords('big') });
  sim.rnd = () => 0.1;
  sim.adChecked(a.id);
  assert.equal(a.state, 'refused');
  assert.equal(a.spent, 0);
  assert.equal(ad(sim, { text: '  ' }), undefined);
  assert.equal(ad(sim, { perDay: -5 }), undefined);
  for (let i = 0; i < 5; i++) ad(sim);
  assert.equal(sim.adsOn.length, balance.ads.most);
  sim.s.ideas.push('shop');
  sim.chooseIdea('shop');
  assert.equal(sim.adsOn.length, 0, 'another idea stops them');
});
test('mentioning your app brings people, and you see how many', () => {
  let came = 0,
    most = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const sim = running(seed),
      p = sim.feed({ who: 'Kevin', text: 'Hello', likes: 400 }),
      before = sim.s.users;
    sim.remark(p.id, 'plug');
    const now = sim.s.users - before;
    for (const x of sim.s.soon.filter(x => x.rule === 'mentionBrings')) sim.mentionBrings(x.data);
    came += p.brought || 0;
    most = Math.max(most, p.brought || 0);
    assert.equal(sim.s.users - before, now + (p.brought || 0));
  }
  assert.ok(came / 60 > 0.4 && came / 60 < 4, `${came / 60}`);
  assert.ok(most >= 4, 'sometimes a crowd');
});
test('comments come as one notification, soon, once, and it opens the post', () => {
  const sim = running(),
    { s } = sim,
    p = sim.feed({ who: 'me', kind: 'story', text: 'Hi', likes: 1 });
  s.alerts = [];
  s.alertAt = s.t + 200; // something else came up a moment ago
  sim.commentOn(p, { who: 'Awa', text: 'One' });
  assert.equal(sim.nextAlert.go, `social:${p.id}`);
  sim.commentOn(p, { who: 'Bih', text: 'Two' });
  const mine = s.alerts.filter(a => a.go === `social:${p.id}`);
  assert.equal(mine.length, 1);
  assert.match(mine[0].title, /^2 new comments/);
  sim.alertShown(mine[0].k);
  assert.equal(sim.nextAlert, null);
  s.t += balance.alerts.again + 10;
  assert.ok(!sim.openAlerts.includes(mine[0]), 'it does not come back');
  assert.ok(!mine[0].read, 'but it is still new in the list');
  sim.sawPage(`social:${p.id}`);
  assert.ok(mine[0].read);
});
test('a promoter has days with nobody and days with a crowd', () => {
  const sim = running();
  sim.s.candidates = [{ name: 'Mina', role: 'promoter', skill: 1, seed: 1, pay: 5000, asked: [] }];
  const p = sim.hire(0, 'month'),
    days = [];
  p.mood = 80;
  for (let d = 0; d < 60; d++) {
    sim.s.t += 1440;
    p.done = undefined;
    sim.workOf(p, 1);
    days.push(p.done.users);
  }
  const mean = days.reduce((a, n) => a + n, 0) / days.length;
  assert.ok(days.filter(n => !n).length > 5, `${days}`);
  assert.ok(Math.max(...days) >= 8, `${days}`);
  assert.ok(mean > 1.5 && mean < 7, `${mean}`);
});
test('every kind of flood: it comes, you ask, you pay for the server, and then you know it', () => {
  for (const id of Object.keys(FLOODS)) {
    const sim = running(5),
      { s } = sim;
    s.traffic.hosts = [{ who: 'Aline Bate', job: 'Tailor' }];
    s.ads.list = [{ id: 1, aud: 'all', angle: 'price', state: 'done', seen: 5, spent: 5, came: 0, taps: 0, text: 'x' }];
    s.alerts = [];
    sim.pickBy = () => id;
    sim.floodStarts();
    delete sim.pickBy;
    const f = s.traffic.flood;
    assert.equal(f.id, id);
    const before = s.users;
    pass(sim, 180);
    assert.ok(f.told, id);
    assert.ok(s.alerts.some(a => a.go === 'app:traffic' && a.need));
    const loses = 1 - sim.floodKeeps;
    sim.moreServer();
    assert.ok(1 - sim.floodKeeps < loses);
    for (const n of [1, 2]) {
      sim.askNew();
      assert.ok(sim.whyAskNew());
      sim.newOneSays(f.k);
      assert.equal(f.said.length, n);
    }
    assert.ok(sim.whyAskNew());
    pass(sim, 14 * 60);
    assert.ok(f.over && f.known, id);
    assert.ok(f.came > 8 && s.users > before, `${id} ${f.came}`);
    const post = sim.postOf(f.post);
    for (const text of [post.text, ...f.said.map(x => x.text), sim.sourceName(f.k)])
      assert.ok(text && !/[{}]|undefined/.test(text), text);
    assert.ok(sim.cameFrom().some(x => x[0] === sim.sourceName(f.k)));
  }
});
test('floods are rare, and every game gets one', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const sim = running(seed);
    let days = 0;
    while (!sim.s.traffic.floods && days++ < 60) pass(sim, 1440);
    assert.ok(days >= 3 && days < 40, `${days}`);
  }
});
test('a save from before all this plays on', () => {
  const o = JSON.parse(JSON.stringify(running().s));
  for (const k of ['ads', 'traffic', 'quickAt']) delete o[k];
  const sim = new Sim(structuredClone(balance), o, dice(3));
  ad(sim);
  pass(sim, 3 * 1440);
  assert.ok(Number.isFinite(sim.s.users) && Number.isFinite(sim.s.cash));
});
test('things in the save that were taken out later', () => {
  const o = JSON.parse(JSON.stringify(running().s));
  o.ads.list = [{ id: 1, aud: 'gone', angle: 'price', state: 'on' }];
  o.ads.taste = { students: {} };
  o.traffic.flood = { id: 'gone' };
  const sim = new Sim(structuredClone(balance), o, dice(3));
  pass(sim, 1440);
  assert.equal(sim.s.ads.list.length, 0);
});
