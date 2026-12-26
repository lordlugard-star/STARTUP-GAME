// Your own programs in Python, see rules/programs.js, and the days when nobody can pay, see rules/pay-button.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { ANSWERS, INBOX, PEOPLE_SAY, PROGRAMS, SAY } from '../public/programs.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
// Always the same numbers, so that a failure comes back.
const random = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function founder(seed = 7, users = 200) {
  const sim = new Sim(structuredClone(balance), null, random(seed)),
    { s } = sim;
  sim.choosePath('builder');
  Object.assign(s, { idea: 'past', level: 1, points: 60, spread: true, feesDue: false, soon: [] });
  sim.join('friends', 10);
  s.users = users;
  s.t = 10 * 60;
  return sim;
}
const day = (sim, n = 1) => {
  for (let i = 0; i < n * 24; i++) {
    Object.assign(sim.s.needs, { energy: 90, food: 90, fun: 90, company: 90 });
    sim.s.cash = Math.max(sim.s.cash, 1e6);
    sim.step(60);
  }
};
const whoIs = (sim, name) => sim.s.python.people.find(m => m.name === name);

test('every choice of every sentence makes a program that runs', () => {
  const sim = founder();
  for (const [id, x] of Object.entries(PROGRAMS)) {
    const options = {
      who: ['all', 'quiet', 'owes'],
      once: [true, false],
      say: [...Object.keys(SAY[id] || {}), 'own'],
      more: [true, false],
      angry: [true, false],
      rest: ['same', 'me', 'none'],
      ...Object.fromEntries(Object.keys(ANSWERS).map(k => [k, ['0', '1', 'me']])),
    };
    for (const key of Object.keys(x.start))
      for (const v of options[key] || []) {
        sim.setProgram(id, key, v);
        if (v === 'own') sim.setProgram(id, 'own', 'Say "hi" \\ to {them}');
        const { lines, error } = sim.readProgram(id);
        assert.ok(!error, `${id} ${key} ${v}: ${error?.help}`);
        assert.ok(lines.every(l => l.says && !/undefined|\[object/.test(l.says)));
        assert.ok(!sim.runProgram(id, { dry: true }).error);
      }
  }
});

test('to look who gets it changes nothing', () => {
  const sim = founder();
  sim.codeInbox();
  const before = JSON.stringify(sim.s);
  for (const id of Object.keys(PROGRAMS)) {
    sim.program(id);
    assert.ok(sim.runProgram(id, { dry: true }).events.length);
  }
  sim.s.python.list = JSON.parse(before).python.list;
  assert.equal(JSON.stringify(sim.s), before);
});

test('with the "if", only quiet people get it, and some of them come back', () => {
  let back = 0;
  for (let seed = 1; seed < 40; seed++) {
    const sim = founder(seed),
      { users } = sim.s;
    sim.setProgram('back', 'n', 3);
    const quiet = sim.codePeople().filter(m => m.quiet > 3),
      r = sim.runProgram('back');
    assert.equal(r.events.length, quiet.length);
    assert.equal(r.sum.angry, 0);
    assert.equal(Math.round(sim.s.users - users), r.sum.back);
    back += r.sum.back;
  }
  assert.ok(back > 100);
});

test('without the "if", people who had no problem are angry, take the free week or go', () => {
  let angry = 0,
    left = 0,
    lost = 0,
    posts = 0;
  for (let seed = 1; seed < 40; seed++) {
    const sim = founder(seed);
    sim.setProgram('back', 'who', 'all');
    const { cash } = sim.s,
      r = sim.runProgram('back');
    angry += r.sum.angry;
    left += r.sum.left;
    lost += cash - sim.s.cash;
    posts += r.post ? 1 : 0;
    assert.ok(r.events.length >= 10);
  }
  assert.ok(angry > 50 && left > 40 && lost > 0 && posts > 5, [angry, left, lost, posts].join());
});

test('people who owe you pay, and their real bill is gone', () => {
  let paid = 0;
  for (let seed = 1; seed < 30; seed++) {
    const sim = founder(seed);
    sim.setProgram('paid', 'who', 'owes');
    sim.setProgram('paid', 'say', 'name');
    sim.codePeople();
    const { cash } = sim.s,
      { owed, dailyIncome } = sim,
      r = sim.runProgram('paid');
    assert.ok(owed > 0);
    assert.equal(sim.s.cash - cash, r.sum.money);
    assert.equal(owed - sim.owed, r.sum.money);
    assert.ok(sim.dailyIncome > dailyIncome, 'more people pay now');
    paid += r.sum.paid;
  }
  assert.ok(paid > 20);
});

test('answers: the right one helps, an angry person wants you, and nobody waits after "call me"', () => {
  const sim = founder(3);
  sim.codeInbox();
  sim.s.python.inbox = INBOX.map((x, n) => ({ k: 100 + n, name: `P${n}`, n, text: x.text }));
  for (const [k, v] of Object.entries({ price: '0', password: '0', network: '0', more: true, angry: true, rest: 'me' }))
    sim.setProgram('help', k, v);
  const r = sim.runProgram('help');
  assert.equal(r.error, null);
  assert.equal(r.sum.angry + r.sum.waits, 0);
  assert.equal(r.sum.helped, INBOX.filter(x => x.about).length);
  assert.equal(r.sum.me, INBOX.filter(x => !x.about).length);
  assert.ok(sim.codeKeeps < 1);
  sim.setProgram('help', 'angry', false);
  sim.s.python.inbox = INBOX.map((x, n) => ({ k: 100 + n, name: `P${n}`, n, text: x.text })).filter(
    x => INBOX[x.n].angry,
  );
  assert.ok(sim.runProgram('help').sum.angry > 2);
});

test('a message counts once, however often the program answers it', () => {
  for (const act of ['call_me(m)', 'reply(m, "It is 500 FCFA. It is saved. Tap Forgot password.")']) {
    const sim = founder(3);
    sim.codeInbox();
    sim.s.python.inbox = INBOX.slice(-6).map((x, i) => ({
      k: 100 + i,
      name: `P${i}`,
      n: INBOX.indexOf(x),
      text: x.text,
    }));
    sim.typeProgram('help', `for m in inbox:${`\n    ${act}`.repeat(11)}`);
    const { sum, error } = sim.runProgram('help');
    assert.equal(error, null);
    assert.ok(sum.me + sum.helped + sum.angry <= 6);
    assert.ok(sim.s.python.helped <= 1 && sim.codeKeeps > 0);
  }
  const sim = founder(3);
  sim.s.python.helped = 11; // from a save where it could still happen
  assert.ok(sim.codeKeeps > 0 && sim.leavingPart > 0);
  sim.typeProgram('help', 'print(None, True, str(None), 3)');
  assert.deepEqual(sim.runProgram('help').log, ['None True None 3']);
});

test('it runs every morning, and the same people get tired of it', () => {
  const sim = founder(5);
  sim.switchProgram('back');
  assert.deepEqual(sim.programsOn, [], 'first you run it yourself');
  sim.setProgram('back', 'n', 2);
  sim.runProgram('back');
  sim.switchProgram('back');
  const { ran } = sim.program('back');
  day(sim, 5);
  assert.equal(sim.program('back').ran, ran + 5);
  assert.ok(Math.max(...sim.s.python.people.map(m => m.got.length)) > 1);
  sim.setProgram('back', 'once', true);
  day(sim, 8);
  assert.ok(sim.s.python.people.every(m => m.got.length <= 1 || m.quiet === 0 || m.left));
});

test('a mistake stops the program at its line, and in the morning you hear about it', () => {
  const sim = founder();
  sim.runProgram('back');
  sim.switchProgram('back');
  sim.typeProgram('back', 'for user in my_users:\n    if user.days_quite > 3:\n        send(user, "Hi")');
  const r = sim.runProgram('back', { auto: true });
  assert.equal(r.error.line, 2);
  assert.match(r.error.help, /days_quiet/);
  assert.ok(sim.openAlerts.some(a => a.title === 'come_back.py stopped' && a.go === 'laptop:python'));
  for (const code of [
    'send("Ada", "Hi")',
    'for u in my_users:\n    send(u)',
    'for u in my_users:\n    reply(u, "x")',
    'print(len(3))',
  ])
    assert.equal((sim.typeProgram('back', code), sim.runProgram('back').error.type), 'TypeError', code);
  sim.typeProgram('back', 'for a in my_users:\n    for b in my_users:\n        send(b, "Hi")');
  const many = sim.runProgram('back');
  assert.equal(many.error.type, 'RuntimeError');
  assert.ok(many.events.length <= balance.programs.most);
});

test('two products have their own programs', () => {
  const sim = founder();
  Object.assign(sim.s, { cash: 1e6, ideas: ['past', 'chat'] });
  sim.s.level = 3;
  sim.runProgram('back');
  sim.switchProgram('back');
  const first = sim.s.sid;
  sim.s.parked.push({ ...sim.blankProduct(), idea: 'chat', name: 'Two' });
  sim.workOn(sim.productIds[1]);
  assert.deepEqual(sim.programsOn, []);
  assert.equal(
    sim.inside(first, () => sim.programsOn.length),
    1,
  );
});

test('an old save keeps its Pay button and what it earns, also when it was broken', () => {
  const sim = founder(4, 500),
    { s } = sim;
  s.payButton = {
    ...{ stage: 'hunt', x: 50, y: 80, color: 'blue', label: 'Pay {price}', order: ['take', 'open', 'thank'] },
    ...{ bug: 'net', flaw: '', checks: [], since: 300, taken: 9000, off: 0, calm: 0, told: true },
    down: { by: 'Ada', t: 400, lost: 50, post: 1, skipped: true },
  };
  s.feed.push({ id: 99999, who: 'Ada', text: 'x', shot: 'net', likes: 1, t: 1, comments: [] });
  s.progress.wait.push('paybutton');
  const old = JSON.parse(JSON.stringify(s)),
    { users, cash } = s;
  delete old.python;
  const again = new Sim(structuredClone(balance), old);
  assert.equal(again.easyPayShare, 0.08);
  assert.equal(again.s.payButton.down, null);
  assert.equal(again.s.users, users);
  assert.equal(again.s.cash, cash);
  assert.ok(again.runProgram('back').events.length);
  // One that was not finished.
  const half = JSON.parse(JSON.stringify(old));
  Object.assign(half.payButton, { stage: 'steps', since: 0, down: null });
  assert.equal(new Sim(structuredClone(balance), half).easyPayShare, 0);
});

test('many bugs stop the payments, fixing some of them or a tester repairs it', () => {
  const sim = founder(9, 300),
    { s } = sim,
    w = s.payButton;
  w.since = 1;
  s.bugs = balance.payButton.safeBugs;
  for (let i = 0; i < 50; i++) sim.payMorning();
  assert.equal(s.soon.length, 0, 'few bugs are safe');
  s.bugs = 40;
  for (let i = 0; i < 50 && !s.soon.length; i++) sim.payMorning();
  assert.equal(s.soon.length, 1);
  sim.payBites();
  assert.ok(w.down && sim.openAlerts.some(a => a.go === 'laptop:bugs'));
  sim.step(60);
  assert.ok(w.down.lost > 0 && sim.payPart < 1);
  s.bugs = w.down.bugs - balance.payButton.repairBugs;
  sim.payTick(1);
  assert.equal(w.down, null);
  s.bugs = 40;
  sim.payBites();
  s.staff.push({ role: 'tester', name: 'Nadia', id: 'x' });
  s.t += balance.payButton.testerHours * 60 + 1;
  sim.payTick(1);
  assert.equal(w.down, null);
});

test('good programs help, and do not make you rich by themselves', () => {
  const play = (seed, good) => {
    const sim = founder(seed, 300);
    sim.s.bugs = 5;
    if (good) {
      for (const [id, set] of Object.entries({
        back: { n: 2, once: true, say: 'name' },
        paid: { who: 'owes', once: true, say: 'name' },
        help: { price: '0', password: '0', network: '0', more: true, angry: true, rest: 'me' },
      })) {
        for (const [k, v] of Object.entries(set)) sim.setProgram(id, k, v);
        sim.runProgram(id);
        sim.switchProgram(id);
      }
    }
    let money = 0;
    for (let i = 0; i < 20; i++) {
      day(sim);
      money += sim.dailyIncome;
    }
    return [sim.s.users, money];
  };
  const sums = good => {
      const all = Array.from({ length: 12 }, (_, i) => play(i + 1, good));
      return [0, 1].map(k => all.reduce((a, x) => a + x[k], 0));
    },
    [users, money] = sums(false),
    [more, richer] = sums(true);
  console.log(`# users x${(more / users).toFixed(2)}, money x${(richer / money).toFixed(2)}`);
  assert.ok(more / users > 1.03 && more / users < 1.6, `users x${more / users}`);
  assert.ok(richer / money > 1.08 && richer / money < 1.9, `money x${richer / money}`);
});

test('people have enough to say', () => {
  for (const [k, list] of Object.entries(PEOPLE_SAY)) {
    assert.ok(list.length >= 4, k);
    assert.equal(new Set(list).size, list.length, k);
  }
  const sim = founder(2);
  for (const [k, list] of Object.entries(PEOPLE_SAY))
    for (const _ of list) assert.ok(!/undefined/.test(sim.vary(`t.${k}`, list, { n: 3, fee: '1', times: 3 })), _);
  assert.ok(whoIs(sim, sim.codePeople()[0].name));
});
