// The student room: the first home, in the quartier. Its plan, its walls and floor, its light and its things.
// LAYOUT is an entry of OFFICES (world.js), makeShell builds the room itself, and the things are added to the art set.
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';

const WALL = 2.7;
// The window in the left wall: from z0 to z1, from y0 to y1. The sun comes in here.
const WINDOW = { z0: 2.45, z1: 3.95, y0: 1.05, y1: 2.42 };

export const LAYOUT = {
  area: 'quartier',
  shell: true, // built by makeShell, not by makeRoom
  w: 7.2,
  d: 5.5,
  wall: 0xb98a66,
  trim: 0xe9dcc6,
  desksWhenHired: true,
  // What stands there until you buy something better.
  models: {
    bed: 'mattress',
    kitchen: 'gasTable',
    fridge: 'oldFridge',
    coffee: 'kettle',
    arcade: 'oldTv',
    phone: 'phoneStool',
    desk: 'studyDesk',
    staffdesk: 'foldingTable',
    chair: 'plasticChair',
  },
  art: [[6.45, 1.62]],
  sofa: [3.7, 4.78, 2],
  items: [
    ['bed', 0.72, 1.22, 0],
    ['phone', 1.72, 0.36, 0],
    ['desk', 2.9, 0.46, 0],
    ['schoolbag', 3.76, 0.32, 0],
    ['kitchen', 4.7, 0.42, 0],
    ['fridge', 5.66, 0.4, 0],
    ['coffee', 6.28, 0.34, 0],
    ['fan', 6.85, 0.42, 0],
    ['arcade', 0.36, 3.2, 1],
    ['water', 6.6, 4.95, 0],
  ],
  hang: [
    ['ideaWall', 2.9, 1.2],
    ['bookShelf', 2.9, 2.06],
    ['pans', 4.7, 1.3],
    ['family', 1.35, 1.62],
    ['calendar', 5.62, 1.45],
    ['clothes', 4.72, 0.95, 'left'],
    ['hangingPlant', 2.14, 1.35, 'left'],
  ],
  lamps: [
    ['bulb', 3.9, 2.5],
    ['shoes', 0.3, 4.5, 1],
    ['mat', 3.35, 3.1],
    ['football', 4.6, 4.7],
  ],
  desks: [
    [5.85, 1.95],
    [5.85, 3.6],
  ],
  // Where the sun stands, as [hour, x, y, z]. It is always on the side of the window.
  sunAt: [
    [6, -0.8, 0.26, 0.3],
    [12.5, -0.62, 0.56, 0.46],
    [18.5, -0.78, 0.27, 0.46],
  ],
  bulb: [3.9, 2.25, 2.5],
};

let tools; // what art.js gives to addItems
const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
const unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
// Always the same "random" number for the same place.
const chance = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5;
  return v - Math.floor(v);
};

// Collects flat pieces on one wall or the floor. at(u, v, lift) turns a place on the surface into a place in the room.
class Surface {
  constructor(at, shade) {
    Object.assign(this, { at, shade, pos: [], col: [] });
  }
  corner(u, v, lift, color) {
    const s = this.shade(u, v);
    this.pos.push(...this.at(u, v, lift));
    this.col.push(color.r * s, color.g * s, color.b * s);
  }
  quad(u0, v0, u1, v1, color, lift = 0) {
    const c = new THREE.Color(color);
    for (const [u, v] of [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v0],
      [u1, v1],
      [u0, v1],
    ])
      this.corner(u, v, lift, c);
  }
  // Small squares, so that the soft shadow in the corners shows.
  sheet(u0, v0, u1, v1, pick, lift = 0, step = 0.4) {
    const nu = Math.ceil((u1 - u0) / step),
      nv = Math.ceil((v1 - v0) / step),
      U = i => u0 + ((u1 - u0) * i) / nu,
      V = i => v0 + ((v1 - v0) * i) / nv;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) this.quad(U(i), V(j), U(i + 1), V(j + 1), pick(i, j), lift);
  }
  // An uneven patch, where the paint came off.
  patch(u, v, r, color, seed, lift) {
    const c = new THREE.Color(color),
      p = i => {
        const a = (i / 11) * Math.PI * 2,
          q = r * (0.6 + chance(seed, i % 11) * 0.6);
        return [u + Math.cos(a) * q * 1.35, v + Math.sin(a) * q * 0.8];
      };
    for (let i = 0; i < 11; i++) for (const q of [[u, v], p(i), p(i + 1)]) this.corner(...q, lift, c);
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, paint);
    m.receiveShadow = true;
    return m;
  }
}

const soft = (x, reach) => 1 - 0.36 * Math.max(0, 1 - x / reach) ** 2;

function floor(o) {
  const s = new Surface(
    (u, v, lift) => [u, lift, o.d - v],
    (u, v) => soft(u, 1.1) * soft(o.d - v, 1.1),
  );
  // Cement, polished by years of feet
  s.sheet(0, 0, o.w, o.d, (i, j) => mix(0x94755d, 0x9c7d67, chance(i, j)), 0.001, 0.3);
  for (let x = 1.9; x < o.w; x += 1.9) s.quad(x, 0, x + 0.018, o.d, 0x6a4f3e, 0.002);
  for (let z = 1.55; z < o.d; z += 1.55) s.quad(0, z, o.w, z + 0.018, 0x6a4f3e, 0.002);
  for (const [x, z, r, n] of [
    [4.75, 2, 0.24, 4],
    [2.6, 4.7, 0.2, 9],
    [6.8, 3.2, 0.24, 6],
  ])
    s.patch(x, z, r, 0xa08a78, n, 0.002);
  return s.mesh();
}

// Bare earth bricks, with a hole for the window.
function brickWall(o) {
  const s = new Surface(
      (u, v, lift) => [lift, v, o.d - u],
      (u, v) => soft(v, 0.8) * soft(o.d - u, 1),
    ),
    a = o.d - WINDOW.z1,
    b = o.d - WINDOW.z0;
  const mortar = () => 0x9c6a4c;
  s.sheet(0, 0, a, WALL, mortar);
  s.sheet(b, 0, o.d, WALL, mortar);
  s.sheet(a, 0, b, WINDOW.y0, mortar);
  s.sheet(a, WINDOW.y1, b, WALL, mortar);
  const H = 0.18,
    L = 0.4;
  for (let j = 0; j * H < WALL - 0.01; j++)
    for (let i = 0; i * L < o.d + L; i++) {
      const start = i * L - (j % 2) * (L / 2),
        v0 = j * H + 0.012,
        v1 = Math.min(WALL, (j + 1) * H - 0.012),
        hole = v1 > WINDOW.y0 && v0 < WINDOW.y1,
        color = mix(0xb9653f, 0xe09a5e, chance(i, j) * 0.85);
      let bits = [[Math.max(0, start + 0.012), Math.min(o.d, start + L - 0.012)]];
      if (hole)
        bits = [
          [bits[0][0], Math.min(a, bits[0][1])],
          [Math.max(b, bits[0][0]), bits[0][1]],
        ];
      for (const [u0, u1] of bits) {
        if (u1 - u0 < 0.03) continue;
        s.quad(u0, v0, u1, v1, color, 0.004);
        s.quad(u0, v1 - 0.022, u1, v1, mix(color, 0xffe2b8, 0.35), 0.006); // the lit edge
        s.quad(u0, v0, u1, v0 + 0.016, mix(color, 0x4a1f14, 0.4), 0.006);
      }
    }
  return s.mesh();
}

// Deep blue oil paint, darker below, coming off in places.
function blueWall(o) {
  const s = new Surface(
      (u, v, lift) => [u, v, lift],
      (u, v) => soft(v, 0.8) * soft(u, 1),
    ),
    HALF = 0.98;
  s.sheet(0, 0, o.w, HALF, (i, j) => mix(0x205877, 0x225b7d, chance(i, j)), 0, 0.33);
  s.sheet(0, HALF, o.w, WALL, (i, j) => mix(0x338cad, 0x3790b1, chance(i + 40, j)), 0, 0.43);
  s.quad(0, HALF - 0.02, o.w, HALF + 0.025, 0xe9dcc6, 0.004);
  for (const [x, y, r, n] of [
    [6.85, 2.35, 0.24, 3],
    [3.85, 0.42, 0.2, 7],
    [0.3, 2.5, 0.22, 5],
    [5.1, 2.5, 0.15, 8],
    [7, 0.75, 0.17, 2],
  ]) {
    s.patch(x, y, r * 1.12, 0x8fc3d2, n, 0.003);
    s.patch(x, y, r, 0xb8a48c, n, 0.005);
    s.patch(x + r * 0.2, y - r * 0.1, r * 0.45, 0xb9653f, n + 1, 0.007);
  }
  return s.mesh();
}

// Glass blades in an iron frame, with bars, as in most rooms here.
function windowFrame(glass) {
  const g = new THREE.Group(),
    { z0, z1, y0, y1 } = WINDOW,
    zc = (z0 + z1) / 2,
    yc = (y0 + y1) / 2,
    k = new tools.Kit(),
    blades = new tools.Kit(),
    // x, y and z are the middle of the bar
    bar = (kit, w, h, d, x, y, z, color, tilt = 0) => kit.box(w, h, d, x, y - h / 2, z, color, { r: 0, rz: tilt }),
    frame = '#f4ead6',
    iron = '#3b2f2c';
  for (const y of [y0, y1]) bar(k, 0.26, 0.07, z1 - z0 + 0.14, -0.08, y, zc, frame);
  for (const z of [z0, z1]) bar(k, 0.24, y1 - y0, 0.07, -0.08, yc, z, frame);
  bar(k, 0.12, y1 - y0, 0.05, -0.12, yc, zc, frame);
  for (const z of [0.2, 0.4, 0.6, 0.8]) bar(k, 0.02, y1 - y0, 0.022, -0.01, yc, z0 + (z1 - z0) * z, iron);
  for (const y of [-0.2, 0.2]) bar(k, 0.02, 0.022, z1 - z0, -0.01, yc + y, zc, iron);
  for (let i = 0; i < 7; i++) bar(blades, 0.13, 0.012, z1 - z0 - 0.06, -0.12, y0 + 0.14 + i * 0.18, zc, '#ffffff', 0.5);
  g.add(k.mesh(), blades.mesh(glass, false)); // the glass throws no shadow
  return g;
}

// The light of the window, drawn on the floor. Low graphics has no real shadows, so there it does all the work.
function paintedLight() {
  const P = [],
    { z0, z1, y0, y1 } = WINDOW,
    w = (z1 - z0) / 5,
    h = (y1 - y0) / 3;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const a = z0 + i * w + 0.03,
        b = a + w - 0.05,
        c = y0 + j * h + 0.04,
        d = c + h - 0.06;
      P.push(0, c, a, 0, d, a, 0, d, b, 0, c, a, 0, d, b, 0, c, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xffc27a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  m.matrixAutoUpdate = m.frustumCulled = false;
  // Slides every point along the light until it lies on the floor.
  m.userData.follow = (sun, strength) => {
    m.material.opacity = strength;
    m.matrix.set(1, -sun.x / sun.y, 0, 0, 0, 0, 0, 0.014, 0, -sun.z / sun.y, 1, 0, 0, 0, 0, 1);
    m.matrixWorldNeedsUpdate = true;
  };
  return m;
}

// The room without its furniture. glass is the material of the window, which changes with the sky.
export function makeShell(o, low, glass) {
  const g = new THREE.Group();
  g.add(floor(o), brickWall(o), blueWall(o), windowFrame(glass));
  const box = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const outside = new THREE.MeshLambertMaterial({ color: 0xb98a66 }),
    { z0, z1, y0, y1 } = WINDOW,
    solid = [
      box(o.w + 0.2, WALL, 0.19, o.w / 2 - 0.1, WALL / 2, -0.1, outside),
      box(0.19, WALL, z0, -0.1, WALL / 2, z0 / 2, outside),
      box(0.19, WALL, o.d - z1, -0.1, WALL / 2, (o.d + z1) / 2, outside),
      box(0.19, y0, z1 - z0, -0.1, y0 / 2, (z0 + z1) / 2, outside),
      box(0.19, WALL - y1, z1 - z0, -0.1, (WALL + y1) / 2, (z0 + z1) / 2, outside),
    ];
  g.add((g.userData.light = paintedLight()));
  if (!low) {
    // You do not see the roof and the front, but they keep the sun out. So it only comes through the window.
    solid.push(
      box(o.w + 0.5, 0.05, o.d + 0.5, o.w / 2, WALL + 0.025, o.d / 2, unseen),
      box(o.w + 0.5, WALL, 0.05, o.w / 2 - 0.1, WALL / 2, o.d + 0.03, unseen),
    );
    for (const m of solid) m.castShadow = true;
  }
  g.traverse(m => m.isMesh && (m.userData.own = true));
  return g;
}

/* ---- the things in the room ---- */
const WOOD = '#a8693c',
  WOOD2 = '#7d4a2a',
  INK = '#2c2a45',
  CREAM = '#fff4e6',
  WHITE = '#f7f4ee',
  CORAL = '#ef6a5a',
  RED = '#c8392f',
  GOLD = '#f2b233',
  BLUE = '#2b5fae',
  GREEN = '#2f8f55',
  LEAF = '#4f9d57',
  LEAF2 = '#7cc06a',
  STEEL = '#c7ccd8',
  FLAT = { r: 0 };

addItems(kit => {
  tools = kit;
  const { Kit, glow } = kit;
  const work = { work: { at: [0, 0, 0.6], turn: Math.PI, from: [0.75, 0, 0.7], play: 'type', seated: true } };
  const book = (k, x, y, z, c, ry = 0, w = 0.2) => {
    k.box(w, 0.035, 0.26, x, y, z, c, { r: 0, ry });
    k.box(w - 0.02, 0.022, 0.262, x + 0.012, y + 0.007, z, WHITE, { r: 0, ry });
  };
  // Books that stand in a row, from x to the right.
  const row = (k, x, y, z, n, seed) => {
    const cs = [RED, BLUE, GOLD, GREEN, CREAM, '#6c63c7', INK];
    for (let i = 0; i < n; i++) {
      const w = 0.03 + chance(seed, i) * 0.03;
      k.box(w, 0.19 + chance(i, seed) * 0.08, 0.17, x + w / 2, y, z, cs[Math.floor(chance(seed + 3, i) * 7)], FLAT);
      x += w + 0.003;
    }
  };
  const laptop = (G, k, x, y) => {
    k.box(0.36, 0.016, 0.25, x, y, 0.13, STEEL, { r: 0.007 });
    k.box(0.3, 0.004, 0.1, x, y + 0.016, 0.1, INK, FLAT);
    k.box(0.36, 0.25, 0.014, x, y, -0.04, STEEL, { r: 0.006, rx: -0.22 });
    const s = new Kit();
    s.box(0.33, 0.215, 0.002, x, y + 0.022, -0.026, '#242347', { r: 0, rx: -0.22 });
    for (let i = 0; i < 6; i++)
      s.box(
        0.08 + chance(i, 2) * 0.14,
        0.013,
        0.002,
        x - 0.06 + (i % 3) * 0.02,
        y + 0.055 + i * 0.028,
        -0.0225 - i * 0.0062,
        [GOLD, '#8ec3e6', CORAL, CREAM][i % 4],
        { r: 0, rx: -0.22 },
      );
    G.add(s.mesh(glow, false));
  };
  const done = (G, k, info = {}) => (G.add(k.mesh()), info);

  return {
    // A foam mattress on pallets, with a wax print cloth.
    mattress: {
      label: 'Mattress',
      size: [1.05, 0.5, 2],
      build(o, G) {
        const k = new Kit();
        for (const z of [-0.85, 0, 0.85]) k.box(1.08, 0.09, 0.1, 0, 0, z, WOOD2, FLAT);
        for (let i = 0; i < 6; i++) k.box(0.15, 0.03, 1.98, -0.45 + i * 0.18, 0.09, 0, i % 2 ? WOOD : '#b87a48', FLAT);
        k.box(1, 0.2, 1.92, 0, 0.12, 0, '#e8dcc4', { r: 0.05 });
        for (let i = 0; i < 6; i++) k.box(0.035, 0.203, 1.86, -0.4 + i * 0.16, 0.12, 0, '#8fb0c9', { r: 0.01 });
        k.ball(0.6, 0.15, 0.36, 0.02, 0.36, -0.72, WHITE, { n: 3, ry: 0.12 });
        G.add(k.mesh());
        // The cloth has rows of circles, as the wax prints on the market.
        const cloth = (c, y, h) => {
          c.box(1.05, h, 1.12, 0, y, 0.4, '#e2792f', { r: 0.045 });
          c.box(1.056, h + 0.004, 0.1, 0, y, -0.06, BLUE, { r: 0.03 });
          c.box(1.056, h + 0.004, 0.06, 0, y, 0.86, BLUE, { r: 0.02 });
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 3; j++) {
              const x = -0.36 + i * 0.24,
                z = 0.17 + j * 0.27;
              c.cyl(0.092, 0.092, 0.004, x, y + h, z, BLUE, { seg: 12 });
              c.cyl(0.062, 0.062, 0.007, x, y + h, z, '#ffd873', { seg: 10 });
              c.cyl(0.028, 0.028, 0.01, x, y + h, z, RED, { seg: 8 });
            }
          return c.mesh();
        };
        const tidy = cloth(new Kit(), 0.22, 0.12),
          used = new Kit();
        used.ball(1.08, 0.46, 1.25, 0, 0.42, 0.4, '#e2792f', { n: 4, seg: 18 });
        used.ball(1.05, 0.42, 0.2, 0, 0.42, -0.16, BLUE, { n: 4, seg: 14 });
        const full = used.mesh();
        full.visible = false;
        G.add(tidy, full);
        return {
          spots: { sleep: { at: [0, 0, 0], turn: 0, from: [0.88, 0, 0.2], play: 'sleep', height: 0.33 } },
          setInUse(s, on) {
            tidy.visible = !on;
            full.visible = on;
          },
        };
      },
    },
    studyDesk: {
      label: 'Study table',
      size: [1.25, 1.1, 0.62],
      build(o, G) {
        const k = new Kit();
        k.box(1.25, 0.04, 0.62, 0, 0.66, 0, '#b87a48', { r: 0.01 });
        for (const z of [-0.2, 0, 0.2]) k.box(1.24, 0.003, 0.008, 0, 0.7, z, WOOD2, FLAT);
        k.box(1.1, 0.09, 0.03, 0, 0.57, -0.25, WOOD, FLAT);
        for (const x of [-0.56, 0.56]) for (const z of [-0.25, 0.25]) k.box(0.055, 0.66, 0.055, x, 0, z, WOOD, FLAT);
        k.box(0.16, 0.03, 0.12, -0.56, 0, 0.25, '#c9b38e', FLAT); // folded card under the short leg
        laptop(G, k, 0.02, 0.7);
        [RED, BLUE, GREEN, GOLD].forEach((c, i) =>
          book(k, -0.45 + (i % 2) * 0.015, 0.7 + i * 0.036, -0.12, c, i * 0.12 - 0.15),
        );
        book(k, 0.36, 0.7, 0.14, CREAM, 0.25);
        k.rod([0.32, 0.74, 0.1], [0.42, 0.74, 0.18], 0.006, BLUE);
        k.cyl(0.04, 0.036, 0.1, -0.33, 0.7, 0.2, GREEN); // milk tin with pens
        [RED, INK, GOLD].forEach((c, i) =>
          k.rod([-0.33, 0.74, 0.2], [-0.35 + i * 0.025, 0.88, 0.19 + i * 0.012], 0.006, c, 4),
        );
        // a lamp to study at night
        k.cyl(0.07, 0.08, 0.02, 0.5, 0.7, -0.18, INK);
        k.rod([0.5, 0.72, -0.18], [0.54, 0.98, -0.2], 0.01, INK);
        k.rod([0.54, 0.98, -0.2], [0.36, 1.1, -0.1], 0.01, INK);
        k.cyl(0.03, 0.08, 0.1, 0.34, 1.03, -0.08, CORAL, { rz: -0.3 });
        const b = new Kit();
        b.ball(0.07, 0.05, 0.07, 0.33, 1.02, -0.075, '#fff0b8', { seg: 8 });
        G.add(b.mesh(glow, false));
        return done(G, k, { spots: work });
      },
    },
    foldingTable: {
      label: 'Folding table',
      size: [1.1, 0.95, 0.6],
      build(o, G) {
        const k = new Kit();
        k.box(1.1, 0.035, 0.6, 0, 0.66, 0, '#e3d3b4', { r: 0.012 });
        for (const x of [-0.42, 0.42]) {
          k.rod([x, 0, -0.26], [x, 0.66, 0.2], 0.014, INK);
          k.rod([x, 0, 0.26], [x, 0.66, -0.2], 0.014, INK);
        }
        laptop(G, k, 0, 0.695);
        book(k, -0.4, 0.695, 0, BLUE, 0.2);
        k.cyl(0.036, 0.03, 0.1, 0.4, 0.695, 0.05, CORAL);
        return done(G, k, { spots: work });
      },
    },
    // The white chair of every bar and every wedding.
    plasticChair: {
      label: 'Plastic chair',
      size: [0.5, 0.85, 0.5],
      build(o, G) {
        const k = new Kit(),
          c = '#f3f1ea',
          d = '#dcd8cc';
        k.box(0.46, 0.035, 0.44, 0, SEAT - 0.035, 0.02, c, { r: 0.016 });
        for (const x of [-1, 1]) {
          k.rod([x * 0.24, 0, 0.24], [x * 0.2, SEAT, 0.2], 0.022, d);
          k.rod([x * 0.25, 0, -0.25], [x * 0.2, SEAT, -0.18], 0.022, d);
          k.rod([x * 0.2, SEAT, -0.18], [x * 0.2, 0.82, -0.27], 0.022, c);
          k.rod([x * 0.22, 0.58, -0.2], [x * 0.24, 0.57, 0.18], 0.02, c);
          k.rod([x * 0.24, 0.57, 0.18], [x * 0.2, SEAT, 0.2], 0.02, c);
        }
        for (let i = 0; i < 4; i++) k.box(0.055, 0.38, 0.018, -0.12 + i * 0.08, 0.42, -0.225, c, { r: 0, rx: -0.18 });
        k.box(0.42, 0.07, 0.03, 0, 0.77, -0.265, c, { r: 0.012, rx: -0.18 });
        return done(G, k, {
          spots: { sit: { at: [0, 0, 0], turn: 0, from: [0, 0, 0.55], play: 'sit', seated: true } },
        });
      },
    },
    // Two burners on a table, the gas bottle under it.
    gasTable: {
      label: 'Gas cooker',
      size: [1.2, 1, 0.55],
      build(o, G) {
        const k = new Kit();
        k.box(1.2, 0.04, 0.55, 0, 0.72, 0, WOOD, { r: 0.01 });
        k.box(1.14, 0.03, 0.48, 0, 0.16, 0, WOOD2, FLAT);
        for (const x of [-0.55, 0.55]) for (const z of [-0.22, 0.22]) k.box(0.05, 0.72, 0.05, x, 0, z, WOOD2, FLAT);
        k.cyl(0.15, 0.15, 0.32, -0.3, 0.19, 0, BLUE, { seg: 14 });
        k.ball(0.3, 0.14, 0.3, -0.3, 0.51, 0, BLUE);
        k.cyl(0.035, 0.035, 0.06, -0.3, 0.56, 0, STEEL);
        k.rod([-0.3, 0.6, 0], [-0.52, 0.66, -0.2], 0.012, '#e2792f');
        k.box(0.62, 0.07, 0.34, -0.22, 0.76, 0, STEEL, { r: 0.01 });
        for (const x of [-0.37, -0.07]) {
          k.cyl(0.09, 0.09, 0.02, x, 0.83, 0, INK);
          k.cyl(0.02, 0.02, 0.02, x, 0.785, 0.175, INK, { rx: Math.PI / 2, seg: 8 });
        }
        k.cyl(0.13, 0.11, 0.15, -0.37, 0.85, 0, '#aeb4bd', { seg: 16 }); // the big pot
        k.cyl(0.135, 0.135, 0.015, -0.37, 1, 0, STEEL, { seg: 16 });
        k.ball(0.04, 0.03, 0.04, -0.37, 1.025, 0, INK, { seg: 6 });
        k.cyl(0.05, 0.05, 0.2, 0.2, 0.76, -0.14, GOLD); // oil
        k.cyl(0.02, 0.02, 0.04, 0.2, 0.96, -0.14, RED);
        for (let i = 0; i < 3; i++)
          k.cyl(0.12 - i * 0.01, 0.07, 0.03, 0.4, 0.76 + i * 0.022, 0.02, [WHITE, '#8ec3e6', WHITE][i], { seg: 14 });
        for (const [x, z] of [
          [0.17, 0.12],
          [0.24, 0.17],
          [0.22, 0.07],
        ])
          k.ball(0.075, 0.07, 0.075, x, 0.795, z, RED, { seg: 8 });
        k.box(0.42, 0.3, 0.3, 0.28, 0.19, 0, '#e8d9b8', { r: 0.05 }); // a bag of rice
        k.box(0.24, 0.12, 0.005, 0.28, 0.27, 0.152, GREEN, FLAT);
        return done(G, k);
      },
    },
    oldFridge: {
      label: 'Old fridge',
      size: [0.6, 1.15, 0.55],
      build(o, G) {
        const k = new Kit(),
          c = '#e6dcc2';
        k.box(0.6, 1.08, 0.52, 0, 0.04, -0.02, c, { r: 0.045 });
        k.box(0.57, 0.012, 0.01, 0, 0.78, 0.242, '#8d836c', FLAT);
        for (const [y, h] of [
          [0.84, 0.16],
          [0.5, 0.22],
        ])
          k.box(0.03, h, 0.03, 0.23, y, 0.25, STEEL, FLAT);
        k.box(0.5, 0.05, 0.4, 0, 0, -0.02, INK, FLAT);
        for (const [x, y] of [
          [-0.2, 0.09],
          [0.15, 0.14],
        ])
          k.box(0.12, 0.05, 0.004, x, y, 0.24, '#a5613c', { r: 0, rz: 0.2 }); // rust
        k.box(0.1, 0.1, 0.004, -0.15, 0.6, 0.242, GOLD, { r: 0, rz: 0.12 });
        k.box(0.13, 0.08, 0.004, -0.06, 0.88, 0.242, CORAL, { r: 0, rz: -0.08 });
        k.cyl(0.04, 0.04, 0.004, 0.04, 0.62, 0.242, GREEN, { rx: Math.PI / 2 });
        // on top: a radio and bananas
        k.box(0.32, 0.17, 0.1, -0.08, 1.12, 0, INK, { r: 0.02 });
        k.cyl(0.055, 0.055, 0.01, -0.16, 1.2, 0.05, STEEL, { rx: Math.PI / 2 });
        k.box(0.12, 0.05, 0.008, 0.01, 1.2, 0.05, GOLD, FLAT);
        k.rod([0.05, 1.29, 0], [0.2, 1.52, -0.02], 0.005, STEEL, 4);
        for (let i = 0; i < 4; i++)
          k.ball(0.05, 0.05, 0.2, 0.15 + i * 0.035, 1.15 + (i % 2) * 0.02, 0.05, '#f5cf3a', { seg: 6, ry: i * 0.15 });
        return done(G, k);
      },
    },
    kettle: {
      label: 'Kettle',
      size: [0.6, 1, 0.42],
      build(o, G) {
        const k = new Kit();
        // two fruit crates
        for (const y of [0, 0.36]) {
          for (let i = 0; i < 3; i++)
            k.box(0.58, 0.09, 0.015, 0, y + 0.02 + i * 0.115, 0.2, i % 2 ? WOOD : '#b87a48', FLAT);
          for (const x of [-0.28, 0.28]) k.box(0.02, 0.34, 0.4, x, y + 0.01, 0, WOOD, FLAT);
          k.box(0.56, 0.02, 0.38, 0, y + 0.33, 0, WOOD2, FLAT);
        }
        k.box(0.6, 0.02, 0.44, 0, 0.71, 0, '#b87a48', FLAT);
        k.cyl(0.07, 0.095, 0.18, -0.14, 0.73, -0.02, STEEL, { seg: 14 });
        k.ball(0.13, 0.06, 0.13, -0.14, 0.915, -0.02, INK, { seg: 10 });
        k.rod([-0.07, 0.8, -0.02], [0.0, 0.9, -0.02], 0.014, STEEL);
        k.box(0.025, 0.15, 0.03, -0.25, 0.76, -0.02, INK, FLAT);
        k.cyl(0.05, 0.05, 0.13, 0.1, 0.73, -0.1, RED); // coffee tin
        k.cyl(0.052, 0.052, 0.02, 0.1, 0.86, -0.1, GOLD);
        k.cyl(0.036, 0.03, 0.08, 0.1, 0.73, 0.1, WHITE);
        k.cyl(0.036, 0.03, 0.08, 0.21, 0.73, 0.03, BLUE);
        return done(G, k);
      },
    },
    // An old television on a crate, with a console.
    oldTv: {
      label: 'Old television',
      size: [0.95, 0.95, 0.5],
      build(o, G) {
        const k = new Kit(),
          s = new Kit();
        k.box(0.95, 0.04, 0.48, 0, 0.36, 0, WOOD, FLAT);
        for (const x of [-0.42, 0.42]) k.box(0.05, 0.36, 0.44, x, 0, 0, WOOD2, FLAT);
        k.box(0.8, 0.03, 0.4, 0, 0.1, 0, WOOD2, FLAT);
        k.box(0.6, 0.48, 0.3, -0.12, 0.4, 0.02, '#3a3438', { r: 0.03 });
        k.box(0.4, 0.34, 0.16, -0.12, 0.45, -0.17, '#2b272b', { r: 0.03 });
        k.box(0.5, 0.38, 0.01, -0.12, 0.45, 0.17, '#1c1a20', FLAT);
        s.box(0.44, 0.32, 0.01, -0.12, 0.48, 0.172, '#2f7d4f', FLAT); // a football game
        s.box(0.006, 0.32, 0.01, -0.12, 0.48, 0.174, WHITE, FLAT);
        for (const [x, y, c] of [
          [-0.25, 0.6, RED],
          [-0.2, 0.7, RED],
          [-0.03, 0.55, GOLD],
          [0.02, 0.68, GOLD],
          [-0.1, 0.62, WHITE],
        ])
          s.box(0.022, 0.03, 0.01, x, y, 0.176, c, FLAT);
        G.add(s.mesh(glow, false));
        k.rod([-0.12, 0.88, -0.05], [-0.34, 1.12, -0.08], 0.006, STEEL, 4);
        k.rod([-0.12, 0.88, -0.05], [0.08, 1.14, -0.08], 0.006, STEEL, 4);
        k.box(0.2, 0.05, 0.22, 0.32, 0.4, -0.04, INK, { r: 0.01 });
        k.box(0.13, 0.03, 0.08, 0.32, 0.4, 0.15, '#4a4560', { r: 0.012, ry: 0.3 });
        row(k, -0.34, 0.13, 0.05, 6, 12);
        return done(G, k);
      },
    },
    phoneStool: {
      label: 'Phone',
      size: [0.38, 0.5, 0.38],
      build(o, G) {
        const k = new Kit(),
          c = '#2f9c95';
        k.cyl(0.18, 0.185, 0.035, 0, 0.42, 0, c, { seg: 16 });
        for (let i = 0; i < 4; i++) {
          const a = Math.PI / 4 + (i * Math.PI) / 2;
          k.rod([Math.cos(a) * 0.13, 0.42, Math.sin(a) * 0.13], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.022, c);
        }
        k.box(0.085, 0.014, 0.17, 0.03, 0.455, 0.03, INK, { r: 0.006, ry: 0.3 });
        k.box(0.07, 0.002, 0.14, 0.03, 0.469, 0.03, '#8ec3e6', { r: 0, ry: 0.3 });
        k.rod([0.0, 0.46, -0.05], [-0.1, 0.42, -0.19], 0.006, WHITE, 4);
        k.rod([-0.1, 0.42, -0.19], [-0.12, 0.03, -0.2], 0.006, WHITE, 4);
        k.box(0.26, 0.04, 0.06, 0.05, 0, 0.26, WHITE, { r: 0.008, ry: 0.2 }); // extension lead
        k.cyl(0.04, 0.04, 0.08, -0.1, 0.455, 0.02, GOLD, { seg: 8 });
        return done(G, k);
      },
    },
    schoolbag: {
      label: 'School bag',
      size: [0.4, 0.5, 0.35],
      build(o, G) {
        const k = new Kit();
        k.box(0.34, 0.42, 0.19, 0, 0.01, 0, BLUE, { r: 0.07, rx: -0.12 });
        k.box(0.26, 0.2, 0.08, 0, 0.05, 0.12, '#234f94', { r: 0.03, rx: -0.12 });
        k.box(0.2, 0.012, 0.01, 0, 0.2, 0.158, GOLD, FLAT);
        k.rod([-0.05, 0.42, -0.05], [0.05, 0.42, -0.05], 0.012, INK);
        [GREEN, RED, GOLD, CREAM].forEach((c, i) =>
          book(k, -0.02 + (i % 2) * 0.02, i * 0.036, 0.36, c, 0.3 - i * 0.18),
        );
        return done(G, k);
      },
    },
    fan: {
      label: 'Standing fan',
      size: [0.42, 1.35, 0.42],
      build(o, G) {
        const k = new Kit(),
          c = '#8ec3e6';
        k.cyl(0.18, 0.2, 0.04, 0, 0, 0, WHITE, { seg: 16 });
        k.cyl(0.018, 0.022, 1, 0, 0.03, 0, WHITE);
        k.ball(0.15, 0.15, 0.2, 0, 1.1, -0.04, WHITE);
        const ring = new THREE.TorusGeometry(0.235, 0.011, 6, 24);
        k.add(ring, STEEL, 0, 1.1, 0.1);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 8;
          k.rod(
            [Math.cos(a) * 0.23, 1.1 + Math.sin(a) * 0.23, 0.115],
            [-Math.cos(a) * 0.23, 1.1 - Math.sin(a) * 0.23, 0.115],
            0.003,
            STEEL,
            3,
          );
        }
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + 0.3;
          k.ball(0.19, 0.13, 0.02, Math.cos(a) * 0.11, 1.1 + Math.sin(a) * 0.11, 0.09, c, { rz: a, seg: 10 });
        }
        k.ball(0.07, 0.07, 0.05, 0, 1.1, 0.12, CORAL, { seg: 8 });
        return done(G, k);
      },
    },
    // Water for the days when the tap is dry.
    water: {
      label: 'Water',
      size: [0.85, 0.5, 0.7],
      build(o, G) {
        const k = new Kit(),
          can = (x, z, ry) => {
            k.box(0.26, 0.38, 0.17, x, 0, z, '#f0c02f', { r: 0.035, ry });
            k.box(0.14, 0.035, 0.035, x, 0.41, z, '#d9a520', { r: 0.012, ry });
            k.cyl(0.028, 0.028, 0.05, x + 0.09, 0.38, z, BLUE, { seg: 8 });
          };
        can(0.24, -0.18, 0.1);
        can(0.27, 0.12, -0.15);
        k.cyl(0.18, 0.14, 0.28, -0.2, 0, -0.05, CORAL, { seg: 16 });
        k.cyl(0.165, 0.165, 0.004, -0.2, 0.278, -0.05, '#7cc4dd', { seg: 16 });
        k.add(new THREE.TorusGeometry(0.18, 0.008, 5, 16, Math.PI), STEEL, -0.2, 0.28, -0.05, { rx: 0.5 });
        k.cyl(0.05, 0.04, 0.09, -0.16, 0.26, -0.02, GREEN);
        return done(G, k);
      },
    },
    // Woven plastic mat with homework on it.
    mat: {
      label: 'Woven mat',
      size: [2.1, 0.02, 1.35],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          cs = ['#e8d3a0', GREEN, '#e8d3a0', RED, '#e8d3a0', GOLD];
        for (let i = 0; i < 18; i++)
          k.box(2.1 / 18, 0.008, 1.35, -1.05 + ((i + 0.5) * 2.1) / 18, 0.002, 0, cs[i % 6], FLAT);
        for (const z of [-0.45, -0.15, 0.15, 0.45]) k.box(2.1, 0.003, 0.03, 0, 0.0095, z, '#b98d4e', FLAT);
        for (const z of [-0.665, 0.665]) k.box(2.1, 0.004, 0.03, 0, 0.0095, z, INK, FLAT);
        // an open exercise book, a pen, a calculator, a plate of puff-puff
        for (const s of [-1, 1]) k.box(0.19, 0.012, 0.27, 0.45 + s * 0.093, 0.012, 0.2, WHITE, { r: 0, rz: s * 0.05 });
        for (let i = 0; i < 5; i++)
          for (const s of [-1, 1])
            k.box(0.13, 0.002, 0.008, 0.45 + s * 0.095, 0.026, 0.11 + i * 0.045, '#8fb0c9', FLAT);
        k.rod([0.5, 0.035, 0.12], [0.6, 0.035, 0.24], 0.007, BLUE, 5);
        k.box(0.09, 0.015, 0.15, 0.78, 0.012, 0.22, INK, { r: 0, ry: -0.3 });
        k.cyl(0.12, 0.09, 0.02, 0.6, 0.012, -0.3, '#8ec3e6', { seg: 16 });
        for (let i = 0; i < 5; i++)
          k.ball(
            0.075,
            0.07,
            0.075,
            0.6 + Math.cos(i * 1.26) * 0.05,
            0.06,
            -0.3 + Math.sin(i * 1.26) * 0.05,
            '#c9803a',
            { seg: 7 },
          );
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
    shoes: {
      label: 'Shoes',
      size: [1.1, 0.1, 0.3],
      flat: true,
      build(o, G) {
        const k = new Kit();
        [
          [-0.42, WHITE, CORAL],
          [-0.06, INK, STEEL],
        ].forEach(([x, c, c2]) => {
          for (const s of [-0.065, 0.065]) {
            k.box(0.1, 0.03, 0.27, x + s, 0, 0, c2, { r: 0.012, ry: s });
            k.ball(0.1, 0.1, 0.16, x + s, 0.055, 0.045, c, { seg: 8 });
            k.box(0.09, 0.08, 0.12, x + s, 0.025, -0.07, c, { r: 0.02, ry: s });
          }
        });
        for (const s of [-0.07, 0.08]) {
          k.box(0.09, 0.02, 0.25, 0.34 + s, 0, s * 0.6, '#2f9c95', { r: 0.008, ry: s * 3 });
          k.rod([0.34 + s - 0.04, 0.02, s * 0.6], [0.34 + s, 0.05, 0.07 + s * 0.6], 0.007, GOLD, 4);
          k.rod([0.34 + s + 0.04, 0.02, s * 0.6], [0.34 + s, 0.05, 0.07 + s * 0.6], 0.007, GOLD, 4);
        }
        return done(G, k);
      },
    },
    football: {
      label: 'Football',
      size: [0.24, 0.24, 0.24],
      build(o, G) {
        const k = new Kit();
        k.ball(0.23, 0.23, 0.23, 0, 0.115, 0, WHITE, { seg: 14 });
        for (const [x, y, z] of [
          [0, 1, 0],
          [0.89, 0.2, 0.4],
          [-0.3, 0.25, 0.92],
          [0.3, -0.5, 0.8],
          [-0.9, 0.3, -0.2],
        ])
          k.ball(0.075, 0.075, 0.075, x * 0.087, 0.115 + y * 0.087, z * 0.087, INK, { seg: 6 });
        return done(G, k);
      },
    },
    bulb: {
      label: 'Bulb',
      size: [0.1, 2.9, 0.1],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          b = new Kit();
        k.rod([0, 2.45, 0], [0, 3.1, 0], 0.008, INK, 4);
        k.cyl(0.025, 0.035, 0.08, 0, 2.38, 0, INK, { seg: 8 });
        b.ball(0.1, 0.13, 0.1, 0, 2.32, 0, '#fff0b8', { seg: 10 });
        G.add(b.mesh(glow, false), k.mesh(undefined, false));
        return {};
      },
    },
    /* ---- on the walls: these face the room, with their back at z = 0 ---- */
    // Plans for the startup, next to the school timetable.
    ideaWall: {
      label: 'Plans',
      size: [1.4, 0.75, 0.03],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          paper = (x, y, w, h, c, rz) => k.box(w, h, 0.006, x, y, 0.004 + chance(x, y) * 0.006, c, { r: 0, rz });
        paper(-0.48, 0.12, 0.42, 0.52, WHITE, 0.03); // timetable
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 5; j++)
            if (chance(i + 2, j) < 0.75)
              k.box(
                0.062,
                0.07,
                0.004,
                -0.635 + i * 0.076,
                0.19 + j * 0.082,
                0.013,
                ['#8ec3e6', '#ffb3a8', '#ffe27a', '#bfe6de'][(i * 3 + j) % 4],
                { r: 0, rz: 0.03 },
              );
        paper(0.02, 0.28, 0.4, 0.34, '#f3e6c4', -0.04);
        // three phone screens, drawn by hand
        for (let i = 0; i < 3; i++) {
          k.box(0.09, 0.19, 0.004, -0.1 + i * 0.12, 0.35 - i * 0.005, 0.014, INK, { r: 0, rz: -0.04 });
          k.box(0.075, 0.15, 0.004, -0.1 + i * 0.12, 0.37 - i * 0.005, 0.017, [CORAL, GOLD, '#2f9c95'][i], {
            r: 0,
            rz: -0.04,
          });
        }
        paper(0.5, 0.32, 0.36, 0.28, WHITE, 0.05); // a line that goes up
        [
          [0.37, 0.38, 0.45, 0.42],
          [0.45, 0.42, 0.52, 0.41],
          [0.52, 0.41, 0.63, 0.55],
        ].forEach(([a, b, c, d]) => k.rod([a, b, 0.016], [c, d, 0.016], 0.007, RED, 4));
        for (const [x, y, c, r] of [
          [-0.1, 0.14, '#ffe27a', 0.1],
          [0.04, 0.1, '#ffb3a8', -0.08],
          [0.19, 0.13, '#bfe6de', 0.05],
          [0.38, 0.15, '#ffe27a', -0.12],
          [0.54, 0.12, '#8ec3e6', 0.07],
        ])
          paper(x, y, 0.11, 0.11, c, r);
        k.rod([-0.3, 0.6, 0.022], [0.02, 0.6, 0.022], 0.004, RED, 3);
        k.rod([0.02, 0.6, 0.022], [0.5, 0.57, 0.022], 0.004, RED, 3);
        k.rod([0.02, 0.6, 0.022], [0.19, 0.22, 0.022], 0.004, RED, 3);
        return done(G, k);
      },
    },
    bookShelf: {
      label: 'Shelf',
      size: [1.4, 0.4, 0.24],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(1.4, 0.035, 0.24, 0, 0, 0.1, WOOD2, FLAT);
        for (const x of [-0.5, 0.5]) k.rod([x, 0, 0.18], [x, -0.15, 0], 0.012, INK, 5);
        row(k, -0.66, 0.035, 0.1, 9, 5);
        for (let i = 0; i < 3; i++) book(k, 0, 0.035 + i * 0.036, 0.1, [GOLD, GREEN, RED][i], Math.PI / 2 + i * 0.1);
        k.cyl(0.04, 0.05, 0.03, 0.27, 0.035, 0.1, INK); // the cup from primary school
        k.cyl(0.012, 0.012, 0.07, 0.27, 0.06, 0.1, GOLD);
        k.cyl(0.06, 0.025, 0.11, 0.27, 0.13, 0.1, GOLD);
        k.cyl(0.055, 0.05, 0.12, 0.52, 0.035, 0.1, RED); // a plant in a tomato tin
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4;
          k.ball(
            0.06,
            0.17,
            0.03,
            0.52 + Math.cos(a) * 0.05,
            0.23 + (i % 3) * 0.03,
            0.1 + Math.sin(a) * 0.05,
            i % 2 ? LEAF : LEAF2,
            { ry: -a, rz: 0.4 * Math.cos(a), seg: 7 },
          );
        }
        return done(G, k);
      },
    },
    pans: {
      label: 'Pans',
      size: [1.1, 0.7, 0.2],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(1.1, 0.03, 0.2, 0, 0.55, 0.08, WOOD2, FLAT);
        [RED, GOLD, GREEN, WHITE].forEach((c, i) => {
          k.cyl(0.048, 0.048, 0.13 + (i % 2) * 0.04, -0.45 + i * 0.13, 0.58, 0.08, c);
          k.cyl(0.05, 0.05, 0.015, -0.45 + i * 0.13, 0.71 + (i % 2) * 0.04, 0.08, INK);
        });
        k.cyl(0.13, 0.1, 0.12, 0.3, 0.58, 0.09, '#8ec3e6', { seg: 14 });
        k.cyl(0.13, 0.13, 0.03, -0.3, 0.2, 0.03, INK, { rx: Math.PI / 2, seg: 16 });
        k.rod([-0.3, 0.33, 0.03], [-0.3, 0.52, 0.03], 0.012, INK, 5);
        k.cyl(0.1, 0.1, 0.03, 0, 0.26, 0.03, STEEL, { rx: Math.PI / 2, seg: 16 });
        k.rod([0, 0.36, 0.03], [0, 0.52, 0.03], 0.01, STEEL, 5);
        k.rod([0.22, 0.2, 0.03], [0.22, 0.52, 0.03], 0.01, WOOD, 5);
        k.ball(0.08, 0.11, 0.03, 0.22, 0.17, 0.03, WOOD, { seg: 8 });
        k.box(0.2, 0.3, 0.012, 0.42, 0.2, 0.02, CORAL, { r: 0, rz: 0.04 }); // a cloth
        k.box(0.2, 0.03, 0.014, 0.42, 0.25, 0.021, WHITE, { r: 0, rz: 0.04 });
        return done(G, k);
      },
    },
    // Mum and Dad look down on the bed.
    family: {
      label: 'Family photo',
      size: [0.5, 0.42, 0.04],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(0.5, 0.42, 0.03, 0, 0, 0.015, GOLD, FLAT);
        k.box(0.43, 0.35, 0.006, 0, 0.035, 0.032, '#bfe0dc', FLAT);
        [
          [-0.11, '#6b3f2a', BLUE, 0.03],
          [0.11, '#8a5636', RED, 0],
          [0, '#7a4a30', WHITE, -0.03],
        ].forEach(([x, skin, top, up], i) => {
          k.ball(0.17, 0.17, 0.012, x, 0.125 + up, 0.038 + i * 0.002, top, { seg: 9 });
          k.ball(0.085, 0.1, 0.014, x, 0.23 + up, 0.04 + i * 0.002, skin, { seg: 9 });
          k.ball(0.095, 0.05, 0.016, x, 0.275 + up, 0.04 + i * 0.002, i === 1 ? GOLD : INK, { seg: 8 });
        });
        k.box(0.43, 0.035, 0.008, 0, 0.035, 0.046, '#6b8f5a', FLAT);
        return done(G, k);
      },
    },
    calendar: {
      label: 'Calendar',
      size: [0.36, 0.55, 0.02],
      flat: true,
      build(o, G) {
        const k = new Kit();
        k.box(0.36, 0.52, 0.01, 0, 0, 0.006, WHITE, FLAT);
        k.box(0.34, 0.22, 0.004, 0, 0.29, 0.012, '#f0a860', FLAT);
        k.ball(0.1, 0.1, 0.006, 0.06, 0.41, 0.016, '#ffe27a', { seg: 10 });
        k.box(0.34, 0.07, 0.004, 0, 0.29, 0.015, GREEN, FLAT);
        for (let i = 0; i < 28; i++)
          k.box(
            0.03,
            0.03,
            0.003,
            -0.135 + (i % 7) * 0.045,
            0.21 - Math.floor(i / 7) * 0.052,
            0.012,
            i % 7 > 4 ? CORAL : i < 9 ? '#b9b3a8' : '#6d6878',
            FLAT,
          );
        k.add(new THREE.TorusGeometry(0.035, 0.005, 4, 14), RED, 0.045, 0.12, 0.016);
        return done(G, k);
      },
    },
    clothes: {
      label: 'Clothes',
      size: [1.35, 1.2, 0.3],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          y = 0.98;
        k.rod([-0.66, y, 0.15], [0.66, y, 0.15], 0.014, STEEL, 6);
        for (const x of [-0.62, 0.62]) k.rod([x, y, 0.15], [x, y + 0.06, 0], 0.014, INK, 5);
        const shirt = (x, c, trim, len = 0.52, stripe) => {
          const ry = 0.5,
            at = (dx, dz = 0) => [
              x + dx * Math.cos(ry) + dz * Math.sin(ry),
              0.15 - dx * Math.sin(ry) + dz * Math.cos(ry),
            ],
            part = (w, h, d, dx, yy, dz, col, rz = 0) => {
              const [px, pz] = at(dx, dz);
              k.box(w, h, d, px, yy, pz, col, { r: Math.min(0.02, d / 3), ry, rz });
            };
          const [hx, hz] = at(0);
          k.rod([hx, y - 0.07, hz], [hx, y + 0.02, hz], 0.006, INK, 4);
          part(0.34, len, 0.06, 0, y - 0.09 - len, 0, c);
          part(0.13, 0.2, 0.055, -0.2, y - 0.3, 0, c, -0.35);
          part(0.13, 0.2, 0.055, 0.2, y - 0.3, 0, c, 0.35);
          part(0.13, 0.03, 0.065, 0, y - 0.11, 0, trim);
          if (stripe) part(0.345, 0.07, 0.064, 0, y - 0.36, 0, stripe);
        };
        shirt(-0.46, GREEN, RED, 0.5, GOLD); // football shirt
        shirt(-0.2, WHITE, BLUE, 0.52); // school shirt
        shirt(0.06, '#e2792f', BLUE, 0.6, '#ffd873'); // wax print
        shirt(0.32, '#35518f', CREAM, 0.5);
        shirt(0.52, '#8a8f98', INK, 0.54);
        k.cyl(0.13, 0.13, 0.08, -0.05, 1.14, 0.08, WOOD2, { seg: 14 }); // a hat on a nail
        k.cyl(0.19, 0.19, 0.012, -0.05, 1.14, 0.08, WOOD2, { seg: 14 });
        return done(G, k);
      },
    },
    hangingPlant: {
      label: 'Hanging plant',
      size: [0.4, 1.2, 0.4],
      flat: true,
      build(o, G) {
        const k = new Kit(),
          z = 0.2;
        k.rod([0, 1.15, 0], [0, 1.15, z], 0.01, INK, 5);
        for (const s of [-1, 1]) k.rod([0, 1.15, z], [s * 0.08, 0.72, z], 0.004, WHITE, 3);
        k.cyl(0.1, 0.07, 0.15, 0, 0.6, z, '#8ec3e6', { seg: 12 }); // the bottom of a water bottle
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            n = 3 + (i % 4);
          for (let j = 0; j < n; j++) {
            const r = 0.09 + Math.min(j, 1.5) * 0.035;
            k.ball(
              0.085,
              0.1,
              0.03,
              Math.cos(a) * r,
              0.78 - j * 0.105,
              z + Math.sin(a) * r,
              (i + j) % 2 ? LEAF : LEAF2,
              { ry: Math.PI / 2 - a, seg: 6 },
            );
          }
        }
        return done(G, k);
      },
    },
  };
});
