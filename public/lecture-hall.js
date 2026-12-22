// The big lecture hall of your university: its walls and floor, and its things. The plan is the school in interiors.js,
// and the outside is in campus.js. o.wall and o.trim are the colours of your university, see schools.js.
import * as THREE from 'three';
import { addItems, SEAT } from './art/art.js';
import { Surface, bricks, chance, mix, soft } from './surface.js';

const WALL = 2.7;
// The openings in the left wall, filled with pierced blocks: from z0 to z1. The board on the back wall: from x0 to x1.
const BAYS = [
    [0.7, 3.1],
    [3.5, 5.9],
    [6.3, 8.7],
  ],
  OPEN = { y0: 0.85, y1: 2.35 },
  BOARD = { x0: 2.7, x1: 8.1, y0: 0.88, y1: 2.12 };
const PLACE = 1.12; // how wide one place on a bench is, see interiors.js
let tools; // what art.js gives to addItems

// Red cement, polished every morning, with a line of terrazzo around it and a pale way where everybody walks.
function floor(o) {
  const s = new Surface(
      (u, v, lift) => [u, lift, o.d - v],
      (u, v) => soft(u, 1.2) * soft(o.d - v, 1.2),
    ),
    stone = [0xd8c9ae, 0x8d6a56, 0xf0e6d2, 0x5e4a42];
  s.sheet(0, 0, o.w, o.d, (i, j) => mix(0x9a4a38, 0xa85742, chance(i, j)), 0.001, 0.4);
  s.quad(0.95, 0, 1.35, o.d, 0xb98f78, 0.002);
  s.quad(0.95, o.d - 2.5, 9.6, o.d - 2.1, 0xb98f78, 0.002);
  for (const [u0, v0, u1, v1] of [
    [0, o.d - 0.32, o.w, o.d - 0.06],
    [0.06, 0, 0.32, o.d],
    [9.62, 0, 9.7, o.d],
  ]) {
    s.quad(u0, v0, u1, v1, 0xcdbb9d, 0.003);
    for (let i = 0; i < 90; i++) {
      const u = u0 + chance(i, u0 + 1) * (u1 - u0 - 0.04),
        v = v0 + chance(i, v1 + 2) * (v1 - v0 - 0.04),
        r = 0.025 + chance(i, 5) * 0.035;
      s.quad(u, v, Math.min(u1, u + r), v + r * 0.8, stone[i % 4], 0.005);
    }
  }
  return s.mesh();
}

// A diamond on a wall. w and h are half its width and height.
function diamond(s, u, v, w, h, color, lift) {
  const c = new THREE.Color(color);
  for (const [x, y] of [
    [u - w, v],
    [u, v - h],
    [u + w, v],
    [u - w, v],
    [u + w, v],
    [u, v + h],
  ])
    s.corner(x, y, lift, c);
}
// A painted band under the roof, after the woven cloth of the Grassfields: diamonds in diamonds, and small steps between.
function frieze(s, length, trim) {
  const y = 2.5,
    step = 0.46,
    n = Math.floor(length / step),
    from = (length - n * step) / 2;
  s.quad(0, y - 0.2, length, WALL, 0x22252f, 0.008);
  for (const v of [y - 0.2, y + 0.16]) s.quad(0, v, length, v + 0.025, 0xf2b233, 0.01);
  for (let i = 0; i < n; i++) {
    const u = from + (i + 0.5) * step;
    diamond(s, u, y, 0.19, 0.14, i % 2 ? trim : 0xf4efe6, 0.011);
    diamond(s, u, y, 0.125, 0.09, 0x22252f, 0.013);
    diamond(s, u, y, 0.07, 0.05, i % 2 ? 0xf2b233 : 0xc8392f, 0.015);
    for (const v of [y - 0.11, y + 0.08])
      s.quad(u + step / 2 - 0.03, v, u + step / 2 + 0.03, v + 0.03, 0xf4efe6, 0.011);
  }
}

// The back wall: bricks below, paint above, the band, and the long board with what the last lecturer left on it.
function backWall(o) {
  const s = new Surface(
      (u, v, lift) => [u, v, lift],
      (u, v) => soft(v, 0.7) * soft(u, 1.1),
    ),
    pale = mix(o.wall, 0xffffff, 0.35),
    chalk = mix(0x1f4a3c, 0xf4efe6, 0.8);
  bricks(s, 0, 0, o.w, 0.72, { colors: [o.trim, mix(o.trim, 0xe09a5e, 0.45)], mortar: mix(o.trim, 0x2a1410, 0.35) });
  s.sheet(0, 0.72, o.w, 2.3, (i, j) => mix(o.wall, pale, 0.4 + chance(i, j) * 0.25), 0, 0.42);
  s.quad(0, 0.71, o.w, 0.76, 0xf4efe6, 0.008);
  frieze(s, o.w, o.trim);
  const { x0, x1, y0, y1 } = BOARD,
    third = (x1 - x0) / 4;
  s.quad(x0 - 0.07, y0 - 0.07, x1 + 0.07, y1 + 0.07, 0x7d4a2a, 0.02);
  s.sheet(x0, y0, x1, y1, (i, j) => mix(0x1b4236, 0x25554a, chance(i, j)), 0.03, 0.3);
  for (const x of [x0 + third, x1 - third]) s.quad(x - 0.025, y0, x + 0.025, y1, 0x7d4a2a, 0.035);
  const line = (u0, v0, u1, v1) => s.quad(u0, v0, u1, v1, chalk, 0.034);
  // Left: a graph that goes up at last. Right: days counted in chalk, and half a table.
  line(x0 + 0.2, y0 + 0.2, x0 + 0.215, y1 - 0.2);
  line(x0 + 0.2, y0 + 0.2, x0 + 1.15, y0 + 0.215);
  for (let i = 0; i < 6; i++) {
    const h = [0.12, 0.2, 0.16, 0.3, 0.48, 0.68][i],
      u = x0 + 0.29 + i * 0.14;
    line(u, y0 + 0.2, u + 0.012, y0 + 0.2 + h);
    line(u, y0 + 0.2 + h, u + 0.09, y0 + 0.212 + h);
    line(u + 0.08, y0 + 0.2, u + 0.09, y0 + 0.2 + h);
  }
  const r = x1 - third + 0.18;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < (j === 2 ? 3 : 4); i++)
      line(r + i * 0.07, y1 - 0.36 - j * 0.26, r + i * 0.07 + 0.012, y1 - 0.2 - j * 0.26);
  for (let j = 0; j < 2; j++) line(r - 0.03, y1 - 0.285 - j * 0.26, r + 0.25, y1 - 0.273 - j * 0.26);
  for (let j = 0; j < 4; j++) line(r + 0.42, y0 + 0.2 + j * 0.2, r + 1, y0 + 0.21 + j * 0.2);
  for (let i = 0; i < 3; i++) line(r + 0.42 + i * 0.285, y0 + 0.2, r + 0.43 + i * 0.285, y0 + 0.81);
  return s.mesh();
}

// The left wall: brick piers between three big openings.
function sideWall(o) {
  const s = new Surface(
      (u, v, lift) => [lift, v, o.d - u],
      (u, v) => soft(v, 0.7) * soft(o.d - u, 1.1),
    ),
    holes = BAYS.map(([z0, z1]) => [o.d - z1, OPEN.y0, o.d - z0, OPEN.y1]);
  bricks(s, 0, 0, o.d, 2.3, {
    colors: [o.trim, mix(o.trim, 0xe09a5e, 0.45)],
    mortar: mix(o.trim, 0x2a1410, 0.35),
    holes,
  });
  frieze(s, o.d, o.trim);
  return s.mesh();
}

// Pierced blocks: every block is a frame with a cross in it. Air and light come through, the rain does not.
const CELL = 0.3;
const cells = ([z0, z1]) => {
  const nz = Math.round((z1 - z0) / CELL),
    ny = Math.round((OPEN.y1 - OPEN.y0) / CELL),
    out = [];
  for (let i = 0; i < nz; i++)
    for (let j = 0; j < ny; j++) out.push([z0 + (i + 0.5) * CELL, OPEN.y0 + (j + 0.5) * CELL]);
  return out;
};
function piercedWall(o, glass) {
  const g = new THREE.Group(),
    k = new tools.Kit(),
    sky = new tools.Kit(),
    clay = mix(o.wall, 0xfff4e0, 0.55),
    flat = { r: 0 },
    H = OPEN.y1 - OPEN.y0;
  for (const [z0, z1] of BAYS) {
    const zc = (z0 + z1) / 2;
    sky.box(0.01, H, z1 - z0, -0.17, OPEN.y0, zc, '#ffffff', flat);
    for (const y of [OPEN.y0 - 0.05, OPEN.y1]) k.box(0.3, 0.06, z1 - z0 + 0.12, -0.05, y, zc, '#f4efe6', flat);
    for (let z = z0; z < z1 + 0.01; z += CELL) k.box(0.12, H, 0.035, -0.06, OPEN.y0, z, clay, flat);
    for (let y = OPEN.y0 + CELL; y < OPEN.y1 - 0.01; y += CELL)
      k.box(0.12, 0.035, z1 - z0, -0.06, y - 0.017, zc, clay, flat);
    for (const [z, y] of cells([z0, z1]))
      for (const rx of [Math.PI / 4, -Math.PI / 4]) k.box(0.08, 0.03, 0.38, -0.06, y - 0.015, z, clay, { r: 0, rx });
  }
  g.add(k.mesh(), sky.mesh(glass, false));
  return g;
}
// The sun through the blocks, drawn on the floor: four small panes for every block.
function sunPattern() {
  const P = [],
    a = 0.105,
    b = 0.03;
  // Where the light of a point in the wall falls.
  const at = (z, y) => [y * 1.25 - 0.1, 0.008, z + y * 0.32];
  for (const bay of BAYS)
    for (const [z, y] of cells(bay))
      for (const [dz, dy] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        const far = [z + dz * a, y + dy * a],
          near = [z + dz * b, y + dy * b];
        P.push(
          ...at(...near),
          ...at(far[0] - dy * a * 0.7, far[1] - dz * a * 0.7),
          ...at(far[0] + dy * a * 0.7, far[1] + dz * a * 0.7),
        );
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  return new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xffb765,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
}

// The hall without its furniture. glass is the material of the sky behind the openings.
export function makeHall(o, low, glass) {
  const g = new THREE.Group(),
    light = sunPattern(),
    outside = new THREE.MeshLambertMaterial({ color: o.wall }),
    box = (w, h, d, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), outside);
      m.position.set(x, y, z);
      g.add(m);
    };
  g.add(floor(o), backWall(o), sideWall(o), piercedWall(o, glass), light);
  box(o.w + 0.2, WALL, 0.19, o.w / 2 - 0.1, WALL / 2, -0.1);
  // Behind the left wall, so that you never see through the bricks.
  box(0.03, OPEN.y0, o.d, -0.19, OPEN.y0 / 2, o.d / 2);
  box(0.19, WALL - OPEN.y1, o.d, -0.1, (WALL + OPEN.y1) / 2, o.d / 2);
  g.userData.light = (sun, dark) => (light.material.opacity = (1 - dark) * 0.34);
  g.traverse(m => m.isMesh && (m.userData.own = true));
  return g;
}

/* ---- the things in the hall ---- */
const WOOD = '#a8693c',
  WOOD2 = '#7d4a2a',
  INK = '#2c2a45',
  CREAM = '#fff4e6',
  WHITE = '#f7f4ee',
  RED = '#c8392f',
  GOLD = '#f2b233',
  BLUE = '#2b5fae',
  GREEN = '#2f8f55',
  STEEL = '#c7ccd8',
  FLAT = { r: 0 };

addItems(kit => {
  tools = kit;
  const { Kit } = kit,
    done = (G, k, info = {}) => (G.add(k.mesh()), info);
  return {
    // One long desk for three, with a shelf under it, and names cut into the wood by everybody who sat here before.
    lectureDesk: {
      label: 'Long desk',
      size: [3.4, 0.8, 0.46],
      build(o, G) {
        const k = new Kit(),
          top = 0.68;
        k.box(3.4, 0.05, 0.46, 0, top, 0, WOOD, { r: 0.015 });
        k.box(3.4, 0.03, 0.05, 0, top + 0.05, -0.2, WOOD2, FLAT);
        k.box(3.3, 0.42, 0.035, 0, 0.24, -0.2, WOOD, FLAT);
        for (const y of [0.36, 0.52]) k.box(3.3, 0.012, 0.037, 0, y, -0.2, WOOD2, FLAT);
        k.box(3.2, 0.025, 0.28, 0, 0.48, -0.04, WOOD2, FLAT);
        for (const x of [-1.62, -0.56, 0.56, 1.62]) k.box(0.06, top, 0.4, x, 0, 0, '#4a4f58', FLAT);
        for (let i = 0; i < 16; i++) {
          const x = -1.55 + chance(i, 1) * 3,
            z = -0.1 + chance(i, 2) * 0.26;
          k.box(0.05 + chance(i, 3) * 0.08, 0.002, 0.008, x, top + 0.05, z, WOOD2, { r: 0, ry: chance(i, 4) * 3 });
        }
        for (const [x, c] of [
          [-1.15, BLUE],
          [0.08, WHITE],
          [1.2, RED],
        ]) {
          k.box(0.2, 0.02, 0.27, x, top + 0.05, 0.05, c, { r: 0, ry: x * 0.12 });
          k.box(0.19, 0.012, 0.25, x + 0.2, top + 0.05, 0.05, WHITE, { r: 0, ry: x * 0.12 });
          k.rod([x + 0.16, top + 0.07, 0.0], [x + 0.25, top + 0.07, 0.1], 0.007, INK, 5);
        }
        k.cyl(0.035, 0.035, 0.17, -0.45, top + 0.05, -0.08, '#8ec3e6', { seg: 9 });
        k.cyl(0.018, 0.018, 0.03, -0.45, top + 0.22, -0.08, BLUE, { seg: 8 });
        k.ball(0.3, 0.32, 0.2, -1.3, 0.16, 0.08, GREEN, { n: 3 }); // a bag between the feet
        return done(G, k);
      },
    },
    // One place on a long bench. Side by side they make one bench.
    lectureBench: {
      label: 'Bench',
      size: [1.12, 0.62, 0.36],
      build(o, G) {
        const k = new Kit();
        k.box(PLACE, 0.045, 0.32, 0, SEAT - 0.045, 0, WOOD, FLAT);
        k.box(PLACE, 0.14, 0.03, 0, 0.5, -0.19, WOOD, { r: 0, rx: -0.1 });
        for (const x of [-0.5, 0.5]) {
          k.box(0.05, SEAT - 0.045, 0.26, x, 0, 0, '#4a4f58', FLAT);
          k.box(0.05, 0.62, 0.035, x, 0, -0.165, '#4a4f58', FLAT);
        }
        return done(G, k, {
          spots: { sit: { at: [0, 0, 0], turn: 0, from: [0, 0, -0.55], play: 'sit', seated: true } },
        });
      },
    },
    // The table of the lecturer: the register, chalk, a pile of scripts with red ink, and a flask of coffee.
    lecturerDesk: {
      label: 'The table of the lecturer',
      size: [1.7, 0.95, 0.65],
      build(o, G) {
        const k = new Kit(),
          top = 0.76;
        k.box(1.7, 0.05, 0.65, 0, top, 0, WOOD2, { r: 0.012 });
        k.box(1.6, 0.5, 0.04, 0, top - 0.5, 0.26, WOOD, FLAT);
        for (const x of [-0.5, 0, 0.5]) k.box(0.42, 0.36, 0.02, x, top - 0.43, 0.285, '#b87a48', { r: 0.006 });
        for (const x of [-0.78, 0.78]) k.box(0.07, top, 0.55, x, 0, 0, WOOD2, FLAT);
        k.box(0.46, 0.02, 0.34, 0.1, top + 0.05, 0.03, GREEN, { r: 0, ry: 0.08 }); // the register, open
        k.box(0.43, 0.012, 0.31, 0.1, top + 0.07, 0.03, WHITE, { r: 0, ry: 0.08 });
        for (let i = 0; i < 7; i++)
          k.box(0.16, 0.003, 0.008, 0, top + 0.082, -0.07 + i * 0.033, i % 3 ? BLUE : RED, FLAT);
        for (let i = 0; i < 9; i++)
          k.box(0.22, 0.014, 0.3, -0.52, top + 0.05 + i * 0.014, 0, i % 4 ? WHITE : CREAM, {
            r: 0,
            ry: (chance(i) - 0.5) * 0.3,
          });
        k.box(0.09, 0.004, 0.02, -0.5, top + 0.178, -0.06, RED, { r: 0, ry: 0.5 });
        k.cyl(0.055, 0.06, 0.24, 0.62, top + 0.05, -0.12, RED, { seg: 12 });
        k.cyl(0.04, 0.045, 0.06, 0.62, top + 0.29, -0.12, STEEL, { seg: 12 });
        for (let i = 0; i < 4; i++)
          k.cyl(0.011, 0.011, 0.07, 0.5 + i * 0.035, top + 0.05, 0.16, i === 2 ? GOLD : WHITE, { seg: 6 });
        return done(G, k);
      },
    },
    // Where you pay: iron bars, a hole for the money, and a queue number that never moves.
    feesWindow: {
      label: 'Fees',
      size: [2.3, 1.9, 0.6],
      build(o, G) {
        const k = new Kit(),
          iron = '#39323a';
        k.box(2.3, 0.88, 0.5, 0, 0, 0, '#5b2f77', { r: 0.01 });
        k.box(2.2, 0.06, 0.02, 0, 0.62, 0.255, GOLD, FLAT);
        for (const x of [-0.75, 0, 0.75]) k.box(0.62, 0.42, 0.02, x, 0.12, 0.25, '#74459a', { r: 0.006 });
        k.box(2.42, 0.06, 0.64, 0, 0.88, 0, WHITE, { r: 0.012 });
        for (const x of [-1.15, 1.15]) k.box(0.09, 1, 0.09, x, 0.94, 0, WOOD2, FLAT);
        k.box(2.4, 0.09, 0.12, 0, 1.9, 0, WOOD2, FLAT);
        k.box(2.2, 0.025, 0.025, 0, 1.2, 0, iron, FLAT);
        for (let i = 1; i < 15; i++) {
          const x = -1.15 + i * 0.153,
            low = Math.abs(x) < 0.32 ? 1.2 : 0.94; // the hole in the middle
          k.box(0.018, 1.9 - low, 0.018, x, low, 0, iron, FLAT);
        }
        k.box(0.34, 0.025, 0.26, -0.7, 0.94, -0.12, BLUE, FLAT);
        k.box(0.3, 0.015, 0.23, -0.7, 0.965, -0.12, WHITE, FLAT);
        k.box(0.3, 0.12, 0.22, 0.7, 0.94, -0.14, '#4a4f58', { r: 0.01 });
        for (let i = 0; i < 3; i++)
          k.box(0.13, 0.012, 0.07, 0.05 + i * 0.03, 0.94 + i * 0.012, 0.1, i % 2 ? '#8fb98f' : GOLD, {
            r: 0,
            ry: i * 0.2,
          });
        k.box(0.22, 0.2, 0.015, -0.72, 1.45, 0.02, WHITE, FLAT);
        k.box(0.03, 0.11, 0.004, -0.72, 1.495, 0.03, RED, FLAT);
        return done(G, k);
      },
    },
    // Half of university is photocopies.
    copier: {
      label: 'Photocopier',
      size: [0.8, 1.1, 0.6],
      build(o, G) {
        const k = new Kit();
        k.box(0.74, 0.72, 0.56, 0, 0.04, 0, '#dfe1e0', { r: 0.03 });
        k.box(0.78, 0.12, 0.6, 0, 0.76, 0, '#5a626c', { r: 0.02 });
        k.box(0.74, 0.07, 0.5, 0, 0.88, -0.03, '#e9ebea', { r: 0.02 });
        for (const y of [0.12, 0.3]) {
          k.box(0.62, 0.15, 0.02, 0, y, 0.28, '#c4c9ca', { r: 0.006 });
          k.box(0.18, 0.025, 0.03, 0, y + 0.09, 0.29, '#5a626c', FLAT);
        }
        k.box(0.5, 0.025, 0.012, -0.05, 0.62, 0.285, INK, FLAT);
        k.box(0.32, 0.012, 0.2, -0.05, 0.6, 0.36, WHITE, { r: 0, rx: 0.2 });
        k.box(0.12, 0.012, 0.07, 0.27, 0.885, 0.24, GREEN, FLAT);
        for (let i = 0; i < 12; i++)
          k.box(0.22, 0.014, 0.3, -0.18, 0.95 + i * 0.014, -0.04, i % 5 ? WHITE : '#f4d58a', {
            r: 0,
            ry: (chance(i, 9) - 0.5) * 0.25,
          });
        return done(G, k);
      },
    },
    // Lists of marks, a lost phone, a party, a room for rent. Hangs on a wall.
    noticeBoard: {
      label: 'Notice board',
      size: [1.5, 0.95, 0.06],
      build(o, G) {
        const k = new Kit();
        k.box(1.5, 0.95, 0.04, 0, 0.1, -0.02, WOOD2, FLAT);
        k.box(1.4, 0.85, 0.02, 0, 0.15, 0.01, '#c99a5f', FLAT);
        const papers = [WHITE, '#f4d58a', WHITE, '#a9d3e8', CREAM, '#f3b2a6', WHITE, '#bfe0b8'];
        papers.forEach((c, i) => {
          const x = -0.52 + (i % 4) * 0.35,
            y = 0.6 - Math.floor(i / 4) * 0.4,
            h = 0.26 + chance(i, 7) * 0.08,
            rz = (chance(i, 8) - 0.5) * 0.18;
          k.box(0.24, h, 0.006, x, y, 0.024, c, { r: 0, rz });
          for (let j = 0; j < 4; j++)
            k.box(0.16 - (j % 2) * 0.05, 0.012, 0.003, x, y + 0.06 + j * 0.05, 0.029, i % 3 ? INK : RED, { r: 0, rz });
          k.ball(0.03, 0.03, 0.02, x, y + h - 0.02, 0.034, [RED, BLUE, GOLD][i % 3], { seg: 6 });
        });
        return done(G, k);
      },
    },
    hallClock: {
      label: 'Clock',
      size: [0.36, 0.36, 0.05],
      build(o, G) {
        const k = new Kit(),
          turn = { rx: Math.PI / 2, seg: 20 };
        k.cyl(0.19, 0.19, 0.05, 0, -0.025, 0.02, INK, turn);
        k.cyl(0.165, 0.165, 0.054, 0, -0.027, 0.022, WHITE, turn);
        k.box(0.014, 0.12, 0.006, 0, 0, 0.052, INK, FLAT);
        k.box(0.09, 0.014, 0.006, 0.04, -0.007, 0.052, RED, FLAT);
        return done(G, k);
      },
    },
    // It turns, but only for the front row.
    ceilingFan: {
      label: 'Ceiling fan',
      size: [1.5, 2.7, 1.5],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.016, 0.016, 0.35, 0, 2.42, 0, '#5a626c', { seg: 6 });
        k.cyl(0.1, 0.12, 0.1, 0, 2.34, 0, '#5a626c', { seg: 14 });
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + 0.4;
          k.box(0.62, 0.012, 0.12, Math.cos(a) * 0.4, 2.38, -Math.sin(a) * 0.4, '#b98a5a', { r: 0, ry: a });
        }
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
    // A plastic barrel with a tap and one cup for everybody.
    waterTank: {
      label: 'Drinking water',
      size: [0.5, 1.1, 0.5],
      build(o, G) {
        const k = new Kit();
        for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) k.box(0.05, 0.42, 0.05, x, 0, z, WOOD2, FLAT);
        k.box(0.48, 0.04, 0.48, 0, 0.42, 0, WOOD, FLAT);
        k.cyl(0.21, 0.19, 0.48, 0, 0.46, 0, BLUE, { seg: 16 });
        for (const y of [0.58, 0.8]) k.cyl(0.216, 0.216, 0.025, 0, y, 0, '#4d86d6', { seg: 16 });
        k.cyl(0.2, 0.22, 0.05, 0, 0.94, 0, WHITE, { seg: 16 });
        k.box(0.03, 0.03, 0.1, 0, 0.53, 0.23, STEEL, FLAT);
        k.cyl(0.04, 0.032, 0.08, 0.12, 0.99, 0.03, RED, { seg: 10 });
        return done(G, k);
      },
    },
  };
});
