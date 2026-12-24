// You show your AI to the world, the labs write, and every road has an end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Sim, ACTIONS } from '../public/sim.js';
import { CLAUSES, ON_PAPER, PAPERS, COPY, KID, POACH } from '../public/offers.js';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url))),
  balance = read('../public/balance.json'),
  dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  make = (seed, saved = null) => new Sim(structuredClone(balance), saved, dice(seed)),
  BEAT = [0, 0.4, 0.8, 1.4];

// The AI works, and nobody knows yet.
function ready(seed = 5, saved) {
  const sim = make(seed, saved);
  if (!saved) {
    sim.choosePath('builder');
    sim.chooseIdea('chat');
  }
  sim.s.lab.open = ['rhythm'];
  Object.assign(sim.s.study, { on: 'rhythm', mine: 70, today: 52 });
  return sim;
}
const until = (sim, done, days = 20, each = () => {}) => {
  for (let i = 0; i < days * 288 && !done(); i++) {
    for (const k in sim.s.needs) sim.s.needs[k] = 80;
    sim.s.moment = null;
    sim.step(5);
    each();
  }
  assert.ok(done(), 'it happened');
};
// No strange words, whatever you did.
const clean = E => {
  const text = JSON.stringify([E.title, E.lines, E.last, E.feed, E.turn]);
  assert.doesNotMatch(text, /undefined|null|NaN|\{\w+\}/);
  assert.ok(E.lines.length > 0);
};

test('you show it once, the video travels, and a lab writes', () => {
  const sim = ready();
  assert.equal(make(1).showWorld(BEAT, ''), undefined, 'not before it works');
  const p = sim.showWorld(BEAT, 'My words');
  assert.equal(p.text, 'My words');
  assert.equal(sim.showWorld(BEAT, ''), undefined);
  until(sim, () => sim.openLetters.length, 3);
  assert.ok(p.likes > 100000);
  assert.ok(sim.s.fans > 1000);
  assert.ok(sim.s.alerts.some(a => a.go === `offers:${sim.openLetters[0].id}` && a.need));
});

test('the small print costs you, and you can ask them to take it out', () => {
  const sim = ready();
  sim.s.campus.mates = ['eric'];
  sim.showWorld(BEAT, '');
  until(sim, () => sim.openLetters.length, 3);
  const [l] = sim.openLetters;
  l.red = 'all';
  const before = sim.moneyOf(l, 'sell');
  assert.ok(before.now < before.price / 2);
  assert.equal(sim.askOut(l.id, 'vest'), true);
  assert.equal(sim.moneyOf(l, 'sell').now, before.price);
  assert.equal(sim.askOut(l.id, 'all'), false, 'the line they never take out');
  sim.askOut(l.id, 'all');
  assert.equal(sim.askOut(l.id, 'name'), undefined);
  assert.equal(l.state, 'off', 'you asked too much');
  // The line that Dad found costs nothing, even when it is the one they never take out.
  const other = { ...l, id: 1, state: 'open', out: [], nerve: 0, red: 'name' };
  sim.s.offers.letters.push(other);
  sim.s.offers.tip = 'name';
  assert.equal(sim.askOut(1, 'name'), true);
  assert.equal(other.nerve, 0);
});

test('every road, every way to treat people: an end with no strange words, and the game goes on', () => {
  const marks = [
    {},
    { kevin: 'partner', dad: 'proud', class: 'loyal' },
    { kevin: 'cold', dad: 'hurt', class: 'waiting' },
  ];
  let seed = 3;
  for (const road of [...Object.keys(PAPERS), 'free', 'own'])
    for (const m of marks)
      for (const ask of [false, true]) {
        const sim = ready(seed++);
        Object.assign(sim.s.story.marks, m);
        if (m.class) sim.s.campus.mates = ['eric', 'nadine'];
        sim.showWorld(BEAT, '');
        const { offers: O } = sim.s,
          says = Object.keys(POACH.says);
        until(
          sim,
          () => (road === 'own' ? !sim.whyRoad(road) : O.wave > 2 && sim.openLetters.length),
          14,
          () => {
            if (O.poach?.state === 'asks') sim.answerPoach(says[seed % 3]);
            if (O.kid === '' && ask) sim.answerKid(Object.keys(KID.says)[seed % 2]);
            if (O.copy) sim.answerCopy(Object.keys(COPY.does)[seed % 3]);
          },
        );
        const l = sim.openLetters.at(-1),
          { cash } = sim.s;
        if (l && ask) l.out = [...(ON_PAPER[road] || [])];
        sim.chooseRoad(road, l?.id, [
          [
            [0, 0],
            [1, 1],
          ],
        ]);
        assert.ok(O.end, road);
        clean(O.end);
        assert.equal(
          O.end.lines.some(([who]) => who === 'Dad'),
          true,
        );
        if (PAPERS[road]) assert.ok(sim.s.cash > cash);
        sim.chooseRoad('free');
        assert.equal(O.end.road, road, 'only one road');
        assert.equal(sim.openLetters.length, 0);
        const { wave } = O;
        until(sim, () => sim.day > O.end.day + 9, 12);
        assert.equal(O.wave, wave, 'nobody writes any more');
        assert.equal(sim.soldFuture, O.end.left.includes('all'));
        make(1, structuredClone(sim.s)); // the save loads
      }
});

test('a copy of your work holds your own rhythm, and what you do about it moves the price', () => {
  const price = did => {
    const sim = ready(8);
    sim.showWorld(BEAT, '');
    const { offers: O } = sim.s;
    until(sim, () => O.copy, 10);
    assert.deepEqual(sim.postOf(O.copy.post).beat, BEAT);
    sim.answerCopy(did);
    const n = O.letters.length;
    until(sim, () => O.letters.length > n, 6);
    const l = O.letters.at(-1);
    assert.equal(sim.linesOf(l, 'license').includes('talk'), did === 'quiet');
    return l.price;
  };
  assert.ok(price('loud') > price('silent'));
  assert.ok(price('quiet') > price('loud'));
});

test('letters run out, but nothing locks: who waits can still sell, give it away or go alone', () => {
  const sim = ready(12);
  sim.showWorld(BEAT, '');
  const { offers: O } = sim.s;
  until(sim, () => O.wave > 6, 40);
  assert.equal(sim.whyRoad('own'), '');
  assert.equal(sim.whyRoad('free'), '');
  until(sim, () => sim.openLetters.length, 10);
});

test('an old save without school gets the whole road too', () => {
  const sim = ready(4, read('./old-save.json'));
  sim.showWorld(BEAT, '');
  until(sim, () => sim.openLetters.length && sim.s.offers.wave > 2, 14);
  sim.chooseRoad('sell', sim.openLetters[0].id);
  clean(sim.s.offers.end);
});

test('every line of the small print has all its words', () => {
  for (const [id, x] of Object.entries(CLAUSES))
    for (const part of ['line', 'means', 'out', 'dad', 'then']) assert.ok(x[part], `${id}, ${part}`);
  for (const ids of Object.values(ON_PAPER)) for (const id of ids) assert.ok(CLAUSES[id]);
});

// Somebody plays from the first morning, with the rules of the game and nothing else: eats, sleeps, records, trains, shows.
function player(seed) {
  const sim = make(seed),
    { s } = sim,
    { study: S } = s,
    hour = () => sim.minuteOfDay / 60,
    go = (id, target) => {
      if (sim.why(id, target)) return false;
      sim.enqueue(id, target);
      sim.begin();
      return true;
    };
  sim.choosePath('builder');
  sim.chooseIdea('chat');
  const act = () => {
    if (s.moment) {
      const i = sim.moment.choices.findIndex((_, i) => !sim.whyMoment(i));
      sim.chooseMoment(i);
      return sim.endMoment();
    }
    s.ringing = s.call = null;
    if (sim.firstNightNow) sim.firstNight('first');
    if (s.live) {
      if (!s.live.met) sim.sayHello(false);
      sim.goCloser();
      while (!sim.whyRecordNow()) {
        sim.liveTake(12, '');
        sim.judgeLive(true);
      }
      sim.leaveLive();
    }
    while (S.takes.length) sim.sortTake(!S.takes[0].flaw);
    if (s.lab.open.includes('rhythm') && !S.on) sim.startStudy('rhythm');
    if (S.night?.trouble) sim.fixNight(0);
    if (S.ready) sim.testedStudy();
    if (S.mine) sim.showWorld(BEAT, '');
    else if (S.on && !S.night) {
      const plan = { kinds: Object.keys(sim.sources), place: s.cash > 140000 ? 'cloud' : 'home', nights: 8 };
      if (sim.forecast(plan).chance > 0.6 && !sim.whyPlan(plan)) sim.startNight(plan);
    }
    if (s.queue.length && !ACTIONS[s.queue[0].id]?.work) return sim.begin(); // work can wait, the rest cannot
    if (s.needs.food < 45 && s.cash > 1000 && go('meal')) return;
    if ((s.needs.energy < 25 || hour() >= 22 || hour() < 7) && go('sleep')) return;
    if (S.on && !S.mine)
      for (const kind of Object.keys(sim.sources)) if ((S.have[kind] || 0) < 300 && go('record', kind)) return;
    if (s.cash < 160000 && go('freelance')) return;
    if (!go('build')) go('play');
  };
  return { sim, act };
}
test('from the first morning to the last evening, only by playing', () => {
  for (const seed of [21, 77, 1234]) {
    const { sim: game, act } = player(seed);
    for (let i = 0; i < 60 * 288 && !game.s.offers.end && !game.s.bust; i++) {
      act();
      game.step(5);
      const [l] = game.openLetters;
      if (l && game.s.offers.wave > 1) game.chooseRoad('license', l.id);
    }
    if (process.env.TALK) console.log(seed, game.day, game.s.offers.shown, game.s.study.fails, Math.round(game.s.cash));
    assert.ok(game.s.offers.end, `game ${seed}: day ${game.day}, ${JSON.stringify(game.s.study.have)}, ${game.s.cash}`);
    clean(game.s.offers.end);
  }
});
