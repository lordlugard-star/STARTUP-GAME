// The list of your money: everything that comes in or goes out has a line, and the sum is always right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { BOOK } from '../public/money-book.js';

const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8'),
  balance = JSON.parse(read('../public/balance.json')),
  dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fresh = (seed = 3) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  return sim;
};
const RULES = [
  '../public/sim.js',
  ...fs.readdirSync(new URL('../public/rules/', import.meta.url)).map(f => `../public/rules/${f}`),
];

test('money only moves through book, and every line has words', () => {
  for (const file of RULES) {
    if (file.endsWith('/book.js')) continue;
    const code = read(file);
    // The savings you start with are not a line, because the list begins after them.
    assert.equal((code.match(/\.cash [-+]= /g) || []).length, file.endsWith('surprises.js') ? 1 : 0, file);
    for (const [, id] of code.matchAll(/this\.book\([^;]*?, '(\w+)'/g)) assert.ok(BOOK[id], `${file}: ${id}`);
  }
});
test('a bad night: the list says what you bought, the light, and that you collapsed', () => {
  const sim = fresh(),
    { s } = sim;
  Object.assign(s, { cash: 900000, book: { from: 900000, lines: [] }, soon: [] });
  sim.buy('gamingPc');
  sim.buyMachine('halo');
  sim.buyMachine('ember');
  sim.collapse();
  s.lab.mods = {};
  sim.midnight();
  sim.morning();
  const { from, to, lines } = s.report.book,
    of = id => lines.find(l => l.id === id && l.n < 0);
  assert.equal(from, 900000);
  assert.equal(to, s.cash);
  assert.equal(of('bought').names[0], balance.shop.gamingPc.name);
  assert.equal(of('collapse').n, -balance.needs.collapse.cost);
  assert.ok(of('light') || of('repair'));
  assert.ok(!lines.some(l => l.id === 'other'));
  assert.ok(Math.abs(from + lines.reduce((a, l) => a + l.n, 0) - to) < 1);
  assert.deepEqual(s.book, { from: s.cash, lines: [] });
});
test('weeks of play never leave money without a reason', () => {
  for (const seed of [2, 5, 11]) {
    const sim = fresh(seed),
      { s } = sim;
    sim.chooseIdea('chat');
    sim.on = k => {
      if (k === 'morning') assert.ok(!s.report.book.lines.some(l => l.id === 'other'), `day ${sim.day}`);
    };
    while (sim.day < 25 && !s.bust) {
      if (s.moment) {
        sim.chooseMoment(sim.moment.choices.findIndex((c, i) => !sim.whyMoment(i)));
        sim.endMoment();
      }
      if (s.pendingEvent) sim.choose(0);
      if (s.lecture) s.lecture.card = null;
      if (!s.queue.length)
        sim.enqueue(
          ['meal', 'freelance', 'sleep', 'site', 'build', 'lunch', 'coffee'].filter(a => !sim.why(a))[
            sim.minuteOfDay % 3
          ],
        );
      if (s.queue[0] && !s.queue[0].on) sim.begin();
      sim.step(20);
    }
  }
});
test('an older save gets a list from now on', () => {
  const old = JSON.parse(JSON.stringify(fresh().s));
  old.cash = 77000;
  delete old.book;
  assert.deepEqual(new Sim(structuredClone(balance), old).s.book, { from: 77000, lines: [] });
});
