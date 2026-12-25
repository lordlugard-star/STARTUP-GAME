// How pool balls move: they slide, roll and spin, hit each other and the cushions, and fall into the pockets.
// The table is a seven foot one, like in a bar: 20 long (x) and 10 wide (y), with its middle at 0, 0. One unit is about 10 cm.
// The numbers are those of real balls and cloth, from drdavepoolinfo.com (properties of pool equipment).
export const LONG = 10,
  WIDE = 5,
  R = 0.29, // size of a ball
  TOP_SPEED = 90, // the hardest shot, about 9 metres a second: a good break
  MOST_SPIN = 0.5; // further from the middle than this, in balls, and a real tip slips off
export const ROLL = 1.6; // how fast a rolling ball loses speed
const SLIDE = 19.5, // the same while it slides over the cloth
  TWIRL = 2.9, // how fast side spin dies
  BALL_BOUNCE = 0.95,
  RAIL_GRIP = 0.35,
  NOSE = 0.2, // the edge of the cushion is a little higher than the middle of the ball, in balls
  METRE = 0.1;

// Where the balls fall: x, y and size of the hole. The mouth in front of it is made by the cushions.
export const POCKETS = [-1, 1].flatMap(sy => [
  ...[-1, 1].map(sx => [sx * (LONG + 0.28), sy * (WIDE + 0.28), 0.62]),
  [0, sy * (WIDE + 0.62), 0.6],
]);
const CORNER = 0.97, // from the corner to the end of the cushion
  SIDE = 0.76, // half the mouth of a side pocket
  turned = (deg, len) => [Math.cos((deg * Math.PI) / 180) * len, Math.sin((deg * Math.PI) / 180) * len],
  [CX, CY] = turned(38, 0.9), // how the cushion turns into a corner pocket
  [SX, SY] = turned(76, 0.6); // and into a side pocket
// Each cushion as four points: deep in one pocket, its two ends on the table, deep in the other pocket.
export const CUSHIONS = [-1, 1].flatMap(s => [
  ...[-1, 1].map(t => [
    [t * (LONG - CORNER + CX), s * (WIDE + CY)],
    [t * (LONG - CORNER), s * WIDE],
    [t * SIDE, s * WIDE],
    [t * (SIDE - SX), s * (WIDE + SY)],
  ]),
  [
    [s * (LONG + CY), -(WIDE - CORNER + CX)],
    [s * LONG, -(WIDE - CORNER)],
    [s * LONG, WIDE - CORNER],
    [s * (LONG + CY), WIDE - CORNER + CX],
  ],
]);
const WALLS = CUSHIONS.flatMap(c => [0, 1, 2].map(i => [...c[i], ...c[i + 1]]));

// vx, vy: how fast it moves. rx, ry: how fast it turns forwards, as the speed at which it would roll.
// side: how fast it turns around itself like a top, positive from x to y.
export const makeBall = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, rx: 0, ry: 0, side: 0, in: false });
export const goes = b => !b.in && !!(b.vx || b.vy || b.rx || b.ry);
export const moving = balls => balls.some(goes);
export const speedOf = power => 2 + (TOP_SPEED - 2) * Math.max(0, Math.min(1, power)) ** 2;
export const powerOf = speed => Math.max(0, Math.min(1, (speed - 2) / (TOP_SPEED - 2))) ** 0.5;

// Hits a ball. right and up: where the tip touches it, from -1 to 1. Up follows, down draws, left and right are English.
export function strike(b, angle, power, right = 0, up = 0) {
  const v = speedOf(power),
    far = Math.max(1, Math.hypot(right, up)),
    dx = Math.cos(angle),
    dy = Math.sin(angle),
    roll = 2.5 * MOST_SPIN * (up / far) * v;
  Object.assign(b, {
    vx: dx * v,
    vy: dy * v,
    rx: dx * roll,
    ry: dy * roll,
    side: -2.5 * MOST_SPIN * (right / far) * v,
  });
}

// The cloth: a ball slides until its spin fits its speed, then it rolls. This is what makes draw come back.
function cloth(b, h) {
  const ux = b.vx - b.rx,
    uy = b.vy - b.ry,
    slip = Math.hypot(ux, uy),
    cut = 3.5 * SLIDE * h;
  if (slip > cut) {
    const k = (SLIDE * h) / slip;
    b.vx -= ux * k;
    b.vy -= uy * k;
    b.rx += 2.5 * ux * k;
    b.ry += 2.5 * uy * k;
  } else {
    const vx = b.vx - (2 / 7) * ux,
      vy = b.vy - (2 / 7) * uy,
      v = Math.hypot(vx, vy),
      k = v > ROLL * h ? 1 - (ROLL * h) / v : 0;
    b.vx = b.rx = vx * k;
    b.vy = b.ry = vy * k;
  }
  b.side -= Math.sign(b.side) * Math.min(Math.abs(b.side), TWIRL * h);
}
// The ball touches a cushion that lies in the direction nx, ny.
function rail(b, nx, ny) {
  const into = b.vx * nx + b.vy * ny,
    bounce = Math.max(0.6, 0.86 - into * 0.004), // a hard shot sinks deeper into the rubber
    push = into * (1 + bounce),
    tx = -ny,
    ty = nx,
    along = b.vx * tx + b.vy * ty + b.side, // how the skin of the ball slides over the rubber
    down = b.rx * nx + b.ry * ny,
    rub = Math.hypot(along, down),
    grip = rub ? Math.min(RAIL_GRIP * push, rub / 3.5) / rub : 0,
    roll = 2.5 * (down * grip + NOSE * push);
  b.vx -= push * nx + along * grip * tx;
  b.vy -= push * ny + along * grip * ty;
  b.side -= 2.5 * along * grip;
  b.rx -= roll * nx;
  b.ry -= roll * ny;
  return into;
}
// Ball a runs into ball b, which lies in the direction nx, ny. A little friction gives throw, and passes spin on.
function kiss(a, b, nx, ny) {
  const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny,
    push = (v * (1 + BALL_BOUNCE)) / 2,
    tx = -ny,
    ty = nx,
    along = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty + a.side + b.side,
    down = (a.rx + b.rx) * nx + (a.ry + b.ry) * ny,
    rub = Math.hypot(along, down),
    grip = rub ? Math.min((0.01 + 0.108 * Math.exp(-1.088 * rub * METRE)) * push, rub / 7) / rub : 0;
  a.vx -= push * nx + along * grip * tx;
  a.vy -= push * ny + along * grip * ty;
  b.vx += push * nx + along * grip * tx;
  b.vy += push * ny + along * grip * ty;
  a.side -= 2.5 * along * grip;
  b.side -= 2.5 * along * grip;
  for (const o of [a, b]) {
    o.rx -= 2.5 * down * grip * nx;
    o.ry -= 2.5 * down * grip * ny;
  }
  return v;
}

// One short moment. hit(kind, ball, other or strength, strength) hears of everything that touches,
// at the moment when it touches.
export function step(balls, hit) {
  let top = 0;
  for (const b of balls) if (!b.in) top = Math.max(top, Math.abs(b.vx) + Math.abs(b.vy));
  const h = Math.min(1 / 200, 0.2 / (top || 1));
  for (const b of balls) {
    if (!goes(b)) continue;
    cloth(b, h);
    b.x += b.vx * h;
    b.y += b.vy * h;
    if (Math.abs(b.x) < LONG - R - 0.02 && Math.abs(b.y) < WIDE - R - 0.02) continue;
    if (
      POCKETS.some(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r) ||
      Math.abs(b.x) > LONG + 1 ||
      Math.abs(b.y) > WIDE + 1
    ) {
      hit('pocket', b, Math.hypot(b.vx, b.vy) / TOP_SPEED);
      Object.assign(b, { in: true, vx: 0, vy: 0, rx: 0, ry: 0, side: 0 });
      continue;
    }
    for (const [x1, y1, x2, y2] of WALLS) {
      const wx = x2 - x1,
        wy = y2 - y1,
        k = Math.max(0, Math.min(1, ((b.x - x1) * wx + (b.y - y1) * wy) / (wx * wx + wy * wy))),
        dx = x1 + wx * k - b.x,
        dy = y1 + wy * k - b.y,
        d = Math.hypot(dx, dy);
      if (d >= R || !d) continue;
      const nx = dx / d,
        ny = dy / d,
        into = b.vx * nx + b.vy * ny;
      if (into > 0) hit('rail', b, rail(b, nx, ny) / TOP_SPEED);
      b.x -= nx * (R - d);
      b.y -= ny * (R - d);
    }
  }
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    if (a.in) continue;
    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j];
      let dx = b.x - a.x,
        dy = b.y - a.y,
        d = dx * dx + dy * dy;
      if (b.in || d >= 4 * R * R || !d) continue;
      const vx = a.vx - b.vx,
        vy = a.vy - b.vy,
        close = vx * dx + vy * dy,
        fast = vx * vx + vy * vy;
      if (close > 0) {
        // They touched a little earlier. Go back to that moment, or the angle would be wrong.
        const back = Math.min(h, (-close + Math.sqrt(close * close + fast * (4 * R * R - d))) / fast);
        for (const o of [a, b]) {
          o.x -= o.vx * back;
          o.y -= o.vy * back;
        }
        dx = b.x - a.x;
        dy = b.y - a.y;
        d = Math.hypot(dx, dy);
        const v = kiss(a, b, dx / d, dy / d);
        hit('ball', a, b, v / TOP_SPEED);
        for (const o of [a, b]) {
          o.x += o.vx * back;
          o.y += o.vy * back;
        }
        dx = b.x - a.x;
        dy = b.y - a.y;
      }
      d = Math.hypot(dx, dy);
      const over = (2 * R - d) / 2;
      if (over <= 0 || !d) continue;
      a.x -= (dx / d) * over;
      a.y -= (dy / d) * over;
      b.x += (dx / d) * over;
      b.y += (dy / d) * over;
    }
  }
  return h;
}
