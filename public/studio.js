// The studio in the centre: the flat of a young designer. White brick, one emerald wall, black steel and a neon rocket.
// LAYOUT is an entry of OFFICES (world.js). It goes back to z = -3, and has a terrace on the street side.
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';
import { onTop } from './setup.js';
import { Surface, bricks, chance, glows, mix, soft } from './surface.js';

const W = 11.6,
  D = 8,
  BACK = -3,
  FRONT = 6, // where the terrace begins
  TOP = 2.85,
  BED = { x: 3.7, z: 0.5 }, // the glass walls of the bedroom
  BATH = { x: 9.2, z: 3.7, bend: 0.75 }, // the glass blocks, round at the corner
  DOOR = 4.5,
  NICHE = 1.2, // the arch in the emerald wall
  ROCKET = 3.2,
  VIEW = { x0: 7.55, x1: 9.85, y0: 1.02, y1: 2.4 }, // the wide window
  TILES = [3.85, 0.88, 7.3, TOP];

export const LAYOUT = {
  area: 'centre',
  shell: makeShell,
  estate: true, // brings its own low walls
  w: W,
  d: D,
  z0: BACK,
  view: [5.95, 0.5, 2.7, 14.3],
  doorX: DOOR,
  bike: [8.4, 9.1, 0],
  models: {
    bed: 'studioBed',
    bed2: 'studioArchBed',
    kitchen: 'studioKitchen',
    fridge: 'studioFridge',
    coffee: 'studioDrip',
    coffee2: 'studioEspresso',
    arcade: 'studioGames',
    arcade2: 'studioPinball',
    phone: 'studioPhone',
    desk: 'studioTrestle',
    desk2: 'studioBigDesk',
    staffdesk: 'studioBench',
    chair: 'studioChair',
    chair2: 'studioChair',
    door: 'studioDoor',
    oldSofa: 'studioPallets',
    sofa: 'studioSofa',
  },
  items: [
    ['bed', 1.3, -1.88, 0],
    ['studioRail', 0.42, -0.3, 1],
    ['fridge', 4.25, -2.63, 0],
    ['kitchen', 5.65, -2.66, 0],
    ['coffee', 7.05, -2.68, 0],
    ['studioBar', 5.5, -0.8, 0],
    ['desk', 8.7, -2.55, 0],
    ['studioPlans', 10.75, -2.68, 0],
    ['studioRecords', 0.36, 5.38, 1],
    ['phone', 0.36, 4.62, 1],
    ['studioTable', 2.2, 3.2, 1],
    ['studioButterfly', 1.25, 1.35, 0],
    ['studioEasel', 6.85, 1.75, 0],
    ['studioGreens', 7.7, 3.3, 0],
    ['arcade', 7.7, 4, 0],
    ['studioBeanbag', 6.35, 4.35, 0],
    ['studioTerrace', 8.1, 7, 0],
    ['studioGrill', 10.8, 6.85, 0],
    ['pot', 0.5, 6.55, 0],
  ],
  comb: [-1.36, 1.36], // the honeycomb lamps of your setup, on both sides of the window
  sofa: [0.62, 3.2, 1],
  hang: [['studioBike', 5.12, 1.28, 'left']],
  art: [
    [0.85, 1.65],
    [1.75, 1.65],
  ],
  desks: [
    [8.4, 0.35],
    [9.6, 0.35],
    [10.8, 0.35],
  ],
  // Walls you cannot walk through: x0, z0, x1, z1
  blocks: [
    [BED.x - 0.1, BACK, BED.x + 0.1, BED.z + 0.1],
    [0, BED.z - 0.1, 2.25, BED.z + 0.1],
    [0, FRONT - 0.1, 3.4, FRONT + 0.1],
    [5.75, FRONT - 0.1, W, FRONT + 0.1],
    [BATH.x - 0.1, BATH.z - 0.1, W, FRONT],
    [0, 7.5, 3.7, D],
    [5.3, 7.5, W, D],
  ],
  bulbs: [
    [2.3, 2.3, 2.9, 13, 8.5],
    [8.6, 2.4, -0.4, 13, 8.5],
  ],
  machines: [
    [9.3, 2],
    [10.85, 3.05],
    [10.1, 3.05],
  ], // the open rig, then the servers, see addMachines in world.js
};

const WHITE = '#f4f1ea',
  CREAM = '#efe6d6',
  EMERALD = '#12584a',
  EMERALD2 = '#1d7a66',
  INK = '#22252c',
  INK2 = '#343944',
  WOOD = '#d8ae7c',
  WOOD2 = '#b98a58',
  STEEL = '#b9c0ca',
  MUSTARD = '#eeb02c',
  CORAL = '#f0705c',
  SKY = '#8ec3e6',
  LEAF = '#3f8f4c',
  LEAF2 = '#6bb35a',
  LAMP = '#ffe2a0',
  FLAT = { r: 0 };
let tools; // what art.js gives to addItems

/* ---- floors and brick walls, painted ---- */
const slab = (s, x0, z0, x1, z1, color, y) => s.quad(x0, -z1, x1, -z0, color, y);

// Boards in the zigzag of an old city floor. Cut into squares of one board wide, every board is LONG squares.
function herringbone(s, x0, z0, x1, z1) {
  const wide = 0.175,
    LONG = 4,
    gap = 0.006,
    cut = (a, b, c, d, color) => {
      const p = [Math.max(x0, a + gap), Math.max(z0, b + gap), Math.min(x1, c - gap), Math.min(z1, d - gap)];
      if (p[2] > p[0] && p[3] > p[1]) slab(s, ...p, color, 0.002);
    };
  const nx = Math.ceil((x1 - x0) / wide),
    nz = Math.ceil((z1 - z0) / wide);
  for (let j = -LONG; j < nz; j++)
    for (let i = -LONG; i < nx; i++) {
      const turn = (((i - j) % (2 * LONG)) + 2 * LONG) % (2 * LONG),
        x = x0 + i * wide,
        z = z0 + j * wide,
        color = mix(0xd2a673, 0xecca9c, chance(i, j));
      if (turn === 0) cut(x, z, x + LONG * wide, z + wide, color);
      if (turn === 2 * LONG - 1) cut(x, z, x + wide, z + LONG * wide, mix(color, 0xc79763, 0.25));
    }
}

function floors() {
  const s = new Surface(
    (u, v, lift) => [u, lift, -v],
    (u, v) => (v > -FRONT ? soft(u, 0.9) * soft(-v - BACK, 0.9) : 1),
  );
  // The bathroom: small tiles, pink and white
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 12; j++) {
      const x = BATH.x + 0.05 + i * 0.2,
        z = BATH.z + 0.05 + j * 0.19;
      // not outside the round corner
      if (Math.hypot(Math.min(0, i * 0.2 - BATH.bend), Math.min(0, j * 0.19 - BATH.bend)) > BATH.bend + 0.02) continue;
      slab(s, x, z, x + 0.19, z + 0.18, (i + j) % 2 ? 0xf6eee6 : 0xf0a99a, 0.006);
    }
  // Grey boards on the terrace
  for (let z = FRONT, j = 0; z < D - 0.05; z += 0.2, j++)
    for (let x = -((j * 1.3) % 2.4); x < W; x += 2.4)
      slab(
        s,
        Math.max(-0.1, x),
        z + 0.01,
        Math.min(W + 0.05, x + 2.385),
        z + 0.192,
        mix(0x7c7670, 0x98918a, chance(x, z)),
        0.003,
      );
  // The carpet of the lounge: a cream sheet with big shapes, like a poster on the floor
  slab(s, 0.95, 1.75, 3.75, 4.7, 0x22252c, 0.006);
  slab(s, 1, 1.8, 3.7, 4.65, 0xf1e7d4, 0.008);
  const slice = (x, z, r, from, color, y) => {
    const c = new THREE.Color(color),
      at = i => [x + Math.cos(from + (i * Math.PI) / 16) * r, Math.sin(from + (i * Math.PI) / 16) * r - z];
    for (let i = 0; i < 16; i++) for (const p of [[x, -z], at(i), at(i + 1)]) s.corner(...p, y, c);
  };
  slice(3.7, 3.5, 0.9, Math.PI / 2, 0xeeb02c, 0.01);
  slice(2.1, 4.65, 0.75, 0, 0x12584a, 0.01);
  slice(2.35, 1.8, 0.7, Math.PI, 0xf0705c, 0.01);
  for (let i = 0; i < 4; i++) slab(s, 3.05 + i * 0.14, 2.62, 3.12 + i * 0.14, 2.72 + i * 0.05, 0x22252c, 0.01);
  // Under the desks of the team lies a giant cutting mat
  slab(s, 7.65, -0.3, 11.45, 2.1, 0x12584a, 0.006);
  for (let x = 7.8; x < 11.4; x += 0.3) slab(s, x, -0.2, x + 0.012, 2, 0x5fa893, 0.008);
  for (let z = -0.2; z < 2.05; z += 0.3) slab(s, 7.8, z, 11.4, z + 0.012, 0x5fa893, 0.008);
  // with a painted ruler, and the lines of a first cut
  slab(s, 7.65, 1.88, 11.45, 2.1, 0xeeb02c, 0.01);
  for (let i = 0; i < 38; i++) slab(s, 7.7 + i * 0.1, 1.88, 7.712 + i * 0.1, i % 5 ? 1.94 : 2, 0x22252c, 0.012);
  // Drafts that fell from the easel
  for (const [x, z, w, d, color] of [
    [6.15, 2.2, 0.3, 0.4, 0xfffaf0],
    [6.62, 2.75, 0.4, 0.3, 0xf0705c],
    [7.2, 2.55, 0.3, 0.4, 0xfffaf0],
  ]) {
    slab(s, x, z, x + w, z + d, color, 0.007);
    slab(s, x + w * 0.2, z + d * 0.2, x + w * 0.7, z + d * 0.55, 0x12584a, 0.009);
  }
  // Beside the bed
  slab(s, 0.25, -2.1, 2.95, -0.55, 0xe9dfcd, 0.006);
  for (let i = 0; i < 5; i++)
    slab(s, 0.25, -0.62 - i * 0.12, 2.95, -0.58 - i * 0.12, i % 2 ? 0xf0705c : 0x22252c, 0.008);
  // The big floor comes last: what is already covered by something above it then costs nothing to draw.
  herringbone(s, 0, BACK, W, FRONT);
  slab(s, -0.2, BACK - 0.2, W + 0.16, D + 0.12, 0xa57c50, -0.012);
  return s.mesh();
}

const WHITE_BRICK = { colors: [0xe4e6ea, 0xffffff], mortar: 0xd2d2d0 };
// A low brick wall seen from outside. side: 'front' looks to the street, 'right' to the neighbour.
function lowBricks(side, at, from, to, h) {
  const s = new Surface(
    side === 'front' ? (u, v, lift) => [u, v, at + lift] : (u, v, lift) => [at + lift, v, -u],
    (u, v) => soft(v, 0.4),
  );
  bricks(s, from, 0, to, h, WHITE_BRICK);
  return s.mesh();
}
function backWall() {
  const s = new Surface(
    (u, v, lift) => [u, v, BACK + lift],
    (u, v) => soft(v, 0.8) * soft(u, 1) * 1.16, // the sun never falls on this wall, so white needs a little help
  );
  bricks(s, 0, 0, W, TOP, { ...WHITE_BRICK, holes: [[VIEW.x0, VIEW.y0, VIEW.x1, VIEW.y1], TILES] });
  // Emerald tiles behind the kitchen, glazed by hand: no two are the same
  const [x0, y0, x1, y1] = TILES,
    size = 0.164;
  s.quad(x0, y0, x1, y1, 0x0c3f35);
  for (let i = 0; x0 + i * size < x1 - 0.05; i++)
    for (let j = 0; y0 + j * size < y1 - 0.02; j++) {
      const v = y0 + j * size;
      s.quad(
        x0 + i * size + 0.006,
        v + 0.006,
        Math.min(x1, x0 + (i + 1) * size),
        Math.min(y1, v + size),
        mix(0x12584a, 0x35a088, chance(i, j) ** 1.6),
        0.005,
      );
    }
  return s.mesh();
}

/* ---- the parts of the shell. b has the kits and the list of lamp light ---- */
// Tall houses behind the glass, on the back wall. Their windows are lamp light, so they come on in the evening.
function city(b) {
  const { x0, x1, y0, y1 } = VIEW,
    z = BACK;
  b.box(b.panes, x0, y0, z, x1, y1, z + 0.012, '#ffffff');
  for (let i = 0, x = x0; x < x1 - 0.1; i++) {
    const w = 0.16 + chance(i, 5) * 0.2,
      far = i % 2,
      top = y0 + (y1 - y0) * (0.28 + chance(i, 2) * 0.5),
      end = Math.min(x1, x + w);
    b.wall(x, y0, z, end, top, z + (far ? 0.02 : 0.028), mix(far ? 0x93a6bd : 0x5d7290, 0xc4a79a, chance(i, 9) * 0.5));
    if (i % 3 === 0) b.wall(x + w / 2 - 0.008, top, z, x + w / 2 + 0.008, Math.min(y1, top + 0.16), z + 0.02, INK2);
    for (let v = y0 + 0.08, j = 0; v < top - 0.07; v += 0.1, j++)
      for (let u = x + 0.05; u < end - 0.04; u += 0.075)
        if (chance(u, j) > 0.45) b.light.push([u, v, z + 0.034, 0.024, 0.034, 'back', 1]);
    x += w * (far ? 0.75 : 1);
  }
  // Black steel in front of it
  for (let i = 0; i <= 4; i++) {
    const x = x0 + ((x1 - x0) * i) / 4;
    b.wall(x - 0.022, y0, z, x + 0.022, y1, z + 0.07, INK);
  }
  for (const y of [y0, y0 + 0.92, y1]) b.wall(x0 - 0.02, y - 0.022, z, x1 + 0.02, y + 0.022, z + 0.07, INK);
  b.wall(x0 - 0.08, y0 - 0.07, z, x1 + 0.08, y0 - 0.02, z + 0.2, WOOD);
}

// The emerald wall, with an arch cut out of it and lamps behind the shelves
function emeraldWall(b) {
  const half = 0.46,
    depth = 0.26,
    z0 = NICHE - half - 0.08,
    z1 = NICHE + half + 0.08;
  b.wall(-0.2, 0, BACK, 0, TOP, z0, EMERALD);
  b.wall(-0.2, 0, z1, 0, TOP, FRONT + 0.1, EMERALD);
  const shape = new THREE.Shape(),
    hole = new THREE.Path();
  shape.moveTo(-z1, 0).lineTo(-z0, 0).lineTo(-z0, TOP).lineTo(-z1, TOP);
  hole
    .moveTo(-NICHE - half, 0.3)
    .lineTo(-NICHE + half, 0.3)
    .lineTo(-NICHE + half, 1.85)
    .absarc(-NICHE, 1.85, half, 0, Math.PI, false);
  shape.holes.push(hole);
  const arch = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 });
  arch.rotateY(Math.PI / 2);
  b.k.add(arch, EMERALD, -depth, 0, 0);
  b.wall(-depth - 0.04, 0.2, z0, -depth, 2.4, z1, '#f2c98a');
  for (const y of [0.3, 0.78, 1.26, 1.74]) b.wall(-depth, y, NICHE - half, -0.02, y + 0.035, NICHE + half, WOOD);
  for (const y of [0.78, 1.26, 1.74])
    b.box(b.lit, -depth, y - 0.02, NICHE - half + 0.04, -depth + 0.03, y, NICHE + half - 0.04, LAMP);
  // What a designer keeps: books by colour, a camera, pots from Bamessing, small figures
  const on = (y, z) => [-0.13, y + 0.035, NICHE - z];
  for (let i = 0; i < 9; i++)
    b.k.box(
      0.17,
      0.24 + (i % 3) * 0.04,
      0.048,
      ...on(0.3, -0.38 + i * 0.054),
      [CORAL, CORAL, MUSTARD, MUSTARD, CREAM, EMERALD2, EMERALD2, SKY, INK][i],
      FLAT,
    );
  b.k
    .cyl(0.08, 0.1, 0.2, ...on(0.3, 0.28), '#8a4a2e', { seg: 10 })
    .ball(0.24, 0.2, 0.24, -0.13, 0.62, 0.92, LEAF2, { seg: 7 });
  b.k.box(0.12, 0.13, 0.2, ...on(0.78, -0.24), INK, { r: 0.02 });
  b.k.cyl(0.05, 0.05, 0.07, -0.05, 0.88, NICHE + 0.24, STEEL, { seg: 12, rz: Math.PI / 2 });
  b.k
    .cyl(0.05, 0.09, 0.16, ...on(0.78, 0.04), MUSTARD, { seg: 10 })
    .cyl(0.03, 0.05, 0.1, -0.13, 0.975, NICHE - 0.04, MUSTARD, { seg: 10 });
  for (let i = 0; i < 3; i++)
    b.k.box(0.17, 0.035, 0.24, -0.13, 0.815 + i * 0.035, NICHE - 0.3, [WHITE, SKY, CORAL][i], FLAT);
  b.k
    .ball(0.22, 0.2, 0.22, -0.13, 1.39, NICHE + 0.22, '#c8643f', { seg: 10 })
    .cyl(0.05, 0.07, 0.07, -0.13, 1.46, NICHE + 0.22, '#8a4a2e', { seg: 10 });
  for (const [z, h, c] of [
    [-0.02, 0.2, INK],
    [-0.13, 0.28, WOOD2],
    [-0.24, 0.17, CORAL],
  ])
    b.k
      .cyl(0.02, 0.035, h, -0.13, 1.295, NICHE + z, c, { seg: 7 })
      .ball(0.07, 0.08, 0.07, -0.13, 1.32 + h, NICHE + z, c, { seg: 7 });
  b.k.cyl(0.07, 0.05, 0.1, ...on(1.74, 0), WHITE, { seg: 10 });
  for (let i = 0; i < 6; i++)
    b.k.ball(
      0.09,
      0.09,
      0.09,
      -0.1 + (i % 2) * 0.05,
      1.9 - (i > 3 ? 0.16 : 0),
      NICHE - 0.15 + i * 0.06,
      i % 2 ? LEAF : LEAF2,
      { seg: 6 },
    );
  b.light.push([0.012, 1.35, NICHE, 0.95, 1.4, 'left', 0.3]);
}

// A rocket of glass tubes above the sofa
function neon(b) {
  const lean = 0.5,
    tube = (points, color) => {
      const at = ([u, v]) => [
        0.075,
        1.83 + (v * Math.cos(lean) - u * Math.sin(lean)) * 1.18,
        ROCKET - (u * Math.cos(lean) + v * Math.sin(lean)) * 1.18,
      ];
      for (let i = 1; i < points.length; i++) b.lit.rod(at(points[i - 1]), at(points[i]), 0.026, color, 5);
    },
    ring = (x, y, r) =>
      Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 0.628) * r, y + Math.sin(i * 0.628) * r]),
    side = [
      [0, 0.66],
      [0.1, 0.52],
      [0.17, 0.34],
      [0.2, 0.12],
      [0.18, -0.1],
      [0.12, -0.28],
    ];
  tube([...side, ...side.map(([u, v]) => [-u, v]).reverse()], '#ff7d86');
  for (const s of [-1, 1])
    tube(
      [
        [s * 0.2, 0.04],
        [s * 0.36, -0.16],
        [s * 0.36, -0.38],
        [s * 0.14, -0.24],
      ],
      '#ff7d86',
    );
  tube(ring(0, 0.24, 0.085), '#8ff5dc');
  tube(
    [
      [-0.09, -0.35],
      [-0.05, -0.52],
      [0, -0.44],
      [0.02, -0.68],
      [0.07, -0.46],
      [0.1, -0.35],
    ],
    '#ffcf4a',
  );
  for (const [u, v] of [
    [0.5, 0.42],
    [-0.52, 0.2],
    [0.55, -0.3],
  ]) {
    tube(
      [
        [u - 0.06, v],
        [u + 0.06, v],
      ],
      '#ffcf4a',
    );
    tube(
      [
        [u, v - 0.06],
        [u, v + 0.06],
      ],
      '#ffcf4a',
    );
  }
}

// Black steel and glass around the bed. You sleep behind a curtain, and still see the light of the city.
function bedroom(b) {
  const high = 2.2,
    { x, z } = BED,
    way = 2.25; // here the curtain begins
  b.box(b.clear, x - 0.008, 0.06, BACK, x + 0.008, high, z, '#cfeae6');
  b.box(b.clear, 0, 0.06, z - 0.008, way, high, z + 0.008, '#cfeae6');
  for (const y of [0, 1.5, high]) {
    b.wall(x - 0.025, y, BACK, x + 0.025, y + 0.05, z + 0.025, INK);
    b.wall(0, y, z - 0.025, way, y + 0.05, z + 0.025, INK);
  }
  b.wall(way, high, z - 0.025, x + 0.025, high + 0.05, z + 0.025, INK);
  for (const q of [BACK + 0.02, -2.13, -1.25, -0.38, z])
    b.wall(x - 0.022, 0, q - 0.022, x + 0.022, high, q + 0.022, INK);
  for (const q of [0.75, 1.5, way]) b.wall(q - 0.022, 0, z - 0.022, q + 0.022, high, z + 0.022, INK);
  for (let i = 0; i < 6; i++)
    b.k.cyl(
      0.05,
      0.065,
      high - 0.12,
      way + 0.08 + i * 0.075,
      0.06,
      z - 0.08 + (i % 2) * 0.05,
      i % 2 ? '#e8dcc6' : '#f3ead9',
      { seg: 7 },
    );
  // The window beside the bed
  const z0 = -2.45,
    z1 = -1.05;
  b.box(b.panes, 0, 1.05, z0, 0.02, 2.3, z1, '#ffffff');
  for (const q of [z0, (z0 + z1) / 2, z1]) b.wall(0, 1.03, q - 0.022, 0.05, 2.32, q + 0.022, INK);
  for (const y of [1.03, 1.85, 2.28]) b.wall(0, y, z0, 0.05, y + 0.044, z1, INK);
  for (let i = 0; i < 5; i++)
    b.wall(
      0.03,
      0.5,
      z0 - 0.28 + i * 0.08,
      0.08 + (i % 2) * 0.03,
      2.42,
      z0 - 0.21 + i * 0.08,
      i % 2 ? '#e8dcc6' : '#f3ead9',
    );
  b.k.rod([0.06, 2.44, z0 - 0.35], [0.06, 2.44, z1 + 0.3], 0.014, INK, 5);
}

// Steel arms from the back wall, with lamps over the bar and over the long table of the team
function hangingLamps(b) {
  const y = 2.62,
    arm = (x, z) => {
      b.wall(x - 0.02, y, BACK, x + 0.02, y + 0.04, z, INK);
      b.k.rod([x, y - 0.35, BACK + 0.02], [x, y, BACK + 0.55], 0.012, INK, 4);
    };
  arm(4.75, -0.78);
  arm(6.25, -0.78);
  b.wall(4.6, y, -0.8, 6.4, y + 0.04, -0.76, INK);
  for (const [x, h] of [
    [4.85, 1.72],
    [5.5, 1.6],
    [6.15, 1.76],
  ]) {
    b.k.rod([x, h + 0.2, -0.78], [x, y, -0.78], 0.006, INK, 4);
    b.k.cyl(0.035, 0.15, 0.17, x, h + 0.05, -0.78, MUSTARD, { seg: 14 });
    b.lit.ball(0.12, 0.1, 0.12, x, h + 0.04, -0.78, LAMP, { seg: 8 });
  }
  b.light.push([5.5, 1.075, -0.8, 0.9, 0.28, 'floor', 0.6], [5.5, 0.022, 0.3, 1.5, 0.9, 'floor', 0.5]);
}

// Sketches, colours and a map of screens, with threads between them
function pinWall(b) {
  const x0 = 10.05,
    x1 = 11.5,
    y0 = 1.02,
    y1 = 2.5,
    z = BACK + 0.012,
    pin = (x, y, w, h, c, depth = 0.05) => b.wall(x, y, z, x + w, y + h, z + depth, c);
  pin(x0, y0, x1 - x0, y1 - y0, INK, 0.035);
  pin(x0 + 0.03, y0 + 0.03, x1 - x0 - 0.06, y1 - y0 - 0.06, '#c9a377', 0.04);
  // four screens of an app, in a row
  for (let i = 0; i < 4; i++) {
    const x = x0 + 0.1 + i * 0.2;
    pin(x, 2.04, 0.16, 0.34, WHITE);
    pin(x + 0.02, 2.24, 0.12, 0.1, [CORAL, EMERALD2, MUSTARD, SKY][i], 0.054);
    for (let j = 0; j < 3; j++) pin(x + 0.02, 2.08 + j * 0.045, 0.06 + chance(i, j) * 0.06, 0.02, INK2, 0.054);
  }
  pin(x0 + 0.98, 1.98, 0.36, 0.42, MUSTARD); // a poster
  b.k.ball(0.22, 0.22, 0.01, x0 + 1.16, 2.22, z + 0.054, CORAL, { seg: 14 });
  pin(x0 + 0.98, 1.98, 0.36, 0.12, EMERALD, 0.055);
  // sticky notes
  for (let i = 0; i < 12; i++)
    pin(
      x0 + 0.1 + (i % 4) * 0.13,
      1.5 + ((i / 4) | 0) * 0.14 + (i % 2) * 0.012,
      0.105,
      0.105,
      ['#ffe27a', '#ff9d8c', '#a6e3cd', '#bcdcf5'][(i * 7 + ((i / 4) | 0)) % 4],
    );
  pin(x0 + 0.68, 1.42, 0.3, 0.46, WHITE); // a drawing of a chair
  const line = (a, c, color) => b.k.rod([x0 + a[0], a[1], z + 0.06], [x0 + c[0], c[1], z + 0.06], 0.007, color, 4);
  line([0.76, 1.78], [0.78, 1.62], INK);
  line([0.78, 1.62], [0.9, 1.62], INK);
  line([0.78, 1.62], [0.75, 1.48], INK);
  line([0.9, 1.62], [0.92, 1.48], INK);
  for (let i = 0; i < 6; i++)
    pin(
      x0 + 1.04 + (i % 2) * 0.14,
      1.46 + ((i / 2) | 0) * 0.14,
      0.13,
      0.13,
      [EMERALD, EMERALD2, MUSTARD, CORAL, CREAM, INK][i],
    ); // colours
  pin(x0 + 0.1, 1.1, 0.5, 0.32, '#dfeaf2');
  line([0.14, 1.16], [0.28, 1.24], CORAL);
  line([0.28, 1.24], [0.38, 1.21], CORAL);
  line([0.38, 1.21], [0.55, 1.36], CORAL);
  pin(x0 + 0.68, 1.1, 0.62, 0.24, WHITE);
  for (let i = 0; i < 5; i++)
    b.k.ball(
      0.06,
      0.06 + chance(i) * 0.08,
      0.01,
      x0 + 0.76 + i * 0.115,
      1.22,
      z + 0.054,
      [INK, CORAL, EMERALD2][i % 3],
      { seg: 8 },
    );
  line([0.18, 2.06], [0.42, 1.62], CORAL);
  line([0.42, 1.62], [0.8, 1.86], CORAL);
  // two small lamps above it
  for (const x of [10.45, 11.1]) {
    b.k
      .rod([x, 2.62, BACK], [x, 2.66, BACK + 0.24], 0.01, INK, 4)
      .cyl(0.03, 0.055, 0.09, x, 2.6, BACK + 0.25, INK, { seg: 10 });
    b.light.push([x, 2.1, BACK + 0.075, 0.5, 0.75, 'back', 0.5]);
  }
}

// A small bathroom of glass blocks. The shower stands in the round corner.
function bathroom(b) {
  const size = 0.24,
    rows = 6,
    { x, z, bend } = BATH,
    places = []; // where each column of blocks stands: x, z, turn
  for (let q = FRONT - size / 2 - 0.05; q > z + bend; q -= size) places.push([x, q, Math.PI / 2]);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + ((i + 0.5) / 5) * (Math.PI / 2);
    places.push([x + bend + Math.cos(a) * bend, z + bend + Math.sin(a) * bend, -a + Math.PI / 2]);
  }
  for (let q = x + bend + size / 2; q < 10.4; q += size) places.push([q, z, 0]);
  places.forEach(([px, pz, ry], i) => {
    for (let j = 0; j < rows; j++) {
      b.blocks.box(size - 0.022, size - 0.022, 0.1, px, j * size + 0.011, pz, mix(0xbfe3dc, 0xf2fbf8, chance(i, j)), {
        r: 0,
        ry,
      });
      b.blocks.box(
        size * 0.6,
        size * 0.6,
        0.115,
        px,
        j * size + size * 0.2,
        pz,
        mix(0x9fd4cb, 0xdff5f0, chance(j, i)),
        { r: 0, ry },
      );
    }
    b.k.box(size + 0.02, 0.04, 0.13, px, rows * size, pz, INK, { r: 0, ry });
  });
  // shower
  b.k.cyl(0.52, 0.52, 0.05, x + 0.7, 0.006, z + 0.7, WHITE, { seg: 20 });
  b.k
    .rod([x + 0.34, 0.05, z + 0.34], [x + 0.34, 2.05, z + 0.34], 0.018, INK, 6)
    .rod([x + 0.34, 2.05, z + 0.34], [x + 0.68, 2.05, z + 0.68], 0.016, INK, 6);
  b.k.cyl(0.15, 0.15, 0.025, x + 0.68, 2, z + 0.68, INK, { seg: 16 });
  b.box(b.clear, x + 1.26, 0.05, z + 0.12, x + 1.275, 1.75, z + 1.05, '#cfeae6');
  for (const q of [z + 0.12, z + 1.05]) b.wall(x + 1.255, 0, q - 0.015, x + 1.285, 1.75, q + 0.015, INK);
  b.wall(x + 1.255, 1.73, z + 0.12, x + 1.285, 1.76, z + 1.05, INK);
  // basin, with a round mirror on a steel leg
  b.wall(x + 0.1, 0.45, 4.92, x + 0.5, 0.72, 5.52, WOOD2);
  b.k
    .box(0.44, 0.04, 0.64, x + 0.3, 0.72, 5.22, WHITE, FLAT)
    .cyl(0.17, 0.12, 0.1, x + 0.32, 0.76, 5.22, WHITE, { seg: 16 });
  b.k
    .rod([x + 0.13, 0.76, 5.22], [x + 0.13, 1, 5.22], 0.012, MUSTARD, 5)
    .rod([x + 0.13, 1, 5.22], [x + 0.26, 0.98, 5.22], 0.012, MUSTARD, 5);
  b.k
    .cyl(0.33, 0.33, 0.02, x + 0.1, 1.44, 5.22, INK, { seg: 24, rz: Math.PI / 2 })
    .cyl(0.3, 0.3, 0.03, x + 0.1, 1.435, 5.22, '#eaf6f8', { seg: 24, rz: Math.PI / 2 });
  b.wall(x + 0.08, 0.76, 5.2, x + 0.1, 1.15, 5.24, INK);
  // toilet, against the right wall
  b.k.ball(0.5, 0.3, 0.4, 11, 0.24, 5.35, WHITE, { n: 2.6 }).box(0.2, 0.68, 0.44, 11.36, 0, 5.35, WHITE, { r: 0.03 });
  b.k.box(0.42, 0.03, 0.36, 11.02, 0.38, 5.35, EMERALD2, { r: 0.012 });
  // towels, a round carpet
  b.k
    .box(0.5, 0.3, 0.05, 10.45, 0.52, FRONT - 0.09, CORAL, { r: 0.015 })
    .box(0.3, 0.24, 0.05, 10.92, 0.58, FRONT - 0.09, MUSTARD, { r: 0.015 });
  b.k.cyl(0.34, 0.34, 0.015, 10.2, 0.007, 5.2, CREAM, { seg: 20 });
  b.light.push([10.3, 0.065, 4.85, 1.3, 1.1, 'floor', 0.6]);
}

// Low walls in brick, and the terrace on the street
function outside(b) {
  const low = 0.52,
    cap = (x0, z0, x1, z1, y) => b.wall(x0, y, z0, x1, y + 0.05, z1, INK);
  // between the rooms and the terrace: with a wide way out
  for (const [x0, x1] of [
    [0, 3.4],
    [5.75, W],
  ]) {
    b.wall(x0, 0, FRONT - 0.06, x1, low, FRONT + 0.055, WHITE);
    cap(x0, FRONT - 0.09, x1, FRONT + 0.09, low);
  }
  b.wall(3.4, 0.002, FRONT - 0.03, 5.75, 0.014, FRONT + 0.03, INK);
  // the right side
  b.wall(W, 0, BACK, W + 0.11, low, D, WHITE);
  cap(W - 0.03, BACK, W + 0.15, D + 0.1, low);
  // the street side, with a rail of steel on top
  for (const [x0, x1] of [
    [-0.1, DOOR - 0.55],
    [DOOR + 0.55, W + 0.11],
  ]) {
    b.wall(x0, 0, D - 0.12, x1, 0.4, D - 0.01, WHITE);
    cap(x0, D - 0.16, x1, D + 0.05, 0.4);
    for (const y of [0.62, 0.78]) b.k.rod([x0, y, D - 0.06], [x1, y, D - 0.06], 0.012, INK, 4);
    b.wall(x0, 0.92, D - 0.09, x1, 0.96, D - 0.03, INK);
    const n = Math.round((x1 - x0) / 1.15);
    for (let i = 0; i <= n; i++) b.k.box(0.03, 0.5, 0.03, x0 + ((x1 - x0) * i) / n, 0.44, D - 0.06, INK, FLAT);
  }
  b.wall(-0.12, 0, FRONT + 0.1, 0, 0.9, D, WHITE);
  cap(-0.15, FRONT + 0.1, 0.03, D + 0.05, 0.9);
  // flower boxes along the rail
  for (const [x0, x1, seed] of [
    [1.1, 3.5, 1],
    [5.4, 7, 2],
    [9.4, 11.3, 3],
  ]) {
    b.wall(x0, 0.04, D - 0.5, x1, 0.42, D - 0.2, seed === 2 ? MUSTARD : INK2);
    const n = Math.round((x1 - x0) / 0.26);
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.1 + (i * (x1 - x0 - 0.2)) / (n - 1),
        h = 0.24 + chance(i, seed) * 0.26;
      b.k.ball(0.32, h, 0.28, x, 0.42 + h * 0.3, D - 0.35, i % 2 ? LEAF : LEAF2, { seg: 6 });
      if (i % 2)
        b.k.ball(0.08, 0.08, 0.08, x + 0.04, 0.46 + h * 0.75, D - 0.28, [CORAL, MUSTARD, '#f7a8bd'][i % 3], { seg: 5 });
    }
  }
  // a string of lamps from the house to three posts
  const string = (a, c) => {
      const n = Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 0.42),
        at = i => {
          const t = i / n;
          return [
            a[0] + (c[0] - a[0]) * t,
            a[1] + (c[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.32,
            a[2] + (c[2] - a[2]) * t,
          ];
        };
      for (let i = 0; i < n; i++) {
        b.k.rod(at(i), at(i + 1), 0.007, INK, 3);
        if (i) b.lit.box(0.06, 0.08, 0.06, at(i)[0], at(i)[1] - 0.085, at(i)[2], '#ffdc8c', FLAT);
      }
    },
    posts = [
      [0.05, 2.35, D - 0.06],
      [6, 2.35, D - 0.06],
      [W + 0.05, 2.35, D - 0.06],
    ];
  for (const [x, h, z] of posts) b.k.box(0.05, h, 0.05, x, 0, z, INK, FLAT);
  string([0, TOP, FRONT + 0.08], posts[0]);
  string(posts[0], posts[1]);
  string(posts[1], posts[2]);
  b.light.push([2.4, 0.022, 7, 2, 0.85, 'floor', 0.55], [8.4, 0.022, 7, 2.6, 0.85, 'floor', 0.6]);
  // A skateboard, left where the ride ended
  b.k.box(0.72, 0.02, 0.2, 4.35, 0.1, 1.95, EMERALD2, { r: 0.008, ry: 0.5 });
  for (const s of [-0.24, 0.24])
    b.k.cyl(0.035, 0.035, 0.2, 4.35 + s * 0.88, 0, 1.95 - s * 0.48, CORAL, { seg: 8, rx: Math.PI / 2 });
  // The cat of the street likes this wall
  const y = low + 0.05,
    c = '#d98a3d';
  b.k
    .ball(0.4, 0.17, 0.2, 7.3, y + 0.075, FRONT, c, { seg: 10 })
    .ball(0.16, 0.14, 0.15, 7.52, y + 0.11, FRONT + 0.02, c, { seg: 9 });
  for (const s of [-0.04, 0.04]) b.k.cyl(0.002, 0.026, 0.06, 7.53, y + 0.16, FRONT + 0.02 + s, c, { seg: 4 });
  b.k
    .rod([7.12, y + 0.05, FRONT + 0.02], [7.06, y - 0.16, FRONT + 0.11], 0.02, c, 5)
    .ball(0.1, 0.08, 0.1, 7.28, y + 0.13, FRONT, CREAM, { seg: 6 });
}

function makeShell(o, low, glass) {
  const g = new THREE.Group(),
    b = {
      k: new tools.Kit(),
      lit: new tools.Kit(), // always bright
      panes: new tools.Kit(), // windows, the colour of the sky
      clear: new tools.Kit(), // glass you see through
      blocks: new tools.Kit(), // glass you only see light through
      light: [],
      // from one corner to the other
      box: (kit, x0, y0, z0, x1, y1, z1, c) =>
        kit.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, c, FLAT),
      wall: (...a) => b.box(b.k, ...a),
    };
  // The back wall stands a little behind its bricks, so that the two do not flicker.
  b.wall(-0.2, 0, BACK - 0.2, W + 0.11, TOP, BACK - 0.01, WHITE);
  b.wall(-0.25, TOP, BACK - 0.25, W + 0.15, TOP + 0.07, BACK + 0.05, INK);
  b.wall(-0.3, TOP, BACK, 0.05, TOP + 0.07, FRONT + 0.14, INK);
  for (const f of [city, emeraldWall, neon, bedroom, hangingLamps, pinWall, bathroom, outside]) f(b);
  b.light.push(
    [2.6, 0.022, 3.2, 2.2, 2.1, 'floor', 0.18],
    [9.4, 0.022, 0.4, 2.2, 1.9, 'floor', 0.4],
    [1.6, 0.022, -0.9, 1.6, 1.3, 'floor', 0.4],
    [7.4, 0.022, 4.7, 1.5, 1.1, 'floor', 0.3],
  );

  const clearMesh = b.clear.mesh(
      new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false }),
      false,
    ),
    blocks = b.blocks.mesh(
      new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, emissive: 0xc98a4e }),
      false,
    ),
    shine = glows(b.light),
    halo = glows([
      [0.014, 1.83, ROCKET, 1.5, 1.2, 'left', 0.42],
      [1.2, 0.024, ROCKET, 1, 1.6, 'floor', 0.3],
    ]),
    ground = floors();
  clearMesh.renderOrder = 3;
  // The light of the neon is pink, not the yellow of the lamps.
  const pink = new THREE.Color(1, 0.1, 0.24),
    c = halo.geometry.attributes.color;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * pink.r, c.getX(i) * pink.g, c.getX(i) * pink.b);
  g.add(
    ground,
    backWall(),
    lowBricks('front', D, -0.1, DOOR - 0.55, 0.4),
    lowBricks('front', D, DOOR + 0.55, W + 0.11, 0.4),
    lowBricks('right', W + 0.12, -D, -BACK, 0.52),
    b.k.mesh(),
    b.lit.mesh(tools.glow, false),
    b.panes.mesh(glass, false),
    blocks,
    clearMesh,
    shine,
    halo,
  );
  g.traverse(m => m.isMesh && (m.userData.own = true));
  // By day the lamps only just show. In the evening the whole place glows, and the rocket most of all.
  g.userData.light = (sun, dark) => {
    shine.material.opacity = 0.16 + 0.74 * dark;
    halo.material.opacity = 0.08 + 0.92 * Math.sqrt(dark);
    blocks.material.emissiveIntensity = 0.5 * dark; // somebody left the light on in there
  };
  return g;
}

/* ---- the things in the studio ---- */
addItems(kit => {
  tools = kit;
  const { Kit, glow } = kit,
    put = (G, k, info = {}) => (G.add(k.mesh()), info),
    shining = (G, s) => G.add(s.mesh(glow, false)),
    cushion = (k, x, y, z, c, ry = 0) => k.box(0.42, 0.38, 0.14, x, y, z, c, { r: 0.055, ry, rx: -0.24 }),
    play = z => ({ spots: { play: { at: [0, 0, z], turn: Math.PI, from: [0, 0, z + 0.15], play: 'game' } } }),
    drink = { spots: { drink: { at: [0, 0, 0.66], turn: Math.PI, from: [0, 0, 0.8], play: 'drink' } } },
    work = (z, from) => ({ spots: { work: { at: [0, 0, z], turn: Math.PI, from, play: 'type', seated: true } } }),
    // Leaves on stems, out of a pot at x, y, z
    leaves = (k, x, y, z, n, size, seed = 0) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed,
          out = size * (0.16 + (i % 3) * 0.1),
          h = size * (0.42 + (i % 4) * 0.14),
          px = x + Math.cos(a) * out,
          pz = z + Math.sin(a) * out;
        k.rod([x, y, z], [px, y + h, pz], 0.008, LEAF, 3);
        k.ball(size * 0.2, size * 0.4, 0.03, px, y + h, pz, i % 2 ? LEAF : LEAF2, {
          ry: Math.PI / 2 - a,
          rx: 0.6 + (i % 3) * 0.2,
          seg: 6,
        });
      }
    },
    // A screen on a foot, with a drawing program on it
    screen = (k, s, x, y, z, w, h) => {
      k.box(w + 0.03, h + 0.03, 0.022, x, y, z, INK, FLAT).box(0.035, 0.14, 0.02, x, y - 0.12, z - 0.02, INK, FLAT);
      k.box(0.2, 0.012, 0.14, x, y - 0.13, z - 0.02, INK, FLAT);
      s.box(w, h, 0.004, x, y + 0.015, z + 0.012, '#f3f0e8', FLAT);
      s.box(w * 0.14, h, 0.003, x - w * 0.43, y + 0.015, z + 0.016, '#2b2f3a', FLAT);
      s.box(w * 0.34, h * 0.62, 0.003, x - w * 0.12, y + 0.015 + h * 0.2, z + 0.016, CORAL, FLAT);
      s.box(w * 0.26, h * 0.26, 0.003, x + w * 0.26, y + 0.015 + h * 0.56, z + 0.016, EMERALD2, FLAT);
      s.box(w * 0.26, h * 0.26, 0.003, x + w * 0.26, y + 0.015 + h * 0.2, z + 0.016, MUSTARD, FLAT);
      s.cyl(h * 0.17, h * 0.17, 0.003, x - w * 0.12, y + 0.015 + h * 0.5, z + 0.02, '#ffe9c9', {
        seg: 14,
        rx: Math.PI / 2,
      });
    },
    // Two beds share the way the blanket works: flat when made, round when somebody sleeps in it.
    sleepIn = (G, cover, stripe) => {
      const tidy = new Kit(),
        used = new Kit();
      tidy
        .box(1.62, 0.13, 1.4, 0, 0.3, 0.32, cover, { r: 0.05 })
        .box(1.63, 0.135, 0.22, 0, 0.3, -0.3, WHITE, { r: 0.05 });
      stripe(tidy);
      used.box(1.62, 0.12, 1.4, 0, 0.3, 0.32, cover, { r: 0.05 });
      used.ball(0.98, 0.48, 1.3, -0.34, 0.48, 0.36, cover, { n: 4, seg: 14 });
      used.ball(0.94, 0.44, 0.22, -0.34, 0.5, -0.22, WHITE, { n: 4, seg: 14 });
      const a = tidy.mesh(),
        c = used.mesh();
      c.visible = false;
      G.add(a, c);
      return {
        spots: { sleep: { at: [-0.34, 0, 0], turn: 0, from: [1.45, 0, 0.6], play: 'sleep', height: 0.4 } },
        setInUse(s, on) {
          a.visible = !on;
          c.visible = on;
        },
      };
    };

  return {
    studioBed: {
      label: 'Low bed',
      size: [1.8, 0.9, 2.1],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        // on wooden pallets, painted white
        for (let i = 0; i < 9; i++) k.box(1.9, 0.05, 0.16, 0, 0.15, -0.92 + i * 0.235, i % 2 ? WOOD : '#e2bd8f', FLAT);
        for (const x of [-0.8, 0, 0.8]) k.box(0.12, 0.15, 2.05, x, 0, 0.02, WOOD2, FLAT);
        k.box(1.62, 0.16, 1.98, 0, 0.2, 0.02, WHITE, { r: 0.05 });
        for (const x of [-0.4, 0.4]) k.ball(0.66, 0.17, 0.4, x, 0.44, -0.72, x < 0 ? '#ffffff' : '#dfe8e4', { n: 3.2 });
        cushion(k, 0.42, 0.4, -0.46, MUSTARD, 0.15);
        // a crate with a lamp and a book
        k.box(0.36, 0.34, 0.34, -1.08, 0, -0.8, WOOD2, FLAT).box(
          0.28,
          0.24,
          0.02,
          -1.08,
          0.05,
          -0.625,
          '#7d5a38',
          FLAT,
        );
        k.box(0.2, 0.035, 0.15, -1.1, 0.34, -0.72, CORAL, { r: 0, ry: 0.3 }).cyl(
          0.045,
          0.05,
          0.04,
          -1.08,
          0.34,
          -0.87,
          INK,
        );
        s.ball(0.17, 0.17, 0.17, -1.08, 0.46, -0.87, LAMP, { seg: 10 });
        shining(G, s);
        G.add(k.mesh());
        return sleepIn(G, '#2f3b52', t => {
          // wax print at the foot: suns on ink
          t.box(1.64, 0.137, 0.5, 0, 0.3, 0.74, CORAL, { r: 0.04 });
          for (let i = 0; i < 12; i++)
            t.cyl(
              0.085,
              0.085,
              0.006,
              -0.66 + (i % 6) * 0.264,
              0.436,
              0.62 + ((i / 6) | 0) * 0.24,
              i % 2 ? CREAM : MUSTARD,
              { seg: 9 },
            );
        });
      },
    },
    studioArchBed: {
      label: 'Arch bed',
      size: [1.9, 1.5, 2.1],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1.76, 0.24, 2.05, 0, 0.05, 0.02, EMERALD, { r: 0.04 });
        // the head: ribs of green velvet under a round top
        for (let i = 0; i < 9; i++) {
          const x = -0.86 + i * 0.215;
          k.box(
            0.21,
            0.72 + Math.sqrt(1 - (x / 1.02) ** 2) * 0.72,
            0.12,
            x,
            0.05,
            -1.02,
            i % 2 ? EMERALD2 : '#19695a',
            { r: 0.045 },
          );
        }
        s.box(1.6, 0.02, 0.02, 0, 0.035, 1.02, LAMP, FLAT).box(0.02, 0.02, 1.9, 0.86, 0.035, 0.05, LAMP, FLAT);
        k.box(1.62, 0.16, 1.98, 0, 0.22, 0.03, WHITE, { r: 0.05 });
        for (const x of [-0.4, 0.4]) k.ball(0.68, 0.19, 0.42, x, 0.45, -0.7, '#ffffff', { n: 3.2 });
        cushion(k, 0.42, 0.41, -0.46, CORAL, -0.1); // only on the side where nobody sleeps
        k.cyl(0.17, 0.17, 0.03, -1.08, 0.42, -0.8, WHITE, { seg: 18 })
          .cyl(0.02, 0.02, 0.42, -1.08, 0, -0.8, INK)
          .cyl(0.13, 0.13, 0.02, -1.08, 0, -0.8, INK, { seg: 14 });
        s.ball(0.2, 0.2, 0.2, -1.08, 0.56, -0.84, LAMP, { seg: 10 });
        shining(G, s);
        G.add(k.mesh());
        return sleepIn(G, '#ece5d8', t => {
          t.box(1.64, 0.137, 0.46, 0, 0.3, 0.7, MUSTARD, { r: 0.04 });
          for (let i = 0; i < 16; i++) t.box(0.03, 0.09, 0.02, -0.75 + i * 0.1, 0.21, 1.03, MUSTARD, FLAT);
        });
      },
    },
    studioRail: {
      label: 'Clothes',
      size: [1.3, 1.6, 0.45],
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.6, 0.6]) {
          k.rod([x, 0.03, 0], [x, 1.55, 0], 0.016, INK, 6).rod([x, 0.03, -0.2], [x, 0.03, 0.2], 0.016, INK, 5);
        }
        k.rod([-0.6, 1.55, 0], [0.6, 1.55, 0], 0.016, INK, 6).box(1.2, 0.03, 0.34, 0, 0.16, 0, WOOD, FLAT);
        const c = [INK, WHITE, CORAL, '#2f3b52', MUSTARD, '#6a7f8f', EMERALD2, CREAM, INK2];
        c.forEach((color, i) => {
          const x = -0.5 + i * 0.12,
            h = 0.62 + chance(i, 4) * 0.28;
          k.box(0.07, h, 0.38, x, 1.44 - h, 0, color, { r: 0, ry: (chance(i) - 0.5) * 0.25 });
          k.rod([x, 1.44, 0], [x, 1.56, 0], 0.006, STEEL, 3);
        });
        for (const [x, q] of [
          [-0.42, WHITE],
          [-0.1, CORAL],
          [0.3, INK],
        ])
          for (const s of [-0.05, 0.05]) k.box(0.08, 0.08, 0.24, x + s, 0.19, 0.02, q, FLAT);
        return put(G, k);
      },
    },
    studioKitchen: {
      label: 'Kitchen',
      size: [2.1, 2.1, 0.62],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(2.08, 0.78, 0.56, 0, 0.08, -0.01, INK, FLAT).box(2.04, 0.08, 0.48, 0, 0, -0.02, '#14161b', FLAT);
        k.box(2.12, 0.05, 0.64, 0, 0.86, 0, WOOD, { r: 0.012 });
        for (let i = 0; i < 4; i++) {
          const x = -0.78 + i * 0.52;
          k.box(0.5, 0.74, 0.02, x, 0.1, 0.28, i === 1 ? '#14161b' : INK2, FLAT);
          k.box(
            i === 1 ? 0.38 : 0.02,
            i === 1 ? 0.02 : 0.2,
            0.025,
            x + (i === 1 ? 0 : 0.18),
            i === 1 ? 0.72 : 0.56,
            0.3,
            MUSTARD,
            FLAT,
          );
        }
        s.box(0.32, 0.26, 0.005, -0.26, 0.3, 0.292, '#ffb85c', FLAT); // the oven is on
        // rings, a pot of stew, a sink
        k.box(0.52, 0.012, 0.44, -0.26, 0.91, 0.01, '#14161b', FLAT);
        for (const [x, z] of [
          [-0.38, -0.08],
          [-0.14, 0.1],
        ])
          k.cyl(0.085, 0.085, 0.01, x, 0.922, z, INK2, { seg: 12 });
        k.cyl(0.125, 0.115, 0.14, -0.38, 0.932, -0.08, CORAL, { seg: 16 }).cyl(
          0.13,
          0.13,
          0.015,
          -0.38,
          1.07,
          -0.08,
          '#c9503f',
          { seg: 16 },
        );
        k.ball(0.04, 0.03, 0.04, -0.38, 1.1, -0.08, INK, { seg: 6 });
        k.cyl(0.1, 0.09, 0.05, -0.14, 0.932, 0.1, INK, { seg: 14 }).rod(
          [-0.14, 0.96, 0.18],
          [-0.1, 0.97, 0.38],
          0.012,
          WOOD2,
          5,
        );
        k.box(0.46, 0.008, 0.34, 0.6, 0.912, 0.02, STEEL, FLAT).box(
          0.38,
          0.004,
          0.26,
          0.6,
          0.921,
          0.02,
          '#8b929d',
          FLAT,
        );
        k.rod([0.6, 0.91, -0.2], [0.6, 1.2, -0.2], 0.014, INK, 6).rod(
          [0.6, 1.2, -0.2],
          [0.6, 1.17, -0.02],
          0.014,
          INK,
          6,
        );
        // plantain, pepper and a board
        k.box(0.34, 0.025, 0.22, -0.82, 0.912, 0.08, WOOD2, { r: 0, ry: 0.15 });
        for (let i = 0; i < 3; i++)
          k.ball(0.26, 0.05, 0.05, -0.82, 0.955 + i * 0.012, 0.03 + i * 0.05, i % 2 ? '#d8c23a' : '#9fb23c', {
            seg: 7,
            ry: 0.15,
          });
        for (let i = 0; i < 3; i++)
          k.ball(0.055, 0.055, 0.055, 0.16 + i * 0.06, 0.94, 0.16 - (i % 2) * 0.05, i % 2 ? MUSTARD : '#d8412f', {
            seg: 7,
          });
        // one long shelf on the tiles
        k.box(2.1, 0.04, 0.24, 0, 1.6, -0.18, WOOD, FLAT);
        for (const x of [-0.85, 0.85]) k.rod([x, 1.42, -0.29], [x, 1.6, -0.09], 0.01, INK, 4);
        for (let i = 0; i < 5; i++)
          k.cyl(0.11, 0.09, 0.022, -0.82, 1.64 + i * 0.024, -0.18, i % 2 ? CREAM : SKY, { seg: 14 });
        for (let i = 0; i < 4; i++)
          k.cyl(
            0.045,
            0.045,
            0.13 + (i % 2) * 0.05,
            -0.55 + i * 0.12,
            1.64,
            -0.18,
            [MUSTARD, '#c8643f', WHITE, LEAF][i],
            { seg: 9 },
          );
        k.cyl(0.08, 0.06, 0.12, 0.62, 1.64, -0.18, WHITE, { seg: 10 });
        for (let i = 0; i < 7; i++)
          k.ball(
            0.12,
            0.1,
            0.12,
            0.56 + (i % 3) * 0.07,
            1.8 - (i > 4 ? 0.24 : 0) - (i % 2) * 0.05,
            -0.13 + (i > 4 ? 0.09 : 0),
            i % 2 ? LEAF : LEAF2,
            { seg: 6 },
          );
        for (let i = 0; i < 3; i++)
          k.cyl(0.035, 0.045, 0.2, 0.05 + i * 0.13, 1.64, -0.18, [INK, EMERALD2, CORAL][i], { seg: 8 });
        // pans hang under it
        k.rod([-0.4, 1.5, -0.12], [0.45, 1.5, -0.12], 0.008, INK, 4);
        for (const [x, r, c] of [
          [-0.28, 0.1, INK],
          [0, 0.08, '#b06a3c'],
          [0.26, 0.065, STEEL],
        ])
          k.rod([x, 1.5, -0.12], [x, 1.36, -0.14], 0.009, c, 4).cyl(r, r, 0.03, x, 1.34 - r, -0.15, c, {
            seg: 14,
            rx: Math.PI / 2,
          });
        s.box(2, 0.012, 0.03, 0, 1.588, -0.1, LAMP, FLAT);
        shining(G, s);
        return put(G, k);
      },
    },
    studioFridge: {
      label: 'Round fridge',
      size: [0.72, 1.6, 0.64],
      build(o, G) {
        const k = new Kit();
        k.box(0.7, 1.52, 0.56, 0, 0.06, -0.03, MUSTARD, { r: 0.09 }).box(0.6, 0.07, 0.46, 0, 0, -0.03, INK, FLAT);
        k.box(0.68, 0.44, 0.07, 0, 1.12, 0.24, '#f5bd3f', { r: 0.033 }).box(0.68, 0.98, 0.07, 0, 0.1, 0.24, '#f5bd3f', {
          r: 0.033,
        });
        for (const [y, h] of [
          [1.18, 0.2],
          [0.72, 0.28],
        ])
          k.box(0.035, h, 0.05, 0.25, y, 0.29, STEEL, { r: 0.012 });
        for (const [x, y, c] of [
          [-0.18, 0.86, WHITE],
          [-0.02, 0.76, CORAL],
          [-0.2, 0.62, SKY],
          [-0.12, 1.3, EMERALD2],
        ])
          k.box(0.12, 0.14, 0.006, x, y, 0.278, c, { r: 0, rz: x * 0.6 });
        k.box(0.36, 0.18, 0.3, -0.08, 1.58, -0.04, CORAL, { r: 0.03 }).cyl(
          0.07,
          0.07,
          0.01,
          -0.16,
          1.61,
          0.112,
          CREAM,
          { seg: 12, rx: Math.PI / 2 },
        ); // radio
        k.rod([0.06, 1.74, -0.1], [0.2, 2.02, -0.14], 0.006, STEEL, 4);
        return put(G, k);
      },
    },
    studioDrip: {
      label: 'Filter coffee',
      size: [0.72, 1.3, 0.5],
      build(o, G) {
        const k = trolley();
        // a glass jug under a paper filter, the slow way
        k.cyl(0.06, 0.1, 0.16, -0.14, 0.88, 0.02, '#8a5a3a', { seg: 12 }).cyl(
          0.11,
          0.035,
          0.13,
          -0.14,
          1.05,
          0.02,
          WHITE,
          { seg: 12 },
        );
        k.cyl(0.09, 0.09, 0.012, -0.14, 1.17, 0.02, '#4a2a1c', { seg: 12 });
        k.cyl(0.075, 0.1, 0.17, 0.16, 0.88, -0.06, EMERALD2, { seg: 14 })
          .rod([0.24, 0.94, -0.02], [0.34, 1.06, 0.03], 0.012, INK, 5)
          .ball(0.04, 0.04, 0.04, 0.16, 1.07, -0.06, INK, { seg: 6 });
        k.cyl(0.036, 0.03, 0.08, 0.14, 0.88, 0.14, CORAL, { seg: 9 });
        return put(G, k, drink);
      },
    },
    studioEspresso: {
      label: 'Espresso machine',
      size: [0.72, 1.45, 0.5],
      build(o, G) {
        const k = trolley(),
          s = new Kit();
        k.box(0.46, 0.05, 0.36, -0.09, 0.88, 0, INK, FLAT).box(0.46, 0.34, 0.15, -0.09, 0.93, -0.11, CORAL, {
          r: 0.03,
        });
        k.box(0.48, 0.14, 0.38, -0.09, 1.25, 0, CORAL, { r: 0.045 }).box(0.49, 0.025, 0.39, -0.09, 1.3, 0, STEEL, {
          r: 0.01,
        });
        for (const x of [-0.2, 0.02]) {
          k.cyl(0.035, 0.03, 0.05, x, 1.2, 0.09, STEEL, { seg: 10 }).rod([x, 1.2, 0.1], [x, 1.18, 0.24], 0.013, INK, 5);
          k.cyl(0.035, 0.028, 0.07, x, 0.93, 0.09, WHITE, { seg: 9 });
          s.ball(0.035, 0.035, 0.015, x, 1.35, 0.195, '#8ff5dc', { seg: 8 });
        }
        for (let i = 0; i < 4; i++)
          k.cyl(0.035, 0.028, 0.06, -0.24 + i * 0.1, 1.39, -0.05, [WHITE, MUSTARD, WHITE, EMERALD2][i], { seg: 9 });
        // the grinder
        k.box(0.13, 0.26, 0.18, 0.26, 0.88, -0.03, INK, { r: 0.02 }).cyl(
          0.09,
          0.04,
          0.15,
          0.26,
          1.14,
          -0.03,
          '#6b4028',
          { seg: 12 },
        );
        shining(G, s);
        return put(G, k, drink);
      },
    },
    studioBar: {
      label: 'Bar',
      size: [1.95, 1.05, 1.1],
      build(o, G) {
        const k = new Kit();
        k.box(1.8, 0.96, 0.44, 0, 0.04, -0.1, INK, FLAT).box(1.96, 0.06, 0.66, 0, 1, 0, WHITE, { r: 0.012 });
        for (let i = 0; i < 18; i++)
          k.cyl(0.05, 0.05, 0.92, -0.85 + i * 0.1, 0.06, 0.12, i % 2 ? EMERALD2 : EMERALD, { seg: 7 });
        k.rod([-0.9, 0.2, 0.24], [0.9, 0.2, 0.24], 0.016, MUSTARD, 6);
        // small stones in the top
        for (let i = 0; i < 34; i++)
          k.box(
            0.012 + chance(i, 3) * 0.018,
            0.002,
            0.018,
            -0.92 + chance(i, 1) * 1.84,
            1.06,
            -0.28 + chance(i, 2) * 0.56,
            [CORAL, MUSTARD, INK2, EMERALD2][i % 4],
            { r: 0, ry: i },
          );
        for (const x of [-0.62, 0, 0.62]) {
          k.cyl(0.17, 0.17, 0.07, x, 0.66, 0.58, MUSTARD, { seg: 16 }).cyl(0.175, 0.175, 0.015, x, 0.65, 0.58, INK, {
            seg: 16,
          });
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + 0.785;
            k.rod(
              [x + Math.cos(a) * 0.09, 0.66, 0.58 + Math.sin(a) * 0.09],
              [x + Math.cos(a) * 0.19, 0, 0.58 + Math.sin(a) * 0.19],
              0.012,
              INK,
              4,
            );
          }
          for (const s of [-1, 1])
            k.rod([x - 0.13, 0.24, 0.58 + s * 0.13], [x + 0.13, 0.24, 0.58 + s * 0.13], 0.009, INK, 4);
        }
        // fruit, a bottle of bissap and two glasses
        k.cyl(0.18, 0.1, 0.08, 0.5, 1.06, -0.05, '#c8643f', { seg: 16 });
        for (let i = 0; i < 6; i++)
          k.ball(
            0.1,
            0.1,
            0.1,
            0.5 + Math.cos(i * 1.05) * 0.08,
            1.16,
            -0.05 + Math.sin(i * 1.05) * 0.08,
            ['#e2792f', LEAF2, MUSTARD][i % 3],
            { seg: 7 },
          );
        k.cyl(0.05, 0.055, 0.2, -0.5, 1.06, -0.1, '#a3203f', { seg: 10 }).cyl(
          0.02,
          0.03,
          0.08,
          -0.5,
          1.26,
          -0.1,
          '#cfe4ea',
          { seg: 8 },
        );
        for (const x of [-0.34, -0.22]) k.cyl(0.032, 0.028, 0.1, x, 1.06, 0.02 + x * 0.2, '#c94a63', { seg: 8 });
        return put(G, k);
      },
    },
    studioTrestle: {
      label: 'Your desk',
      size: [1.6, 1.2, 0.72],
      build(o, G) {
        const clutter = onTop(G),
          top = new Kit(),
          k = new Kit(),
          s = new Kit();
        // an old door on two trestles
        k.box(1.6, 0.045, 0.72, 0, 0.655, 0, WOOD, { r: 0.01 });
        for (const x of [-0.58, 0.58]) {
          k.box(0.06, 0.05, 0.62, x, 0.605, 0, MUSTARD, FLAT);
          for (const z of [-0.26, 0.26])
            for (const d of [-0.14, 0.14]) k.rod([x + d, 0, z], [x, 0.62, z * 0.85], 0.017, MUSTARD, 5);
          k.rod([x - 0.08, 0.25, 0.26], [x + 0.08, 0.25, 0.26], 0.011, MUSTARD, 4);
        }
        screen(top, s, -0.12, 0.85, -0.2, 0.62, 0.37);
        top
          .box(0.4, 0.014, 0.13, -0.12, 0.7, 0.16, WHITE, FLAT)
          .ball(0.06, 0.035, 0.09, 0.17, 0.712, 0.17, WHITE, { seg: 7 });
        top
          .box(0.34, 0.016, 0.24, 0.5, 0.7, 0.12, INK, { r: 0.006, ry: -0.12 })
          .rod([0.62, 0.72, 0.24], [0.72, 0.72, 0.06], 0.007, WHITE, 5); // drawing pad
        s.box(0.28, 0.003, 0.18, 0.5, 0.717, 0.12, '#dff5f0', { r: 0, ry: -0.12 });
        lampOn(top, s, 0.62, -0.24);
        pencils(top, -0.62, -0.18);
        top
          .box(0.24, 0.03, 0.17, -0.6, 0.7, 0.12, CORAL, { r: 0, ry: 0.2 })
          .box(0.22, 0.025, 0.16, -0.6, 0.73, 0.12, CREAM, { r: 0, ry: 0.05 });
        top.cyl(0.036, 0.032, 0.085, -0.4, 0.7, 0.2, EMERALD2, { seg: 9 });
        shining(clutter, s);
        clutter.add(top.mesh());
        return put(G, k, { desk: { w: 1.6, d: 0.72, y: 0.7 }, ...work(0.64, [0.85, 0, 0.8]) });
      },
    },
    studioBigDesk: {
      label: 'Drawing desk',
      size: [1.9, 1.35, 0.78],
      build(o, G) {
        const clutter = onTop(G),
          top = new Kit(),
          k = new Kit(),
          s = new Kit();
        k.box(1.9, 0.05, 0.78, 0, 0.65, 0, INK, { r: 0.014 }).box(1.86, 0.02, 0.74, 0, 0.7, 0, WOOD, FLAT);
        for (const x of [-0.82, 0.82]) {
          k.box(0.06, 0.65, 0.09, x, 0, 0, INK, FLAT).box(0.08, 0.03, 0.72, x, 0, 0, INK, FLAT);
        }
        k.box(0.4, 0.3, 0.56, 0.52, 0.34, -0.02, MUSTARD, FLAT);
        for (const y of [0.4, 0.55]) k.box(0.12, 0.014, 0.012, 0.52, y, 0.265, INK, FLAT);
        screen(top, s, -0.1, 0.87, -0.22, 0.98, 0.45);
        // the glass you draw on, tilted to the hand
        top.box(0.5, 0.02, 0.3, -0.1, 0.77, 0.16, INK, { r: 0.008, rx: 0.32 });
        s.box(0.44, 0.004, 0.24, -0.1, 0.788, 0.162, '#dff5f0', { r: 0, rx: 0.32 }).box(
          0.16,
          0.004,
          0.12,
          -0.04,
          0.791,
          0.162,
          CORAL,
          { r: 0, rx: 0.32 },
        );
        lampOn(top, s, 0.78, -0.26, 0.02);
        pencils(top, -0.76, -0.2, 0.02);
        for (const x of [-0.68, 0.5])
          top
            .box(0.13, 0.22, 0.14, x, 0.72, -0.22, WHITE, { r: 0.02 })
            .cyl(0.045, 0.045, 0.01, x, 0.8, -0.148, INK, { seg: 12, rx: Math.PI / 2 }); // speakers
        top.cyl(0.036, 0.032, 0.085, 0.42, 0.72, 0.16, CORAL, { seg: 9 });
        shining(clutter, s);
        clutter.add(top.mesh());
        return put(G, k, { desk: { w: 1.9, d: 0.78, y: 0.72 }, ...work(0.66, [0.95, 0, 0.85]) });
      },
    },
    studioBench: {
      label: 'Desk',
      size: [1.18, 1.1, 0.64],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        // side by side they make one long table
        k.box(1.2, 0.045, 0.64, 0, 0.655, 0, WHITE, FLAT).box(1.2, 0.02, 0.645, 0, 0.64, 0, WOOD2, FLAT);
        for (const x of [-0.54, 0.54]) {
          for (const z of [-0.26, 0.26]) k.box(0.035, 0.64, 0.035, x, 0, z, INK, FLAT);
          k.box(0.03, 0.03, 0.5, x, 0.12, 0, INK, FLAT);
        }
        screen(k, s, 0, 0.84, -0.18, 0.56, 0.33);
        k.box(0.38, 0.014, 0.13, 0, 0.7, 0.14, STEEL, FLAT).ball(0.055, 0.035, 0.08, 0.28, 0.712, 0.15, INK, {
          seg: 7,
        });
        k.cyl(0.034, 0.03, 0.085, 0.45, 0.7, 0.02, CORAL, { seg: 9 });
        pencils(k, -0.46, -0.16);
        k.box(0.2, 0.012, 0.26, -0.43, 0.7, 0.12, '#ffe27a', { r: 0, ry: 0.2 });
        shining(G, s);
        return put(G, k, work(0.62, [0, 0, 1.25]));
      },
    },
    studioChair: {
      label: 'Chair',
      size: [0.5, 0.85, 0.5],
      build(o, G) {
        const k = new Kit();
        k.box(0.44, 0.06, 0.42, 0, SEAT - 0.06, 0.02, MUSTARD, { r: 0.028 }).box(
          0.42,
          0.36,
          0.05,
          0,
          0.44,
          -0.2,
          MUSTARD,
          { r: 0.024, rx: -0.14 },
        );
        for (const x of [-1, 1]) {
          k.rod([x * 0.16, 0.34, -0.15], [x * 0.17, 0.5, -0.22], 0.014, INK, 5);
          for (const z of [-1, 1]) k.rod([x * 0.15, 0.33, z * 0.14], [x * 0.21, 0, z * 0.21], 0.014, INK, 5);
        }
        return put(G, k);
      },
    },
    studioPlans: {
      label: 'Drawers for drawings',
      size: [1.35, 1, 0.55],
      build(o, G) {
        const k = new Kit();
        k.box(1.3, 0.62, 0.52, 0, 0.08, 0, CORAL, { r: 0.01 })
          .box(1.2, 0.08, 0.44, 0, 0, 0, INK, FLAT)
          .box(1.34, 0.03, 0.56, 0, 0.7, 0, WOOD, FLAT);
        for (let i = 0; i < 5; i++) {
          k.box(1.24, 0.1, 0.012, 0, 0.1 + i * 0.118, 0.262, '#e8604c', FLAT);
          for (const x of [-0.35, 0.35]) k.box(0.13, 0.025, 0.02, x, 0.14 + i * 0.118, 0.272, INK, FLAT);
        }
        // rolls of paper, a model of a phone, a stack of samples
        k.cyl(0.11, 0.09, 0.2, 0.5, 0.73, -0.04, INK2, { seg: 12 });
        for (let i = 0; i < 6; i++)
          k.cyl(
            0.024,
            0.024,
            0.4 + (i % 3) * 0.08,
            0.5 + Math.cos(i) * 0.05,
            0.76,
            -0.04 + Math.sin(i) * 0.05,
            i % 3 ? WHITE : SKY,
            { seg: 7, rz: Math.cos(i) * 0.14, rx: Math.sin(i) * 0.12 },
          );
        for (let i = 0; i < 5; i++)
          k.box(0.3 - i * 0.015, 0.025, 0.24, -0.02, 0.73 + i * 0.025, 0.02, [EMERALD2, CREAM, MUSTARD, INK, SKY][i], {
            r: 0,
            ry: i * 0.09,
          });
        k.box(0.17, 0.3, 0.03, -0.42, 0.76, -0.04, WHITE, { r: 0.014, rx: -0.2 })
          .box(0.14, 0.24, 0.01, -0.42, 0.79, -0.018, EMERALD2, { r: 0, rx: -0.2 })
          .box(0.2, 0.03, 0.14, -0.42, 0.73, -0.02, WOOD2, FLAT);
        return put(G, k);
      },
    },
    studioPallets: {
      label: 'Pallet sofa',
      size: [2.3, 0.75, 0.92],
      build(o, G) {
        const k = new Kit();
        for (let i = 0; i < 6; i++) k.box(2.3, 0.045, 0.12, 0, 0.2, -0.38 + i * 0.152, i % 2 ? WOOD : '#c99a66', FLAT);
        for (const x of [-1.05, 0, 1.05]) k.box(0.14, 0.2, 0.86, x, 0, 0, WOOD2, FLAT);
        for (let i = 0; i < 3; i++) k.box(2.3, 0.1, 0.05, 0, 0.3 + i * 0.15, -0.43, i % 2 ? '#c99a66' : WOOD, FLAT);
        k.box(2.24, SEAT - 0.24, 0.8, 0, 0.24, 0.05, '#5d6b7d', { r: 0.045 });
        for (const x of [-0.72, 0, 0.72]) k.box(0.68, 0.36, 0.17, x, 0.36, -0.29, '#6a798c', { r: 0.06, rx: -0.16 });
        cushion(k, -0.86, 0.38, -0.12, CORAL, 0.25);
        cushion(k, 0.84, 0.38, -0.12, MUSTARD, -0.2);
        // a wax print over one arm of it
        k.box(0.5, 0.02, 0.83, 0.3, SEAT - 0.005, 0.055, CREAM, { r: 0.008 }).box(
          0.5,
          0.2,
          0.02,
          0.3,
          0.19,
          0.462,
          CREAM,
          FLAT,
        );
        for (let i = 0; i < 8; i++)
          k.cyl(
            0.07,
            0.07,
            0.005,
            0.18 + (i % 2) * 0.24,
            SEAT + 0.015,
            -0.12 + ((i / 2) | 0) * 0.17,
            i % 3 ? CORAL : EMERALD2,
            { seg: 8 },
          );
        return put(G, k);
      },
    },
    // Three round parts in mustard velvet, wrapped around the rocket
    studioSofa: {
      label: 'Curved sofa',
      size: [2.5, 0.8, 1.15],
      build(o, G) {
        const k = new Kit();
        const pads = [
          [-0.86, 0.14, 0.42],
          [0, 0, 0],
          [0.86, 0.14, -0.42],
        ];
        for (const [x, z, ry] of pads) {
          k.box(0.96, 0.22, 0.84, x, 0.05, z, '#cf9420', { r: 0.09, ry });
          k.box(0.92, 0.17, 0.8, x, SEAT - 0.15, z + 0.02, MUSTARD, { r: 0.075, ry });
          const back = -0.36;
          for (let i = -2; i <= 2; i++)
            k.box(
              0.2,
              0.52,
              0.2,
              x + Math.cos(ry) * i * 0.185 + Math.sin(ry) * back,
              0.24,
              z - Math.sin(ry) * i * 0.185 + Math.cos(ry) * back,
              i % 2 ? '#e3a424' : MUSTARD,
              { r: 0.085, ry },
            );
        }
        cushion(k, -0.78, 0.4, -0.02, EMERALD2, 0.5);
        k.ball(0.27, 0.27, 0.27, 0.72, 0.5, 0.02, CORAL, { seg: 12 });
        cushion(k, 0.3, 0.4, -0.12, CREAM, -0.1);
        k.box(0.34, 0.02, 0.7, 0.95, SEAT + 0.015, 0.2, CREAM, { r: 0.008, ry: -0.42 });
        return put(G, k);
      },
    },
    studioTable: {
      label: 'Low tables',
      size: [1.15, 0.4, 0.75],
      build(o, G) {
        const k = new Kit();
        for (const [x, z, r, h, c] of [
          [-0.2, 0, 0.42, 0.34, WHITE],
          [0.36, 0.14, 0.27, 0.24, EMERALD],
        ]) {
          k.cyl(r, r, 0.035, x, h, z, c, { seg: 24 });
          for (let i = 0; i < 3; i++) {
            const a = i * 2.094 + 0.5;
            k.rod(
              [x + Math.cos(a) * r * 0.8, 0, z + Math.sin(a) * r * 0.8],
              [x + Math.cos(a) * r * 0.7, h, z + Math.sin(a) * r * 0.7],
              0.012,
              INK,
              5,
            );
          }
        }
        // a sketchbook, open at a rocket, and what is left of the puff-puff
        for (const s of [-1, 1])
          k.box(0.16, 0.014, 0.23, -0.34 + s * 0.082, 0.375, 0.06, WHITE, { r: 0.004, rz: s * 0.05 });
        k.box(0.05, 0.003, 0.12, -0.26, 0.394, 0.06, CORAL, FLAT).rod(
          [-0.12, 0.383, 0.2],
          [-0.02, 0.383, 0.12],
          0.008,
          MUSTARD,
          5,
        );
        k.cyl(0.11, 0.08, 0.04, 0.0, 0.375, -0.16, SKY, { seg: 14 });
        for (let i = 0; i < 4; i++)
          k.ball(0.07, 0.065, 0.07, Math.cos(i * 1.57) * 0.045, 0.43, -0.16 + Math.sin(i * 1.57) * 0.045, '#b8743a', {
            seg: 7,
          });
        k.cyl(0.036, 0.03, 0.09, 0.36, 0.275, 0.1, CORAL, { seg: 9 });
        return put(G, k);
      },
    },
    studioButterfly: {
      label: 'Leather chair',
      size: [0.72, 0.85, 0.7],
      build(o, G) {
        const k = new Kit();
        for (const s of [-1, 1]) {
          k.rod([s * 0.34, 0.02, 0.3], [s * 0.3, 0.86, -0.32], 0.014, INK, 5).rod(
            [s * 0.34, 0.02, -0.3],
            [s * 0.34, 0.56, 0.3],
            0.014,
            INK,
            5,
          );
        }
        for (const z of [-0.3, 0.3]) k.rod([-0.34, 0.02, z], [0.34, 0.02, z], 0.014, INK, 5);
        const c = '#a9622f';
        k.box(0.58, 0.05, 0.52, 0, 0.3, 0.08, c, { r: 0.022, rx: -0.22 }).box(
          0.6,
          0.6,
          0.05,
          0,
          0.27,
          -0.26,
          '#b86d37',
          { r: 0.022, rx: -0.3 },
        );
        cushion(k, 0, 0.36, -0.12, SKY);
        return put(G, k);
      },
    },
    studioPhone: {
      label: 'Phone',
      size: [0.4, 0.85, 0.4],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.cyl(0.19, 0.19, 0.035, 0, 0.6, 0, CORAL, { seg: 18 });
        for (let i = 0; i < 3; i++) {
          const a = i * 2.094;
          k.rod(
            [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17],
            [Math.cos(a + 1) * 0.12, 0.6, Math.sin(a + 1) * 0.12],
            0.012,
            INK,
            5,
          );
        }
        k.box(0.13, 0.03, 0.09, 0.04, 0.635, 0.04, INK, { r: 0.01 }).box(0.11, 0.2, 0.014, 0.04, 0.66, 0.03, INK, {
          r: 0.006,
          rx: -0.25,
        });
        s.box(0.094, 0.18, 0.003, 0.04, 0.67, 0.039, '#8ff5dc', { r: 0, rx: -0.25 });
        k.cyl(0.03, 0.04, 0.1, -0.1, 0.635, -0.03, WHITE, { seg: 9 });
        for (let i = 0; i < 3; i++)
          k.ball(
            0.07,
            0.07,
            0.07,
            -0.1 + Math.cos(i * 2.1) * 0.04,
            0.79 + i * 0.02,
            -0.03 + Math.sin(i * 2.1) * 0.04,
            i ? '#f7a8bd' : LEAF2,
            { seg: 6 },
          );
        shining(G, s);
        return put(G, k);
      },
    },
    studioRecords: {
      label: 'Record player',
      size: [1.05, 0.95, 0.42],
      build(o, G) {
        const k = new Kit();
        k.box(1.04, 0.42, 0.4, 0, 0.16, 0, WOOD2, { r: 0.012 }).box(
          0.46,
          0.34,
          0.02,
          -0.25,
          0.2,
          0.195,
          '#5a3d25',
          FLAT,
        );
        for (const x of [-0.44, 0.44])
          for (const z of [-0.14, 0.14]) k.rod([x, 0, z], [x * 0.94, 0.17, z], 0.014, INK, 5);
        for (let i = 0; i < 13; i++)
          k.box(
            0.022,
            0.29 + (i % 3) * 0.01,
            0.03,
            -0.45 + i * 0.033,
            0.21,
            0.2,
            [CORAL, CREAM, MUSTARD, SKY, EMERALD2, INK][(i * 5) % 6],
            FLAT,
          );
        k.box(0.48, 0.34, 0.02, 0.25, 0.2, 0.2, WOOD, FLAT).ball(0.03, 0.03, 0.03, 0.06, 0.37, 0.215, INK, { seg: 6 });
        // the record turns on a mustard box
        k.box(0.46, 0.08, 0.34, -0.22, 0.58, 0, MUSTARD, { r: 0.015 })
          .cyl(0.145, 0.145, 0.014, -0.25, 0.66, 0, '#15161a', { seg: 22 })
          .cyl(0.05, 0.05, 0.016, -0.25, 0.66, 0, CORAL, { seg: 12 });
        k.rod([-0.04, 0.69, -0.1], [-0.13, 0.69, 0.06], 0.008, STEEL, 4).cyl(
          0.02,
          0.02,
          0.05,
          -0.04,
          0.66,
          -0.1,
          STEEL,
          { seg: 8 },
        );
        k.box(0.22, 0.36, 0.24, 0.32, 0.58, -0.03, INK, { r: 0.012 });
        for (const [y, r] of [
          [0.7, 0.078],
          [0.86, 0.04],
        ])
          k.cyl(r, r, 0.012, 0.32, y - 0.006, 0.092, '#5b6270', { seg: 14, rx: Math.PI / 2 });
        k.box(0.3, 0.3, 0.012, 0.06, 0.58, -0.16, SKY, { r: 0, rx: -0.12 }).ball(
          0.16,
          0.16,
          0.01,
          0.06,
          0.74,
          -0.145,
          CORAL,
          { seg: 12, rx: -0.12 },
        );
        return put(G, k);
      },
    },
    // Hangs on two hooks: a thing to look at, until the street is dry.
    studioBike: {
      label: 'Bicycle',
      size: [1.6, 1, 0.2],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          z = 0.14,
          wheel = x => {
            k.add(new THREE.TorusGeometry(0.31, 0.02, 4, 18), INK, x, 0.32, z).add(
              new THREE.TorusGeometry(0.285, 0.008, 3, 18),
              STEEL,
              x,
              0.32,
              z,
            );
            for (let i = 0; i < 5; i++) {
              const a = i * 0.628;
              k.rod(
                [x + Math.cos(a) * 0.28, 0.32 + Math.sin(a) * 0.28, z],
                [x - Math.cos(a) * 0.28, 0.32 - Math.sin(a) * 0.28, z],
                0.003,
                STEEL,
                3,
              );
            }
          },
          tube = (a, c, r = 0.017, color = CORAL) => k.rod([...a, z], [...c, z], r, color, 6);
        wheel(-0.5);
        wheel(0.5);
        const crank = [-0.08, 0.3],
          seat = [-0.2, 0.72],
          head = [0.36, 0.74];
        tube([-0.5, 0.32], crank);
        tube([-0.5, 0.32], seat);
        tube(crank, seat);
        tube(crank, [0.38, 0.66]);
        tube(seat, head);
        tube([0.34, 0.8], [0.5, 0.32]);
        tube(seat, [-0.23, 0.82], 0.012, INK);
        k.box(0.24, 0.04, 0.1, -0.24, 0.82, z, '#8a4a2e', { r: 0.018 });
        tube([0.34, 0.8], [0.33, 0.88], 0.012, INK);
        k.rod([0.33, 0.88, z - 0.1], [0.33, 0.88, z + 0.16], 0.012, INK, 5).rod(
          [0.33, 0.88, z + 0.16],
          [0.22, 0.86, z + 0.17],
          0.016,
          '#8a4a2e',
          5,
        );
        k.cyl(0.08, 0.08, 0.012, crank[0], crank[1], z + 0.02, STEEL, { seg: 14, rx: Math.PI / 2 }).rod(
          [crank[0], crank[1], z + 0.04],
          [crank[0] + 0.1, crank[1] - 0.12, z + 0.04],
          0.01,
          INK,
          4,
        );
        for (const x of [-0.12, 0.2]) k.rod([x, 0.78, 0], [x, 0.7, z + 0.06], 0.014, INK, 5);
        return put(G, k);
      },
    },
    studioEasel: {
      label: 'Easel',
      size: [0.75, 1.6, 0.6],
      build(o, G) {
        const k = new Kit(),
          lean = -0.16,
          // y and depth of a point on the picture, which leans back
          paint = (w, h, x, y, c, out = 0) =>
            k.box(w, h, 0.012, x, y, 0.09 - (y + h / 2 - 0.55) * 0.16 + out, c, { r: 0, rx: lean });
        for (const x of [-0.26, 0.26]) k.rod([x, 0, 0.2], [x * 0.3, 1.62, -0.08], 0.018, WOOD2, 5);
        k.rod([0, 1.5, -0.06], [0, 0, -0.34], 0.018, WOOD2, 5);
        k.box(0.66, 0.035, 0.1, 0, 0.5, 0.12, WOOD2, FLAT);
        paint(0.78, 0.92, 0, 0.54, WHITE);
        paint(0.7, 0.36, 0, 0.58, EMERALD2, 0.008);
        paint(0.7, 0.14, 0, 0.58, INK, 0.013);
        paint(0.24, 0.3, 0.16, 0.7, MUSTARD, 0.016);
        k.ball(0.32, 0.32, 0.012, -0.1, 1.16, 0.012, CORAL, { seg: 16, rx: lean });
        for (let i = 0; i < 3; i++)
          k.cyl(0.05, 0.05, 0.09, 0.42 - i * 0.02, 0, 0.12 + i * 0.13, [CORAL, MUSTARD, EMERALD2][i], { seg: 10 });
        return put(G, k);
      },
    },
    studioGreens: {
      label: 'Plants',
      size: [1.7, 1.1, 0.34],
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.8, 0.8]) for (const z of [-0.12, 0.12]) k.box(0.03, 0.55, 0.03, x, 0, z, INK, FLAT);
        k.box(1.66, 0.24, 0.32, 0, 0.3, 0, INK2, FLAT)
          .box(1.6, 0.01, 0.27, 0, 0.535, 0, '#4a2f2a', FLAT)
          .box(1.62, 0.03, 0.28, 0, 0.1, 0, WOOD, FLAT);
        for (const [x, n, size] of [
          [-0.6, 8, 0.75],
          [-0.15, 7, 0.55],
          [0.25, 8, 0.7],
          [0.62, 7, 0.6],
        ])
          leaves(k, x, 0.53, 0, n, size, x * 3);
        for (let i = 0; i < 9; i++)
          k.box(0.05, 0.13, 0.17, -0.65 + i * 0.058, 0.13, 0, [CORAL, CREAM, MUSTARD, SKY][i % 4], FLAT);
        return put(G, k);
      },
    },
    studioGames: {
      label: 'Game console',
      size: [1.25, 1.1, 0.5],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1.25, 0.05, 0.44, 0, 0.32, 0, WOOD, { r: 0.01 }).box(1.2, 0.03, 0.4, 0, 0.06, 0, WOOD, FLAT);
        for (const x of [-0.6, 0, 0.6]) k.box(0.03, 0.32, 0.4, x, 0, 0, INK, FLAT);
        k.box(0.84, 0.52, 0.04, -0.06, 0.45, -0.06, INK, { r: 0.012 }).box(
          0.3,
          0.09,
          0.16,
          -0.06,
          0.37,
          -0.06,
          INK,
          FLAT,
        );
        // a race on the screen
        s.box(0.78, 0.46, 0.004, -0.06, 0.48, -0.036, '#3d2f73', FLAT).box(
          0.78,
          0.17,
          0.004,
          -0.06,
          0.48,
          -0.034,
          '#1d2340',
          FLAT,
        );
        s.ball(0.24, 0.24, 0.006, -0.06, 0.68, -0.034, '#ff9a5c', { seg: 16 })
          .box(0.2, 0.06, 0.004, -0.02, 0.53, -0.028, CORAL, FLAT)
          .box(0.12, 0.04, 0.004, -0.02, 0.59, -0.028, '#8ff5dc', FLAT);
        for (let i = 0; i < 4; i++) s.box(0.02, 0.05 + i * 0.012, 0.004, -0.36 + i * 0.05, 0.5, -0.03, MUSTARD, FLAT);
        k.box(0.26, 0.06, 0.2, 0.46, 0.37, -0.02, WHITE, { r: 0.012 })
          .box(0.14, 0.035, 0.09, 0.42, 0.37, 0.16, CORAL, { r: 0.014, ry: 0.4 })
          .box(0.14, 0.035, 0.09, -0.46, 0.37, 0.15, EMERALD2, { r: 0.014, ry: -0.3 });
        for (let i = 0; i < 10; i++)
          k.box(0.035, 0.17, 0.13, 0.08 + i * 0.045, 0.09, 0.08, [CORAL, SKY, MUSTARD, INK, EMERALD2][i % 5], FLAT);
        shining(G, s);
        return put(G, k, play(0.85));
      },
    },
    studioPinball: {
      label: 'Pinball machine',
      size: [0.76, 1.8, 1.35],
      build(o, G) {
        const k = new Kit(),
          s = new Kit(),
          tilt = 0.09;
        for (const x of [-0.31, 0.31])
          for (const [z, h] of [
            [-0.56, 0.66],
            [0.56, 0.56],
          ])
            k.rod([x, 0, z], [x * 0.96, h, z], 0.02, STEEL, 6);
        k.box(0.7, 0.3, 1.25, 0, 0.56, 0, '#3d2f73', { r: 0.015, rx: tilt });
        for (const x of [-0.355, 0.355]) k.box(0.012, 0.12, 0.9, x, 0.62, 0, CORAL, { r: 0, rx: tilt });
        const top = (w, h, d, x, z, c) => s.box(w, h, d, x, 0.872 - z * tilt, z, c, { r: 0, rx: tilt });
        top(0.6, 0.004, 1.14, 0, 0, '#12584a');
        top(0.5, 0.006, 0.22, 0, -0.42, '#1d2340');
        for (const [x, z, c] of [
          [-0.14, -0.2, CORAL],
          [0.14, -0.24, MUSTARD],
          [0, -0.02, '#8ff5dc'],
        ]) {
          s.cyl(0.075, 0.075, 0.035, x, 0.87 - z * tilt, z, c, { seg: 14 }).cyl(
            0.045,
            0.045,
            0.04,
            x,
            0.87 - z * tilt,
            z,
            '#ffffff',
            { seg: 12 },
          );
        }
        for (const x of [-1, 1]) {
          s.box(0.16, 0.02, 0.03, x * 0.11, 0.85, 0.42, '#ffffff', { r: 0, ry: x * 0.4 });
          for (let i = 0; i < 4; i++) top(0.05, 0.008, 0.05, x * 0.24, -0.05 + i * 0.12, [MUSTARD, CORAL][i % 2]);
        }
        k.ball(0.035, 0.035, 0.035, 0.05, 0.87, 0.2, STEEL, { seg: 8 });
        // the back glass: a night over the city
        k.box(0.74, 0.7, 0.2, 0, 1.0, -0.54, '#3d2f73', { r: 0.015 });
        s.box(0.66, 0.54, 0.006, 0, 1.1, -0.436, '#1d2340', FLAT).ball(0.26, 0.26, 0.008, 0.14, 1.46, -0.432, MUSTARD, {
          seg: 14,
        });
        for (let i = 0; i < 6; i++)
          s.box(0.1, 0.14 + chance(i, 7) * 0.2, 0.006, -0.275 + i * 0.11, 1.1, -0.43, i % 2 ? CORAL : '#7a5bd0', FLAT);
        s.box(0.66, 0.04, 0.008, 0, 1.03, -0.436, '#8ff5dc', FLAT);
        k.box(0.1, 0.07, 0.02, -0.2, 0.55, 0.63, INK, FLAT).cyl(0.02, 0.02, 0.08, 0.27, 0.6, 0.64, STEEL, {
          seg: 8,
          rx: Math.PI / 2,
        });
        shining(G, s);
        return put(G, k, play(0.98));
      },
    },
    studioBeanbag: {
      label: 'Beanbag',
      size: [0.75, 0.6, 0.75],
      build(o, G) {
        const k = new Kit();
        k.ball(0.82, 0.42, 0.82, 0, 0.2, 0.02, CORAL, { n: 2.5, seg: 14 }).ball(
          0.66,
          0.52,
          0.42,
          -0.04,
          0.4,
          -0.2,
          '#e2604d',
          { n: 2.4, seg: 12 },
        );
        k.box(0.15, 0.035, 0.1, 0.1, 0.4, 0.12, WHITE, { r: 0.014, ry: 0.5 });
        return put(G, k);
      },
    },
    studioTerrace: {
      label: 'Terrace chairs',
      size: [2, 0.85, 0.8],
      build(o, G) {
        const k = new Kit();
        // round chairs of cord on a steel ring
        for (const [cx, c, ry] of [
          [-0.72, CORAL, 0.35],
          [0.72, SKY, -0.35],
        ]) {
          const at = (x, y, z) => [cx + x * Math.cos(ry) + z * Math.sin(ry), y, -x * Math.sin(ry) + z * Math.cos(ry)],
            rim = i => {
              const a = (i / 14) * Math.PI * 2;
              return at(Math.sin(a) * 0.37, 0.56 - Math.cos(a) * 0.27, -0.06 + Math.cos(a) * 0.34);
            };
          for (let i = 0; i < 14; i++) {
            k.rod(rim(i), rim(i + 1), 0.016, INK, 5);
            k.rod(rim(i), at(Math.sin((i / 14) * Math.PI * 2) * 0.1, 0.25, -0.05), 0.02, c, 4);
          }
          const [sx, sy, sz] = at(0, 0.25, -0.03);
          k.ball(0.42, 0.09, 0.4, sx, sy, sz, c, { seg: 10 });
          for (let i = 0; i < 3; i++) {
            const a = i * 2.094 + 0.5;
            k.rod(
              at(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.28),
              at(Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12),
              0.014,
              INK,
              5,
            );
          }
        }
        k.cyl(0.24, 0.24, 0.03, 0, 0.42, 0.08, MUSTARD, { seg: 18 })
          .cyl(0.016, 0.016, 0.42, 0, 0, 0.08, INK)
          .cyl(0.15, 0.15, 0.02, 0, 0, 0.08, INK, { seg: 14 });
        k.cyl(0.032, 0.028, 0.11, -0.08, 0.45, 0.12, '#a3203f', { seg: 8 }).cyl(
          0.032,
          0.028,
          0.11,
          0.09,
          0.45,
          0.02,
          '#a3203f',
          { seg: 8 },
        );
        return put(G, k);
      },
    },
    // For fish and plantain, on the evening the first customer pays.
    studioGrill: {
      label: 'Grill',
      size: [0.8, 0.8, 0.5],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        for (const x of [-0.28, 0.28])
          for (const z of [-0.14, 0.14]) k.rod([x * 1.15, 0, z * 1.15], [x, 0.5, z], 0.014, INK, 5);
        k.box(0.7, 0.18, 0.4, 0, 0.48, 0, INK2, { r: 0.02 });
        s.box(0.62, 0.01, 0.32, 0, 0.655, 0, '#ff7a3c', FLAT);
        for (let i = 0; i < 8; i++) k.box(0.012, 0.012, 0.36, -0.29 + i * 0.083, 0.69, 0, STEEL, FLAT);
        k.ball(0.34, 0.06, 0.12, -0.1, 0.73, 0.05, '#a8743c', { seg: 8 }).box(
          0.07,
          0.02,
          0.12,
          -0.29,
          0.72,
          0.05,
          '#8a5a2c',
          FLAT,
        );
        for (let i = 0; i < 3; i++) k.ball(0.05, 0.045, 0.2, 0.14 + i * 0.075, 0.725, -0.02, '#e0a93a', { seg: 6 });
        shining(G, s);
        return put(G, k);
      },
    },
    studioDoor: {
      label: 'Door',
      size: [1.05, 2.12, 0.16],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          leaf = new Kit(),
          pane = new Kit(),
          d = new THREE.Group();
        for (const x of [-0.49, 0.49]) k.box(0.07, 2.1, 0.16, x, 0, 0, INK, FLAT);
        k.box(1.05, 0.07, 0.16, 0, 2.1, 0, INK, FLAT);
        // mustard steel, with a tall row of small panes
        leaf.box(0.88, 0.62, 0.05, 0.44, 0.01, 0, MUSTARD, FLAT).box(0.88, 0.1, 0.05, 0.44, 1.97, 0, MUSTARD, FLAT);
        for (const x of [0.05, 0.44, 0.83]) leaf.box(x === 0.44 ? 0.04 : 0.1, 1.4, 0.05, x, 0.6, 0, MUSTARD, FLAT);
        for (const y of [1.04, 1.5]) leaf.box(0.8, 0.035, 0.045, 0.44, y, 0, MUSTARD, FLAT);
        pane.box(0.76, 1.36, 0.012, 0.44, 0.62, 0, '#bfe3ea', FLAT);
        for (const s of [-1, 1]) leaf.box(0.035, 0.3, 0.035, 0.81, 0.9, s * 0.05, INK, FLAT);
        d.position.set(-0.44, 0, 0);
        d.add(leaf.mesh(), pane.mesh());
        G.add(d);
        return put(G, k, { setOpen: v => void (d.rotation.y = -1.7 * v) });
      },
    },
  };

  // A steel trolley for whichever coffee machine you have
  function trolley() {
    const k = new Kit();
    for (const y of [0.16, 0.5, 0.84]) k.box(0.7, 0.035, 0.46, 0, y, 0, y > 0.8 ? WOOD : INK2, FLAT);
    for (const x of [-0.33, 0.33])
      for (const z of [-0.21, 0.21])
        k.box(0.025, 0.8, 0.025, x, 0.06, z, INK, FLAT).ball(0.06, 0.06, 0.06, x, 0.03, z, INK, { seg: 6 });
    for (let i = 0; i < 4; i++)
      k.cyl(0.055, 0.055, 0.17, -0.23 + i * 0.15, 0.535, 0.02, [CREAM, CORAL, MUSTARD, '#6b4028'][i], { seg: 10 });
    k.box(0.4, 0.17, 0.3, -0.08, 0.195, 0, '#c9a377', FLAT).box(0.34, 0.1, 0.24, -0.08, 0.3, 0, '#6b4028', FLAT);
    return k;
  }
  // A drawing lamp with two arms. up: how much higher than usual the desk is.
  function lampOn(k, s, x, z, up = 0) {
    const y = 0.7 + up;
    k.cyl(0.07, 0.08, 0.025, x, y, z, INK, { seg: 12 })
      .rod([x, y, z], [x + 0.1, y + 0.28, z], 0.01, INK, 5)
      .rod([x + 0.1, y + 0.28, z], [x - 0.1, y + 0.48, z + 0.08], 0.01, INK, 5);
    k.cyl(0.03, 0.08, 0.1, x - 0.13, y + 0.41, z + 0.1, INK, { seg: 12, rz: -0.4 });
    s.ball(0.09, 0.06, 0.09, x - 0.145, y + 0.405, z + 0.1, LAMP, { seg: 8 });
  }
  function pencils(k, x, z, up = 0) {
    k.cyl(0.045, 0.04, 0.1, x, 0.7 + up, z, WHITE, { seg: 10 });
    for (let i = 0; i < 5; i++)
      k.rod(
        [x, 0.72 + up, z],
        [x + Math.cos(i * 1.26) * 0.05, 0.89 + up + (i % 2) * 0.03, z + Math.sin(i * 1.26) * 0.05],
        0.007,
        [CORAL, MUSTARD, EMERALD2, SKY, INK][i],
        4,
      );
  }
});
