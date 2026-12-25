// Plays whole games without a screen, to check that the rules hold together.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim, ACTIONS, SUBJECTS } from '../public/sim.js';
import { PATHS, MOMENTS, QUIZ } from '../public/moments.js';
import { IDEAS, CUSTOMERS, CIRCLES, MOODS } from '../public/story.js';
const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Always gives the best answer, or the worst one.
const talk = (sim, worst) => {
  while (!sim.s.talk.result) {
    const o = sim.s.talk.options.map(([tag], i) => [sim.worth(tag), i]).sort((a, b) => b[0] - a[0]);
    sim.say(o[worst ? 2 : 0][1]);
  }
  const r = sim.s.talk.result;
  sim.endTalk();
  return r;
};
const target = sim =>
  Object.values(CUSTOMERS)
    .map(c => c.npc)
    .find(n => !sim.why('sell', n));

function play(seed, choose, days = 60) {
  const sim = new Sim(structuredClone(balance), null, dice(seed)),
    s = sim.s;
  let collapses = 0;
  sim.choosePath(['builder', 'hustler', 'scholar'][seed % 3]);
  sim.on = k => {
    if (k === 'collapse') collapses++;
  };
  while (sim.day < days && !s.won && !s.bust) {
    if (s.pendingEvent) sim.choose(0);
    if (s.talk) talk(sim);
    if (s.moment) {
      const m = sim.moment;
      sim.chooseMoment(m.choices.findIndex((c, i) => !sim.whyMoment(i)));
      sim.endMoment();
    }
    for (const c of Object.keys(CIRCLES)) sim.invite(c);
    sim.post(sim.launched ? ['advert', 'story'][sim.day % 2] : 'joke');
    s.news = [];
    const now = s.queue[0];
    if (!now || (now.on && ACTIONS[now.id]?.work && now.m >= 60)) {
      const want = choose(sim),
        npc = want === 'sell' ? target(sim) : undefined;
      if (want && want !== now?.id) {
        if (now) sim.cancel(now.k);
        if (sim.enqueue(want, npc)) sim.enqueue('build');
      }
    }
    sim.step(5);
    if (s.queue[0] && !s.queue[0].on) {
      sim.step(15);
      sim.begin();
    }
    assert.ok([s.cash, s.users, s.points, ...Object.values(s.needs)].every(Number.isFinite), 'numbers stay real');
  }
  return { sim, s, collapses };
}
// sim.goes = false: this player never goes to class.
const sensible = sim => {
  const s = sim.s,
    n = s.needs,
    h = sim.minuteOfDay / 60;
  if (s.school && !s.idea && s.ideas.length > 1) sim.chooseIdea(s.ideas[1]);
  if (s.school && s.cash > sim.feesNow && !sim.why('fees')) return 'fees';
  if (n.food < 35) return 'meal';
  if (h >= 23 || h < 7) return 'sleep';
  if (n.fun < 25) return 'play';
  if (n.company < 25) return 'call';
  if (sim.goes === false) sim.skipClass();
  else if (!sim.why('class')) return 'class';
  if (sim.goes !== false && s.school?.grade < 11 && !sim.why('study')) return 'study';
  if (s.cash < 15000) return !sim.why('site') ? 'site' : 'freelance';
  if (target(sim)) return 'sell';
  if (s.bugs > 10 && sim.launched) return 'fix';
  if (!sim.why('meet')) return 'meet';
  return sim.launched && s.hype < 40 ? 'promote' : 'build';
};
// Now and then surprises cost so much energy that even this player falls down. It must stay rare.
test('sensible play always wins, and almost never collapses', () => {
  let fell = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const r = play(seed, sensible);
    if (process.env.SHOW)
      console.log(
        r.sim.day,
        r.s.idea,
        Math.round(r.s.cash),
        r.s.school.grade,
        r.s.school.results.map(x => x.mark),
        r.collapses,
      );
    assert.ok(r.s.won);
    fell += r.collapses;
  }
  assert.ok(fell <= 2, `${fell} of 20 collapsed`);
});
// The other way to play: never in class, all day at work, alone or not.
test('skipping every class and just building wins too, alone or with a team', () => {
  for (const seed of [1, 2, 3, 4])
    for (const way of ['solo', 'team']) {
      const r = play(seed, sim => {
        sim.goes = false;
        if (way === 'solo') sim.chooseWay('solo');
        else if (sim.launched && sim.s.cash > 40000 && !sim.s.staff.length) sim.hire(0);
        return sensible(sim);
      });
      assert.ok(r.s.won, `${way} ${seed}`);
      assert.equal(r.s.way.id, way);
      assert.ok(Object.values(r.s.school.days).every(x => x !== 'here'));
    }
});
test('doing nothing goes bust', () => {
  // Surprises can bring luck, so we look at twenty games and not at one.
  const bust = Array.from({ length: 20 }, (_, i) => i + 1).filter(seed => play(seed, () => null).s.bust);
  assert.ok(bust.length >= 15, `only ${bust.length} of 20`);
});
test('a founder can skip food for a full working day', () => {
  const sim = new Sim(balance, null, dice(5));
  sim.step(16 * 60);
  assert.ok(sim.s.needs.food > 0 && sim.s.needs.energy > 25);
});
test('every action has numbers, and saves survive a round trip', () => {
  for (const [id, a] of Object.entries(ACTIONS))
    assert.ok(a.panel || a.work || balance.careActions[id] || ['pitch', 'meet'].includes(id), id);
  const { s } = play(6, sensible, 6),
    again = new Sim(balance, JSON.parse(JSON.stringify(s)));
  again.step(600);
  assert.ok(Number.isFinite(again.s.cash));
});
const oldSave = () => JSON.parse(fs.readFileSync(new URL('./old-save.json', import.meta.url)));
test('a real save from before the student story loads and plays on', () => {
  const before = oldSave(),
    sim = new Sim(balance, oldSave(), dice(7)),
    s = sim.s;
  assert.equal(s.cash, before.cash * 100);
  assert.equal(s.users, before.users);
  assert.equal(s.level, before.level);
  assert.equal(s.school, null);
  assert.equal(new Sim(balance, JSON.parse(JSON.stringify(s))).s.cash, s.cash, 'money is converted once');
  s.queue = [];
  for (const id of ['class', 'study', 'fees']) assert.ok(sim.why(id));
  assert.ok(sim.why('sell', 'npc0'));
  sim.chooseIdea('chat');
  assert.equal(s.level, before.level, 'the first choice costs nothing');
  assert.equal(sim.why('sell', 'npc0'), '');
  sim.step(8 * 1440);
  assert.ok(Number.isFinite(s.cash));
});
const fresh = (seed = 9) => new Sim(structuredClone(balance), null, dice(seed));
test('fees: paid on time, or Dad finds out', () => {
  const a = fresh(),
    t = a.s.school.trust;
  assert.ok(a.why('fees'), 'Dad did not send it yet');
  a.feesCome();
  a.enqueue('fees');
  a.begin();
  assert.ok(a.s.school.paid);
  assert.equal(a.s.cash, balance.start.cash);
  assert.ok(a.s.school.trust > t);
  const b = fresh();
  b.s.needs.food = 100;
  for (let d = 0; d < 5; d++) {
    b.s.needs = { energy: 90, food: 90, fun: 90, company: 90 };
    b.step(1440);
  }
  assert.ok(b.s.school.late);
  assert.ok(b.s.news.some(n => n.id === 'feesLate'));
  assert.equal(b.feesNow, balance.school.fees + balance.school.lateFine);
  assert.ok(b.why('class'));
});
test('skipping school drops the grade, and Dad stops paying the room', () => {
  const s = fresh();
  s.payFees();
  for (let d = 0; d < 35; d++) {
    s.s.cash = 1e5;
    s.s.needs = { energy: 90, food: 90, fun: 90, company: 90 };
    s.step(1440);
  }
  assert.ok(s.s.school.grade < balance.school.startGrade);
  assert.ok(s.s.school.cut);
  assert.ok(s.dailyCosts.rent > 0);
});
test('selling: right person and right words win, wrong words lose', () => {
  for (const [id, idea] of Object.entries(IDEAS))
    for (const who of Object.keys(CUSTOMERS))
      for (const mood of Object.keys(MOODS))
        for (const worst of [false, true]) {
          const sim = fresh(3);
          sim.s.ideas = [id];
          sim.chooseIdea(id);
          sim.addPoints(60);
          sim.startTalk(who);
          sim.s.talk.mood = mood;
          sim.offer();
          const r = talk(sim, worst);
          if (idea.fit[who] === 2) assert.equal(r, worst ? 'no' : 'yes', `${id} ${who} ${mood}`);
          if (id === 'chat') assert.equal(r, 'no');
        }
  for (const [id, x] of Object.entries(IDEAS))
    if (id !== 'chat') {
      assert.ok(Object.values(x.fit).includes(2), id);
      assert.ok(x.unlock.every(a => ACTIONS[a]));
    }
});
test('changing idea starts the product again', () => {
  const s = fresh();
  s.chooseIdea('chat');
  s.addPoints(60);
  s.s.users = 40;
  s.s.people = { class: 20 };
  s.unlock('class');
  s.chooseIdea('past');
  assert.equal(s.s.level, 0);
  assert.equal(s.s.users, 0);
  assert.equal(s.joined, 0);
  // Saves from when half of the users came along.
  const old = JSON.parse(JSON.stringify(s.s));
  old.users = 12;
  delete old.book;
  assert.equal(new Sim(balance, old).s.users, 0);
});
test('clicking something while collapsed does not break', () => {
  const s = fresh();
  s.collapse();
  s.enqueue('meal');
  assert.equal(s.s.queue.length, 2);
});
test('needs are gentle: one meal and one night carry a normal day', () => {
  const s = fresh();
  s.step(16 * 60);
  assert.ok(s.s.needs.energy > 70 && s.s.needs.food > 35);
});
test('bad marks: the school writes to the parents, and it is on the phone', () => {
  const s = fresh(),
    t = s.s.school.trust;
  s.step(2 * 1440);
  assert.ok(s.s.news.some(n => n.id === 'notice'));
  assert.ok(s.s.school.trust < t);
  assert.ok(s.s.log.some(m => m.who === 'school'));
  assert.ok(s.s.log.some(m => ['mum', 'dad'].includes(m.who)));
});
test('the first people come from circles, and strangers only after that', () => {
  assert.equal(
    Object.values(CIRCLES).reduce((a, c) => a + c.size, 0),
    100,
  );
  const s = fresh();
  s.chooseIdea('chat');
  s.addPoints(60);
  s.s.idea = 'past';
  s.join('class', 40);
  assert.equal(s.s.users, 25);
  assert.ok(!s.s.spread);
  s.midnight();
  assert.equal(s.s.users, 25);
  s.join('neighbours', 20);
  s.join('friends', 9);
  assert.ok(s.s.spread);
  const u = s.s.users;
  s.midnight();
  assert.ok(s.s.users > u);
});
test('interviews: two questions, and they show the truth', () => {
  const s = fresh();
  s.s.candidates[0].fan = true;
  const c = s.s.candidates[0],
    pay = c.pay;
  s.startInterview(0);
  s.ask('why');
  s.ask('trust');
  s.ask('work');
  assert.equal(c.asked.length, 2);
  assert.ok(c.pay < pay);
  assert.equal(s.answer(c, 'trust'), !c.flaky);
});
test('a save from round one loads', () => {
  const s = fresh(),
    o = JSON.parse(JSON.stringify(s.s));
  for (const k of ['people', 'spread', 'log', 'feed', 'fans', 'interview', 'lastPost', 'hundred']) delete o[k];
  o.users = 30;
  o.candidates.forEach(c => delete c.asked);
  const n = new Sim(balance, o);
  assert.equal(n.joined, 30);
  assert.ok(!n.s.spread);
  n.startInterview(0);
  n.ask('work');
  n.step(1440);
});
test('each start is different, and only new games choose', () => {
  const a = Object.keys(PATHS).map(p => {
    const s = fresh();
    s.choosePath(p);
    s.choosePath('builder');
    assert.equal(s.s.path, p);
    return [s.s.cash, s.s.points, s.s.school.grade, s.path.sell].join();
  });
  assert.equal(new Set(a).size, 3);
});
test('every surprise and every answer works, now or the next day', () => {
  for (const m of MOMENTS)
    m.choices.forEach((c, i) => {
      for (const r of [0, 0.99]) {
        const s = fresh();
        s.chooseIdea('chat');
        s.addPoints(60);
        s.s.cash = 1e5;
        s.startMoment(m.id);
        s.rnd = () => r;
        s.chooseMoment(i);
        assert.ok(s.s.moment.result.text, m.id + i);
        const n = s.s.log.length;
        s.endMoment();
        if (s.s.later.length) {
          s.rnd = dice(3);
          s.step(1440);
          assert.equal(s.s.later.length, 0);
          assert.ok(s.s.log.length > n);
        }
        assert.ok(
          [s.s.cash, s.s.users, s.s.own, s.s.points, s.s.school.trust, s.s.school.grade].every(Number.isFinite),
        );
      }
    });
  for (const q of QUIZ) assert.equal(new Set(q).size, 4);
});
test('a surprise comes on the first day', () => {
  const s = fresh();
  s.choosePath('builder');
  s.step(8 * 60);
  assert.ok(s.s.moment);
});
test('small games pay once a day', () => {
  const s = fresh(),
    c = s.s.cash;
  s.playedGame('site', 5);
  s.playedGame('site', 5);
  assert.equal(s.s.cash, c + 5 * balance.games.siteCashPerPoint);
});

test('two subjects do not save under the same name', () => {
  const own = SUBJECTS.flatMap(x => Object.keys(x.fields(balance))),
    all = [...own, ...Object.keys(new Sim(structuredClone(balance)).fresh()).filter(k => !own.includes(k))];
  assert.deepEqual(
    own.filter((k, i) => own.indexOf(k) !== i),
    [],
  );
  assert.ok(all.length > own.length);
});

test('a save that points at things we have taken out still loads and plays on', () => {
  const o = JSON.parse(JSON.stringify(new Sim(structuredClone(balance), null, dice(3)).s));
  const gone = { id: 'gone' };
  Object.assign(o, { idea: 'gone', job: gone, gig: gone, moment: gone, issue: gone, pendingEvent: 'gone' });
  o.board.push({ id: 'gone', until: 99, state: '' });
  o.queue = [{ id: 'gone', on: true, m: 0, k: 1 }];
  const sim = new Sim(structuredClone(balance), o, dice(3));
  sim.step(2 * 1440);
  assert.ok(sim.day > 2 && Number.isFinite(sim.s.cash));
});
