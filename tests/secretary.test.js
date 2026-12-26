// Colette, the secretary: she understands what you write, finds people, asks before she spends, and reaches you at any time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { DUTIES, ORDERS, QUICK, SAYS } from '../public/secretary.js';
import { ISSUES } from '../public/teamwork.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A startup on a Tuesday at half past nine, with one developer and everything that comes by itself switched off.
const founder = ({ seed = 5, team = true, brief = false } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, { cash: 200000, feesDue: false, sales: 5, soon: [], users: 200, t: 1440 + 9.5 * 60 });
  if (team)
    sim.hire(
      sim.s.candidates.findIndex(c => c.role === 'builder' && c.tier === 'low'),
      'month',
    );
  assert.ok(sim.hireSecretary('month'));
  if (!brief) sim.s.sec.duty.day = 'off';
  sim.s.chatPlan = [];
  sim.step(1);
  return sim;
};
const live = (sim, minutes) => {
  for (let i = 0; i < minutes / 5; i++) {
    Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
    sim.step(5);
  }
};
const last = sim => sim.s.sec.chat.at(-1).text;
const all = sim => sim.s.sec.chat.map(m => m.text).join('\n');
const count = (sim, role) => sim.s.staff.filter(p => p.role === role).length;

test('the team asks for a tester, she looks, and one tap hires them', () => {
  const sim = founder();
  sim.s.bugs = 30;
  sim.startIssue('hands-tester');
  assert.ok(!sim.s.alerts.some(a => a.need && a.kind === 'team'), 'it does not disturb you, she has it');
  live(sim, 15);
  assert.match(all(sim), /30 bugs|bugs, and we need a tester/);
  live(sim, 45);
  assert.equal(sim.s.sec.q.kind, 'hire');
  assert.ok(sim.s.sec.chat.at(-1).loud);
  const { cash } = sim.s;
  sim.secAnswer(0);
  assert.equal(count(sim, 'tester'), 1);
  assert.equal(sim.s.issue, null, 'the team has its answer');
  assert.equal(sim.s.wish, null);
  assert.ok(sim.s.cash < cash);
});

test('nobody is hired and nothing is paid when you say no', () => {
  const sim = founder();
  sim.s.bugs = 30;
  sim.startIssue('hands-tester');
  live(sim, 60);
  const { cash } = sim.s;
  sim.secOrder('not now');
  assert.equal(count(sim, 'tester'), 0);
  assert.equal(sim.s.cash, cash);
  assert.equal(sim.s.issue, null);
});

test('she understands different ways to ask for people', () => {
  for (const [text, role] of [
    ['we need a new developer', 'builder'],
    ['Find me two cheap devs please', 'builder'],
    ['hire a programmer', 'builder'],
    ['Look for a tester, bro', 'tester'],
    ['get somebody for marketing', 'promoter'],
    ['trouve un développeur', 'builder'],
    ['a promoter', 'promoter'],
  ]) {
    const sim = founder();
    sim.secOrder(text);
    assert.equal(sim.s.sec.looks[0]?.role, role, text);
  }
  const sim = founder();
  sim.secOrder('Find me two cheap devs please');
  assert.equal(sim.s.sec.looks[0].how, 'cheap');
  assert.equal(sim.s.sec.looks[0].n, 2);
  live(sim, 40);
  const c = sim.candidate(sim.s.sec.q.names[0], 'builder');
  assert.ok(sim.s.candidates.filter(x => x.role === 'builder' && !sim.whyCandidate(x)).every(x => x.pay >= c.pay));
  const other = founder();
  other.secOrder('hire somebody');
  assert.equal(other.s.sec.q.kind, 'role');
  other.secOrder('a tester');
  assert.equal(other.s.sec.looks[0].role, 'tester');
});

test('every other order gets the right answer', () => {
  for (const [text, kind] of [
    ['remind me at 15:00 to call Mum', 'remind'],
    ['how are we doing?', 'report'],
    ['how much money do I have', 'money'],
    ['what is on today?', 'day'],
    ['what do I have tomorrow', 'tomorrow'],
    ['what should I do now', 'next'],
    ['I am hungry', 'food'],
    ['order food', 'food'],
    ['Food for the team', 'teamfood'],
    ['order lunch for everybody', 'teamfood'],
    ['who is working', 'team'],
    ['how is the team?', 'team'],
    ['thank the team', 'thankteam'],
    ['tell the team we launch on Friday', 'tell'],
    ['fire Kofi', 'fire'],
    ['let Ada go', 'fire'],
    ['keep Kofi for a month', 'renew'],
    ['you decide who we hire', 'mode'],
    ['stop hiring', 'mode'],
    ['rent a bigger office', 'desk'],
    ['who are you', 'can'],
    ['what can you do?', 'can'],
    ['thanks', 'thanks'],
    ['hello', 'hello'],
    ['call mum', 'call'],
  ]) {
    const t = text.toLowerCase();
    assert.equal(ORDERS.find(([, x]) => x.test(t))?.[0], kind, text);
  }
  for (const text of [...QUICK, 'bla bla', 'post something', 'praise Kofi', 'tell them', 'fire', '😀', '15'])
    for (const team of [true, false]) {
      const sim = founder({ team });
      sim.secOrder(text);
      assert.ok(sim.s.sec.chat.at(-1).text && !sim.s.sec.chat.at(-1).me, text);
      assert.doesNotMatch(all(sim), /undefined|NaN|\{|\[object/, text);
    }
});

test('she reminds you at the right time', () => {
  for (const [text, hour, about] of [
    ['remind me at 15:00 to call Mum', 15, 'call Mum'],
    ['Remind me at 3pm to call Mum', 15, 'call Mum'],
    ['remind me at 3 to call Mum', 15, 'call Mum'],
    ['remind me in 2 hours to eat', 11.5, 'eat'],
    ['remind me to eat in half an hour', 10, 'eat'],
    ['remind me tomorrow at 8:30 to study', 32.5, 'study'],
  ]) {
    const sim = founder();
    sim.s.t = 1440 + 9.5 * 60;
    sim.secOrder(text);
    const x = sim.s.soon.find(x => x.rule === 'secReminds');
    assert.equal(x.t, 1440 + hour * 60, text);
    assert.equal(x.data.text, about, text);
  }
  const sim = founder();
  sim.secOrder('remind me about Pitch Night');
  assert.equal(sim.s.soon.find(x => x.rule === 'secReminds').t % 1440, balance.pitchNight.fromHour * 60 - 30);
  sim.s.soon = sim.s.soon.filter(x => x.rule === 'secReminds');
  sim.s.t = sim.s.soon[0].t - 1;
  sim.step(10);
  assert.match(all(sim), /You asked me to remind you: Pitch Night/);
});

test('she answers at night, and calls people on the next working day', () => {
  const sim = founder();
  sim.s.t = 5 * 1440 + 21 * 60; // Saturday evening
  sim.secOrder('how are we doing?');
  assert.match(last(sim), /200 users/);
  sim.secOrder('find a developer');
  assert.match(last(sim), /on Monday/);
  live(sim, 24 * 60);
  assert.ok(!sim.s.sec.q, 'not on a Sunday');
  live(sim, 16 * 60);
  assert.ok(sim.s.sec.q || sim.s.sec.chat.some(m => /I talked to|nobody who would come/.test(m.text)));
});

test('food comes, costs money, and only so often', () => {
  const sim = founder(),
    { cash } = sim.s;
  sim.s.needs.food = 20;
  sim.secOrder('I am hungry');
  assert.equal(sim.s.cash, cash - balance.secretary.food.cost);
  sim.secOrder('food');
  assert.equal(sim.s.cash, cash - balance.secretary.food.cost, 'not twice at once');
  sim.step(30);
  assert.ok(sim.s.needs.food > 60);
  sim.s.today.secfood = balance.secretary.food.perDay;
  sim.secOrder('food');
  assert.match(last(sim), /enough/);
});

test('with "ask me" she never spends, with "you decide" she keeps money for some days', () => {
  for (const [mode, cash, hired] of [
    ['ask', 200000, 0],
    ['do', 200000, 1],
    ['do', 9000, 0],
  ]) {
    const sim = founder();
    sim.setDuty('hire', mode);
    Object.assign(sim.s, { cash, bugs: 30, users: 60 });
    sim.startIssue('hands-tester');
    live(sim, 60);
    assert.equal(count(sim, 'tester'), hired, `${mode} with ${cash}: ${all(sim)}`);
    if (!hired) assert.equal(sim.s.cash, cash);
  }
});

test('a duty that is off stays with you, and comes up on your screen again', () => {
  const sim = founder();
  for (const id of Object.keys(DUTIES)) sim.setDuty(id, 'off');
  sim.s.bugs = 30;
  sim.startIssue('hands-tester');
  assert.ok(sim.s.alerts.some(a => a.need && a.kind === 'team'));
  live(sim, 90);
  assert.equal(sim.s.sec.q, null);
  assert.equal(sim.s.sec.chat.length, 1);
});

test('every problem in the team chat can be answered through her', () => {
  for (const x of ISSUES.filter(x => !x.hands)) {
    const sim = founder();
    sim.hire(
      sim.s.candidates.findIndex(c => c.role === 'tester' && !sim.whyCandidate(c)),
      'month',
    );
    sim.step(1);
    sim.s.staff.find(p => p.role === 'tester').week = [{ day: 1, how: 'late' }];
    sim.startIssue(x.id);
    assert.ok(sim.s.issue, x.id);
    live(sim, 10);
    assert.equal(sim.s.sec.q?.kind, 'issue', x.id);
    assert.doesNotMatch(last(sim), /\{|undefined/);
    sim.secAnswer(0);
    assert.equal(sim.s.issue, null, x.id);
    assert.ok(!sim.s.sec.q);
  }
});

test('she sends help to somebody who is stuck, and asks you only when nobody can', () => {
  const sim = founder(),
    p = sim.s.staff[0];
  p.signed ||= sim.s.t;
  p.task ||= { kind: 'build', name: 'the login', size: 9, done: 0 };
  sim.getStuck(p);
  live(sim, 10);
  assert.equal(sim.s.sec.q.kind, 'stuck');
  assert.ok(sim.secChoices.length === 2);
  sim.secAnswer(0);
  live(sim, 15);
  assert.equal(p.stuck, null);
});

test('she asks before a contract ends, also her own', () => {
  const sim = founder();
  const [p] = sim.s.staff;
  p.until = sim.day;
  live(sim, 10);
  assert.equal(sim.s.sec.q.id, p.id);
  sim.secOrder('yes');
  assert.ok(p.until > sim.day);
  sim.secretary.until = sim.day;
  sim.setDuty('contracts', 'do');
  live(sim, 90);
  assert.equal(sim.s.sec.q.id, sim.secretary.id, 'she never keeps herself without asking');
});

test('letting somebody go needs a second yes', () => {
  const sim = founder(),
    [p] = sim.s.staff;
  sim.secOrder(`fire ${p.name}`);
  assert.ok(sim.person(p.id));
  sim.secOrder('yes');
  assert.equal(sim.person(p.id), undefined);
});

test('without a free desk she offers an office first', () => {
  const sim = founder();
  sim.hire(
    sim.s.candidates.findIndex(c => c.role === 'tester' && !sim.whyCandidate(c)),
    'week',
  );
  sim.secOrder('find a developer');
  assert.equal(sim.s.sec.q.kind, 'desk');
  sim.secAnswer(0);
  assert.equal(sim.s.workplace, 'small');
  assert.equal(sim.s.sec.looks[0].role, 'builder');
});

test('the morning brief, once a day', () => {
  const sim = founder({ brief: true });
  assert.match(all(sim), /Today is Tuesday/);
  live(sim, 24 * 60);
  assert.equal(sim.s.sec.chat.filter(m => /^Today is/.test(m.text)).length, 2);
});

test('time goes by at the pool table only with her, and a game takes as long as before', () => {
  for (const hired of [true, false]) {
    const sim = founder();
    if (!hired) sim.fire(sim.secretary.id);
    const from = sim.s.t;
    assert.ok(sim.startPool('bobo', 0));
    for (let i = 0; i < 60; i++) sim.playTick(1, 45);
    assert.equal(sim.s.t - from, hired ? 15 : 0);
    sim.endPool(true);
    assert.ok(Math.abs(sim.s.t - from - 45) < 1e-6);
  }
});

test('she needs no desk, also works for somebody alone, and is not in the list of the day', () => {
  const sim = founder({ team: false });
  assert.ok(sim.newCandidates().every(c => c.role !== 'secretary'));
  sim.chooseWay('solo');
  assert.equal(sim.s.way.id, 'solo');
  sim.secOrder('hire a developer');
  assert.equal(last(sim), SAYS.solo);
  sim.secOrder('fire Colette');
  sim.secOrder('yes');
  assert.equal(sim.secretary, null);
  sim.secOrder('hello');
  live(sim, 48 * 60);
});

test('weeks with her, whatever she may decide, and an older save', () => {
  for (const mode of ['ask', 'do']) {
    const sim = founder({ seed: mode === 'do' ? 21 : 9, brief: true });
    for (const id of Object.keys(DUTIES)) sim.setDuty(id, mode);
    for (let i = 0; i < 21 * 24; i++) {
      sim.s.cash = Math.max(sim.s.cash, 60000);
      live(sim, 60);
      if (i % 3 === 0) sim.secAnswer(i % 2);
      if (sim.secretary) sim.secretary.until = sim.day + 5;
    }
    assert.doesNotMatch(all(sim), /undefined|NaN|\{|\[object/);
    assert.ok(sim.s.sec.chat.length <= balance.secretary.keep);
  }
  const { s } = founder();
  delete s.sec;
  s.staff = s.staff.filter(p => p.role !== 'secretary');
  const sim = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(s)), dice(3));
  assert.ok(sim.hireSecretary('day'));
  live(sim, 60);
});
