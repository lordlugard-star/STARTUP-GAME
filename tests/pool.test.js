// The pool table: how the balls move, the rules of 8-ball, and the rivals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LONG,
  WIDE,
  R,
  POCKETS,
  HEAD,
  FOOT,
  newGame,
  shoot,
  run,
  settle,
  moving,
  left,
  target,
  place,
  canPlace,
  preview,
  attempt,
  kindOf,
} from '../public/pool.js';
import { think } from '../public/pool-rival.js';
import { RIVALS, FOULS } from '../public/play.js';

const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const roll = (game, part = 1 / 60) => {
  for (let i = 0; i < 4000 && moving(game.balls); i++) run(game, part);
  assert.ok(!moving(game.balls));
};
// Leaves only these balls on the table: number, x, y. You have the solids.
const set = (places, groups = ['solid', 'stripe']) => {
  const game = newGame(7, dice(5));
  Object.assign(game, { opening: false, hand: '', groups });
  for (const b of game.balls) b.in = true;
  for (const [n, x, y] of [[8, 2.5, 0], ...places])
    // without the 8 the game is over
    Object.assign(
      game.balls.find(b => b.n === n),
      { x, y, in: false },
    );
  return game;
};
const to = (game, n) => {
  const [w] = game.balls,
    b = game.balls.find(b => b.n === n);
  return Math.atan2(b.y - w.y, b.x - w.x);
};
const play = (game, shot) => {
  shoot(game, shot);
  roll(game);
  return settle(game);
};

test('draw comes back, a ball hit in the middle nearly stops, follow goes on', () => {
  const end = up => {
    // the other ball falls into the corner, so it does not come back
    const game = set([
        [0, 4.4, -0.6],
        [1, 5.88, 0.88],
      ]),
      [w] = game.balls,
      touch = 5.88 - R * Math.SQRT2;
    shoot(game, { angle: Math.PI / 4, power: 0.38, up });
    roll(game);
    return w.in ? 5 : (w.x - touch) * Math.SQRT2;
  };
  const [draw, stun, follow] = [end(-1), end(0), end(1)];
  assert.ok(draw < -1, `draw ${draw}`);
  assert.ok(Math.abs(stun) < 0.8, `stun ${stun}`);
  assert.ok(follow > 1, `follow ${follow}`);
});
test('a cushion sends a ball back at about the same angle, and English changes it', () => {
  const out = right => {
    const game = set([[0, -7, 0]]),
      [w] = game.balls;
    let from = null;
    shoot(game, { angle: Math.PI / 4, power: 0.5, right, up: 0.4 });
    while (moving(game.balls)) {
      run(game, 1 / 200, kind => {
        if (kind === 'rail') from ??= [w.x, w.y];
      });
      if (from && Math.hypot(w.x - from[0], w.y - from[1]) > 4)
        return (Math.atan2(w.x - from[0], from[1] - w.y) * 180) / Math.PI;
    }
  };
  const [running, plain, reverse] = [out(-1), out(0), out(1)];
  assert.ok(Math.abs(plain - 45) < 6, `plain ${plain}`);
  assert.ok(running > plain + 6, `running ${running}`);
  assert.ok(reverse < plain - 5, `reverse ${reverse}`);
});
test('no ball gains speed or leaves the table, however hard you hit', () => {
  const rnd = dice(31);
  for (let i = 0; i < 25; i++) {
    const game = newGame(7, rnd);
    shoot(game, { angle: rnd() * 7, power: 1, right: rnd() * 2 - 1, up: rnd() * 2 - 1 });
    const energy = () =>
      game.balls.reduce((n, b) => n + b.vx ** 2 + b.vy ** 2 + 0.4 * (b.rx ** 2 + b.ry ** 2 + b.side ** 2), 0);
    let was = energy();
    while (moving(game.balls)) {
      run(game, 0.02);
      const now = energy();
      assert.ok(now <= was * 1.0001 + 1e-6);
      was = now;
    }
    for (const b of game.balls) {
      assert.ok(Number.isFinite(b.x + b.y));
      if (!b.in) assert.ok(Math.abs(b.x) < LONG + 0.5 && Math.abs(b.y) < WIDE + 0.6, `${b.n}: ${b.x}, ${b.y}`);
    }
  }
});
test('a shot ends the same way on a slow computer and on a fast one', () => {
  const ends = [1 / 144, 1 / 60, 1 / 20].map(part => {
    const game = newGame(7, dice(8));
    shoot(game, { angle: 0.02, power: 0.9 });
    roll(game, part);
    return game.balls.map(b => [b.x, b.y, b.in]);
  });
  assert.deepEqual(ends[0], ends[1]);
  assert.deepEqual(ends[1], ends[2]);
});
test('a shot that goes straight to the middle of a pocket falls, from everywhere', () => {
  POCKETS.forEach(([x, y]) => {
    for (const power of [0.35, 0.6]) {
      const game = set([[1, x * 0.6, y * 0.55]]),
        b = game.balls.find(b => b.n === 1),
        angle = Math.atan2(y - Math.sign(y) * (x ? 0.4 : 0) - b.y, x - Math.sign(x) * 0.4 - b.x); // the mouth
      Object.assign(game.balls[0], { x: b.x - Math.cos(angle) * 2, y: b.y - Math.sin(angle) * 2, in: false });
      assert.equal(play(game, { angle, power, up: -0.4 }).what, 'again');
      assert.ok(b.in);
    }
  });
});
test('the triangle: the 8 in the middle, one of each kind in the back corners, and nothing overlaps', () => {
  for (const each of [7, 3]) {
    const { balls } = newGame(each, dice(3));
    assert.equal(balls.length, each * 2 + 2);
    assert.equal(new Set(balls.map(b => b.n)).size, balls.length);
    assert.ok(balls.find(b => b.n === 8).y < 0.1);
    for (const a of balls)
      for (const b of balls) assert.ok(a === b || Math.hypot(a.x - b.x, a.y - b.y) >= 2 * R - 1e-9);
    if (each === 7) assert.notEqual(kindOf(balls[11].n), kindOf(balls[15].n));
  }
});
test('rules: the first ball after the break decides, solids or stripes', () => {
  const game = set(
    [
      [0, 6, 2.4],
      [11, 8, 3.7],
      [3, -5, 0],
      [8, -8, 0],
    ],
    [null, null],
  );
  assert.equal(target(game), 'any');
  const end = play(game, { angle: to(game, 11), power: 0.4 });
  assert.equal(end.what, 'again');
  assert.equal(end.group, 'stripe');
  assert.deepEqual(game.groups, ['stripe', 'solid']);
  assert.equal(target(game), 'eight'); // no other stripe is left
  assert.deepEqual(left(game, 1), [3]);
});
test('rules: every foul gives the white ball to the other one', () => {
  const cases = {
    nothing: [
      [
        [0, -5, 0],
        [1, 5, 4],
        [9, 5, -4],
        [8, 9, 0],
      ],
      () => Math.PI / 2,
      0.2,
    ],
    wrong: [
      [
        [0, 0, 0],
        [9, 3, 0],
        [1, -5, 0],
        [8, 9, 4],
      ],
      g => to(g, 9),
      0.4,
    ],
    rail: [
      [
        [0, 0, 0],
        [1, 2, 0],
        [8, 9, 4],
      ],
      g => to(g, 1),
      0.12,
    ],
    white: [
      [
        [0, 7, 2.2],
        [1, -5, 0],
        [8, -9, 4],
      ],
      () => Math.atan2(5.28 - 2.2, 10.28 - 7),
      0.4,
    ],
  };
  for (const [why, [balls, angle, power]] of Object.entries(cases)) {
    const game = set(balls),
      end = play(game, { angle: angle(game), power });
    assert.equal(end.what, 'foul', why);
    assert.equal(end.why, why);
    assert.ok(FOULS[why]);
    assert.equal(game.turn, 1);
    assert.equal(game.hand, 'any');
    assert.ok(!game.balls[0].in);
  }
  const open = set(
    [
      [0, 0, 0],
      [8, 3, 0],
      [1, -5, 0],
      [9, -5, 3],
    ],
    [null, null],
  );
  assert.equal(play(open, { angle: 0, power: 0.4 }).why, 'eightfirst');
});
test('rules: the 8 wins in the pocket that you chose, and loses early or somewhere else', () => {
  const hole = POCKETS.findIndex(([x, y]) => x > 1 && y > 1),
    start = [
      [0, 6, 2],
      [8, 8, 3.65],
    ],
    shot = game => ({ angle: to(game, 8), power: 0.35, up: -0.5 });
  let game = set(start);
  game.called = hole;
  assert.equal(play(game, shot(game)).what, 'win');
  assert.equal(game.winner, 0);
  game = set(start);
  game.called = (hole + 1) % 6;
  assert.equal(play(game, shot(game)).why, 'pocket');
  assert.equal(game.winner, 1);
  game = set([...start, [1, -5, 0]]);
  assert.equal(play(game, shot(game)).why, 'early');
  assert.equal(game.winner, 1);
});
test('rules: a soft break is a foul, and the 8 on the break comes back', () => {
  let game = newGame(7, dice(2));
  assert.equal(play(game, { angle: 0, power: 0.35 }).why, 'soft');
  assert.equal(game.hand, 'head');
  game = newGame(7, dice(2));
  shoot(game, { angle: 0, power: 1 });
  const eight = game.balls.find(b => b.n === 8);
  roll(game);
  Object.assign(game.balls[0], { in: false, x: HEAD, y: 0 });
  eight.in = true;
  game.shot.potted = [[8, 0]];
  assert.ok(settle(game).spotted);
  assert.ok(!eight.in && Math.abs(eight.x - FOOT) < 3);
  assert.equal(game.winner, null);
});
test('the white ball in your hand: not on another ball, and behind the line on the break', () => {
  const game = newGame(7, dice(4));
  assert.ok(!canPlace(game, 0, 0));
  assert.ok(place(game, 3, 2)); // it stays at the line
  assert.equal(game.balls[0].x, HEAD);
  game.hand = 'any';
  assert.ok(!place(game, FOOT, 0));
  assert.ok(place(game, 99, 99));
  assert.equal(game.balls[0].x, LONG - R);
});
test('practice has no turns, and the lines show what really happens', () => {
  const game = newGame(7, dice(6), true);
  assert.equal(target(game), 'all');
  play(game, { angle: 0, power: 1 });
  assert.equal(game.turn, 0);
  const real = set([
      [0, -3, 1],
      [1, 3, -1],
      [8, 9, 4],
    ]),
    shot = { angle: to(real, 1) + 0.03, power: 0.45, right: 0.5, up: -0.6 },
    p = preview(real, shot, { object: 3, after: 3 }),
    // where the ball goes in the real shot
    { game: after } = attempt(real, shot);
  assert.equal(p.on, 1);
  assert.ok(Math.abs(Math.hypot(p.white.at(-1)[0] - 3, p.white.at(-1)[1] + 1) - 2 * R) < 0.02);
  assert.ok(p.object.length > 5 && p.after.length > 5);
  assert.ok(after.balls.every(b => Number.isFinite(b.x)));
});
test('rivals: they can play a ball that hangs in the mouth of a pocket', () => {
  const game = set([
    [0, 1.9, 3.4],
    [8, -9.877, 4.667],
  ]);
  game.hand = 'any';
  const mind = think(game, { ...RIVALS.sam, miss: 0 }, dice(3));
  let r;
  do r = mind.next();
  while (!r.done);
  game.called = r.value.called;
  assert.equal(play(game, r.value).what, 'win');
});
test('rivals: whole games end, and the better one wins more', () => {
  const rnd = dice(77),
    wins = { bobo: 0, sam: 0 };
  for (let n = 0; n < 8; n++) {
    const each = n < 5 ? 7 : 3,
      sides = n % 2 ? ['bobo', 'sam'] : ['sam', 'bobo'],
      game = newGame(each, rnd);
    let shots = 0;
    while (game.winner == null && shots++ < 300) {
      const mind = think(game, RIVALS[sides[game.turn]], rnd);
      let r;
      do r = mind.next();
      while (!r.done);
      game.called = r.value.called ?? null;
      shoot(game, r.value);
      roll(game);
      settle(game);
    }
    assert.ok(game.winner != null, 'the game does not end');
    wins[sides[game.winner]]++;
  }
  assert.ok(wins.sam > wins.bobo, JSON.stringify(wins));
});
