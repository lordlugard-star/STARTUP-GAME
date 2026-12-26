// Revenue by month, quarter and year: the sums are right, older saves work, and investors read it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { REVENUE, SPENT, CHECKS } from '../public/reports.js';
import { BEGIN, NUMBERS, THINK, DID, END } from '../public/letters.js';
import { BOOK } from '../public/money-book.js';

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8')),
  balance = read('../public/balance.json'),
  B = balance.reports,
  dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ready = (seed = 9) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.ideas = ['past', 'shop'];
  sim.chooseIdea('past');
  sim.addPoints(60);
  Object.assign(sim.s, { users: 400, sales: 5, bugs: 0, spread: true, cash: 1e6, book: { from: 1e6, lines: [] } });
  return sim;
};
// One day of money and nothing else.
const day = (sim, lines) => {
  for (const [id, n] of Object.entries(lines)) sim.book(n, id);
  sim.s.t += 1440;
  sim.reportsMorning();
  sim.bookMorning();
};
const days = (sim, n, lines) => {
  for (let i = 0; i < n; i++) day(sim, lines);
};
const last = (sim, kind) => sim.periods(kind).findLast(p => !p.now);

test('every line of the money book has one place in the report', () => {
  const all = [...REVENUE, ...Object.values(SPENT).flatMap(x => x[2])];
  assert.equal(new Set(all).size, all.length);
  for (const id of all) assert.ok(BOOK[id], id);
  for (const id of Object.keys(CHECKS)) assert.ok(THINK[id].length, id);
});
test('months, quarters and years are the sum of their days', () => {
  const sim = ready();
  days(sim, 360, { users: 1000, investor: 50, team: -300, rent: -200 });
  assert.equal(sim.s.reports.months.length, 12);
  for (const [kind, size] of [
    ['month', 30],
    ['quarter', 90],
    ['year', 360],
  ]) {
    const p = last(sim, kind);
    assert.deepEqual([p.days, p.revenue, p.costs, p.left], [size, 1000 * size, 300 * size, 700 * size], kind);
    assert.deepEqual(p.spent, { team: 300 * size, you: 200 * size });
    assert.equal(p.others, 50 * size, 'money from investors is not revenue');
    assert.equal(p.last, 360);
  }
  // Today is in the new ones already.
  sim.book(70, 'sale');
  assert.deepEqual(
    ['month', 'quarter', 'year'].map(k => [sim.periods(k).at(-1).name, sim.periods(k).at(-1).revenue]),
    [
      ['Month 13', 70],
      ['Quarter 5', 70],
      ['Year 2', 70],
    ],
  );
});
test('one message at the end of a month, about the longest time that ended', () => {
  const sim = ready(),
    titles = [];
  sim.alert = a => titles.push([Math.round(sim.bookDay - 1), a.go]);
  days(sim, 360, { users: 1000 });
  assert.equal(titles.length, 12);
  assert.deepEqual(titles[0], [30, 'reports:month,0']);
  assert.deepEqual(titles[2], [90, 'reports:quarter,0']);
  assert.deepEqual(titles[11], [360, 'reports:year,0']);
});
test('a real game: the report has all the money, and each product its part', () => {
  const sim = ready(4),
    { s } = sim,
    { cash } = s;
  s.feesDue = false;
  assert.ok(sim.openProduct('shop', 'BoutikBook'));
  Object.assign(s, { level: 1, users: 100, spread: true, sales: 2 });
  while (sim.day < 40) {
    s.moment = s.call = s.ringing = null;
    Object.assign(s.needs, { energy: 90, food: 90, fun: 90, company: 90 });
    sim.step(60);
  }
  const all = sim.periods('year')[0],
    sum = o => Object.values(o).reduce((a, n) => a + n, 0);
  assert.ok(Math.abs(cash + sum(all.in) - sum(all.out) - s.cash) < 2);
  assert.ok(Math.abs(sum(all.sold) - all.revenue) < 1);
  assert.equal(Object.keys(all.sold).length, 2);
  assert.equal(sim.periods('month').length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(s.reports)), s.reports, 'can be saved');
});
test('investors like growth, money that lasts, and money that stays in the company', () => {
  const good = ready(),
    bad = ready();
  days(good, 30, { users: 1000, rent: -100, team: -500 });
  assert.equal(good.checksOf(last(good, 'month')).grows, null, 'nothing to compare yet');
  days(good, 30, { users: 2000, rent: -100, team: -500 });
  assert.deepEqual(good.checksOf(last(good, 'month')), { grows: 2, own: 2, lasts: 2 });
  days(bad, 30, { users: 2000 });
  bad.s.cash = bad.s.book.from = 400000;
  days(bad, 30, { users: 1000, home: -8000, ads: -3000 });
  assert.deepEqual(bad.checksOf(last(bad, 'month')), { grows: 0, own: 0, lasts: 0 });
  assert.ok(good.raiseStrength(0, 'demo').all > bad.raiseStrength(0, 'demo').all);
  assert.equal(good.booksCheck().mood, 1);
  assert.equal(bad.booksCheck().mood, -1);
  assert.equal(bad.pitchFacts().month, 30000);
  assert.ok(bad.pitchFacts().yours > 70);
});
test('who owns a part of your company writes to you, and nobody else does', () => {
  const alone = ready();
  days(alone, 30, { users: 1000 });
  assert.equal(last(alone, 'month').said, null);
  const sim = ready();
  sim.s.own = 90;
  sim.book(500, 'investor', 'Aline Kamga');
  days(sim, 30, { users: 1000 });
  const { said } = last(sim, 'month');
  assert.equal(said.who, 'Aline Kamga');
  assert.equal(said.mood, 1);
  assert.ok(sim.s.alerts.some(a => a.text.includes('Aline Kamga')));
});
test('older saves begin to count today, and a month of few days is not judged', () => {
  const old = ready();
  old.s.t += 27 * 1440;
  old.s.deals = ['Early backer'];
  const save = JSON.parse(JSON.stringify(old.s));
  delete save.reports;
  delete save.book.sold;
  const sim = new Sim(structuredClone(balance), save, dice(3));
  assert.equal(sim.s.reports.from, 28);
  assert.equal(sim.s.reports.who.length, 1);
  assert.equal(sim.periods('year').length, 1);
  sim.s.alerts = [];
  days(sim, 3, { users: 1000 });
  assert.equal(sim.s.alerts.length, 0);
  assert.equal(sim.booksCheck().mood, 0);
  days(sim, 30, { users: 1000 });
  assert.equal(sim.growthOf(last(sim, 'month')), null);
  assert.equal(sim.s.alerts.length, 1);
  // The oldest one that we have, from before the school story.
  const first = new Sim(structuredClone(balance), read('old-save.json'), dice(3));
  first.step(3 * 1440);
  assert.ok(first.periods('month').length);
});
test('only the last three years are kept', () => {
  const sim = ready();
  days(sim, B.monthDays * (B.keep + 3), { users: 10 });
  assert.equal(sim.s.reports.months.length, B.keep);
});

// Months as different as in real games, for the letters.
const letters = (seed, n) => {
  const sim = ready(seed),
    out = [];
  sim.s.own = 80;
  sim.s.reports.who = ['Aline Kamga'];
  for (let i = 0; i < n; i++) {
    const big = 200 + sim.rnd() * 4000;
    days(sim, 30, {
      users: big,
      team: -big * sim.rnd() - 1,
      rent: -big * sim.rnd() * 0.8 - 1,
      ...(sim.rnd() < 0.5 && { ads: -300, sale: 200 }),
      ...(sim.rnd() < 0.2 && { home: -900, games: -50 }),
    });
    out.push(last(sim, 'month').said);
  }
  return out;
};
test('two thousand letters: hardly one is the same, and every word is filled in', () => {
  const all = [];
  for (let seed = 1; seed <= 100; seed++) all.push(...letters(seed, 20));
  for (const { text, fx } of all) {
    assert.doesNotMatch(text, /undefined|NaN|null|Infinity|false|[{}]/);
    assert.ok(!('cash' in fx));
  }
  const same = all.length - new Set(all.map(x => x.text)).size;
  assert.ok(same < all.length * 0.01, `${same} of ${all.length} are the same`);
  for (const mood of [-1, 0, 1]) assert.ok(all.some(x => x.mood === mood));
});
test('in one game no thought comes back before all of them were used', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const all = letters(seed, 12).map(x => x.text);
    for (const list of Object.values(THINK))
      for (const x of list) assert.ok(all.filter(t => t.includes(x)).length <= Math.ceil(12 / list.length), x);
  }
});
test('the lines of the letters are all different', () => {
  const all = [BEGIN, THINK, END].flatMap(x => Object.values(x).flat());
  for (const [text] of Object.values(DID).flat()) all.push(text);
  for (const [, text] of Object.values(NUMBERS).flat()) all.push(text);
  assert.equal(new Set(all).size, all.length);
});
