// The city loft: an old printing works in the centre, the last home before the villa.
// One high hall of dark brick. The bed and the bath stand on a steel deck above the kitchen, and the company fills the rest.
// LAYOUT is an entry of OFFICES (world.js).
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';
import { onTop } from './setup.js';
import { Surface, bricks, chance, glows, mix, soft } from './surface.js';

const W = 13.6,
  BACK = -3.6,
  FRONT = 7.8, // the wall with the big door. The loading dock lies in front of it.
  DOCK = 9.95,
  TOP = 6, // of the brick walls
  UP = 3.05, // the steel deck
  DECK = { x: 3.6, z: 3.6 }, // where it ends
  STEPS = { x0: 0.2, x1: 1.2, foot: 6.75 }, // the stairs go up along the left wall
  ROOM = { x: 9.5, z: 2.7 }, // the glass meeting room, from here to the corner
  DOOR = 7.75;

export const LAYOUT = {
  area: 'centre',
  shell: makeShell,
  estate: true, // brings its own low walls
  w: W,
  d: FRONT,
  z0: BACK,
  view: [6.9, 2.05, 3.2, 17.3],
  doorX: DOOR,
  bike: [11.4, 9.05, 1],
  models: {
    bed: 'loftBed',
    bed2: 'loftBed2',
    desk: 'loftDesk',
    desk2: 'loftDesk2',
    staffdesk: 'loftTeamDesk',
    chair: 'loftChair',
    chair2: 'loftChair',
    kitchen: 'loftKitchen',
    fridge: 'loftFridge',
    coffee: 'loftCoffee',
    coffee2: 'loftCoffee2',
    arcade: 'loftFootball',
    arcade2: 'loftPool',
    phone: 'loftBooth',
    door: 'loftDoor',
    oldSofa: 'loftOldSofa',
    sofa: 'loftSofa',
  },
  items: [
    ['fridge', 4.25, -3.2, 0],
    ['coffee', 5.5, -3.25, 0],
    ['phone', 6.85, -3.1, 0],
    ['desk', 12.35, -3.05, 0],
    ['kitchen', 2.55, -1.4, 1],
    ['arcade', 2.35, 2.05, 1],
    ['loftPress', 5.65, 2.35, 0],
    ['loftLowTable', 4, 6, 0],
    ['loftArmchair', 5.75, 5.85, 3],
    ['loftMeeting', 11.55, 5.2, 0],
    ['loftScreen', 11.55, 3, 0],
    ['loftRack', 10.8, -3.2, 0],
    ['loftTree', 1.85, 4.6, 0],
    ['loftTree', 13, 1.9, 0],
    ['loftDrums', 13, 0.5, 1],
    ['loftCrates', 1.2, 8.7, 0],
    ['loftBench', 4.1, 8.45, 0],
    ['loftDrums', 5.9, 8.4, 0],
    ['loftDrums', 9.6, 8.4, 0],
    ['loftTree', 13, 8.6, 0],
  ],
  up: {
    y: UP,
    route: [
      [0.7, 0, 7],
      [0.7, UP, 3.45],
      [2.85, UP, 2.9],
    ],
    area: [0, BACK, DECK.x, DECK.z],
    items: [
      ['bed', 1.15, -2.05, 1],
      ['loftBath', 1.05, 0.75, 0],
      ['loftReading', 0.75, 2.3, 1],
    ],
  },
  comb: [1], // the honeycomb lamps of your setup, see setup.js. On the left is the rack.
  sofa: [4, 4.5, 0],
  art: [
    [6.68, 2.45],
    [9.43, 2.45],
  ],
  // Two rows with their backs to each other, as one long bench
  desks: [0, 1].flatMap(row => [8.05, 9.35, 10.65].map(x => (row ? [x, -0.55, 2] : [x, 0.1, 0]))),
  // Walls you cannot walk through: x0, z0, x1, z1
  blocks: [
    [0, DECK.z - 0.2, 1.35, STEPS.foot],
    [ROOM.x - 0.1, ROOM.z - 0.1, W, ROOM.z + 0.1],
    [ROOM.x - 0.1, ROOM.z, ROOM.x + 0.1, 5.1],
    [ROOM.x - 0.1, 6.3, ROOM.x + 0.1, FRONT],
    [0, FRONT - 0.1, DOOR - 0.95, FRONT + 0.1],
    [DOOR + 0.95, FRONT - 0.1, W, FRONT + 0.1],
  ],
  bulbs: [
    [7.4, 3.1, 2, 26, 12],
    [2.6, 5, 0, 9, 7],
  ],
  machines: [
    [5.3, -1.6],
    [3.95, 0.45],
    [4.85, 0.45],
    [5.75, 0.45],
    [6.5, 0.45],
  ], // the open rig, then the servers, see addMachines in world.js
};

const STEEL = '#23242b', // everything the builders of the hall made
  IRON = '#3a3c46',
  ZINC = '#9aa1ab',
  LEATHER = '#a8582a',
  LEATHER2 = '#8a4420',
  OAK = '#8f5c34',
  OAK2 = '#6b4124',
  CREAM = '#f3e6d0',
  WHITE = '#f6f3ec',
  RED = '#b8402e',
  GOLD = '#e0a63c',
  GREEN = '#1f5a50',
  LEAF = '#3f8f4c',
  LEAF2 = '#6bb35a',
  WARM = '#ffd98f',
  FLAT = { r: 0 },
  BRICK = { colors: [0x7c3527, 0xad5539], mortar: 0x55352b, w: 0.54, h: 0.2 };
let tools; // what art.js gives to addItems

// The arched windows: the middle, the width, the bottom and the top. The bottom lies on a row of bricks.
const BACK_WINDOWS = [
    [1.8, 1.5, 4, 5.6],
    [5.3, 1.9, 2.4, 5.2],
    [8.05, 1.9, 1.2, 5.2],
    [10.8, 1.9, 1.2, 5.2],
  ],
  LEFT_WINDOWS = [
    [-2.05, 1.7, 4.2, 5.7],
    [0.85, 1.7, 4, 5.7],
    [5.7, 1.7, 2.4, 5.5],
  ];
// Rows of bricks that make place for an arch
const holes = (u, w, y0, y1) => {
  const r = w / 2,
    list = [];
  for (let y = y0; y < y1 - 0.01; y += BRICK.h) {
    const over = Math.max(0, y + BRICK.h / 2 - (y1 - r)),
      half = Math.sqrt(Math.max(0, r * r - over * over));
    list.push([u - half, y, u + half, y + BRICK.h]);
  }
  return list;
};

const flat = (shade = () => 1) => new Surface((u, v, lift) => [u, lift, -v], shade);
// A rectangle on the floor, from x0, z0 to x1, z1
const slab = (s, x0, z0, x1, z1, color, y) => s.quad(x0, -z1, x1, -z0, color, y);

// An old carpet around x, z: borders, a field and a row of diamonds
function carpet(k, x, z, w, d, field, border) {
  const sheet = (sw, sd, y, c) => k.box(sw, 0.004, sd, x, y, z, c, FLAT),
    n = Math.round(w / 1.3);
  sheet(w, d, 0.006, '#5c1f22');
  sheet(w - 0.16, d - 0.16, 0.01, '#d9b98a');
  sheet(w - 0.24, d - 0.24, 0.014, border);
  sheet(w - 0.7, d - 0.7, 0.018, field);
  for (let i = 0; i < n; i++) {
    const dx = ((i + 0.5) / n - 0.5) * (w - 0.8);
    k.cyl(0.4, 0.4, 0.004, x + dx, 0.022, z, '#d9b98a', { seg: 4 });
    k.cyl(0.27, 0.27, 0.004, x + dx, 0.026, z, border, { seg: 4 });
  }
}

function brickwork() {
  const back = new Surface(
      (u, v, lift) => [u, v, BACK + lift],
      (u, v) => soft(u, 1.2) * soft(v, 0.9) * soft(TOP - v, 1.6),
    ),
    left = new Surface(
      (u, v, lift) => [lift, v, -u],
      (u, v) => soft(-BACK - u, 1.2) * soft(v, 0.9) * soft(TOP - v, 1.6),
    ),
    front = new Surface(
      (u, v, lift) => [u, v, FRONT + 0.1 + lift],
      () => 1,
    ),
    right = new Surface(
      (u, v, lift) => [W + 0.1 + lift, v, -u],
      () => 0.85,
    );
  // In the kitchen the bricks are painted over.
  bricks(back, 0, 0, W + 0.1, TOP, { ...BRICK, holes: [[0, 0, 1.4, 2.8], ...BACK_WINDOWS.flatMap(w => holes(...w))] });
  bricks(left, -FRONT - 0.1, 0, -BACK, TOP, {
    ...BRICK,
    holes: [[-0.6, 0, -BACK, 2.8], ...LEFT_WINDOWS.flatMap(([z, ...rest]) => holes(-z, ...rest))],
  });
  back.quad(0, 0, 1.4, 2.8, 0x1d4a42);
  left.quad(-0.6, 0, -BACK, 2.8, 0x1d4a42);
  bricks(front, -0.2, 0, DOOR - 0.95, 0.6, BRICK);
  bricks(front, DOOR + 0.95, 0, W + 0.1, 0.6, BRICK);
  bricks(right, -FRONT - 0.1, 0, -BACK, 0.6, BRICK);
  return [back, left, front, right].map(s => s.mesh());
}

function floors() {
  const s = flat((x, v) => soft(x, 1.3) * soft(-BACK - v, 1.3));
  slab(s, -0.3, BACK - 0.3, W + 0.2, DOCK, 0x4c4744, -0.012);
  // Concrete, poured in big fields and polished
  for (let x = 0; x < W; x += 2.72)
    for (let z = BACK; z < FRONT - 0.1; z += 2.28)
      s.sheet(
        x + 0.012,
        -Math.min(FRONT, z + 2.268),
        Math.min(W, x + 2.708),
        -z - 0.012,
        (i, j) => mix(0x8d8580, 0x9f9690, chance(i + x, j + z) * 0.7 + chance(x, z) * 0.3),
        0.002,
        0.7,
      );
  // Black and cream tiles in the kitchen
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 12; j++)
      slab(s, i * 0.4, BACK + j * 0.4, i * 0.4 + 0.39, BACK + j * 0.4 + 0.39, (i + j) % 2 ? 0x34333a : 0xd9cbb4, 0.004);
  // Oak in the meeting room
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 3; j++) {
      const x = ROOM.x + i * 0.293,
        z = ROOM.z + j * 2.2 - (i % 2) * 1.1,
        a = Math.max(ROOM.z, z),
        b = Math.min(FRONT - 0.1, z + 2.19);
      if (b > a) slab(s, x, a, x + 0.283, b, mix(0x8a5732, 0xa87043, chance(i, j)), 0.004);
    }
  // The rails of the old paper wagon, from the dock to the printing press
  for (const x of [DOOR - 0.38, DOOR + 0.38]) {
    slab(s, x - 0.045, 1.6, x + 0.045, DOCK, 0x57504d, 0.007);
    slab(s, x - 0.02, 1.6, x + 0.02, DOCK, 0xb9b4ae, 0.009);
  }
  // The dock: rough slabs with a warning stripe on the edge
  for (let x = -0.2; x < W; x += 1.38)
    for (let z = FRONT + 0.1; z < DOCK - 0.3; z += 0.9)
      slab(s, x + 0.01, z + 0.01, x + 1.37, z + 0.89, mix(0x77716d, 0x8b8580, chance(x, z)), 0.003);
  for (let i = 0; i < 46; i++)
    slab(s, -0.2 + i * 0.3, DOCK - 0.16, 0.1 + i * 0.3, DOCK, i % 2 ? 0xe0a63c : 0x2b2b30, 0.006);
  return s.mesh();
}
function deckFloor() {
  const s = flat((x, v) => soft(x, 0.9) * soft(-BACK - v, 0.9));
  for (let i = 0; i < 12; i++)
    slab(s, i * 0.3, BACK, i * 0.3 + 0.29, DECK.z, mix(0x5e3a24, 0x7b4e30, chance(i, 5)), UP + 0.002);
  // Small tiles under the bath
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 8; j++)
      slab(s, i * 0.3, -0.45 + j * 0.3, i * 0.3 + 0.29, -0.16 + j * 0.3, (i + j) % 2 ? 0x2f4a48 : 0xc9cfc8, UP + 0.006);
  return s.mesh();
}

function makeShell(o, low, glass) {
  const g = new THREE.Group(),
    k = new tools.Kit(),
    fine = new tools.Kit(), // small things on the walls and floor, too thin for a shadow
    rugs = new tools.Kit(),
    lit = new tools.Kit(), // always bright
    panes = new tools.Kit(), // windows, the colour of the sky
    clear = new tools.Kit(), // glass you see through
    light = [],
    // from one corner to the other
    box = (kit, x0, y0, z0, x1, y1, z1, c) =>
      kit.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, c, FLAT),
    wall = (...a) => box(k, ...a),
    // A black shade on a long cord, with the lamp in it
    pendant = (x, y, z, from, r = 0.2) => {
      wall(x - 0.008, y + 0.1, z - 0.008, x + 0.008, from, z + 0.008, STEEL);
      k.cyl(0.04, r, 0.16, x, y, z, STEEL, { seg: 12 });
      lit.cyl(r * 0.8, r * 0.5, 0.05, x, y - 0.045, z, WARM, { seg: 10 });
    },
    // A bare bulb with a glowing thread
    bulb = (x, y, z, from) => {
      wall(x - 0.006, y + 0.1, z - 0.006, x + 0.006, from, z + 0.006, STEEL);
      k.cyl(0.03, 0.035, 0.08, x, y + 0.07, z, GOLD, { seg: 8 });
      lit.ball(0.15, 0.19, 0.15, x, y, z, WARM, { seg: 8 });
    };

  /* the high walls. The bricks lie on them. */
  wall(-0.3, 0, BACK - 0.3, W + 0.1, TOP, BACK - 0.12, '#6b3a2c');
  wall(-0.3, 0, BACK - 0.3, -0.12, TOP, FRONT + 0.1, '#6b3a2c');
  wall(-0.12, 0, FRONT - 0.02, -0.002, TOP, FRONT + 0.098, '#8c452f'); // the cut ends
  wall(W, 0, BACK - 0.12, W + 0.1, TOP, BACK - 0.002, '#8c452f');
  wall(-0.36, TOP, BACK - 0.36, W + 0.16, TOP + 0.12, BACK + 0.06, STEEL);
  wall(-0.36, TOP, BACK + 0.06, 0.06, TOP + 0.12, FRONT + 0.16, STEEL);

  // The windows. du goes along the wall from the middle of the window, out is how far it stands out of the wall.
  const windowAt = (side, [middle, w, y0, y1]) => {
    const r = w / 2,
      spring = y1 - r, // the arch begins here
      left = side === 'left',
      ry = left ? Math.PI / 2 : 0,
      at = (du, out) => (left ? [out, middle - du] : [middle + du, BACK + out]),
      part = (pw, h, d, du, y, out, c, rz = 0) => {
        const [x, z] = at(du, out);
        fine.box(pw, h, d, x, y, z, c, { r: 0, ry, rz });
      },
      arch = new THREE.Shape();
    arch.moveTo(-r, y0);
    arch.lineTo(r, y0);
    arch.absarc(0, spring, r, 0, Math.PI, false);
    const [px, pz] = at(0, -0.1);
    panes.add(new THREE.ShapeGeometry(arch, 8), '#ffffff', px, 0, pz, { ry });
    // The arch: bricks on their side, and the steel in it
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      part(
        0.3,
        ((r + 0.02) * Math.PI) / n,
        0.2,
        c * (r + 0.13),
        spring + s * (r + 0.13) - 0.12,
        -0.03,
        i % 2 ? '#a8573d' : '#8f4430',
        a,
      );
      part(0.05, (r * Math.PI) / n + 0.01, 0.1, c * (r - 0.02), spring + s * (r - 0.02) - 0.12, -0.06, STEEL, a);
    }
    for (const s of [-1, 1]) part(0.05, spring - y0, 0.12, s * (r - 0.015), y0, -0.06, STEEL);
    part(w + 0.3, 0.1, 0.3, 0, y0 - 0.08, 0.01, '#8f8781');
    for (const u of [-w / 6, w / 6]) part(0.035, spring + Math.sqrt(r * r - u * u) - y0, 0.05, u, y0, -0.07, STEEL);
    for (let y = y0 + 0.62; y < y1 - 0.2; y += 0.62) {
      const over = Math.max(0, y - spring);
      part(2 * Math.sqrt(r * r - over * over), 0.03, 0.05, 0, y, -0.07, STEEL);
    }
  };
  for (const w of BACK_WINDOWS) windowAt('back', w);
  for (const w of LEFT_WINDOWS) windowAt('left', w);

  /* what is left of the roof: the ends of the beams, and the air duct */
  for (const x of [3.9, 6.68, 9.43, 12.2]) {
    wall(x - 0.08, 5.72, BACK, x + 0.08, 5.76, BACK + 0.9, STEEL);
    wall(x - 0.02, 5.76, BACK, x + 0.02, 5.94, BACK + 0.9, IRON);
    wall(x - 0.08, 5.94, BACK, x + 0.08, 5.98, BACK + 0.9, STEEL);
  }
  k.rod([4, 5.42, BACK + 0.34], [W, 5.42, BACK + 0.34], 0.2, ZINC, 12);
  for (let x = 4; x <= W; x += 1.2)
    k.rod([x - 0.03, 5.42, BACK + 0.34], [x + 0.03, 5.42, BACK + 0.34], 0.22, '#767d88', 12);
  k.rod([4, 5.42, BACK + 0.34], [4, 5.42, BACK - 0.1], 0.2, ZINC, 12);

  /* the steel deck, and its posts */
  wall(0, UP - 0.2, BACK, DECK.x - 0.05, UP, DECK.z - 0.05, '#4a3022');
  wall(DECK.x - 0.05, UP - 0.26, BACK, DECK.x + 0.05, UP + 0.02, DECK.z + 0.05, STEEL);
  wall(0, UP - 0.26, DECK.z - 0.05, DECK.x - 0.05, UP + 0.02, DECK.z + 0.05, STEEL);
  for (const z of [0.55, DECK.z - 0.05]) {
    wall(DECK.x - 0.1, 0, z - 0.1, DECK.x + 0.1, 0.03, z + 0.1, IRON);
    wall(DECK.x - 0.06, 0, z - 0.06, DECK.x + 0.06, UP - 0.26, z + 0.06, STEEL);
  }
  // The rail: posts and thin bars, no glass
  const rail = (x0, z0, x1, z1) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.2);
    for (let i = 0; i <= n; i++)
      k.box(0.04, 0.95, 0.04, x0 + ((x1 - x0) * i) / n, UP, z0 + ((z1 - z0) * i) / n, STEEL, FLAT);
    for (const [y, t] of [
      [0.2, 0.008],
      [0.38, 0.008],
      [0.56, 0.008],
      [0.74, 0.008],
      [0.93, 0.025],
    ])
      wall(x0 - t, UP + y, z0 - t, x1 + t, UP + y + t * 2, z1 + t, STEEL);
  };
  rail(DECK.x, BACK + 0.05, DECK.x, DECK.z);
  rail(STEPS.x1 + 0.05, DECK.z, DECK.x, DECK.z);

  /* the stairs: open steel steps */
  const steps = 14,
    run = STEPS.foot - DECK.z;
  for (let i = 0; i < steps; i++) {
    const z = STEPS.foot - ((i + 0.5) * run) / steps,
      y = ((i + 1) * UP) / steps;
    wall(STEPS.x0, y - 0.035, z - 0.13, STEPS.x1, y, z + 0.13, IRON);
    wall(STEPS.x0, y - 0.034, z + 0.105, STEPS.x1, y + 0.004, z + 0.135, GOLD); // the worn edge
  }
  for (const x of [STEPS.x0, STEPS.x1]) k.rod([x, 0.03, STEPS.foot + 0.05], [x, UP - 0.1, DECK.z], 0.055, STEEL, 4);
  for (const t of [0, 0.33, 0.66, 1]) {
    const y = t * UP,
      z = STEPS.foot - t * run;
    k.box(0.035, 0.95, 0.035, STEPS.x1, y, z, STEEL, FLAT);
  }
  for (const h of [0.5, 0.95]) k.rod([STEPS.x1, h, STEPS.foot], [STEPS.x1, UP + h, DECK.z], 0.02, STEEL, 5);

  /* upstairs: a screen of steel and glass between the bed and the bath */
  wall(0, UP, -0.52, 1.5, UP + 0.05, -0.47, STEEL);
  wall(0, UP + 1.9, -0.52, 1.5, UP + 1.95, -0.47, STEEL);
  wall(0, UP + 0.95, -0.51, 1.5, UP + 0.98, -0.48, STEEL);
  for (let i = 0; i <= 3; i++) wall(i * 0.487, UP, -0.52, i * 0.487 + 0.04, UP + 1.95, -0.47, STEEL);
  box(clear, 0.04, UP + 0.05, -0.5, 1.48, UP + 1.9, -0.49, '#bfe3ea');

  // A wax print hangs over the rail to dry.
  const cloth = (z0, z1, y, c) => box(fine, DECK.x + 0.03, y, z0, DECK.x + 0.045, UP + 0.99, z1, c);
  cloth(1.3, 2.5, UP + 0.12, '#e2792f');
  box(fine, DECK.x - 0.05, UP + 0.985, 1.3, DECK.x + 0.045, UP + 1, 2.5, '#e2792f');
  box(fine, DECK.x + 0.045, UP + 0.15, 1.3, DECK.x + 0.05, UP + 0.23, 2.5, '#24405a');
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const z = 1.45 + i * 0.3,
        y = UP + 0.42 + j * 0.3;
      fine.box(0.01, 0.16, 0.16, DECK.x + 0.047, y, z, '#24405a', { r: 0, rx: Math.PI / 4 });
      fine.box(0.01, 0.08, 0.08, DECK.x + 0.052, y + 0.04, z, '#ffd873', { r: 0, rx: Math.PI / 4 });
    }

  /* under the deck: lamps over the counter and the games */
  for (const z of [-2.5, -1.4, -0.3]) pendant(3.05, 2, z, UP - 0.2, 0.16);
  pendant(2.6, 1.95, 2.05, UP - 0.2, 0.22);
  light.push([2.6, 0.014, -1.2, 1.7, 2.2, 'floor', 0.5], [2.5, 0.014, 2.1, 1.3, 1.5, 'floor', 0.4]);

  /* the meeting room: a cage of steel and glass */
  const { x: gx, z: gz } = ROOM,
    high = 2.3,
    post = (x, z) => wall(x - 0.03, 0, z - 0.03, x + 0.03, high, z + 0.03, STEEL),
    bars = (x0, z0, x1, z1) => {
      for (const y of [0, 0.75, high - 0.05]) wall(x0 - 0.025, y, z0 - 0.025, x1 + 0.025, y + 0.05, z1 + 0.025, STEEL);
      box(clear, x0 - 0.005, 0.05, z0 - 0.005, x1 + 0.005, high - 0.05, z1 + 0.005, '#bfe3ea');
    };
  bars(gx, gz, W, gz);
  bars(gx, gz, gx, 5.1);
  bars(gx, 6.3, gx, FRONT);
  wall(gx - 0.025, high - 0.05, 5.1, gx + 0.025, high, 6.3, STEEL);
  for (let i = 0; i <= 4; i++) post(gx + ((W - gx) * i) / 4, gz);
  for (const z of [3.9, 5.1, 6.3, FRONT]) post(gx, z);
  wall(11.52, high - 0.05, gz, 11.58, high, 6.3, STEEL); // the lamps over the table hang from it
  light.push([11.6, 0.014, 5.2, 1.9, 2.4, 'floor', 0.45]);

  /* the team: a gate of steel over the bench, with bulbs */
  for (const x of [7.25, 11.45]) wall(x - 0.03, 0, -0.26, x + 0.03, 2.5, -0.2, STEEL);
  wall(7.22, 2.5, -0.26, 11.48, 2.56, -0.2, STEEL);
  for (let i = 0; i < 7; i++) bulb(7.5 + i * 0.617, 2.15, -0.23, 2.5);
  light.push([9.4, 0.034, -0.1, 2.9, 1.8, 'floor', 0.5]);
  /* the lounge: the hoist that lifted the paper now holds three bulbs */
  wall(3.52, UP - 0.26, DECK.z, 3.64, UP - 0.12, 6.3, STEEL);
  k.rod([3.58, UP + 0.93, DECK.z], [3.58, UP - 0.12, 5.9], 0.018, STEEL, 5);
  for (const [z, y] of [
    [5.1, 2.1],
    [5.6, 1.85],
    [6.1, 2.2],
  ])
    bulb(3.58, y, z, UP - 0.26);
  light.push([4, 0.03, 5.7, 2.2, 1.7, 'floor', 0.55]);

  /* lamps that shine up and down the brick */
  const sconce = (side, u, y, power = 0.8) => {
    const left = side === 'left',
      x = left ? 0.09 : u,
      z = left ? u : BACK + 0.09;
    fine.cyl(0.07, 0.07, 0.24, x, y - 0.12, z, STEEL, { seg: 10 });
    for (const s of [-1, 1]) lit.cyl(0.055, 0.055, 0.02, x, y + s * 0.13 - 0.01, z, WARM, { seg: 10 });
    light.push([left ? 0.025 : u, y, left ? u : BACK + 0.025, 0.5, 1.25, side, power]);
  };
  for (const x of [3.95, 6.68, 9.43, 12.2]) sconce('back', x, 3.9);
  for (const [z, y] of [
    [3.4, 4.3],
    [-0.5, 5],
    [7.1, 3.4],
  ])
    sconce('left', z, y);
  light.push([1.3, UP + 0.014, -1.6, 1.8, 1.7, 'floor', 0.4], [1.2, UP + 0.014, 1.6, 1.5, 1.7, 'floor', 0.4]);

  // Letters of wood in the tray of the printers, on the wall next to your desk
  box(fine, 11.95, 1.75, BACK, 13.35, 2.75, BACK + 0.05, OAK2);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++)
      box(
        fine,
        12.02 + i * 0.187,
        1.81 + j * 0.225,
        BACK + 0.05,
        12.17 + i * 0.187,
        2 + j * 0.225,
        BACK + 0.07 + chance(i, j) * 0.04,
        [OAK, '#b98a56', CREAM, RED, '#c79a62', GREEN, GOLD][Math.floor(chance(i + 3, j) * 7)],
      );

  carpet(rugs, 9.35, -0.2, 5, 3.2, '#7a2c2a', '#1f3f45');
  carpet(rugs, 12.35, -2.52, 2.1, 1.3, '#24405a', '#a8582a');

  /* the low walls, with steel on top */
  for (const [x0, z0, x1, z1] of [
    [-0.2, FRONT - 0.08, DOOR - 0.95, FRONT + 0.1],
    [DOOR + 0.95, FRONT - 0.08, W + 0.1, FRONT + 0.1],
    [W - 0.05, BACK, W + 0.1, FRONT - 0.08],
  ]) {
    wall(x0, 0, z0, x1 - 0.002, 0.6, z1 - 0.002, '#7f3d2b');
    wall(x0 - 0.02, 0.6, z0 - 0.03, x1 + 0.03, 0.66, z1 + 0.03, STEEL);
  }

  /* the dock: posts of steel, and bulbs on a string between them */
  const poles = [0.1, 4.5, 9.1, 13.4];
  poles.forEach((x, i) => {
    k.box(0.07, 2.4, 0.07, x, 0, DOCK - 0.35, STEEL, FLAT);
    if (!i) return;
    const from = poles[i - 1],
      point = t => [from + (x - from) * t, 2.35 - Math.sin(t * Math.PI) * 0.4, DOCK - 0.35];
    for (let j = 0; j < 6; j++) {
      k.rod(point(j / 6), point((j + 1) / 6), 0.008, STEEL, 4);
      const [bx, by, bz] = point((j + 0.5) / 6);
      lit.ball(0.1, 0.12, 0.1, bx, by - 0.07, bz, WARM, { seg: 6 });
    }
    light.push([(from + x) / 2, 0.016, 9, 2.2, 0.95, 'floor', 0.4]);
  });

  const see = new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    shine = glows(light),
    clearMesh = clear.mesh(see, false),
    ground = floors(),
    solid = [...brickwork(), k.mesh(), fine.mesh(undefined, false)];
  // Shadows on dark brick and black steel hardly show, and cost a lot to draw.
  for (const m of solid) m.receiveShadow = false;
  clearMesh.renderOrder = 3;
  g.add(
    ...solid,
    rugs.mesh(undefined, false),
    ground,
    deckFloor(),
    lit.mesh(tools.glow, false),
    panes.mesh(glass, false),
    clearMesh,
    shine,
  );
  g.traverse(m => m.isMesh && (m.userData.own = true));
  // By day the lamps only just show. In the evening the brick glows.
  g.userData.light = (sun, dark) => (shine.material.opacity = 0.16 + 0.8 * dark);
  return g;
}

/* ---- the things in the loft ---- */
addItems(kit => {
  tools = kit;
  const { Kit, glow } = kit,
    put = (G, k, info = {}) => (G.add(k.mesh()), info),
    shine = (G, s) => G.add(s.mesh(glow, false)),
    legs = (k, w, d, h, c = STEEL, t = 0.05) => {
      for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) k.box(t, h, t, x, 0, z, c, FLAT);
    },
    // A screen on a desk, with s for what glows
    screen = (k, s, x, y, z, w, h) => {
      k.box(w + 0.04, h + 0.04, 0.03, x, y, z, STEEL, FLAT).box(0.04, 0.16, 0.03, x, y - 0.12, z - 0.02, STEEL, FLAT);
      k.box(0.22, 0.012, 0.14, x, y - 0.12, z, STEEL, FLAT);
      s.box(w, h, 0.004, x, y + 0.02, z + 0.017, '#1c2436', FLAT);
      for (let i = 0; i < 5; i++)
        s.box(
          w * (0.25 + chance(i, x) * 0.4),
          h * 0.07,
          0.003,
          x - w * 0.18 + (i % 2) * 0.03,
          y + 0.05 + i * h * 0.17,
          z + 0.021,
          [GOLD, '#8ec3e6', '#ef6a5a', CREAM, '#7cc06a'][i],
          FLAT,
        );
    },
    leaves = (k, x, z, y0, y1, n, size, seed = 0) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed,
          t = i / n,
          out = size * (0.9 + (i % 3) * 0.35) * (1.25 - t * 0.6);
        k.ball(
          size,
          size * 1.7,
          0.03,
          x + Math.cos(a) * out,
          y0 + (y1 - y0) * t,
          z + Math.sin(a) * out,
          i % 2 ? LEAF : LEAF2,
          { ry: Math.PI / 2 - a, rx: 0.6 + (i % 3) * 0.25, seg: 5 },
        );
      }
    },
    work = (z, from) => ({ work: { at: [0, 0, z], turn: Math.PI, from, play: 'type', seated: true } });

  // The bed you find there, and the one you buy.
  const bed = fine => ({
    label: fine ? 'Leather bed' : 'Timber bed',
    size: [2.9, 1.2, 2.2],
    build(o, G) {
      const k = new Kit(),
        s = new Kit(),
        main = fine ? '#33363f' : '#a9a08f',
        band = fine ? LEATHER : '#c98a4b';
      k.box(2.7, 0.012, 1.7, 0, 0.004, 0.42, '#d8c8ac', FLAT).box(2.5, 0.004, 1.5, 0, 0.016, 0.42, '#8f3a2c', FLAT);
      if (fine) {
        k.box(1.94, 0.2, 2.1, 0, 0.08, 0, LEATHER2, { r: 0.03 });
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 2; j++)
            k.box(0.49, 0.4, 0.13, -0.735 + i * 0.49, 0.32 + j * 0.4, -1.02, LEATHER, { r: 0.05 });
      } else {
        for (const x of [-0.8, 0, 0.8]) k.box(0.16, 0.12, 2.05, x, 0, 0, OAK2, FLAT);
        for (let i = 0; i < 6; i++) k.box(1.98, 0.09, 0.33, 0, 0.12, -0.87 + i * 0.35, i % 2 ? OAK : '#7d4f2c', FLAT);
        for (let i = 0; i < 3; i++) k.box(1.98, 0.27, 0.07, 0, 0.22 + i * 0.285, -1.04, i % 2 ? OAK : '#7d4f2c', FLAT);
      }
      k.box(1.8, 0.2, 1.94, 0, 0.21, 0.03, WHITE, { r: 0.05 });
      for (const x of [-0.45, 0.45]) {
        k.ball(0.74, 0.17, 0.4, x, 0.45, -0.7, WHITE, { n: 3.2 });
        k.box(0.48, 0.3, 0.13, x, 0.42, -0.48, x < 0 ? band : GREEN, { r: 0.05, rx: -0.5 });
      }
      // On each side an old type cabinet with a lamp
      for (const x of [-1.2, 1.2]) {
        k.box(0.42, 0.44, 0.38, x, 0.03, -0.84, fine ? STEEL : OAK2, FLAT);
        for (let i = 0; i < 3; i++) k.box(0.36, 0.1, 0.01, x, 0.07 + i * 0.13, -0.645, OAK, FLAT);
        k.cyl(0.05, 0.07, 0.03, x, 0.47, -0.84, GOLD, { seg: 8 }).cyl(0.012, 0.012, 0.16, x, 0.5, -0.84, GOLD, {
          seg: 5,
        });
        s.ball(0.17, 0.19, 0.17, x, 0.74, -0.84, WARM, { seg: 8 });
      }
      G.add(k.mesh());
      shine(G, s);
      const cover = (c, up) => {
          c.box(1.88, 0.13 + up, 1.36, 0, 0.3, 0.36, main, { r: 0.05 });
          c.box(1.9, 0.14 + up, 0.42, 0, 0.3, 0.7, band, { r: 0.04 });
          for (let i = 0; i < 6; i++)
            c.box(0.1, 0.004, 0.24, -0.75 + i * 0.3, 0.441 + up, 0.7, i % 2 ? GOLD : '#24405a', FLAT);
          return c.mesh();
        },
        tidy = cover(new Kit(), 0),
        used = new Kit();
      used.box(1.88, 0.13, 1.36, 0, 0.3, 0.36, main, { r: 0.05 });
      used.ball(1, 0.48, 1.28, -0.42, 0.48, 0.38, main, { n: 4, seg: 16 });
      const full = used.mesh();
      full.visible = false;
      G.add(tidy, full);
      return {
        // You get in on the side of the rail, at the foot of the bed.
        spots: { sleep: { at: [-0.42, 0, 0], turn: 0, from: [-0.42, 0, 1.55], play: 'sleep', height: 0.4 } },
        setInUse(spot, on) {
          tidy.visible = !on;
          full.visible = on;
        },
      };
    },
  });

  // Your desk: a workbench of the printers, and later their big type cabinet.
  const desk = fine => ({
    label: 'Your desk',
    size: [fine ? 2 : 1.8, 1.3, 0.8],
    build(o, G) {
      const clutter = onTop(G),
        top = new Kit(),
        k = new Kit(),
        s = new Kit(),
        w = fine ? 2 : 1.8;
      k.box(w, 0.07, 0.8, 0, 0.63, 0, fine ? OAK2 : OAK, { r: 0.012 });
      if (fine) {
        for (const x of [-0.76, 0.76]) {
          k.box(0.44, 0.6, 0.72, x, 0.03, 0, '#7a3f25', FLAT);
          for (let i = 0; i < 5; i++)
            k.box(0.4, 0.095, 0.015, x, 0.06 + i * 0.112, 0.365, OAK, FLAT).box(
              0.1,
              0.02,
              0.015,
              x,
              0.1 + i * 0.112,
              0.378,
              GOLD,
              FLAT,
            );
        }
        k.box(0.9, 0.006, 0.36, 0, 0.7, 0.17, LEATHER2, FLAT);
        screen(top, s, 0, 0.84, -0.18, 0.66, 0.38);
        screen(top, s, 0.66, 0.84, -0.14, 0.5, 0.34);
      } else {
        legs(k, w - 0.14, 0.64, 0.63, STEEL, 0.07);
        k.box(w - 0.14, 0.05, 0.05, 0, 0.16, -0.32, STEEL, FLAT);
        screen(top, s, 0, 0.84, -0.18, 0.6, 0.36);
        // a stack of paper from the last print
        for (let i = 0; i < 4; i++)
          top.box(0.3, 0.035, 0.22, 0.6, 0.7 + i * 0.035, -0.05, i % 2 ? CREAM : '#d9c8a6', { r: 0, ry: i * 0.1 });
      }
      top
        .box(0.44, 0.015, 0.14, 0, 0.707, 0.15, ZINC, FLAT)
        .ball(0.06, 0.035, 0.09, 0.32, 0.72, 0.15, STEEL, { seg: 6 });
      top.cyl(0.04, 0.034, 0.09, 0.42, 0.7, 0.2, RED, { seg: 8 });
      // the green lamp of an old office
      top
        .cyl(0.07, 0.09, 0.03, -0.68, 0.7, -0.1, GOLD, { seg: 10 })
        .cyl(0.012, 0.012, 0.3, -0.68, 0.72, -0.1, GOLD, { seg: 5 });
      top.rod([-0.82, 1.05, -0.08], [-0.54, 1.05, -0.08], 0.065, '#1f7a55', 8);
      s.box(0.24, 0.02, 0.08, -0.68, 0.975, -0.08, WARM, FLAT);
      shine(clutter, s);
      clutter.add(top.mesh());
      return put(G, k, { desk: { w, d: 0.8, y: 0.7 }, spots: work(0.7, [-0.8, 0, 1.05]) });
    },
  });

  // The machine on an old trolley, and later one of brass.
  const coffee = fine => ({
    label: 'Coffee bar',
    size: [1.3, 1.6, 0.6],
    build(o, G) {
      const k = new Kit(),
        s = new Kit();
      k.box(1.3, 0.06, 0.62, 0, 0.84, 0, OAK, { r: 0.012 }).box(1.2, 0.03, 0.54, 0, 0.3, 0, IRON, FLAT);
      if (fine)
        for (let i = 0; i < 7; i++)
          k.box(0.17, 0.8, 0.03, -0.53 + i * 0.177, 0.04, 0.27, i % 2 ? GREEN : '#286b5f', FLAT);
      legs(k, 1.2, 0.52, 0.84);
      for (let i = 0; i < 4; i++)
        k.cyl(0.08, 0.08, 0.2, -0.42 + i * 0.28, 0.33, 0, [RED, CREAM, GOLD, GREEN][i], { seg: 8 });
      if (fine) {
        k.box(0.78, 0.1, 0.42, -0.1, 0.94, 0, GOLD, { r: 0.02 }).box(0.74, 0.34, 0.26, -0.1, 1.03, -0.07, '#c88a2c', {
          r: 0.04,
        });
        k.box(0.8, 0.06, 0.44, -0.1, 1.36, 0, GOLD, { r: 0.02 }).ball(0.3, 0.22, 0.3, -0.1, 1.47, -0.04, GOLD, {
          seg: 10,
        });
        k.ball(0.09, 0.12, 0.09, -0.1, 1.62, -0.04, RED, { seg: 6 });
        for (const x of [-0.32, -0.1, 0.12])
          k.cyl(0.035, 0.035, 0.05, x, 1.2, 0.13, STEEL, { seg: 8 }).rod(
            [x, 1.22, 0.14],
            [x, 1.2, 0.28],
            0.014,
            OAK2,
            5,
          );
        for (let i = 0; i < 4; i++) k.cyl(0.04, 0.03, 0.06, -0.38 + i * 0.13, 1.42, 0.13, WHITE, { seg: 8 });
      } else {
        k.box(0.3, 0.36, 0.28, -0.25, 0.9, 0, STEEL, { r: 0.02 }).cyl(0.09, 0.07, 0.15, -0.25, 0.94, 0.16, '#6b3f2a', {
          seg: 10,
        });
        for (let i = 0; i < 3; i++)
          k.cyl(0.04, 0.034, 0.08, 0.04 + i * 0.11, 0.9, 0.1, [WHITE, RED, WHITE][i], { seg: 8 });
      }
      k.cyl(0.09, 0.06, 0.24, 0.48, 0.9, -0.05, '#c9b08e', { seg: 10 }).cyl(0.1, 0.1, 0.02, 0.48, 1.14, -0.05, STEEL, {
        seg: 10,
      });
      s.box(0.1, 0.03, 0.01, fine ? 0.2 : -0.25, fine ? 0.98 : 1.18, fine ? 0.215 : 0.145, '#ff8a4a', FLAT);
      shine(G, s);
      return put(G, k, {
        spots: { drink: { at: [-0.1, 0, 0.68], turn: Math.PI, from: [-0.1, 0, 0.8], play: 'drink' } },
      });
    },
  });

  // Tools for sofas and chairs of buttoned leather with round arms
  const leather = (k, w, d, c = LEATHER) => {
    k.box(w, 0.2, d, 0, 0.1, 0, LEATHER2, { r: 0.03 });
    legs(k, w - 0.16, d - 0.16, 0.1, OAK2, 0.06);
    const n = Math.max(1, Math.round((w - 0.5) / 0.7)),
      sw = (w - 0.5) / n;
    for (let i = 0; i < n; i++)
      k.box(sw - 0.015, 0.13, d - 0.28, -w / 2 + 0.25 + sw * (i + 0.5), SEAT - 0.12, 0.08, c, { r: 0.045 });
    k.box(w - 0.1, 0.42, 0.17, 0, 0.26, -d / 2 + 0.1, c, { r: 0.05 });
    k.rod([-w / 2 + 0.05, 0.68, -d / 2 + 0.07], [w / 2 - 0.05, 0.68, -d / 2 + 0.07], 0.1, c, 9);
    for (const x of [-w / 2 + 0.13, w / 2 - 0.13]) {
      k.box(0.18, 0.42, d - 0.04, x, 0.14, 0, c, { r: 0.04 });
      k.rod([x, 0.58, -d / 2 + 0.02], [x, 0.58, d / 2 - 0.01], 0.115, c, 9);
      k.rod([x, 0.58, d / 2 - 0.01], [x, 0.58, d / 2 + 0.005], 0.085, LEATHER2, 9);
    }
    for (let i = 0; i < n * 4; i++)
      for (const y of [0.45, 0.57])
        k.box(0.025, 0.025, 0.02, -w / 2 + 0.35 + ((w - 0.7) * i) / (n * 4 - 1), y, -d / 2 + 0.185, LEATHER2, FLAT);
  };

  return {
    loftBed: bed(false),
    loftBed2: bed(true),
    loftDesk: desk(false),
    loftDesk2: desk(true),
    loftCoffee: coffee(false),
    loftCoffee2: coffee(true),
    loftTeamDesk: {
      label: 'Desk',
      size: [1.28, 1.1, 0.64],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1.29, 0.06, 0.64, 0, 0.64, 0, OAK, FLAT);
        for (const x of [-0.58, 0.58]) {
          for (const z of [-0.26, 0.26]) k.box(0.05, 0.64, 0.05, x, 0, z, STEEL, FLAT);
          k.box(0.05, 0.05, 0.52, x, 0.05, 0, STEEL, FLAT);
        }
        screen(k, s, 0, 0.82, -0.14, 0.56, 0.34);
        k.box(0.4, 0.015, 0.13, 0, 0.7, 0.14, ZINC, FLAT).cyl(0.036, 0.03, 0.09, 0.42, 0.7, 0.1, RED, { seg: 8 });
        for (let i = 0; i < 3; i++)
          k.box(0.2, 0.03, 0.15, -0.45, 0.7 + i * 0.03, 0.05, [GREEN, CREAM, LEATHER][i], { r: 0, ry: i * 0.15 });
        shine(G, s);
        return put(G, k, { spots: work(0.62, [0, 0, 1.2]) });
      },
    },
    loftChair: {
      label: 'Chair',
      size: [0.5, 0.95, 0.5],
      build(o, G) {
        const k = new Kit();
        k.box(0.46, 0.08, 0.44, 0, SEAT - 0.08, 0.02, LEATHER, { r: 0.025 }).box(
          0.42,
          0.36,
          0.05,
          0,
          0.52,
          -0.23,
          LEATHER,
          FLAT,
        );
        k.box(0.05, 0.3, 0.03, 0, 0.32, -0.26, STEEL, FLAT).box(0.05, 0.28, 0.05, 0, 0.05, 0, STEEL, FLAT);
        for (const ry of [0, Math.PI / 2]) k.box(0.5, 0.04, 0.05, 0, 0.03, 0, STEEL, { r: 0, ry });
        return put(G, k);
      },
    },
    // One long counter: you cook at one end, and eat on the stools at the other.
    loftKitchen: {
      label: 'Kitchen',
      size: [3.5, 1.2, 0.85],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(3.5, 0.08, 0.85, 0, 0.84, 0, OAK, { r: 0.015 }).box(1.7, 0.012, 0.8, 0.86, 0.915, 0, ZINC, FLAT);
        k.box(1.66, 0.76, 0.7, 0.86, 0.06, -0.04, STEEL, FLAT);
        for (let i = 0; i < 3; i++)
          k.box(0.52, 0.66, 0.02, 0.31 + i * 0.55, 0.12, 0.315, i === 1 ? '#15161b' : IRON, FLAT).box(
            0.36,
            0.025,
            0.03,
            0.31 + i * 0.55,
            0.7,
            0.335,
            GOLD,
            FLAT,
          );
        for (const x of [-1.68, -0.05]) for (const z of [-0.36, 0.36]) k.box(0.06, 0.84, 0.06, x, 0, z, STEEL, FLAT);
        k.box(1.6, 0.04, 0.6, -0.86, 0.2, -0.05, OAK2, FLAT);
        for (let i = 0; i < 4; i++)
          k.cyl(0.13, 0.1, 0.16, -1.45 + i * 0.36, 0.24, -0.08, ['#a5532f', CREAM, '#7f3b24', GOLD][i], { seg: 9 });
        // the fire, a red pot and a pan
        k.box(0.62, 0.02, 0.5, 0.86, 0.927, 0, '#15161b', FLAT);
        k.cyl(0.14, 0.13, 0.16, 0.7, 0.947, 0, RED, { seg: 12 }).cyl(0.145, 0.145, 0.015, 0.7, 1.107, 0, '#8f2f22', {
          seg: 12,
        });
        k.cyl(0.13, 0.1, 0.04, 1.02, 0.947, 0, IRON, { seg: 12 }).rod(
          [1.02, 0.975, 0.1],
          [1.02, 1, 0.36],
          0.014,
          OAK2,
          5,
        );
        s.cyl(0.1, 0.1, 0.006, 1.02, 0.972, 0, '#e8a13c', { seg: 9 });
        // the sink
        k.box(0.42, 0.008, 0.4, 1.45, 0.926, 0.02, '#5d646e', FLAT).rod(
          [1.45, 0.92, -0.28],
          [1.45, 1.25, -0.24],
          0.018,
          GOLD,
          5,
        );
        k.rod([1.45, 1.25, -0.24], [1.45, 1.22, -0.06], 0.018, GOLD, 5);
        // a board with bread, plantains in a bowl
        k.box(0.46, 0.025, 0.28, -0.35, 0.92, 0.05, OAK2, { r: 0, ry: 0.2 }).ball(
          0.3,
          0.12,
          0.13,
          -0.35,
          0.99,
          0.05,
          '#d99a4e',
          { seg: 7 },
        );
        k.cyl(0.2, 0.12, 0.08, -1.05, 0.92, -0.05, GREEN, { seg: 12 });
        for (let i = 0; i < 4; i++)
          k.ball(0.26, 0.07, 0.07, -1.05, 1.01 + (i > 2 ? 0.05 : 0), -0.12 + i * 0.055, i % 2 ? '#e8c33c' : '#8fae3f', {
            seg: 6,
          });
        // stools with a leather seat
        for (const x of [-1.4, -0.75, -0.1]) {
          k.cyl(0.17, 0.16, 0.06, x, 0.6, 0.6, LEATHER, { seg: 10 });
          for (const a of [0.5, 2.6, 4.7])
            k.rod([x, 0.6, 0.6], [x + Math.cos(a) * 0.19, 0, 0.6 + Math.sin(a) * 0.19], 0.014, STEEL, 4);
        }
        shine(G, s);
        return put(G, k, { spots: { eat: { at: [0.86, 0, 0.72], turn: Math.PI, from: [0.86, 0, 0.8], play: 'eat' } } });
      },
    },
    // From a shop that closed: two glass doors with light behind them.
    loftFridge: {
      label: 'Fridge',
      size: [1, 2, 0.7],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(1, 1.9, 0.62, 0, 0.02, -0.03, '#1f2026', { r: 0.02 }).box(1.02, 0.2, 0.68, 0, 1.8, -0.01, RED, {
          r: 0.02,
        });
        s.box(0.88, 1.5, 0.01, 0, 0.24, 0.286, '#dcefe9', FLAT);
        for (let j = 0; j < 4; j++) {
          k.box(0.88, 0.02, 0.03, 0, 0.25 + j * 0.37, 0.3, ZINC, FLAT);
          for (let i = 0; i < 7; i++)
            k.box(
              0.07,
              0.15 + chance(i, j) * 0.12,
              0.02,
              -0.37 + i * 0.123,
              0.27 + j * 0.37,
              0.3,
              [GOLD, RED, '#e2792f', LEAF, CREAM, '#8a5230'][Math.floor(chance(j, i) * 6)],
              FLAT,
            );
        }
        for (const x of [-0.46, 0, 0.46]) k.box(0.06, 1.54, 0.05, x, 0.22, 0.31, STEEL, FLAT);
        for (const x of [-0.07, 0.07]) k.box(0.025, 0.5, 0.05, x, 0.8, 0.34, ZINC, FLAT);
        shine(G, s);
        return put(G, k);
      },
    },
    // Quiet enough for a call: felt and leather inside, glass in the door.
    loftBooth: {
      label: 'Phone booth',
      size: [0.95, 2.2, 0.9],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(0.95, 2.1, 0.06, 0, 0.05, -0.41, GOLD, FLAT).box(0.95, 0.06, 0.88, 0, 0, 0, OAK2, FLAT);
        for (const x of [-0.45, 0.45]) k.box(0.06, 2.1, 0.86, x, 0.05, 0, GOLD, FLAT);
        k.box(1.03, 0.14, 0.96, 0, 2.12, 0, '#c4892c', { r: 0.02 });
        for (let i = 0; i < 3; i++) k.box(0.27, 1.3, 0.05, -0.28 + i * 0.28, 0.7, -0.37, GREEN, FLAT);
        k.box(0.82, 0.05, 0.3, 0, 0.78, -0.24, OAK, FLAT).box(0.6, 0.12, 0.26, 0, SEAT - 0.12, 0.02, LEATHER, {
          r: 0.03,
        });
        k.cyl(0.03, 0.04, 0.26, 0, 0.06, 0.02, STEEL, { seg: 6 });
        // the phone of the printers, still in use
        k.box(0.22, 0.28, 0.1, 0.05, 1.1, -0.31, STEEL, { r: 0.02 }).cyl(0.07, 0.07, 0.02, 0.05, 1.22, -0.25, CREAM, {
          seg: 10,
          rx: Math.PI / 2,
        });
        k.rod([-0.12, 1.14, -0.28], [-0.12, 1.36, -0.28], 0.028, STEEL, 6);
        s.box(0.7, 0.03, 0.5, 0, 2.08, 0, WARM, FLAT);
        shine(G, s);
        return put(G, k);
      },
    },
    loftFootball: {
      label: 'Table football',
      size: [1.5, 0.95, 1],
      build(o, G) {
        const k = new Kit();
        k.box(1.4, 0.26, 0.05, 0, 0.6, -0.36, OAK, FLAT).box(1.4, 0.26, 0.05, 0, 0.6, 0.36, OAK, FLAT);
        for (const x of [-0.69, 0.69]) k.box(0.05, 0.26, 0.76, x, 0.6, 0, OAK2, FLAT);
        k.box(1.36, 0.03, 0.7, 0, 0.66, 0, '#2f8f55', FLAT).box(0.02, 0.004, 0.68, 0, 0.69, 0, WHITE, FLAT);
        legs(k, 1.24, 0.6, 0.62, OAK2, 0.09);
        for (let i = 0; i < 6; i++) {
          const x = -0.52 + i * 0.208,
            side = i % 2 ? 1 : -1;
          k.rod([x, 0.84, -0.5], [x, 0.84, 0.5], 0.01, ZINC, 5).rod(
            [x, 0.84, side * 0.5],
            [x, 0.84, side * 0.62],
            0.024,
            STEEL,
            6,
          );
          for (const z of [-0.2, 0, 0.2])
            k.box(0.05, 0.14, 0.05, x, 0.71, z, i % 2 ? RED : '#e8c33c', FLAT).ball(
              0.05,
              0.05,
              0.05,
              x,
              0.87,
              z,
              '#6b3f2a',
              { seg: 5 },
            );
        }
        k.ball(0.045, 0.045, 0.045, 0.1, 0.72, 0.1, WHITE, { seg: 6 });
        return put(G, k, { spots: { play: { at: [0, 0, 0.78], turn: Math.PI, from: [0, 0, 0.9], play: 'game' } } });
      },
    },
    loftPool: {
      label: 'Pool table',
      size: [2.3, 0.95, 1.3],
      build(o, G) {
        const k = new Kit();
        k.box(2.3, 0.2, 1.3, 0, 0.6, 0, OAK2, { r: 0.03 }).box(2.02, 0.012, 1.02, 0, 0.8, 0, '#1f7a55', FLAT);
        for (const z of [-0.55, 0.55]) k.box(2.3, 0.05, 0.13, 0, 0.8, z * 1.05, OAK, FLAT);
        for (const x of [-1.07, 1.07]) k.box(0.13, 0.05, 1.06, x, 0.8, 0, OAK, FLAT);
        for (const x of [-0.98, 0, 0.98])
          for (const z of [-0.5, 0.5]) k.cyl(0.055, 0.055, 0.006, x, 0.812, z, '#101014', { seg: 9 });
        for (const x of [-0.9, 0.9]) for (const z of [-0.42, 0.42]) k.cyl(0.09, 0.06, 0.6, x, 0, z, OAK2, { seg: 8 });
        const colors = [GOLD, RED, '#24405a', '#e2792f', '#5b3a7a', LEAF];
        for (let i = 0, n = 0; i < 4; i++)
          for (let j = 0; j <= i; j++)
            k.ball(0.075, 0.075, 0.075, 0.4 + i * 0.066, 0.85, (j - i / 2) * 0.078, colors[n++ % 6], { seg: 7 });
        k.ball(0.075, 0.075, 0.075, -0.45, 0.85, 0.05, WHITE, { seg: 7 }).rod(
          [-0.55, 0.88, 0.06],
          [-1.4, 1, 0.28],
          0.014,
          '#d9b98a',
          5,
        );
        return put(G, k, {
          spots: { play: { at: [-0.4, 0, 0.92], turn: Math.PI, from: [-0.4, 0, 1.05], play: 'game' } },
        });
      },
    },
    // The computers of the company, in a cage
    loftRack: {
      label: 'Server rack',
      size: [0.7, 1.9, 0.65],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(0.7, 1.9, 0.6, 0, 0, -0.03, STEEL, FLAT);
        for (let i = 0; i < 7; i++) {
          k.box(0.58, 0.19, 0.03, 0, 0.14 + i * 0.24, 0.275, IRON, FLAT);
          for (let j = 0; j < 4; j++)
            s.box(
              0.045,
              0.04,
              0.01,
              -0.2 + j * 0.09,
              0.21 + i * 0.24,
              0.295,
              chance(i, j) > 0.3 ? '#49e0a0' : '#ffb04a',
              FLAT,
            );
        }
        for (const x of [-0.33, 0.33]) k.box(0.04, 1.9, 0.05, x, 0, 0.3, ZINC, FLAT);
        shine(G, s);
        return put(G, k);
      },
    },
    // The last press of the works. Too heavy to move, so it stays.
    loftPress: {
      label: 'Old printing press',
      size: [1.7, 1.8, 0.9],
      build(o, G) {
        const k = new Kit();
        k.box(1.7, 0.1, 0.9, 0, 0, 0, OAK2, FLAT);
        for (const z of [-0.33, 0.33]) {
          for (const x of [-0.5, 0.35]) k.box(0.14, 1.25, 0.1, x, 0.1, z, STEEL, { r: 0.02 });
          k.box(1.05, 0.14, 0.12, -0.075, 1.3, z, GREEN, { r: 0.03 });
        }
        for (const [x, y, r, c] of [
          [-0.5, 1.18, 0.17, ZINC],
          [-0.08, 1.02, 0.21, IRON],
          [0.3, 1.2, 0.14, RED],
          [0.1, 0.62, 0.16, ZINC],
        ])
          k.rod([x, y, -0.34], [x, y, 0.34], r, c, 12);
        k.box(1.5, 0.06, 0.62, 0.05, 0.42, 0, GREEN, FLAT).box(0.5, 0.2, 0.5, 0.5, 0.48, 0, CREAM, FLAT);
        k.box(0.52, 0.02, 0.44, -0.6, 0.49, 0, CREAM, { r: 0, rz: 0.1 });
        // the wheel that kept it going
        const wheel = new THREE.TorusGeometry(0.48, 0.045, 5, 20);
        k.add(wheel, RED, 0.05, 0.78, 0.45);
        for (let i = 0; i < 3; i++) k.box(0.92, 0.05, 0.04, 0.05, 0.755, 0.45, RED, { r: 0, rz: (i * Math.PI) / 3 });
        k.cyl(0.09, 0.09, 0.1, 0.05, 0.73, 0.45, GOLD, { seg: 9, rx: Math.PI / 2 });
        k.box(0.3, 0.16, 0.02, -0.075, 1.29, 0.4, GOLD, FLAT);
        return put(G, k);
      },
    },
    loftOldSofa: {
      label: 'Old sofa',
      size: [2.1, 0.8, 0.85],
      build(o, G) {
        const k = new Kit();
        // Pallets, cushions of grey canvas, and a wax print over the back
        for (const y of [0, 0.13])
          for (let i = 0; i < 5; i++)
            k.box(2.1, 0.03, 0.14, 0, y + 0.08, -0.35 + i * 0.175, i % 2 ? OAK : '#a5713f', FLAT);
        for (const x of [-0.95, 0, 0.95]) k.box(0.12, 0.21, 0.82, x, 0, 0, OAK2, FLAT);
        for (const x of [-0.52, 0.52]) {
          k.box(1.02, 0.15, 0.74, x, 0.24, 0.04, '#8b8f8c', { r: 0.05 });
          k.box(1, 0.42, 0.17, x, 0.36, -0.32, '#7c807d', { r: 0.06, rx: -0.12 });
        }
        k.box(0.7, 0.45, 0.2, -0.5, 0.365, -0.32, '#e2792f', { r: 0.05, rx: -0.12 });
        for (let i = 0; i < 6; i++)
          k.box(
            0.13,
            0.13,
            0.01,
            -0.74 + (i % 3) * 0.24,
            0.44 + (i > 2 ? 0.18 : 0),
            -0.208 - (i > 2 ? 0.022 : 0),
            i % 2 ? '#24405a' : GOLD,
            { r: 0, rx: -0.12, rz: 0.78 },
          );
        return put(G, k);
      },
    },
    loftSofa: {
      label: 'Leather sofa',
      size: [2.7, 0.8, 1],
      build(o, G) {
        const k = new Kit();
        leather(k, 2.7, 1);
        k.box(0.38, 0.34, 0.13, -0.92, 0.42, -0.2, GREEN, { r: 0.05, ry: 0.25, rx: -0.2 }).box(
          0.38,
          0.34,
          0.13,
          0.9,
          0.42,
          -0.2,
          '#e2792f',
          { r: 0.05, ry: -0.2, rx: -0.2 },
        );
        return put(G, k);
      },
    },
    loftArmchair: {
      label: 'Leather chair',
      size: [1.05, 0.8, 0.9],
      build(o, G) {
        const k = new Kit();
        leather(k, 1.05, 0.9);
        k.box(0.36, 0.32, 0.12, 0, 0.42, -0.17, '#24405a', { r: 0.05, rx: -0.2 });
        return put(G, k);
      },
    },
    loftLowTable: {
      label: 'Wagon table',
      size: [1.5, 0.45, 0.8],
      build(o, G) {
        const k = new Kit();
        carpet(k, 0, -0.35, 4, 2.6, '#24405a', '#8c2f2a');
        // the paper wagon, now a table
        for (let i = 0; i < 4; i++) k.box(1.5, 0.08, 0.19, 0, 0.27, -0.3 + i * 0.2, i % 2 ? OAK : '#7d4f2c', FLAT);
        for (const x of [-0.5, 0.5]) {
          k.box(0.08, 0.07, 0.76, x, 0.2, 0, STEEL, FLAT);
          for (const z of [-0.34, 0.34]) k.cyl(0.13, 0.13, 0.06, x, 0.1, z, IRON, { seg: 12, rx: Math.PI / 2 });
        }
        k.box(0.34, 0.03, 0.26, -0.4, 0.35, 0.05, CREAM, { r: 0, ry: 0.2 }).box(
          0.3,
          0.03,
          0.23,
          -0.4,
          0.38,
          0.05,
          RED,
          { r: 0, ry: 0.05 },
        );
        k.cyl(0.14, 0.09, 0.07, 0.2, 0.35, -0.05, '#a5532f', { seg: 10 });
        for (const [x, z] of [
          [0.55, 0.12],
          [0.02, 0.22],
        ])
          k.cyl(0.04, 0.034, 0.09, x, 0.35, z, WHITE, { seg: 8 });
        return put(G, k);
      },
    },
    loftMeeting: {
      label: 'Meeting table',
      size: [2.3, 0.95, 3],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        for (let i = 0; i < 4; i++) k.box(0.27, 0.08, 2.9, -0.42 + i * 0.28, 0.66, 0, i % 2 ? OAK2 : '#7d4f2c', FLAT);
        for (const z of [-1.1, 1.1])
          k.box(0.9, 0.05, 0.08, 0, 0.61, z, STEEL, FLAT).box(0.9, 0.05, 0.08, 0, 0, z, STEEL, FLAT);
        for (const z of [-1.1, 1.1]) for (const x of [-0.4, 0.4]) k.box(0.06, 0.61, 0.08, x, 0, z, STEEL, FLAT);
        for (const x of [-1, 1])
          for (const z of [-0.95, 0, 0.95]) {
            k.box(0.46, 0.08, 0.46, x * 0.82, SEAT - 0.08, z, LEATHER, FLAT).box(
              0.05,
              0.42,
              0.44,
              x * 1.03,
              0.44,
              z,
              LEATHER,
              { r: 0.02 },
            );
            for (const a of [-0.18, 0.18])
              for (const b of [-0.18, 0.18]) k.box(0.03, 0.3, 0.03, x * 0.82 + a, 0, z + b, STEEL, FLAT);
            k.box(0.2, 0.006, 0.28, x * 0.34, 0.741, z, WHITE, FLAT);
          }
        k.box(0.3, 0.02, 0.2, 0.3, 0.747, 0.05, ZINC, FLAT).cyl(0.06, 0.08, 0.2, 0, 0.74, 0.45, CREAM, { seg: 8 });
        leaves(k, 0, 0.45, 0.98, 1.15, 5, 0.12);
        // two wide lamps, low over the table
        for (const z of [-0.75, 0.75]) {
          k.cyl(0.05, 0.3, 0.16, 0, 1.75, z, GOLD, { seg: 14 }).box(0.014, 0.4, 0.014, 0, 1.9, z, STEEL, FLAT);
          s.cyl(0.25, 0.2, 0.04, 0, 1.72, z, WARM, { seg: 12 });
        }
        shine(G, s);
        return put(G, k);
      },
    },
    loftScreen: {
      label: 'Big screen',
      size: [2, 1.9, 0.4],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        for (const x of [-0.6, 0.6])
          k.box(0.06, 0.9, 0.06, x, 0, 0, STEEL, FLAT).box(0.06, 0.05, 0.44, x, 0, 0, STEEL, FLAT);
        k.box(2, 1.15, 0.06, 0, 0.85, 0, '#15161b', FLAT);
        s.box(1.9, 1.05, 0.004, 0, 0.9, 0.033, '#17324a', FLAT).box(0.8, 0.09, 0.004, -0.45, 1.75, 0.038, CREAM, FLAT);
        for (let i = 0; i < 7; i++)
          s.box(
            0.14,
            0.12 + i * i * 0.013 + chance(i) * 0.06,
            0.004,
            -0.75 + i * 0.2,
            1.02,
            0.038,
            i === 6 ? '#49e0a0' : '#8ec3e6',
            FLAT,
          );
        for (let i = 0; i < 4; i++) s.box(0.22 - (i % 2) * 0.06, 0.03, 0.004, 0.75, 1.1 + i * 0.13, 0.038, GOLD, FLAT);
        shine(G, s);
        return put(G, k);
      },
    },
    // A tree that needs a high room, in an oil drum.
    loftTree: {
      label: 'Tree',
      size: [0.6, 2.4, 0.6],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.27, 0.27, 0.5, 0, 0, 0, GREEN, { seg: 14 }).cyl(0.24, 0.24, 0.01, 0, 0.495, 0, '#3b2620', { seg: 10 });
        for (const y of [0.15, 0.32]) k.cyl(0.285, 0.285, 0.03, 0, y, 0, '#184840', { seg: 14 });
        k.rod([0, 0.45, 0], [0.06, 1.35, 0.03], 0.035, OAK2, 5)
          .rod([0.06, 1.35, 0.03], [-0.12, 1.95, 0.08], 0.024, OAK2, 5)
          .rod([0.05, 1.2, 0.02], [0.28, 1.75, -0.08], 0.02, OAK2, 5);
        leaves(k, -0.1, 0.06, 1.45, 2.4, 14, 0.24);
        leaves(k, 0.26, -0.06, 1.35, 1.95, 8, 0.2, 1);
        return put(G, k);
      },
    },
    loftBath: {
      label: 'Bath',
      size: [0.95, 0.9, 1.8],
      build(o, G) {
        const k = new Kit(),
          c = '#b5683a'; // copper
        const tub = new THREE.CylinderGeometry(0.45, 0.36, 0.52, 20, 1, true),
          inside = new THREE.CylinderGeometry(0.42, 0.33, 0.5, 20, 1, true);
        tub.scale(1, 1, 1.95);
        inside.scale(-1, 1, 1.95); // turned over, so that you see it from within
        inside.index.array.reverse();
        k.add(tub, c, 0, 0.34, 0).add(inside, WHITE, 0, 0.35, 0);
        const rim = new THREE.TorusGeometry(0.44, 0.03, 5, 22);
        rim.rotateX(Math.PI / 2);
        rim.scale(1, 1, 1.95);
        k.add(rim, '#d98b55', 0, 0.6, 0);
        const water = new THREE.CylinderGeometry(0.4, 0.4, 0.01, 20);
        water.scale(1, 1, 1.95);
        k.add(water, '#8fd0dc', 0, 0.5, 0);
        for (let i = 0; i < 7; i++)
          k.ball(0.2, 0.09, 0.2, Math.cos(i * 2.2) * 0.18, 0.52, -0.35 + Math.sin(i * 1.7) * 0.3, WHITE, { seg: 6 });
        for (const x of [-0.24, 0.24])
          for (const z of [-0.5, 0.5]) k.ball(0.1, 0.14, 0.1, x, 0.06, z, STEEL, { seg: 6 });
        // the tap stands on the floor
        k.rod([0.62, 0, -0.1], [0.62, 0.95, -0.1], 0.02, GOLD, 6).rod(
          [0.62, 0.95, -0.1],
          [0.36, 0.9, -0.1],
          0.02,
          GOLD,
          6,
        );
        k.box(0.95, 0.03, 0.2, 0, 0.62, 0.45, OAK, FLAT)
          .cyl(0.04, 0.04, 0.09, -0.2, 0.65, 0.45, CREAM, { seg: 7 })
          .box(0.16, 0.05, 0.12, 0.1, 0.65, 0.45, GREEN, FLAT);
        // stool with towels
        k.cyl(0.17, 0.17, 0.05, 0.75, 0.38, 0.75, OAK, { seg: 10 });
        for (const a of [0.5, 2.6, 4.7])
          k.rod([0.75, 0.38, 0.75], [0.75 + Math.cos(a) * 0.16, 0, 0.75 + Math.sin(a) * 0.16], 0.016, OAK2, 4);
        for (let i = 0; i < 3; i++)
          k.box(0.24, 0.06, 0.2, 0.75, 0.43 + i * 0.06, 0.75, [RED, WHITE, GOLD][i], { r: 0.02 });
        return put(G, k);
      },
    },
    loftReading: {
      label: 'Reading corner',
      size: [1.6, 1.7, 1],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        leather(k, 0.95, 0.85);
        // books on the floor, as high as a table, and a lamp that leans over
        for (let i = 0; i < 8; i++)
          k.box(
            0.3,
            0.05,
            0.22,
            -0.72,
            i * 0.05,
            -0.1,
            [RED, CREAM, GREEN, GOLD, '#24405a', '#e2792f', CREAM, LEATHER][i],
            { r: 0, ry: chance(i) * 0.5 },
          );
        k.cyl(0.04, 0.034, 0.09, -0.7, 0.4, -0.1, WHITE, { seg: 8 });
        k.cyl(0.14, 0.14, 0.03, 0.66, 0, -0.25, STEEL, { seg: 10 })
          .rod([0.66, 0, -0.25], [0.66, 1.4, -0.25], 0.014, STEEL, 5)
          .rod([0.66, 1.4, -0.25], [0.35, 1.55, -0.05], 0.014, STEEL, 5);
        k.cyl(0.05, 0.14, 0.14, 0.32, 1.42, -0.03, GOLD, { seg: 10 });
        s.cyl(0.11, 0.09, 0.03, 0.32, 1.39, -0.03, WARM, { seg: 8 });
        shine(G, s);
        return put(G, k);
      },
    },
    /* on the dock */
    loftCrates: {
      label: 'Crates',
      size: [2.2, 1.3, 1],
      build(o, G) {
        const k = new Kit(),
          crate = (x, y, z, w, h, c, ry = 0) => {
            k.box(w - 0.04, h - 0.02, w - 0.04, x, y, z, '#5a3a22', { r: 0, ry });
            for (let i = 0; i < 3; i++) k.box(w, h * 0.27, w, x, y + 0.01 + i * h * 0.34, z, c, { r: 0, ry });
          };
        k.box(2.2, 0.05, 1, 0, 0.09, 0, '#a5713f', FLAT);
        for (const z of [-0.42, 0, 0.42]) k.box(2.2, 0.09, 0.1, 0, 0, z, OAK2, FLAT);
        crate(-0.62, 0.14, 0, 0.72, 0.62, '#b98450');
        crate(0.2, 0.14, -0.05, 0.72, 0.5, '#a87544', 0.08);
        crate(-0.55, 0.76, -0.05, 0.55, 0.46, '#c79560', -0.15);
        crate(0.8, 0.14, 0.12, 0.42, 0.34, GREEN, 0.2);
        for (let i = 0; i < 5; i++)
          k.ball(
            0.15,
            0.15,
            0.15,
            0.2 + Math.cos(i * 1.26) * 0.16,
            0.7,
            -0.05 + Math.sin(i * 1.26) * 0.16,
            i % 2 ? '#e2792f' : '#8fae3f',
            { seg: 6 },
          );
        return put(G, k);
      },
    },
    loftBench: {
      label: 'Bench',
      size: [1.9, 0.8, 0.7],
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.8, 0.8])
          k.box(0.08, 0.3, 0.6, x, 0, 0, STEEL, FLAT).box(0.06, 0.48, 0.06, x, 0.3, -0.28, STEEL, FLAT);
        for (let i = 0; i < 3; i++) k.box(1.9, 0.06, 0.18, 0, 0.3, -0.18 + i * 0.2, OAK, FLAT);
        for (let i = 0; i < 2; i++) k.box(1.9, 0.14, 0.04, 0, 0.46 + i * 0.18, -0.24, OAK, FLAT);
        k.box(0.4, 0.34, 0.13, -0.6, 0.36, -0.12, '#e2792f', { r: 0.05, rx: -0.2 }).box(
          0.4,
          0.34,
          0.13,
          0.62,
          0.36,
          -0.12,
          '#24405a',
          { r: 0.05, rx: -0.2 },
        );
        return put(G, k);
      },
    },
    // Plants in old oil drums, high and low
    loftDrums: {
      label: 'Plants',
      size: [1, 1.3, 0.6],
      build(o, G) {
        const k = new Kit(),
          drum = (x, z, r, h, c, seed) => {
            k.cyl(r, r, h, x, 0, z, c, { seg: 12 }).cyl(r + 0.012, r + 0.012, 0.025, x, h * 0.6, z, STEEL, { seg: 12 });
            leaves(k, x, z, h + 0.1, h + 0.55, 9, r * 0.75, seed);
          };
        drum(-0.2, -0.05, 0.27, 0.55, GOLD, 0);
        drum(0.33, 0.08, 0.2, 0.32, RED, 1);
        return put(G, k);
      },
    },
    // It hangs on a rail and rolls to the side.
    loftDoor: {
      label: 'Sliding door',
      size: [2, 2.5, 0.2],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          leaf = new THREE.Group(),
          q = new Kit();
        for (const x of [-0.98, 0.98]) k.box(0.12, 2.35, 0.2, x, 0, 0, STEEL, FLAT);
        k.box(3.7, 0.12, 0.1, 0.8, 2.36, 0.08, STEEL, FLAT).box(2.08, 0.12, 0.2, 0, 2.24, -0.03, STEEL, FLAT);
        k.box(1.84, 0.012, 0.2, 0, 0, 0, ZINC, FLAT);
        q.box(1.86, 1.05, 0.05, 0, 0.06, 0.14, GREEN, FLAT);
        for (const y of [0.06, 1.06, 2.1]) q.box(1.86, 0.1, 0.08, 0, y, 0.14, '#184840', FLAT);
        for (const x of [-0.88, -0.3, 0.3, 0.88]) q.box(0.08, 2.1, 0.08, x, 0.08, 0.14, '#184840', FLAT);
        q.box(0.05, 0.4, 0.05, -0.74, 0.95, 0.2, GOLD, FLAT);
        for (const x of [-0.6, 0.6]) q.cyl(0.1, 0.1, 0.05, x, 2.33, 0.16, ZINC, { seg: 10, rx: Math.PI / 2 });
        leaf.add(q.mesh());
        G.add(leaf);
        return put(G, k, { setOpen: v => (leaf.position.x = v * 1.65) });
      },
    },
  };
});
