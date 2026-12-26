// Naya, the social media manager: what she does, what she leaves for you, and that she never spends your money.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { SKILLS } from '../public/manager.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A startup on a Tuesday at nine, with everything that comes by itself switched off.
const founder = ({ seed = 5, users = 60 } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, { cash: 90000, feesDue: false, sales: 5, soon: [], users, t: 1440 + 9 * 60 });
  return sim;
};
const live = (sim, hours) => {
  for (let i = 0; i < hours * 12; i++) {
    Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
    sim.step(5);
  }
};
const advert = (sim, kinds = ['price', 'doubt', 'fan']) => {
  const p = sim.feed({ who: 'me', kind: 'advert', text: 'Try it', likes: 9 });
  for (const kind of kinds) sim.commentOn(p, { kind, text: kind });
  return p;
};

test('she answers every comment, and never with your money or your followers', () => {
  const sim = founder(),
    p = advert(sim, ['price', 'doubt', 'fan', 'tease']);
  assert.ok(sim.hireManager('week'));
  const { cash } = sim.s;
  live(sim, 4);
  assert.ok(p.comments.every(c => c.answer !== undefined && c.via === 'Naya' && !c.fresh));
  assert.ok(sim.s.manager.log.filter(x => x.skill === 'comments').length >= 4);
  assert.equal(sim.s.cash, cash);
  assert.ok(sim.manager.done.handled >= 4);
});

test('what she handles does not disturb you any more, also when she is at home', () => {
  const sim = founder();
  advert(sim);
  assert.ok(sim.nextAlert, 'without her, a comment comes up');
  sim.s.alerts = [];
  sim.hireManager('week');
  sim.s.t = 1440 + 21 * 60;
  const p = advert(sim);
  sim.feed({ who: 'Junior', text: 'Hello', likes: 3 });
  assert.equal(sim.nextAlert, null);
  assert.equal(
    sim.s.feed.reduce((n, x) => n + sim.newForYou(x), 0),
    0,
  );
  assert.ok(
    p.comments.every(c => c.fresh),
    'but she did not answer at night',
  );
});

test('she reads customers and bills, and leaves family, school and jobs to you', () => {
  const sim = founder();
  sim.s.log = [];
  sim.tell('mum', 'Did you eat?');
  sim.tell('kevin', 'It works well.');
  sim.tell('app', 'Two customers have not paid.');
  sim.hireManager('week');
  assert.equal(sim.unreadForYou, 1);
  live(sim, 3);
  assert.equal(sim.s.log.find(m => m.who === 'mum').read, undefined);
  assert.ok(sim.s.log.filter(m => m.who === 'kevin' || m.who === 'app').every(m => m.read));
  assert.ok(sim.s.log.some(m => m.who === 'kevin' && m.me));
  assert.ok(sim.leftForYou.some(([, go]) => go === 'app:messages'));
});

test('a customer gets the answer that costs nothing, the rest waits for you', () => {
  const sim = founder();
  for (const id of ['chat', 'past', 'pay', 'invoice', 'shop', 'savings']) {
    sim.s.idea = id;
    sim.app.asks.forEach((ask, n) => {
      const i = sim.bestReply({ n });
      if (i < 0) return;
      const { need, fx } = ask.choices[i];
      assert.ok(!need && !(fx.cash < 0) && !(fx.energy < 0), `${id} ${n}`);
    });
  }
});

test('every skill can be switched off, and then she leaves it alone', () => {
  for (const skill in SKILLS) {
    const sim = founder({ seed: 11 });
    sim.hireManager('month');
    sim.switchSkill(skill);
    for (let d = 0; d < 3; d++) {
      advert(sim);
      sim.tell('kevin', 'Hello');
      live(sim, 24);
    }
    const did = new Set(sim.s.manager.log.map(x => x.skill));
    assert.ok(!did.has(skill), skill);
    assert.ok(did.size >= 4, `with ${skill} off she still did ${[...did]}`);
  }
});

test('she never signs with an investor, and an offer comes up on your screen', () => {
  const sim = founder({ users: 500 });
  sim.hireManager('month');
  sim.s.net.letters.amina = { state: 'wait', day: sim.day, how: 'users', worth: 2, yes: true };
  sim.investorAnswers('amina');
  assert.ok(sim.openAlerts.some(a => a.go === 'social:b,amina'));
  live(sim, 48);
  assert.equal(sim.s.net.letters.amina.state, 'offer');
  assert.ok(sim.leftForYou.some(([, go]) => go === 'social:b,amina'));
});

test('she posts only when you did not', () => {
  const sim = founder();
  sim.hireManager('week');
  sim.post('joke');
  live(sim, 7.5);
  assert.equal(sim.s.feed.filter(p => p.who === 'me').length, 1);
  live(sim, 24);
  assert.equal(sim.s.feed.filter(p => p.who === 'me' && p.via).length, 1);
});

test('she needs no desk, also works for somebody who builds alone, and is not in the list of the day', () => {
  const sim = founder();
  assert.ok(sim.newCandidates().every(c => c.role !== 'social'));
  sim.chooseWay('solo');
  assert.ok(sim.hireManager('week'));
  assert.equal(sim.s.way.id, 'solo');
  assert.equal(sim.seated.length, 0);
  assert.equal(sim.hireManager('week'), undefined, 'only one');
  sim.fire(sim.manager.id);
  assert.equal(sim.manager, null);
  assert.equal(sim.managerDoes('comments'), false);
});

test('she writes to you once, when there is too much to read', () => {
  const sim = founder();
  for (let i = 0; i < 20; i++) sim.feed({ who: 'Junior', text: `${i}`, likes: 1 });
  live(sim, 1);
  assert.equal(sim.s.alerts.filter(a => a.go === 'social:manager').length, 1);
  sim.s.alerts = [];
  live(sim, 5);
  assert.equal(sim.s.alerts.filter(a => a.go === 'social:manager').length, 0);
});

test('an older save gets her too', () => {
  const s = founder().s;
  delete s.manager;
  const sim = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(s)), dice(3));
  assert.ok(sim.hireManager('day'));
  live(sim, 5);
  assert.ok(sim.s.manager.log.length);
});
