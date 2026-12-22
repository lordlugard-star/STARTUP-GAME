// The rules and the physics of a pool game. No drawing here: ui/pool.js shows it.
// The table is 20 long (x) and 10 wide (y), with its middle at 0, 0.
export const LONG = 10,
  WIDE = 5,
  R = 0.34, // size of a ball
  TOP_SPEED = 34;
const STEP = 1 / 240,
  SLOWS = 5.2, // how fast a rolling ball loses speed
  BOUNCE = 0.78,
  KISS = 0.96;
export const POCKETS = [
  [-LONG - 0.1, -WIDE - 0.1, 0.72],
  [LONG + 0.1, -WIDE - 0.1, 0.72],
  [-LONG - 0.1, WIDE + 0.1, 0.72],
  [LONG + 0.1, WIDE + 0.1, 0.72],
  [0, -WIDE - 0.3, 0.64],
  [0, WIDE + 0.3, 0.64],
];
export const COLOURS = ['red', 'yellow']; // player 0 is you
const START = [-LONG / 2, 0];

// each: how many balls every player has. rnd shakes the triangle a little, so that no two games are the same.
export function newGame(each = 3, rnd = Math.random) {
  const rows = each > 3 ? 5 : 3,
    spots = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j <= i; j++) spots.push([4.5 + i * R * 1.76, (j - i / 2) * R * 2.03]);
  if (each === 3) spots.push([4.5 + 3 * R * 1.76, 0]);
  const colours = [];
  for (let i = 0; i < each; i++) colours.push('red', 'yellow');
  colours.splice(4, 0, 'black'); // the middle of the triangle
  const ball = (c, x, y) => ({ c, x, y, vx: 0, vy: 0, in: false });
  return {
    each,
    turn: 0,
    winner: null,
    balls: [
      ball('white', ...START),
      ...colours.map((c, i) => ball(c, spots[i][0] + rnd() * 0.01, spots[i][1] + rnd() * 0.01)),
    ],
    shot: null,
  };
}
export const left = (game, player) => game.balls.filter(b => b.c === COLOURS[player] && !b.in).length;
// The colour this player has to hit now: their own, and the black at the end.
export const target = (game, player) => (left(game, player) ? COLOURS[player] : 'black');
export const moving = game => game.balls.some(b => !b.in && (b.vx || b.vy));

// power is 0 to 1.
export function shoot(game, angle, power) {
  const w = game.balls[0],
    v = TOP_SPEED * Math.max(0.04, Math.min(1, power));
  w.vx = Math.cos(angle) * v;
  w.vy = Math.sin(angle) * v;
  game.shot = { must: target(game, game.turn), first: null, potted: [] };
}

// Moves everything on by some seconds. hit(kind, strength) is called for sounds.
export function run(game, seconds, hit = () => {}) {
  for (let t = 0; t < seconds; t += STEP) step(game, hit);
}
function step(game, hit) {
  const live = game.balls.filter(b => !b.in);
  for (const b of live) {
    const v = Math.hypot(b.vx, b.vy);
    if (!v) continue;
    const k = Math.max(0, 1 - (SLOWS * STEP) / v);
    b.vx *= k;
    b.vy *= k;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    const pocket = POCKETS.find(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r);
    if (pocket || Math.abs(b.x) > LONG + 0.5 || Math.abs(b.y) > WIDE + 0.7) {
      Object.assign(b, { in: true, vx: 0, vy: 0 });
      game.shot?.potted.push(b.c);
      hit('pocket', 1);
      continue;
    }
    if (POCKETS.some(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r + 0.3)) continue; // rolling into the mouth
    for (const [p, q, edge] of [
      ['x', 'vx', LONG - R],
      ['y', 'vy', WIDE - R],
    ])
      if (Math.abs(b[p]) > edge) {
        b[p] = Math.sign(b[p]) * edge;
        if (b[q] * b[p] > 0) {
          hit('rail', Math.abs(b[q]) / TOP_SPEED);
          b[q] *= -BOUNCE;
        }
      }
  }
  for (let i = 0; i < live.length; i++)
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i],
        b = live[j],
        dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy);
      if (a.in || b.in || d >= 2 * R || !d) continue;
      const nx = dx / d,
        ny = dy / d,
        push = (2 * R - d) / 2,
        v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      if (v <= 0) continue;
      const k = (v * (1 + KISS)) / 2;
      a.vx -= k * nx;
      a.vy -= k * ny;
      b.vx += k * nx;
      b.vy += k * ny;
      if (game.shot && !game.shot.first && a.c === 'white') game.shot.first = b.c;
      hit('ball', v / TOP_SPEED);
    }
}

// Everything stands still: who plays next? Returns what happened: win, lose, foul, again or next.
export function settle(game) {
  const { must, first, potted } = game.shot,
    me = game.turn,
    foul = potted.includes('white') || first !== must;
  game.shot = null;
  if (potted.includes('white')) {
    const w = game.balls[0];
    Object.assign(w, { in: false, x: START[0], y: START[1] });
    while (game.balls.some(b => b !== w && !b.in && Math.hypot(b.x - w.x, b.y - w.y) < 2.1 * R)) w.x -= 0.2;
  }
  if (potted.includes('black')) {
    game.winner = must === 'black' && !foul ? me : 1 - me;
    return game.winner === me ? 'win' : 'lose';
  }
  if (!foul && potted.includes(COLOURS[me])) return 'again';
  game.turn = 1 - me;
  return foul ? 'foul' : 'next';
}

// What the white ball hits first in this direction: { x, y } where it stops, and the ball if there is one.
export function look(game, angle) {
  const w = game.balls[0],
    dx = Math.cos(angle),
    dy = Math.sin(angle);
  let far = Infinity,
    ball = null;
  if (dx) far = Math.min(far, (Math.sign(dx) * (LONG - R) - w.x) / dx);
  if (dy) far = Math.min(far, (Math.sign(dy) * (WIDE - R) - w.y) / dy);
  for (const b of game.balls) {
    if (b === w || b.in) continue;
    const along = (b.x - w.x) * dx + (b.y - w.y) * dy,
      off = Math.abs((b.x - w.x) * dy - (b.y - w.y) * dx);
    if (along <= 0 || off >= 2 * R) continue;
    const d = along - Math.sqrt(4 * R * R - off * off);
    if (d < far) {
      far = d;
      ball = b;
    }
  }
  return { x: w.x + dx * far, y: w.y + dy * far, ball, d: far };
}

// The other player chooses a shot. miss: how far off they can be, in radians.
export function think(game, miss, rnd = Math.random) {
  const w = game.balls[0],
    must = target(game, game.turn),
    clear = (a, b, skip) =>
      game.balls.every(o => {
        if (o.in || skip.includes(o)) return true;
        const L = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          along = ((o.x - a.x) * (b.x - a.x) + (o.y - a.y) * (b.y - a.y)) / L,
          off = Math.abs((o.x - a.x) * (b.y - a.y) - (o.y - a.y) * (b.x - a.x)) / L;
        return along < 0 || along > L || off > 2 * R;
      });
  let best = null;
  for (const b of game.balls) {
    if (b.in || b.c !== must) continue;
    for (const [px, py] of POCKETS) {
      const d2 = Math.hypot(px - b.x, py - b.y),
        ghost = { x: b.x - ((px - b.x) / d2) * 2 * R, y: b.y - ((py - b.y) / d2) * 2 * R },
        d1 = Math.hypot(ghost.x - w.x, ghost.y - w.y),
        cut = ((ghost.x - w.x) * (px - b.x) + (ghost.y - w.y) * (py - b.y)) / (d1 * d2);
      if (cut < 0.25 || !clear(w, ghost, [w, b]) || !clear(b, { x: px, y: py }, [w, b])) continue;
      const score = cut / (d1 + 2 * d2 + 4);
      if (best && best.score >= score) continue;
      const need = Math.sqrt(2 * SLOWS * d2) * 1.35 + 3, // speed of the ball so that it reaches the pocket
        v = Math.sqrt((need / cut) ** 2 + 2 * SLOWS * d1);
      best = { score, angle: Math.atan2(ghost.y - w.y, ghost.x - w.x), power: v / TOP_SPEED };
    }
  }
  if (!best) {
    // no clean shot: hit one of the right colour, the nearest that can be seen
    const own = game.balls
        .filter(b => !b.in && b.c === must)
        .sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)),
      b = own.find(b => clear(w, b, [w, b])) || own[0];
    best = { angle: Math.atan2(b.y - w.y, b.x - w.x), power: 0.45 };
  }
  return { angle: best.angle + (rnd() + rnd() + rnd() - 1.5) * miss, power: Math.min(1, best.power) };
}
