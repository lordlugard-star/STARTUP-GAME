// The town outside the office. To make it look like a different place, change
// THEME (colours), PLACES (names, buildings) and PEOPLE. Nothing else needs to know.
import * as THREE from 'three';

export const THEME = {
  grass: 0x8cc774,
  grassDark: 0x7ab865,
  road: 0x4a5262,
  line: 0xf4efe6,
  pavement: 0xd9d2c5,
  kerb: 0xb9b1a3,
  path: 0xe6d3ae,
  trunk: 0x8a5a34,
  leaves: [0x3f9a56, 0x57b86c, 0x2f8f6b, 0x86b944],
  water: 0x5cc0dd,
  lamp: 0x2a2f3a,
  skyline: [0xe9a58c, 0x9cc5c9, 0xf0cf8e, 0xb7b3dc, 0xdfe3e0, 0xd98f7e],
  cars: [0xe8492f, 0x3b62c4, 0xffc83d],
};
// Where a home is. back: what stands behind the street. Colours here replace the ones in THEME.
export const AREAS = {
  quartier: { name: 'the quartier', back: 'low', road: 0x5d5148, pavement: 0xddc7a0 },
  centre: { name: 'the centre', back: 'tall' },
  gra: { name: 'the GRA', back: 'villas', grass: 0x79c267, road: 0x565f6e, pavement: 0xe9e4d8, path: 0xf1ece0 },
};
// x is the middle of the building. Fronts face the street. sells = what you can do there (see ACTIONS in sim.js).
export const PLACES = {
  bank: { label: 'Investor house', x: -26, w: 8, h: 6.4, color: 0xf1e7d3, trim: 0x2b4a7d, style: 'columns' },
  gear: { label: 'Gear shop', x: -36, w: 8, h: 4.2, color: 0x3f7fc4, trim: 0xffc83d, style: 'awning' },
  school: { label: 'School', x: -16.5, w: 9, h: 5.4, color: 0xf4efe6, trim: 0x13807b, style: 'school' },
  cafe: { label: 'Corner café', x: -6.8, w: 8, h: 3.6, color: 0xf4b860, trim: 0xe8492f, style: 'awning' },
  hub: { label: 'Founders hub', x: 21.5, w: 8, h: 3.8, color: 0x13807b, trim: 0xffc83d, style: 'glass' },
  chantier: { label: 'Chantier', x: 31, w: 8, h: 3.6, color: 0xb9b1a3, trim: 0xf2b134, style: 'site' },
  gamehouse: { label: 'Game house', x: 51.5, w: 9, h: 4.6, color: 0x3b2a4a, trim: 0xff5fa2, style: 'neon' },
  agent: { label: 'House agent', x: 41, w: 7.5, h: 5, color: 0xe58a74, trim: 0xffffff, style: 'awning' },
  park: { label: 'Park', bench: [7, 23.2] },
};
export const PEOPLE = [
  // These are the people you sell to. Their words are in story.js.
  {
    name: 'Ma Solange',
    shirt: 0xe8492f,
    trousers: 0x8a4fbf,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'bun',
    top: 'jumper',
    build: 'broad',
  },
  {
    name: 'Chef Talla',
    shirt: 0xffc83d,
    trousers: 0x4b3b32,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'fade',
    beard: true,
    top: 'shirt',
  },
  { name: 'Junior', shirt: 0x3b62c4, skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'afro', top: 'tee', build: 'slim' },
  {
    name: 'Kevin',
    shirt: 0x13807b,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'locs',
    top: 'hoodie',
    glasses: 0x22303a,
  },
  {
    name: 'Tantine Rose',
    shirt: 0xf08fb0,
    trousers: 0xe8492f,
    skin: 0x4a2c1a,
    hair: 0x1d1512,
    hairStyle: 'hijab',
    build: 'broad',
  },
  { name: 'Grace', shirt: 0xf4efe6, skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'bob', top: 'blazer', under: 0x13807b },
];
export const BOUNDS = { x0: -42, x1: 57, z0: -4, z1: 35 };
export const LOT = 14,
  FRONT = 10.2,
  STREET = { walk1: [10.4, 13], road: [13, 18.4], walk2: [18.4, 21] };
const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let rnd = dice(77);

// Collects coloured shapes and joins them into one, which keeps weak graphics chips happy.
class Kit {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
  }
  add(geo, color, x, y, z, ry = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.rotateY(ry).translate(x, y, z);
    g.computeVertexNormals();
    const c = new THREE.Color(color);
    for (const v of g.attributes.position.array) this.p.push(v);
    for (const v of g.attributes.normal.array) this.n.push(v);
    for (let i = 0; i < g.attributes.position.count; i++) this.c.push(c.r, c.g, c.b);
    return this;
  }
  box(w, h, d, c, x, y, z, ry) {
    return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry);
  }
  flat(x0, z0, x1, z1, c, y) {
    return this.add(
      new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2),
      c,
      (x0 + x1) / 2,
      y,
      (z0 + z1) / 2,
    );
  }
  cyl(r1, r2, h, c, x, y, z, n = 8) {
    return this.add(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y + h / 2, z);
  }
  blob(r, c, x, y, z) {
    return this.add(new THREE.IcosahedronGeometry(r, 1), c, x, y, z, rnd() * 3);
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ].forEach(([k, v]) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)));
    return new THREE.Mesh(g, mat);
  }
}

// The chantier: a house half finished, with sand, blocks and a wheelbarrow in front.
function buildSite(k, p, zc, z1) {
  const G = p.color,
    x0 = p.x - p.w / 2,
    wood = 0xc98a4b;
  k.box(p.w, 0.2, 6.6, 0xcfc8b8, p.x, 0, zc);
  for (const cx of [0.3, 2.8, 5.2, 7.7])
    for (const z of [zc - 3, zc + 2.6]) {
      k.box(0.32, 2.6, 0.32, G, x0 + cx, 0.2, z);
      for (const s of [-0.08, 0.08]) k.box(0.04, 0.7, 0.04, 0x8f3b2c, x0 + cx + s, 2.8, z);
    }
  k.box(p.w - 0.3, 2.2, 0.25, G, p.x, 0.2, zc - 3)
    .box(0.25, 1.5, 5.6, G, x0 + 0.3, 0.2, zc - 0.2)
    .box(2.3, 1.1, 0.25, G, x0 + 1.55, 0.2, zc + 2.6)
    .box(1.2, 0.6, 0.25, G, x0 + 6.6, 0.2, zc + 2.6);
  k.box(p.w, 0.1, 0.5, wood, p.x, 1.9, zc - 2.5);
  for (const s of [-3, 0, 3]) k.box(0.08, 1.9, 0.08, wood, p.x + s, 0.2, zc - 2.3); // scaffold
  for (let i = 0; i < 12; i++)
    k.box(
      0.5,
      0.24,
      0.28,
      i % 3 ? 0xa9a294 : 0xb9b1a3,
      x0 + 5 + (i % 4) * 0.54,
      0.2 + Math.floor(i / 4) * 0.25,
      zc + 1.4,
    ); // blocks
  k.cyl(0.05, 1, 0.8, 0xe6c98a, x0 + 1.5, 0.2, zc + 1.2, 9); // sand
  k.box(0.7, 0.3, 0.5, p.trim, x0 + 3.3, 0.5, z1 - 0.8)
    .cyl(0.16, 0.16, 0.1, 0x22272f, x0 + 2.8, 0.2, z1 - 0.8)
    .box(0.7, 0.05, 0.05, wood, x0 + 3.9, 0.65, z1 - 1)
    .box(0.7, 0.05, 0.05, wood, x0 + 3.9, 0.65, z1 - 0.6); // wheelbarrow
}

// What you see behind the street and at its two ends. Only for the view.
function behind(k, windows, T, kind) {
  const roof = [0x9aa3a8, 0xa5583f, 0x7d8a90],
    house = (x, w, h, z, d) => {
      const c = T.skyline[Math.floor(rnd() * 6)];
      if (kind === 'low') {
        // small houses with tin roofs, a water tank here and there
        k.box(w, h, d, c, x, 0, z - d / 2).box(
          w + 0.8,
          0.16,
          d + 0.8,
          roof[Math.floor(rnd() * 3)],
          x,
          h,
          z - d / 2 + 0.2,
        );
        if (rnd() < 0.4)
          k.cyl(0.6, 0.6, 1, 0x2b4a7d, x + w * 0.2, h + 0.9, z - 2).box(
            0.9,
            0.8,
            0.9,
            0x6b7a82,
            x + w * 0.2,
            h + 0.1,
            z - 2,
          );
      } else if (kind === 'villas') {
        const white = rnd() < 0.6 ? 0xfbf7ee : 0xf0dfc4;
        k.box(w, h, d, white, x, 0, z - d / 2).box(w * 0.5, 2.6, 0.5, white, x, 0, z + 0.4);
        k.add(new THREE.ConeGeometry(w * 0.78, 2.2, 4).rotateY(Math.PI / 4), 0x9c4a34, x, h + 1.1, z - d / 2);
      } else k.box(w, h, d, c, x, 0, z - d / 2).box(w + 0.3, 0.3, d + 0.3, 0xf4efe6, x, h, z - d / 2);
      windows(x, z + 0.02, w, h, 1);
    };
  let x = -56;
  while (x < 76) {
    const w = kind === 'villas' ? 9 + rnd() * 3 : kind === 'low' ? 5 + rnd() * 3 : 6 + rnd() * 5,
      h = kind === 'villas' ? 4.4 + rnd() * 1.4 : kind === 'low' ? 3 + rnd() * 1.6 : 7 + rnd() * 11,
      z = -9 - rnd() * 4;
    house(x + w / 2, w, h, z, 8);
    x += w + 1 + rnd() * 3;
    if (kind === 'villas') {
      palm(k, x + 0.6, z + 1.5, 1.3);
      x += 3;
    }
  }
  if (kind === 'villas') for (let i = -56; i < 76; i += 4) k.box(3.9, 1.1, 0.5, 0x2f7d4f, i, 0, -4.6);
  for (const [x, w, h] of [
    [-48, 9, 6],
    [63, 9, 6],
    [74, 9, 10],
  ])
    house(x, w, kind === 'low' ? h * 0.6 : kind === 'villas' ? 4.8 : h, 9, 8);
}
function palm(k, x, z, s = 1) {
  k.cyl(0.1 * s, 0.17 * s, 2.7 * s, 0x9a7449, x, 0, z, 6);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2,
      leaf = new THREE.BoxGeometry(1.25 * s, 0.05, 0.3 * s).translate(0.6 * s, 0, 0).rotateZ(-0.42);
    k.add(leaf, i % 2 ? 0x3f9a56 : 0x2f8f6b, x, 2.72 * s, z, a);
  }
}

export function buildTown(low, area = 'centre') {
  rnd = dice(77); // the same town every time
  const A = AREAS[area],
    T = { ...THEME, ...A },
    k = new Kit(),
    glass = new Kit(),
    ground = new Kit(),
    blocks = [],
    places = {};
  const block = (x0, z0, x1, z1) => blocks.push([x0, z0, x1, z1]);
  ground.flat(-110, -90, 120, 110, T.grass, -0.05);
  for (let i = 0; i < 26; i++) {
    const x = -30 + rnd() * 70,
      z = 22 + rnd() * 30,
      r = 1 + rnd() * 2;
    ground.add(new THREE.CircleGeometry(r, 9).rotateX(-Math.PI / 2), T.grassDark, x, -0.045, z);
  }
  ground
    .flat(-110, STREET.walk1[0], 120, STREET.walk1[1], T.pavement, -0.012)
    .flat(-110, STREET.road[0], 120, STREET.road[1], T.road, -0.03)
    .flat(-110, STREET.walk2[0], 120, STREET.walk2[1], T.pavement, -0.012);
  ground
    .flat(-110, 12.86, 120, 13, T.kerb, -0.008)
    .flat(-110, 18.4, 120, 18.54, T.kerb, -0.008)
    .flat(-110, -3, 120, 10.4, 0xcfc8b8, -0.04);
  for (let x = -60; x < 70; x += 3) ground.flat(x, 15.63, x + 1.5, 15.77, T.line, -0.024);
  for (const cx of [2.5, -11.5, 26])
    for (let z = 13.3; z < 18.2; z += 0.8) ground.flat(cx - 1, z, cx + 1, z + 0.42, T.line, -0.02);
  ground.flat(0, 7, LOT, 10.4, T.grass, -0.035); // front garden

  const windows = (x, z, w, h, from) => {
    const n = Math.max(2, Math.round(w / 1.7));
    for (let y = from; y < h - 1; y += 1.7)
      for (let i = 0; i < n; i++) {
        const wx = x - w / 2 + ((i + 0.5) * w) / n;
        k.box(0.95, 1.1, 0.06, 0xffffff, wx, y, z);
        glass.box(0.8, 0.95, 0.08, 0xffffff, wx, y + 0.075, z);
      }
  };
  for (const [id, p] of Object.entries(PLACES)) {
    if (!p.w) continue;
    const z1 = 9.4,
      d = 7.4,
      zc = z1 - d / 2,
      f = z1 + 0.02;
    const spot = new THREE.Vector3(p.x, 0, 10.9),
      foot = new THREE.Box3(
        new THREE.Vector3(p.x - p.w / 2, 0, z1 - d),
        new THREE.Vector3(p.x + p.w / 2, p.h, z1 + 0.6),
      );
    places[id] = { id, label: p.label, x: p.x, z: z1, top: p.h, spot, foot };
    if (p.style === 'site') {
      buildSite(k, p, zc, z1);
      continue;
    }
    k.box(p.w, p.h, d, p.color, p.x, 0, zc)
      .box(p.w + 0.3, 0.25, d + 0.3, p.trim, p.x, p.h, zc)
      .box(p.w + 0.1, 0.3, d + 0.1, p.trim, p.x, 0, zc);
    k.box(1.4, 0.5, 1, 0xb9c4cc, p.x + p.w * 0.25, p.h + 0.25, zc - 1); // roof box
    k.box(1.3, 2.3, 0.12, 0xffffff, p.x, 0, f).box(
      1.06,
      2.14,
      0.16,
      p.trim === 0xffffff ? 0x13807b : p.trim,
      p.x,
      0,
      f,
    );
    glass.box(0.7, 1, 0.2, 0xffffff, p.x, 0.95, f);
    for (const s of [-1, 1]) {
      const wx = p.x + s * (p.w / 4 + 0.35);
      k.box(p.w / 2 - 1.5, 1.5, 0.08, 0xffffff, wx, 0.65, f);
      glass.box(p.w / 2 - 1.7, 1.3, 0.12, 0xffffff, wx, 0.75, f);
    }
    if (p.style === 'awning')
      for (let i = 0; i < 10; i++)
        k.box(p.w / 10, 0.14, 1, i % 2 ? 0xffffff : p.trim, p.x - p.w / 2 + ((i + 0.5) * p.w) / 10, 2.45, z1 + 0.5);
    if (p.style === 'columns') {
      for (const c of [-3, -1.2, 1.2, 3]) k.cyl(0.2, 0.24, 3.6, 0xffffff, p.x + c, 0.1, z1 + 0.65);
      k.box(p.w, 0.5, 1.3, p.trim, p.x, 3.7, z1 + 0.5);
    }
    if (p.style === 'neon') {
      // the game house: bright stripes and a giant ball on the roof
      for (const [y, c] of [
        [2.75, 0xff5fa2],
        [3.05, 0x4fd8ff],
        [3.35, 0xffc83d],
      ])
        glass.box(p.w - 0.6, 0.12, 0.1, c, p.x, y, f);
      k.blob(0.8, 0x15191d, p.x, p.h + 1, zc + 2).add(
        new THREE.CircleGeometry(0.4, 16),
        0xffffff,
        p.x,
        p.h + 1,
        zc + 2.82,
      );
    }
    if (p.style === 'glass') {
      glass.box(p.w - 0.8, 0.8, 0.1, 0xffffff, p.x, 2.7, f);
      k.box(0.12, 1.8, 0.12, 0xffffff, p.x - 2, p.h + 0.2, zc).box(1.1, 0.6, 0.06, p.trim, p.x - 1.45, p.h + 1.4, zc);
    }
    if (p.h > 4) windows(p.x, f, p.w, p.h, 4 - (p.style === 'columns' ? -0.4 : 0.75));
    if (p.style === 'school') {
      // a flag on the roof and a bell over the door
      const fx = p.x - p.w / 2 + 1;
      k.cyl(0.05, 0.05, 2.6, 0xffffff, fx, p.h, z1 - 0.6, 6);
      [0x13807b, 0xe8492f, 0xffc83d].forEach((c, i) =>
        k.box(0.42, 0.8, 0.04, c, fx + 0.26 + i * 0.42, p.h + 1.7, z1 - 0.6),
      );
      k.box(2.2, 0.16, 1.2, p.trim, p.x, 2.6, z1 + 0.5).cyl(0.08, 0.22, 0.3, 0xf2b134, p.x, 2.95, z1 + 0.12);
    }
  }
  // Café tables
  for (const x of [-9.4, -4.4]) {
    k.cyl(0.4, 0.4, 0.05, 0xffffff, x, 0.7, 11.1)
      .cyl(0.04, 0.04, 0.7, T.lamp, x, 0, 11.1)
      .cyl(1, 0.05, 0.35, 0xe8492f, x, 2, 11.1)
      .cyl(0.03, 0.03, 1.4, 0xffffff, x, 0.7, 11.1);
    block(x - 0.5, 10.6, x + 0.5, 11.6);
  }
  behind(k, windows, T, A.back);
  // Trees
  const tree = (x, z, s = 1, solid = true) => {
    const c = T.leaves[Math.floor(rnd() * 4)];
    k.cyl(0.12 * s, 0.18 * s, 1.2 * s, T.trunk, x, 0, z, 6)
      .blob(0.85 * s, c, x, 1.75 * s, z)
      .blob(0.6 * s, c, x + 0.45 * s, 1.45 * s, z + 0.2 * s)
      .blob(0.55 * s, c, x - 0.35 * s, 2.25 * s, z - 0.1 * s);
    if (solid) block(x - 0.35, z - 0.35, x + 0.35, z + 0.35);
  };
  for (let i = 0; i < 24; i++) {
    const x = -30 + rnd() * 69,
      z = 25 + rnd() * 10;
    if (Math.hypot(x + 14, z - 28.5) < 6 || Math.hypot(x - 22, z - 27) < 4.5 || (x > -3 && x < 18 && z < 31)) continue;
    tree(x, z, 0.8 + rnd() * 0.7);
  }
  for (let i = 0; i < 30; i++) tree(-60 + rnd() * 130, 38 + rnd() * 22, 1 + rnd() * 0.8, false);
  for (const x of [15.6, -1.4, -11.7, 26.4]) A.back === 'villas' ? palm(k, x, 9.3) : tree(x, 9.3, 0.75);
  if (A.back === 'villas') {
    // hedges and flowers around your garden
    for (const x of [-0.6, 14.5]) k.box(0.5, 0.8, 9, 0x2f7d4f, x, 0, 5);
    for (let i = 0; i < 7; i++) k.blob(0.16, [0xe8492f, 0xffc83d, 0xf08fb0][i % 3], 3.4 + i * 1.15, 0.14, 9.95);
    for (let x = -36; x < 56; x += 11) palm(k, x, 22.4, 1.1);
  }
  // Pond, fountain, paths
  ground
    .add(new THREE.CircleGeometry(4.6, 22).rotateX(-Math.PI / 2), T.path, -14, -0.04, 28.5)
    .add(new THREE.CircleGeometry(4, 22).rotateX(-Math.PI / 2), T.water, -14, -0.03, 28.5);
  block(-17.4, 25.1, -10.6, 31.9);
  for (const [x, z, r] of [
    [-12, 27, 0.4],
    [-15.5, 30, 0.5],
    [-13, 30.4, 0.35],
  ])
    k.cyl(r, r, 0.03, 0x57b86c, x, -0.02, z, 9);
  ground
    .add(new THREE.CircleGeometry(4.2, 24).rotateX(-Math.PI / 2), T.path, 22, -0.035, 27)
    .flat(20.6, 21, 23.4, 24, T.path, -0.036)
    .flat(5.6, 21, 8.4, 24.5, T.path, -0.036)
    .flat(-9, 23.7, 18.5, 24.8, T.path, -0.037);
  k.cyl(1.7, 1.8, 0.5, 0xf4efe6, 22, 0, 27, 14)
    .cyl(1.45, 1.45, 0.06, T.water, 22, 0.47, 27, 14)
    .cyl(0.2, 0.3, 1.3, 0xf4efe6, 22, 0.4, 27)
    .cyl(0.75, 0.3, 0.2, 0xf4efe6, 22, 1.6, 27, 12);
  block(20.1, 25.1, 23.9, 28.9);
  const bench = (x, z) => {
    k.box(1.7, 0.07, 0.5, 0xc98a4b, x, 0.34, z)
      .box(1.7, 0.4, 0.07, 0xc98a4b, x, 0.5, z - 0.27)
      .box(0.08, 0.34, 0.45, T.lamp, x - 0.7, 0, z)
      .box(0.08, 0.34, 0.45, T.lamp, x + 0.7, 0, z);
    block(x - 0.9, z - 0.35, x + 0.9, z + 0.3);
  };
  const [px, pz] = PLACES.park.bench;
  bench(px, pz);
  bench(px + 6, pz);
  bench(px - 7, pz);
  bench(18.4, 23.2);
  places.park = {
    id: 'park',
    label: PLACES.park.label,
    x: px,
    z: pz,
    top: 2.4,
    spot: new THREE.Vector3(px, 0, pz + 0.75),
    rest: new THREE.Vector3(px + 0.3, 0, pz + 0.02),
    turn: 0,
    foot: new THREE.Box3(new THREE.Vector3(px - 0.9, 0, pz - 0.4), new THREE.Vector3(px + 0.9, 1, pz + 0.4)),
  };
  // Street lamps, post box, bins
  const bulbs = [];
  for (let x = -38; x < 57; x += 8.5)
    for (const z of [12.6, 18.8]) {
      k.cyl(0.05, 0.08, 3, T.lamp, x, 0, z, 6).box(0.5, 0.08, 0.18, T.lamp, x, 3, z);
      bulbs.push([x, z]);
      block(x - 0.12, z - 0.12, x + 0.12, z + 0.12);
    }
  const lampKit = new Kit();
  bulbs.forEach(([x, z]) => lampKit.blob(0.17, 0xffffff, x, 2.9, z));
  k.box(0.45, 1, 0.4, 0xe8492f, 16, 0, 11.2).box(0.3, 0.06, 0.02, T.lamp, 16, 0.75, 11.41);
  block(15.7, 10.9, 16.3, 11.5);

  const paint = new THREE.MeshLambertMaterial({ vertexColors: true }),
    glassMat = new THREE.MeshBasicMaterial({ color: 0xbfe6ff }),
    lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const group = new THREE.Group(),
    solid = k.mesh(paint),
    gr = ground.mesh(paint),
    gl = glass.mesh(glassMat),
    la = lampKit.mesh(lampMat);
  solid.castShadow = solid.receiveShadow = gr.receiveShadow = true;
  group.add(gr, solid, gl, la);
  // Cars
  const cars = T.cars.slice(0, low ? 2 : 3).map((c, i) => {
    const q = new Kit();
    q.box(2.3, 0.5, 1.05, c, 0, 0.25, 0)
      .box(1.2, 0.42, 0.92, 0xffffff, -0.1, 0.75, 0)
      .box(1.05, 0.3, 0.95, 0x33424e, -0.1, 0.8, 0);
    for (const x of [-0.72, 0.72]) for (const z of [-0.5, 0.5]) q.box(0.42, 0.42, 0.12, 0x22272f, x, 0, z);
    q.box(0.05, 0.14, 0.8, 0xfff3c4, 1.16, 0.42, 0);
    const m = q.mesh(paint);
    m.castShadow = true;
    const dir = i % 2 ? -1 : 1;
    m.position.set(-30 + i * 27, 0, dir > 0 ? 17 : 14.4);
    m.rotation.y = dir > 0 ? 0 : Math.PI;
    group.add(m);
    return { m, dir, v: 4 + i * 0.7 };
  });

  return {
    group,
    blocks,
    places,
    update(dt, people) {
      for (const c of cars) {
        const p = c.m.position,
          ahead = people.some(q => {
            const dx = (q.x - p.x) * c.dir;
            return dx > 0 && dx < 3.4 && Math.abs(q.z - p.z) < 1.3;
          });
        if (!ahead) p.x += c.v * c.dir * dt;
        if (p.x * c.dir > 66) p.x = -66 * c.dir;
      }
    },
    night(f, sky) {
      glassMat.color.set(sky).lerp(new THREE.Color(0xffffff), 0.35).lerp(new THREE.Color(0xffd479), f);
      lampMat.color.set(0xe8ecef).lerp(new THREE.Color(0xffe9a8), f);
    },
    // Somewhere for a passer-by to stroll to
    stroll: () =>
      Math.random() < 0.7
        ? { x: -27 + Math.random() * 64, z: Math.random() < 0.5 ? 11.7 : 19.8 }
        : { x: -8 + Math.random() * 26, z: 24.2 + Math.random() },
  };
}
