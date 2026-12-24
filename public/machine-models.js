// The machines from Obsidia in 3D: the Halo with its cards, and the servers. Used in your home and in the machine room.
// Everything that moves runs from one clock, see Machines.tick. The rules are in rules/machines.js.
import * as THREE from 'three';
import { addItems } from './art/art.js';

let Kit; // joins many small shapes into one mesh, see art.js
addItems(tools => {
  Kit = tools.Kit;
  return {};
});

const BLACK = '#101218',
  STONE = '#1c1f29',
  EDGE = '#3a4052',
  STEEL = '#9aa3b5';
// The two colours of each machine. They mix in its lights.
export const LIGHTS = {
  halo: [0xff6a2b, 0xffd27a],
  ember: [0xff5a1f, 0xffc04d],
  nova: [0x7a5cff, 0x46e6ff],
  slate: [0x18d6a3, 0xb6ffe0],
  monolith: [0x2f7bff, 0xff4fa8],
};
export const MODE_SPEED = { quiet: 0.45, normal: 1, turbo: 2.1 };
const CARDS = ['ember', 'nova'],
  SERVERS = ['slate', 'monolith'],
  SLOTS = 8, // cards in the Halo
  STAND = 0.42; // how high the cards are

/* ---- lights that are drawn by the graphics card ---- */
const VERTEX =
    'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  HASH = 'float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }',
  HEAD = `precision mediump float; varying vec2 at; uniform float time, power, load; uniform vec3 a, b, tap; ${HASH}`;
// A wall of small lamps. tap: where you touched it, and when. The ring runs outwards from there.
const LAMPS = `${HEAD} uniform vec2 grid;
  void main() {
    vec2 cell = floor(at * grid), in1 = fract(at * grid) - .5;
    float dot1 = smoothstep(.36, .2, length(in1)),
      own = hash(cell), step1 = floor(time * (1.5 + own * 5.)),
      busy = step(hash(cell + step1), .12 + load * .5),
      wave = smoothstep(.12, 0., abs(fract(cell.y / grid.y - time * .22) - .5) - .02),
      age = time - tap.z,
      far = length((at - tap.xy) * vec2(grid.x / grid.y, 1.)),
      ring = age < 2.5 ? smoothstep(.07, 0., abs(far - age * .75)) * (1. - age / 2.5) : 0.,
      wakes = step(at.y + own * .15, power * 1.2),
      light = wakes * (.07 + busy * .75 + wave * .35) + ring * 1.6;
    gl_FragColor = vec4(mix(a, b, clamp(at.y + ring, 0., 1.)) * light * dot1 + vec3(.012, .014, .02), 1.);
  }`,
  // Water that runs through a tube.
  FLOW = `${HEAD} void main() {
    float run = sin(at.x * 26. - time * (2. + load * 7.)) * .5 + .5;
    gl_FragColor = vec4(mix(a, b, run) * (.12 + power * (.35 + run * .75)), 1.);
  }`,
  // The core of the Halo: light that climbs and turns.
  CORE = `${HEAD} void main() {
    float turn = at.x * 6.2832, y = at.y * 9. - time * (1. + load * 3.),
      w = sin(turn * 2. + y) + sin(turn * 3. - y * 1.7) * .6 + sin(y * 2.3) * .5,
      v = smoothstep(-.4, 1.9, w), age = time - tap.z,
      beat = age < 1.2 ? (1. - age / 1.2) : 0.;
    gl_FragColor = vec4(mix(a, b, v) * (.08 + power * (.35 + v * 1.1) + beat * 1.2), 1.);
  }`,
  // A soft round light on the floor.
  POOL = `${HEAD} void main() {
    float d = length(at - .5) * 2.;
    gl_FragColor = vec4(mix(a, b, d) * pow(max(0., 1. - d), 2.) * (.05 + power * .5), 1.);
  }`;

function lit(shader, colors, extra) {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: shader,
    uniforms: {
      time: { value: 0 },
      power: { value: 1 },
      load: { value: 0.4 },
      tap: { value: new THREE.Vector3(0.5, 0.5, -99) },
      a: { value: new THREE.Color(colors[0]) },
      b: { value: new THREE.Color(colors[1]) },
      ...extra,
    },
  });
  if (shader === POOL) Object.assign(m, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  return m;
}
const body = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x5a6480 }),
  solid = kit => {
    const m = kit.mesh(body, false);
    m.receiveShadow = false;
    return m;
  };

/* ---- the parts ---- */
// One turning fan. Its ring is a light.
function fan(r, colors, ring) {
  const g = new THREE.Group(),
    k = new Kit();
  k.cyl(r * 0.24, r * 0.24, 0.012, 0, -0.006, 0, STEEL, { seg: 10 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    k.add(new THREE.BoxGeometry(r * 0.72, 0.003, r * 0.26), EDGE, Math.cos(a) * r * 0.55, 0, Math.sin(a) * r * 0.55, {
      ry: -a,
      rx: 0.5,
    });
  }
  const blades = solid(k);
  blades.name = 'blades';
  g.add(blades, new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.06, 5, 28).rotateX(Math.PI / 2), ring));
  return g;
}
// A card stands on its short end. +x is the side with the fans, and -z is the edge that goes into the core.
function card(id, add) {
  const g = new THREE.Group(),
    k = new Kit(),
    big = id === 'nova',
    h = big ? 0.36 : 0.29,
    d = big ? 0.155 : 0.13,
    w = big ? 0.05 : 0.04,
    colors = LIGHTS[id],
    ring = add(new THREE.MeshBasicMaterial({ color: colors[0] })),
    shell = big ? '#e6e9f2' : BLACK;
  k.box(w, h, d, 0, 0, 0, shell, { r: 0.012 })
    .box(w * 0.5, h * 0.96, 0.02, -w * 0.1, h * 0.02, -d / 2 - 0.008, '#c9973f', { r: 0 }) // gold contacts
    .box(0.004, h * 1.02, d * 1.03, -w / 2 - 0.004, -h * 0.01, 0, EDGE, { r: 0 }) // the plate at the back
    .box(w * 1.06, 0.012, d * 1.04, 0, h - 0.004, 0, big ? '#b9a7ff' : '#ff7a3a', { r: 0 });
  g.add(solid(k));
  const n = big ? 3 : 2,
    r = Math.min(d * 0.42, h / n / 2.25);
  for (let i = 0; i < n; i++) {
    const f = fan(r, colors, ring);
    f.rotation.z = -Math.PI / 2;
    f.position.set(w / 2 + 0.003, (h / n) * (i + 0.5), 0);
    g.add(f);
  }
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, h * 0.86), add(lit(FLOW, colors)));
  strip.position.set(0, h / 2, d / 2 + 0.002);
  g.add(strip);
  return g;
}
// The Halo: eight places around a core of light.
function halo(add) {
  const g = new THREE.Group(),
    k = new Kit();
  k.cyl(0.36, 0.42, 0.06, 0, 0, 0, STONE, { seg: 8 })
    .cyl(0.16, 0.3, 0.26, 0, 0.06, 0, BLACK, { seg: 8 })
    .cyl(0.34, 0.2, 0.06, 0, STAND - 0.08, 0, STONE, { seg: 8 })
    .cyl(0.12, 0.12, 0.03, 0, STAND + 0.4, 0, STONE, { seg: 8 });
  for (let i = 0; i < SLOTS; i++) {
    const a = ((i + 0.5) / SLOTS) * Math.PI * 2,
      p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    k.rod(p(0.33, STAND - 0.03), p(0.37, STAND + 0.2), 0.008, STEEL).rod(
      p(0.37, STAND + 0.2),
      p(0.12, STAND + 0.42),
      0.008,
      STEEL,
    );
  }
  g.add(solid(k));
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.44, 24, 1, true), add(lit(CORE, LIGHTS.halo)));
  core.position.y = STAND + 0.18;
  core.userData.part = { kind: 'core', id: 'halo' };
  const line = new THREE.Mesh(
    new THREE.TorusGeometry(0.355, 0.008, 5, 8).rotateX(Math.PI / 2),
    add(lit(FLOW, LIGHTS.halo)),
  );
  line.rotation.y = Math.PI / 8;
  line.position.y = STAND - 0.02;
  g.add(core, line);
  return g;
}
const slotAt = i => {
  const a = (i / SLOTS) * Math.PI * 2;
  return { a, x: Math.sin(a) * 0.215, z: Math.cos(a) * 0.215, y: STAND - 0.015 };
};
function server(id, add) {
  const g = new THREE.Group(),
    k = new Kit(),
    big = id === 'monolith',
    [w, h, d] = big ? [0.8, 2.05, 0.6] : [0.5, 1.3, 0.42],
    colors = LIGHTS[id];
  k.box(w, h, d, 0, 0.05, 0, BLACK, { r: 0.02 })
    .box(w * 1.06, 0.05, d * 1.06, 0, 0, 0, STONE, { r: 0.01 })
    .box(w * 1.03, 0.025, d * 1.03, 0, h + 0.045, 0, EDGE, { r: 0.008 });
  for (const side of [-1, 1])
    for (let i = 0; i < 9; i++) k.box(0.01, h * 0.055, d * 0.7, (side * w) / 2, 0.14 + (i * h) / 10, 0, EDGE, { r: 0 });
  g.add(solid(k));
  const face = (fw, x, grid) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(fw, h * 0.9),
      add(lit(LAMPS, colors, { grid: { value: new THREE.Vector2(...grid) } })),
    );
    m.position.set(x, h * 0.5 + 0.05, d / 2 + 0.003);
    m.userData.part = { kind: 'lamps', id };
    g.add(m);
  };
  if (!big) face(w * 0.86, 0, [16, 40]);
  else {
    face(w * 0.27, -w * 0.32, [9, 64]);
    face(w * 0.27, w * 0.32, [9, 64]);
    // The water goes down one side of the middle and up on the other.
    const P = [];
    for (let i = 0; i <= 8; i++) {
      const y = 0.22 + (i / 8) * h * 0.82,
        s = i % 2 ? 1 : -1;
      P.push(new THREE.Vector3(s * 0.085, y, 0), new THREE.Vector3(-s * 0.085, y + 0.02, 0.01));
    }
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 120, 0.017, 7),
      add(lit(FLOW, colors)),
    );
    tube.position.z = d / 2 + 0.03;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.34, h * 0.92, 0.09),
      new THREE.MeshPhongMaterial({
        color: 0x9fc4ff,
        transparent: true,
        opacity: 0.13,
        shininess: 120,
        depthWrite: false,
      }),
    );
    glass.position.set(0, h * 0.5 + 0.05, d / 2 + 0.035);
    g.add(tube, glass);
  }
  Object.assign(g.userData, { id, tall: h, half: w / 2 });
  return g;
}

/* ---- all your machines together ---- */
// list: what is plugged in, by id. spots: where the Halo and then each server stands, [x, z, quarter turns].
export class Machines {
  group = new THREE.Group();
  cards = [];
  servers = [];
  #lights = [];
  #blades = [];
  #time = 0;
  #power = 0;
  #spin = 0;
  constructor(list, spots) {
    const add = m => (this.#lights.push(m), m),
      put = (o, [x, z, r = 0], size) => {
        o.position.set(x, 0, z);
        o.rotation.y = (r * Math.PI) / 2;
        const pool = new THREE.Mesh(
          new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2),
          add(lit(POOL, LIGHTS[o.userData.id])),
        );
        pool.position.y = 0.015;
        o.add(pool);
        this.group.add(o);
      };
    if (list.length === 1 && CARDS.includes(list[0])) {
      // One card alone, for the shop.
      const c = card(list[0], add);
      c.position.y = 0.25;
      c.scale.setScalar(2.4);
      this.group.add(c);
    }
    if (list.includes('halo')) {
      this.halo = halo(add);
      Object.assign(this.halo.userData, { id: 'halo', tall: 0.95, half: 0.36 });
      for (const id of list.filter(id => CARDS.includes(id)).slice(0, SLOTS)) {
        const c = card(id, add),
          i = this.cards.length,
          at = slotAt([0, 4, 2, 6, 1, 5, 3, 7][i]); // the first ones stand opposite each other
        c.position.set(at.x, at.y, at.z);
        c.rotation.y = at.a;
        c.userData = { id, at, home: c.position.clone() };
        c.traverse(m => (m.userData.part ||= { kind: 'card', id, i }));
        this.cards.push(c);
        this.halo.add(c);
      }
      put(this.halo, spots[0], 2.6);
    }
    for (const id of list.filter(id => SERVERS.includes(id)).slice(0, spots.length - 1)) {
      const s = server(id, add);
      put(s, spots[this.servers.length + 1], id === 'slate' ? 2.2 : 3.2);
      this.servers.push(s);
    }
    this.group.traverse(m => m.name === 'blades' && this.#blades.push(m));
  }
  get all() {
    return [this.halo, ...this.servers].filter(Boolean);
  }
  // on: the switch. mode: how fast. Everything wakes up and falls asleep slowly.
  tick(dt, { on, mode }) {
    const load = { quiet: 0.2, normal: 0.5, turbo: 1 }[mode];
    this.#time += dt;
    this.#power += ((on ? 1 : 0) - this.#power) * Math.min(1, dt * (on ? 1.3 : 2.4));
    this.#spin += ((on ? MODE_SPEED[mode] : 0) - this.#spin) * Math.min(1, dt * 1.1);
    for (const m of this.#lights)
      if (m.uniforms) {
        const u = m.uniforms;
        u.time.value = this.#time;
        u.power.value = this.#power;
        u.load.value += (load - u.load.value) * Math.min(1, dt * 2);
      } else m.color.setHex((m.userData.color ??= m.color.getHex())).multiplyScalar(0.1 + 0.9 * this.#power);
    for (const b of this.#blades) b.rotation.y += dt * 13 * this.#spin;
  }
  // You touched a light: a ring runs over it. uv: where.
  touch(mesh, uv) {
    mesh.material.uniforms.tap.value.set(uv?.x ?? 0.5, uv?.y ?? 0.5, this.#time);
  }
  // Everything answers at once.
  beat() {
    this.group.traverse(m => m.material?.uniforms?.tap && this.touch(m));
  }
  dispose() {
    this.group.traverse(m => m.geometry?.dispose());
    for (const m of this.#lights) m.dispose();
  }
}
