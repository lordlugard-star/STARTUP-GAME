// The lines that do not come back soon: every one is seen before one repeats, and every {word} in them is known.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { SAYS, ASIDES, ADVICE } from '../public/secretary.js';
import { ISSUES } from '../public/teamwork.js';
import { HER_POSTS, SLIPS, REPLIES } from '../public/manager.js';
import { ABOUT_POSTS, ANGEL_POST, FOUNDER_POSTS, NAYA_SAYS, TALK } from '../public/orders.js';
import { AD_NEWS, LINES } from '../public/ads.js';
import { COMMENTS } from '../public/social.js';
import { NO, RAISERS, RAISING, ROCKET, SUM_SAYS, SUMS, THINKS, VC_QUESTIONS } from '../public/raising.js';
import { NUMBER_SAYS } from '../public/pitch.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const founder = (seed = 5) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(80);
  Object.assign(sim.s, { cash: 2e6, feesDue: false, sales: 5, soon: [], users: 300, t: 1440 + 11 * 60 });
  for (const role of ['builder', 'tester'])
    sim.hire(
      sim.s.candidates.findIndex(c => c.role === role && !sim.whyCandidate(c)),
      'month',
    );
  sim.hireSecretary('month');
  sim.hireManager('month');
  sim.step(5);
  return sim;
};
const texts = list => list.map(x => x.text || x);

test('you read every line that fits before one comes back, and never the same one twice in a row', () => {
  const sim = founder(),
    list = Array.from({ length: 9 }, (_, i) => `line ${i}`),
    said = Array.from({ length: 60 }, () => sim.vary('x', list));
  assert.equal(new Set(said.slice(0, 9)).size, 9);
  for (let i = 1; i < said.length; i++) assert.ok(!said.slice(Math.max(0, i - 6), i).includes(said[i]), `line ${i}`);
});

test('a line that does not fit now is not said, and a list that got shorter does no harm', () => {
  const sim = founder(),
    list = ['a', { text: 'b', when: () => false }];
  for (let i = 0; i < 5; i++) assert.equal(sim.vary('y', list), 'A');
  sim.s.heard.y = [7, 1, 0];
  assert.equal(sim.vary('y', list), 'A');
  assert.equal(sim.vary('z', [{ text: 'b', when: () => false }]), '');
});

test('something extra stops for a moment when you read all of it', () => {
  const sim = founder(),
    said = Array.from({ length: 6 }, () => sim.addMore('e', ['a', 'b']));
  assert.equal(said[2], '');
  assert.equal(said[5], '');
});

test('what you read already is saved', () => {
  const sim = founder();
  sim.vary('x', ['a', 'b', 'c']);
  const save = JSON.parse(JSON.stringify(sim.s)),
    next = new Sim(structuredClone(balance), save, dice(1));
  assert.deepEqual(next.s.heard.x, sim.s.heard.x);
  delete save.heard;
  assert.deepEqual(new Sim(structuredClone(balance), save, dice(1)).s.heard, {});
});

test('no line has a hole, and none stands in a list twice', () => {
  const sim = founder(),
    keys =
      'a,b,text,feels,speed,full,place,n,role,when,min,x,own,fees,gap,does,start,who,cash,fans,people,fund,name,users,hour,list',
    more = Object.fromEntries(keys.split(',').map(k => [k, 'X'])),
    // Every list of texts in it, however deep.
    lists = (x, at) =>
      Array.isArray(x) && x.every(y => typeof y === 'string' || y?.text)
        ? [[at, x]]
        : x && typeof x === 'object'
          ? Object.entries(x).flatMap(([k, y]) => lists(y, `${at}.${k}`))
          : [],
    raise = { NO, RAISERS, RAISING, ROCKET, SUM_SAYS, THINKS },
    all = { SAYS, ASIDES, ADVICE, HER_POSTS, SLIPS, REPLIES, ABOUT_POSTS, ANGEL_POST, FOUNDER_POSTS };
  for (const [at, list] of lists(
    { ...all, ...raise, NAYA_SAYS, TALK, AD_NEWS, LINES, COMMENTS, NUMBER_SAYS },
    'words',
  )) {
    assert.equal(new Set(texts(list)).size, list.length, at);
    for (const x of list) {
      assert.doesNotMatch(sim.vary(`t.${at}`, [x.text || x], more), /[{}]|undefined|NaN/, at);
      x.when?.(sim);
    }
  }
});

test('she greets you differently for a long time', () => {
  const sim = founder(),
    said = Array.from({ length: 12 }, () => {
      sim.secOrder('hello');
      return sim.s.sec.chat.at(-1).text;
    });
  assert.equal(new Set(said).size, 12);
});

test('problems that need several products only come when you have them', () => {
  const sim = founder(),
    ids = ISSUES.filter(x => x.when).map(x => x.id),
    seen = () => {
      const all = new Set();
      for (let i = 0; i < 80; i++) {
        sim.s.issue = null;
        sim.startIssue();
        if (sim.s.issue) all.add(sim.s.issue.id);
      }
      return ids.filter(id => all.has(id));
    };
  assert.deepEqual(seen(), []);
  sim.s.ideas = ['chat', 'past'];
  assert.ok(sim.openProduct('past', 'Two'));
  assert.deepEqual(seen(), ids);
});

test('investors ask something new each time, and a sum has one right answer', () => {
  const sim = founder(),
    asked = [],
    ids = VC_QUESTIONS.map(q => q.id);
  assert.equal(new Set(ids).size, ids.length);
  sim.s.users = 3000;
  sim.s.cash = 1e8;
  for (let i = 0; i < 4; i++) {
    Object.assign(sim.s, { raise: null, rounds: [], own: 100, t: 1440 * 8 + 660, queue: [] });
    assert.ok(sim.signRaise('crest', 'demo'));
    for (const l of sim.s.raise.leads.slice(0, 3)) {
      l.state = 'meet';
      sim.s.raise.meet = null;
      assert.ok(sim.startMeet(l.id));
      for (const q of sim.s.raise.meet.questions) {
        assert.equal(q.answers.filter(a => a.worth === 2).length, 1, q.id);
        assert.equal(new Set(q.answers.map(a => a.say)).size, 3, q.id);
        assert.doesNotMatch(JSON.stringify(q), /[{]\w+[}]|undefined|NaN/, q.id);
      }
      asked.push(...sim.s.raise.meet.questions.slice(1).map(q => q.ask));
    }
  }
  assert.equal(new Set(asked).size, asked.length);
  for (let i = 0; i < 200; i++) {
    const q = sim.writeSum();
    assert.equal(q.answers.length, 3, q.ask);
    assert.equal(q.answers.filter(a => a.worth === 2).length, 1, q.ask);
    assert.ok(q.answers.every(a => a.worth >= 0));
  }
  const [whole] = SUMS;
  assert.equal(whole.sum({ part: 10, pays: 2e6 }), 2e7);
});

test('everybody who looks for work has a name, also when your team is big', () => {
  const sim = founder();
  for (let i = 0; i < 25; i++) sim.s.staff.push({ ...sim.s.staff[0], id: 900 + i, name: sim.newCandidates()[0].name });
  const list = sim.newCandidates().map(c => c.name);
  assert.ok(list.every(Boolean));
  assert.equal(new Set(list).size, list.length);
});
