// The villa in the GRA: the home you work for. Two floors, a garden, a car, and a wing for the team.
// LAYOUT is an entry of OFFICES (world.js). It fills the whole plot, and goes back to z = -4.
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';
import { Surface, chance, mix } from './surface.js';

const UP = 2.96, // the upper floor
  TOP = 5.7,
  BACK = -4,
  EDGE = -0.6, // where the upper floor ends
  HOUSE = 10.5, // the wing for the team begins here
  FRONT = 4.4, // where the garden begins
  GATE = 5.12;

export const LAYOUT = {
  area: 'gra',
  shell: makeShell,
  estate: true, // no low walls around it, the villa brings its own
  w: 14,
  d: 10,
  z0: BACK,
  view: [7, 1.4, 3.1, 17.6],
  doorX: GATE,
  bike: [11, 9.1, 1],
  models: {
    bed: 'kingBed',
    bed2: 'kingBed',
    kitchen: 'chefKitchen',
    fridge: 'steelFridge',
    coffee: 'coffeeBar',
    coffee2: 'coffeeBar',
    arcade: 'arcade2',
    phone: 'console',
    desk: 'bossDesk',
    desk2: 'bossDesk',
    staffdesk: 'studioDesk',
    chair: 'darkChair',
    door: 'woodDoor',
  },
  items: [
    ['desk', 0.55, -0.7, 1],
    ['bookshelf', 1.6, -3.75, 0],
    ['coffee', 5.35, -3.65, 0],
    ['kitchen', 7.3, -3.62, 0],
    ['fridge', 9.3, -3.6, 0],
    ['island', 8.3, -1.45, 0],
    ['tvWall', 0.3, 2.2, 1],
    ['arcade', 0.5, -2.7, 1],
    ['cornerSofa', 3.3, 2.3, 3],
    ['lowTable', 1.95, 2.15, 1],
    ['dining', 7.45, 2.1, 0],
    ['phone', 10.15, 1.35, 3],
    ['pot', 0.5, 4.02, 0],
    ['pot', 10.05, 4, 0],
    ['whiteboard', 11.6, -3.65, 0],
    ['server', 13.45, -3.6, 0],
    ['parasol', 2.35, 7.3, 0],
    ['car', 12.55, 7.2, 0],
    ['pot', 10.9, 5.1, 0],
    ['pot', 0.6, 9.1, 0],
  ],
  up: {
    y: UP,
    route: [
      [6.85, 0, -0.1],
      [3.35, UP, -0.1],
      [3.05, UP, -1],
    ],
    area: [0.2, BACK, HOUSE - 0.1, EDGE],
    items: [
      ['bed', 1.75, -2.75, 0],
      ['wardrobe', 3.95, -3.7, 0],
      ['bathroom', 5.7, -3.2, 0],
      ['lounge', 8.6, -2.3, 0],
      ['pot', 7.25, -3.55, 0],
      ['pot', 9.95, -3.5, 0],
      ['pot', 0.4, -1.1, 0],
    ],
  },
  art: [[3, 4.45]],
  hang: [['bedArt', 1.75, 4.42]],
  // Along both sides of the wing, with a way through the middle
  desks: [-2.35, -1, 0.35, 1.7].flatMap(z => [
    [10.9, z, 1],
    [13.66, z, 3],
  ]),
  // Walls you cannot walk through: x0, z0, x1, z1
  blocks: [
    [2.5, EDGE, 6.5, 0.4], // the stairs
    [HOUSE - 0.1, BACK, HOUSE + 0.1, 2.3],
    [HOUSE - 0.1, 3.4, HOUSE + 0.1, 9.8],
    [HOUSE, 4.4, 14, 4.6],
    [0, 9.76, 14, 10],
    [0, 9.3, GATE - 0.9, 10],
    [GATE + 0.9, 9.3, HOUSE, 10],
    [0, 4.6, 0.7, 10],
  ],
  bulbs: [
    [5.8, 2.5, 1.6, 20, 11],
    [3.4, 5.2, -1.5, 10, 8],
  ],
};

const WHITE = '#f3eee5',
  CREAM = '#fff4e6',
  WOOD = '#8a5230',
  DARK = '#4a2c1e',
  INK = '#25262e',
  STEEL = '#b9c0ca',
  GOLD = '#f2b233',
  LEAF = '#3f8f4c',
  LEAF2 = '#6bb35a',
  FLAT = { r: 0 };
let tools; // what art.js gives to addItems

const flat = (shade = () => 1) => new Surface((u, v, lift) => [u, lift, -v], shade);
// A rectangle on the floor, from x0, z0 to x1, z1
const slab = (s, x0, z0, x1, z1, color, y) => s.quad(x0, -z1, x1, -z0, color, y);

function floors() {
  const s = flat();
  slab(s, -0.2, -4.2, 14.2, 10.1, 0x8e877d, -0.012);
  // Large warm tiles in the house
  for (let x = 0; x < HOUSE - 0.1; x += 1.05)
    for (let z = BACK; z < FRONT - 0.1; z += 1.05)
      slab(s, x + 0.012, z + 0.012, x + 1.038, z + 1.038, mix(0xe2cfb2, 0xeedfc6, chance(x, z)), 0.002);
  // Wood in the wing
  for (let i = 0; i < 12; i++)
    for (let j = -1; j < 5; j++) {
      const x = HOUSE + 0.1 + i * 0.29,
        z = BACK + j * 2 + (i % 3) * 0.66,
        a = Math.max(BACK, z),
        b = Math.min(4.5, z + 1.985);
      if (b > a) slab(s, x, a, x + 0.28, b, mix(0xa8693f, 0xc07f50, chance(i, j)), 0.002);
    }
  // A terrace of stone, then the lawn in stripes
  for (let x = 0; x < HOUSE - 0.1; x += 0.7)
    slab(s, x + 0.01, FRONT + 0.06, x + 0.69, 5.05, mix(0xc4baa9, 0xd3cabb, chance(x)), 0.003);
  for (let i = 0; i < 10; i++) slab(s, i * 1.05, 5.05, (i + 1) * 1.05, 9.86, i % 2 ? 0x5fa548 : 0x6bb352, 0.001);
  for (let x = 1.05; x < 3.6; x += 0.65)
    for (let z = 6; z < 8.5; z += 0.65)
      slab(s, x + 0.01, z + 0.01, x + 0.64, z + 0.64, mix(0xb7ae9f, 0xcac1b2, chance(x, z)), 0.004);
  for (let z = 5.25; z < 9.4; z += 0.68)
    slab(s, GATE - 0.48, z, GATE + 0.48, z + 0.5, mix(0xcfc7b8, 0xded7ca, chance(z)), 0.005);
  // The drive
  for (let x = HOUSE + 0.1; x < 13.9; x += 0.57)
    for (let z = 4.65; z < 9.8; z += 0.57)
      slab(s, x + 0.01, z + 0.01, x + 0.56, z + 0.56, mix(0x6d6a70, 0x7f7b80, chance(x, z)), 0.003);
  return s.mesh();
}
function upperFloor() {
  const s = flat();
  for (let i = 0; i < 12; i++)
    slab(s, 0, BACK + i * 0.285, 4.6, BACK + i * 0.285 + 0.275, mix(0x84502f, 0x9c623c, chance(i, 3)), UP + 0.002);
  for (let x = 4.6; x < 6.7; x += 0.42)
    for (let z = BACK; z < EDGE - 0.1; z += 0.425)
      slab(
        s,
        x + 0.008,
        z + 0.008,
        Math.min(6.7, x + 0.412),
        z + 0.417,
        mix(0xcfd3d2, 0xe2e4e1, chance(x, z)),
        UP + 0.002,
      );
  for (let i = 0; i < 14; i++)
    slab(s, 6.7 + i * 0.272, BACK, 6.7 + i * 0.272 + 0.262, EDGE, mix(0xa67650, 0xb98860, chance(i, 8)), UP + 0.002);
  return s.mesh();
}

// Soft light on walls and floors, painted. [x, y, z, how wide, how high, 'floor' | 'back' | 'left', strength]
function glows(list) {
  const P = [],
    C = [],
    N = 14,
    warm = new THREE.Color(0xffa850);
  for (const [x, y, z, w, h, side, power = 1] of list) {
    const at = i => {
      const a = (i / N) * Math.PI * 2,
        u = Math.cos(a) * w,
        v = Math.sin(a) * h;
      return side === 'floor' ? [x + u, y, z - v] : side === 'left' ? [x, y + v, z - u] : [x + u, y + v, z];
    };
    for (let i = 0; i < N; i++) {
      P.push(x, y, z, ...at(i), ...at(i + 1));
      C.push(warm.r * power, warm.g * power, warm.b * power, 0, 0, 0, 0, 0, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  m.renderOrder = 2;
  return m;
}

function makeShell(o, low, glass) {
  const g = new THREE.Group(),
    k = new tools.Kit(),
    lit = new tools.Kit(), // always bright
    panes = new tools.Kit(), // windows, the colour of the sky
    clear = new tools.Kit(), // glass you see through
    light = [],
    // from one corner to the other
    box = (kit, x0, y0, z0, x1, y1, z1, c) =>
      kit.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, c, FLAT),
    wall = (...a) => box(k, ...a),
    // Upright boards
    boards = (x0, y0, x1, y1, z, c = WOOD) => {
      const n = Math.round((x1 - x0) / 0.16),
        w = (x1 - x0) / n;
      for (let i = 0; i < n; i++)
        wall(
          x0 + i * w,
          y0,
          z,
          x0 + (i + 1) * w - 0.018,
          y1,
          z + 0.035 + (i % 2) * 0.012,
          mix(c, DARK, chance(i, x0) * 0.4),
        );
    },
    lamp = (x, y, z, side = 'back') => {
      const left = side === 'left';
      k.box(
        left ? 0.07 : 0.11,
        0.26,
        left ? 0.11 : 0.07,
        x + (left ? 0.035 : 0),
        y - 0.13,
        z + (left ? 0 : 0.035),
        INK,
        FLAT,
      );
      for (const s of [-1, 1])
        lit.box(0.08, 0.02, 0.08, x + (left ? 0.04 : 0), y + s * 0.14 - 0.01, z + (left ? 0 : 0.04), '#ffe3a6', FLAT);
      light.push([x + (left ? 0.012 : 0), y, z + (left ? 0 : 0.012), 0.42, 0.95, side, 0.75]);
    };

  /* the back and the left wall, both floors, and the wing */
  wall(-0.2, 0, -4.2, HOUSE, TOP, BACK, WHITE);
  wall(HOUSE, 0, -4.2, 14.2, 2.75, BACK, WHITE);
  wall(-0.2, 0, BACK, 0, TOP, EDGE, WHITE);
  wall(-0.2, 0, EDGE, 0, 2.94, FRONT + 0.1, WHITE);
  for (const a of [
    [-0.26, TOP, -4.26, HOUSE + 0.06, TOP + 0.1, -3.94],
    [-0.26, TOP, -4.26, 0.06, TOP + 0.1, EDGE + 0.06],
    [-0.26, 2.94, EDGE, 0.06, 3.04, FRONT + 0.16],
    [HOUSE, 2.75, -4.26, 14.26, 2.85, -3.94],
  ])
    wall(...a, DARK);
  wall(-0.24, 0, FRONT - 0.12, 0.16, 2.94, FRONT + 0.14, WHITE);

  /* between the floors */
  wall(0, 2.7, BACK, HOUSE, UP, EDGE, WHITE);
  wall(0, 2.68, EDGE, HOUSE + 0.05, UP + 0.02, EDGE + 0.08, DARK);
  wall(HOUSE, 2.68, BACK, HOUSE + 0.08, UP + 0.02, EDGE + 0.08, DARK);
  box(lit, 0.1, 2.655, EDGE - 0.02, HOUSE, 2.68, EDGE + 0.05, '#ffdf9a');
  for (const x of [7.05, HOUSE - 0.12]) wall(x - 0.11, 0, EDGE - 0.24, x + 0.11, 2.7, EDGE - 0.02, WHITE);
  light.push(
    [2, 0.012, -2.4, 2.3, 1.8, 'floor', 0.4],
    [8.4, 0.012, -1.4, 2.6, 2.4, 'floor', 0.5],
    [3, 0.012, 2.2, 3.2, 2.4, 'floor', 0.45],
    [8, 0.012, 2.3, 2.2, 1.9, 'floor', 0.4],
  );

  /* rooms upstairs */
  boards(0.05, UP, 4.55, UP + 1.25, BACK, '#7a4527');
  boards(6.8, UP, HOUSE, TOP - 0.02, BACK);
  wall(4.55, UP, BACK, 4.67, TOP - 0.1, -2.5, WHITE);
  wall(6.66, UP, BACK, 6.78, TOP - 0.1, -2.5, WHITE);
  for (const x of [4.61, 6.72]) wall(x - 0.09, TOP - 0.1, BACK, x + 0.09, TOP, -2.47, DARK);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 6; j++)
      wall(
        4.7 + i * 0.392,
        UP + j * 0.44 + 0.01,
        BACK,
        4.7 + i * 0.392 + 0.38,
        UP + j * 0.44 + 0.43,
        BACK + 0.012,
        mix(0xaeb9ba, 0xc9d0ce, chance(i, j)),
      );
  box(lit, 5.55, UP + 1.95, BACK + 0.02, 6.55, UP + 2, BACK + 0.06, '#ffe9bd');
  light.push([6, UP + 1.9, BACK + 0.02, 1, 0.8, 'back', 0.6]);
  lamp(7.75, 4.7, BACK + 0.05);
  lamp(9.45, 4.7, BACK + 0.05);
  light.push(
    [1.75, UP + 0.012, -2.4, 2, 1.5, 'floor', 0.5],
    [8.6, UP + 0.012, -2.4, 1.8, 1.4, 'floor', 0.4],
    [5.7, UP + 0.012, -2.6, 1, 1.2, 'floor', 0.35],
  );
  // bedroom window, with curtains
  box(panes, 0, 3.95, -2.5, 0.03, 5.25, -1.2, '#ffffff');
  for (const z of [-2.5, -1.85, -1.2]) wall(0, 3.92, z - 0.03, 0.05, 5.28, z + 0.03, INK);
  for (const z of [-2.75, -0.98])
    for (let i = 0; i < 4; i++)
      wall(
        0.03,
        UP + 0.05,
        z - 0.18 + i * 0.09,
        0.09 + (i % 2) * 0.03,
        5.42,
        z - 0.1 + i * 0.09,
        i % 2 ? '#c9b08e' : '#d8c2a2',
      );
  wall(0.02, 5.42, -3.05, 0.1, 5.47, -0.7, INK);

  /* glass rail of the upper floor, with a gap at the stairs */
  const rail = (x0, x1, z = EDGE + 0.02) => {
    box(clear, x0, UP + 0.05, z - 0.01, x1, UP + 0.86, z + 0.01, '#bfe3ea');
    wall(x0, UP + 0.86, z - 0.03, x1, UP + 0.91, z + 0.03, INK);
    const n = Math.round((x1 - x0) / 1.1);
    for (let i = 0; i <= n; i++) k.box(0.035, 0.88, 0.035, x0 + ((x1 - x0) * i) / n, UP, z, INK, FLAT);
  };
  rail(0.05, 2.62);
  rail(3.5, HOUSE);
  box(clear, HOUSE - 0.01, UP + 0.05, BACK + 0.3, HOUSE + 0.01, UP + 0.86, EDGE, '#bfe3ea');
  wall(HOUSE - 0.03, UP + 0.86, BACK, HOUSE + 0.03, UP + 0.91, EDGE, INK);

  /* the stairs: boards that seem to float */
  const steps = 11;
  for (let i = 0; i < steps; i++) {
    const x = 6.55 - i * 0.285,
      y = ((i + 1) * UP) / steps;
    wall(x - 0.3, y - 0.07, -0.55, x, y, 0.36, i % 2 ? '#94582f' : '#8a5230');
    if (i % 2) k.box(0.025, 0.85, 0.025, x - 0.15, y, 0.33, INK, FLAT);
  }
  for (const z of [-0.5, 0.31]) k.rod([6.6, 0.05, z], [3.45, UP - 0.12, z], 0.045, INK, 5);
  k.rod([6.4, 1.08, 0.33], [3.5, UP + 0.9, 0.33], 0.025, INK, 5);
  wall(2.62, UP - 0.12, EDGE + 0.08, 3.5, UP, 0.36, '#8a5230');
  wall(2.62, UP + 0.86, 0.3, 3.5, UP + 0.91, 0.36, INK);
  wall(2.62, UP + 0.86, EDGE, 2.67, UP + 0.91, 0.36, INK);
  for (const [x, z] of [
    [2.65, 0.33],
    [3.48, 0.33],
  ])
    k.box(0.04, 0.88, 0.04, x, UP, z, INK, FLAT);
  k.box(0.14, UP - 0.12, 0.14, 2.75, 0, 0.24, INK, FLAT);

  /* living room */
  box(panes, 3, 0.35, BACK, 4.3, 2.35, BACK + 0.03, '#ffffff');
  for (const x of [3, 3.65, 4.3]) wall(x - 0.03, 0.32, BACK, x + 0.03, 2.38, BACK + 0.05, INK);
  lamp(0, 1.85, 0.75, 'left');
  lamp(0, 1.85, 3.75, 'left');

  /* the wing for the team: low walls, so you can look in */
  wall(HOUSE - 0.05, 0, BACK, HOUSE + 0.07, 0.5, 2.3, WHITE);
  wall(HOUSE - 0.05, 0, 3.4, HOUSE + 0.07, 0.5, 4.5, WHITE);
  wall(HOUSE, 0, 4.42, 14.1, 0.5, 4.56, WHITE);
  wall(13.98, 0, BACK, 14.12, 0.5, 4.56, WHITE);
  for (const a of [
    [HOUSE - 0.08, 0.5, BACK, HOUSE + 0.1, 0.55, 2.33],
    [HOUSE - 0.08, 0.5, 3.37, HOUSE + 0.1, 0.55, 4.6],
    [HOUSE, 0.5, 4.39, 14.15, 0.55, 4.59],
    [13.95, 0.5, BACK, 14.15, 0.55, 4.59],
  ])
    wall(...a, DARK);
  lamp(12.6, 2, BACK);
  light.push([12.3, 0.012, 0, 1.9, 3.6, 'floor', 0.3]);

  /* the garden: walls, posts with lamps, hedges, flowers */
  const post = (x, z) => {
      k.box(0.32, 1.12, 0.32, x, 0, z, WHITE, FLAT).box(0.4, 0.08, 0.4, x, 1.12, z, DARK, FLAT);
      k.box(0.06, 0.12, 0.06, x, 1.2, z, INK, FLAT).box(0.2, 0.03, 0.2, x, 1.5, z, INK, FLAT);
      lit.box(0.15, 0.18, 0.15, x, 1.32, z, '#ffdc8c', FLAT);
      light.push([x, 0.02, z, 1.1, 1.1, 'floor', 0.55]);
    },
    hedge = (x0, z0, x1, z1, seed) => {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.36);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          z = z0 + ((z1 - z0) * i) / n,
          r = 0.42 + chance(i, seed) * 0.16;
        k.ball(r, r * 0.95, r, x, 0.2, z, i % 2 ? LEAF : LEAF2, { seg: 6 });
        if (i % 3 === 1)
          for (let j = 0; j < 3; j++)
            k.ball(
              0.09,
              0.09,
              0.09,
              x + chance(i, j) * 0.3 - 0.12,
              0.4 + chance(j, i) * 0.06,
              z + chance(j + 3, i) * 0.3 - 0.12,
              [GOLD, '#ef6a5a', '#f08fb0'][(i + j) % 3],
              { seg: 5 },
            );
      }
    };
  wall(0, 0, 9.87, GATE - 0.62, 0.72, 10, WHITE);
  wall(GATE + 0.62, 0, 9.87, HOUSE + 0.1, 0.72, 10, WHITE);
  wall(-0.2, 0, FRONT + 0.1, -0.05, 1.5, 10, WHITE);
  wall(13.95, 0, 4.56, 14.1, 0.72, 10, WHITE);
  for (const a of [
    [0, 0.72, 9.84, GATE - 0.62, 0.78, 10.03],
    [GATE + 0.62, 0.72, 9.84, HOUSE + 0.1, 0.78, 10.03],
    [-0.24, 1.5, FRONT + 0.1, -0.01, 1.57, 10.03],
    [13.92, 0.72, 4.56, 14.13, 0.78, 10.03],
  ])
    wall(...a, DARK);
  for (const [x, z] of [
    [0.02, 9.93],
    [HOUSE + 0.1, 9.93],
    [14, 9.93],
  ])
    post(x, z);
  for (let i = 0; i < 3; i++) wall(HOUSE + 0.3, 0.12 + i * 0.2, 9.9, 13.8, 0.24 + i * 0.2, 9.96, INK); // the gate of the drive
  hedge(0.3, 5, 0.3, 9.4, 1);
  hedge(0.9, 9.55, 4, 9.55, 2);
  hedge(6.3, 9.55, 10.1, 9.55, 3);
  hedge(10.15, 5.6, 10.15, 9.2, 4);
  lamp(-0.05, 1, 6.2, 'left');
  lamp(-0.05, 1, 8.4, 'left');
  // small lamps along the path
  for (const z of [5.6, 7.6, 9.1])
    for (const s of [-1, 1]) {
      k.box(0.06, 0.32, 0.06, GATE + s * 0.72, 0, z, INK, FLAT);
      lit.box(0.08, 0.06, 0.08, GATE + s * 0.72, 0.32, z, '#ffdc8c', FLAT);
      light.push([GATE + s * 0.72, 0.016, z, 0.6, 0.6, 'floor', 0.5]);
    }
  wall(0, -0.02, FRONT + 0.02, HOUSE, 0.012, FRONT + 0.06, DARK);

  /* the water tank on its tower */
  for (const x of [0.6, 1.7]) for (const z of [-4.95, -4.4]) k.box(0.08, 5.4, 0.08, x, 0, z, INK, FLAT);
  wall(0.45, 5.4, -5.1, 1.85, 5.48, -4.25, INK);
  k.cyl(0.52, 0.52, 0.95, 1.15, 5.48, -4.68, '#1f3557', { seg: 16 });
  k.cyl(0.2, 0.5, 0.16, 1.15, 6.43, -4.68, '#28446e', { seg: 16 });
  for (let i = 0; i < 3; i++) k.cyl(0.54, 0.54, 0.04, 1.15, 5.68 + i * 0.27, -4.68, '#28446e', { seg: 16 });

  const see = new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    shine = glows(light),
    clearMesh = clear.mesh(see, false);
  clearMesh.renderOrder = 3;
  const ground = floors();
  ground.castShadow = false; // nothing lies under it
  g.add(ground, upperFloor(), k.mesh(), lit.mesh(tools.glow, false), panes.mesh(glass, false), clearMesh, shine);
  g.traverse(m => m.isMesh && (m.userData.own = true));
  // By day the lamps only just show. In the evening the house glows.
  g.userData.light = (sun, dark) => (shine.material.opacity = 0.18 + 0.72 * dark);
  return g;
}

/* ---- the things in the villa ---- */
addItems(kit => {
  tools = kit;
  const { Kit, glow } = kit,
    put = (G, k, info = {}) => (G.add(k.mesh()), info),
    cushion = (k, x, y, z, c, ry = 0) => k.box(0.36, 0.34, 0.13, x, y, z, c, { r: 0.05, ry, rx: -0.2 }),
    // Turns places around the point x, z
    around = (x, z, a) => (dx, dz) => [
      x + dx * Math.cos(a) + dz * Math.sin(a),
      z - dx * Math.sin(a) + dz * Math.cos(a),
    ],
    work = (z, from) => ({ work: { at: [0, 0, z], turn: Math.PI, from, play: 'type', seated: true } });
  const screen = (G, k, x, y, z, w, h) => {
    k.box(w + 0.04, h + 0.04, 0.025, x, y, z, INK, { r: 0.008 });
    k.box(0.04, 0.14, 0.03, x, y - 0.1, z - 0.02, INK, FLAT).box(0.22, 0.012, 0.14, x, y - 0.11, z, INK, FLAT);
    const s = new Kit();
    s.box(w, h, 0.004, x, y + 0.02, z + 0.014, '#1d2340', FLAT);
    for (let i = 0; i < 5; i++)
      s.box(
        w * (0.2 + chance(i, w) * 0.35),
        h * 0.07,
        0.003,
        x - w * 0.2 + (i % 2) * 0.03,
        y + 0.05 + i * h * 0.17,
        z + 0.018,
        [GOLD, '#8ec3e6', '#ef6a5a', CREAM, '#7cc06a'][i],
        FLAT,
      );
    for (let i = 0; i < 4; i++)
      s.box(w * 0.06, h * (0.2 + i * 0.13), 0.003, x + w * (0.14 + i * 0.09), y + 0.05, z + 0.018, '#49e0a0', FLAT);
    G.add(s.mesh(glow, false));
  };

  return {
    kingBed: {
      label: 'King bed',
      size: [3.2, 1.2, 2.3],
      build(o, G) {
        const k = new Kit();
        k.box(3.1, 0.012, 2.1, 0, 0.004, 0.65, '#e4d9c6', FLAT).box(2.8, 0.004, 1.8, 0, 0.016, 0.65, '#cdbfa8', FLAT); // carpet
        k.box(2, 0.2, 2.1, 0, 0.06, 0, DARK, { r: 0.02 });
        k.box(3.2, 1.05, 0.08, 0, 0, -1.08, DARK, FLAT);
        for (let i = 0; i < 4; i++) k.box(0.47, 0.6, 0.09, -0.72 + i * 0.48, 0.42, -1, '#57525a', { r: 0.03 });
        k.box(1.86, 0.18, 2, 0, 0.22, 0.02, '#ffffff', { r: 0.05 });
        for (const x of [-0.45, 0.45]) {
          k.ball(0.74, 0.17, 0.4, x, 0.44, -0.72, '#ffffff', { n: 3.2 });
          k.box(0.5, 0.3, 0.13, x, 0.42, -0.5, x < 0 ? '#c89b6a' : '#7a7f8c', { r: 0.05, rx: -0.5 });
        }
        for (const x of [-1.28, 1.28]) {
          k.box(0.46, 0.4, 0.4, x, 0.05, -0.82, WOOD, { r: 0.012 }).box(0.4, 0.015, 0.01, x, 0.25, -0.615, GOLD, FLAT);
          k.cyl(0.05, 0.07, 0.05, x, 0.45, -0.84, GOLD).cyl(0.012, 0.012, 0.16, x, 0.48, -0.84, GOLD);
        }
        G.add(k.mesh());
        const s = new Kit();
        for (const x of [-1.28, 1.28]) s.cyl(0.09, 0.14, 0.19, x, 0.62, -0.84, '#ffe2a0', { seg: 12 });
        G.add(s.mesh(glow, false));
        const cover = (c, up) => {
          c.box(1.94, 0.13 + up, 1.42, 0, 0.3, 0.36, '#3c4152', { r: 0.05 });
          c.box(1.95, 0.135 + up, 0.24, 0, 0.3, -0.28, '#e9e4da', { r: 0.05 });
          c.box(1.96, 0.14 + up, 0.42, 0, 0.3, 0.72, '#c89b6a', { r: 0.04 });
          return c.mesh();
        };
        const tidy = cover(new Kit(), 0),
          k2 = new Kit();
        k2.box(1.94, 0.13, 1.42, 0, 0.3, 0.36, '#3c4152', { r: 0.05 });
        k2.ball(1.02, 0.48, 1.3, -0.45, 0.48, 0.38, '#3c4152', { n: 4, seg: 18 });
        k2.ball(0.98, 0.44, 0.22, -0.45, 0.5, -0.2, '#e9e4da', { n: 4, seg: 14 });
        const full = k2.mesh();
        full.visible = false;
        G.add(tidy, full);
        return {
          spots: { sleep: { at: [-0.45, 0, 0], turn: 0, from: [1.3, 0, 0.6], play: 'sleep', height: 0.4 } },
          setInUse(s, on) {
            tidy.visible = !on;
            full.visible = on;
          },
        };
      },
    },
    wardrobe: {
      label: 'Wardrobe',
      size: [1.1, 2.1, 0.55],
      build(o, G) {
        const k = new Kit();
        k.box(1.1, 2.1, 0.52, 0, 0, 0, DARK, { r: 0.012 });
        for (const x of [-0.27, 0.27]) {
          k.box(0.5, 1.96, 0.03, x, 0.08, 0.265, WOOD, FLAT);
          k.box(0.03, 0.5, 0.03, x + (x < 0 ? 0.18 : -0.18), 0.8, 0.29, GOLD, FLAT);
        }
        return put(G, k);
      },
    },
    bathroom: {
      label: 'Bathroom',
      size: [1.8, 2.1, 1.5],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          c = new Kit();
        // shower on the left, basin on the right
        k.box(0.95, 0.06, 0.95, -0.52, 0, -0.27, WHITE, { r: 0.01 });
        k.rod([-0.52, 2.05, -0.74], [-0.52, 2.05, -0.4], 0.015, STEEL).cyl(
          0.13,
          0.13,
          0.02,
          -0.52,
          2.01,
          -0.38,
          STEEL,
          { seg: 14 },
        );
        k.box(0.03, 0.9, 0.03, -0.85, 1, -0.73, STEEL, FLAT);
        c.box(0.95, 1.95, 0.015, -0.52, 0.06, 0.2, '#bfe3ea', FLAT).box(
          0.015,
          1.95,
          0.95,
          -0.04,
          0.06,
          -0.27,
          '#bfe3ea',
          FLAT,
        );
        for (const [x, z] of [
          [-0.04, 0.2],
          [-0.99, 0.2],
        ])
          k.box(0.025, 1.98, 0.025, x, 0.05, z, INK, FLAT);
        k.box(0.98, 0.025, 0.025, -0.52, 2.01, 0.2, INK, FLAT).box(0.025, 0.025, 0.95, -0.04, 2.01, -0.27, INK, FLAT);
        k.box(0.85, 0.3, 0.42, 0.45, 0.45, -0.56, WOOD, { r: 0.01 }).box(
          0.9,
          0.04,
          0.46,
          0.45,
          0.75,
          -0.55,
          '#ffffff',
          { r: 0.01 },
        );
        k.cyl(0.17, 0.12, 0.1, 0.45, 0.79, -0.52, '#ffffff', { seg: 14 }).rod(
          [0.45, 0.79, -0.72],
          [0.45, 1, -0.68],
          0.012,
          GOLD,
        );
        k.box(0.86, 0.86, 0.02, 0.45, 1.05, -0.77, GOLD, FLAT).box(0.8, 0.8, 0.02, 0.45, 1.08, -0.76, '#cfe4ea', FLAT);
        k.ball(0.4, 0.3, 0.5, 0.55, 0.22, 0.5, '#ffffff', { n: 2.6 }).box(0.2, 0.62, 0.42, 0.86, 0, 0.5, '#ffffff', {
          r: 0.03,
        });
        k.box(0.7, 0.012, 0.5, 0.2, 0.004, 0.05, '#c89b6a', { r: 0 });
        const m = c.mesh(
          new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.25, depthWrite: false }),
          false,
        );
        m.renderOrder = 3;
        G.add(m);
        return put(G, k);
      },
    },
    lounge: {
      label: 'Terrace chairs',
      size: [2.3, 0.8, 1],
      build(o, G) {
        const k = new Kit();
        for (const [x, a] of [
          [-0.85, 0.45],
          [0.85, -0.45],
        ]) {
          const p = around(x, 0, a),
            part = (w, h, d, dx, y, dz, c, r = 0.05) => {
              const [px, pz] = p(dx, dz);
              k.box(w, h, d, px, y, pz, c, { r, ry: a });
            };
          part(0.72, 0.16, 0.66, 0, 0.24, 0, '#4d6076');
          part(0.72, 0.5, 0.15, 0, 0.32, -0.3, '#4d6076', 0.07);
          for (const s of [-0.34, 0.34]) part(0.12, 0.34, 0.62, s, 0.26, 0, '#43546a');
          part(0.5, 0.1, 0.48, 0, 0.38, 0.03, '#5f748c');
          for (const s of [-0.28, 0.28]) for (const t of [-0.24, 0.24]) part(0.04, 0.24, 0.04, s, 0, t, DARK, 0);
        }
        k.cyl(0.32, 0.32, 0.04, 0, 0.4, 0.25, WOOD, { seg: 20 })
          .cyl(0.03, 0.03, 0.4, 0, 0, 0.25, INK)
          .cyl(0.2, 0.2, 0.02, 0, 0, 0.25, INK, { seg: 14 });
        k.cyl(0.035, 0.03, 0.08, -0.12, 0.44, 0.28, CREAM).cyl(0.035, 0.03, 0.08, 0.13, 0.44, 0.2, CREAM);
        return put(G, k);
      },
    },
    bedArt: {
      label: 'Picture',
      size: [1.5, 0.7, 0.04],
      flat: true,
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.4, 0.4]) {
          k.box(0.7, 0.66, 0.03, x, 0, 0.015, INK, FLAT).box(0.62, 0.58, 0.01, x, 0.04, 0.035, '#e9c79a', FLAT);
          k.ball(0.24, 0.24, 0.01, x + 0.1, 0.44, 0.044, '#ef6a5a', { seg: 12 });
          for (let i = 0; i < 3; i++)
            k.box(0.62, 0.09, 0.006, x, 0.04 + i * 0.09, 0.043, ['#3c4152', '#7a4527', '#c98a4b'][i], FLAT);
        }
        return put(G, k);
      },
    },
    tvWall: {
      label: 'Television',
      size: [2.7, 2.3, 0.45],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(2.7, 2.45, 0.06, 0, 0, -0.24, '#3a3b44', FLAT);
        for (const x of [-1.3, 1.3])
          for (let i = 0; i < 3; i++) k.box(0.05, 2.45, 0.05, x + (i - 1) * 0.09, 0, -0.19, WOOD, FLAT);
        k.box(2.5, 0.3, 0.42, 0, 0.12, 0, WOOD, { r: 0.012 }).box(2.54, 0.04, 0.46, 0, 0.42, 0, DARK, FLAT);
        for (const x of [-0.42, 0.42]) k.box(0.012, 0.28, 0.01, x, 0.13, 0.215, DARK, FLAT);
        k.box(1.72, 1, 0.05, 0, 0.85, -0.17, INK, { r: 0.01 });
        s.box(1.64, 0.92, 0.01, 0, 0.89, -0.142, '#1f6f94', FLAT).box(
          1.64,
          0.3,
          0.01,
          0,
          0.89,
          -0.139,
          '#e8b06a',
          FLAT,
        );
        s.ball(0.26, 0.26, 0.01, 0.4, 1.42, -0.136, '#ffe27a', { seg: 14 }).box(
          0.5,
          0.2,
          0.01,
          -0.35,
          1.12,
          -0.134,
          '#174f63',
          FLAT,
        );
        s.box(2.4, 0.025, 0.02, 0, 0.1, 0.17, '#ffdf9a', FLAT);
        G.add(s.mesh(glow, false));
        k.box(0.9, 0.08, 0.1, 0, 0.46, 0.05, INK, { r: 0.02 });
        k.cyl(0.09, 0.06, 0.2, -1.05, 0.46, 0, CREAM, { seg: 12 }).ball(0.24, 0.26, 0.24, -1.05, 0.78, 0, LEAF2, {
          seg: 8,
        });
        for (let i = 0; i < 3; i++)
          k.box(0.26, 0.04, 0.18, 1, 0.46 + i * 0.04, 0, ['#c89b6a', '#ef6a5a', CREAM][i], { r: 0, ry: i * 0.12 });
        return put(G, k);
      },
    },
    // In the shape of an L, open to the front and the left.
    cornerSofa: {
      label: 'Corner sofa',
      size: [2.9, 0.75, 1.9],
      build(o, G) {
        const k = new Kit(),
          c = '#cfc7ba',
          d = '#b8afa1';
        k.box(2.9, 0.22, 0.9, 0, 0.07, -0.4, d, { r: 0.04 }).box(0.9, 0.22, 1.1, 1, 0.07, 0.55, d, { r: 0.04 });
        k.box(2.9, 0.5, 0.2, 0, 0.2, -0.78, c, { r: 0.08 }).box(0.2, 0.42, 0.85, -1.36, 0.16, -0.4, c, { r: 0.07 });
        k.box(0.2, 0.5, 1.95, 1.38, 0.2, 0.12, c, { r: 0.08 });
        for (const x of [-0.82, 0.02]) k.box(0.8, 0.14, 0.66, x, SEAT - 0.12, -0.34, c, { r: 0.05 });
        k.box(0.78, 0.14, 0.7, 0.86, SEAT - 0.12, -0.34, c, { r: 0.05 }).box(
          0.78,
          0.14,
          1.02,
          0.86,
          SEAT - 0.12,
          0.55,
          c,
          { r: 0.05 },
        );
        cushion(k, -1.02, 0.4, -0.58, '#c98a4b', 0.2);
        cushion(k, -0.45, 0.4, -0.6, '#4d6076', -0.1);
        cushion(k, 0.55, 0.4, -0.6, '#c98a4b', 0.1);
        k.box(0.13, 0.34, 0.36, 1.2, 0.4, 0.5, '#4d6076', { r: 0.05, rz: 0.2 });
        return put(G, k);
      },
    },
    lowTable: {
      label: 'Coffee table',
      size: [1.2, 0.35, 0.7],
      build(o, G) {
        const k = new Kit();
        k.box(2.5, 0.012, 1.7, 0, 0.004, 0, '#e9dfcf', FLAT).box(2.2, 0.004, 1.4, 0, 0.016, 0, '#d6c7af', FLAT);
        k.box(1.2, 0.05, 0.7, 0, 0.3, 0, INK, { r: 0.012 }).box(1, 0.04, 0.5, 0, 0.12, 0, WOOD, FLAT);
        for (const x of [-0.5, 0.5]) k.box(0.05, 0.3, 0.6, x, 0, 0, INK, FLAT);
        k.box(0.3, 0.03, 0.22, -0.3, 0.35, 0.05, CREAM, { r: 0, ry: 0.2 }).box(
          0.26,
          0.03,
          0.2,
          -0.3,
          0.38,
          0.05,
          '#ef6a5a',
          { r: 0, ry: 0.05 },
        );
        k.cyl(0.13, 0.08, 0.06, 0.25, 0.35, 0, GOLD, { seg: 14 });
        for (let i = 0; i < 3; i++)
          k.ball(
            0.09,
            0.09,
            0.09,
            0.25 + Math.cos(i * 2.1) * 0.05,
            0.43,
            Math.sin(i * 2.1) * 0.05,
            ['#e2792f', '#7cc06a', '#c8392f'][i],
            { seg: 7 },
          );
        return put(G, k);
      },
    },
    dining: {
      label: 'Dining table',
      size: [2.3, 0.95, 1.9],
      build(o, G) {
        const k = new Kit();
        k.box(2.1, 0.06, 0.95, 0, 0.66, 0, WOOD, { r: 0.02 });
        for (const x of [-0.75, 0.75]) k.box(0.1, 0.66, 0.7, x, 0, 0, DARK, FLAT);
        for (const z of [-1, 1])
          for (const x of [-0.66, 0, 0.66]) {
            k.box(0.44, 0.07, 0.42, x, SEAT - 0.07, z * 0.68, '#3f434f', { r: 0.02 }).box(
              0.44,
              0.46,
              0.05,
              x,
              0.42,
              z * 0.88,
              '#3f434f',
              { r: 0.02 },
            );
            for (const a of [-0.18, 0.18])
              for (const b of [-0.16, 0.16]) k.box(0.03, 0.33, 0.03, x + a, 0, z * 0.68 + b, DARK, FLAT);
            k.cyl(0.13, 0.11, 0.015, x, 0.72, z * 0.27, WHITE, { seg: 14 }).cyl(
              0.03,
              0.02,
              0.1,
              x + 0.18,
              0.72,
              z * 0.2,
              '#cfe4ea',
              { seg: 8 },
            );
          }
        k.cyl(0.06, 0.08, 0.2, 0, 0.72, 0, CREAM);
        for (let i = 0; i < 7; i++)
          k.ball(
            0.11,
            0.11,
            0.11,
            Math.cos(i * 2.4) * 0.09,
            0.98 + (i % 3) * 0.05,
            Math.sin(i * 2.4) * 0.09,
            i % 2 ? '#ef6a5a' : LEAF2,
            { seg: 6 },
          );
        return put(G, k);
      },
    },
    chefKitchen: {
      label: 'Kitchen',
      size: [2.9, 2.3, 0.62],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(2.9, 0.8, 0.6, 0, 0.06, 0, '#33343d', FLAT).box(2.94, 0.05, 0.64, 0, 0.86, 0, WHITE, { r: 0.01 });
        for (let i = 0; i < 5; i++)
          k.box(0.55, 0.72, 0.02, -1.16 + i * 0.58, 0.1, 0.305, i === 2 ? INK : '#3f414c', FLAT).box(
            0.3,
            0.02,
            0.02,
            -1.16 + i * 0.58,
            0.75,
            0.325,
            GOLD,
            FLAT,
          );
        k.box(2.9, 0.55, 0.02, 0, 0.91, -0.29, '#d9cfc0', FLAT);
        k.box(1.05, 0.62, 0.36, -0.92, 1.5, -0.12, '#33343d', FLAT).box(1.05, 0.62, 0.36, 0.92, 1.5, -0.12, WOOD, FLAT);
        k.box(0.7, 0.2, 0.42, 0, 1.55, -0.1, STEEL, FLAT).box(0.3, 0.5, 0.26, 0, 1.7, -0.16, STEEL, FLAT);
        s.box(2.8, 0.02, 0.04, 0, 1.47, 0.02, '#ffe2a0', FLAT);
        G.add(s.mesh(glow, false));
        k.box(0.62, 0.015, 0.46, 0, 0.91, 0.02, INK, FLAT);
        for (const x of [-0.16, 0.16]) k.cyl(0.09, 0.09, 0.01, x, 0.925, 0.02, '#4b4d58', { seg: 14 });
        k.cyl(0.12, 0.11, 0.13, -0.16, 0.935, 0.02, '#ef6a5a', { seg: 16 }).cyl(
          0.125,
          0.125,
          0.012,
          -0.16,
          1.065,
          0.02,
          '#c8392f',
          { seg: 16 },
        );
        k.box(0.5, 0.01, 0.36, 0.95, 0.912, 0.02, STEEL, FLAT).rod(
          [0.95, 0.91, -0.2],
          [0.95, 1.2, -0.12],
          0.014,
          STEEL,
        );
        for (let i = 0; i < 4; i++)
          k.cyl(0.05, 0.05, 0.14, -1.25 + i * 0.13, 0.91, -0.12, [CREAM, WOOD, '#7cc06a', GOLD][i]);
        return put(G, k);
      },
    },
    steelFridge: {
      label: 'Steel fridge',
      size: [1, 1.95, 0.68],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1, 1.92, 0.62, 0, 0.03, -0.02, '#8d949f', { r: 0.015 });
        for (const x of [-0.25, 0.25]) {
          k.box(0.485, 1.2, 0.04, x, 0.7, 0.3, STEEL, { r: 0.012 }).box(
            0.03,
            0.8,
            0.04,
            x * 0.2,
            0.9,
            0.34,
            '#6f7682',
            FLAT,
          );
        }
        k.box(0.98, 0.58, 0.04, 0, 0.08, 0.3, STEEL, { r: 0.012 }).box(0.7, 0.03, 0.04, 0, 0.56, 0.34, '#6f7682', FLAT);
        s.box(0.2, 0.26, 0.01, -0.28, 1.35, 0.323, '#8ec3e6', FLAT);
        G.add(s.mesh(glow, false));
        return put(G, k);
      },
    },
    island: {
      label: 'Kitchen island',
      size: [2.3, 0.95, 1.2],
      build(o, G) {
        const k = new Kit();
        k.box(2.1, 0.8, 0.7, 0, 0.04, -0.1, WOOD, FLAT).box(2.3, 0.07, 1, 0, 0.84, 0, WHITE, { r: 0.015 });
        for (let i = 0; i < 12; i++) k.box(0.02, 0.78, 0.02, -1 + i * 0.182, 0.05, 0.255, DARK, FLAT);
        for (const x of [-0.7, 0, 0.7]) {
          k.cyl(0.17, 0.17, 0.06, x, 0.56, 0.72, INK, { seg: 14 })
            .cyl(0.02, 0.02, 0.56, x, 0, 0.72, STEEL)
            .cyl(0.15, 0.16, 0.02, x, 0, 0.72, STEEL, { seg: 14 });
          k.box(0.32, 0.22, 0.03, x, 0.68, 0.87, INK, { r: 0.012 });
        }
        k.cyl(0.17, 0.1, 0.07, 0.5, 0.91, -0.05, CREAM, { seg: 16 });
        for (let i = 0; i < 5; i++)
          k.ball(
            0.1,
            0.1,
            0.1,
            0.5 + Math.cos(i * 1.26) * 0.08,
            1,
            -0.05 + Math.sin(i * 1.26) * 0.08,
            ['#c8392f', GOLD, '#7cc06a'][i % 3],
            { seg: 7 },
          );
        k.box(0.4, 0.02, 0.26, -0.5, 0.91, 0, WOOD, { r: 0, ry: 0.2 }).cyl(0.08, 0.08, 0.12, -0.5, 0.93, 0, '#e8c48a', {
          seg: 12,
        });
        return put(G, k);
      },
    },
    coffeeBar: {
      label: 'Coffee bar',
      size: [1, 1.35, 0.55],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1, 0.82, 0.55, 0, 0.04, 0, WOOD, FLAT).box(1.04, 0.05, 0.6, 0, 0.86, 0, WHITE, { r: 0.01 });
        for (const x of [-0.25, 0.25])
          k.box(0.46, 0.7, 0.02, x, 0.1, 0.285, '#7a4527', FLAT).box(0.02, 0.2, 0.02, x * 0.2, 0.4, 0.3, GOLD, FLAT);
        k.box(0.46, 0.4, 0.36, -0.15, 0.91, -0.04, STEEL, { r: 0.03 }).box(
          0.4,
          0.06,
          0.32,
          -0.15,
          0.91,
          0.06,
          INK,
          FLAT,
        );
        k.box(0.42, 0.1, 0.1, -0.15, 1.17, 0.17, INK, { r: 0.02 });
        for (const x of [-0.24, -0.06])
          k.cyl(0.02, 0.02, 0.06, x, 1.11, 0.18, STEEL).cyl(0.035, 0.03, 0.07, x, 0.97, 0.17, WHITE);
        s.box(0.12, 0.04, 0.01, -0.15, 1.2, 0.225, '#49e0a0', FLAT);
        G.add(s.mesh(glow, false));
        for (let i = 0; i < 3; i++) k.cyl(0.045, 0.045, 0.16, 0.18 + i * 0.12, 0.91, -0.1, [INK, GOLD, '#7a4527'][i]);
        return put(G, k, {
          spots: { drink: { at: [-0.1, 0, 0.66], turn: Math.PI, from: [-0.1, 0, 0.8], play: 'drink' } },
        });
      },
    },
    console: {
      label: 'Phone',
      size: [1.1, 0.9, 0.36],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1.1, 0.05, 0.34, 0, 0.68, 0, WOOD, { r: 0.01 }).box(1, 0.14, 0.3, 0, 0.54, 0, DARK, FLAT);
        for (const x of [-0.5, 0.5]) k.box(0.04, 0.68, 0.3, x, 0, 0, INK, FLAT);
        k.box(0.1, 0.015, 0.19, 0.05, 0.73, 0.03, INK, { r: 0.006, ry: 0.3 });
        k.cyl(0.07, 0.09, 0.03, -0.38, 0.73, 0, GOLD).cyl(0.012, 0.012, 0.2, -0.38, 0.75, 0, GOLD);
        s.cyl(0.08, 0.13, 0.17, -0.38, 0.93, 0, '#ffe2a0', { seg: 12 }).box(
          0.08,
          0.002,
          0.15,
          0.05,
          0.746,
          0.03,
          '#8ec3e6',
          { r: 0, ry: 0.3 },
        );
        G.add(s.mesh(glow, false));
        k.cyl(0.05, 0.08, 0.2, 0.36, 0.73, 0, '#4d6076').ball(0.2, 0.2, 0.2, 0.36, 1.02, 0, LEAF2, { seg: 7 });
        return put(G, k);
      },
    },
    bossDesk: {
      label: 'Your desk',
      size: [1.7, 1.2, 0.75],
      build(o, G) {
        const k = new Kit();
        k.box(1.7, 0.05, 0.75, 0, 0.65, 0, DARK, { r: 0.012 });
        for (const x of [-0.72, 0.72]) k.box(0.05, 0.65, 0.65, x, 0, 0, WOOD, FLAT);
        k.box(0.38, 0.34, 0.6, 0.48, 0.3, 0, WOOD, FLAT).box(0.2, 0.015, 0.01, 0.48, 0.5, 0.306, GOLD, FLAT);
        screen(G, k, -0.3, 0.82, -0.2, 0.56, 0.34);
        screen(G, k, 0.32, 0.82, -0.2, 0.56, 0.34);
        k.box(0.44, 0.015, 0.14, 0, 0.7, 0.14, STEEL, { r: 0.006 }).ball(0.06, 0.035, 0.09, 0.32, 0.712, 0.15, INK, {
          seg: 8,
        });
        k.cyl(0.038, 0.034, 0.09, -0.55, 0.7, 0.12, WHITE);
        return put(G, k, { spots: work(0.66, [0.8, 0, 0.8]) });
      },
    },
    studioDesk: {
      label: 'Desk',
      size: [1.15, 1.1, 0.62],
      build(o, G) {
        const k = new Kit();
        k.box(1.15, 0.04, 0.62, 0, 0.66, 0, WHITE, { r: 0.012 });
        for (const x of [-0.5, 0.5]) k.box(0.05, 0.66, 0.55, x, 0, 0, WOOD, FLAT);
        screen(G, k, 0, 0.82, -0.16, 0.56, 0.34);
        k.box(0.4, 0.015, 0.13, 0, 0.7, 0.14, STEEL, { r: 0.006 }).cyl(0.036, 0.03, 0.09, 0.42, 0.7, 0.1, '#ef6a5a');
        k.cyl(0.05, 0.04, 0.08, -0.43, 0.7, -0.1, CREAM).ball(0.14, 0.14, 0.14, -0.43, 0.83, -0.1, LEAF2, { seg: 7 });
        return put(G, k, { spots: work(0.6, [0, 0, 1.25]) });
      },
    },
    pot: {
      label: 'Plant',
      size: [0.5, 1.4, 0.5],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.2, 0.15, 0.4, 0, 0, 0, '#3d3f48', { seg: 14 }).cyl(0.17, 0.17, 0.01, 0, 0.395, 0, '#4a2f2a');
        for (let i = 0; i < 11; i++) {
          const a = i * 2.4,
            out = 0.16 + (i % 3) * 0.08,
            y = 0.8 + (i % 4) * 0.15 + (i > 7 ? 0.12 : 0),
            x = Math.cos(a) * out,
            z = Math.sin(a) * out;
          k.rod([0, 0.4, 0], [x * 0.7, y, z * 0.7], 0.01, LEAF, 4);
          k.ball(0.15, 0.5, 0.035, x, y + 0.06, z, i % 2 ? LEAF : LEAF2, {
            ry: Math.PI / 2 - a,
            rx: 0.55 + (i % 3) * 0.2,
            seg: 7,
          });
        }
        return put(G, k);
      },
    },
    parasol: {
      label: 'Garden table',
      size: [2.2, 2.3, 2.2],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.55, 0.55, 0.05, 0, 0.62, 0, WOOD, { seg: 22 })
          .cyl(0.05, 0.05, 0.62, 0, 0, 0, INK)
          .cyl(0.3, 0.32, 0.04, 0, 0, 0, INK, { seg: 16 });
        k.cyl(0.02, 0.02, 1.6, 0, 0.66, 0, WHITE);
        const top = new THREE.ConeGeometry(1.35, 0.45, 8);
        k.add(top, '#efe6d6', 0, 2.25, 0)
          .cyl(1.35, 1.35, 0.05, 0, 2.0, 0, '#d9ccb6', { seg: 8 })
          .ball(0.07, 0.1, 0.07, 0, 2.5, 0, WOOD, { seg: 6 });
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4,
            p = around(Math.sin(a) * 0.98, Math.cos(a) * 0.98, a + Math.PI),
            part = (w, h, d, dx, y, dz, c, r = 0.03) => {
              const [x, z] = p(dx, dz);
              k.box(w, h, d, x, y, z, c, { r, ry: a + Math.PI });
            };
          part(0.5, 0.1, 0.48, 0, 0.28, 0, CREAM);
          part(0.54, 0.08, 0.52, 0, 0.2, 0, DARK, 0);
          part(0.54, 0.4, 0.06, 0, 0.3, -0.25, DARK, 0);
          for (const s of [-0.25, 0.25]) part(0.05, 0.26, 0.48, s, 0.24, 0, DARK, 0);
          for (const s of [-0.22, 0.22]) for (const t of [-0.2, 0.2]) part(0.04, 0.2, 0.04, s, 0, t, DARK, 0);
        }
        k.cyl(0.12, 0.08, 0.06, 0.22, 0.67, 0.1, GOLD, { seg: 12 })
          .cyl(0.03, 0.025, 0.12, -0.2, 0.67, 0.2, '#ef6a5a')
          .cyl(0.03, 0.025, 0.12, -0.15, 0.67, -0.25, '#8ec3e6');
        return put(G, k);
      },
    },
    // Its nose points to the street.
    car: {
      label: 'Your car',
      size: [1.8, 1.35, 4.1],
      build(o, G) {
        const k = new Kit(),
          s = new Kit(),
          side = (points, w, color, bevel) => {
            const sh = new THREE.Shape();
            points.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
            const g = new THREE.ExtrudeGeometry(sh, {
              depth: w - bevel * 2,
              bevelEnabled: true,
              bevelThickness: bevel,
              bevelSize: bevel,
              bevelSegments: 2,
            });
            g.translate(0, 0, -(w - bevel * 2) / 2);
            g.rotateY(-Math.PI / 2); // z of the drawing becomes the length
            k.add(g, color);
          },
          body = '#2c4a86';
        side(
          [
            [-1.9, 0.32],
            [1.92, 0.32],
            [1.95, 0.62],
            [1.7, 0.74],
            [0.95, 0.84],
            [-1.55, 0.88],
            [-1.95, 0.8],
          ],
          1.76,
          body,
          0.07,
        );
        side(
          [
            [-1.6, 0.9],
            [0.98, 0.86],
            [0.3, 1.28],
            [-0.75, 1.32],
          ],
          1.46,
          '#141a28',
          0.05,
        );
        side(
          [
            [-0.85, 1.32],
            [0.22, 1.3],
            [0.12, 1.34],
            [-0.72, 1.37],
          ],
          1.34,
          body,
          0.03,
        );
        for (const x of [-0.73, 0.73]) {
          k.rod([x, 0.92, 1.0], [x * 0.93, 1.33, 0.28], 0.03, body, 5).rod(
            [x, 0.92, -1.62],
            [x * 0.93, 1.35, -0.78],
            0.035,
            body,
            5,
          );
          k.box(0.05, 0.46, 0.07, x * 1.0, 0.88, -0.25, body, FLAT);
          k.box(0.17, 0.11, 0.13, x * 1.33, 0.9, 0.72, body, { r: 0.03 });
          for (const z of [-0.55, 0.3]) k.box(0.02, 0.025, 0.16, x * 1.225, 0.75, z, STEEL, FLAT);
          for (const z of [-1.22, 1.24]) {
            k.cyl(0.34, 0.34, 0.24, x * 1.12, 0.22, z, '#15161a', { seg: 20, rz: Math.PI / 2 });
            k.cyl(0.22, 0.22, 0.25, x * 1.125, 0.215, z, STEEL, { seg: 10, rz: Math.PI / 2 });
            k.cyl(0.07, 0.07, 0.26, x * 1.13, 0.21, z, INK, { seg: 8, rz: Math.PI / 2 });
          }
          s.box(0.42, 0.09, 0.05, x * 0.82, 0.62, 1.99, '#fff3c4', { r: 0.02 }).box(
            0.4,
            0.08,
            0.05,
            x * 0.82,
            0.72,
            -2.0,
            '#ff5a45',
            { r: 0.02 },
          );
        }
        k.box(0.62, 0.17, 0.05, 0, 0.53, 1.99, '#111318', { r: 0.02 });
        for (let i = 0; i < 6; i++) k.box(0.02, 0.15, 0.03, -0.25 + i * 0.1, 0.54, 2.01, STEEL, FLAT);
        k.box(0.42, 0.1, 0.02, 0, 0.38, 2.0, GOLD, FLAT).box(1.5, 0.07, 0.08, 0, 0.3, 1.97, '#111318', FLAT);
        G.add(s.mesh(glow, false));
        return put(G, k);
      },
    },
  };
});
