// The two-bedroom flat in the quartier: the first home with real rooms. The ground floor of a small family compound.
// LAYOUT is an entry of OFFICES (world.js), makeShell builds the walls and floors, and addItems adds the furniture.
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';
import { onTop } from './setup.js';
import { Surface, bricks, chance, glows, mix, soft } from './surface.js';

const W = 11,
  D = 8.6, // the gate of the compound
  BACK = -3.4,
  WALL = 2.7,
  MID = 1, // between the back rooms and the front rooms
  FRONT = 5.05, // the front of the house, where the veranda begins
  YARD = 6.65, // where the veranda ends
  HALL = [4.2, 6.25], // the hall and the bathroom behind it, from x to x
  BATH = -0.55, // the front of the bathroom
  LOW = 0.95, // walls between the rooms
  EDGE = 0.55, // walls at the front and the right
  GATE = 5.3,
  CLAUSTRA = { z0: 2, z1: 4.7, y0: 1.32, y1: 2.4 }; // the pierced blocks in the brick wall

export const LAYOUT = {
  area: 'quartier',
  shell: makeShell,
  estate: true, // brings its own low walls
  desksWhenHired: true,
  w: W,
  d: D,
  z0: BACK,
  view: [5.75, 0.25, 3.05, 14.1],
  doorX: GATE,
  bike: [8.6, 7.95, 0],
  models: {
    bed: 'flatBed',
    bed2: 'flatNetBed',
    kitchen: 'flatKitchen',
    fridge: 'flatFridge',
    coffee: 'flatCoffee',
    coffee2: 'flatEspresso',
    arcade: 'flatTv',
    arcade2: 'flatBigTv',
    phone: 'flatPhone',
    desk: 'flatDesk',
    desk2: 'flatBigDesk',
    staffdesk: 'flatTeamDesk',
    chair: 'flatChair',
    chair2: 'flatChair',
    oldSofa: 'flatOldSofa',
    sofa: 'flatSofa',
    door: 'flatGate',
  },
  sofa: [2, 1.58, 0],
  items: [
    ['bed', 1.6, -2.28, 0],
    ['flatWardrobe', 3.55, -3.1, 0],
    ['flatRocker', 0.75, -0.25, 0.6],
    ['flatBath', 5.22, -2.85, 0],
    ['desk', 7.35, -2.98, 0],
    ['flatPalm', 10.45, -2.95, 0],
    ['flatPoufs', 8.1, -0.55, 0],
    ['flatLamp', 0.45, 1.5, 0],
    ['phone', 3.6, 1.3, 0],
    ['arcade', 0.42, 3.35, 1],
    ['flatTable', 2.35, 3.2, 0],
    ['flatArmchair', 3.75, 3.75, 3.45],
    ['flatPalm', 0.5, 4.6, 0],
    ['fridge', 6.75, 1.42, 0],
    ['kitchen', 9.1, 1.42, 0],
    ['flatDining', 9.3, 3.5, 0],
    ['coffee', 6.68, 4.35, 1],
    ['flatBench', 2.1, 5.55, 0],
    ['flatPots', 0.45, 5.55, 0],
    ['flatPots', 4.05, 5.5, 0],
    ['flatJar', 7, 5.5, 0],
    ['flatPots', 10.4, 5.6, 0],
    ['flatWash', 8.95, 7.05, 0],
    ['flatPapaya', 0.65, 7.75, 0],
    ['flatCans', 10.35, 7.85, 0],
    ['flatGarden', 2.7, 7.6, 0],
  ],
  // Lies on the floor or hangs, so nobody walks around it
  lamps: [
    ['flatBedRug', 2.9, -0.65],
    ['flatRug', 2.35, 3.2],
    ['flatOfficeRug', 8.35, -0.75],
    ['shoes', 5, 0.72],
  ],
  hang: [
    ['flatIdeas', 7.35, 1.28],
    ['flatBoard', 9.2, 1.2],
    ['flatMirror', -2.75, 1.25, 'left'],
    ['flatHats', 1.5, 1.45, 'left'],
  ],
  art: [
    [1.6, 1.85],
    [10.43, 1.8],
  ],
  desks: [
    [9.1, -3, 0],
    [10.48, -1.8, 3],
    [10.48, -0.45, 3],
  ],
  // Walls you cannot walk through: x0, z0, x1, z1
  blocks: [
    [HALL[0] - 0.1, BACK, HALL[0] + 0.1, -0.4], // bedroom and bathroom
    [HALL[1] - 0.1, BACK, HALL[1] + 0.1, -0.4], // bathroom and office
    [0, MID - 0.1, HALL[0] + 0.1, MID + 0.1],
    [HALL[1] - 0.1, MID - 0.1, W, MID + 0.1],
    [HALL[0], BATH - 0.1, 4.65, BATH + 0.1],
    [5.85, BATH - 0.1, HALL[1], BATH + 0.1],
    [HALL[1] - 0.1, MID, HALL[1] + 0.1, 2.1],
    [HALL[1] - 0.1, 3.75, HALL[1] + 0.1, FRONT],
    [0, FRONT - 0.1, 4.6, FRONT + 0.1],
    [6, FRONT - 0.1, W, FRONT + 0.1],
    [0, YARD - 0.1, 4.55, YARD + 0.1],
    [6.45, YARD - 0.1, W, YARD + 0.1],
    [0, D - 0.15, GATE - 0.6, D + 0.1],
    [GATE + 0.6, D - 0.15, W, D + 0.1],
  ],
  bulbs: [
    [3.3, 2.3, 2.9, 13, 8.5],
    [8.3, 2.3, -1, 11, 7.5],
  ],
  machines: [
    [7.45, 2.75],
    [1.45, 4.3],
  ], // the open rig, then the servers, see addMachines in world.js
};

const CREAM = '#f6e9d2',
  WHITE = '#f8f4ec',
  WOOD = '#a4683a',
  DARK = '#5f3a24',
  RATTAN = '#d6a563',
  RATTAN2 = '#b98547',
  CLAY = '#b8583a',
  GREEN = '#2f5f4b',
  OCHRE = '#dd9f3f',
  RED = '#c63f2e',
  BLUE = '#28508c',
  INK = '#2a2730',
  STEEL = '#c2c7ce',
  LEAF = '#3f8f4c',
  LEAF2 = '#74b45c',
  LAMP = '#ffe2a0',
  FLAT = { r: 0 },
  TURN = Math.PI / 4;
let tools; // what art.js gives to addItems

/* ---- floors and painted walls ---- */
// A square that stands on its corner
function gem(s, u, v, r, color, lift) {
  const c = new THREE.Color(color);
  for (const [a, b] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [1, 0],
    [-1, 0],
    [0, -1],
  ])
    s.corner(u + a * r, v + b * r, lift, c);
}

// Pieces lie on top of each other: a tile, a square on it, a smaller square on that. Drawn from the top down,
// the graphics chip skips what is covered, and an old laptop draws the room faster.
function topFirst(s) {
  for (const key of ['pos', 'col']) {
    const from = s[key],
      out = [];
    for (let i = from.length - 9; i >= 0; i -= 9) out.push(...from.slice(i, i + 9));
    s[key] = out;
  }
  return s.mesh();
}

function floors() {
  const s = new Surface(
      (u, v, lift) => [u, lift, -v],
      () => 1,
    ),
    slab = (x0, z0, x1, z1, color, y) => s.quad(x0, -z1, x1, -z0, color, y),
    dot = (x, z, r, color, y) => gem(s, x, -z, r, color, y);
  slab(-0.2, BACK - 0.2, W + 0.2, D + 0.05, 0x8f6a50, -0.012);

  // Bedroom: dark boards
  const n = 15,
    board = (MID - BACK) / n;
  for (let j = 0; j < n; j++)
    for (let i = -1; i < 3; i++) {
      const a = Math.max(0, i * 1.7 + (j % 3) * 0.55),
        b = Math.min(HALL[0], i * 1.7 + (j % 3) * 0.55 + 1.688),
        z = BACK + j * board;
      if (b > a) slab(a, z, b, z + board - 0.012, mix(0x86502d, 0xa3683d, chance(i, j)), 0.002);
    }

  // Bathroom: small sea-green tiles
  for (let x = HALL[0]; x < HALL[1] - 0.05; x += 0.205)
    for (let z = BACK; z < BATH - 0.05; z += 0.204)
      slab(x + 0.006, z + 0.006, x + 0.199, z + 0.198, mix(0x7fb5a8, 0xb9d9cc, chance(x, z)), 0.002);

  // Office: light parquet, laid in turned squares
  const q = 0.58;
  for (let i = 0; i * q < W - HALL[1]; i++)
    for (let j = 0; j * q < MID - BACK; j++)
      for (let p = 0; p < 4; p++) {
        const x = HALL[1] + i * q,
          z = BACK + j * q,
          lie = (i + j) % 2,
          a = (p * q) / 4,
          b = a + q / 4 - 0.008,
          x0 = x + (lie ? 0 : a),
          z0 = z + (lie ? a : 0),
          x1 = Math.min(W, x + (lie ? q - 0.008 : b)),
          z1 = Math.min(MID, z + (lie ? b : q - 0.008));
        if (x1 > x0 && z1 > z0) slab(x0, z0, x1, z1, mix(0xd0a068, 0xe2ba84, chance(i * 4 + p, j)), 0.002);
      }

  // Hall and sitting room: terrazzo, with thin brass lines
  for (const [x0, z0, x1, z1, chips] of [
    [0, MID, HALL[1], FRONT, 460],
    [HALL[0], BATH, HALL[1], MID, 66],
  ]) {
    slab(x0, z0, x1, z1, 0xd9c3a3, 0.001);
    for (let i = 0; i < chips; i++) {
      const x = x0 + 0.05 + chance(i, x0 + 1) * (x1 - x0 - 0.1),
        z = z0 + 0.05 + chance(i, x0 + 2) * (z1 - z0 - 0.1);
      dot(x, z, 0.018 + chance(i, 5) * 0.03, [0xb8583a, 0x4d7a66, 0xd29a45, 0x8d7663, 0xfaf3e6][i % 5], 0.003);
    }
  }
  for (let x = 1.55; x < HALL[1]; x += 1.55) slab(x, MID, x + 0.014, FRONT, 0xb58a4c, 0.004);
  for (const z of [2.35, 3.7]) slab(0, z, HALL[1], z + 0.014, 0xb58a4c, 0.004);

  // Kitchen: patterned cement tiles
  const t = 0.455;
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 9; j++) {
      const x = HALL[1] + (i + 0.5) * t,
        z = MID + (j + 0.5) * t;
      if (x > W || z > FRONT) continue;
      slab(x - t / 2 + 0.004, z - t / 2 + 0.004, x + t / 2 - 0.004, z + t / 2 - 0.004, 0xf0e3c8, 0.002);
      dot(x, z, t * 0.42, (i + j) % 2 ? 0x4d7c84 : 0x5a8a74, 0.003);
      dot(x, z, t * 0.25, 0xf0e3c8, 0.004);
      dot(x, z, t * 0.14, 0xcf8436, 0.005);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) dot(x + a * t * 0.36, z + b * t * 0.36, t * 0.1, 0xb8583a, 0.004);
    }

  // Veranda: red polished cement. Yard: swept earth, with stones to the gate.
  for (let x = 0; x < W - 0.1; x += 1.1)
    for (const z of [FRONT, FRONT + 0.8])
      slab(x + 0.008, z, x + 1.092, z + 0.792, mix(0xa84a33, 0xb75a3f, chance(x, z)), 0.002);
  s.sheet(0, -D, W, -YARD, (i, j) => mix(0xc79566, 0xd4a677, chance(i, j)), 0.001, 0.55);
  for (let i = 0; i < 3; i++)
    slab(
      GATE - 0.5,
      YARD + 0.14 + i * 0.6,
      GATE + 0.5,
      YARD + 0.62 + i * 0.6,
      mix(0xb9ab98, 0xcabda9, chance(i)),
      0.004,
    );
  return topFirst(s);
}

// Slim light bricks with a pattern of darker ones, and a hole for the pierced blocks.
function brickWall() {
  const H = 0.12,
    L = 0.27,
    s = new Surface(
      (u, v, lift) => [lift, v, FRONT - u],
      (u, v) => soft(v, 0.7) * soft(FRONT - MID - u, 0.9),
    ),
    len = FRONT - MID,
    { z0, z1, y0, y1 } = CLAUSTRA,
    hole = [FRONT - z1, y0, FRONT - z0, y1];
  bricks(s, 0, 0, len, WALL, { colors: [0xc9683f, 0xe39461], mortar: 0xe2c7a2, h: H, w: L, holes: [hole] });
  // Two zigzags. Every row lies half a brick further, so a zigzag climbs half a brick per row.
  const TOP = 5; // rows from the bottom of a zigzag to its top
  for (const [row, a, b] of [
    [3, 0x7d3324, 0x96452f],
    [5, 0xf0d3a4, 0xe6c08c],
  ])
    for (let n = 0; n <= len / (L / 2); n++) {
      const j = row + Math.abs(((n + TOP) % (TOP * 2)) - TOP),
        u0 = Math.max(0, n * (L / 2) - L / 2 + 0.012),
        u1 = Math.min(len, n * (L / 2) + L / 2 - 0.012);
      s.quad(u0, j * H + 0.012, u1, (j + 1) * H - 0.012, mix(a, b, chance(n, row)), 0.008);
    }
  return topFirst(s);
}

function paintedWalls() {
  const back = new Surface(
      (u, v, lift) => [u, v, BACK + lift],
      (u, v) => soft(v, 0.7),
    ),
    left = new Surface(
      (u, v, lift) => [lift, v, MID - u],
      (u, v) => soft(v, 0.7) * soft(MID - BACK - u, 0.9),
    ),
    low = new Surface(
      (u, v, lift) => [u, v, D + 0.06 + lift],
      () => 1,
    );
  // Bedroom: deep green, with a hand-painted band. The left wall is cream above.
  back.sheet(0, 0, HALL[0], WALL, (i, j) => mix(0x2f6350, 0x346b57, chance(i, j)), 0.002);
  back.quad(0, 2.28, HALL[0], 2.5, 0xe7cf9f, 0.004);
  for (let i = 0; i < 16; i++) gem(back, 0.14 + i * 0.262, 2.39, 0.085, i % 2 ? 0xb8583a : 0x2f6350, 0.006);
  left.sheet(0, 0, MID - BACK, 0.95, (i, j) => mix(0x2f6350, 0x346b57, chance(i, j)), 0.002);
  left.sheet(0, 0.95, MID - BACK, WALL, (i, j) => mix(0xeed9b3, 0xf3e1c0, chance(i, j)), 0.002);
  left.quad(0, 0.93, MID - BACK, 0.98, 0xc98a45, 0.005);
  // Bathroom tiles
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 13; j++)
      back.quad(
        HALL[0] + i * 0.205 + 0.005,
        j * 0.2077 + 0.005,
        HALL[0] + (i + 1) * 0.205 - 0.005,
        (j + 1) * 0.2077 - 0.005,
        j === 7 ? 0xd9963f : mix(0x8cc0b2, 0xc4e0d5, chance(i, j)),
        0.003,
      );
  // Office: warm ochre, cream below
  back.sheet(HALL[1], 0, W, 0.95, (i, j) => mix(0xf0dfc0, 0xf4e6cb, chance(i, j)), 0.002);
  back.sheet(HALL[1], 0.95, W, WALL, (i, j) => mix(0xd9943a, 0xdf9d45, chance(i, j)), 0.002);
  back.quad(HALL[1], 0.93, W, 0.98, 0x8f5230, 0.005);
  // The wall to the street
  for (const [a, b] of [
    [0, GATE - 0.62],
    [GATE + 0.62, W],
  ])
    bricks(low, a, 0, b, 0.6, { colors: [0xc06340, 0xdb8a5a], mortar: 0xd9bd97, h: 0.15, w: 0.36 });
  return [back, left, low].map(topFirst);
}

function makeShell(o, low, glass) {
  const g = new THREE.Group(),
    k = new tools.Kit(),
    lit = new tools.Kit(), // always bright
    panes = new tools.Kit(), // the sky in the window
    light = [],
    // from one corner to the other
    box = (kit, x0, y0, z0, x1, y1, z1, c) =>
      kit.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, c, FLAT),
    wall = (...a) => box(k, ...a),
    // A low wall with a wooden cap. alongX tells which way it runs.
    lowWall = (alongX, at, from, to, h, c = CREAM) => {
      const [x0, z0, x1, z1] = alongX ? [from, at - 0.07, to, at + 0.07] : [at - 0.07, from, at + 0.07, to];
      wall(x0, 0, z0, x1, h, z1, c);
      wall(x0 - 0.025, h, z0 - 0.025, x1 + 0.025, h + 0.05, z1 + 0.025, DARK);
    },
    // Pierced blocks: a grid, and a diamond in every hole. at(u, v, out) gives the place, from u0, v0 to u1, v1.
    pierced = (at, turn, u0, v0, u1, v1, c = '#ecd9b6') => {
      const nu = Math.round((u1 - u0) / 0.3),
        nv = Math.round((v1 - v0) / 0.3),
        w = (u1 - u0) / nu,
        h = (v1 - v0) / nv,
        bar = (len, high, u, v, tilt = 0) => {
          const [x, y, z] = at(u, v);
          k.box(
            len,
            high,
            tilt ? 0.08 : 0.12,
            x,
            y - high / 2,
            z,
            c,
            tilt ? { r: 0, ry: turn, rz: tilt } : { r: 0, ry: turn },
          );
        };
      for (let i = 0; i <= nu; i++) bar(0.035, v1 - v0, u0 + i * w, (v0 + v1) / 2);
      for (let j = 0; j <= nv; j++) bar(u1 - u0, 0.035, (u0 + u1) / 2, v0 + j * h);
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++)
          for (const a of [-1, 1])
            for (const b of [-1, 1])
              bar(w * 0.68, 0.028, u0 + (i + 0.5 + a * 0.25) * w, v0 + (j + 0.5 + b * 0.25) * h, -a * b * TURN);
    },
    // A lamp on the wall, in a small basket
    lamp = (x, y, z, side) => {
      const left = side === 'left';
      k.box(
        left ? 0.1 : 0.14,
        0.04,
        left ? 0.14 : 0.1,
        x + (left ? 0.05 : 0),
        y - 0.13,
        z + (left ? 0 : 0.05),
        RATTAN2,
        FLAT,
      );
      k.box(
        left ? 0.1 : 0.14,
        0.03,
        left ? 0.14 : 0.1,
        x + (left ? 0.05 : 0),
        y + 0.11,
        z + (left ? 0 : 0.05),
        RATTAN2,
        FLAT,
      );
      lit.box(0.08, 0.2, 0.08, x + (left ? 0.055 : 0), y - 0.09, z + (left ? 0 : 0.055), LAMP, FLAT);
      light.push([x + (left ? 0.014 : 0), y, z + (left ? 0 : 0.014), 0.55, 0.75, side, 0.7]);
    };

  /* the back and the left wall, with a tin roof behind them */
  wall(-0.2, 0, BACK - 0.2, W + 0.12, WALL, BACK, CREAM);
  const { z0, z1, y0, y1 } = CLAUSTRA;
  wall(-0.2, 0, BACK, 0, WALL, z0, CREAM);
  wall(-0.2, 0, z1, 0, WALL, FRONT + 0.07, CREAM);
  wall(-0.2, 0, z0, 0, y0, z1, CREAM);
  wall(-0.2, y1, z0, 0, WALL, z1, CREAM);
  wall(-0.26, WALL, BACK - 0.26, W + 0.16, WALL + 0.08, BACK + 0.05, DARK);
  wall(-0.26, WALL, BACK, 0.05, WALL + 0.08, FRONT + 0.12, DARK);
  for (let i = 0; i < 38; i++) {
    const c = mix(0xa8563c, 0xc27a55, chance(i, 3));
    k.box(0.27, 0.03, 0.62, -0.3 + i * 0.306, WALL + (i % 2) * 0.03, BACK - 0.52, c, { r: 0, rx: -0.22 });
  }

  /* walls between the rooms: high at the back, low where you look in */
  for (const x of HALL) {
    wall(x - 0.07, 0, BACK, x + 0.07, WALL, BACK + 0.35, CREAM);
    wall(x - 0.07, 0, BACK + 0.35, x + 0.07, 1.8, BACK + 0.7, CREAM);
    wall(x - 0.095, 1.8, BACK + 0.35, x + 0.095, 1.85, BACK + 0.725, DARK);
    lowWall(false, x, BACK + 0.7, -0.42, LOW);
  }
  lowWall(true, MID, 0, HALL[0] + 0.07, LOW);
  lowWall(true, MID, HALL[1] - 0.07, W, LOW);
  lowWall(false, HALL[0], 0.78, MID, LOW);
  lowWall(false, HALL[1], 0.78, MID, LOW);
  lowWall(true, BATH, HALL[0], 4.68, LOW);
  lowWall(true, BATH, 5.82, HALL[1], LOW);
  lowWall(false, HALL[1], MID, 2.12, LOW);
  lowWall(false, HALL[1], 3.78, FRONT, LOW);
  lowWall(true, FRONT, 0, 4.62, EDGE);
  lowWall(true, FRONT, 5.98, W, EDGE);
  lowWall(false, W, BACK, FRONT + 0.07, EDGE);
  wall(W + 0.07, 0, BACK, W + 0.085, 0.2, FRONT + 0.07, CLAY);

  // The front door is cut off like the walls, so that you see the sitting room. The bathroom has a curtain.
  for (const x of [4.65, 5.95]) wall(x - 0.06, 0, FRONT - 0.11, x + 0.06, 1.15, FRONT + 0.11, GREEN);
  for (const x of [4.7, 5.8]) wall(x - 0.05, 0, BATH - 0.09, x + 0.05, 1.95, BATH + 0.09, DARK);
  wall(4.65, 1.95, BATH - 0.09, 5.85, 2.04, BATH + 0.09, DARK);
  for (let i = 0; i < 5; i++)
    k.box(0.075, 1.75, 0.04, 4.79 + i * 0.07, 0.16, BATH + (i % 2) * 0.035, [RED, OCHRE, BLUE, OCHRE, RED][i], FLAT);
  wall(4.75, 1.88, BATH - 0.02, 5.75, 1.91, BATH + 0.02, INK);

  /* the window of the bedroom, with curtains of printed cloth */
  box(panes, 0.002, 1.1, -1.75, 0.02, 2.2, -0.55, '#ffffff');
  for (const z of [-1.75, -1.15, -0.55]) wall(0, 1.07, z - 0.035, 0.06, 2.23, z + 0.035, WHITE);
  for (const y of [1.07, 1.62, 2.17]) wall(0, y, -1.78, 0.05, y + 0.06, -0.52, WHITE);
  wall(0.03, 2.3, -2.15, 0.07, 2.34, -0.15, DARK);
  for (const z of [-2.05, -0.55])
    for (let i = 0; i < 5; i++) {
      wall(0.03, 0.85, z + i * 0.075, 0.09 + (i % 2) * 0.03, 2.3, z + 0.07 + i * 0.075, i % 2 ? '#e2792f' : OCHRE);
      if (i % 2)
        for (let j = 0; j < 6; j++)
          k.box(0.01, 0.07, 0.07, 0.123, 0.98 + j * 0.23, z + 0.035 + i * 0.075, BLUE, { r: 0, rx: TURN });
    }

  /* light through the pierced blocks */
  const zy = (u, v) => [-0.09, v, u];
  pierced(zy, Math.PI / 2, z0, y0, z1, y1);
  wall(-0.2, y0, z0, -0.17, y1, z1, '#5b6b4a'); // the garden behind, in the shade
  const spots = [];
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 4; j++) {
      // Every hole throws its diamond on the floor, slanting into the room
      const x = 0.85 + j * 0.34,
        z = z0 + i * 0.3 + j * 0.1,
        [n, e, t, w] = [
          [x + 0.03, z - 0.13],
          [x + 0.15, z + 0.045],
          [x - 0.03, z + 0.13],
          [x - 0.15, z - 0.045],
        ];
      if (z < FRONT - 0.3) for (const [px, pz] of [n, e, t, n, t, w]) spots.push(px, 0.034, pz);
    }
  const sunGeo = new THREE.BufferGeometry();
  sunGeo.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  const sunSpots = new THREE.Mesh(
    sunGeo,
    new THREE.MeshBasicMaterial({
      color: 0xffc27a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  /* lamps */
  lamp(2.95, 1.75, BACK, 'back');
  lamp(8.35, 2.2, BACK, 'back');
  lamp(5.2, 2.35, BACK, 'back');
  lamp(0, 1.9, 1.3, 'left');
  light.push(
    [1.7, 0.012, -1.6, 1.9, 1.8, 'floor', 0.4],
    [5.2, 0.012, -1.6, 0.9, 1, 'floor', 0.35],
    [8.4, 0.012, -1, 2.2, 1.8, 'floor', 0.45],
    [2.4, 0.012, 3, 2.3, 1.9, 'floor', 0.45],
    [8.8, 0.012, 3.1, 2.1, 1.8, 'floor', 0.45],
    [3.3, 0.012, 5.85, 3.2, 0.75, 'floor', 0.3],
    [7.7, 0.012, 5.85, 3.2, 0.75, 'floor', 0.3],
  );

  /* the veranda: brick pillars, pierced blocks between them, and a string of bulbs */
  const pillars = [0.02, 4.42, 6.62, W - 0.05];
  for (const x of pillars) {
    k.box(0.3, 0.82, 0.3, x, 0, YARD, CLAY, FLAT).box(0.36, 0.06, 0.36, x, 0.82, YARD, CREAM, FLAT);
    for (let i = 1; i < 6; i++) k.box(0.306, 0.014, 0.306, x, i * 0.137, YARD, '#dfc29b', FLAT);
  }
  const xy = (u, v) => [u, v, YARD];
  for (const [a, b] of [
    [pillars[0] + 0.15, pillars[1] - 0.15],
    [pillars[2] + 0.15, pillars[3] - 0.15],
  ]) {
    pierced(xy, 0, a, 0.03, b, 0.6);
    wall(a, 0.6, YARD - 0.09, b, 0.66, YARD + 0.09, CREAM);
  }
  for (const [x0, x1] of [
    [pillars[0], pillars[1]],
    [pillars[3], pillars[2]],
  ]) {
    k.box(0.07, 1.55, 0.07, x0, 0.88, YARD, DARK, FLAT).box(0.06, 1.05, 0.06, x1, 0.88, YARD, DARK, FLAT);
    const n = 8,
      p = j => [x0 + ((x1 - x0) * j) / n, 2.4 - (0.5 * j) / n - 0.3 * Math.sin((j / n) * Math.PI), YARD];
    for (let j = 1; j <= n; j++) {
      k.rod(p(j - 1), p(j), 0.008, INK, 3);
      if (j < n) lit.ball(0.085, 0.11, 0.085, p(j)[0], p(j)[1] - 0.07, YARD, LAMP, { seg: 7 });
    }
  }

  /* the wall of the compound */
  for (const [a, b] of [
    [0, GATE - 0.62],
    [GATE + 0.62, W],
  ]) {
    wall(a, 0, D - 0.09, b, 0.6, D + 0.055, CREAM);
    wall(a - 0.03, 0.6, D - 0.13, b + 0.03, 0.66, D + 0.11, DARK);
  }
  wall(-0.16, 0, FRONT + 0.07, -0.02, 0.6, D + 0.05, CREAM);
  wall(W - 0.02, 0, FRONT + 0.07, W + 0.12, 0.6, D + 0.05, CREAM);
  for (const x of [-0.09, W + 0.05]) wall(x - 0.11, 0.6, FRONT + 0.07, x + 0.11, 0.66, D + 0.11, DARK);

  const shine = glows(light),
    ground = floors();
  ground.renderOrder = 1; // last of the solid things, because so much stands on it
  g.add(
    ground,
    brickWall(),
    ...paintedWalls(),
    k.mesh(),
    lit.mesh(tools.glow, false),
    panes.mesh(glass, false),
    sunSpots,
    shine,
  );
  g.traverse(m => m.isMesh && (m.userData.own = true));
  g.userData.light = (sun, dark) => {
    shine.material.opacity = 0.12 + 0.75 * dark;
    sunSpots.material.opacity = 0.34 * (1 - dark);
  };
  return g;
}

/* ---- the things in the flat ---- */
addItems(kit => {
  tools = kit;
  const { Kit, glow } = kit,
    put = (G, k, info = {}) => (G.add(k.mesh()), info),
    // Printed cloth: rows of diamonds on a flat piece at height y
    print = (k, cx, y, cz, w, d, nx, nz, c1, c2) => {
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const x = cx + ((i + 0.5) / nx - 0.5) * w,
            z = cz + ((j + 0.5) / nz - 0.5) * d,
            r = Math.min(w / nx, d / nz) * 0.56;
          k.box(r, 0.004, r, x, y, z, c1, { r: 0, ry: TURN });
          k.box(r * 0.5, 0.004, r * 0.5, x, y + 0.003, z, c2, { r: 0, ry: TURN });
        }
    },
    cushion = (k, x, y, z, c, c2, ry = 0) => {
      k.box(0.36, 0.34, 0.12, x, y, z, c, { r: 0.05, ry, rx: -0.2 });
      k.box(0.17, 0.17, 0.03, x + Math.sin(ry) * 0.055, y + 0.1, z + 0.052, c2, { r: 0, ry, rx: -0.2, rz: TURN });
    },
    // A leaf that leans outwards. x and z are where it grows, y is the height of its middle.
    leaf = (k, x, y, z, a, len, wide, tilt, c) =>
      k.ball(
        wide,
        len,
        0.03,
        x + Math.cos(a) * len * 0.5 * Math.sin(tilt),
        y,
        z + Math.sin(a) * len * 0.5 * Math.sin(tilt),
        c,
        { ry: Math.PI / 2 - a, rx: tilt, seg: 7 },
      ),
    laptop = (G, k, x, y, z, lid = STEEL) => {
      k.box(0.36, 0.016, 0.25, x, y, z + 0.13, lid, FLAT).box(0.3, 0.004, 0.1, x, y + 0.016, z + 0.1, INK, FLAT);
      k.box(0.36, 0.25, 0.014, x, y, z - 0.03, lid, { r: 0, rx: -0.22 });
      const s = new Kit();
      s.box(0.33, 0.215, 0.004, x, y + 0.018, z - 0.02, '#1d2340', { r: 0, rx: -0.22 });
      for (let i = 0; i < 4; i++)
        s.box(
          0.08 + chance(i, x) * 0.12,
          0.018,
          0.004,
          x - 0.05,
          y + 0.06 + i * 0.04,
          z - 0.004 - i * 0.009,
          [OCHRE, '#8ec3e6', '#ef6a5a', CREAM][i],
          { r: 0, rx: -0.22 },
        );
      G.add(s.mesh(glow, false));
    },
    monitor = (G, k, x, y, z, w, h) => {
      k.box(w + 0.04, h + 0.04, 0.03, x, y, z, INK, FLAT).box(0.04, 0.14, 0.03, x, y - 0.12, z - 0.02, INK, FLAT);
      k.box(0.24, 0.012, 0.15, x, y - 0.12, z, INK, FLAT);
      const s = new Kit();
      s.box(w, h, 0.004, x, y + 0.02, z + 0.017, '#1d2340', FLAT);
      for (let i = 0; i < 5; i++)
        s.box(
          w * (0.18 + chance(i, w) * 0.3),
          h * 0.06,
          0.003,
          x - w * 0.2,
          y + 0.05 + i * h * 0.17,
          z + 0.021,
          [OCHRE, '#8ec3e6', '#ef6a5a', CREAM, LEAF2][i],
          FLAT,
        );
      for (let i = 0; i < 4; i++)
        s.box(w * 0.06, h * (0.2 + i * 0.15), 0.003, x + w * (0.12 + i * 0.09), y + 0.05, z + 0.021, '#49e0a0', FLAT);
      G.add(s.mesh(glow, false));
    },
    work = (z, from) => ({ work: { at: [0, 0, z], turn: Math.PI, from, play: 'type', seated: true } }),
    drink = { drink: { at: [-0.1, 0, 0.62], turn: Math.PI, from: [-0.1, 0, 0.75], play: 'drink' } },
    // Books that stand in a row, from x to the right
    row = (k, x, y, z, n, seed) => {
      for (let i = 0; i < n; i++) {
        const w = 0.03 + chance(seed, i) * 0.03;
        k.box(
          w,
          0.18 + chance(i, seed) * 0.07,
          0.16,
          x + w / 2,
          y,
          z,
          [RED, BLUE, OCHRE, GREEN, CREAM, INK][Math.floor(chance(seed + 3, i) * 6)],
          FLAT,
        );
        x += w + 0.003;
      }
    },
    // The mattress, the pillows and the cover of both beds. You sleep on the left.
    bedding = (G, k, c, c1, c2, band) => {
      k.box(1.46, 0.18, 1.96, 0, 0.24, 0.02, WHITE, { r: 0.05 });
      for (const x of [-0.36, 0.36]) k.ball(0.62, 0.16, 0.38, x, 0.46, -0.72, x < 0 ? '#ffffff' : CREAM, { n: 3 });
      const tidy = new Kit(),
        used = new Kit();
      tidy
        .box(1.53, 0.14, 1.36, 0, 0.32, 0.35, c, { r: 0.04 })
        .box(1.535, 0.145, 0.22, 0, 0.32, -0.3, band, { r: 0.04 });
      print(tidy, 0, 0.459, 0.42, 1.42, 1.16, 6, 5, c1, c2);
      used.box(1.52, 0.13, 1.36, 0.01, 0.31, 0.35, c, { r: 0.04 });
      print(used, 0.36, 0.439, 0.42, 0.7, 1.16, 3, 5, c1, c2);
      used.ball(0.86, 0.48, 1.32, -0.34, 0.5, 0.38, c, { n: 4, seg: 16 });
      used.ball(0.84, 0.44, 0.22, -0.34, 0.51, -0.18, band, { n: 4, seg: 12 });
      const flat = tidy.mesh(),
        full = used.mesh();
      full.visible = false;
      G.add(flat, full);
      return {
        spots: { sleep: { at: [-0.34, 0, 0], turn: 0, from: [1.25, 0, 0.75], play: 'sleep', height: 0.41 } },
        setInUse(s, on) {
          flat.visible = !on;
          full.visible = on;
        },
      };
    },
    bedside = (G, k) => {
      for (const x of [-1.02, 1.02]) {
        k.box(0.38, 0.36, 0.34, x, 0.06, -0.86, WOOD, FLAT).box(0.42, 0.03, 0.38, x, 0.42, -0.86, DARK, FLAT);
        k.box(0.3, 0.13, 0.01, x, 0.24, -0.685, RATTAN, FLAT);
      }
      const s = new Kit();
      k.cyl(0.07, 0.09, 0.14, 1.02, 0.45, -0.88, CLAY, { seg: 10 });
      s.cyl(0.08, 0.14, 0.18, 1.02, 0.6, -0.88, LAMP, { seg: 12 });
      G.add(s.mesh(glow, false));
      k.box(0.2, 0.035, 0.26, -1.02, 0.45, -0.86, BLUE, { r: 0, ry: 0.2 }).box(
        0.19,
        0.03,
        0.25,
        -1.02,
        0.485,
        -0.86,
        OCHRE,
        { r: 0, ry: -0.1 },
      );
      k.cyl(0.035, 0.03, 0.09, -1.1, 0.515, -0.8, WHITE, { seg: 8 });
    },
    // A clay pot with a bush of leaves
    pot = (k, x, z, s, c, c2, leaves = 9) => {
      k.cyl(0.17 * s, 0.12 * s, 0.3 * s, x, 0, z, c, { seg: 12 }).cyl(
        0.19 * s,
        0.19 * s,
        0.05 * s,
        x,
        0.29 * s,
        z,
        c2,
        { seg: 12 },
      );
      for (let i = 0; i < leaves; i++) {
        const a = i * 2.4;
        leaf(k, x, (0.5 + (i % 3) * 0.12) * s, z, a, 0.38 * s, 0.15 * s, 0.5 + (i % 3) * 0.2, i % 2 ? LEAF : LEAF2);
      }
    },
    television = (G, k, w, h, y) => {
      k.box(w + 0.06, h + 0.06, 0.05, 0, y, -0.06, INK, { r: 0.01 }).box(0.3, 0.02, 0.2, 0, y - 0.05, -0.05, INK, FLAT);
      k.box(0.06, 0.06, 0.04, 0, y - 0.04, -0.06, INK, FLAT);
      const s = new Kit(),
        z = -0.032;
      s.box(w, h, 0.004, 0, y + 0.03, z, '#2f8a55', FLAT); // a football game
      for (let i = 0; i < 3; i++) s.box(w / 7, h, 0.003, (i - 1) * (w / 3.5), y + 0.03, z + 0.003, '#369860', FLAT);
      s.box(0.008, h, 0.003, 0, y + 0.03, z + 0.006, WHITE, FLAT);
      for (let i = 0; i < 9; i++)
        s.box(
          0.03,
          0.05,
          0.003,
          (chance(i, 4) - 0.5) * w * 0.85,
          y + 0.06 + chance(i, 9) * h * 0.75,
          z + 0.007,
          i % 2 ? OCHRE : RED,
          FLAT,
        );
      s.box(w * 0.3, h * 0.1, 0.003, -w * 0.32, y + h * 0.88, z + 0.007, INK, FLAT);
      G.add(s.mesh(glow, false));
    },
    pads = (k, y, list) => {
      for (const [x, z, c] of list) {
        k.box(0.15, 0.035, 0.08, x, y, z, c, { r: 0.012, ry: 0.3 });
        for (const s of [-0.05, 0.05]) k.cyl(0.013, 0.013, 0.02, x + s, y + 0.035, z, WHITE, { seg: 6 });
      }
    },
    // The front of a piece of furniture, woven
    weave = (k, w, h, x, y, z) => {
      k.box(w, h, 0.02, x, y, z, RATTAN, FLAT);
      const n = Math.round(w / 0.09);
      for (let i = 0; i < n; i++)
        k.box(0.025, h - 0.02, 0.012, x - w / 2 + ((i + 0.5) * w) / n, y + 0.01, z + 0.01, RATTAN2, FLAT);
    },
    stove = (k, x, z) => {
      k.box(0.6, 0.05, 0.42, x, 0.91, z, STEEL, FLAT);
      for (const d of [-0.15, 0.15]) k.cyl(0.09, 0.09, 0.02, x + d, 0.96, z, INK, { seg: 10 });
    },
    // An enamel pot with a lid
    enamel = (k, x, y, z, r, h, c) => {
      k.cyl(r, r * 0.92, h, x, y, z, c, { seg: 14 }).cyl(r * 1.05, r * 1.05, 0.012, x, y + h, z, WHITE, { seg: 14 });
      k.cyl(r * 0.6, r, 0.03, x, y + h + 0.012, z, c, { seg: 14 }).ball(0.035, 0.03, 0.035, x, y + h + 0.05, z, INK, {
        seg: 6,
      });
    };

  return {
    /* ---- bedroom ---- */
    flatBed: {
      label: 'Double bed',
      size: [2.4, 1, 2.1],
      build(o, G) {
        const k = new Kit();
        k.box(1.52, 0.2, 2.02, 0, 0.06, 0, WOOD, FLAT).box(1.6, 0.95, 0.07, 0, 0, -1.02, DARK, FLAT);
        for (let i = 0; i < 6; i++)
          k.box(0.2, 0.4, 0.03, -0.62 + i * 0.248, 0.48, -0.98, i % 2 ? WOOD : '#b87a48', FLAT);
        bedside(G, k);
        const use = bedding(G, k, '#e2792f', BLUE, '#ffd873', CREAM);
        return put(G, k, use);
      },
    },
    // What you buy: a carved bed with a net against the mosquitoes.
    flatNetBed: {
      label: 'Bed with a net',
      size: [2.4, 1.9, 2.1],
      build(o, G) {
        const k = new Kit(),
          net = new Kit();
        k.box(1.56, 0.22, 2.04, 0, 0.05, 0, DARK, FLAT);
        // a sun of rattan behind the pillows
        k.box(1.6, 0.6, 0.05, 0, 0.05, -1.03, DARK, FLAT);
        for (let i = 0; i <= 12; i++) {
          const a = (i / 12) * Math.PI;
          k.rod([0, 0.62, -1], [Math.cos(a) * 0.78, 0.62 + Math.sin(a) * 0.78, -1], 0.022, i % 2 ? RATTAN : RATTAN2, 5);
          if (i) {
            const b = ((i - 1) / 12) * Math.PI;
            for (const r of [0.42, 0.78])
              k.rod(
                [Math.cos(a) * r, 0.62 + Math.sin(a) * r, -1],
                [Math.cos(b) * r, 0.62 + Math.sin(b) * r, -1],
                0.024,
                RATTAN2,
                5,
              );
          }
        }
        for (const x of [-0.78, 0.78]) for (const z of [-0.98, 1]) k.box(0.06, 1.85, 0.06, x, 0, z, DARK, FLAT);
        for (const z of [-0.98, 1]) k.box(1.6, 0.05, 0.05, 0, 1.82, z, DARK, FLAT);
        for (const x of [-0.78, 0.78]) k.box(0.05, 0.05, 2, x, 1.82, 0, DARK, FLAT);
        // the net: over the top, and tied at the four corners
        net.box(1.56, 0.01, 1.98, 0, 1.875, 0.01, WHITE, FLAT);
        for (const x of [-0.79, 0.79])
          for (const z of [-0.98, 1]) {
            const s = Math.sign(z);
            for (let i = 0; i < 4; i++)
              net
                .rod([x, 1.85, z - s * i * 0.16], [x, 1, z - s * 0.05], 0.035, WHITE, 5)
                .rod([x, 1, z - s * 0.05], [x, 0.25, z - s * i * 0.07], 0.035, WHITE, 5);
            k.box(0.1, 0.05, 0.12, x, 0.98, z - s * 0.05, OCHRE, FLAT);
          }
        const veil = net.mesh(
          new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false }),
          false,
        );
        veil.renderOrder = 3;
        G.add(veil);
        bedside(G, k);
        const use = bedding(G, k, BLUE, OCHRE, WHITE, WHITE);
        return put(G, k, use);
      },
    },
    flatWardrobe: {
      label: 'Wardrobe',
      size: [0.98, 1.95, 0.55],
      build(o, G) {
        const k = new Kit();
        k.box(0.98, 1.95, 0.03, 0, 0, -0.24, DARK, FLAT);
        for (const x of [-0.475, 0, 0.475]) k.box(0.035, 1.95, 0.5, x, 0, 0, WOOD, FLAT);
        for (const y of [0.05, 1.92]) k.box(1, 0.04, 0.54, 0, y, 0, WOOD, FLAT);
        // clothes on the left, a woven door on the right
        k.box(0.44, 0.02, 0.02, -0.24, 1.76, 0, STEEL, FLAT);
        [RED, WHITE, BLUE, OCHRE, GREEN, '#e2792f'].forEach((c, i) =>
          k.box(0.05, 0.72 + chance(i) * 0.2, 0.34, -0.42 + i * 0.07, 0.82 - chance(i) * 0.12, 0.02, c, FLAT),
        );
        for (let i = 0; i < 3; i++)
          k.box(0.36, 0.08, 0.32, -0.24, 0.1 + i * 0.085, 0.03, [CREAM, CLAY, '#7ea6b8'][i], FLAT);
        weave(k, 0.42, 1.76, 0.24, 0.11, 0.245);
        k.box(0.03, 0.2, 0.03, 0.08, 0.95, 0.275, DARK, FLAT);
        k.box(0.5, 0.24, 0.38, -0.12, 1.965, 0, '#7a4f32', { r: 0.02 }).box(
          0.04,
          0.245,
          0.385,
          -0.12,
          1.965,
          0.001,
          OCHRE,
          FLAT,
        ); // a suitcase
        return put(G, k);
      },
    },
    flatRocker: {
      label: 'Rocking chair',
      size: [0.6, 0.9, 0.75],
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.27, 0.27]) {
          k.rod([x, 0.03, 0.4], [x, 0.02, 0], 0.02, DARK).rod([x, 0.02, 0], [x, 0.06, -0.42], 0.02, DARK);
          k.rod([x, 0.03, 0.24], [x, 0.58, 0.22], 0.02, WOOD).rod([x, 0.03, -0.2], [x, 0.95, -0.36], 0.02, WOOD);
          k.box(0.06, 0.03, 0.55, x, 0.57, -0.02, WOOD, FLAT);
        }
        k.box(0.54, 0.05, 0.5, 0, 0.34, 0.01, RATTAN, FLAT);
        for (let i = 0; i < 5; i++)
          k.box(0.52, 0.055, 0.02, 0, 0.48 + i * 0.095, -0.275 - i * 0.017, i % 2 ? RATTAN : RATTAN2, FLAT);
        k.box(0.54, 0.07, 0.03, 0, 0.93, -0.355, WOOD, FLAT);
        k.box(0.42, 0.06, 0.4, 0, 0.39, 0.02, GREEN, { r: 0.025 });
        k.box(0.4, 0.6, 0.02, 0.08, 0.42, -0.235, OCHRE, { r: 0, rx: -0.17 }); // a cloth over the back
        for (let i = 0; i < 4; i++)
          k.box(0.4, 0.03, 0.022, 0.08, 0.47 + i * 0.14, -0.21 - i * 0.024, RED, { r: 0, rx: -0.17 });
        return put(G, k);
      },
    },
    flatBedRug: {
      label: 'Rug',
      size: [1.7, 0.02, 1],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(1.7, 0.01, 1, 0, 0.003, 0, '#e8d2a6', FLAT);
        for (let i = 0; i < 5; i++) k.box(0.07, 0.004, 1, -0.7 + i * 0.35, 0.012, 0, i % 2 ? CLAY : GREEN, FLAT);
        for (const x of [-0.88, 0.88])
          for (let i = 0; i < 9; i++) k.box(0.07, 0.006, 0.02, x, 0.003, -0.44 + i * 0.11, CREAM, FLAT);
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
    flatMirror: {
      label: 'Mirror',
      size: [0.6, 0.6, 0.04],
      flat: true,
      build(o, G) {
        const k = new Kit();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          k.rod(
            [Math.cos(a) * 0.2, 0.4 + Math.sin(a) * 0.2, 0.01],
            [Math.cos(a) * 0.34, 0.4 + Math.sin(a) * 0.34, 0.01],
            0.016,
            i % 2 ? RATTAN : RATTAN2,
            4,
          );
        }
        k.cyl(0.23, 0.23, 0.03, 0, 0.385, 0.015, DARK, { rx: Math.PI / 2, seg: 20 }).cyl(
          0.2,
          0.2,
          0.03,
          0,
          0.385,
          0.02,
          '#cfe4e6',
          { rx: Math.PI / 2, seg: 20 },
        );
        return put(G, k);
      },
    },

    /* ---- bathroom ---- */
    flatBath: {
      label: 'Bathroom',
      size: [1.85, 2.1, 0.95],
      flat: true,
      build(o, G) {
        const k = new Kit();
        // shower on the left, with a cloth curtain that is pulled aside
        k.box(0.8, 0.07, 0.9, -0.52, 0, -0.02, WHITE, FLAT).box(0.7, 0.005, 0.8, -0.52, 0.07, -0.02, '#a9cfc4', FLAT);
        k.rod([-0.52, 2, -0.52], [-0.52, 2.02, -0.25], 0.014, STEEL).cyl(0.1, 0.12, 0.03, -0.52, 1.98, -0.23, STEEL, {
          seg: 12,
        });
        k.box(0.03, 0.95, 0.03, -0.52, 1.05, -0.51, STEEL, FLAT).box(0.2, 0.05, 0.05, -0.52, 1.02, -0.49, STEEL, FLAT);
        k.rod([-0.9, 1.92, 0.42], [-0.1, 1.92, 0.42], 0.012, STEEL);
        for (let i = 0; i < 4; i++)
          k.box(0.05, 1.7, 0.04, -0.14 - i * 0.05, 0.2, 0.42 + (i % 2) * 0.03, i % 2 ? OCHRE : WHITE, FLAT);
        // basin
        k.box(0.42, 0.62, 0.34, 0.66, 0.1, -0.33, WOOD, FLAT).box(0.46, 0.1, 0.4, 0.66, 0.72, -0.32, WHITE, {
          r: 0.03,
        });
        k.box(0.32, 0.005, 0.24, 0.66, 0.819, -0.3, '#b9d3d6', FLAT).rod(
          [0.66, 0.82, -0.48],
          [0.66, 0.95, -0.4],
          0.013,
          STEEL,
        );
        k.box(0.42, 0.56, 0.02, 0.66, 1.15, -0.53, RATTAN2, FLAT).box(
          0.36,
          0.5,
          0.02,
          0.66,
          1.18,
          -0.522,
          '#cfe4e6',
          FLAT,
        );
        // toilet
        k.cyl(0.13, 0.15, 0.24, 0.14, 0, -0.1, '#ffffff', { seg: 12 }).ball(
          0.4,
          0.3,
          0.5,
          0.14,
          0.25,
          -0.05,
          '#ffffff',
          { n: 2.6 },
        );
        k.box(0.4, 0.035, 0.46, 0.14, 0.375, -0.04, GREEN, { r: 0.015 }).box(
          0.42,
          0.4,
          0.18,
          0.14,
          0.36,
          -0.36,
          '#ffffff',
          { r: 0.03 },
        );
        k.box(0.12, 0.1, 0.12, 0.06, 0.76, -0.36, WHITE, FLAT);
        // mat, bucket and cup
        k.box(0.62, 0.012, 0.42, 0.12, 0.004, 0.35, OCHRE, FLAT).box(0.5, 0.004, 0.3, 0.12, 0.016, 0.35, CREAM, FLAT);
        k.cyl(0.15, 0.11, 0.24, -0.62, 0.075, 0.12, BLUE, { seg: 12 }).cyl(
          0.135,
          0.135,
          0.004,
          -0.62,
          0.31,
          0.12,
          '#7cc4dd',
          { seg: 12 },
        );
        return put(G, k);
      },
    },

    /* ---- office ---- */
    flatDesk: {
      label: 'Your desk',
      size: [1.45, 1.2, 0.65],
      build(o, G) {
        const clutter = onTop(G),
          top = new Kit(),
          k = new Kit();
        // an old door on two trestles
        k.box(1.45, 0.045, 0.65, 0, 0.655, 0, WOOD, FLAT);
        for (const x of [-0.36, 0.36]) k.box(0.56, 0.003, 0.4, x, 0.7, 0, '#b87a48', FLAT);
        for (const x of [-0.52, 0.52])
          for (const z of [-0.25, 0.25])
            k.rod([x - 0.13, 0, z * 1.15], [x, 0.65, z * 0.8], 0.02, DARK, 5).rod(
              [x + 0.13, 0, z * 1.15],
              [x, 0.65, z * 0.8],
              0.02,
              DARK,
              5,
            );
        laptop(clutter, top, 0, 0.705, 0);
        [RED, GREEN, OCHRE].forEach((c, i) =>
          top.box(0.2, 0.035, 0.26, -0.5, 0.703 + i * 0.036, -0.1, c, { r: 0, ry: i * 0.12 }),
        );
        top.cyl(0.035, 0.03, 0.09, 0.35, 0.703, 0.12, WHITE, { seg: 10 });
        top.box(0.2, 0.008, 0.27, -0.42, 0.703, 0.16, WHITE, { r: 0, ry: 0.2 });
        top
          .cyl(0.07, 0.08, 0.02, 0.58, 0.7, -0.16, INK)
          .rod([0.58, 0.72, -0.16], [0.62, 1.02, -0.2], 0.01, INK)
          .rod([0.62, 1.02, -0.2], [0.44, 1.12, -0.1], 0.01, INK);
        top.cyl(0.03, 0.08, 0.1, 0.42, 1.04, -0.08, RED, { rz: -0.3 });
        const s = new Kit();
        s.ball(0.08, 0.05, 0.08, 0.41, 1.03, -0.075, LAMP, { seg: 8 });
        clutter.add(s.mesh(glow, false));
        clutter.add(top.mesh());
        return put(G, k, { desk: { w: 1.45, d: 0.65, y: 0.703 }, spots: work(0.62, [0.8, 0, 0.75]) });
      },
    },
    flatBigDesk: {
      label: 'Your new desk',
      size: [1.5, 1.25, 0.7],
      build(o, G) {
        const clutter = onTop(G),
          top = new Kit(),
          k = new Kit();
        k.box(1.5, 0.05, 0.7, 0, 0.65, 0, DARK, { r: 0.012 });
        k.box(0.42, 0.62, 0.6, 0.5, 0.03, 0, WOOD, FLAT).box(0.05, 0.65, 0.6, -0.7, 0, 0, WOOD, FLAT);
        for (let i = 0; i < 3; i++) weave(k, 0.36, 0.17, 0.5, 0.07 + i * 0.195, 0.3);
        monitor(clutter, top, -0.12, 0.82, -0.2, 0.78, 0.42);
        laptop(clutter, top, 0.52, 0.7, -0.06, '#4a4d57');
        top
          .box(0.42, 0.015, 0.14, -0.14, 0.7, 0.16, WHITE, FLAT)
          .ball(0.06, 0.035, 0.09, 0.16, 0.712, 0.17, INK, { seg: 8 });
        top.cyl(0.035, 0.03, 0.09, -0.6, 0.7, 0.15, OCHRE, { seg: 10 });
        top.cyl(0.06, 0.045, 0.1, -0.62, 0.7, -0.18, CLAY, { seg: 10 });
        for (let i = 0; i < 5; i++) leaf(top, -0.62, 0.88, -0.18, i * 1.26, 0.18, 0.07, 0.5, i % 2 ? LEAF : LEAF2);
        clutter.add(top.mesh());
        return put(G, k, { desk: { w: 1.5, d: 0.7, y: 0.7 }, spots: work(0.64, [0.85, 0, 0.8]) });
      },
    },
    flatTeamDesk: {
      label: 'Desk',
      size: [1.12, 1, 0.6],
      build(o, G) {
        const k = new Kit();
        k.box(1.12, 0.04, 0.6, 0, 0.66, 0, '#e6c190', FLAT).box(1.12, 0.05, 0.02, 0, 0.61, 0.29, GREEN, FLAT);
        for (const x of [-0.5, 0.5]) for (const z of [-0.24, 0.24]) k.box(0.05, 0.66, 0.05, x, 0, z, GREEN, FLAT);
        k.box(1, 0.3, 0.02, 0, 0.32, -0.25, GREEN, FLAT);
        laptop(G, k, 0, 0.7, 0);
        k.cyl(0.035, 0.03, 0.09, 0.38, 0.7, 0.08, OCHRE, { seg: 10 });
        k.box(0.19, 0.03, 0.25, -0.4, 0.7, 0, CLAY, { r: 0, ry: 0.2 }).box(0.18, 0.008, 0.24, -0.4, 0.73, 0, WHITE, {
          r: 0,
          ry: 0.05,
        });
        k.cyl(0.05, 0.04, 0.08, 0.45, 0.7, -0.18, CLAY, { seg: 10 });
        for (let i = 0; i < 4; i++) leaf(k, 0.45, 0.85, -0.18, i * 1.57, 0.15, 0.06, 0.45, LEAF2);
        return put(G, k, { spots: work(0.6, [0, 0, 1.15]) });
      },
    },
    flatChair: {
      label: 'Chair',
      size: [0.46, 0.85, 0.5],
      build(o, G) {
        const k = new Kit();
        k.box(0.44, 0.04, 0.42, 0, SEAT - 0.06, 0.02, RATTAN, FLAT).box(0.38, 0.03, 0.36, 0, SEAT - 0.025, 0.02, CLAY, {
          r: 0.012,
        });
        for (const x of [-0.19, 0.19]) {
          k.box(0.035, SEAT - 0.06, 0.035, x, 0, 0.19, WOOD, FLAT);
          k.rod([x, 0, -0.18], [x, 0.84, -0.26], 0.019, WOOD, 5);
        }
        for (const y of [0.52, 0.64, 0.76])
          k.box(0.38, 0.055, 0.02, 0, y, -0.225 - (y - 0.5) * 0.09, WOOD, { r: 0, rx: -0.1 });
        return put(G, k, { spots: { sit: { at: [0, 0, 0], turn: 0, from: [0, 0, 0.55], play: 'sit', seated: true } } });
      },
    },
    // Where the team sits together
    flatPoufs: {
      label: 'Poufs',
      size: [1.3, 0.4, 0.9],
      build(o, G) {
        const k = new Kit();
        [
          [-0.42, -0.2, GREEN, OCHRE],
          [0.42, -0.25, CLAY, CREAM],
        ].forEach(([x, z, c, c2]) => {
          k.cyl(0.25, 0.25, 0.3, x, 0.02, z, c, { seg: 14 }).cyl(0.252, 0.252, 0.05, x, 0.15, z, c2, { seg: 14 });
          print(k, x, 0.32, z, 0.26, 0.26, 1, 1, c2, c);
        });
        k.cyl(0.24, 0.24, 0.035, 0, 0.3, 0.24, WOOD, { seg: 16 });
        for (let i = 0; i < 3; i++)
          k.rod([0, 0.3, 0.24], [Math.cos(i * 2.1) * 0.2, 0, 0.24 + Math.sin(i * 2.1) * 0.2], 0.018, DARK, 5);
        k.box(0.16, 0.012, 0.22, -0.05, 0.335, 0.22, WHITE, { r: 0, ry: 0.4 }).cyl(
          0.03,
          0.026,
          0.08,
          0.12,
          0.335,
          0.3,
          RED,
          { seg: 8 },
        );
        return put(G, k);
      },
    },
    flatOfficeRug: {
      label: 'Rug',
      size: [2.3, 0.02, 1.6],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(2.3, 0.01, 1.6, 0, 0.003, 0, GREEN, FLAT).box(2.1, 0.004, 1.4, 0, 0.012, 0, '#e9d3a6', FLAT);
        for (const z of [-0.55, 0.55]) print(k, 0, 0.015, z, 2, 0.24, 9, 1, CLAY, OCHRE);
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
    // Cork with the plan: screens drawn by hand, notes, a map of the first customers
    flatIdeas: {
      label: 'Idea wall',
      size: [1.6, 0.95, 0.04],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          paper = (x, y, w, h, c, rz) => k.box(w, h, 0.006, x, y, 0.036 + chance(x, y) * 0.005, c, { r: 0, rz });
        k.box(1.6, 0.95, 0.03, 0, 0, 0.012, DARK, FLAT).box(1.52, 0.87, 0.012, 0, 0.04, 0.026, '#c9945a', FLAT);
        for (let i = 0; i < 3; i++) {
          paper(-0.56 + i * 0.27, 0.45, 0.22, 0.38, WHITE, (i - 1) * 0.04);
          k.box(0.14, 0.26, 0.004, -0.56 + i * 0.27, 0.5, 0.046, [CLAY, OCHRE, GREEN][i], { r: 0, rz: (i - 1) * 0.04 });
          k.box(0.1, 0.04, 0.004, -0.56 + i * 0.27, 0.68, 0.05, WHITE, { r: 0, rz: (i - 1) * 0.04 });
        }
        paper(0.45, 0.42, 0.5, 0.42, '#dfe6c8', 0.02); // the map
        k.box(0.48, 0.03, 0.004, 0.45, 0.58, 0.047, '#a9b0a2', { r: 0, rz: 0.4 }).box(
          0.03,
          0.38,
          0.004,
          0.52,
          0.44,
          0.047,
          '#a9b0a2',
          FLAT,
        );
        for (const [x, y] of [
          [0.32, 0.7],
          [0.6, 0.62],
          [0.42, 0.5],
        ])
          k.cyl(0.022, 0.022, 0.012, x, y, 0.05, RED, { rx: Math.PI / 2, seg: 8 });
        ['#ffe27a', '#ffb3a8', '#bfe6de', '#ffe27a', '#8ec3e6', '#ffb3a8', '#ffe27a', '#bfe6de'].forEach((c, i) =>
          paper(-0.64 + i * 0.18, 0.1 + (i % 2) * 0.13, 0.13, 0.13, c, (chance(i) - 0.5) * 0.3),
        );
        k.rod([-0.02, 0.78, 0.055], [0.32, 0.71, 0.055], 0.005, RED, 3).rod(
          [0.42, 0.51, 0.055],
          [0.08, 0.3, 0.055],
          0.005,
          RED,
          3,
        );
        return put(G, k);
      },
    },
    flatBoard: {
      label: 'Whiteboard',
      size: [1.5, 0.95, 0.06],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          line = (x0, y0, x1, y1, c, r = 0.008) => k.rod([x0, y0, 0.038], [x1, y1, 0.038], r, c, 4);
        k.box(1.5, 0.95, 0.03, 0, 0, 0.012, STEEL, FLAT).box(1.44, 0.89, 0.008, 0, 0.03, 0.03, '#ffffff', FLAT);
        k.box(0.9, 0.02, 0.07, 0, -0.01, 0.05, STEEL, FLAT);
        line(-0.62, 0.78, -0.62, 0.25, INK);
        line(-0.62, 0.25, -0.02, 0.25, INK);
        line(-0.6, 0.3, -0.42, 0.38, RED, 0.012);
        line(-0.42, 0.38, -0.28, 0.36, RED, 0.012);
        line(-0.28, 0.36, -0.06, 0.74, RED, 0.012);
        for (const [x, y, c] of [
          [0.2, 0.68, BLUE],
          [0.54, 0.68, GREEN],
          [0.37, 0.4, OCHRE],
        ])
          k.box(0.24, 0.13, 0.006, x, y, 0.036, c, FLAT).box(0.21, 0.1, 0.006, x, y + 0.015, 0.038, '#ffffff', FLAT);
        line(0.22, 0.68, 0.33, 0.54, INK, 0.006);
        line(0.52, 0.68, 0.42, 0.54, INK, 0.006);
        for (let i = 0; i < 3; i++) line(0.12, 0.28 - i * 0.07, 0.6 - i * 0.12, 0.28 - i * 0.07, INK, 0.005);
        for (const [x, c] of [
          [-0.2, RED],
          [0, BLUE],
        ])
          k.rod([x, 0.02, 0.06], [x + 0.11, 0.02, 0.06], 0.01, c, 5);
        return put(G, k);
      },
    },

    /* ---- sitting room ---- */
    flatOldSofa: {
      label: 'Old bench with cushions',
      size: [1.9, 0.75, 0.75],
      build(o, G) {
        const k = new Kit();
        // pallets, a thin mattress and a cloth
        for (const y of [0, 0.13]) {
          for (let i = 0; i < 4; i++)
            k.box(1.85, 0.03, 0.15, 0, y + 0.09, -0.28 + i * 0.19, i % 2 ? '#c89562' : '#b98450', FLAT);
          for (const x of [-0.85, 0, 0.85]) k.box(0.1, 0.09, 0.72, x, y, 0, '#a87443', FLAT);
        }
        k.box(1.84, 0.12, 0.7, 0, 0.25, 0.01, '#5d7f8c', { r: 0.03 });
        k.box(0.62, 0.012, 0.72, 0.5, 0.37, 0.012, CREAM, FLAT);
        for (const x of [-0.55, 0.1]) k.box(0.6, 0.34, 0.12, x, 0.36, -0.28, '#6f929f', { r: 0.05, rx: -0.12 });
        cushion(k, 0.7, 0.38, -0.2, OCHRE, BLUE, -0.15);
        return put(G, k);
      },
    },
    flatSofa: {
      label: 'Rattan sofa',
      size: [2.1, 0.85, 0.85],
      build(o, G) {
        const k = new Kit();
        k.box(2.05, 0.06, 0.78, 0, 0.2, 0, RATTAN2, FLAT);
        for (const x of [-1, 1]) {
          for (const z of [-0.34, 0.36]) k.rod([x, 0, z], [x, 0.6, z], 0.028, RATTAN2);
          k.rod([x, 0.6, 0.4], [x, 0.62, -0.36], 0.035, RATTAN);
          for (let i = 0; i < 5; i++) k.rod([x, 0.24, -0.24 + i * 0.12], [x, 0.6, -0.24 + i * 0.12], 0.012, RATTAN, 4);
        }
        // a back in three round arches
        for (const c of [-0.67, 0, 0.67])
          for (let i = 0; i < 7; i++) {
            const p = j => [c - Math.cos((j / 7) * Math.PI) * 0.33, 0.62 + Math.sin((j / 7) * Math.PI) * 0.26, -0.38];
            k.rod(p(i), p(i + 1), 0.026, RATTAN, 5);
            if (i) k.rod([p(i)[0], 0.24, -0.37], p(i), 0.012, RATTAN2, 4);
          }
        for (const x of [-0.65, 0, 0.65]) {
          k.box(0.63, 0.14, 0.7, x, SEAT - 0.13, 0.03, GREEN, { r: 0.045 });
          k.box(0.6, 0.36, 0.13, x, 0.38, -0.27, '#3a7059', { r: 0.05, rx: -0.14 });
        }
        cushion(k, -0.78, 0.4, -0.13, OCHRE, RED, 0.25);
        cushion(k, -0.42, 0.4, -0.12, RED, '#ffd873', -0.1);
        cushion(k, 0.72, 0.4, -0.13, BLUE, OCHRE, -0.2);
        return put(G, k);
      },
    },
    flatArmchair: {
      label: 'Rattan chair',
      size: [0.8, 1.05, 0.75],
      build(o, G) {
        const k = new Kit(),
          N = 12,
          // the back is a fan that comes forward at the sides
          rim = i => {
            const a = (i / N) * Math.PI;
            return [-Math.cos(a) * 0.4, 0.52 + Math.sin(a) * 0.55, 0.16 - Math.sin(a) * 0.52];
          };
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI;
          k.rod([-Math.cos(a) * 0.29, 0.28, 0.08 - Math.sin(a) * 0.32], rim(i), 0.013, i % 2 ? RATTAN : RATTAN2, 4);
          if (i) k.rod(rim(i - 1), rim(i), 0.028, RATTAN, 5);
        }
        k.cyl(0.32, 0.22, 0.27, 0, 0.02, 0, RATTAN, { seg: 14 }).cyl(0.325, 0.325, 0.03, 0, 0.27, 0, RATTAN2, {
          seg: 14,
        });
        k.cyl(0.28, 0.29, 0.08, 0, 0.3, 0.01, CREAM, { seg: 16 });
        cushion(k, 0, 0.37, -0.14, CLAY, '#ffd873');
        return put(G, k);
      },
    },
    flatRug: {
      label: 'Raffia rug',
      size: [2.6, 0.02, 2],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          ring = (r, c, y) => {
            const g = new THREE.CylinderGeometry(r, r, 0.008, 32);
            g.scale(1, 1, 0.8);
            k.add(g, c, 0, y, 0);
          };
        [
          [1.3, '#c79a5c', 0.006],
          [1.2, '#ecd9b0', 0.01],
          [0.98, CLAY, 0.014],
          [0.9, '#ecd9b0', 0.018],
          [0.68, GREEN, 0.022],
          [0.6, '#ecd9b0', 0.026],
        ].forEach(a => ring(...a));
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
    flatTable: {
      label: 'Low table',
      size: [0.85, 0.4, 0.85],
      build(o, G) {
        const k = new Kit();
        // a drum with a wooden top
        k.cyl(0.4, 0.4, 0.045, 0, 0.32, 0, WOOD, { seg: 20 }).cyl(0.28, 0.2, 0.3, 0, 0.02, 0, DARK, { seg: 14 });
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          k.rod(
            [Math.cos(a) * 0.285, 0.3, Math.sin(a) * 0.285],
            [Math.cos(a + 0.3) * 0.21, 0.04, Math.sin(a + 0.3) * 0.21],
            0.01,
            CREAM,
            3,
          );
        }
        // a wooden game with two rows of seeds, a bowl of fruit
        k.box(0.42, 0.04, 0.15, -0.08, 0.365, 0.16, '#c98e54', { r: 0, ry: 0.2 });
        for (let i = 0; i < 6; i++)
          for (const s of [-1, 1]) {
            const u = -0.165 + i * 0.066,
              v = s * 0.035;
            k.cyl(
              0.024,
              0.024,
              0.004,
              -0.08 + u * 0.98 + v * 0.2,
              0.404,
              0.16 - u * 0.2 + v * 0.98,
              i % 3 ? DARK : CREAM,
              { seg: 7 },
            );
          }
        k.cyl(0.13, 0.08, 0.06, 0.08, 0.365, -0.14, BLUE, { seg: 14 });
        for (let i = 0; i < 4; i++)
          k.ball(
            0.09,
            0.1,
            0.09,
            0.08 + Math.cos(i * 1.57) * 0.05,
            0.445,
            -0.14 + Math.sin(i * 1.57) * 0.05,
            [OCHRE, '#e2792f', LEAF2, RED][i],
            { seg: 7 },
          );
        return put(G, k);
      },
    },
    flatLamp: {
      label: 'Basket lamp',
      size: [0.42, 1.5, 0.42],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        for (let i = 0; i < 3; i++)
          k.rod([0, 1.05, 0], [Math.cos(i * 2.1 + 0.5) * 0.2, 0, Math.sin(i * 2.1 + 0.5) * 0.2], 0.015, DARK, 5);
        s.cyl(0.13, 0.17, 0.34, 0, 1.06, 0, LAMP, { seg: 12 });
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          k.rod(
            [Math.cos(a) * 0.19, 1.04, Math.sin(a) * 0.19],
            [Math.cos(a) * 0.14, 1.42, Math.sin(a) * 0.14],
            0.012,
            RATTAN,
            4,
          );
        }
        G.add(s.mesh(glow, false));
        return put(G, k);
      },
    },
    flatTv: {
      label: 'Television',
      size: [1.3, 1, 0.45],
      build(o, G) {
        const k = new Kit();
        k.box(1.3, 0.04, 0.42, 0, 0.4, 0, WOOD, FLAT).box(1.24, 0.03, 0.38, 0, 0.1, 0, WOOD, FLAT);
        for (const x of [-0.6, 0.6]) k.box(0.05, 0.4, 0.4, x, 0, 0, DARK, FLAT);
        television(G, k, 0.78, 0.44, 0.5);
        row(k, -0.54, 0.13, 0.02, 8, 7);
        k.box(0.26, 0.06, 0.24, 0.3, 0.13, 0.02, INK, FLAT); // the console
        pads(k, 0.44, [
          [-0.5, 0.1, RED],
          [0.5, 0.12, INK],
        ]);
        return put(G, k);
      },
    },
    flatBigTv: {
      label: 'Big television',
      size: [1.75, 1.3, 0.45],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1.75, 0.36, 0.42, 0, 0.06, 0, WOOD, FLAT).box(1.79, 0.04, 0.45, 0, 0.42, 0, DARK, FLAT);
        for (const x of [-0.58, 0.58]) weave(k, 0.5, 0.26, x, 0.1, 0.21);
        k.box(0.5, 0.16, 0.02, 0, 0.13, 0.205, DARK, FLAT);
        television(G, k, 1.2, 0.66, 0.52);
        for (const x of [-0.76, 0.76]) {
          k.box(0.2, 0.62, 0.22, x, 0.46, -0.06, INK, { r: 0.012 });
          for (const [y, r] of [
            [0.6, 0.07],
            [0.8, 0.07],
            [0.97, 0.035],
          ])
            k.cyl(r, r, 0.012, x, y, 0.055, '#6b6470', { rx: Math.PI / 2, seg: 12 });
        }
        s.box(0.24, 0.012, 0.008, 0, 0.27, 0.218, '#49e0a0', FLAT);
        G.add(s.mesh(glow, false));
        k.box(0.3, 0.06, 0.16, 0, 0.46, 0.1, WHITE, { r: 0.015 });
        pads(k, 0.46, [
          [-0.42, 0.12, RED],
          [0.42, 0.12, OCHRE],
        ]);
        return put(G, k);
      },
    },
    flatPhone: {
      label: 'Phone',
      size: [0.5, 0.75, 0.36],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(0.5, 0.035, 0.36, 0, 0.58, 0, WOOD, FLAT).box(0.44, 0.03, 0.3, 0, 0.2, 0, WOOD, FLAT);
        for (const x of [-0.21, 0.21])
          for (const z of [-0.14, 0.14]) k.rod([x, 0.58, z], [x * 1.08, 0, z * 1.08], 0.018, DARK, 5);
        k.box(0.36, 0.2, 0.26, 0, 0.23, 0, RATTAN, { r: 0.03 }); // a basket with keys and letters
        k.box(0.2, 0.14, 0.01, 0.02, 0.36, 0.04, WHITE, { r: 0, rx: -0.3 });
        k.box(0.1, 0.015, 0.19, 0.06, 0.615, 0.05, INK, { r: 0, ry: 0.3 });
        s.box(0.08, 0.002, 0.15, 0.06, 0.631, 0.05, '#8ec3e6', { r: 0, ry: 0.3 });
        G.add(s.mesh(glow, false));
        k.cyl(0.05, 0.035, 0.13, -0.13, 0.615, -0.05, BLUE, { seg: 10 });
        for (let i = 0; i < 5; i++)
          k.ball(
            0.07,
            0.07,
            0.07,
            -0.13 + Math.cos(i * 1.26) * 0.05,
            0.8 + (i % 2) * 0.05,
            -0.05 + Math.sin(i * 1.26) * 0.05,
            i % 2 ? '#ef6a5a' : OCHRE,
            { seg: 6 },
          );
        return put(G, k);
      },
    },
    // Flat baskets on the brick wall
    flatHats: {
      label: 'Baskets',
      size: [0.8, 0.9, 0.05],
      flat: true,
      build(o, G) {
        const k = new Kit();
        for (const [x, y, r, c, c2] of [
          [0.02, 0.12, 0.2, RATTAN, GREEN],
          [-0.28, 0.42, 0.13, CREAM, RED],
        ])
          [
            [r, c],
            [r * 0.78, c2],
            [r * 0.6, c],
            [r * 0.25, c2],
          ].forEach(([q, col], i) =>
            k.cyl(q, q, 0.02, x, y - 0.01, 0.01 + i * 0.008, col, { rx: Math.PI / 2, seg: 16 }),
          );
        return put(G, k);
      },
    },
    flatPalm: {
      label: 'Palm',
      size: [0.5, 1.5, 0.5],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.21, 0.15, 0.36, 0, 0, 0, RATTAN, { seg: 14 })
          .cyl(0.215, 0.2, 0.08, 0, 0.16, 0, CLAY, { seg: 14 })
          .cyl(0.18, 0.18, 0.01, 0, 0.36, 0, '#4a2f2a');
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4,
            r = 0.1 + (i % 3) * 0.05,
            y = 0.75 + (i % 4) * 0.16;
          k.rod([0, 0.36, 0], [Math.cos(a) * r, y, Math.sin(a) * r], 0.01, LEAF, 4);
          leaf(k, Math.cos(a) * r, y + 0.1, Math.sin(a) * r, a, 0.5, 0.16, 0.45 + (i % 3) * 0.2, i % 2 ? LEAF : LEAF2);
        }
        return put(G, k);
      },
    },

    /* ---- kitchen ---- */
    flatKitchen: {
      label: 'Kitchen',
      size: [3.1, 1.75, 0.62],
      build(o, G) {
        const k = new Kit();
        k.box(3.1, 0.78, 0.56, 0, 0.08, 0, GREEN, FLAT)
          .box(3, 0.08, 0.5, 0, 0, -0.02, INK, FLAT)
          .box(3.16, 0.05, 0.62, 0, 0.86, 0, '#eadcc3', FLAT);
        for (let i = 0; i < 5; i++) {
          const x = -1.24 + i * 0.62;
          if (i === 3) {
            // a cloth in place of a door
            for (let j = 0; j < 7; j++)
              k.box(0.08, 0.66, 0.02, x - 0.24 + j * 0.08, 0.13, 0.285 + (j % 2) * 0.012, j % 2 ? OCHRE : RED, FLAT);
          } else {
            k.box(0.56, 0.68, 0.02, x, 0.12, 0.285, '#3b7059', FLAT);
            k.box(0.16, 0.025, 0.02, x, 0.7, 0.3, RATTAN, FLAT);
          }
        }
        // tiles behind it, higher than the wall
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 2; j++) {
            const x = -1.42 + i * 0.258,
              y = 0.915 + j * 0.2;
            k.box(0.25, 0.192, 0.02, x, y, -0.28, (i + j) % 2 ? '#f0e3c8' : '#3a7d86', FLAT);
            k.box(0.1, 0.1, 0.006, x, y + 0.046, -0.267, (i + j) % 2 ? '#cf8436' : '#f0e3c8', { r: 0, rz: TURN });
          }
        // a shelf on two posts, with pans under it
        for (const x of [-1.5, 1.5]) k.box(0.05, 0.86, 0.05, x, 0.91, -0.27, DARK, FLAT);
        k.box(3.1, 0.035, 0.24, 0, 1.6, -0.2, WOOD, FLAT).box(3, 0.02, 0.02, 0, 1.52, -0.12, INK, FLAT);
        [
          [-1.05, INK, 0.12],
          [-0.72, RED, 0.1],
          [-0.42, STEEL, 0.09],
        ].forEach(([x, c, r]) =>
          k
            .cyl(r, r, 0.03, x, 1.52 - 0.14 - r - 0.015, -0.1, c, { rx: Math.PI / 2, seg: 14 })
            .rod([x, 1.38, -0.1], [x, 1.53, -0.1], 0.01, c, 4),
        );
        for (const [x, c] of [
          [0.75, WOOD],
          [0.87, STEEL],
          [0.99, RED],
        ])
          k.rod([x, 1.25, -0.11], [x, 1.53, -0.11], 0.01, c, 4).ball(0.07, 0.1, 0.03, x, 1.22, -0.11, c, { seg: 7 });
        enamel(k, -1.25, 1.635, -0.2, 0.11, 0.12, BLUE);
        enamel(k, -0.95, 1.635, -0.2, 0.09, 0.1, WHITE);
        enamel(k, 1.2, 1.635, -0.2, 0.12, 0.13, RED);
        [OCHRE, CLAY, GREEN, CREAM, RED].forEach((c, i) =>
          k
            .cyl(0.045, 0.045, 0.12 + (i % 2) * 0.04, -0.45 + i * 0.13, 1.635, -0.2, c, { seg: 10 })
            .cyl(0.047, 0.047, 0.015, -0.45 + i * 0.13, 1.755 + (i % 2) * 0.04, -0.2, INK, { seg: 10 }),
        );
        for (let i = 0; i < 4; i++)
          k.cyl(0.11 - i * 0.004, 0.07, 0.025, 0.55, 1.635 + i * 0.022, -0.2, i % 2 ? '#8ec3e6' : WHITE, { seg: 12 });
        // on the counter: stove, board with vegetables, sink
        stove(k, -0.85, 0.02);
        enamel(k, -1, 0.98, 0.02, 0.12, 0.15, RED);
        enamel(k, -0.7, 0.98, 0.02, 0.1, 0.1, OCHRE);
        k.box(0.42, 0.025, 0.26, -0.02, 0.91, 0.06, WOOD, { r: 0, ry: 0.12 });
        for (const [x, z] of [
          [-0.12, 0.05],
          [-0.03, 0.1],
          [-0.05, 0.01],
        ])
          k.ball(0.08, 0.075, 0.08, x, 0.97, z, RED, { seg: 7 });
        for (let i = 0; i < 3; i++)
          k.ball(0.05, 0.05, 0.26, 0.32 + i * 0.045, 0.94 + (i % 2) * 0.02, 0.04, LEAF2, { seg: 6, ry: 0.2 + i * 0.1 }); // plantains
        k.box(0.55, 0.012, 0.4, 0.95, 0.91, 0.02, STEEL, FLAT).box(
          0.42,
          0.005,
          0.28,
          0.95,
          0.923,
          0.03,
          '#8f979f',
          FLAT,
        );
        k.rod([0.95, 0.91, -0.2], [0.95, 1.13, -0.2], 0.014, STEEL).rod(
          [0.95, 1.13, -0.2],
          [0.95, 1.1, -0.04],
          0.012,
          STEEL,
        );
        k.cyl(0.07, 0.06, 0.16, 1.38, 0.91, 0, CLAY, { seg: 10 });
        for (let i = 0; i < 4; i++)
          k.rod([1.38, 1, 0], [1.33 + i * 0.035, 1.24, -0.03 + (i % 2) * 0.05], 0.009, i % 2 ? WOOD : STEEL, 4);
        return put(G, k);
      },
    },
    flatFridge: {
      label: 'Fridge',
      size: [0.64, 1.5, 0.58],
      build(o, G) {
        const k = new Kit(),
          c = '#e9b44c';
        k.box(0.64, 1.42, 0.52, 0, 0.05, -0.02, c, { r: 0.05 }).box(0.56, 0.05, 0.44, 0, 0, -0.02, INK, FLAT);
        k.box(0.6, 0.012, 0.01, 0, 1.03, 0.242, '#9a7430', FLAT);
        for (const [y, h] of [
          [1.1, 0.2],
          [0.66, 0.3],
        ])
          k.box(0.03, h, 0.04, 0.24, y, 0.255, STEEL, FLAT);
        k.box(0.13, 0.17, 0.004, -0.14, 0.76, 0.243, WHITE, { r: 0, rz: 0.07 }).box(
          0.1,
          0.1,
          0.004,
          0.04,
          0.68,
          0.243,
          '#ef6a5a',
          { r: 0, rz: -0.1 },
        );
        k.box(0.14, 0.1, 0.004, -0.1, 1.2, 0.243, '#8ec3e6', { r: 0, rz: -0.05 });
        // a basket of bread on top
        k.cyl(0.19, 0.14, 0.11, -0.05, 1.47, 0, RATTAN2, { seg: 14 });
        for (let i = 0; i < 3; i++) k.ball(0.07, 0.07, 0.34, -0.12 + i * 0.07, 1.6, 0, '#d59a55', { seg: 7, ry: 0.5 });
        return put(G, k);
      },
    },
    flatCoffee: {
      label: 'Coffee corner',
      size: [0.85, 1.2, 0.45],
      build(o, G) {
        const k = new Kit();
        k.box(0.85, 0.035, 0.45, 0, 0.78, 0, WOOD, FLAT);
        for (const y of [0.1, 0.44]) k.box(0.8, 0.025, 0.4, 0, y, 0, WOOD, FLAT);
        for (const x of [-0.39, 0.39]) for (const z of [-0.18, 0.18]) k.box(0.04, 0.78, 0.04, x, 0, z, DARK, FLAT);
        enamel(k, -0.18, 0.125, 0, 0.14, 0.17, BLUE);
        k.box(0.3, 0.2, 0.28, 0.2, 0.125, 0, RATTAN, { r: 0.03 });
        for (let i = 0; i < 3; i++)
          k.cyl(0.055, 0.055, 0.17, -0.25 + i * 0.14, 0.465, 0, [RED, OCHRE, GREEN][i], { seg: 10 });
        k.box(0.18, 0.16, 0.2, 0.26, 0.465, 0, CREAM, FLAT);
        // a moka pot on a small burner
        k.box(0.24, 0.05, 0.24, -0.2, 0.815, -0.02, INK, FLAT)
          .cyl(0.06, 0.08, 0.1, -0.2, 0.865, -0.02, STEEL, { seg: 8 })
          .cyl(0.08, 0.055, 0.11, -0.2, 0.965, -0.02, STEEL, { seg: 8 });
        k.cyl(0.015, 0.075, 0.035, -0.2, 1.075, -0.02, '#9ba1a8', { seg: 8 }).box(
          0.025,
          0.12,
          0.03,
          -0.31,
          0.96,
          -0.02,
          INK,
          FLAT,
        );
        [WHITE, RED, BLUE].forEach((c, i) =>
          k.cyl(0.036, 0.03, 0.08, 0.06 + i * 0.12, 0.815, 0.06 - (i % 2) * 0.12, c, { seg: 10 }),
        );
        return put(G, k, { spots: drink });
      },
    },
    flatEspresso: {
      label: 'Coffee machine',
      size: [0.95, 1.35, 0.5],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(0.92, 0.78, 0.46, 0, 0.04, 0, WOOD, FLAT).box(0.98, 0.045, 0.5, 0, 0.82, 0, WHITE, FLAT);
        for (const x of [-0.225, 0.225]) weave(k, 0.4, 0.64, x, 0.1, 0.23);
        k.box(0.44, 0.12, 0.34, -0.16, 0.865, 0, INK, FLAT)
          .box(0.44, 0.3, 0.14, -0.16, 0.96, -0.1, RED, { r: 0.02 })
          .box(0.46, 0.14, 0.34, -0.16, 1.22, -0.01, RED, { r: 0.03 });
        for (const x of [-0.26, -0.06])
          k.cyl(0.03, 0.025, 0.06, x, 1.17, 0.07, STEEL, { seg: 8 }).cyl(0.036, 0.03, 0.08, x, 0.985, 0.07, WHITE, {
            seg: 10,
          });
        s.box(0.14, 0.05, 0.008, -0.16, 1.27, 0.163, '#49e0a0', FLAT);
        G.add(s.mesh(glow, false));
        for (let i = 0; i < 4; i++)
          k.cyl(0.036, 0.03, 0.07, -0.31 + i * 0.1, 1.36, -0.02, [WHITE, OCHRE, WHITE, GREEN][i], { seg: 10 });
        k.cyl(0.07, 0.07, 0.2, 0.2, 0.865, -0.08, '#7a4527', { seg: 12 }).cyl(
          0.073,
          0.073,
          0.025,
          0.2,
          1.065,
          -0.08,
          CREAM,
          { seg: 12 },
        );
        k.cyl(0.055, 0.045, 0.1, 0.36, 0.865, 0.06, CLAY, { seg: 10 });
        for (let i = 0; i < 5; i++) leaf(k, 0.36, 1.04, 0.06, i * 1.26, 0.18, 0.07, 0.5, i % 2 ? LEAF : LEAF2);
        return put(G, k, { spots: drink });
      },
    },
    flatDining: {
      label: 'Table for three',
      size: [1.7, 0.8, 1.6],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.5, 0.5, 0.04, 0, 0.66, 0, WOOD, { seg: 24 }).cyl(0.42, 0.42, 0.006, 0, 0.7, 0, OCHRE, { seg: 24 });
        k.cyl(0.36, 0.36, 0.004, 0, 0.706, 0, CREAM, { seg: 24 })
          .cyl(0.06, 0.09, 0.64, 0, 0.02, 0, DARK, { seg: 10 })
          .cyl(0.24, 0.27, 0.04, 0, 0, 0, DARK, { seg: 14 });
        [0.35, 2.6, 4.4].forEach((a, i) => {
          const x = Math.sin(a) * 0.68,
            z = Math.cos(a) * 0.62;
          // stools of rattan with a printed seat
          k.cyl(0.19, 0.21, 0.32, x, 0.02, z, RATTAN, { seg: 12 }).cyl(0.2, 0.2, 0.025, x, 0.12, z, RATTAN2, {
            seg: 12,
          });
          k.cyl(0.2, 0.2, 0.05, x, 0.34, z, [CLAY, GREEN, BLUE][i], { seg: 14 });
          print(k, x, 0.391, z, 0.24, 0.24, 1, 1, OCHRE, CREAM);
          const px = Math.sin(a) * 0.32,
            pz = Math.cos(a) * 0.32;
          k.cyl(0.11, 0.08, 0.015, px, 0.71, pz, WHITE, { seg: 14 }).cyl(0.07, 0.07, 0.004, px, 0.724, pz, '#8ec3e6', {
            seg: 12,
          });
        });
        enamel(k, 0, 0.71, 0, 0.12, 0.09, BLUE);
        k.cyl(0.03, 0.03, 0.1, 0.1, 0.71, -0.2, '#cfe4ea', { seg: 8 }).cyl(
          0.03,
          0.03,
          0.1,
          -0.22,
          0.71,
          0.18,
          '#cfe4ea',
          { seg: 8 },
        );
        return put(G, k);
      },
    },

    /* ---- veranda and yard ---- */
    flatBench: {
      label: 'Bench',
      size: [1.9, 0.8, 0.55],
      build(o, G) {
        const k = new Kit();
        for (let i = 0; i < 3; i++) k.box(1.9, 0.035, 0.14, 0, SEAT - 0.035, -0.13 + i * 0.155, WOOD, FLAT);
        for (const x of [-0.85, 0.85]) {
          k.box(0.06, 0.8, 0.06, x, 0, -0.23, DARK, FLAT).box(0.06, SEAT - 0.03, 0.06, x, 0, 0.19, DARK, FLAT);
          k.box(0.06, 0.04, 0.46, x, 0.56, -0.02, DARK, FLAT).box(0.05, 0.2, 0.05, x, SEAT, 0.18, DARK, FLAT);
        }
        for (const y of [0.5, 0.67]) k.box(1.76, 0.1, 0.03, 0, y, -0.22, WOOD, FLAT);
        cushion(k, -0.62, SEAT, -0.1, BLUE, '#ffd873', 0.15);
        cushion(k, 0.62, SEAT, -0.1, RED, CREAM, -0.15);
        k.box(0.36, 0.015, 0.24, 0.1, SEAT, 0.02, WHITE, { r: 0, ry: 0.3 });
        return put(G, k);
      },
    },
    flatPots: {
      label: 'Plants',
      size: [0.75, 0.9, 0.6],
      build(o, G) {
        const k = new Kit();
        pot(k, -0.15, -0.08, 1.15, CLAY, '#cf7a58', 11);
        pot(k, 0.22, 0.1, 0.75, BLUE, OCHRE);
        // flowers in a tomato tin
        k.cyl(0.07, 0.07, 0.14, -0.1, 0, 0.24, RED, { seg: 10 });
        for (let i = 0; i < 5; i++)
          k.ball(
            0.09,
            0.09,
            0.09,
            -0.1 + Math.cos(i * 1.26) * 0.07,
            0.22 + (i % 2) * 0.06,
            0.24 + Math.sin(i * 1.26) * 0.05,
            i % 2 ? '#ef6a5a' : LEAF2,
            { seg: 6 },
          );
        return put(G, k);
      },
    },
    // A clay jar that keeps the water cool
    flatJar: {
      label: 'Water jar',
      size: [0.6, 0.9, 0.55],
      build(o, G) {
        const k = new Kit();
        for (let i = 0; i < 3; i++)
          k.rod(
            [Math.cos(i * 2.1) * 0.15, 0.3, Math.sin(i * 2.1) * 0.15],
            [Math.cos(i * 2.1) * 0.25, 0, Math.sin(i * 2.1) * 0.25],
            0.022,
            DARK,
            5,
          );
        k.cyl(0.2, 0.2, 0.03, 0, 0.27, 0, DARK, { seg: 14 }).ball(0.52, 0.5, 0.52, 0, 0.53, 0, CLAY, { seg: 16 });
        k.cyl(0.14, 0.11, 0.1, 0, 0.74, 0, '#a84c31', { seg: 14 }).cyl(0.17, 0.17, 0.02, 0, 0.84, 0, WOOD, { seg: 14 });
        for (let i = 0; i < 12; i++)
          k.box(0.05, 0.05, 0.02, Math.sin(i * 0.524) * 0.25, 0.55, Math.cos(i * 0.524) * 0.25, CREAM, {
            r: 0,
            ry: i * 0.524,
            rz: TURN,
          });
        k.cyl(0.045, 0.035, 0.1, 0.05, 0.86, 0, BLUE, { seg: 10 });
        return put(G, k);
      },
    },
    flatWash: {
      label: 'Washing line',
      size: [3.2, 1.7, 0.4],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          sag = x => 1.6 - 0.12 * Math.cos((x / 1.55) * (Math.PI / 2));
        for (const x of [-1.55, 1.55])
          k.rod([x, 0, 0], [x, 1.7, 0], 0.035, DARK).box(0.06, 0.05, 0.4, x, 1.6, 0, DARK, FLAT);
        for (let i = 0; i < 8; i++) {
          const a = -1.55 + i * 0.3875;
          k.rod([a, sag(a), 0], [a + 0.3875, sag(a + 0.3875), 0], 0.007, WHITE, 3);
        }
        const cloth = (x, w, h, c) => k.box(w, h, 0.025, x, sag(x) - h + 0.02, 0, c, FLAT);
        // a printed cloth, a shirt, a towel, a second cloth
        cloth(-0.95, 0.86, 0.82, OCHRE);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            const y = sag(-0.95) - 0.72 + j * 0.25;
            k.box(0.14, 0.14, 0.032, -1.27 + i * 0.213, y, 0, BLUE, { r: 0, rz: TURN }).box(
              0.065,
              0.065,
              0.038,
              -1.27 + i * 0.213,
              y + 0.037,
              0,
              RED,
              { r: 0, rz: TURN },
            );
          }
        cloth(-0.12, 0.34, 0.5, WHITE);
        for (const s of [-1, 1])
          k.box(0.13, 0.2, 0.024, -0.12 + s * 0.2, sag(0) - 0.21, 0, WHITE, { r: 0, rz: s * 0.4 });
        cloth(0.38, 0.36, 0.6, '#7ea6b8');
        k.box(0.365, 0.05, 0.03, 0.38, sag(0.38) - 0.48, 0, WHITE, FLAT);
        cloth(1.02, 0.72, 0.72, CLAY);
        for (let j = 0; j < 4; j++)
          k.box(0.725, 0.05, 0.032, 1.02, sag(1.02) - 0.62 + j * 0.17, 0, j % 2 ? CREAM : GREEN, FLAT);
        // the basin with the rest
        k.cyl(0.26, 0.19, 0.17, 0.5, 0, 0.1, '#7ea6b8', { seg: 16 }).ball(0.4, 0.16, 0.36, 0.5, 0.17, 0.1, CREAM, {
          seg: 8,
        });
        return put(G, k);
      },
    },
    flatPapaya: {
      label: 'Papaya tree',
      size: [0.5, 2.5, 0.5],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.05, 0.09, 1.9, 0, 0, 0, '#a08a68', { seg: 8 });
        for (let i = 0; i < 6; i++)
          k.cyl(0.075 - i * 0.004, 0.08 - i * 0.004, 0.02, 0, 0.25 + i * 0.28, 0, '#84704f', { seg: 8 });
        for (let i = 0; i < 5; i++)
          k.ball(
            0.14,
            0.2,
            0.14,
            Math.cos(i * 1.26) * 0.12,
            1.7 + (i % 2) * 0.1,
            Math.sin(i * 1.26) * 0.12,
            i % 3 ? LEAF2 : OCHRE,
            { seg: 7 },
          );
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7,
            far = 0.55 + (i % 2) * 0.12,
            y = 2.15 + (i % 3) * 0.12,
            x = Math.cos(a) * far,
            z = Math.sin(a) * far;
          k.rod([0, 1.88, 0], [x * 0.75, y, z * 0.75], 0.014, LEAF2, 4);
          for (const s of [-0.5, 0, 0.5])
            k.ball(
              0.46,
              0.03,
              0.15,
              x + Math.cos(a + s) * 0.1,
              y,
              z + Math.sin(a + s) * 0.1,
              i % 2 ? LEAF : '#4f9f55',
              { ry: -(a + s), rz: -0.25, seg: 6 },
            );
        }
        return put(G, k);
      },
    },
    flatGarden: {
      label: 'Kitchen garden',
      size: [2.6, 0.5, 1.2],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(2.6, 0.1, 1.2, 0, 0, 0, '#6b4630', FLAT);
        for (const z of [-0.61, 0.61]) k.box(2.68, 0.15, 0.05, 0, 0, z, WOOD, FLAT);
        for (const x of [-1.32, 1.32]) k.box(0.05, 0.15, 1.2, x, 0, 0, WOOD, FLAT);
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 6; i++) {
            const x = -1.05 + i * 0.42,
              z = -0.38 + j * 0.38;
            for (let n = 0; n < 3; n++)
              leaf(k, x, 0.2 + (j === 1 ? 0.08 : 0), z, n * 2.1 + i, 0.26, 0.15, 0.7, j === 1 ? LEAF2 : LEAF);
            if (j === 1) k.ball(0.08, 0.08, 0.08, x + 0.06, 0.2, z + 0.08, i % 2 ? RED : '#e2792f', { seg: 6 });
          }
        k.cyl(0.13, 0.13, 0.22, 1.08, 0.1, -0.3, STEEL, { seg: 12 }).rod(
          [1.18, 0.18, -0.3],
          [1.36, 0.34, -0.3],
          0.018,
          STEEL,
          5,
        ); // watering can
        return put(G, k);
      },
    },
    // Water for the days when the tap is dry
    flatCans: {
      label: 'Water cans',
      size: [0.8, 0.8, 0.7],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.27, 0.27, 0.78, 0.1, 0, -0.1, BLUE, { seg: 14 }).cyl(0.25, 0.25, 0.01, 0.1, 0.78, -0.1, '#7cc4dd', {
          seg: 14,
        });
        for (const y of [0.25, 0.52]) k.cyl(0.285, 0.285, 0.03, 0.1, y, -0.1, '#1f3f70', { seg: 14 });
        for (const [x, z, ry] of [
          [-0.32, 0, 0.2],
          [-0.2, 0.28, -0.3],
        ]) {
          k.box(0.26, 0.36, 0.16, x, 0, z, '#f0c02f', { r: 0.03, ry }).box(0.14, 0.035, 0.035, x, 0.39, z, '#d9a520', {
            r: 0,
            ry,
          });
          k.cyl(0.028, 0.028, 0.05, x + 0.09, 0.36, z, RED, { seg: 8 });
        }
        return put(G, k);
      },
    },
    flatGate: {
      label: 'Gate',
      size: [1.15, 1.3, 0.2],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          leafKit = new Kit(),
          turn = new THREE.Group();
        for (const x of [-0.56, 0.56])
          k.box(0.18, 1.2, 0.2, x, 0, 0, CREAM, FLAT).box(0.24, 0.06, 0.26, x, 1.2, 0, CLAY, FLAT);
        G.add(k.mesh());
        turn.position.set(-0.46, 0, 0);
        for (const y of [0.06, 0.52, 1.05]) leafKit.box(0.9, 0.05, 0.04, 0.46, y, 0, GREEN, FLAT);
        for (let i = 0; i < 6; i++) leafKit.box(0.03, 1.02, 0.03, 0.03 + i * 0.172, 0.06, 0, GREEN, FLAT);
        leafKit.box(0.86, 0.42, 0.015, 0.46, 0.1, 0, '#3b7059', FLAT);
        for (let i = 0; i < 5; i++)
          leafKit.box(0.12, 0.12, 0.034, 0.116 + i * 0.172, 0.74, 0, OCHRE, { r: 0, rz: TURN });
        leafKit.box(0.08, 0.04, 0.08, 0.84, 0.6, 0, STEEL, FLAT);
        turn.add(leafKit.mesh());
        G.add(turn);
        return { parts: { door: turn }, setOpen: v => (turn.rotation.y = -1.7 * v) };
      },
    },
  };
});
