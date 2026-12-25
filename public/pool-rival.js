// How the other player thinks at the pool table. They look for shots, try them on a table in their head
// (attempt in pool.js), and choose the one that works best. How far they look ahead is in RIVALS, see play.js.
import { LONG, WIDE, R, POCKETS, FOOT, allowed, attempt, canPlace, copy, place, powerOf, target } from './pool.js';

const far = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
// Where a ball has to go for a pocket: the middle of its mouth.
const MOUTHS = POCKETS.map(([x, y]) => ({
  x: x && Math.sign(x) * (LONG - 0.12),
  y: Math.sign(y) * (WIDE + (x ? -0.12 : 0.05)),
}));

// A ball that already hangs in the mouth only needs a push into the hole.
const goal = (b, hole) => (far(b, MOUTHS[hole]) < 1 ? { x: POCKETS[hole][0], y: POCKETS[hole][1] } : MOUTHS[hole]);

const clear = (game, a, b, skip) => {
  const L = far(a, b) || 1;
  return game.balls.every(o => {
    if (o.in || skip.includes(o)) return true;
    const along = ((o.x - a.x) * (b.x - a.x) + (o.y - a.y) * (b.y - a.y)) / L,
      off = Math.abs((o.x - a.x) * (b.y - a.y) - (o.y - a.y) * (b.x - a.x)) / L;
    return along < 0 || along > L || off > 2 * R;
  });
};
// All direct shots, the easiest first.
export function chances(game) {
  const w = game.balls[0],
    list = [];
  for (const b of game.balls) {
    if (b.in || !b.n || !allowed(game, b.n)) continue;
    MOUTHS.forEach((_, hole) => {
      const m = goal(b, hole),
        d2 = far(b, m),
        ghost = { x: b.x - ((m.x - b.x) / d2) * 2 * R, y: b.y - ((m.y - b.y) / d2) * 2 * R },
        d1 = far(w, ghost),
        cut = ((ghost.x - w.x) * (m.x - b.x) + (ghost.y - w.y) * (m.y - b.y)) / (d1 * d2),
        open = POCKETS[hole][0] ? 1 : Math.abs(m.y - b.y) / d2; // a side pocket is narrow from the side
      if (!(cut > 0.2) || open < 0.55 || !clear(game, w, ghost, [w, b]) || !clear(game, b, m, [w, b])) return;
      const start = 1.45 * Math.sqrt(3.2 * d2 + 12); // how fast that ball has to leave
      list.push({
        ball: b.n,
        hole,
        score: (cut * open) / (3 + d1 + 2 * d2),
        angle: Math.atan2(ghost.y - w.y, ghost.x - w.x),
        speed: 1.12 * Math.sqrt((start / cut) ** 2 + 3.2 * d1),
      });
    });
  }
  return list.sort((a, b) => b.score - a.score);
}
// With the white ball in hand: behind the easiest ball, straight to its pocket.
function put(game, rnd) {
  let best = null;
  for (const b of game.balls) {
    if (b.in || !b.n || !allowed(game, b.n)) continue;
    for (const hole of MOUTHS.keys())
      for (const back of [2, 3, 4.5]) {
        const m = goal(b, hole),
          d = far(b, m),
          x = b.x - ((m.x - b.x) / d) * back,
          y = b.y - ((m.y - b.y) / d) * back,
          score = 1 / (d + back * 0.3);
        if (score > (best?.score || 0) && canPlace(game, x, y) && clear(game, b, m, [b, game.balls[0]]))
          best = { score, x, y };
      }
  }
  if (best) return place(game, best.x, best.y);
  for (let i = 0; i < 60 && !chances(game).length; i++) place(game, (rnd() - 0.5) * 2 * LONG, (rnd() - 0.5) * 2 * WIDE);
}

// Finds a shot: { angle, power, right, up, called, x, y }, with x, y where the white ball lies then.
// who: { miss, tries, spin, plans }. It stops after each trial, so that the screen can go on in between.
export function* think(game, who, rnd = Math.random) {
  const [w] = game.balls,
    ready = shot => ({
      right: 0,
      up: 0,
      ...shot,
      angle: shot.angle + (rnd() + rnd() + rnd() - 1.5) * who.miss,
      power: Math.max(0.05, Math.min(1, shot.power * (1 + (rnd() - 0.5) * who.miss * 4))),
      x: w.x,
      y: w.y,
    });
  if (game.opening) {
    place(game, w.x, (rnd() - 0.5) * 4);
    return ready({ angle: Math.atan2(-w.y, FOOT - w.x), power: 0.97, up: 0.1 });
  }
  if (game.hand === 'any') put(game, rnd);
  if (game.hand === 'head' && !chances(game).length)
    for (let y = 1 - WIDE; y < WIDE && !chances(game).length; y += 1) place(game, w.x, y);

  let best = null;
  const eight = target(game) === 'eight',
    trial = shot => {
      const { game: g, end } = attempt({ ...copy(game), called: shot.called ?? null }, shot),
        good = { win: 9, again: 3, next: 1, foul: -2, lose: -9 }[end.what],
        after = end.what === 'again' && who.plans ? Math.min(0.5, (chances(g)[0]?.score || 0) * 4) : 0,
        // when it goes wrong anyway, the other one should not find it easy
        safe = end.what === 'next' && who.plans ? -Math.min(0.5, (chances(g)[0]?.score || 0) * 4) : 0,
        score = good + after + safe + (shot.easy || 0) * 6;
      if (!best || score > best.score) best = { ...shot, score };
    };
  const list = chances(game).slice(0, who.tries);
  for (const c of list)
    for (const [push, up, right] of who.spin
      ? [
          [1, 0, 0],
          [1.25, 0.6, 0],
          [1.3, -0.7, 0],
          [1.7, 0, 0],
          [1.4, 0.3, 0.6],
          [1.4, 0.3, -0.6],
        ]
      : [
          [1, 0, 0],
          [1.4, 0, 0],
        ]) {
      trial({
        angle: c.angle,
        power: powerOf(c.speed * push),
        up,
        right,
        easy: c.score,
        called: eight ? c.hole : null,
      });
      yield;
    }
  // Nothing goes in: at least hit the right ball, also over a cushion.
  if (!best || best.score < 1) {
    const own = game.balls.filter(b => !b.in && b.n && allowed(game, b.n)).sort((a, b) => far(w, a) - far(w, b)),
      seen = own.filter(b => clear(game, w, b, [w, b]));
    for (const b of seen.slice(0, 3)) {
      for (const power of [0.35, 0.5])
        trial({ angle: Math.atan2(b.y - w.y, b.x - w.x), power, called: eight ? 0 : null });
      yield;
    }
    if (who.tries > 2)
      for (let i = 0; i < 60 && best?.score < 1; i++) {
        trial({ angle: (i / 60) * Math.PI * 2, power: 0.5, called: eight ? 0 : null });
        yield;
      }
    best ||= { angle: Math.atan2(own[0].y - w.y, own[0].x - w.x), power: 0.45, called: eight ? 0 : null };
  }
  return ready(best);
}
