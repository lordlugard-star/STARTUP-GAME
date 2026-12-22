// The game house (pool, darts, okada) and the homes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { newGame, shoot, run, settle, moving, look, left, target, think, LONG, WIDE } from '../public/pool.js';
import { RIVALS } from '../public/play.js';
import { INTERIORS } from '../public/interiors.js';

const balance = JSON.parse(fs.readFileSync(new URL('../public/balance.json', import.meta.url)));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fresh = () => {
  const sim = new Sim(structuredClone(balance), null, dice(9));
  sim.feesCome();
  sim.s.cash = 100000;
  sim.s.needs = { energy: 90, food: 90, fun: 50, company: 50 };
  return sim;
};
const roll = game => {
  for (let i = 0; i < 4000 && moving(game); i++) run(game, 1 / 60);
  assert.ok(!moving(game));
};
// Leaves only these balls on the table.
const set = (game, places) => {
  for (const b of game.balls) b.in = true;
  for (const [c, x, y] of places)
    Object.assign(
      game.balls.find(b => b.c === c && b.in),
      { x, y, in: false },
    );
};

test('pool: whole games end, and no ball leaves the table', () => {
  for (const [each, seed] of [
    [3, 5],
    [3, 77],
    [7, 11],
  ]) {
    const rnd = dice(seed),
      game = newGame(each, rnd);
    let shots = 0;
    while (game.winner == null && shots++ < 300) {
      const p = think(game, 0.02, rnd);
      shoot(game, p.angle, p.power);
      roll(game);
      settle(game);
      for (const b of game.balls)
        if (!b.in) assert.ok(Math.abs(b.x) <= LONG + 0.5 && Math.abs(b.y) <= WIDE + 0.7, `${b.x}, ${b.y}`);
    }
    assert.ok(game.winner === 0 || game.winner === 1);
  }
});
test('pool: a straight shot goes in and you play again', () => {
  const game = newGame(3);
  set(game, [
    ['white', 4, 2.4],
    ['red', 7, 3.7],
    ['red', -5, 0],
    ['black', -8, 0],
  ]);
  const s = Math.atan2(5.1 - 3.7, 10.1 - 7);
  game.balls[0].x = 7 - Math.cos(s) * 3;
  game.balls[0].y = 3.7 - Math.sin(s) * 3;
  assert.equal(look(game, s).ball.c, 'red');
  shoot(game, s, 0.35);
  roll(game);
  assert.equal(settle(game), 'again');
  assert.equal(left(game, 0), 1);
  assert.equal(game.turn, 0);
});
test('pool: hitting nothing is a foul, and the black too early loses', () => {
  const game = newGame(3);
  set(game, [
    ['white', -5, 0],
    ['red', 5, 4],
    ['black', 9.2, 0],
  ]);
  shoot(game, Math.PI / 2, 0.1);
  roll(game);
  assert.equal(settle(game), 'foul');
  assert.equal(game.turn, 1);
  const early = newGame(3);
  set(early, [
    ['white', 5, 0],
    ['red', -5, 4],
    ['black', 9.4, 4.4],
  ]);
  const w = early.balls[0];
  shoot(early, Math.atan2(4.4 - w.y, 9.4 - w.x), 0.5);
  roll(early);
  assert.equal(settle(early), 'lose');
  assert.equal(early.winner, 1);
  assert.equal(target(early, 0), 'red');
});
test('playing pool: the stake, the first win and practice', () => {
  for (const id of Object.keys(RIVALS))
    for (const stake of RIVALS[id].stakes)
      for (const won of [true, false]) {
        const sim = fresh(),
          before = sim.s.cash;
        sim.step(60 * 9); // the afternoon
        const day = sim.s.cash - before;
        assert.ok(sim.startPool(id, stake));
        const r = sim.endPool(won);
        assert.equal(sim.s.cash, before + day - balance.play.cost.pool + (won ? stake : -stake));
        assert.equal(!!r.first, won);
        assert.equal(sim.s.poolGames, 1);
        assert.equal(sim.s.match, null);
      }
  const sim = fresh();
  assert.ok(!sim.startPool('bobo', 99999));
  sim.s.cash = 600;
  assert.ok(sim.whyStake('bobo', 500));
});
test('a tired hand shakes, and class time at the game house can reach Dad', () => {
  const sim = fresh();
  assert.equal(sim.steady, 1);
  sim.s.needs.energy = 10;
  assert.ok(sim.steady < 0.4);
  sim.s.needs.energy = 90;
  sim.step(9 * 60 - sim.minuteOfDay);
  const trust = sim.s.school.trust;
  sim.rnd = () => 0;
  sim.leaveGames(5);
  assert.ok(sim.s.school.trust < trust);
  assert.ok(sim.s.log.some(m => m.who === 'dad' && m.text.includes('9:00')));
});
test('darts and okada pay what they say', () => {
  const sim = fresh();
  let cash = sim.s.cash;
  assert.deepEqual(sim.dartsDone(130), { record: true, prize: balance.play.dartsPrize });
  assert.equal(sim.s.cash, cash + balance.play.dartsPrize);
  assert.deepEqual(sim.dartsDone(50), { record: false, prize: 0 });
  assert.ok(sim.rushDone(400).record);
  assert.equal(sim.s.best.rush, 400);
  cash = sim.s.cash;
  assert.equal(sim.whyOkada(), '');
  sim.startOkada();
  assert.ok(sim.whyOkada());
  const r = sim.okadaDone(5000);
  assert.equal(r.pay, balance.play.okadaMax);
  assert.equal(sim.s.cash, cash + r.pay);
  sim.s.shop.push('bike');
  assert.ok(sim.okadaDone(5000).pay > r.pay);
  assert.equal(sim.okadaDone(20).repair, balance.play.okadaRepair);
});
test('homes: rent, buy, live without rent, and sell', () => {
  const sim = fresh();
  assert.ok(sim.whyMove('villa'));
  sim.s.cash = 9000000;
  sim.s.users = 3000;
  sim.move('flat');
  assert.equal(sim.s.office, 'flat');
  assert.equal(sim.s.cash, 9000000 - balance.offices.flat.moveCost);
  assert.equal(sim.rentNow, balance.offices.flat.rentPerDay);
  sim.buyHome('villa');
  assert.equal(sim.s.office, 'villa');
  assert.equal(sim.rentNow, 0);
  assert.equal(sim.dailyCosts.rent, 0);
  assert.ok(sim.s.log.some(m => m.text.includes('GRA')));
  sim.sellHome('villa'); // you live there
  assert.ok(sim.owns('villa'));
  sim.move('garage');
  const cash = sim.s.cash;
  sim.sellHome('villa');
  assert.ok(!sim.owns('villa'));
  assert.equal(sim.s.cash, cash + sim.sellPrice('villa'));
});
test('a better home and nice things make you lose needs more slowly', () => {
  const after = (home, shop) => {
    const sim = fresh();
    sim.s.office = home;
    sim.s.shop = shop;
    sim.step(240);
    return sim.s.needs;
  };
  const plain = after('garage', []),
    nice = after('villa', ['sofa', 'art']);
  for (const k of ['energy', 'fun', 'company']) assert.ok(nice[k] > plain[k], k);
});
test('saves from before the game house still load', () => {
  const old = JSON.parse(JSON.stringify(fresh().s));
  for (const k of ['match', 'beaten', 'poolGames', 'best', 'bought', 'lived']) delete old[k];
  const sim = new Sim(structuredClone(balance), old, dice(3));
  assert.deepEqual(sim.s.bought, []);
  assert.deepEqual(sim.s.best, { darts: 0, rush: 0 });
  sim.step(1440);
  assert.ok(sim.s.cash > 0);
});
test('every rival stands in the game house', () => {
  for (const r of Object.values(RIVALS))
    assert.ok(
      INTERIORS.gamehouse.staff.some(p => p.name === r.name),
      r.name,
    );
});
