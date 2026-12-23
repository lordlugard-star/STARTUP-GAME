// Class: what pops up, what you do with your time, the register, and the call to work.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { SUBJECTS } from '../public/lessons.js';
import { TASKS } from '../public/subject-tasks.js';
import { ANY, CHATS, SLEEPY } from '../public/classroom.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const KNOWN = ['energy', 'food', 'fun', 'company', 'cash', 'trust', 'grade', 'hype', 'school', 'friends', 'bugs', 'fans', 'points', 'people', 'mode']; // prettier-ignore

const student = (seed = 7) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  sim.addPoints(60);
  Object.assign(sim.s, { cash: 90000, feesDue: false });
  sim.payFees();
  return sim;
};
// Sits down in class. mode: what you do there. answer: what you say to each card.
function sit(sim, mode = 'listen', answer = () => sim.endCard()) {
  assert.equal(sim.enqueue('class'), '');
  sim.begin();
  sim.classMode(mode);
  const cards = [];
  while (sim.s.queue[0]?.id === 'class') {
    sim.step(1);
    const card = sim.classCard;
    if (!card) continue;
    cards.push(card);
    answer(card);
    if (sim.classCard) sim.endCard();
  }
  return cards;
}
const signs = sim => card => card.kind === 'list' && sim.answerClass(0);

test('every subject has its own things to choose, to order, to find, and all words are there', () => {
  assert.deepEqual(Object.keys(TASKS).sort(), Object.keys(SUBJECTS).sort());
  const events = [ANY, SLEEPY, ...Object.values(TASKS).map(t => t.events)].flatMap(Object.values),
    all = [...events, ...Object.values(CHATS).flat()];
  let count = all.length;
  for (const e of all) {
    assert.ok(e.who && e.text && e.choices.length >= 2, e.text);
    for (const c of e.choices)
      for (const end of [c.win, c.lose].filter(Boolean)) {
        assert.ok(c.label && end.text, e.text);
        for (const k of Object.keys(end.fx)) assert.ok(KNOWN.includes(k), `${k} in: ${e.text}`);
      }
  }
  for (const [id, T] of Object.entries(TASKS)) {
    assert.ok(Object.keys(T.events).length >= 4 && T.orders.length >= 2 && T.spots.length >= 2, id);
    for (const [, ...list] of T.orders) assert.ok(list.length >= 4 && new Set(list).size === list.length, id);
    for (const [, right, , ...others] of T.spots) assert.ok(others.length >= 3 && !others.includes(right), id);
    count += T.orders.length + T.spots.length + T.sums.length;
    const n = dice(id.length * 991);
    for (const sum of T.sums)
      for (let i = 0; i < 300; i++) {
        const [q, a] = sum((x, y) => x + Math.floor(n() * (y - x + 1)));
        assert.ok(Number.isInteger(a) && a >= 0 && !/NaN|undefined/.test(q), `${q} ${a}`);
      }
  }
  assert.ok(count > 225, `only ${count}`);
});

test('nothing comes back before you have seen everything of its kind, also after a save', () => {
  let sim = student();
  sim.enqueue('class');
  sim.begin();
  const seen = new Set(),
    { length } = sim.classPool('any');
  for (let i = 0; i < length; i++) {
    seen.add(sim.newCard('any').id);
    if (i === 10) sim = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(i + 3));
  }
  assert.equal(seen.size, length);
  assert.ok(seen.has(sim.newCard('any').id), 'then it starts again');
});

test('each kind of card takes an answer, and only the right one gives marks', () => {
  const sim = student();
  sim.enqueue('class');
  sim.begin();
  for (const kind of ['question', 'sums', 'orders', 'spots'])
    for (const well of [true, false]) {
      const card = (sim.s.lecture.card = sim.newCard(kind)),
        { list } = sim.cardInfo(card),
        steps = list?.map((_, i) => i),
        before = sim.s.school.grade;
      if (list) assert.deepEqual([...card.mix].sort(), steps);
      sim.answerClass(
        kind === 'sums' ? card.a + (well ? 0 : 1) : kind === 'orders' ? (well ? steps : steps.reverse()) : well ? 0 : 1,
      );
      assert.equal(card.result.good, well);
      assert.equal(sim.s.school.grade > before, well);
      assert.equal(!card.result.answer, well, 'you hear the answer');
    }
});

test('listening teaches the lesson, the laptop builds the startup, and friends know you better', () => {
  const listen = student(),
    laptop = student(),
    friends = student();
  sit(listen, 'listen', signs(listen));
  assert.ok(listen.s.school.known[1] && listen.skillIn('accounting') > 0);
  const points = laptop.s.points;
  sit(laptop, 'laptop', card => {
    if (card.kind === 'list') laptop.answerClass(0);
    laptop.classMode('laptop');
  });
  assert.ok(laptop.s.points > points + 8, 'you built something');
  assert.ok(!laptop.s.school.known[1] && laptop.s.school.notes[1], 'and you have to catch up');
  const { fun, company } = friends.s.needs;
  sit(friends, 'friends', () => friends.answerClass(0));
  assert.ok(friends.s.needs.company > company && friends.s.needs.fun > fun - 10);
  assert.ok(!friends.s.school.known[1]);
  assert.ok(!laptop.s.lecture && !friends.s.lecture, 'class is over');
});

test('on your laptop nothing in class asks for you, whatever happens', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const sim = student(seed),
      cards = sit(sim, 'laptop');
    assert.deepEqual(cards, [], `seed ${seed}`);
    assert.ok(['signed', 'missed'].includes(sim.s.list.state));
    assert.equal(sim.openAlerts.length, sim.s.list.state === 'missed' ? 1 : 0, 'you hear it when the list passed you');
  }
});
test('you can close every card without an answer, and it does not come back', () => {
  const sim = student();
  sim.enqueue('class');
  sim.begin();
  sim.classMode('listen');
  sim.s.lecture.card = { kind: 'list', friend: '' };
  sim.endCard();
  assert.equal(sim.s.list.state, 'missed');
  sim.s.lecture.listAt = 0;
  sim.s.lecture.beats = [];
  for (let i = 0; i < 60; i++) sim.step(1);
  assert.equal(sim.classCard, null);
});
test('when you close the laptop, what you did not notice is over', () => {
  const sim = student();
  sim.enqueue('class');
  sim.begin();
  sim.classMode('laptop');
  sim.s.list.state = 'signed';
  sim.s.lecture.beats = [5, 10, 20];
  sim.step(15);
  sim.classMode('listen');
  assert.deepEqual(sim.s.lecture.beats, [20]);
});

test('two classes are not the same, and an exam has none of this', () => {
  const kinds = [3, 4, 5, 6].map(seed =>
    sit(student(seed))
      .map(c => c.kind + c.id)
      .join(),
  );
  assert.equal(new Set(kinds).size, 4);
  const sim = student();
  sim.s.t = (sim.examsFrom - 1) * 1440 + 8 * 60;
  sim.startLecture({});
  assert.equal(sim.s.lecture, null);
});

/* ---- the register ---- */
test('the list passes you when your head is elsewhere, and the class head can still help', () => {
  const sim = student();
  sim.b.register = { ...sim.b.register, passesYou: 1, headThere: 1 };
  sit(sim, 'laptop', () => {
    sim.endCard();
    sim.classMode('laptop');
  });
  assert.equal(sim.s.school.days[1], 'missed', 'you were there, but the paper says no');
  assert.ok(sim.whyAskFriend('eric'));
  sim.askHead();
  assert.equal(sim.s.school.days[1], 'here');
  assert.equal(sim.marksOf(0).present, 5);
});

test('without class somebody can sign for you, but you do not learn, and it can go wrong', () => {
  const absent = caught => {
    const sim = student();
    sim.b.register = { ...sim.b.register, friend: 1, friendCaught: caught, caughtPerAsk: 0 };
    sim.s.t = 10 * 60;
    sim.skipClass();
    sim.askFriend('eric');
    assert.equal(sim.s.list.state, 'asked');
    assert.ok(sim.whyAskHead(), 'once is enough');
    sim.s.soon = [];
    sim.s.t = 18 * 60;
    sim.closeList();
    return sim;
  };
  const well = absent(0);
  assert.equal(well.s.school.days[1], 'signed');
  assert.ok(well.marksOf(0).present > 0 && !well.barred(0));
  assert.ok(!well.s.school.known[1]);
  assert.ok(well.whyMark(), 'the school has the list');
  const badly = absent(1);
  assert.equal(badly.s.school.days[1], 'missed');
  assert.ok(badly.s.signs.burnt.eric);
  for (const sim of [well, badly]) {
    const day = sim.s.school.days[1];
    sim.midnight.call(Object.assign(sim, { s: { ...sim.s, t: 1440 } }));
    assert.equal(sim.s.school.days[1], day, 'and that is final');
    assert.equal(sim.s.list.state, '', 'tomorrow there is a new list');
  }
});

test('a friend remembers that you signed for them', () => {
  const sim = student();
  sim.b.register = { ...sim.b.register, passesYou: 0, seenSigning: 0 };
  sim.enqueue('class');
  sim.begin();
  sim.s.lecture.card = { kind: 'list', friend: 'steve' };
  sim.answerClass(1);
  assert.equal(sim.s.signs.owed.steve, 1);
  assert.equal(sim.s.list.state, 'signed');
});

test('the class head may ask for money, and only then you pay', () => {
  const sim = student();
  sim.b.register = { ...sim.b.register, head: 0, headPerWarm: 0, headPerAsk: 0, headWants: 1 };
  sim.s.t = 10 * 60;
  const { cash } = sim.s;
  sim.payHead(true);
  assert.equal(sim.s.cash, cash);
  sim.askHead();
  assert.ok(sim.s.list.wants && !sim.s.list.state);
  sim.payHead(true);
  assert.equal(sim.s.cash, cash - balance.register.headCost);
  assert.equal(sim.s.list.state, 'asked');
});

/* ---- work ---- */
test('when your shift starts you are asked, and "not today" counts as missed', () => {
  const sim = student();
  sim.s.job = { id: 'waiter', since: 1, missed: 0 };
  sim.s.t = 15 * 60;
  assert.ok(!sim.shiftCalls);
  sim.s.t = 16.5 * 60;
  assert.ok(sim.shiftCalls);
  sim.enqueue('shift', sim.shiftTarget);
  assert.ok(!sim.shiftCalls, 'you are on your way');
  sim.s.queue = [];
  sim.skipShift();
  assert.ok(!sim.shiftCalls);
  sim.step(120);
  assert.equal(sim.s.job.missed, 1);
});
