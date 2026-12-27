// Companies that raise money for you: who takes you, the search, the visits, the offers and the money.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { RAISERS, FUNDS, NO, WEAK, VC_QUESTIONS } from '../public/raising.js';
import { STARTS } from '../public/pitch.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const B = balance.raising;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ready = (users = 700, seed = 9) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.s.ideas = ['past'];
  sim.chooseIdea('past');
  sim.addPoints(60);
  Object.assign(sim.s, { users, sales: 5, bugs: 0, spread: true, cash: 1e6, feesDue: false, t: 1440 + 10 * 60 });
  return sim;
};
// Only the clock of the things that come later, so that nothing else changes the numbers.
const pass = (sim, minutes) => {
  for (let m = 0; m < minutes; m += 10) {
    sim.s.t += 10;
    sim.runSoon();
  }
};
const visit = (sim, id, how = Math.max) => {
  while (sim.whyMeet()) pass(sim, 60);
  assert.ok(sim.startMeet(id));
  const m = sim.s.raise.meet;
  while (!m.bye) {
    const list = m.questions[m.at].answers.map(a => a.worth);
    sim.answerMeet(list.indexOf(how(...list)));
    sim.nextMeet();
  }
  sim.s.raise.meet = null;
};
// Goes on until there is an offer, or the search is over.
const search = (sim, how) => {
  for (let i = 0; i < 400 && sim.s.raise && !sim.s.raise.leads.some(l => l.state === 'offer'); i++) {
    const l = sim.s.raise.leads.find(l => l.state === 'meet');
    if (l) visit(sim, l.id, how);
    pass(sim, 60);
  }
  return sim.s.raise?.leads.find(l => l.state === 'offer');
};
const withOffer = (users, firm = 'baobab') => {
  for (let seed = 1; seed < 40; seed++) {
    const sim = ready(users, seed);
    sim.signRaise(firm, 'story');
    const l = search(sim);
    if (l) return [sim, l];
  }
  assert.fail('no offer in 40 games');
};

test('the words fit together', () => {
  assert.deepEqual(Object.keys(RAISERS).sort(), Object.keys(B.firms).sort());
  for (const F of Object.values(B.firms)) assert.ok(F.funds <= Object.keys(FUNDS).length);
  for (const [id, f] of Object.entries(FUNDS)) assert.ok(STARTS.some(x => x.id === f.likes) && f.look.skin, id);
  for (const k of Object.keys(WEAK)) assert.ok(NO[k].length, k);
  for (const q of VC_QUESTIONS) assert.equal(q.answers.filter(a => a[1] === 2).length, 1, q.id);
  const longest = VC_QUESTIONS.filter(q => [...q.answers].sort((a, b) => b[0].length - a[0].length)[0][1] === 2);
  assert.ok(longest.length < VC_QUESTIONS.length * 0.6, 'the best answer is too often the longest');
});
test('who takes you depends on your users, your money and your part', () => {
  assert.match(ready(50).whyRaise('baobab'), /From 200 users/);
  assert.match(ready(700).whyRaise('crest'), /From 1,000 users/);
  assert.equal(ready(700).whyRaise('baobab'), '');
  assert.equal(ready(3).whyRaise('rocket'), '');
  const sim = ready();
  sim.s.cash = 10;
  assert.match(sim.whyRaise('baobab'), /You need/);
  Object.assign(sim.s, { cash: 1e6, own: 20 });
  assert.match(sim.whyRaise('baobab'), /too little/);
  assert.match(new Sim(structuredClone(balance)).whyRaise('rocket'), /Build something/);
});
test('signing costs the start fee, and only one company works for you', () => {
  const sim = ready();
  assert.ok(!sim.signRaise('baobab', 'nothing'));
  assert.ok(sim.signRaise('baobab', 'story'));
  assert.equal(sim.s.cash, 1e6 - B.firms.baobab.fee);
  assert.equal(sim.s.raise.leads.length, B.firms.baobab.funds);
  assert.match(sim.whyRaise('rocket'), /already work/);
});
test('from the letters to the money', () => {
  const [sim, l] = withOffer(700),
    { cash, own } = sim.s,
    firm = B.firms.baobab;
  assert.ok(l.offer.cash >= B.rounds[0].cash * 0.7 && l.offer.cash <= B.rounds[0].cash * 1.3);
  l.offer.half = true;
  sim.acceptRaise(l.id);
  assert.equal(sim.s.cash, cash, 'they check first');
  assert.ok(sim.s.raise.leads.every(x => x === l || ['no', 'out'].includes(x.state)));
  pass(sim, 3 * 1440);
  const now = l.offer.cash / 2;
  assert.equal(sim.s.raise, null);
  assert.equal(sim.s.own, own - l.offer.own);
  assert.equal(sim.s.cash, cash + now - (now * firm.cut) / 100);
  assert.equal(sim.founderLevel >= 1, true);
  assert.ok(sim.s.feed.some(p => p.raised?.cash === l.offer.cash));
  // The second half waits for the users.
  const before = sim.s.cash;
  sim.raisingMorning();
  assert.equal(sim.s.cash, before);
  assert.equal(sim.s.rounds[0].later.users, 1000);
  sim.s.users = 1000;
  sim.raisingMorning();
  assert.equal(sim.s.rounds[0].later, null);
  assert.equal(sim.s.cash, before + now - (now * firm.cut) / 100);
  sim.raisingMorning();
  assert.equal(sim.s.cash, before + now - (now * firm.cut) / 100, 'it comes only once');
  // The next round is bigger, and needs another company.
  assert.deepEqual(sim.nextRound, B.rounds[1]);
  assert.match(sim.whyRaise('baobab'), /Keep one promise/);
  sim.s.keptNow = true;
  assert.match(sim.whyRaise('baobab'), /first rounds/);
});
test('a number that you made bigger comes out in the checks, and you can still say no', () => {
  const [sim, l] = withOffer(700),
    { cash } = l.offer;
  l.big = true;
  sim.acceptRaise(l.id);
  pass(sim, 2 * 1440);
  assert.equal(l.state, 'offer');
  assert.ok(l.offer.cash < cash);
  assert.equal(sim.s.rounds.length, 0);
  sim.sayNoTo(l.id);
  assert.equal(sim.s.raise, null);
  assert.equal(sim.s.raiser.last.how, 'none');
});
test('an offer, a visit and a search do not wait for ever', () => {
  const [sim, l] = withOffer(700);
  pass(sim, 4 * 1440);
  assert.ok(l.state === 'no' && l.why === 'slow');
  pass(sim, 10 * 1440);
  assert.equal(sim.s.raise, null);
});
test('the company that shouts takes the money and is gone', () => {
  const sim = ready(30);
  assert.ok(sim.signRaise('rocket', 'demo'));
  pass(sim, 5 * 1440);
  assert.equal(sim.s.raise, null);
  assert.deepEqual([sim.s.raiser.last.how, sim.s.raiser.burnt, sim.s.rounds.length], ['gone', true, 0]);
  assert.equal(sim.s.cash, 1e6 - B.firms.rocket.fee);
});
test('a good startup with good answers gets an offer more often than a weak one', () => {
  const share = (users, bugs, how) => {
    let n = 0;
    for (let seed = 1; seed <= 150; seed++) {
      const sim = ready(users, seed * 77);
      sim.s.bugs = bugs;
      sim.signRaise('baobab', 'story');
      if (search(sim, how)) n++;
    }
    return n / 150;
  };
  const good = share(800, 0, Math.max),
    weak = share(210, 20, Math.min);
  assert.ok(good > 0.75, `good: ${good}`);
  assert.ok(weak > 0.02 && weak < 0.6, `weak: ${weak}`);
});
test('it goes on after a reload and with two products, and old saves load', () => {
  const sim = ready();
  sim.signRaise('baobab', 'story');
  sim.s.ideas.push('shop');
  sim.openProduct('shop', 'Other');
  const again = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s)), dice(4));
  search(again);
  assert.ok(again.s.raise === null || again.s.raise.leads.some(l => l.state === 'offer'));
  const old = JSON.parse(fs.readFileSync(new URL('old-save.json', import.meta.url)));
  assert.deepEqual(new Sim(structuredClone(balance), old).s.rounds, []);
  // A fund that is not in the game any more.
  sim.s.raise.leads[0].id = 'gone';
  assert.equal(new Sim(structuredClone(balance), JSON.parse(JSON.stringify(sim.s))).s.raise, null);
});
