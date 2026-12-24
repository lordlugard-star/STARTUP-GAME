// The machines from Vidya in 3D: graphics cards, the open rig that holds them, and server racks. Built like the real
// ones: brackets, cooling fins, rack units of 4.5 cm, disks that you can pull out. Used in your home and in the machine
// room. Everything that moves runs from one clock, see Machines.tick. The rules are in rules/machines.js.
import * as THREE from 'three';
import { addItems } from './art/art.js';

let Kit; // joins many small shapes into one mesh, see art.js
addItems(tools => {
  Kit = tools.Kit;
  return {};
});

const BLACK = '#15171c',
  DARK = '#23262e',
  GREY = '#4a4f5a',
  STEEL = '#aeb5c0',
  ALU = '#c9ced6',
  GOLD = '#c79a3c',
  BRONZE = '#8f7a5a';
export const LIGHTS = {
  halo: [0x59f0a8, 0xbfffe0],
  ember: [0xff8a3c, 0xffd29a],
  nova: [0xeaf2ff, 0x9fd0ff],
  slate: [0x3dff8f, 0x4aa8ff],
  monolith: [0x3dff8f, 0xffc04d],
};
export const MODE_SPEED = { quiet: 0.45, normal: 1, turbo: 2.1 };
const CARDS = ['ember', 'nova'],
  SERVERS = ['slate', 'monolith'],
  SLOTS = 8, // cards in the open rig
  U = 0.0445; // the height of one rack unit

/* ---- materials ---- */
// The machine room gives it something to reflect, see ui/machines.js.
export const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.46 });
// A small picture that is painted once.
const painted = (w, h, paint) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
let holes = null; // sheet metal full of holes, in front of the fans
const sheet = () =>
  (holes ||= new THREE.MeshStandardMaterial({
    metalness: 0.4,
    roughness: 0.5,
    alphaTest: 0.5,
    map: painted(128, 128, (c, w) => {
      c.fillStyle = '#3a3e47';
      c.fillRect(0, 0, w, w);
      c.globalCompositeOperation = 'destination-out';
      for (let y = 0; y <= 4; y++)
        for (let x = 0; x <= 4; x++) {
          c.beginPath();
          c.arc(x * 32 + (y % 2) * 16, y * 32, 12.5, 0, 7);
          c.fill();
        }
    }),
  }));
const grille = (w, h) => {
  const g = new THREE.PlaneGeometry(w, h),
    uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 22, uv.getY(i) * h * 22);
  sheet().map.wrapS = sheet().map.wrapT = THREE.RepeatWrapping;
  return new THREE.Mesh(g, sheet());
};
const signs = {}; // words on the metal, kept for the next time
function sign(text, h, color = '#e9edf4') {
  const m = (signs[text + color] ||= new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: painted(256, 48, (c, W, H) => {
      c.fillStyle = color;
      c.font = '700 34px Rubik, sans-serif';
      c.textBaseline = 'middle';
      c.fillText(text, 4, H / 2 + 2, W - 8);
    }),
  }));
  return new THREE.Mesh(new THREE.PlaneGeometry(h * (256 / 48), h), m);
}
let dirt = null;
const dust = () =>
  (dirt ||= painted(64, 64, c => {
    for (let i = 0; i < 900; i++) {
      const a = Math.random() * 6.3,
        r = Math.sqrt(Math.random()) * 31;
      c.fillStyle = `rgba(${150 + Math.random() * 40},${125 + Math.random() * 30},112,.34)`;
      c.fillRect(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 1 + Math.random() * 2.5, 1 + Math.random() * 1.5);
    }
  }));

const VERTEX =
    'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  HEAD =
    'precision mediump float; varying vec2 at; uniform float time, power, load, alarm; uniform vec3 a, b, tap; float hash(float n) { return fract(sin(n * 91.7) * 43758.5); }';
// The status lights of a rack, each one a small square. at.x: its own number, above 1 for a light that never blinks.
// at.y: how high it is. tap: where you touched it, and when. A wave runs from there.
const LEDS = `${HEAD} void main() {
    float own = floor(fract(at.x) * 197. + .5) / 197., slow = floor(time * (2. + own * 9.) * (.4 + load)),
      busy = at.x > 1. ? 1. : step(hash(own + slow * .013), .35 + load * .45),
      wrong = alarm * step(.35, fract(time * 1.4)),
      age = time - tap.z, wave = age < 2. ? smoothstep(.06, 0., abs(abs(at.y - tap.y) - age * .7)) : 0.,
      wakes = step(at.y * .9 + own * .1, power * 1.1);
    vec3 c = mix(a, b, step(.72, own));
    gl_FragColor = vec4(c * wakes * (.12 + mix(busy, wrong, alarm) * .95) + wave * power + .02, 1.);
  }`,
  // Water that runs through a tube.
  FLOW = `${HEAD} void main() {
    float run = sin(at.x * 60. - time * (3. + load * 8.)) * .5 + .5;
    gl_FragColor = vec4(mix(a, b, .35 + run * .3) * (.3 + power * (.2 + run * .2)), 1.);
  }`,
  // A soft light on the floor.
  POOL = `${HEAD} void main() {
    float d = length(at - .5) * 2.;
    gl_FragColor = vec4(mix(a, b, d) * pow(max(0., 1. - d), 2.) * (.02 + power * load), 1.);
  }`;
function lit(shader, colors, load = 0.4) {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: shader,
    uniforms: {
      time: { value: 0 },
      power: { value: 1 },
      load: { value: load },
      alarm: { value: 0 },
      tap: { value: new THREE.Vector3(0.5, 0.5, -99) },
      a: { value: new THREE.Color(colors[0]) },
      b: { value: new THREE.Color(colors[1]) },
    },
  });
  if (shader === POOL) Object.assign(m, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  return m;
}
// Many small lights in one mesh.
class Leds {
  pos = [];
  uv = [];
  index = [];
  size = 1;
  add(x, y, z, high, { steady = false, w = 0.006, h = 0.006 } = {}) {
    const n = this.pos.length / 3,
      own = Math.random() * 0.98 + (steady ? 1.01 : 0);
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      this.pos.push(x + (u * w * this.size) / 2, y + (v * h * this.size) / 2, z);
      this.uv.push(own, y / high);
    }
    this.index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.index);
    return new THREE.Mesh(g, material);
  }
}
const solid = kit => kit.mesh(metal, false),
  tube = (points, r, seg = 24, sides = 6) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), seg, r, sides);

/* ---- the parts ---- */
// A fan that blows to +z. Its blades turn around z.
function fan(r, color = DARK, n = 9) {
  const g = new THREE.Group(),
    k = new Kit();
  k.add(new THREE.CylinderGeometry(r * 0.3, r * 0.34, 0.01, 18).rotateX(Math.PI / 2), GREY, 0, 0, 0.003);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    k.add(
      new THREE.BoxGeometry(r * 0.68, r * 0.36, 0.002)
        .rotateX(0.55)
        .rotateZ(0.22)
        .translate(r * 0.6, 0, 0),
      color,
      0,
      0,
      0,
      { rz: a },
    );
  }
  const blades = solid(k);
  blades.name = 'blades';
  g.add(blades);
  return g;
}
// The dust on a fan. It goes away when you clean it.
function grime(r, z) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 20),
    new THREE.MeshLambertMaterial({ map: dust(), transparent: true, depthWrite: false }),
  );
  m.position.z = z;
  m.name = 'grime';
  m.visible = false;
  return m;
}
// A graphics card lies along x, with its fans to +z, its metal bracket on the left and its gold contacts below.
function card(id, light) {
  const g = new THREE.Group(),
    k = new Kit(),
    big = id === 'nova',
    [L, H, T] = big ? [0.325, 0.137, 0.062] : [0.255, 0.115, 0.042],
    n = big ? 3 : 2,
    r = Math.min(H * 0.43, L / n / 2.2),
    x0 = -L / 2,
    front = T / 2,
    skin = big ? '#5a5f69' : BLACK;
  // The plastic cover, with a round hole for each fan and cut corners.
  const c = H * 0.16,
    s = new THREE.Shape(
      [
        [x0, c],
        [x0 + c, 0],
        [-x0 - c * 2, 0],
        [-x0, c * 1.6],
        [-x0, H - c],
        [-x0 - c, H],
        [x0 + c * 2, H],
        [x0, H - c * 1.6],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    ),
    spots = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (L / n) * 0.97);
  for (const x of spots) s.holes.push(new THREE.Path().absarc(x, H / 2, r, 0, Math.PI * 2, true));
  k.add(
    new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSize: 0.0015,
      bevelThickness: 0.0015,
      bevelSegments: 1,
      curveSegments: 20,
    }),
    skin,
    0,
    0,
    front - 0.012,
  );
  // Cooling fins behind it, the board, the plate at the back.
  for (let i = 0, m = big ? 46 : 36; i < m; i++)
    k.box(0.0016, H * 0.93, T - 0.02, x0 + 0.008 + (i / (m - 1)) * (L - 0.016), H * 0.035, -0.003, ALU, { r: 0 });
  for (let i = 0; i < 4; i++)
    k.rod([x0 + 0.02, H * (0.2 + i * 0.2), 0], [-x0 - 0.01, H * (0.2 + i * 0.2), 0], 0.003, '#b87345');
  k.box(L * 0.97, H * 0.96, 0.002, 0, 0.002, -front + 0.006, '#14301f', { r: 0 })
    .box(L, H, 0.002, 0, 0, -front, big ? '#3b3f48' : DARK, { r: 0 })
    .box(0.0025, H * 1.08, T * 0.98, x0 - 0.004, -0.004, 0, STEEL, { r: 0 }) // the bracket
    .box(0.0025, 0.003, T + 0.012, x0 - 0.009, H * 1.04, 0.004, STEEL, { r: 0 })
    .box(L * 0.29, 0.009, 0.0022, x0 + L * 0.32, -0.009, -front + 0.006, GOLD, { r: 0 }); // contacts
  for (let i = 0; i < 4; i++)
    k.box(0.004, 0.019, 0.007, x0 - 0.0055, H * 0.12 + i * 0.026, -front + 0.014, '#050608', { r: 0 });
  for (let i = 0; i < 9; i++)
    k.box(0.004, 0.003, T * 0.35, x0 - 0.0055, H * 0.12 + i * 0.011, T * 0.2, '#050608', { r: 0 });
  k.box(0.022, 0.011, 0.014, L * 0.14, H - 0.002, -front + 0.012, '#050608', { r: 0 }); // where the power goes in
  // Lines and screws on the cover.
  for (const y of [H * 0.05, H * 0.93])
    k.box(L * 0.62, 0.0022, 0.002, 0, y, front + 0.001, big ? STEEL : GREY, { r: 0 });
  for (const x of [x0 + 0.012, -x0 - 0.012])
    for (const y of [0.03, H - 0.034])
      k.add(new THREE.CylinderGeometry(0.0028, 0.0028, 0.002, 8).rotateX(Math.PI / 2), STEEL, x, y, front + 0.002);
  g.add(solid(k));
  for (const x of spots) {
    const f = fan(r * 0.96, big ? '#1c1e24' : '#30343d', big ? 11 : 9);
    f.position.set(x, H / 2, front - 0.013);
    f.add(grime(r * 0.96, 0.012));
    g.add(f);
  }
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(L * 0.34, 0.004, 0.006),
    light(new THREE.MeshBasicMaterial({ color: LIGHTS[id][0] })),
  );
  glow.position.set(-L * 0.2, H + 0.001, front - 0.012);
  const name = sign(big ? 'VIDYA RTZ 90' : 'VIDYA RTZ 70', big ? 0.013 : 0.011);
  name.position.set(big ? 0.066 : 0.05, H * 0.968, front + 0.0035);
  g.add(glow, name);
  g.userData.size = [L, H, T];
  return g;
}
// The open rig: an aluminium frame, the motherboard and the power supply below, and two rows of cards above.
const RIG = { w: 0.76, h: 0.98, d: 0.34 };
function rig(light) {
  const g = new THREE.Group(),
    k = new Kit(),
    { w, h, d } = RIG,
    bar = (a, b, x, y, z) => k.box(a, 0.02, b, x, y, z, ALU, { r: 0.002 });
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      k.box(0.02, h, 0.02, (x * (w - 0.02)) / 2, 0, (z * (d - 0.02)) / 2, ALU, { r: 0.002 });
      k.box(0.005, h, 0.021, (x * (w - 0.02)) / 2, 0, (z * (d - 0.02)) / 2, GREY, { r: 0 }); // the groove
      k.cyl(0.018, 0.02, 0.018, (x * (w - 0.02)) / 2, 0, (z * (d - 0.02)) / 2, BLACK);
    }
  for (const y of [0.06, h - 0.02]) {
    for (const z of [-1, 1]) bar(w - 0.04, 0.02, 0, y, (z * (d - 0.02)) / 2);
    for (const x of [-1, 1]) bar(0.02, d - 0.04, (x * (w - 0.02)) / 2, y, 0);
  }
  for (let i = 0; i < 4; i++) bar(w - 0.04, 0.014, 0, 0.29 + i * 0.158, -0.05); // the cards stand on these
  // The motherboard, with its cooler, memory and chips.
  const y = 0.092;
  k.box(0.36, 0.004, 0.27, -0.15, y - 0.008, 0, '#1b2430', { r: 0 })
    .box(0.09, 0.05, 0.09, -0.17, y + 0.004, -0.03, STEEL, { r: 0.004 })
    .box(0.13, 0.016, 0.012, -0.17, y, 0.1, GREY, { r: 0 })
    .box(0.05, 0.012, 0.05, -0.03, y, 0.06, GREY, { r: 0.004 })
    .box(0.02, 0.03, 0.1, -0.315, y, -0.07, STEEL, { r: 0 });
  for (let i = 0; i < 4; i++)
    k.box(0.005, 0.036, 0.13, -0.095 + i * 0.012, y, -0.03, i % 2 ? '#2c313b' : BLACK, { r: 0 });
  for (let i = 0; i < 9; i++) k.box(0.08, 0.0015, 0.09, -0.17, y + 0.056 + i * 0.004, -0.03, ALU, { r: 0 });
  // The power supply.
  k.box(0.17, 0.09, 0.2, 0.25, y - 0.008, -0.01, BLACK, { r: 0.004 }).box(
    0.1,
    0.03,
    0.002,
    0.25,
    y + 0.02,
    0.0905,
    DARK,
    { r: 0 },
  );
  g.add(solid(k));
  const f = fan(0.036, '#30343d', 7);
  f.position.set(-0.17, y + 0.045, 0.03);
  const watts = sign('1600 W', 0.02);
  watts.position.set(0.262, y + 0.035, 0.093);
  const leds = new Leds();
  for (let i = 0; i < 6; i++) leds.add(-0.29 + i * 0.012, y + 0.006, 0.136, h, { steady: !i });
  leds.add(0.32, y + 0.06, 0.092, h, { steady: true, w: 0.01, h: 0.01 });
  g.add(f, watts, leds.mesh(light(lit(LEDS, LIGHTS.halo))));
  return g;
}
const slotAt = i => [i % 2 ? 0.177 : -0.177, 0.313 + Math.floor(i / 2) * 0.158, 0.02];
// The power cables from the supply to each card. A loose one hangs down.
function wires(cards, faults) {
  const k = new Kit();
  cards.forEach((c, i) => {
    const [x, y, z] = c.userData.home.toArray(),
      loose = faults.some(f => f.id === c.userData.id && f.n === c.userData.n),
      side = 0.33 - (i % 4) * 0.013,
      end = loose
        ? [
            [0.25, y - 0.03, 0.19],
            [0.2, y - 0.1, 0.24],
          ]
        : [
            [(x + side) / 2, y + 0.135, -0.075],
            [x + 0.045, y + c.userData.size[1] + 0.03, -0.04],
            [x + 0.045, y + c.userData.size[1], z - 0.02],
          ];
    k.add(
      tube([[0.25, 0.16, -0.05], [side, 0.24, -0.1], [side, y + 0.06, -0.115], ...end], 0.005),
      i % 2 ? '#0c0d10' : '#1a1c22',
    );
  });
  return solid(k);
}

/* ---- racks ---- */
// What is in each rack, from the top: [what, how many units].
const INSIDE = {
  slate: [
    ['switch', 1],
    ['cables', 1],
    ['gpu', 8],
    ['blank', 1],
    ['disks', 3],
    ...Array(5).fill(['node', 1]),
    ['blank', 1],
    ['battery', 3],
    ['blank', 2],
  ],
  monolith: [
    ...Array(3).fill(['power', 1]),
    ['switch', 1],
    ['switch', 1],
    ['cables', 1],
    ...Array(9).fill(['tray', 1]),
    ...Array(5).fill(['link', 1]),
    ...Array(9).fill(['tray', 1]),
    ['disks', 3],
    ['fans', 5],
    ...Array(3).fill(['power', 1]),
  ],
};
const DISK = [0.108, U * 1.32, 0.13];
function disk() {
  const k = new Kit(),
    [w, h, d] = DISK;
  k.box(w * 0.94, h * 0.86, d, 0, -h * 0.43, -d / 2, GREY, { r: 0 })
    .box(w, h, 0.01, 0, -h / 2, 0, DARK, { r: 0.002 })
    .box(w * 0.62, h * 0.5, 0.004, -w * 0.12, -h * 0.25, 0.006, '#0a0b0e', { r: 0 })
    .box(0.009, h * 0.78, 0.008, w * 0.33, -h * 0.39, 0.008, STEEL, { r: 0.002 }); // the handle
  for (let i = 0; i < 7; i++) k.box(0.002, h * 0.44, 0.003, -w * 0.38 + i * 0.0088, -h * 0.22, 0.008, GREY, { r: 0 });
  return k;
}
function rack(id, light, fine) {
  const g = new THREE.Group(),
    k = new Kit(),
    leds = new Leds(),
    big = id === 'monolith',
    units = INSIDE[id],
    total = units.reduce((a, x) => a + x[1], 0),
    [w, h, d] = big ? [0.64, total * U + 0.12, 0.62] : [0.58, total * U + 0.12, 0.5],
    face = d / 2 - 0.035, // the front of what is inside
    iw = 0.482, // 19 inches
    parts = { disks: [], fans: [] };
  // In your home you never stand this close: straight corners, and what opens in the machine room is one shape there.
  if (!fine) {
    const box = k.box;
    k.box = (...a) => box.apply(k, [...a.slice(0, 7), { ...a[7], r: 0 }]);
  }
  const turns = (r, x, y, z) => {
    if (!fine) return k.add(new THREE.CircleGeometry(r, 12), '#1d2027', x, y, z + 0.012);
    const f = fan(r, '#2b2f38', 7);
    f.add(grime(r * 1.05, 0.014));
    f.userData.fan = parts.fans.push(f) - 1;
    place(f, x, y, z);
  };
  // The cabinet.
  k.box(w, 0.05, d, 0, 0, 0, DARK, { r: 0.004 })
    .box(w, 0.03, d, 0, h - 0.03, 0, DARK, { r: 0.004 })
    .box(w - 0.02, h - 0.08, 0.01, 0, 0.05, -d / 2 + 0.01, BLACK, { r: 0 });
  for (const s of [-1, 1]) {
    k.box(0.012, h - 0.08, d - 0.02, s * (w / 2 - 0.006), 0.05, 0, DARK, { r: 0 })
      .box((w - iw) / 2 - 0.008, h - 0.08, 0.02, s * (w / 2 - (w - iw) / 4 - 0.004), 0.05, face - 0.012, GREY, { r: 0 })
      .box(0.02, h - 0.02, 0.02, s * (w / 2 - 0.01), 0.01, d / 2 - 0.01, BLACK, { r: 0.002 });
    for (let i = 0; fine && i < total; i++)
      k.box(0.008, 0.008, 0.002, s * (iw / 2 + 0.012), 0.066 + i * U + U / 2, face - 0.001, '#08090b', { r: 0 });
    for (const z of [-1, 1]) k.cyl(0.02, 0.02, 0.02, s * (w / 2 - 0.05), -0.004, z * (d / 2 - 0.06), BLACK);
  }
  const place = (o, x, y, z) => (o.position.set(x, y, z), g.add(o), o);
  if (!fine) leds.size = 1.8; // seen from far away
  let top = h - 0.05;
  units.forEach(([what, u], row) => {
    const uh = u * U,
      y = (top -= uh), // the lower edge
      mid = y + uh / 2,
      plate = (c, x = 0, fw = iw, z = 0) =>
        k.box(fw - 0.002, uh - 0.003, 0.02, x, y + 0.0015, face - 0.01 + z, c, { r: 0.0015 }),
      ears = c => {
        for (const s of [-1, 1])
          k.box(
            0.012,
            Math.min(uh * 0.7, 0.09),
            0.018,
            s * (iw / 2 - 0.012),
            mid - Math.min(uh * 0.7, 0.09) / 2,
            face + 0.008,
            c,
            { r: 0.002 },
          );
      },
      fanWall = (cols, rows, x, fw) => {
        k.box(fw, uh - 0.012, 0.004, x, y + 0.006, face - 0.05, '#0a0b0e', { r: 0 });
        for (let i = 0; i < cols * rows; i++) {
          const cw = fw / cols,
            ch = (uh - 0.012) / rows,
            r = Math.min(cw, ch) * 0.45,
            fx = x - fw / 2 + cw * ((i % cols) + 0.5),
            fy = y + 0.006 + ch * (Math.floor(i / cols) + 0.5);
          turns(r, fx, fy, face - 0.022);
          if (fine) k.add(new THREE.TorusGeometry(r * 1.04, 0.0025, 4, 20), GREY, fx, fy, face - 0.012);
        }
        if (!fine) place(grille(fw, uh - 0.012), x, mid, face + 0.001);
        for (let i = 0; i <= cols; i++)
          k.box(0.005, uh - 0.008, 0.006, x - fw / 2 + (i * fw) / cols, y + 0.004, face - 0.004, DARK, { r: 0 });
      };
    if (what === 'blank') plate(BLACK);
    if (what === 'cables') {
      plate(BLACK);
      for (let i = 0; i < 5; i++)
        k.add(new THREE.TorusGeometry(0.016, 0.003, 5, 12), GREY, -0.18 + i * 0.09, mid, face + 0.012, {
          ry: Math.PI / 2,
        });
    }
    if (what === 'switch') {
      plate(DARK);
      for (let i = 0; i < 24; i++) {
        const x = -0.19 + (i % 12) * 0.0275 + (i % 12 > 5 ? 0.012 : 0),
          py = y + (i < 12 ? 0.025 : 0.007);
        k.box(0.02, 0.012, 0.004, x, py, face, '#050608', { r: 0 });
        leds.add(x - 0.005, mid + 0.0005, face + 0.0025, h, { w: 0.004, h: 0.003 });
        // Every other place has a cable in it, down into the side of the cabinet.
        if (i % 3 !== 1) {
          const s = x < 0 ? -1 : 1,
            c = ['#2f6fd0', '#d8dbe2', '#e0a92e', '#2f6fd0'][(i + row) % 4];
          k.add(
            tube(
              [
                [x, py + 0.006, face],
                [x, py + 0.004, face + 0.03],
                [(x + s * 0.23) / 2, y - 0.02 - (i % 4) * 0.006, face + 0.04],
                [s * (iw / 2 + 0.018), y - 0.07, face + 0.025],
                [s * (iw / 2 + 0.018), y - 0.24, face + 0.012],
              ],
              0.0028,
              fine ? 14 : 7,
              fine ? 6 : 3,
            ),
            c,
          );
        }
      }
      place(sign('VIDYA', 0.014), 0.225, mid, face + 0.002);
    }
    if (what === 'gpu') {
      plate(DARK, -iw / 2 + 0.022, 0.044);
      plate(DARK, iw / 2 - 0.022, 0.044);
      k.box(iw - 0.09, 0.05, 0.02, 0, y + uh - 0.052, face - 0.01, GREY, { r: 0.002 });
      k.box(iw - 0.09, uh - 0.055, 0.01, 0, y, face - 0.055, '#0a0b0e', { r: 0 });
      ears(STEEL);
      place(sign('VIDYA HGZ', 0.026), -0.09, y + uh - 0.027, face + 0.002);
      for (let i = 0; i < 8; i++) leds.add(0.06 + i * 0.016, y + uh - 0.027, face + 0.002, h, { w: 0.008, h: 0.008 });
      const uh2 = uh - 0.056; // the fans are below the name
      for (let i = 0; i < 6; i++) {
        const r = Math.min((iw - 0.1) / 6, uh2 / 4) * 0.96,
          x = ((i % 3) - 1) * 0.128,
          fy = y + uh2 * (i < 3 ? 0.26 : 0.75);
        turns(r, x, fy, face - 0.03);
        k.add(new THREE.TorusGeometry(r * 1.02, 0.003, 4, fine ? 24 : 10), GREY, x, fy, face - 0.012);
        if (!fine) continue;
        for (const q of [0.35, 0.7]) k.add(new THREE.TorusGeometry(r * q, 0.0012, 3, 20), STEEL, x, fy, face - 0.008);
        for (const a of [0, Math.PI / 2])
          k.add(new THREE.BoxGeometry(r * 2, 0.0024, 0.0024), STEEL, x, fy, face - 0.008, { rz: a + 0.78 });
      }
    }
    if (what === 'fans') {
      ears(STEEL);
      fanWall(3, 1, 0, iw - 0.05);
    }
    if (what === 'node' || what === 'link') {
      plate(what === 'link' ? '#0f1116' : DARK);
      ears(what === 'link' ? GOLD : GREY);
      place(grille(iw * 0.62, uh * 0.62), -0.045, mid, face + 0.0012);
      k.box(0.05, 0.012, 0.002, 0.15, mid - 0.006, face, '#050608', { r: 0 });
      leds.add(0.2, mid + 0.007, face + 0.0015, h, { steady: true });
      leds.add(0.2, mid - 0.007, face + 0.0015, h);
      leds.add(0.19, mid - 0.007, face + 0.0015, h);
    }
    if (what === 'tray') {
      plate(BRONZE);
      for (const s of [-1, 1]) k.box(0.075, 0.008, 0.012, s * 0.13, mid + 0.006, face + 0.004, BLACK, { r: 0.002 }); // the levers
      k.box(0.17, uh * 0.4, 0.002, 0, mid - uh * 0.36, face, '#0a0b0e', { r: 0 });
      for (let i = 0; i < 4; i++)
        leds.add(-0.03 + i * 0.02, mid + 0.011, face + 0.0015, h, { steady: i === 3, w: 0.007, h: 0.004 });
      // Cold water goes in on one side, warm water comes out on the other.
      for (const s of [-1, 1])
        k.add(
          tube(
            [
              [s * 0.215, mid, face],
              [s * 0.222, mid - 0.004, face + 0.022],
              [s * 0.262, mid - 0.008, face + 0.026],
            ],
            0.0045,
            fine ? 6 : 3,
            fine ? 6 : 3,
          ),
          s < 0 ? '#2b5fa8' : '#a83a34',
        );
    }
    if (what === 'power') {
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * (iw / 6);
        plate(GREY, x, iw / 6);
        k.box(0.03, 0.026, 0.002, x - 0.012, mid - 0.013, face, '#08090b', { r: 0 }).box(
          0.012,
          0.03,
          0.012,
          x + 0.024,
          mid - 0.015,
          face + 0.004,
          BLACK,
          { r: 0.002 },
        );
        leds.add(x + 0.01, mid + 0.012, face + 0.0015, h, { steady: true });
      }
    }
    if (what === 'battery') {
      plate(BLACK);
      place(grille(iw * 0.36, uh * 0.7), -0.13, mid, face + 0.0012);
      place(grille(iw * 0.2, uh * 0.7), 0.175, mid, face + 0.0012);
      k.box(0.09, 0.05, 0.006, 0.05, mid - 0.025, face, GREY, { r: 0.003 });
      place(
        new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.038), new THREE.MeshBasicMaterial({ color: 0x0c3a5a })),
        0.05,
        mid,
        face + 0.0065,
      );
      place(sign('100%', 0.016, '#9fe3ff'), 0.068, mid, face + 0.0075);
    }
    if (what === 'disks') {
      plate(BLACK, 0, iw, -0.014);
      ears(GREY);
      parts.shelf = mid;
      for (let i = 0; i < 8; i++) {
        const x = ((i % 4) - 1.5) * 0.112,
          dy = mid + (i < 4 ? 1 : -1) * U * 0.7;
        if (!fine) {
          k.box(DISK[0], DISK[1], 0.01, x, dy - DISK[1] / 2, face - 0.004, DARK).box(
            DISK[0] * 0.62,
            DISK[1] * 0.5,
            0.004,
            x - DISK[0] * 0.12,
            dy - DISK[1] * 0.25,
            face + 0.002,
            '#0a0b0e',
          );
          leds.add(x + DISK[0] * 0.44, dy + DISK[1] * 0.25, face + 0.0045, h, { w: 0.007, h: 0.007 });
          continue;
        }
        const o = solid(disk());
        place(o, x, dy, face - 0.004);
        o.userData.home = o.position.clone();
        const one = new Leds();
        one.add(DISK[0] * 0.44, DISK[1] * 0.25, 0.0065, 1, { w: 0.007, h: 0.007 });
        const m = one.mesh(light(lit(LEDS, LIGHTS.slate)));
        o.add(m);
        o.userData.led = m.material;
        parts.disks.push(o);
      }
    }
  });
  const body = solid(k);
  g.add(body, leds.mesh(light(lit(LEDS, LIGHTS[id]))));
  if (big)
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(
        tube(
          [
            [s * 0.268, 0.09, face + 0.022],
            [s * 0.268, h / 2, face + 0.023],
            [s * 0.268, h - 0.08, face + 0.022],
          ],
          0.011,
          30,
        ),
        light(lit(FLOW, s < 0 ? [0x123a78, 0x3f7fd0] : [0x6e1b17, 0xd0604a])),
      );
      g.add(t);
    }
  Object.assign(g.userData, { id, tall: h, half: w / 2, parts });
  return g;
}

/* ---- all your machines together ---- */
// list: what is plugged in, by id. spots: where the rig and then each server stands, [x, z, quarter turns].
export class Machines {
  group = new THREE.Group();
  cards = [];
  servers = [];
  #lights = []; // { m, of }: a material that shines, and the machine or card it belongs to
  #blades = [];
  #time = 0;
  constructor(list, spots, fine = false) {
    const lightsOf = (o, make) => {
        const mine = [],
          made = make(m => (mine.push(m), m));
        for (const m of mine) this.#lights.push({ m, of: made });
        made.userData.power = 0;
        made.userData.spin = 0;
        return made;
      },
      put = (o, [x, z, r = 0], size) => {
        o.position.set(x, 0, z);
        o.rotation.y = (r * Math.PI) / 2;
        const m = lit(POOL, LIGHTS[o.userData.id], 0.2),
          pool = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), m);
        this.#lights.push({ m, of: o, pool: true });
        pool.position.y = 0.015;
        o.add(pool);
        this.group.add(o);
      },
      count = {},
      next = id => (count[id] = (count[id] ?? -1) + 1);
    if (list.length === 1 && CARDS.includes(list[0])) {
      // One card alone, for the shop.
      const c = lightsOf(null, l => card(list[0], l));
      c.position.y = 0.36;
      c.scale.setScalar(2.6);
      this.single = c;
      this.group.add(c);
    }
    if (list.includes('halo')) {
      this.halo = lightsOf(null, rig);
      Object.assign(this.halo.userData, { id: 'halo', n: 0, tall: RIG.h, half: RIG.w / 2 });
      for (const id of list.filter(id => CARDS.includes(id)).slice(0, SLOTS)) {
        const c = lightsOf(null, l => card(id, l)),
          i = this.cards.length;
        c.position.set(...slotAt(i));
        Object.assign(c.userData, { id, n: next(id), home: c.position.clone() });
        c.traverse(m => (m.userData.part ||= { kind: 'card', id, i }));
        this.cards.push(c);
        this.halo.add(c);
      }
      put(this.halo, spots[0], 2.2);
      this.halo.traverse(m => (m.userData.part ||= { kind: 'rig', id: 'halo', n: 0 }));
    }
    for (const id of list.filter(id => SERVERS.includes(id)).slice(0, spots.length - 1)) {
      const s = lightsOf(null, l => rack(id, l, fine));
      s.userData.n = next(id);
      const part = { id, n: s.userData.n, at: this.servers.length };
      s.userData.parts.disks.forEach((o, i) => o.traverse(m => (m.userData.part = { ...part, kind: 'disk', i })));
      s.userData.parts.fans.forEach((o, i) => o.traverse(m => (m.userData.part = { ...part, kind: 'fan', i })));
      put(s, spots[this.servers.length + 1], id === 'slate' ? 2 : 2.8);
      s.traverse(m => (m.userData.part ||= { ...part, kind: 'rack' }));
      this.servers.push(s);
    }
    for (const o of [this.single, this.halo, ...this.servers].filter(Boolean)) this.#fansOf(o, o);
    this.setFaults([]);
  }
  #fansOf(o, of) {
    for (const x of o.children) {
      if (x.name === 'blades') this.#blades.push({ x, of });
      this.#fansOf(x, this.cards.includes(x) ? x : of);
    }
  }
  get all() {
    return [this.halo, ...this.servers].filter(Boolean);
  }
  // What is broken, see rules/machines.js. dirty: how much dust there is, from 0 to 1.
  setFaults(faults, dirty = 0) {
    for (const o of [...this.all, ...this.cards]) {
      const f = faults.find(f => f.id === o.userData.id && f.n === o.userData.n);
      o.userData.fault = f;
      o.userData.parts?.disks.forEach((x, i) => {
        const bad = f?.kind === 'disk' && f.at === i;
        x.userData.led.uniforms.alarm.value = bad ? 1 : 0;
        x.userData.led.uniforms.a.value.setHex(bad ? 0xff2418 : LIGHTS.slate[0]);
        x.userData.led.uniforms.b.value.setHex(bad ? 0xff2418 : LIGHTS.slate[1]);
      });
    }
    this.group.traverse(m => {
      if (m.name !== 'grime') return;
      m.material.opacity = dirty;
      m.visible = dirty > 0.15;
    });
    if (this.halo) {
      this.wires?.geometry.dispose();
      this.wires?.removeFromParent();
      this.halo.add(
        (this.wires = wires(
          this.cards,
          faults.filter(f => f.kind === 'cable'),
        )),
      );
      this.wires.userData.part = { kind: 'rig', id: 'halo', n: 0 };
    }
    if (this.halo?.userData.fault) for (const c of this.cards) c.userData.fault ||= this.halo.userData.fault;
  }
  // on: the switch. mode: how fast. Everything wakes up and falls asleep slowly.
  tick(dt, { on, mode, faults, dust: dirty = 0 }) {
    if (faults && faults !== this.seen) {
      this.seen = faults;
      this.setFaults(faults, dirty / 100);
    }
    const load = { quiet: 0.2, normal: 0.5, turbo: 1 }[mode],
      t = (this.#time += dt);
    for (const o of [this.single, ...this.cards, ...this.all].filter(Boolean)) {
      const u = o.userData,
        runs = on && (!u.fault || u.fault.kind === 'disk');
      u.power += ((runs ? 1 : 0) - u.power) * Math.min(1, dt * (runs ? 1.3 : 2.4));
      u.spin += ((runs ? MODE_SPEED[mode] : 0) - u.spin) * Math.min(1, dt * 1.1);
    }
    for (const { m, of, pool } of this.#lights) {
      const { power, fault } = of.userData;
      if (!m.uniforms) {
        m.color.setHex((m.userData.color ??= m.color.getHex())).multiplyScalar(0.08 + 0.92 * power);
        continue;
      }
      const u = m.uniforms;
      u.time.value = t;
      u.power.value = pool && fault ? 1 : power;
      if (pool) {
        // Something broken shines red on the floor, so that you see it from the other side of the room.
        const [a, b] = fault ? [0xff2a1a, 0xff2a1a] : LIGHTS[of.userData.id];
        u.a.value.setHex(a);
        u.b.value.setHex(b);
        u.load.value = fault ? 0.55 + 0.35 * Math.sin(t * 4) : 0.2;
      } else u.load.value += (load - u.load.value) * Math.min(1, dt * 2);
    }
    for (const { x, of } of this.#blades) x.rotation.z -= dt * 15 * of.userData.spin;
  }
  // You touched a rack: a wave runs over its lights. y: how high, from 0 to 1.
  touch(o, y = 0.5) {
    for (const { m, of } of this.#lights) if (of === o && m.uniforms) m.uniforms.tap.value.set(0.5, y, this.#time);
  }
  // Everything answers at once.
  beat() {
    for (const o of this.all) this.touch(o, 0);
  }
  dispose() {
    this.group.traverse(m => m.geometry?.dispose());
    for (const { m } of this.#lights) m.dispose();
  }
}
