// The rules of 8-ball, on top of the balls in pool-physics.js. No drawing here: ui/pool.js shows it.
// They follow the world rules (WPA), as in a bar: only the pocket for the 8 is called.
import { LONG, WIDE, R, POCKETS, makeBall, moving, step, strike } from './pool-physics.js';
export * from './pool-physics.js';

export const HEAD = -LONG / 2, // the white ball starts behind this line
  FOOT = LONG / 2; // the first ball of the triangle lies here
export const kindOf = n => (n === 0 ? 'white' : n === 8 ? 'eight' : n < 8 ? 'solid' : 'stripe');
const OTHER = { solid: 'stripe', stripe: 'solid' };
const shuffle = (list, rnd) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

// each: how many balls every player has, 7 or 3. alone: you practise, without rules. Player 0 is you.
export function newGame(each = 7, rnd = Math.random, alone = false) {
  const game = {
    each,
    alone,
    turn: 0,
    winner: null,
    groups: [null, null], // solid or stripe, once somebody has put one in
    opening: true, // the first shot
    hand: 'head', // you may place the white ball: behind the line, anywhere, or not at all ('')
    called: null, // the pocket for the 8
    balls: [makeBall(0, HEAD, 0)],
    shot: null,
    clock: 0,
  };
  rack(game, rnd);
  return game;
}
// The triangle: the 8 in the middle, and one of each kind in the two back corners.
function rack(game, rnd) {
  const { each } = game,
    solids = shuffle([1, 2, 3, 4, 5, 6, 7], rnd).slice(0, each),
    stripes = shuffle([9, 10, 11, 12, 13, 14, 15], rnd).slice(0, each),
    corners = each === 7 ? shuffle([solids.pop(), stripes.pop()], rnd) : [],
    rest = shuffle([...solids, ...stripes], rnd),
    rows = each === 7 ? [1, 2, 3, 4, 5] : [1, 2, 1, 2, 1], // the short game has a small diamond
    gap = 2 * R + 0.004;
  rows.forEach((n, i) => {
    for (let j = 0; j < n; j++) {
      const corner = each === 7 && i === 4 && (j === 0 || j === 4),
        middle = i === 2 && j === (n - 1) / 2,
        id = middle ? 8 : corner ? corners.pop() : rest.pop();
      game.balls.push(
        makeBall(
          id,
          FOOT + i * gap * Math.sqrt(3) * 0.5 + rnd() * 0.002,
          (j - (n - 1) / 2) * gap * 1.0005 + rnd() * 0.002,
        ),
      );
    }
  });
}

export const left = (game, player) =>
  game.balls.filter(b => !b.in && kindOf(b.n) === game.groups[player]).map(b => b.n);
// What this player has to hit first: solid, stripe, eight, or any while nobody has a kind.
export function target(game, player = game.turn) {
  if (game.alone) return 'all';
  if (!game.groups[player]) return 'any';
  return left(game, player).length ? game.groups[player] : 'eight';
}
export const allowed = (game, n) => {
  const t = target(game);
  return game.opening || fits(t, n);
};
const fits = (must, n) => must === 'all' || (must === 'any' ? n !== 8 : kindOf(n) === must);

// shot: { angle, power, right, up }, see strike. The pocket for the 8 is game.called.
export function shoot(game, { angle, power, right = 0, up = 0 }) {
  strike(game.balls[0], angle, power, right, up);
  Object.assign(game, { hand: '', shot: { must: target(game), first: null, potted: [], rail: false, railed: [] } });
}
// Moves everything on by some seconds. The steps are always the same ones, whatever the seconds, so a trial of
// a shot ends exactly like the shot. hit(kind, strength) is called for sounds.
export function run(game, seconds, hit = () => {}) {
  game.clock += seconds;
  while (game.clock > 0 && moving(game.balls)) game.clock -= step(game.balls, touch(game, hit));
  if (!moving(game.balls)) {
    game.clock = 0;
    for (const b of game.balls) b.side = 0;
  }
}
const touch = (game, hit) => (kind, a, b, v) => {
  const s = game.shot;
  if (s && kind === 'ball') s.first ??= a.n === 0 ? b.n : null;
  if (s && kind === 'rail') {
    if (s.first != null) s.rail = true;
    if (a.n && !s.railed.includes(a.n)) s.railed.push(a.n);
  }
  if (s && kind === 'pocket') s.potted.push([a.n, nearest(a)]);
  hit(kind, kind === 'ball' ? v : b);
};
export const nearest = p =>
  POCKETS.map(([x, y], i) => [Math.hypot(p.x - x, p.y - y), i]).reduce((a, b) => (b[0] < a[0] ? b : a))[1];
export const copy = game => ({
  ...game,
  groups: [...game.groups],
  balls: game.balls.map(b => ({ ...b })),
  shot: null,
  clock: 0,
});
// Plays a shot to its end on another table, and tells what happened there.
export function attempt(game, shot) {
  const g = copy(game);
  shoot(g, shot);
  while (moving(g.balls))
    step(
      g.balls,
      touch(g, () => {}),
    );
  return { game: g, end: settle(g) };
}

const free = (game, x, y, skip) => game.balls.every(b => b === skip || b.in || Math.hypot(b.x - x, b.y - y) >= 2 * R);
export function canPlace(game, x, y) {
  return (
    Math.abs(x) <= LONG - R &&
    Math.abs(y) <= WIDE - R &&
    (game.hand !== 'head' || x <= HEAD) &&
    free(game, x, y, game.balls[0])
  );
}
export function place(game, x, y) {
  x = Math.max(R - LONG, Math.min(game.hand === 'head' ? HEAD : LONG - R, x));
  y = Math.max(R - WIDE, Math.min(WIDE - R, y));
  if (!canPlace(game, x, y)) return false;
  Object.assign(game.balls[0], { x, y, in: false });
  return true;
}
// Back on the table, as close as possible behind the spot.
function spot(game, b, x) {
  Object.assign(b, { in: false, side: 0 });
  for (let i = 0; i < 400; i++) {
    const at = x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.05;
    if (Math.abs(at) < LONG - R && free(game, at, 0, b)) return Object.assign(b, { x: at, y: 0 });
  }
}

// Everything stands still: what happened, and who plays next?
// Returns { what: win, lose, foul, again, next, rack, why, group, spotted }.
export function settle(game) {
  const { must, first, potted, rail, railed } = game.shot,
    me = game.turn,
    breaking = game.opening,
    [white, ...others] = game.balls,
    eight = others.find(b => b.n === 8),
    scratch = white.in,
    kinds = potted.map(([n]) => kindOf(n)),
    called = game.called,
    wrong = first != null && !breaking && !fits(must, first);
  Object.assign(game, { shot: null, opening: false, called: null });
  const why = scratch
    ? 'white'
    : first == null
      ? 'nothing'
      : wrong
        ? must === 'any'
          ? 'eightfirst'
          : 'wrong'
        : !rail && !kinds.length
          ? 'rail'
          : '';
  const foul = to => {
    if (scratch) spot(game, white, HEAD);
    game.hand = to;
    if (!game.alone) game.turn = 1 - me;
    return { what: 'foul', why };
  };
  if (game.alone) {
    if (others.every(b => b.in)) return { what: 'rack' };
    return scratch ? foul('any') : { what: kinds.length ? 'again' : 'next' };
  }
  if (eight.in) {
    // On the break the 8 comes back. Later it ends the game.
    if (breaking) {
      spot(game, eight, FOOT);
      return scratch ? { ...foul('head'), spotted: true } : { what: 'again', spotted: true };
    }
    const hole = potted.find(([n]) => n === 8)[1],
      good = must === 'eight' && !why && (called == null || called === hole);
    game.winner = good ? me : 1 - me;
    return good ? { what: 'win' } : { what: 'lose', why: must !== 'eight' ? 'early' : why ? 'foul8' : 'pocket' };
  }
  if (why) return foul(breaking ? 'head' : 'any');
  if (breaking) {
    if (kinds.length) return { what: 'again' };
    game.turn = 1 - me;
    // A real break sends four balls to the cushions. After a soft one the other player gets a better start.
    if (railed.length < (game.each > 3 ? 4 : 2)) {
      game.hand = 'head';
      return { what: 'foul', why: 'soft' };
    }
    return { what: 'next' };
  }
  let group = null;
  if (must === 'any') {
    group = kinds.find(k => OTHER[k]) || null;
    if (group) {
      game.groups[me] = group;
      game.groups[1 - me] = OTHER[group];
    }
  }
  if (group || kinds.includes(must)) return { what: 'again', group };
  game.turn = 1 - me;
  return { what: 'next' };
}
// The lines that help you aim, from a trial of the first part of the shot. white: the way of the white ball up to
// what it hits. on: that ball, and object the start of its way. after: where the white ball goes then, with your spin.
// far: how long the last two are, { object, after }.
export function preview(game, shot, far) {
  const g = copy(game),
    [w] = g.balls,
    white = [[w.x, w.y]],
    after = [],
    object = [];
  shoot(g, shot);
  let on = null,
    rails = 0;
  const hear = (kind, a, b) => {
    if (a !== w && (kind !== 'ball' || b !== w)) return;
    if (kind === 'rail') rails++;
    if (!on) white.push([w.x, w.y]);
    else after.push([w.x, w.y]);
    if (kind !== 'ball' || on) return;
    on = a === w ? b : a;
    after.push([w.x, w.y]);
    object.push([on.x, on.y]);
  };
  // Adds where the ball is now. Returns if the line is long enough.
  const draw = (line, b, most) => {
    const [x, y] = line.at(-1);
    if (b.in || most <= 0) return true;
    if (Math.hypot(b.x - x, b.y - y) > 0.12) line.push([b.x, b.y]);
    return line.length * 0.12 > most;
  };
  let done = [false, false];
  for (let i = 0; i < 4000 && moving(g.balls) && !(done[0] && done[1]); i++) {
    step(g.balls, hear);
    if (on) done = [done[0] || draw(object, on, far.object), done[1] || draw(after, w, far.after)];
    else if (w.in || rails > 2) break;
    else if (rails) draw(white, w, Infinity);
  }
  if (!on) white.push([w.x, w.y]);
  return { white, object, after, on: on && on.n };
}
