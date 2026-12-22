// The 3D side: room, furniture, people, camera, clicking and walking.
import * as THREE from 'three';
import { makeProp, makePerson, spotWorld } from './props.js';
import { buildTown, BOUNDS, FRONT, LOT, PEOPLE } from './town.js';

// r = quarter turns. 0 faces the camera, 1 faces right.
export const OFFICES = {
  garage: {
    w: 9, d: 7, floor: 0xb9b3a7, tile: 0xaaa397, wall: 0xd9694f, trim: 0x8f3b2c, windows: 1,
    items: [['bed', 1.25, 1.35, 0], ['kitchen', 3.5, .45, 0], ['fridge', 4.85, .5, 0], ['coffee', 5.9, .45, 0], ['arcade', 7.6, .6, 0], ['phone', .4, 3.6, 1], ['desk', 6.6, 3.2, 0], ['rug', 3.4, 3.9, 0], ['plant', 8.5, 6.4, 0], ['boxes', 8.35, 2.0, 0]],
    desks: [[3.4, 3.3]],
  },
  studio: {
    w: 11, d: 8, floor: 0xd9a566, tile: 0xcd9857, wall: 0x2f8f8b, trim: 0x1d5f5e, windows: 2,
    items: [['bed', 1.25, 1.35, 0], ['kitchen', 3.7, .45, 0], ['fridge', 5.05, .5, 0], ['coffee', 6.2, .45, 0], ['arcade', 7.7, .6, 0], ['whiteboard', 9.6, .35, 0], ['phone', .4, 4.2, 1], ['desk', 3.2, 3.6, 0], ['rug', 3.2, 6.3, 0], ['plant', 10.4, 7.3, 0], ['plant', 10.4, 1.2, 0], ['sofa', 3.2, 6.4, 0]],
    desks: [[6.2, 3.6], [9, 3.6], [6.2, 6.2]],
  },
  loft: {
    w: 14, d: 9, floor: 0xe6dccb, tile: 0xdacdb8, wall: 0x2b4a7d, trim: 0xf2b134, windows: 3,
    items: [['bed', 1.25, 1.35, 0], ['kitchen', 3.8, .45, 0], ['fridge', 5.2, .5, 0], ['coffee', 6.4, .45, 0], ['arcade', 7.9, .6, 0], ['whiteboard', 10, .35, 0], ['server', 12.2, .5, 0], ['bookshelf', 13.3, .4, 0], ['phone', .4, 4.4, 1], ['desk', 3.3, 3.8, 0], ['rug', 3.3, 7.1, 0], ['sofa', 3.3, 7.2, 0], ['plant', 13.4, 8.3, 0], ['plant', 5.4, 8.3, 0]],
    desks: [[6.6, 3.8], [9.4, 3.8], [12.2, 3.8], [7.6, 6.7], [10, 6.7], [12.4, 6.7]],
  },
};
const PACE = 1.9, JOG = 3.6, CELL = .25, DOOR = 1.35, WALL = 2.7;
export const LABELS = { desk: 'Your desk', bed: 'Bed', kitchen: 'Kitchen', fridge: 'Fridge', coffee: 'Coffee', arcade: 'Games', phone: 'Phone', door: 'Front door' };

// Joins a prop's many small parts into one shape, so the graphics chip has far less to do.
const plain = new THREE.MeshLambertMaterial({ vertexColors: true });
function bake(group) {
  group.updateMatrixWorld(true);
  const pos = [], nor = [], col = [], keep = [], inv = group.matrixWorld.clone().invert();
  group.traverse(m => {
    if (!m.isMesh) return;
    const mat = m.material, M = inv.clone().multiply(m.matrixWorld);
    if (Array.isArray(mat) || mat.transparent || mat.map || mat.vertexColors || mat.emissive?.getHex()) { const c = new THREE.Mesh(m.geometry, mat); c.applyMatrix4(M); keep.push(c); return; }
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(M);
    if (mat.flatShading) g.computeVertexNormals();
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(mat.color.r, mat.color.g, mat.color.b);
    g.dispose();
  });
  const out = new THREE.Group();
  if (pos.length) {
    const g = new THREE.BufferGeometry();
    [['position', pos], ['normal', nor], ['color', col]].forEach(([k, v]) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)));
    out.add(new THREE.Mesh(g, plain));
  }
  keep.forEach(k => out.add(k));
  return out;
}
const cache = {};
const prop = name => { if (cache[name]) return cache[name].clone(); const g = makeProp(name); return g.userData.kind ? g : (cache[name] = bake(g)).clone(); };

export class World {
  constructor(canvas, low) {
    this.low = low; this.canvas = canvas; this.people = new Map(); this.targets = [];
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
    r.setPixelRatio(low ? Math.min(devicePixelRatio, 1) * .8 : Math.min(devicePixelRatio, 1.5));
    r.shadowMap.enabled = !low; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(); this.scene.fog = new THREE.Fog(0xffffff, 48, 105);
    this.cam = new THREE.PerspectiveCamera(32, 1, 1, 170);
    this.town = buildTown(low); this.scene.add(this.town.group);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x9a8672, 1.5);
    this.sun = new THREE.DirectionalLight(0xfff1d6, 2);
    if (!low) { this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = .03; }
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.yaw = .72; this.pitch = .62; this.zoom = 1; this.pan = new THREE.Vector3(); this.focus = null; this.reach = 0;
    this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.36, .46, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x49c46b, transparent: true, opacity: .9, depthWrite: false }));
    this.ring.position.y = .03;
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .55, depthWrite: false }));
    this.glow.visible = false; this.scene.add(this.glow);
    this.winMat = new THREE.MeshBasicMaterial({ color: 0xbfe6ff });
    this.controls(); this.resize(); addEventListener('resize', () => this.resize());
  }

  /* ---- room ---- */
  build(officeId, upgrades) {
    const o = this.o = OFFICES[officeId];
    if (this.room) { this.scene.remove(this.room); this.room.traverse(m => m.userData.own && m.geometry.dispose()); }
    const room = this.room = new THREE.Group(); this.scene.add(room); this.targets = []; this.items = {}; this.staffDesks = [];
    const box = (w, h, d, c, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.userData.own = true; m.receiveShadow = true; room.add(m); return m; };
    box(o.w + .4, .3, o.d + .4, o.trim, o.w / 2 - .05, -.17, o.d / 2 - .05);
    box(o.w, .04, o.d, o.floor, o.w / 2, -.02, o.d / 2);
    // Checker tiles as one shape
    const tiles = []; for (let x = 0; x < o.w; x++) for (let z = 0; z < o.d; z++) if ((x + z) % 2) tiles.push(x, .003, z, x, .003, z + 1, x + 1, .003, z, x + 1, .003, z, x, .003, z + 1, x + 1, .003, z + 1);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tiles, 3)); tg.computeVertexNormals();
    const tm = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: o.tile })); tm.userData.own = tm.receiveShadow = true; room.add(tm);
    box(o.w + .2, WALL, .2, o.wall, o.w / 2 - .1, WALL / 2, -.1); box(.2, WALL, o.d, o.wall, -.1, WALL / 2, o.d / 2);
    box(o.w, .14, .05, o.trim, o.w / 2, .07, .02); box(.05, .14, o.d, o.trim, .02, .07, o.d / 2);
    box(o.w + .3, .1, .3, o.trim, o.w / 2 - .1, WALL + .05, -.1); box(.3, .1, o.d + .2, o.trim, -.1, WALL + .05, o.d / 2);
    // Low wall at the front and right, with a gap for the door
    box(DOOR - .55, .45, .14, o.wall, (DOOR - .55) / 2, .22, o.d - .02); box(o.w - DOOR - .55, .45, .14, o.wall, (o.w + DOOR + .55) / 2, .22, o.d - .02); box(.14, .45, o.d, o.wall, o.w - .02, .22, o.d / 2);
    box(1.3, .02, FRONT + .3 - o.d, 0xe6d3ae, DOOR, -.02, (FRONT + .3 + o.d) / 2);
    for (let i = 0; i < o.windows; i++) {
      const z = 1.6 + i * 1.7; if (z > o.d - 2.6) break;
      box(.05, 1.15, 1.3, 0xffffff, .02, 1.75, z); box(.06, 1, 1.15, 0, .03, 1.75, z, this.winMat); box(.07, 1, .05, 0xffffff, .035, 1.75, z);
    }
    if (o.windows > 1) for (const x of [o.w - 1.6, o.w - 3.9, 2.2].slice(0, o.windows)) { box(1.5, .8, .05, 0xffffff, x, 2.05, .02); box(1.36, .66, .06, 0, x, 2.05, .03, this.winMat); }
    // Walking map
    this.gw = Math.round((BOUNDS.x1 - BOUNDS.x0) / CELL); this.gd = Math.round((BOUNDS.z1 - BOUNDS.z0) / CELL); this.grid = new Uint8Array(this.gw * this.gd);
    this.fill(BOUNDS.x0, 0, BOUNDS.x1, FRONT, 1); this.fill(.1, .1, o.w - .1, o.d - .15, 0); this.fill(.2, o.d + .2, o.w, FRONT, 0);
    for (const b of this.town.blocks) this.fill(...b, 1);
    for (const [type, x, z, r] of o.items) this.place(type, x, z, r, upgrades);
    o.desks.forEach(([x, z]) => this.staffDesks.push(this.place('staffdesk', x, z, 0, upgrades)));
    this.place('door', DOOR, o.d - .02, 0, upgrades); this.fill(DOOR - .4, o.d - 1, DOOR + .4, FRONT + .2, 0);
    for (const p of Object.values(this.town.places)) {
      const s = p.foot.getSize(new THREE.Vector3()), hit = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
      p.foot.getCenter(hit.position); hit.userData = { type: p.id, own: true, foot: p.foot }; room.add(hit); this.targets.push(hit); this.items[p.id] = p;
    }
    const c = this.sun.shadow.camera, s = 14; Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 }); c.updateProjectionMatrix();
    this.pan.set(0, 0, 0); this.focus = null; this.resize();
  }
  fill(x0, z0, x1, z1, v) { const [a, b] = this.cell({ x: x0 + .01, z: z0 + .01 }), [c, d] = this.cell({ x: x1 - .01, z: z1 - .01 }); for (let j = b; j <= d; j++) this.grid.fill(v, j * this.gw + a, j * this.gw + c + 1); }
  indoors(p) { return p.x > -.2 && p.z < this.o.d && p.x < this.o.w; }
  place(type, x, z, r, up = []) {
    const isDesk = type === 'desk' || type === 'staffdesk';
    const model = { desk: up.includes('goodDesk') ? 'desk2' : 'desk', staffdesk: 'desk', bed: up.includes('goodBed') ? 'bed2' : 'bed', coffee: up.includes('coffeeMachine') ? 'coffee2' : 'coffee', arcade: up.includes('bigArcade') ? 'arcade2' : 'arcade' }[type] || type;
    const g = new THREE.Group(), body = prop(model); g.add(body); g.position.set(x, 0, z); g.rotation.y = r * Math.PI / 2;
    const b = new THREE.Box3().setFromObject(body), size = b.getSize(new THREE.Vector3());
    const spots = body.userData.spots || {}, spot = Object.keys(spots)[0];
    if (isDesk) { const ch = prop('chair'), at = spots.work.at; ch.position.set(at[0], 0, at[2]); ch.rotation.y = Math.PI; g.add(ch); }
    g.traverse(m => { if (m.isMesh) { if (!body.userData.kind) m.castShadow = m.receiveShadow = true; } });
    this.room.add(g); g.updateMatrixWorld(true);
    const local = (lx, lz) => new THREE.Vector3(lx, 0, lz).applyMatrix4(g.matrixWorld);
    const item = { type, g, x, z, r, size, front: b.max.z };
    if (type === 'door') item.leaf = body;
    if (spot) { item.art = body; item.artSpot = spot; item.spot = spotWorld(body, spot).from; }
    else item.spot = local(0, b.max.z + (type === 'door' ? .5 : .42));
    if (type !== 'rug') {
      const fb = new THREE.Box3().setFromObject(g).expandByScalar(type === 'door' ? -.02 : .08);
      this.fill(fb.min.x, fb.min.z, fb.max.x, fb.max.z, 1);
    }
    if (LABELS[type]) {
      const wb = new THREE.Box3().setFromObject(g), s = wb.getSize(new THREE.Vector3()), hit = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), new THREE.MeshBasicMaterial({ visible: false }));
      wb.getCenter(hit.position); hit.userData = { type, own: true, foot: wb }; this.room.add(hit); this.targets.push(hit); item.top = wb.max.y; this.items[type] = item;
    }
    return item;
  }

  /* ---- people ---- */
  addPerson(id, look, at) {
    const p = makePerson(look), g = p.group; this.scene.add(g);
    if (id === 'founder') g.add(this.ring);
    const e = { id, p, g, path: [], pose: 'idle', seat: null, then: null }; g.position.set(at.x, 0, at.z); this.people.set(id, e); return e;
  }
  removePerson(id) { const e = this.people.get(id); if (e) { this.ring.parent === e.g && e.g.remove(this.ring); e.p.person.leave(false); e.p.person.dispose(); this.people.delete(id); } }
  cell(p) { return [Math.max(0, Math.min(this.gw - 1, Math.floor((p.x - BOUNDS.x0) / CELL))), Math.max(0, Math.min(this.gd - 1, Math.floor((p.z - BOUNDS.z0) / CELL)))]; }
  middle(i, j) { return { x: BOUNDS.x0 + (i + .5) * CELL, z: BOUNDS.z0 + (j + .5) * CELL }; }
  freeNear([cx, cz]) {
    let best = null, bd = 1e9;
    for (let i = 0; i < this.gw; i++) for (let j = 0; j < this.gd; j++) if (!this.grid[j * this.gw + i]) { const d = (i - cx) ** 2 + (j - cz) ** 2; if (d < bd) { bd = d; best = [i, j]; } }
    return best;
  }
  findPath(from, to) {
    const W = this.gw, a = this.freeNear(this.cell(from)), b = this.freeNear(this.cell(to)), prev = new Int32Array(W * this.gd).fill(-1), s = a[1] * W + a[0], e = b[1] * W + b[0];
    const q = [s]; prev[s] = s;
    for (let h = 0; h < q.length && prev[e] < 0; h++) {
      const c = q[h], x = c % W, z = (c / W) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz, n = nz * W + nx; if (nx < 0 || nz < 0 || nx >= W || nz >= this.gd || this.grid[n] || prev[n] >= 0) continue; prev[n] = c; q.push(n); }
    }
    if (prev[e] < 0) return null;
    const pts = []; for (let c = e; c !== s; c = prev[c]) pts.push(this.middle(c % W, (c / W) | 0)); pts.reverse();
    // Cut corners where the straight line is clear
    const out = []; let cur = this.middle(...a), i = 0;
    while (i < pts.length) { let j = pts.length - 1; while (j > i && !this.clear(cur, pts[j])) j--; out.push(cur = pts[j]); i = j + 1; }
    return out;
  }
  clear(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .08);
    for (let i = 0; i <= n; i++) for (const [ox, oz] of [[.1, .1], [-.1, -.1], [.1, -.1], [-.1, .1]]) { const [x, z] = this.cell({ x: a.x + (b.x - a.x) * i / n + ox, z: a.z + (b.z - a.z) * i / n + oz }); if (this.grid[z * this.gw + x]) return false; }
    return true;
  }
  stand(e) { if (e.seat) { e.p.person.leave(); e.g.position.y = 0; e.turn = null; e.seat = null; e.key = ''; } }
  walk(id, to, then) { const e = this.people.get(id); this.stand(e); if (id === 'founder') this.pan.set(0, 0, 0); e.path = this.findPath(e.g.position, to) || []; e.then = then; e.pose = 'walk'; }
  // Settle a person at an object: seated, lying down, or standing and facing it.
  use(id, item, pose) {
    const e = this.people.get(id); e.path = []; e.then = null; e.pose = pose;
    if (item.art) { e.seat = item; e.turn = null; e.p.person.use(item.art, item.artSpot); }
    else if (item.rest) { e.g.position.set(item.rest.x, 0, item.rest.z); e.turn = item.turn; }
    else { e.g.position.set(item.spot.x, 0, item.spot.z); e.turn = Math.atan2(item.x - item.spot.x, item.z - item.spot.z); }
  }
  moveAll(dt, speed) {
    for (const e of this.people.values()) {
      const pos = e.g.position, pace = e.npc ? 1.3 : e.id === 'founder' && !this.indoors(pos) ? JOG : PACE, sp = e.npc ? Math.min(speed, 1.5) : speed;
      if (e.npc) this.wander(e, dt * sp);
      if (e.path.length) {
        let left = dt * pace * sp;
        while (left > 0 && e.path.length) { const t = e.path[0], dx = t.x - pos.x, dz = t.z - pos.z, d = Math.hypot(dx, dz); if (d > .01) e.turn = Math.atan2(dx, dz); if (d <= left) { pos.x = t.x; pos.z = t.z; e.path.shift(); left -= d; } else { pos.x += dx / d * left; pos.z += dz / d * left; left = 0; } }
      }
      if (!e.path.length && e.pose === 'walk') { e.pose = 'idle'; const f = e.then; e.then = null; f?.(); }
      if (e.turn != null) { let d = (e.turn - e.g.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI; e.g.rotation.y += d * Math.min(1, dt * 12); }
      const key = e.pose + (e.pose === 'walk' ? pace : ''); if (!e.seat && e.key !== key) { e.key = key; e.p.person.play(e.pose === 'sad' ? 'tired' : e.pose, e.pose === 'walk' ? { speed: pace } : e.pose === 'sleep' ? { height: .02 } : {}); }
      e.p.person.update(dt * Math.min(sp || 0, 2.5));
    }
    if (speed) this.town.update(dt * Math.min(speed, 2), [...this.people.values()].map(e => e.g.position));
    const door = this.items.door, near = [...this.people.values()].some(e => Math.hypot(e.g.position.x - door.x, e.g.position.z - door.z) < 1.5);
    this.swing = (this.swing || 0) + ((near ? 1 : 0) - (this.swing || 0)) * Math.min(1, dt * 8); door.art?.userData.setOpen?.(this.swing); door.leaf?.userData.setOpen?.(this.swing);
  }

  // Passers-by stroll about, and stop when you want to talk.
  addNeighbours() {
    PEOPLE.slice(0, this.low ? 3 : 6).forEach((look, i) => { const e = this.addPerson('npc' + i, look, this.town.stroll()); e.npc = true; e.name = look.name; e.wait = i; const [a, b] = this.freeNear(this.cell(e.g.position)); Object.assign(e.g.position, this.middle(a, b)); });
  }
  wander(e, dt) { if (e.held) { if (e.path.length) { e.path = []; e.then = null; e.pose = 'idle'; } return; } if (e.path.length || (e.wait -= dt) > 0) return; e.wait = 2 + Math.random() * 6; const to = this.town.stroll(); this.walk(e.id, to); }
  // Everyone the founder is not talking to may move on.
  hold(id) { for (const e of this.people.values()) if (e.npc && e.held !== (e.id === id)) { e.held = e.id === id; e.pose = 'idle'; } }
  besideOf(id) { const e = this.people.get(id); if (!e) return null; const p = e.g.position, f = this.people.get('founder').g.position, d = Math.hypot(f.x - p.x, f.z - p.z) || 1, k = Math.min(1, .9 / d); return { x: p.x, z: p.z, top: 1.8, spot: new THREE.Vector3(p.x + (f.x - p.x) * k, 0, p.z + (f.z - p.z) * k) }; }
  faceEach(id) { const a = this.people.get(id), b = this.people.get('founder').g.position; if (a) { a.turn = Math.atan2(b.x - a.g.position.x, b.z - a.g.position.z); a.pose = 'talk'; } }

  /* ---- camera and pointer ---- */
  controls() {
    const c = this.canvas, pts = new Map(); let moved = 0, pinch = 0;
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; else moved = 99; pinch = 0; });
    c.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') this.hover(e.clientX, e.clientY); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.setZoom(this.zoom * pinch / d); pinch = d; this.slide(dx / 2, dy / 2); return; }
      if (moved < 6) return; this.onmove?.();
      if (e.buttons & 2 || e.shiftKey) this.slide(dx, dy);
      else { this.yaw = Math.max(.12, Math.min(1.45, this.yaw - dx * .006)); this.pitch = Math.max(.3, Math.min(1.3, this.pitch + dy * .005)); }
    });
    const up = e => { if (pts.delete(e.pointerId) && moved < 6 && e.type === 'pointerup' && e.button === 0) this.click(e.clientX, e.clientY); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { this.glow.visible = false; this.onhover?.(null); });
    c.addEventListener('wheel', e => { e.preventDefault(); this.setZoom(this.zoom * Math.exp(e.deltaY * .001)); this.onmove?.(); }, { passive: false });
  }
  setZoom(z) { this.zoom = Math.max(.4, Math.min(2.4, z)); }
  slide(dx, dy) { const k = .0011 * (this.reach || 20); this.pan.x += (-dx * Math.cos(this.yaw) - dy * Math.sin(this.yaw)) * k; this.pan.z += (dx * Math.sin(this.yaw) - dy * Math.cos(this.yaw)) * k; this.pan.clampLength(0, 45); }
  pick(x, y) {
    const box = this.canvas.getBoundingClientRect();
    for (const e of this.people.values()) if (e.npc) { const [a, b] = this.screen(new THREE.Vector3(e.g.position.x, .9, e.g.position.z)); if (Math.abs(a - x + box.left) < 20 && Math.abs(b - y + box.top) < 34) return { type: 'npc', npc: e.id, foot: new THREE.Box3().setFromCenterAndSize(e.g.position, new THREE.Vector3(.5, 1, .5)) }; }
    const r = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam);
    const hit = this.ray.intersectObjects(this.targets)[0], p = this.ray.ray.intersectPlane(this.plane, new THREE.Vector3());
    return { type: hit?.object.userData.type, foot: hit?.object.userData.foot, floor: p && p.x > BOUNDS.x0 && p.z > 0 && p.x < BOUNDS.x1 && p.z < BOUNDS.z1 ? p : null };
  }
  hover(x, y) {
    const h = this.pick(x, y); this.canvas.style.cursor = h.type ? 'pointer' : ''; this.glow.visible = !!h.type;
    if (h.type) this.showGlow(h.foot); this.onhover?.(h.type, x, y, h.npc);
  }
  showGlow(f) { this.glow.scale.set(f.max.x - f.min.x + .3, 1, f.max.z - f.min.z + .3); this.glow.position.set((f.max.x + f.min.x) / 2, .02, (f.max.z + f.min.z) / 2); }
  click(x, y) { const h = this.pick(x, y); this.onclick?.(h, x, y); }
  screen(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * this.vw, (1 - p.y) / 2 * this.vh]; }
  resize() { const r = this.canvas.parentElement.getBoundingClientRect(); this.vw = r.width; this.vh = r.height; this.renderer.setSize(r.width, r.height, false); this.cam.aspect = r.width / r.height; this.cam.updateProjectionMatrix(); this.aim(1); }
  // Looks at the office while the founder is in, and follows along outside.
  aim(ease = 1) {
    if (!this.o) return; const { w, d } = this.o, a = this.cam.aspect, f = this.people.get('founder')?.g.position, out = f && !this.indoors(f);
    if (this.near) return this.lookNear(ease);
    const want = (out ? new THREE.Vector3(f.x, .8, f.z) : new THREE.Vector3(w / 2, .5, d / 2)).add(this.pan);
    want.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, want.x)); want.z = Math.max(-2, Math.min(BOUNDS.z1, want.z));
    const reach = (out ? 21 * Math.max(1, 1.35 / a) : Math.hypot(w, d) * Math.max(1.36, 1.95 / a) + 2.4) * this.zoom;
    this.glide(want, reach, ease);
  }
  // Close view for a conversation, with the two people in the upper half so the words fit below.
  lookNear(ease) { const n = this.near, a = this.cam.aspect; this.glide(new THREE.Vector3(n.x, a < 1 ? -.7 : -.35, n.z), a < 1 ? 13 : 10.5, ease); }
  glide(want, reach, ease) {
    if (!this.focus) { this.focus = want; this.reach = reach; } else { this.focus.lerp(want, ease); this.reach += (reach - this.reach) * ease; }
    const t = this.focus, dist = this.reach;
    this.cam.position.set(t.x + Math.sin(this.yaw) * Math.cos(this.pitch) * dist, t.y + Math.sin(this.pitch) * dist, t.z + Math.cos(this.yaw) * Math.cos(this.pitch) * dist);
    this.cam.lookAt(t); this.cam.updateMatrixWorld();
    this.sun.target.position.set(Math.round(t.x), 0, Math.round(t.z)); this.sun.position.set(Math.round(t.x) + 6, 13, Math.round(t.z) + 8);
  }

  /* ---- light through the day ---- */
  setHour(h) {
    const K = [[0, 0x16233f, .75, .35, 0x9db4ff], [5.5, 0x24365c, .8, .4, 0xa9b8ff], [7, 0xf2a980, 1.3, 1.5, 0xffd0a0], [9, 0x8fd3e8, 1.6, 2.1, 0xfff1d6], [16.5, 0x8fd3e8, 1.6, 2.1, 0xfff1d6], [19, 0xee8a63, 1.2, 1.4, 0xffb27a], [21, 0x24305a, .85, .5, 0xb4b8ff], [24, 0x16233f, .75, .35, 0x9db4ff]];
    let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], f = (h - a[0]) / (b[0] - a[0]), c = new THREE.Color(b[1]);
    this.scene.background.set(a[1]).lerp(c, f); this.winMat.color.copy(this.scene.background).lerp(new THREE.Color(0xffffff), .35);
    this.hemi.intensity = a[2] + (b[2] - a[2]) * f; this.sun.intensity = a[3] + (b[3] - a[3]) * f; this.sun.color.set(a[4]).lerp(new THREE.Color(b[4]), f);
    this.scene.fog.color.copy(this.scene.background); this.town.night(h < 6 || h > 20 ? 1 : h < 7 ? 7 - h : h > 18.5 ? (h - 18.5) / 1.5 : 0, this.scene.background);
  }
  render() { this.renderer.render(this.scene, this.cam); }
}
