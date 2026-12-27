// The startup world: the calendar and its events, builders and investors on Social, and how good people you can hire.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { TECH_EVENTS, EVENT_DAYS } from '../public/tech-events.js';
import { BUILDERS, INVESTORS_ONLINE, OPENING, LEVELS } from '../public/builders.js';
import { SUBJECTS } from '../public/lessons.js';
import { STARTS } from '../public/pitch.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url))),
  T = balance.techEvents;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const founder = (users = 60, seed = 5) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, { cash: 90000, feesDue: false, sales: 5, soon: [], users });
  return sim;
};
const dayOf = id => +Object.keys(EVENT_DAYS).find(d => EVENT_DAYS[d] === id);
const at = (sim, id, hour = T[id].from) => {
  sim.s.t = (dayOf(id) - 1) * 1440 + hour * 60;
  return sim;
};
// Goes to the event and always takes the same choice.
const visit = (sim, choice = 0) => {
  sim.startTechEvent();
  while (!sim.s.visit.end) {
    sim.answerVisit(choice);
    assert.ok(sim.s.visit.result.text);
    sim.nextVisit();
  }
  return sim.s.visit.end;
};
const KNOWN = [
  'energy',
  'food',
  'fun',
  'company',
  'cash',
  'trust',
  'grade',
  'hype',
  'bugs',
  'fans',
  'points',
  'people',
];

test('every event has its hours, and every choice works', () => {
  for (const [id, e] of Object.entries(TECH_EVENTS)) {
    assert.ok(dayOf(id) && T[id].until > T[id].from && T.all[id], id);
    for (const c of e.cards) {
      assert.ok(c.choices.length >= 2, c.text);
      for (const x of c.choices) {
        assert.equal(!!x.lose, x.p !== undefined, x.label);
        for (const [text, fx] of [x.win, x.lose].filter(Boolean)) {
          assert.ok(text);
          for (const k in fx) assert.ok(KNOWN.includes(k), k);
        }
        for (const s of x.helps || []) assert.ok(SUBJECTS[s], s);
      }
    }
  }
  assert.deepEqual([...new Set(TECH_EVENTS.hackathon.cards.map(c => c.part))], [0, 1, 2]);
});
test('you can only go on the day, in time, and once', () => {
  const sim = at(founder(), 'evening', T.evening.from - 1);
  assert.match(sim.whyTechEvent(), /from 17:00/);
  sim.s.t += 60;
  assert.equal(sim.whyTechEvent(), '');
  const { t } = sim.s,
    end = visit(sim);
  assert.ok(sim.s.net.warm[end.met] > 0, 'you met a builder');
  sim.leaveTechEvent();
  assert.equal(sim.s.t, t + T.evening.minutes);
  assert.match(sim.whyTechEvent(), /were there/);
  sim.s.t += 1440;
  assert.match(sim.whyTechEvent(), /^Next: /);
  const sleepy = at(founder(), 'hackathon');
  sleepy.s.needs.energy = 10;
  assert.match(sleepy.whyTechEvent(), /tired/);
});
test('a hackathon: skill and courage win, and a prize makes you known', () => {
  const places = [0, 0];
  for (let seed = 1; seed <= 200; seed++)
    [0, 10].forEach((skill, i) => {
      const sim = at(founder(20, seed), 'hackathon');
      for (const id in SUBJECTS) sim.s.school.skill[id] = skill;
      const { cash } = sim.s,
        { place } = visit(sim);
      if (place < 0) return assert.equal(sim.s.prizes, 0);
      places[i]++;
      assert.equal(sim.s.cash, cash + T.prize[place]);
      assert.equal(sim.founderLevel, 1);
    });
  assert.ok(places[0] > 40 && places[1] > places[0] + 20, places.join());
});
test('the calendar knows class, exams, work and events, and says yes to a reminder', () => {
  const sim = founder(),
    days = Array.from({ length: 28 }, (_, i) => sim.agenda(i + 1));
  assert.ok(days[0].some(x => x.kind === 'school'));
  assert.ok(days.flat().some(x => x.kind === 'exam'));
  assert.ok(days[5].some(x => x.text === 'Pitch Night'));
  assert.equal(days.flat().filter(x => x.event).length, Object.keys(EVENT_DAYS).length);
  sim.goingTo(4);
  sim.s.t = 3 * 1440 + 7 * 60;
  sim.s.alerts = [];
  sim.techEventMorning();
  assert.ok(sim.openAlerts.length, 'you wanted to go, so it is important');
  sim.goingTo(4);
  sim.s.alerts = [];
  sim.techEventMorning();
  assert.equal(sim.openAlerts.length, 0);
});

test('builders answer when you are far enough, and not every day', () => {
  for (const x of Object.values(BUILDERS))
    assert.ok(LEVELS[x.level] && SUBJECTS[x.teaches] && x.advice.length >= 3, x.name);
  const sim = founder(5);
  assert.equal(sim.founderLevel, 0);
  assert.ok(sim.whyAdvice('adele') && !sim.whyAdvice('sylvie'));
  assert.ok(sim.askAdvice('sylvie').text);
  assert.match(sim.whyAdvice('sylvie'), /Again in/);
  sim.s.users = 300;
  assert.equal(sim.founderLevel, 2);
  assert.equal(sim.whyAdvice('adele'), '');
  sim.b.network.share.min = 1;
  sim.b.network.share.max = 1;
  const { users } = sim.s;
  assert.ok(sim.showBuilder('blaise').good && sim.s.users > users);
  assert.ok(sim.whyShow('blaise'));
});
test('an investor reads one message a day, answers later, and only then you can take the money', () => {
  assert.deepEqual(Object.keys(OPENING).sort(), STARTS.map(x => x.id).sort());
  assert.deepEqual(Object.keys(INVESTORS_ONLINE), Object.keys(balance.network.investors));
  const sim = founder(120),
    l = () => sim.s.net.letters.amina;
  sim.b.network.worth = [1, 1, 1];
  sim.answerInvestor('amina', true);
  assert.ok(!l());
  sim.writeInvestor('amina', 'story');
  assert.equal(l().state, 'wait');
  assert.match(sim.whyWrite('serge'), /One message/);
  sim.s.alerts = [];
  sim.step(balance.network.answer[1]);
  assert.equal(l().state, 'offer');
  assert.ok(sim.openAlerts.some(a => a.go === 'social:b,amina'));
  const { cash, own } = sim.s,
    I = balance.network.investors.amina;
  sim.answerInvestor('amina', true);
  sim.answerInvestor('amina', true);
  assert.equal(sim.s.cash, cash + I.cash);
  assert.equal(sim.s.own, own - I.own);
  assert.match(sim.whyWrite('helena'), /Keep one promise/);
  sim.s.keptNow = true;
  assert.match(sim.whyWrite('helena'), /400 users/);
});
test('a no is a no for a week', () => {
  const sim = founder(120);
  sim.b.network.worth = [0, 0, 0];
  sim.b.network.likes = 0;
  sim.writeInvestor('amina', 'demo');
  sim.step(balance.network.answer[1]);
  assert.equal(sim.s.net.letters.amina.state, 'no');
  sim.s.today = {};
  assert.match(sim.whyWrite('amina'), /Again in/);
  sim.s.t += 7 * 1440;
  assert.equal(sim.whyWrite('amina'), '');
});

test('three levels of people look for work, and your own level decides who comes', () => {
  const sim = founder(5),
    hire = tier => sim.hire(sim.s.candidates.findIndex(c => c.tier === tier));
  Object.assign(sim.s, { workplace: 'floor', paidUntil: 99 });
  sim.s.candidates = sim.newCandidates();
  assert.equal(sim.s.candidates.length, 9);
  const of = tier => sim.s.candidates.filter(c => c.tier === tier && c.role === 'builder')[0];
  assert.ok(of('low').skill < of('amateur').skill && of('amateur').skill < of('high').skill);
  assert.ok(of('low').pay < of('amateur').pay && of('amateur').pay < of('high').pay);
  assert.ok(!hire('amateur') && !hire('high'));
  assert.ok(hire('low'));
  sim.s.users = 40;
  assert.ok(hire('amateur') && !hire('high'));
  sim.s.users = 300;
  assert.ok(hire('high'));
});
test('skill shows in the work: more done, fewer mistakes', () => {
  const work = tier => {
    const sim = founder(300);
    Object.assign(sim.s, { workplace: 'floor', paidUntil: 99, bugs: 0 });
    sim.s.candidates = sim.newCandidates().map(c => ({ ...c, flaky: false }));
    const p = sim.hire(sim.s.candidates.findIndex(c => c.tier === tier && c.role === 'builder'));
    sim.workOf(p, 1);
    return p.done;
  };
  const low = work('low'),
    high = work('high');
  assert.ok(high.points > low.points * 1.8);
  assert.ok(high.bugs < low.bugs);
});
test('a save in the middle of an event, or from before all this, loads', () => {
  const sim = at(founder(), 'hackathon');
  sim.startTechEvent();
  const again = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(2));
  assert.ok(again.visitCard);
  for (const k of ['net', 'visit', 'going', 'prizes']) delete sim.s[k];
  const old = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(2));
  old.step(3 * 1440);
  assert.equal(old.s.prizes, 0);
});
