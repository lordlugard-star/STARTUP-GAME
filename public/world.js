// The 3D side: room, furniture, people, camera, clicking and walking.
import * as THREE from 'three';
import { makeProp, makePerson, makeSign, spotWorld } from './props.js';
import { buildTown, BOUNDS, FRONT, PEOPLE } from './town.js';
import { INTERIORS, STREET_STAFF } from './interiors.js';
import { OFFICE_ROOMS } from './office-rooms.js';
import './office-things.js';
import { fetchRoom, makeBaked } from './baked-room.js';
import { makeSetup } from './setup.js';
import { Machines } from './machine-models.js';
import { LAYOUT as studentRoom } from './student-room.js';
import { LAYOUT as flat } from './flat.js';
import { LAYOUT as studio } from './studio.js';
import { LAYOUT as loft } from './loft.js';
import { LAYOUT as villa } from './villa.js';
import { dune, penthouse } from './baked-homes.js';
import { makeTower } from './tower.js';
import { lightDesk } from './desk.js';

// r = quarter turns. 0 faces the camera, 1 faces right.
export const OFFICES = { garage: studentRoom, flat, studio, loft, villa, dune, penthouse };
// When the light goes: until which second, and how much light is left. It comes back the other way round.
const FLICKER = [
  [0.08, 0.3],
  [0.2, 1],
  [0.28, 0.15],
  [0.5, 0.8],
  [0.58, 0.1],
  [0.72, 0.45],
];
const PACE = 1.9,
  JOG = 3.6,
  RIDE = 7, // with your own motorbike
  CELL = 0.25,
  DOOR = 1.35,
  WALL = 2.7,
  FOV = 32,
  // In the street the camera is lower and its lens wider, and it looks up a little: the desk is much bigger than you.
  STREET_VIEW = { fov: 50, reach: 15.5, up: 0.14, yaw: 0.55, pitch: 0.34 },
  SHOT_TIME = 11; // seconds
// The angles of the camera at your desk. turn: from right behind you to the side. at: what it looks at, as along the desk, height
// and in front of it. wide: how many metres you see from left to right.
const SHOTS = [
  { turn: 0.62, pitch: 0.2, reach: 2.5, wide: 1.9, at: [0.05, 0.98, 0.05] }, // over your shoulder
  { turn: 1.12, pitch: 0.1, reach: 2.2, wide: 1.6, at: [0, 0.98, 0.28] }, // beside you, the light on your face
  { turn: 0.34, pitch: 0.46, reach: 2.4, wide: 2.8, at: [0, 0.9, 0.1] }, // the whole corner
];
export const LABELS = {
  desk: 'Your desk',
  bed: 'Bed',
  kitchen: 'Kitchen',
  fridge: 'Fridge',
  coffee: 'Coffee',
  arcade: 'Games',
  phone: 'Phone',
  door: 'Front door',
  machines: 'Your machines',
};

// Joins a prop's many small parts into one shape, so the graphics chip has far less to do.
const plain = new THREE.MeshLambertMaterial({ vertexColors: true });
function bake(group) {
  group.updateMatrixWorld(true);
  const pos = [],
    nor = [],
    col = [],
    keep = [],
    inv = group.matrixWorld.clone().invert();
  group.traverse(m => {
    if (!m.isMesh) return;
    const mat = m.material,
      M = inv.clone().multiply(m.matrixWorld);
    if (
      Array.isArray(mat) ||
      mat.transparent ||
      mat.map ||
      mat.isMeshBasicMaterial ||
      mat.vertexColors ||
      mat.emissive?.getHex()
    ) {
      const c = new THREE.Mesh(m.geometry, mat);
      c.name = m.name;
      c.applyMatrix4(M);
      keep.push(c);
      return;
    }
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(M);
    if (mat.flatShading) g.computeVertexNormals();
    pos.push(...g.attributes.position.array);
    nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(mat.color.r, mat.color.g, mat.color.b);
    g.dispose();
  });
  const out = new THREE.Group();
  if (pos.length) {
    const g = new THREE.BufferGeometry();
    [
      ['position', pos],
      ['normal', nor],
      ['color', col],
    ].forEach(([k, v]) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)));
    out.add(new THREE.Mesh(g, plain));
  }
  keep.forEach(k => out.add(k));
  return out;
}
const cache = {};
const prop = name => {
  if (cache[name]) return cache[name].clone();
  const g = makeProp(name);
  return g.userData.kind ? g : (cache[name] = bake(g)).clone();
};

// The café is another place in the evening, and at the weekend. The office is the floor that you rent.
const roomOf = (id, hour, weekend, floor) =>
  id === 'office'
    ? OFFICE_ROOMS[floor]
    : INTERIORS[id !== 'cafe' ? id : hour >= 19 || hour < 6 ? 'nightshift' : weekend ? 'glasshouse' : 'cafe'];

export class World {
  constructor(canvas, low) {
    this.low = low;
    this.canvas = canvas;
    this.people = new Map();
    this.targets = [];
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !low,
      powerPreference: 'high-performance',
    }));
    r.setPixelRatio(low ? Math.min(devicePixelRatio, 1) * 0.8 : Math.min(devicePixelRatio, 1.5));
    r.shadowMap.enabled = !low;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color();
    this.scene.fog = new THREE.Fog(0xffffff, 90, 260);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, 1, 260);
    this.setArea('quartier');
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9a8672, 1.5);
    this.sun = new THREE.DirectionalLight(0xfff1d6, 2);
    if (!low) {
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1024, 1024);
      this.sun.shadow.bias = -0.0008;
      this.sun.shadow.normalBias = 0.03;
    }
    this.setPower(true, true);
    this.bulbs = [0, 1].map(() => new THREE.PointLight(0xffb45e, 0, 7.5, 1.4)); // the lamps of a home that has them
    for (const b of this.bulbs) b.visible = false;
    this.gold = new THREE.Color(0xffc080);
    this.scene.add(this.hemi, this.sun, this.sun.target, ...this.bulbs);
    this.yaw = 0.72;
    this.pitch = 0.62;
    this.zoom = 1;
    this.pan = new THREE.Vector3();
    this.focus = null;
    this.reach = 0;
    this.ray = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.46, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x49c46b, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.ring.position.y = 0.03;
    this.glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.glow.visible = false;
    this.scene.add(this.glow);
    this.winMat = new THREE.MeshBasicMaterial({ color: 0xbfe6ff });
    // Shown under a building's inside, in place of the town
    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: 0xcfc8b8 }),
    );
    this.ground.position.set(5, -0.2, 5);
    this.ground.visible = false;
    this.scene.add(this.ground);
    // The town has its light in its colors, so this catches the shadows of the people in the street.
    this.shade = new THREE.Mesh(
      new THREE.PlaneGeometry(BOUNDS.x1 - BOUNDS.x0, BOUNDS.z1 - FRONT).rotateX(-Math.PI / 2),
      new THREE.ShadowMaterial({ color: 0x3a2030, opacity: 0.32, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    this.shade.position.set((BOUNDS.x0 + BOUNDS.x1) / 2, 0.02, (BOUNDS.z1 + FRONT) / 2);
    this.shade.receiveShadow = true;
    this.shade.visible = !low;
    this.scene.add(this.shade);
    this.controls();
    this.resize();
    this.onresize = () => this.resize();
    addEventListener('resize', this.onresize);
  }
  // Gives the memory of the graphics chip back. Call it before you make a new World.
  dispose() {
    removeEventListener('resize', this.onresize);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  // The university in the street has the name and the colours of yours.
  setCampus(campus) {
    this.campus = campus;
    this.town?.setCampus(campus);
  }
  // The streets around your home look different in each area.
  setArea(area) {
    if (area === this.area) return;
    this.area = area;
    if (this.town) {
      this.scene.remove(this.town.group);
      this.town.dispose();
    }
    this.town = buildTown(this.low, area, this.campus);
    this.scene.add(this.town.group);
  }

  /* ---- room ---- */
  // setup: what stands on your desk, see deskSetup in rules/tech.js.
  // machines: what is plugged in, see plugged in rules/machines.js.
  build(officeId, upgrades, setup = null, machines = []) {
    this.setArea(OFFICES[officeId].area);
    this.home = [officeId, upgrades, setup, machines];
    this.inside = null;
    this.town.group.visible = true;
    this.shade.visible = !this.low;
    this.ground.visible = false;
    for (const e of this.people.values()) if (!e.away) e.g.visible = true; // see lift
    this.makeRoom(OFFICES[officeId], upgrades);
  }
  makeRoom(o, upgrades = [], id = null) {
    this.o = o;
    this.near = null;
    this.setup = null;
    this.machines?.dispose();
    this.machines = null;
    this.high = false;
    if (this.room) {
      this.scene.remove(this.room);
      this.giveBack(this.room);
    }
    const room = (this.room = new THREE.Group());
    this.scene.add(room);
    this.targets = [];
    this.items = {};
    this.staffDesks = [];
    const box = (w, h, d, c, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || new THREE.MeshLambertMaterial({ color: c }));
      m.position.set(x, y, z);
      m.userData.own = true;
      m.receiveShadow = true;
      room.add(m);
      return m;
    };
    this.shell = o.baked ? makeBaked(o, this.low) : o.shell ? o.shell(o, this.low, this.winMat) : null;
    if (this.shell) room.add(this.shell);
    else this.plainShell(o, box);
    if (!o.estate && !o.baked) this.lowWalls(o, box);
    const doorX = o.doorX ?? DOOR;
    this.tower = o.tower ? makeTower(this.low) : null;
    if (this.tower) room.add(this.tower);
    else if (!id) box(1.3, 0.02, FRONT + 0.3 - o.d, 0xe6d3ae, doorX, -0.02, (FRONT + 0.3 + o.d) / 2);
    this.decorate(o, upgrades, id);
    // Walking map
    this.gw = Math.round((BOUNDS.x1 - BOUNDS.x0) / CELL);
    this.gd = Math.round((BOUNDS.z1 - BOUNDS.z0) / CELL);
    this.grid = new Uint8Array(this.gw * this.gd);
    this.fill(BOUNDS.x0, BOUNDS.z0, BOUNDS.x1, FRONT, 1);
    this.fill(0.1, (o.z0 ?? 0) + 0.1, o.w - 0.1, o.d - 0.15, 0);
    // A simple room has a front wall: the row of the map just outside stays closed, and only the door below opens it.
    if (!id) this.fill(0.2, o.d + (o.estate ? 0.2 : 0.3), o.w, FRONT, 0);
    else this.fill(BOUNDS.x0, FRONT, BOUNDS.x1, BOUNDS.z1, 1);
    if (id) this.fill(o.w - 0.1, 0, BOUNDS.x1, FRONT, 1);
    if (!id) for (const b of [...this.town.blocks, ...(o.blocks || [])]) this.fill(...b, 1);
    for (const [type, x, z, r, tap] of o.items) {
      const { g } = this.place(type, x, z, r, upgrades, tap && id);
      if (o.ghosts?.includes(type)) g.visible = false;
    }
    for (const s of o.solids || []) this.solid(...s.slice(0, 5), s[5] === 1 ? id : s[5], s[6]);
    for (const [type, x, z, r] of o.up?.items || []) {
      const { g } = this.place(type, x, z, r, upgrades, null, o.up.y);
      if (o.ghosts?.includes(type)) g.visible = false;
    }
    // Before you buy the soft sofa, a home can have an older one in the same place.
    if (o.sofa && (upgrades.includes('sofa') || o.models?.oldSofa))
      this.place(upgrades.includes('sofa') ? 'sofa' : 'oldSofa', ...o.sofa);
    if (!id && upgrades.includes('bike')) this.place('moto', ...(o.bike || [11.5, 9.85, 0]));
    this.seats = {};
    if (id) {
      // In a baked room the chairs and desks are in the file, a bit higher than ours. Ours only say where to sit.
      for (const [k, [x, z, r, y = 0.05]] of Object.entries(o.baked ? { ...o.chairs, ...o.desks } : o.chairs)) {
        this.seats[k] = this.place('chair', x, z, r, [], null, o.baked ? y : 0);
        if (o.baked) this.seats[k].g.visible = false;
      }
      if (!o.baked)
        for (const [k, [x, z, r, tap]] of Object.entries(o.desks))
          this.seats[k] = this.place('staffdesk', x, z, r, [], tap && id);
      // You sit down at your own desk, on the seat of the same name.
      if (o.baked && this.seats.desk) this.items.desk = { ...this.seats.desk, top: 1.3 };
    } else if (!o.desksWhenHired) o.desks.forEach((d, i) => this.deskFor(i));
    if (!id && this.home[3].length) this.addMachines(o.machines);
    this.place('door', doorX, o.d - (o.estate ? 0.08 : 0.02), 0, upgrades);
    this.fill(doorX - 0.4, o.d - 1, doorX + 0.4, id ? o.d : FRONT + 0.2, 0);
    if (id)
      for (const [act, m] of Object.entries(o.me))
        this.items[id + ':' + act] =
          typeof m === 'string'
            ? this.seats[m]
            : { x: m[2], z: m[3], top: 1.4, spot: new THREE.Vector3(m[0], 0, m[1]) };
    else
      for (const p of Object.values(this.town.places)) {
        const s = p.foot.getSize(new THREE.Vector3()),
          hit = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
        p.foot.getCenter(hit.position);
        hit.userData = { type: p.id, own: true, foot: p.foot };
        room.add(hit);
        this.targets.push(hit);
        this.items[p.id] = p;
      }
    const c = this.sun.shadow.camera,
      s = 14;
    Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 });
    c.updateProjectionMatrix();
    this.pan.set(0, 0, 0);
    this.focus = null;
    this.resize();
  }
  // What every simple room has: a base, a cap on the high walls, and low walls at the front and right with a gap for the door.
  lowWalls(o, box) {
    box(o.w + 0.4, 0.3, o.d + 0.4, o.trim, o.w / 2 - 0.05, -0.17, o.d / 2 - 0.05);
    box(o.w + 0.3, 0.1, 0.3, o.trim, o.w / 2 - 0.1, WALL + 0.05, -0.1);
    box(0.3, 0.1, o.d + 0.2, o.trim, -0.1, WALL + 0.05, o.d / 2);
    box(DOOR - 0.55, 0.45, 0.14, o.wall, (DOOR - 0.55) / 2, 0.22, o.d - 0.02);
    box(o.w - DOOR - 0.55, 0.45, 0.14, o.wall, (o.w + DOOR + 0.55) / 2, 0.22, o.d - 0.02);
    box(0.14, 0.45, o.d, o.wall, o.w - 0.02, 0.22, o.d / 2);
  }
  // Walls in one colour, with windows. Used by every room without its own shell.
  plainShell(o, box) {
    box(o.w, 0.04, o.d, o.floor, o.w / 2, -0.02, o.d / 2);
    this.paintFloor(o);
    box(o.w + 0.2, WALL, 0.2, o.wall, o.w / 2 - 0.1, WALL / 2, -0.1);
    box(0.2, WALL, o.d, o.wall, -0.1, WALL / 2, o.d / 2);
    box(o.w, 0.14, 0.05, o.trim, o.w / 2, 0.07, 0.02);
    box(0.05, 0.14, o.d, o.trim, 0.02, 0.07, o.d / 2);
    for (let i = 0; i < o.windows; i++) {
      const z = 1.6 + i * 1.7;
      if (z > o.d - 2.6) break;
      box(0.05, 1.15, 1.3, 0xffffff, 0.02, 1.75, z);
      box(0.06, 1, 1.15, 0, 0.03, 1.75, z, this.winMat);
      box(0.07, 1, 0.05, 0xffffff, 0.035, 1.75, z);
    }
    if (o.windows > 1)
      for (const x of o.back || [o.w - 1.6, o.w - 3.9, 2.2].slice(0, o.windows)) {
        box(1.5, 0.8, 0.05, 0xffffff, x, 2.05, 0.02);
        box(1.36, 0.66, 0.06, 0, x, 2.05, 0.03, this.winMat);
      }
    if (o.band) {
      box(o.w, 0.9, 0.04, o.band, o.w / 2, 0.45, 0.01);
      box(0.04, 0.9, o.d, o.band, 0.01, 0.45, o.d / 2);
    }
  }
  // The floor: checker tiles, planks of wood, big marble tiles or a carpet.
  paintFloor(o) {
    const at = [],
      col = [],
      a = new THREE.Color(o.tile),
      quad = (x0, z0, x1, z1, c, y = 0.003) => {
        at.push(x0, y, z0, x0, y, z1, x1, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
        for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b);
      };
    if (o.look === 'wood') {
      for (let j = 0, z = 0; z < o.d - 0.01; j++, z += 0.5)
        for (let x = -((j * 1.3) % 2.6); x < o.w; x += 2.6)
          if ((j + Math.round(x)) % 3)
            quad(Math.max(0, x) + 0.02, z + 0.02, Math.min(o.w, x + 2.56), Math.min(o.d, z + 0.48), a);
    } else if (o.look === 'marble') {
      for (let x = 0; x < o.w; x += 2)
        for (let z = 0; z < o.d; z += 2) quad(x + 0.03, z + 0.03, Math.min(o.w, x + 1.97), Math.min(o.d, z + 1.97), a);
    } else if (o.look === 'carpet') {
      quad(0.5, 0.5, o.w - 0.5, o.d - 0.5, a);
      quad(0.7, 0.7, o.w - 0.7, o.d - 0.7, new THREE.Color(o.floor), 0.004);
    } else
      for (let x = 0; x < o.w; x++)
        for (let z = 0; z < o.d; z++) if ((x + z) % 2) quad(x, z, Math.min(o.w, x + 1), Math.min(o.d, z + 1), a);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, plain);
    m.userData.own = m.receiveShadow = true;
    this.room.add(m);
  }
  // Things on the walls, lamps, signs and pools of coloured light. None of them is in the way when you walk.
  // hang: [thing, how far along, height, 'left' for the left wall]. signs: [words, along, height, options].
  decorate(o, upgrades = [], id = null) {
    const hang = (m, along, y, side) => {
      m.position.set(side === 'left' ? 0.06 : along, y, side === 'left' ? along : (o.z0 ?? 0) + 0.06);
      if (side === 'left') m.rotation.y = Math.PI / 2;
      this.room.add(m);
    };
    for (const [type, along, y, side] of o.hang || []) hang(prop(type), along, y, side);
    if (!id && upgrades.includes('art'))
      for (const [x, y, z] of o.art || []) {
        const m = prop('frame');
        hang(m, x, y);
        if (z !== undefined) m.position.z = z; // on a wall that is not the one at the back
      }
    for (const [text, along, y, opts = {}] of o.signs || []) {
      const m = makeSign(text === '{board}' ? this.board || 'Welcome' : text, opts);
      m.userData.own = true;
      hang(m, along, y, opts.side);
      if (opts.out) m.position.z += opts.out; // in front of something that hangs there
    }
    for (const [type, x, z, turn = 0] of o.lamps || []) {
      const m = prop(type);
      m.position.set(x, 0, z);
      m.rotation.y = (turn * Math.PI) / 2;
      this.room.add(m);
    }
    for (const [x, z, r, color, strength = 0.22] of o.light || []) {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(r, 26).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: strength, depthWrite: false }),
      );
      m.position.set(x, 0.012, z);
      m.userData.own = true;
      this.room.add(m);
    }
  }
  // The desk of the i-th person in the team, or null when there is none. At home it only appears once somebody needs it.
  deskFor(i) {
    if (this.inside) return this.seats[i] || null;
    if (!this.o.desks[i]) return null;
    const [x, z, r = 0] = this.o.desks[i];
    return (this.staffDesks[i] ||= this.place('staffdesk', x, z, r, this.home[1]));
  }
  // Where the i-th person waits when there are more people than desks.
  standing(i) {
    const [a, b] = this.freeNear(this.cell({ x: this.o.w * 0.4 + (i % 4) * 0.8, z: this.o.d * 0.6 + (i >> 2) * 0.7 }));
    return this.middle(a, b);
  }
  fill(x0, z0, x1, z1, v) {
    const [a, b] = this.cell({ x: x0 + 0.01, z: z0 + 0.01 }),
      [c, d] = this.cell({ x: x1 - 0.01, z: z1 - 0.01 });
    for (let j = b; j <= d; j++) this.grid.fill(v, j * this.gw + a, j * this.gw + c + 1);
  }
  indoors(p) {
    return p.x > -0.2 && p.z < this.o.d && p.x < this.o.w;
  }
  // y: how high the floor is. Upstairs nothing goes on the walking map, see climb.
  place(type, x, z, r, up = [], tap, y = 0) {
    const isDesk = type === 'desk' || type === 'staffdesk',
      own = this.o.models || {}, // what this room has instead of the usual things
      better = type === 'desk' && up.includes('goodDesk');
    const usual =
        {
          desk: up.includes('goodDesk') ? 'desk2' : 'desk',
          staffdesk: 'desk',
          bed: up.includes('goodBed') ? 'bed2' : 'bed',
          coffee: up.includes('coffeeMachine') ? 'coffee2' : 'coffee',
          arcade: up.includes('bigArcade') ? 'arcade2' : 'arcade',
        }[type] || type,
      model =
        (type === 'staffdesk' && own.staffdesk) || own[usual] || (usual.endsWith('2') ? usual : own[type] || usual);
    const g = new THREE.Group(),
      body = prop(model);
    g.add(body);
    g.position.set(x, y, z);
    g.rotation.y = (r * Math.PI) / 2;
    const b = new THREE.Box3().setFromObject(body),
      size = b.getSize(new THREE.Vector3());
    const spots = body.userData.spots || {},
      spot = Object.keys(spots)[0];
    if (isDesk) {
      const ch = prop((better ? own.chair2 : own.chair) || 'chair'),
        at = spots.work.at;
      ch.position.set(at[0], 0, at[2]);
      ch.rotation.y = Math.PI;
      ch.name = 'chair';
      g.add(ch);
    }
    g.traverse(m => {
      if (m.isMesh) {
        if (!body.userData.kind) m.castShadow = m.receiveShadow = true;
      }
    });
    this.room.add(g);
    g.updateMatrixWorld(true);
    const local = (lx, lz) => new THREE.Vector3(lx, 0, lz).applyMatrix4(g.matrixWorld);
    const item = { type, chair: type === 'chair', g, x, z, r, size, front: b.max.z, y };
    if (type === 'door') item.leaf = body;
    if (spot) {
      item.art = body;
      item.artSpot = spot;
      item.spot = spotWorld(body, spot).from;
    } else item.spot = local(0, b.max.z + (type === 'door' ? 0.5 : 0.42));
    if (type !== 'rug' && !y) {
      const fb = new THREE.Box3().setFromObject(g).expandByScalar(type === 'door' ? -0.02 : 0.08);
      this.fill(fb.min.x, fb.min.z, fb.max.x, fb.max.z, 1);
    }
    if (LABELS[type] || tap) {
      const wb = new THREE.Box3().setFromObject(g),
        s = wb.getSize(new THREE.Vector3()),
        hit = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
      wb.getCenter(hit.position);
      hit.userData = { type: tap || type, own: true, foot: wb };
      this.room.add(hit);
      this.targets.push(hit);
      item.top = wb.max.y;
      this.items[tap || type] = item;
    }
    if (type === 'desk' && !this.inside && this.home[2]) {
      this.deskPlace = { g, body, x, z, r };
      this.equip(this.home[2]);
    }
    return item;
  }
  // Something that is part of a baked room: you walk around it, and with tap you can click it as the thing of that name. flat: you walk on it.
  solid(x0, z0, x1, z1, tall, tap, flat) {
    if (!flat) this.fill(x0, z0, x1, z1, 1);
    if (!tap) return;
    const foot = new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, tall, z1)),
      hit = new THREE.Mesh(
        new THREE.BoxGeometry(x1 - x0, tall, z1 - z0),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
    foot.getCenter(hit.position);
    hit.userData = { type: tap, own: true, foot };
    this.room.add(hit);
    this.targets.push(hit);
    this.items[tap] = { type: tap, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: 0, top: tall, spot: this.beside(foot) };
  }
  // The Halo and the servers, in the places that this home has for them. You walk up to the first one.
  addMachines(spots) {
    this.machines = new Machines(this.home[3], spots);
    this.room.add(this.machines.group);
    for (const o of this.machines.all) {
      const { x, z } = o.position,
        half = o.userData.half,
        foot = new THREE.Box3(
          new THREE.Vector3(x - half, 0, z - half),
          new THREE.Vector3(x + half, o.userData.tall, z + half),
        ),
        hit = new THREE.Mesh(
          new THREE.BoxGeometry(half * 2, foot.max.y, half * 2).translate(x, foot.max.y / 2, z),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
      hit.userData = { type: 'machines', own: true, foot };
      this.room.add(hit);
      this.targets.push(hit);
      this.fill(foot.min.x, foot.min.z, foot.max.x, foot.max.z, 1);
      this.items.machines ||= { type: 'machines', x, z, r: 0, top: foot.max.y, spot: this.beside(foot) };
    }
  }
  // The nearest free floor next to something, in front of it if possible.
  beside({ min, max }) {
    const x = (min.x + max.x) / 2,
      z = (min.z + max.z) / 2,
      far = 0.35,
      tries = [
        [x, max.z + far],
        [min.x - far, z],
        [max.x + far, z],
        [x, min.z - far],
      ].map(([x, z]) => new THREE.Vector3(x, 0, z));
    return tries.find(p => this.isFree(p)) || tries[0];
  }
  isFree(p) {
    const [i, j] = this.cell(p);
    return !this.grid[j * this.gw + i];
  }
  // Puts your setup on your desk, and takes away what was there before. A desk or chair of your own takes the place of the
  // one that the home has. The light of a setup reaches far, so this comes after the walking map.
  equip(own) {
    const { g, body, x, z, r } = this.deskPlace,
      onTop = body.getObjectByName('onTop');
    if (this.setup) {
      g.remove(this.setup.group);
      this.giveBack(this.setup.group);
    }
    this.home[2] = own;
    onTop.visible = !(own.computer || own.screen || own.keys || own.tablet);
    for (const part of onTop.parent.children) if (part !== onTop) part.visible = !own.desk;
    g.getObjectByName('chair').visible = !own.chair;
    this.setup = makeSetup(own, body.userData.desk, {
      seat: body.userData.spots.work.at,
      wall: this.o.deskWall ?? (r === 1 ? x : z - (this.o.z0 ?? 0)),
      side: r === 1 ? -1 : 1,
      comb: this.o.comb,
      low: this.low,
    });
    g.add(this.setup.group);
  }
  // Gives the memory of things that were made for one room back to the graphics card.
  giveBack(group) {
    group.traverse(m => {
      if (!m.userData.own) return;
      m.geometry.dispose();
      m.material.map?.dispose(); // the pictures of the signs and the screens
    });
  }
  // Goes close to your desk and stays there until you leave. live: be in the scene, with angles that change slowly.
  // Without it the desk is only shown, for the picture in the Homes app. wide: how much of the view that picture uses, 0 to 1.
  showDesk({ live = false, wide = 1 } = {}) {
    const it = this.items.desk;
    if (this.inside || !it) return;
    const old = this.closeUp || { yaw: this.yaw, pitch: this.pitch, live: false };
    const { yaw, pitch } = old;
    this.closeUp = live && old.live ? old : { yaw, pitch, live, wide, shot: 0, time: 0, turn: 0, tip: 0, zoom: 1 };
    Object.assign(this.closeUp, { x: it.x, z: it.z, side: it.r === 1 ? -1 : 1 });
  }
  endCloseUp() {
    if (!this.closeUp) return;
    this.stepAside(null);
    this.back = { yaw: this.closeUp.yaw, pitch: this.closeUp.pitch }; // the view of the room you had before
    this.closeUp = null;
  }

  /* ---- inside the buildings ---- */
  // board: the words on the school blackboard or the screen of the hub. night: it is Pitch Night, see night in interiors.js.
  // course: what is taught at school today, see lessons.js. Its lecturer stands at the board.
  // floor: which office you rent, see office-rooms.js.
  enter(id, hour = 12, weekend = false, board = '', night = false, course = null, floor = 'small') {
    const o = roomOf(id, hour, weekend, floor);
    this.board = board;
    this.inside = id;
    this.night = night;
    this.town.group.visible = this.shade.visible = false;
    this.ground.visible = !o.baked;
    this.makeRoom(o, [], id);
    for (const e of this.people.values())
      if (e.id !== 'founder') {
        e.g.visible = false;
        e.away = true;
      }
    o.staff.forEach((p, i) => {
      if (night ? p.night === false : p.night === 'only') return;
      let d = night && p.night ? { ...p, ...(p.night === 'only' ? {} : p.night) } : p;
      if (p.teaches && course)
        d = {
          ...p,
          name: course.by,
          job: `Lecturer, ${course.name}`,
          say: [course.says],
          look: { ...p.look, ...course.look },
        };
      if (
        (d.open && (hour < d.open[0] || hour >= d.open[1] || (id === 'school' && weekend))) ||
        (!d.keep && (hour < 6 || hour >= 23))
      )
        return;
      this.addStaff(`in:${id}:${i}`, d, d.seat && this.seats[d.seat]);
    });
    const f = this.people.get('founder');
    this.stand(f);
    f.path = [];
    f.then = null;
    f.pose = 'idle';
    f.g.position.set(o.doorX ?? DOOR, 0, o.d - 0.8);
    this.aim(1);
  }
  // The room will be needed soon.
  expect(id, hour, weekend, floor) {
    const name = roomOf(id, hour, weekend, floor)?.baked;
    if (name) fetchRoom(name).catch(() => {});
  }
  // The people in this building walk out of the door. who: which of them. Returns if there was anybody.
  sendOut(who = () => true) {
    const list = [...this.people.values()].filter(e => String(e.id).startsWith('in:') && !e.leaving && who(e));
    for (const e of list) {
      e.leaving = true;
      this.walk(e.id, this.exit, () => this.removePerson(e.id));
    }
    return list.length > 0;
  }
  get exit() {
    return { x: this.o.doorX ?? DOOR, z: this.o.d - 0.6 };
  }
  leave() {
    const id = this.inside,
      f = this.people.get('founder');
    if (!id) return;
    for (const [k, e] of [...this.people]) if (e.mate || String(k).startsWith('in:')) this.removePerson(k);
    this.stand(f);
    f.path = [];
    f.then = null;
    f.pose = 'idle';
    this.build(...this.home);
    for (const e of this.people.values())
      if (e.away) {
        e.away = false;
        e.g.visible = true;
      }
    f.g.position.copy(this.town.places[id].spot);
    this.aim(1);
  }
  // Someone with a job in one place: standing, seated, or walking their rounds.
  addStaff(id, d, seat) {
    const at = d.at || [seat.x, seat.z, 0],
      e = this.addPerson(id, { ...d.look, ...d.look2 }, { x: at[0], z: at[1] });
    Object.assign(e, {
      staff: d,
      name: d.name,
      job: d.job,
      wait: 2,
      turn: (at[2] * Math.PI) / 2,
      pose: d.pose || 'idle',
    });
    e.g.rotation.y = e.turn;
    if (d.block) {
      const b = this.block();
      e.g.add(b);
    }
    if (seat) this.use(id, seat, e.pose);
    return e;
  }
  block() {
    const b = new THREE.Mesh(
      (this.blockGeo ||= new THREE.BoxGeometry(0.42, 0.22, 0.24)),
      (this.blockMat ||= new THREE.MeshLambertMaterial({ color: 0xa9a294 })),
    );
    b.position.set(0, 0.82, 0.4);
    return b;
  }
  // Your laptop, open on your knees in class.
  lap() {
    const g = new THREE.Group(),
      part = (w, h, d, color, y, z, tilt = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
        m.position.set(0, y, z);
        m.rotation.x = tilt;
        g.add(m);
        return m;
      };
    part(0.36, 0.02, 0.24, 0xb9bec6, 0, 0);
    part(0.36, 0.24, 0.015, 0xb9bec6, 0.12, 0.15, 0.25);
    part(0.32, 0.2, 0.005, 0x9fe0ff, 0.12, 0.14, 0.25).material.emissive.set(0x3d8fb5);
    g.position.set(0, 0.8, 0.5);
    return g;
  }
  // The waitress brings the order to your table.
  serve(what, then) {
    const e = [...this.people.values()].find(e => e.staff?.serves);
    if (!e) return then();
    const [x, z] = e.staff.serves;
    e.wait = 9;
    e.carry = what;
    this.walk(e.id, { x, z }, () => {
      e.carry = null;
      e.pose = 'talk';
      this.faceEach(e.id);
      e.wait = 3;
      then();
    });
  }

  /* ---- people ---- */
  addPerson(id, look, at) {
    const p = makePerson(look),
      g = p.group;
    this.scene.add(g);
    if (id === 'founder') g.add(this.ring);
    const e = { id, p, g, path: [], pose: 'idle', seat: null, then: null };
    g.position.set(at.x, 0, at.z);
    this.people.set(id, e);
    return e;
  }
  removePerson(id) {
    const e = this.people.get(id);
    if (e) {
      this.ring.parent === e.g && e.g.remove(this.ring);
      e.p.person.leave(false);
      e.p.person.dispose();
      this.people.delete(id);
    }
  }
  cell(p) {
    return [
      Math.max(0, Math.min(this.gw - 1, Math.floor((p.x - BOUNDS.x0) / CELL))),
      Math.max(0, Math.min(this.gd - 1, Math.floor((p.z - BOUNDS.z0) / CELL))),
    ];
  }
  middle(i, j) {
    return { x: BOUNDS.x0 + (i + 0.5) * CELL, z: BOUNDS.z0 + (j + 0.5) * CELL };
  }
  freeNear([cx, cz]) {
    let best = null,
      bd = 1e9;
    for (let i = 0; i < this.gw; i++)
      for (let j = 0; j < this.gd; j++)
        if (!this.grid[j * this.gw + i]) {
          const d = (i - cx) ** 2 + (j - cz) ** 2;
          if (d < bd) {
            bd = d;
            best = [i, j];
          }
        }
    return best;
  }
  // The way from one place to another when one of them may be upstairs. o.up.route goes from the foot of the stairs to the top.
  climb(from, to) {
    const up = this.o.up;
    if (!up || !((from.y || 0) > 0.3 || to.y > 0.3)) return this.findPath(from, to);
    const route = up.route.map(([x, y, z]) => ({ x, y, z })),
      foot = route[0],
      high = from.y > up.y - 0.1,
      half = from.y > 0.3 && !high; // on the stairs
    if (to.y > 0.3) {
      const end = { x: to.x, y: up.y, z: to.z };
      if (high) return [end];
      const start = half ? [] : this.findPath(from, foot);
      return start && [...start, ...route.slice(half ? 1 : 0), end];
    }
    const rest = this.findPath(foot, to);
    return rest && [...(high ? route.slice(1).reverse() : []), foot, ...rest];
  }
  findPath(from, to) {
    const W = this.gw,
      a = this.freeNear(this.cell(from)),
      b = this.freeNear(this.cell(to)),
      prev = new Int32Array(W * this.gd).fill(-1),
      s = a[1] * W + a[0],
      e = b[1] * W + b[0];
    const q = [s];
    prev[s] = s;
    for (let h = 0; h < q.length && prev[e] < 0; h++) {
      const c = q[h],
        x = c % W,
        z = (c / W) | 0;
      for (const [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx,
          nz = z + dz,
          n = nz * W + nx;
        if (nx < 0 || nz < 0 || nx >= W || nz >= this.gd || this.grid[n] || prev[n] >= 0) continue;
        prev[n] = c;
        q.push(n);
      }
    }
    if (prev[e] < 0) return null;
    const pts = [];
    for (let c = e; c !== s; c = prev[c]) pts.push(this.middle(c % W, (c / W) | 0));
    pts.reverse();
    // Cut corners where the straight line is clear
    const out = [];
    let cur = this.middle(...a),
      i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !this.clear(cur, pts[j])) j--;
      out.push((cur = pts[j]));
      i = j + 1;
    }
    return out;
  }
  clear(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08);
    for (let i = 0; i <= n; i++)
      for (const [ox, oz] of [
        [0.1, 0.1],
        [-0.1, -0.1],
        [0.1, -0.1],
        [-0.1, 0.1],
      ]) {
        const [x, z] = this.cell({ x: a.x + ((b.x - a.x) * i) / n + ox, z: a.z + ((b.z - a.z) * i) / n + oz });
        if (this.grid[z * this.gw + x]) return false;
      }
    return true;
  }
  stand(e) {
    if (e.seat) {
      e.p.person.leave();
      e.g.position.y = e.seat.y || 0;
      e.turn = null;
      e.seat = null;
      e.key = '';
    }
  }
  // Down to the ground at once, for when somebody comes to see you.
  comeDown(e) {
    if (e.g.position.y > 0.3) e.g.position.set(...this.o.up.route[0]);
  }
  walk(id, to, then) {
    const e = this.people.get(id);
    this.stand(e);
    if (id === 'founder') {
      this.pan.set(0, 0, 0);
      this.endCloseUp();
    }
    e.path = this.climb(e.g.position, to) || [];
    e.then = then;
    e.pose = 'walk';
  }
  // Settle a person at an object: seated, lying down, or standing and facing it.
  use(id, item, pose) {
    const e = this.people.get(id);
    e.path = [];
    e.then = null;
    e.pose = pose;
    if (item.art) {
      e.seat = item;
      e.turn = null;
      e.p.person.use(item.art, item.artSpot);
      if (item.chair) this.seatedPose(e, pose);
    } else if (item.rest) {
      e.g.position.set(item.rest.x, 0, item.rest.z);
      e.turn = item.turn;
    } else {
      e.g.position.set(item.spot.x, item.y || 0, item.spot.z);
      e.turn = Math.atan2(item.x - item.spot.x, item.z - item.spot.z);
    }
  }
  seatedPose(e, pose) {
    e.p.person.play(pose, pose === 'type' ? {} : { seated: true });
  }
  // How high the floor is, in a room with a stage.
  floorAt({ x, z }) {
    const [cx, cz, side, front, y] = this.o.rise;
    return Math.hypot((x - cx) / side, (z - cz) / front) < 1 ? y : 0;
  }
  moveAll(dt, speed) {
    for (const e of this.people.values()) {
      if (e.away) continue;
      const pos = e.g.position,
        pace = e.npc
          ? 1.3
          : e.id === 'founder' && !this.indoors(pos)
            ? this.home[1].includes('bike')
              ? RIDE
              : JOG
            : PACE,
        sp = e.npc ? Math.min(speed, 1.5) : speed;
      if (e.npc || e.staff?.rounds) this.wander(e, dt * sp);
      if (e.path.length) {
        let left = dt * pace * sp;
        while (left > 0 && e.path.length) {
          const t = e.path[0],
            dx = t.x - pos.x,
            dz = t.z - pos.z,
            d = Math.hypot(dx, dz);
          if (d > 0.01) e.turn = Math.atan2(dx, dz);
          if (d <= left) {
            pos.x = t.x;
            pos.z = t.z;
            pos.y = t.y || 0;
            e.path.shift();
            left -= d;
          } else {
            pos.y += (((t.y || 0) - pos.y) * left) / d;
            pos.x += (dx / d) * left;
            pos.z += (dz / d) * left;
            left = 0;
          }
        }
      }
      if (this.o.rise && !e.seat) pos.y += (this.floorAt(pos) - pos.y) * Math.min(1, dt * 14);
      if (!e.path.length && e.pose === 'walk') {
        e.pose = 'idle';
        const f = e.then;
        e.then = null;
        f?.();
      }
      if (e.turn != null) {
        let d = ((e.turn - e.g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        e.g.rotation.y += d * Math.min(1, dt * 12);
      }
      const key = e.pose + (e.pose === 'walk' ? pace : '');
      if (!e.seat && e.key !== key) {
        e.key = key;
        e.p.person.play(
          e.pose === 'sad' ? 'tired' : e.pose,
          e.pose === 'walk' ? { speed: pace, hold: e.carry || undefined } : e.pose === 'sleep' ? { height: 0.02 } : {},
        );
      }
      const f = this.focus;
      const body = e.p.person,
        beat = sp ? Math.min(sp, 2.5) : body.fade < 1 ? 1 : 0; // when the game is paused they still finish sitting down
      if (e.id === 'founder' || !f || Math.abs(pos.x - f.x) < 24) body.update(dt * beat); // nobody sees the far ones
    }
    if (speed)
      this.town.update(
        dt * Math.min(speed, 2),
        [...this.people.values()].map(e => e.g.position),
      );
    const door = this.items.door,
      near = [...this.people.values()].some(
        e => !e.away && Math.hypot(e.g.position.x - door.x, e.g.position.z - door.z) < 1.5,
      );
    this.swing = (this.swing || 0) + ((near ? 1 : 0) - (this.swing || 0)) * Math.min(1, dt * 8);
    door.art?.userData.setOpen?.(this.swing);
    door.leaf?.userData.setOpen?.(this.swing);
  }

  // Passers-by stroll about, and stop when you want to talk.
  addNeighbours() {
    if (!this.low) STREET_STAFF.forEach((d, i) => this.addStaff('st:' + i, d));
    PEOPLE.forEach((look, i) => {
      const e = this.addPerson('npc' + i, look, this.town.stroll());
      e.npc = true;
      e.name = look.name;
      e.wait = i;
      const [a, b] = this.freeNear(this.cell(e.g.position));
      Object.assign(e.g.position, this.middle(a, b));
    });
  }
  wander(e, dt) {
    if (e.held) {
      if (e.path.length) {
        e.path = [];
        e.then = null;
        e.pose = 'idle';
      }
      return;
    }
    if (e.path.length || (e.wait -= dt) > 0) return;
    e.wait = 2 + Math.random() * 6;
    const R = e.staff?.rounds,
      to = R ? { x: R[Math.floor(Math.random() * R.length)][0], z: 0 } : this.town.stroll();
    if (R) to.z = R.find(r => r[0] === to.x)[1];
    this.walk(e.id, to);
  }
  // Everyone the founder is not talking to may move on.
  hold(id) {
    for (const e of this.people.values())
      if (e.staff && !e.seat && !e.staff.rounds && e.id !== id && e.pose !== 'walk') {
        e.pose = e.staff.pose || 'idle';
        e.turn = (e.staff.at[2] * Math.PI) / 2;
      }
    for (const e of this.people.values())
      if (e.npc && e.held !== (e.id === id)) {
        e.held = e.id === id;
        e.pose = 'idle';
      }
  }
  besideOf(id) {
    const e = this.people.get(id);
    if (!e) return null;
    const p = e.g.position,
      f = this.people.get('founder').g.position,
      d = Math.hypot(f.x - p.x, f.z - p.z) || 1,
      k = Math.min(1, 0.9 / d);
    return { x: p.x, z: p.z, top: 1.8, spot: new THREE.Vector3(p.x + (f.x - p.x) * k, 0, p.z + (f.z - p.z) * k) };
  }
  faceEach(id) {
    const a = this.people.get(id),
      b = this.people.get('founder').g.position;
    if (a && !a.seat) {
      a.turn = Math.atan2(b.x - a.g.position.x, b.z - a.g.position.z);
      a.pose = 'talk';
    }
  }

  // A home with a tower is high up. At home you see the city around you and not the street. In the street you see the tower.
  lift() {
    if (!this.tower) return;
    const f = this.people.get('founder'),
      high = !f || this.indoors(f.g.position);
    for (const e of this.people.values())
      if (e !== f && !e.away && !String(e.id).startsWith('st:')) e.g.visible = this.indoors(e.g.position) === high;
    if (high === this.high && this.shell.visible === high) return;
    this.high = this.shell.visible = high;
    this.town.group.visible = this.tower.visible = !high;
    this.shade.visible = !this.low && !high;
    this.focus = null; // the camera does not fly from one to the other
  }

  /* ---- camera and pointer ---- */
  controls() {
    const c = this.canvas,
      pts = new Map();
    let moved = 0,
      pinch = 0;
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) moved = 0;
      else moved = 99;
      pinch = 0;
    });
    c.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId);
      if (!p) {
        if (e.pointerType === 'mouse') this.hover(e.clientX, e.clientY);
        return;
      }
      const dx = e.clientX - p[0],
        dy = e.clientY - p[1];
      moved += Math.abs(dx) + Math.abs(dy);
      p[0] = e.clientX;
      p[1] = e.clientY;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.zoomBy(pinch / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pinch = d;
        if (!this.closeUp) this.slide(dx / 2, dy / 2);
        return;
      }
      if (moved < 6) return;
      this.onmove?.();
      this.back = null;
      const c = this.closeUp;
      if (c) {
        // At your desk you look around, and the angle waits for you.
        c.turn = Math.max(-0.7, Math.min(0.7, c.turn - dx * 0.005 * c.side));
        c.tip = Math.max(-0.2, Math.min(0.6, c.tip + dy * 0.004));
        c.time = 0;
      } else if (e.buttons & 2 || e.shiftKey) this.slide(dx, dy);
      else {
        // A room has no walls on two sides, and you look in from there. In the street you can look the other way too.
        this.yaw = Math.max(this.out ? -0.9 : 0.12, Math.min(1.45, this.yaw - dx * 0.006));
        this.pitch = Math.max(this.out ? 0.16 : 0.3, Math.min(1.3, this.pitch + dy * 0.005));
      }
    });
    const up = e => {
      if (pts.delete(e.pointerId) && moved < 6 && e.type === 'pointerup' && e.button === 0)
        this.click(e.clientX, e.clientY);
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => {
      this.glow.visible = false;
      this.onhover?.(null);
    });
    c.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        this.zoomBy(Math.exp(e.deltaY * 0.001), e.clientX, e.clientY);
        this.onmove?.();
      },
      { passive: false },
    );
  }
  // x and y: the place on the screen that you zoom into. It stays under your fingers.
  zoomBy(k, x, y) {
    const c = this.closeUp;
    if (!c) {
      const was = this.zoom;
      this.setZoom(was * k);
      const { floor } = this.pick(x, y);
      if (floor && this.focus) {
        const part = 1 - this.zoom / was;
        this.pan.x += (floor.x - this.focus.x) * part;
        this.pan.z += (floor.z - this.focus.z) * part;
        this.pan.clampLength(0, 45);
      }
      return;
    }
    c.zoom = Math.max(0.65, Math.min(1.5, c.zoom * k));
    c.time = 0;
  }
  setZoom(z) {
    this.zoom = Math.max(0.4, Math.min(2.4, z));
  }
  slide(dx, dy) {
    const k = 0.0011 * (this.reach || 20);
    this.pan.x += (-dx * Math.cos(this.yaw) - dy * Math.sin(this.yaw)) * k;
    this.pan.z += (dx * Math.sin(this.yaw) - dy * Math.cos(this.yaw)) * k;
    this.pan.clampLength(0, 45);
  }
  pick(x, y) {
    const box = this.canvas.getBoundingClientRect();
    for (const e of this.people.values())
      if ((e.npc || e.staff || e.mate) && !e.away && e.g.visible) {
        const [a, b] = this.screen(new THREE.Vector3(e.g.position.x, 0.9, e.g.position.z));
        if (Math.abs(a - x + box.left) < 20 && Math.abs(b - y + box.top) < 34)
          return {
            type: 'npc',
            npc: e.id,
            foot: new THREE.Box3().setFromCenterAndSize(e.g.position, new THREE.Vector3(0.5, 1, 0.5)),
          };
      }
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(
      new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2),
      this.cam,
    );
    // From the street you can only go in at the door of a tower, and from the top of it you cannot reach the street.
    const { places } = this.town,
      targets = this.tower
        ? this.targets.filter(({ userData: { type } }) => (type === 'door' ? true : !places[type] === this.high))
        : this.targets;
    let hit = this.ray.intersectObjects(targets)[0],
      p = this.ray.ray.intersectPlane(this.plane, new THREE.Vector3());
    if (p && !(p.x > BOUNDS.x0 && p.z > (this.o.z0 ?? 0) && p.x < BOUNDS.x1 && p.z < BOUNDS.z1)) p = null;
    if (p && this.high && !this.indoors(p)) p = null;
    const up = this.o.up;
    if (up) {
      // The upper floor hides what is under it.
      const [x0, z0, x1, z1] = up.area,
        flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), -up.y),
        u = this.ray.ray.intersectPlane(flat, new THREE.Vector3());
      if (u && u.x > x0 && u.x < x1 && u.z > z0 && u.z < z1) {
        p = u;
        if (hit && hit.point.y < up.y - 0.1) hit = null;
      }
    }
    return { type: hit?.object.userData.type, foot: hit?.object.userData.foot, floor: p };
  }
  hover(x, y) {
    const h = this.pick(x, y);
    this.canvas.style.cursor = h.type ? 'pointer' : '';
    this.glow.visible = !!h.type;
    if (h.type) this.showGlow(h.foot);
    this.onhover?.(h.type, x, y, h.npc);
  }
  showGlow(f) {
    this.glow.scale.set(f.max.x - f.min.x + 0.3, 1, f.max.z - f.min.z + 0.3);
    this.glow.position.set((f.max.x + f.min.x) / 2, Math.max(0, f.min.y) + 0.02, (f.max.z + f.min.z) / 2);
  }
  click(x, y) {
    const h = this.pick(x, y);
    this.onclick?.(h, x, y);
  }
  screen(v) {
    const p = v.clone().project(this.cam);
    return [((p.x + 1) / 2) * this.vw, ((1 - p.y) / 2) * this.vh];
  }
  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.vw = r.width;
    this.vh = r.height;
    this.renderer.setSize(r.width, r.height, false);
    this.cam.aspect = r.width / r.height;
    this.cam.updateProjectionMatrix();
    this.aim(1);
  }
  // Looks at the office while the founder is in, and follows along outside.
  aim(ease = 1) {
    if (!this.o) return;
    this.lift();
    const { w, d } = this.o,
      a = this.cam.aspect,
      f = this.people.get('founder')?.g.position,
      out = f && !this.inside && !this.indoors(f);
    if (this.frame) return this.lookFrame(ease);
    this.goOut(!!out);
    if (this.back && !this.closeUp) {
      const { yaw, pitch } = this.back;
      this.yaw += (yaw - this.yaw) * ease;
      this.pitch += (pitch - this.pitch) * ease;
      if (Math.abs(yaw - this.yaw) + Math.abs(pitch - this.pitch) < 0.004) this.back = null;
    }
    if (this.near) return this.lookNear(ease);
    if (this.closeUp) return this.lookClose(ease);
    const view = this.o.view || [w / 2, 0.5, d / 2, Math.hypot(w, d)], // the middle of the home and its size
      want = (out ? new THREE.Vector3(f.x, 0.8, f.z) : new THREE.Vector3(...view)).add(this.pan);
    want.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, want.x));
    want.z = Math.max(-2, Math.min(BOUNDS.z1, want.z));
    const reach = out
      ? STREET_VIEW.reach * Math.max(1, 0.85 / a) // further away on a tall phone
      : view[3] * Math.max(1.36, 1.95 / a) + 2.4;
    this.glide(want, reach * this.zoom, ease, out ? STREET_VIEW.fov : FOV, out ? STREET_VIEW.up : 0);
  }
  // The street and your home each remember the angle that you looked from.
  goOut(out) {
    if (out === !!this.out || this.closeUp || this.near) return;
    const { yaw, pitch } = this.back || this;
    this.back = this.view || STREET_VIEW;
    this.view = { yaw, pitch };
    this.out = out;
  }
  // A fixed picture, for the opening. frame: { at, reach, yaw, pitch, side, up }. side and up move what you look at
  // away from the middle, so that a window fits next to it: 1 is the edge of the screen.
  setFrame(frame) {
    if (!frame && this.frame) this.back = { yaw: 0.72, pitch: 0.62 };
    this.frame = frame;
  }
  lookFrame(ease) {
    const { at, reach, yaw, pitch, side = 0, up = 0 } = this.frame,
      half = Math.tan((FOV * Math.PI) / 360) * reach,
      x = side * half * this.cam.aspect;
    this.yaw += (yaw + Math.sin(performance.now() / 6000) * 0.05 - this.yaw) * ease;
    this.pitch += (pitch - this.pitch) * ease;
    this.glide(
      new THREE.Vector3(at.x - Math.cos(this.yaw) * x, at.y - up * half, at.z + Math.sin(this.yaw) * x),
      reach,
      ease,
    );
  }
  // Close view for a conversation, with the two people in the upper half so the words fit below.
  lookNear(ease) {
    const n = this.near,
      a = this.cam.aspect;
    this.glide(new THREE.Vector3(n.x, a < 1 ? -0.7 : -0.35, n.z), a < 1 ? 13 : 10.5, ease);
  }
  lookClose(ease) {
    const c = this.closeUp;
    this.stepAside(c);
    if (c.live) return this.lookLive(ease);
    const fit = 3 / (2 * Math.tan((FOV * Math.PI) / 360) * this.cam.aspect * c.wide); // 3 m from left to right
    this.face(c, 0.6 + Math.sin(performance.now() / 5000) * 0.07, 0.36, ease);
    this.glide(new THREE.Vector3(c.x, 0.92, c.z), Math.max(2.8, fit), ease);
  }
  // Who stands next to the desk would be in front of the camera. c: where the camera is, or null when it goes away again.
  stepAside(c) {
    const e = this.people.get('founder');
    if (!e) return;
    const hide = !!c && !e.seat && Math.hypot(e.g.position.x - c.x, e.g.position.z - c.z) < 3.2;
    if (hide || e.aside) e.g.visible = !hide;
    e.aside = hide;
  }
  // Turns towards the desk. turn: how far from right behind the chair.
  face(c, turn, pitch, ease) {
    const yaw = c.side < 0 ? Math.PI / 2 - turn : turn;
    this.yaw += (yaw - this.yaw) * ease;
    this.pitch += (pitch - this.pitch) * ease;
  }
  // You sit at your desk and the camera is there with you. It changes its angle every few seconds, see SHOTS.
  lookLive(ease) {
    const c = this.closeUp,
      now = performance.now();
    c.time += Math.min(0.1, (now - (c.last || now)) / 1000);
    c.last = now;
    if (c.time > SHOT_TIME) {
      c.time = 0;
      c.shot = (c.shot + 1) % SHOTS.length;
    }
    const s = SHOTS[c.shot],
      slow = 1 - Math.sqrt(1 - Math.min(1, ease)) ** 0.7,
      drift = (c.time / SHOT_TIME - 0.5) * 0.16,
      tall = this.cam.aspect < 1,
      along = s.at[0],
      y = s.at[1] - (tall ? 0.2 : 0), // on a phone the panels cover the bottom
      front = s.at[2],
      at = c.side < 0 ? new THREE.Vector3(c.x + front, y, c.z + along) : new THREE.Vector3(c.x + along, y, c.z + front),
      reach = s.reach * c.zoom,
      // On a tall phone the lens gets wider instead of the camera going further away.
      fov = (Math.atan(s.wide / 2 / s.reach / Math.min(1.7, this.cam.aspect)) * 360) / Math.PI;
    this.face(c, s.turn + drift + c.turn, Math.max(0.06, s.pitch + c.tip), slow);
    this.glide(at, reach, slow, Math.min(74, fov));
  }
  // up: how much higher than you the camera looks, so that there is more of the town and less of the ground.
  glide(want, reach, ease, fov = FOV, up = 0) {
    if (!this.focus) {
      this.focus = want;
      this.reach = reach;
    } else {
      this.focus.lerp(want, ease);
      this.reach += (reach - this.reach) * ease;
    }
    if (this.cam.fov !== fov) {
      const f = this.cam.fov + (fov - this.cam.fov) * ease;
      this.cam.fov = Math.abs(f - fov) < 0.02 ? fov : f;
      this.cam.updateProjectionMatrix();
    }
    const close = this.reach < 6 ? 0.35 : 1; // so near that the chair would be cut open
    if (this.cam.near !== close) {
      this.cam.near = close;
      this.cam.updateProjectionMatrix();
    }
    this.up = (this.up || 0) + (up - (this.up || 0)) * ease;
    const t = this.focus,
      dist = this.reach;
    this.cam.position.set(
      t.x + Math.sin(this.yaw) * Math.cos(this.pitch) * dist,
      t.y + Math.sin(this.pitch) * dist,
      t.z + Math.cos(this.yaw) * Math.cos(this.pitch) * dist,
    );
    this.cam.lookAt(t);
    this.cam.rotateX(this.up);
    this.cam.updateMatrixWorld();
    this.placeSun(t);
  }

  // The sun follows what you look at. In a room with sunAt it comes through the window instead.
  placeSun(t) {
    const x = Math.round(t.x),
      z = Math.round(t.z),
      { sunAt, w, d } = this.o,
      f = this.people.get('founder')?.g.position,
      shadow = this.sun.shadow.camera;
    this.sunDir ||= new THREE.Vector3();
    if (!sunAt) this.sunDir.set(6, 13, 8);
    else {
      const h = Math.max(sunAt[0][0], Math.min(sunAt.at(-1)[0], this.hour ?? 12)),
        i = h < sunAt[1][0] ? 0 : 1,
        [a, b] = [sunAt[i], sunAt[i + 1]],
        k = (h - a[0]) / (b[0] - a[0]);
      this.sunDir.set(...[1, 2, 3].map(n => a[n] + (b[n] - a[n]) * k)).setLength(16.4);
    }
    this.athome = !!sunAt && (!f || this.indoors(f));
    // At home nothing further than the window may throw a shadow: the house next door would take all the sun.
    let near = 1;
    if (this.athome) {
      this.sun.target.position.set(w / 2, 0, d / 2);
      const n = this.sunDir.clone().normalize();
      near = 16.4 - n.dot(new THREE.Vector3(-w / 2 - 0.3, WALL + 0.1, d / 2 + 0.2));
    } else this.sun.target.position.set(x, 0, z);
    this.sun.position.copy(this.sun.target.position).add(this.sunDir);
    if (Math.abs(shadow.near - near) > 0.01) {
      const s = this.athome ? 5.8 : 14; // a smaller area gives sharper shadows
      Object.assign(shadow, { left: -s, right: s, top: s, bottom: -s, near });
      shadow.updateProjectionMatrix();
    }
  }

  /* ---- light through the day ---- */
  setHour(h) {
    this.hour = h;
    if (!this.inside)
      for (const [k, e] of this.people)
        if (e.staff && String(k).startsWith('st:')) e.g.visible = !this.high && h > 6 && h < 17.5;
    const K = [
      [0, 0x16233f, 0.75, 0.35, 0x9db4ff],
      [5.5, 0x24365c, 0.8, 0.4, 0xa9b8ff],
      [7, 0xf2a980, 1.3, 1.5, 0xffd0a0],
      [9, 0x8fd3e8, 1.6, 2.1, 0xfff1d6],
      [16.5, 0x8fd3e8, 1.6, 2.1, 0xfff1d6],
      [19, 0xee8a63, 1.2, 1.4, 0xffb27a],
      [21, 0x24305a, 0.85, 0.5, 0xb4b8ff],
      [24, 0x16233f, 0.75, 0.35, 0x9db4ff],
    ];
    let i = 0;
    while (i < K.length - 2 && h >= K[i + 1][0]) i++;
    const a = K[i],
      b = K[i + 1],
      f = (h - a[0]) / (b[0] - a[0]),
      c = new THREE.Color(b[1]);
    this.scene.background.set(a[1]).lerp(c, f);
    this.winMat.color.copy(this.scene.background).lerp(new THREE.Color(0xffffff), 0.35);
    this.hemi.intensity = a[2] + (b[2] - a[2]) * f;
    this.sun.intensity = a[3] + (b[3] - a[3]) * f;
    this.sun.color.set(a[4]).lerp(new THREE.Color(b[4]), f);
    if (this.inside) {
      const dim = this.o.dim || 1; // under 1 for a darker room
      this.hemi.intensity = Math.max(1.35, this.hemi.intensity) * dim;
      this.sun.intensity = Math.max(1.3, this.sun.intensity) * dim;
      if (h < 6.5 || h > 19) this.sun.color.set(0xffdca8);
    } // lamps are on in the buildings
    const dark = (this.dark =
      (this.inside && this.o.late) || h < 6 || h > 19.5 ? 1 : h < 7 ? 7 - h : h > 18 ? (h - 18) / 1.5 : 0);
    if (!this.inside) this.homeLight(dark);
    else for (const b of this.bulbs) b.visible = false;
    this.shell?.userData.light?.(this.sunDir, dark);
    this.tower?.userData.light(dark);
    const air = (this.inside || this.high) && this.o.air;
    if (air) this.scene.background.set(air[0]).lerp(c.set(air[1]), dark);
    // At your desk the room gets softer, so that the screens and the coloured light come out.
    this.ring.visible = !this.closeUp?.live && !this.frame; // the mark that shows where you are
    this.mood = (this.mood || 0) + ((this.closeUp?.live ? 1 : 0) - (this.mood || 0)) * 0.05;
    if (this.mood > 0.001) {
      this.hemi.intensity *= 1 - 0.42 * this.mood;
      this.sun.intensity *= 1 - 0.5 * this.mood;
      for (const b of this.bulbs) b.intensity *= 1 - 0.55 * this.mood;
    }
    const power = this.power;
    if (power < 1 || this.dimmed) this.dim(power);
    this.moveTorch();
    this.scene.fog.color.copy(this.scene.background);
    const late = h < 6 || h > 20 ? 1 : h < 7 ? 7 - h : h > 18.5 ? (h - 18.5) / 1.5 : 0;
    lightDesk(h, late, power, this.focus);
    this.town.night(late);
  }

  /* ---- a power cut, and the torch of your phone ---- */
  // The light goes or comes back, with a few flickers. now: without them.
  setPower(on, now = false) {
    this.powerOn = on;
    this.powerAt = now ? -Infinity : performance.now();
  }
  // How much light there is now, from 0 to 1.
  get power() {
    const t = (performance.now() - this.powerAt) / 1000,
      [, left] = FLICKER.find(([until]) => t < until) || [0, 0];
    return this.powerOn ? 1 - left : left;
  }
  dim(power) {
    this.dimmed = power < 1;
    this.room.traverse(m => m.name === 'plugged' && (m.visible = power > 0.5)); // what shines only with electricity
    const k = 0.13 + 0.87 * power;
    this.scene.background.multiplyScalar(0.3 + 0.7 * power);
    this.hemi.intensity *= k;
    this.sun.intensity *= k;
    for (const b of this.bulbs) b.intensity *= power;
  }
  // Light from your hand. at: { from, to, color, power, angle }, or null for none.
  shine(at) {
    if (at && !this.torch) {
      this.torch = new THREE.SpotLight(0xffffff, 0, 14, 0.5, 0.75, 1.2);
      this.scene.add(this.torch, this.torch.target);
      this.torch.position.copy(at.from);
      this.torch.target.position.copy(at.to);
    }
    this.torchTo = at;
    if (this.torch) this.torch.visible = !!at;
    if (at) this.torch.color.set(at.color);
  }
  moveTorch() {
    const at = this.torchTo;
    if (!at) return;
    this.torch.position.lerp(at.from, 0.12);
    this.torch.target.position.lerp(at.to, 0.12);
    this.torch.angle += (at.angle - this.torch.angle) * 0.12;
    this.torch.intensity += (at.power - this.torch.intensity) * 0.12;
  }
  // A room with its own light: strong sun through the window by day, a bulb in the evening.
  homeLight(dark) {
    const { bulbs = [], sunAt } = this.o;
    // x, y, z, and then how strong and how far. Low graphics has one.
    this.bulbs.forEach((b, i) => {
      const at = bulbs[i];
      b.visible = !!at && !(this.low && i);
      if (!b.visible) return;
      b.position.set(at[0], at[1], at[2]);
      b.intensity = dark * (at[3] || 9);
      b.distance = at[4] || 7.5;
    });
    if (!sunAt) return;
    // Softly from the light of the street to the light of the room, and back.
    this.cosy = (this.cosy ?? 1) + ((this.athome ? 1 : 0) - (this.cosy ?? 1)) * 0.08;
    const mix = (outside, inside) => outside + (inside - outside) * this.cosy;
    this.sun.color.lerp(this.gold, mix(0, 0.6 * (1 - dark)));
    // In low graphics nothing keeps the sun out of the room, so it is weak there and the light on the floor is painted.
    this.sun.intensity *= mix(1.45, this.low ? 0.42 : 2.1);
    this.hemi.intensity *= mix(1, 1.25 - 0.1 * dark);
  }
  // The moving parts of your setup. data: what the screens can show, see setup-screens.js.
  // machines: the switch and the mode, see rules/machines.js.
  live(dt, data, machines) {
    if (machines) this.machines?.tick(dt, machines);
    this.setup?.tick(dt, Math.max(this.dark ?? 0, 0.8 * (this.mood || 0)), data);
  }
  // Another scene fills the screen for a while, such as the pool table. It has { scene, cam, tick(dt), end() }.
  setShow(show) {
    this.show?.end?.();
    this.show = show;
  }
  render() {
    if (this.show) this.renderer.render(this.show.scene, this.show.cam);
    else this.renderer.render(this.scene, this.cam);
  }
}
