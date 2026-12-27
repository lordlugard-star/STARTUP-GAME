// Orders for Naya, the social media manager: what she understands, that she does it, and that money and signing stay yours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { JOBS, NAYA_QUICK, NAYA_SAYS } from '../public/orders.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A startup on a Tuesday at half past nine with Naya, and everything that comes by itself switched off.
const founder = ({ seed = 5, users = 120, launched = true } = {}) => {
  const sim = new Sim(structuredClone(balance), null, dice(seed));
  sim.choosePath('builder');
  sim.chooseSchool('poly');
  sim.chooseCourse('finance', ['management', 'data']);
  sim.chooseIdea('chat');
  if (launched) sim.addPoints(80);
  Object.assign(sim.s, { cash: 200000, feesDue: false, sales: 5, soon: [], users, t: 1440 + 9.5 * 60 });
  assert.ok(sim.hireManager('month'));
  sim.step(1);
  sim.s.manager.next = 1e9; // only what you tell her
  return sim;
};
const live = (sim, minutes) => {
  for (let i = 0; i < minutes / 5; i++) {
    Object.assign(sim.s.needs, { energy: 80, food: 80, fun: 80, company: 80 });
    sim.step(5);
  }
};
const last = sim => sim.s.orders.chat.at(-1).text;
const all = sim => sim.s.orders.chat.map(m => m.text).join('\n');
const jobs = sim => sim.s.orders.jobs.map(j => j.kind);

test('she understands how people really write', () => {
  const says = {
    'hey, go and look for founders and message them, investors and message them, pitch in the to pitch them': [
      'investors',
      'founders',
    ],
    'Find investors and pitch them': ['investors'],
    'go to the builders page, investors page in their comment section': ['others'],
    'reply to all my comments': ['comments'],
    'answer my messages': ['messages'],
    'Answer everything': Object.keys(JOBS),
    'send my link to new people': ['users'],
    'get me more users': ['users'],
    'make us famous': ['users', 'others', 'post'],
    'post a joke': ['post'],
    'She should run my social media': Object.keys(JOBS),
    'message other founders': ['founders'],
    'comment under other posts': ['others'],
  };
  for (const [text, kinds] of Object.entries(says)) {
    const sim = founder();
    sim.nayaOrder(text);
    assert.deepEqual(jobs(sim).sort(), [...kinds].sort(), text);
  }
});

test('every line that you can tap is understood', () => {
  for (const text of NAYA_QUICK) {
    const sim = founder();
    sim.nayaOrder(text);
    assert.ok(!NAYA_SAYS.lost.includes(last(sim)), text);
  }
});

test('she writes to investors, tells you who said yes, and you sign with one tap', () => {
  let offers = 0;
  for (let seed = 1; seed < 40 && !offers; seed++) {
    const sim = founder({ seed });
    sim.nayaOrder('find investors and pitch them');
    live(sim, 60);
    assert.ok(sim.s.net.letters.amina && sim.s.net.letters.serge, 'the ones that you know');
    assert.ok(!sim.s.today.letter, 'your own message of today is still yours');
    live(sim, 300);
    if (!sim.s.orders.offers.length) continue;
    offers++;
    const [o] = sim.s.orders.offers,
      { cash, own } = sim.s;
    assert.ok(sim.leftForYou.some(([, go]) => go === 'nayachat'));
    live(sim, 60);
    assert.equal(sim.s.own, own, 'she never signs');
    const now = sim.s.cash;
    sim.nayaAnswer(0);
    assert.equal(sim.s.cash, now + o.cash);
    assert.equal(sim.s.own, own - 2);
    assert.ok(cash);
    assert.match(sim.whyAngel(), /Keep one promise/, 'nobody gives you more before you kept a promise');
    sim.s.keptNow = true;
    assert.match(sim.whyAngel(), /want to see/, 'the next one wants to see that you grew');
    assert.equal(sim.nayaChoices.length, 0);
  }
  assert.ok(offers);
});

test('"yes" takes the one offer, "no" leaves all of them, and an old offer goes away', () => {
  const offer = sim => sim.angelOffers('Aline Kamga'),
    yes = founder(),
    no = founder(),
    old = founder();
  for (const sim of [yes, no, old]) offer(sim);
  yes.nayaOrder('Yes');
  assert.equal(yes.s.own, 98);
  no.nayaOrder('no thanks');
  assert.equal(no.s.own, 100);
  assert.equal(no.s.orders.offers.length, 0);
  live(old, 4 * 1440);
  assert.equal(old.s.orders.offers.length, 0);
  assert.equal(old.s.own, 100);
});

test('founders answer, and some of them bring people', () => {
  const sim = founder();
  sim.s.bugs = 0;
  let users = 0;
  for (let day = 0; day < 4; day++) {
    sim.nayaOrder('message other founders');
    live(sim, 420);
    users += sim.s.manager.log.filter(x => /wrote about you/.test(x.text)).reduce((a, x) => a + x.n, 0);
    live(sim, 1020);
  }
  assert.ok(users > 0);
  assert.ok(sim.s.feed.some(p => /^Building/.test(p.job) && p.text.includes(sim.s.name)));
  assert.match(all(sim), /said yes/);
});

test('she writes to people, but not to endless ones a day', () => {
  const sim = founder();
  for (let i = 0; i < 4; i++) {
    sim.nayaOrder('send my link to new people');
    live(sim, 90);
  }
  assert.equal(sim.s.orders.day.users, balance.orders.perDay.users);
  assert.match(all(sim), /of 6 said yes/);
  assert.match(last(sim), /enough people today/);
});

test('she posts your own words, and tomorrow when you posted today', () => {
  const sim = founder();
  sim.nayaOrder('Post: we are LIVE, my people!');
  live(sim, 20);
  assert.equal(sim.s.feed.findLast(p => p.who === 'me').text, 'we are LIVE, my people!');
  sim.nayaOrder('Tell people that we launch on Friday');
  assert.match(last(sim), /tomorrow/);
  live(sim, 60);
  assert.equal(sim.s.feed.filter(p => p.who === 'me').length, 1);
  live(sim, 1440);
  assert.ok(sim.s.feed.some(p => p.text === 'we launch on Friday'));
});

test('she writes to the person that you name', () => {
  const sim = founder();
  sim.nayaOrder('write to Amina please');
  live(sim, 15);
  assert.equal(sim.s.net.letters.amina.state, 'wait');
  assert.equal(sim.s.net.letters.serge, undefined);
  sim.nayaOrder('show it to Helena');
  live(sim, 15);
  assert.match(last(sim), /from 400 users/);
});

test('every day until you say stop', () => {
  const sim = founder();
  sim.nayaOrder('find new users every day');
  live(sim, 1440 * 2);
  assert.ok(sim.s.manager.log.filter(x => x.skill === 'links').length > 8);
  sim.nayaOrder('stop');
  assert.equal(sim.s.orders.daily.length, 0);
  sim.nayaOrder('stop posting');
  assert.equal(sim.managerDoes('posts'), false);
  assert.equal(sim.managerDoes('network'), true);
  sim.nayaOrder("don't write to investors any more");
  assert.equal(sim.managerDoes('network'), false);
  sim.nayaOrder('start again with investors');
  assert.equal(sim.managerDoes('network'), true);
});

test('at night she says when she starts, and starts then', () => {
  const sim = founder();
  sim.s.t = 1440 + 21 * 60;
  sim.nayaOrder('find investors');
  assert.match(last(sim), /tomorrow at 9:00/);
  live(sim, 60);
  assert.equal(sim.s.net.letters.amina, undefined);
  live(sim, 14 * 60);
  assert.ok(sim.s.net.letters.amina);
});

test('without a product she says so, and she never spends your money', () => {
  const sim = founder({ launched: false });
  sim.nayaOrder('find investors');
  assert.ok(NAYA_SAYS.notOut.includes(last(sim)));
  assert.equal(jobs(sim).length, 0);
  const rich = founder({ seed: 9 }),
    spent = [],
    { book } = rich;
  rich.book = (n, ...x) => (
    n < 0 && !['pay', 'home', 'servers', 'day'].includes(x[0]) && spent.push(x),
    book.call(rich, n, ...x)
  );
  rich.nayaOrder('do everything');
  live(rich, 420);
  assert.deepEqual(spent, []);
  assert.ok(
    rich.s.orders.jobs.every(j => j.done),
    'and all of it ends',
  );
  rich.nayaOrder('run an ad for us');
  assert.equal(rich.s.orders.chat.at(-1).go, 'app:ads');
});

test('Colette passes an order on, and orders stay with their product', () => {
  const sim = founder();
  sim.hireSecretary('week');
  sim.secOrder('Tell Naya to find investors');
  assert.deepEqual(jobs(sim), ['investors']);
  assert.ok(sim.s.orders.jobs.every(j => j.in === sim.s.sid));
});

test('a save from before the orders gets them, with Naya still at work', () => {
  const s = founder().s;
  delete s.orders;
  s.manager.next = 0;
  const sim = new Sim(structuredClone(balance), JSON.parse(JSON.stringify(s)), dice(3));
  live(sim, 5);
  assert.ok(sim.s.orders.chat[0].loud, 'she tells you once that you can give her orders');
  sim.nayaOrder('find investors');
  live(sim, 60);
  assert.ok(sim.s.net.letters.amina);
});

test('letting her go in the middle of it breaks nothing', () => {
  const sim = founder();
  sim.nayaOrder('do everything every day');
  live(sim, 90);
  sim.fire(sim.manager.id);
  live(sim, 2 * 1440);
  assert.deepEqual(sim.nayaChoices, []);
  assert.ok(sim.hireManager('week'));
  assert.equal(sim.s.orders.daily.length, 0);
});
