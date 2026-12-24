// Startup game art kit: people, furniture, office and animation, all built in code.
// No downloads, no textures to load.
//   import { makeProp, makePerson, makeOffice, makeLights } from './art.js';
// Units are metres, Y is up, every person and item faces +Z, origin is on the floor.

import * as THREE_LIB from 'three';

export const SEAT = 0.38;         // height of every seat
export const WALK_SPEED = 1.3;    // metres per second that matches the walk animation

// Ready-made looks. Pass a key to art.person(), or your own object with any of these fields.
export const LOOKS = {
  founderHoodie: { label: 'Founder, hoodie', skin: '#8a5636', hair: '#1d1518', hairStyle: 'fade', top: 'hoodie', topColor: '#f2b233', legs: '#33406b', shoes: '#f4f1ea', beard: true },
  founderBlazer: { label: 'Founder, blazer', skin: '#c98a5e', hair: '#2b1a1c', hairStyle: 'bun', top: 'blazer', topColor: '#d8434e', under: '#fff4e6', legs: '#2c2a45', shoes: '#2c2a45' },
  founderTee: { label: 'Founder, T-shirt', skin: '#f0bd98', hair: '#a4512a', hairStyle: 'quiff', top: 'tee', topColor: '#2f9c95', legs: '#4a5a8c', shoes: '#d8434e', glasses: '#2c2a45' },
  coder: { label: 'Coder', skin: '#5f3a29', hair: '#17121a', hairStyle: 'afro', top: 'hoodie', topColor: '#6c63c7', legs: '#2c2a45', shoes: '#f2b233', glasses: '#f4f1ea', build: 'slim' },
  designer: { label: 'Designer', skin: '#f3c8a6', hair: '#e2607f', hairStyle: 'bob', top: 'jumper', topColor: '#f6efe2', legs: '#d8434e', shoes: '#2c2a45', build: 'slim' },
  marketer: { label: 'Marketer', skin: '#b97a50', hair: '#2f7f8c', hairStyle: 'hijab', top: 'blazer', topColor: '#35518f', under: '#f6d7c3', legs: '#5a4a6e', shoes: '#f4f1ea' },
  salesperson: { label: 'Salesperson', skin: '#e3a67c', hair: '#c9c2bd', hairStyle: 'short', top: 'shirt', topColor: '#8ec3e6', legs: '#4a3b34', shoes: '#4a3b34', beard: true, build: 'broad' },
  engineer: { label: 'Engineer', skin: '#75472f', hair: '#2a1a1a', hairStyle: 'locs', top: 'tee', topColor: '#f07a4b', legs: '#33406b', shoes: '#f4f1ea' },
};

export const ANIMATIONS = ['idle', 'walk', 'sit', 'type', 'sleep', 'eat', 'drink', 'talk', 'write', 'cheer', 'tired', 'game', 'wash', 'drum'];

export function createArt(THREE) {
  const { Vector3: V3, Quaternion: Q, Euler: E, Matrix4: M4 } = THREE;
  const PI = Math.PI, { sin, cos, abs, max, min, sign } = Math;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // One material is shared by almost everything, which keeps weak laptops happy.
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  const glass = new THREE.MeshLambertMaterial({ color: '#cfe9f5', transparent: true, opacity: 0.35, depthWrite: false });
  const blobMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

  // ---------- shape helpers ----------
  const tint = (hex, k) => { const c = new THREE.Color(hex); return k < 0 ? c.lerp(new THREE.Color('#1c1230'), -k) : c.lerp(new THREE.Color('#ffffff'), k); };

  // Softly rounded box, 108 triangles.
  function rbox(w, h, d, r) {
    const g = new THREE.BoxGeometry(2, 2, 2, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal;
    r = min(r, w / 2.01, h / 2.01, d / 2.01);
    const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      let L = 0;
      for (let a = 0; a < 3; a++) {
        const s = p.getComponent(i, a), full = abs(s) > 0.9;
        v[a] = sign(s) * (half[a] - r); q[a] = full ? sign(s) : 0; L += q[a] * q[a];
      }
      L = Math.sqrt(L);
      p.setXYZ(i, v[0] + q[0] / L * r, v[1] + q[1] / L * r, v[2] + q[2] / L * r);
      n.setXYZ(i, q[0] / L, q[1] / L, q[2] / L);
    }
    return g;
  }
  // Pillow shape: n=2 is an ellipsoid, higher n gets boxier.
  const superR = (x, y, z, n) => Math.pow(Math.pow(abs(x), n) + Math.pow(abs(y), n) + Math.pow(abs(z), n), -1 / n);
  function pillow(w, h, d, n = 2, seg = 14) {
    const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position, m = g.attributes.normal, v = new V3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); v.multiplyScalar(superR(v.x, v.y, v.z, n));
      p.setXYZ(i, v.x * w / 2, v.y * h / 2, v.z * d / 2);
      const f = (c, s) => sign(c) * Math.pow(abs(c), n - 1) / s;
      v.set(f(v.x, w), f(v.y, h), f(v.z, d)).normalize(); m.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }

  // Collects shapes and joins them into one mesh. Y is the BOTTOM of box and cyl shapes.
  class Kit {
    constructor() { this.parts = []; }
    add(g, color, x = 0, y = 0, z = 0, o = {}) {
      g.applyMatrix4(new M4().compose(new V3(x, y, z), new Q().setFromEuler(new E(o.rx || 0, o.ry || 0, o.rz || 0)), new V3(1, 1, 1)));
      this.parts.push([g, color.isColor ? color : new THREE.Color(color)]); return this;
    }
    box(w, h, d, x, y, z, c, o = {}) { return this.add(o.r === 0 ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, o.r || 0.015), c, x, y + h / 2, z, o); }
    cyl(rt, rb, h, x, y, z, c, o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 12), c, x, y + h / 2, z, o); }
    ball(w, h, d, x, y, z, c, o = {}) { return this.add(pillow(w, h, d, o.n || 2, o.seg || 12), c, x, y, z, o); }
    rod(a, b, r, c, seg = 6) {
      const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), seg);
      g.applyQuaternion(new Q().setFromUnitVectors(new V3(0, 1, 0), d.normalize()));
      return this.add(g, c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    }
    geometry() {
      let nv = 0, ni = 0;
      for (const [g] of this.parts) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let v = 0, k = 0;
      for (const [g, c] of this.parts) {
        const n = g.attributes.position.count;
        pos.set(g.attributes.position.array, v * 3); nor.set(g.attributes.normal.array, v * 3);
        for (let i = 0; i < n; i++) c.toArray(col, (v + i) * 3);
        if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.getX(i) + v; else for (let i = 0; i < n; i++) idx[k++] = i + v;
        v += n; g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
    }
    mesh(mat = paint, shadow = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = shadow && mat === paint; m.receiveShadow = mat === paint; return m; }
  }

  // Cheap painted-on shadow that fades at the edges.
  const blobCache = {};
  function blob(w, d, a = 0.3, fade = 0.16) {
    const key = [w, d, a, fade].join(), P = [], C = [], I = [];
    if (!blobCache[key]) {
      const xs = [-w / 2 - fade, -w / 2 + fade / 2, w / 2 - fade / 2, w / 2 + fade], zs = [-d / 2 - fade, -d / 2 + fade / 2, d / 2 - fade / 2, d / 2 + fade];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { P.push(xs[i], 0, zs[j]); C.push(0.09, 0.05, 0.16, i % 3 && j % 3 ? a : 0); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const q = j * 4 + i;
        if ((i === 0) === (j === 0) || (i === 2 && j === 2)) I.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); else I.push(q, q + 4, q + 5, q, q + 5, q + 1);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); blobCache[key] = g;
    }
    const m = new THREE.Mesh(blobCache[key], blobMat); m.position.y = 0.012; m.renderOrder = 1; m.name = 'blob'; return m;
  }

  // ---------- people ----------
  const HEAD = { a: 0.165, b: 0.18, c: 0.158, n: 2.35, y: 0.195 };
  function headPoint(az, el, k = 1) {
    const x = sin(az) * cos(el), y = sin(el), z = cos(az) * cos(el), r = superR(x, y, z, HEAD.n) * k;
    return new V3(x * r * HEAD.a, y * r * HEAD.b + HEAD.y, z * r * HEAD.c);
  }
  // A cap over the head, from the crown (or chin) to an edge that can follow the hairline.
  function shell(edge, puff, chin = false, U = 24, W = 5) {
    const P = [], I = [], pole = chin ? -PI / 2 : PI / 2;
    const push = v => P.push(v.x, v.y, v.z);
    push(headPoint(0, pole, puff(0, pole)));
    for (let j = 1; j <= W + 1; j++) for (let i = 0; i < U; i++) {
      const az = ((i / U) * 2 - 1) * PI, e = edge(az), el = lerp(pole, e, min(1, j / W));
      push(headPoint(az, el, j > W ? 0.93 : puff(az, el)));
    }
    const at = (j, i) => 1 + (j - 1) * U + (i % U), tri = (a, b, c) => chin ? I.push(a, c, b) : I.push(a, b, c);
    for (let i = 0; i < U; i++) tri(0, at(1, i), at(1, i + 1));
    for (let j = 1; j <= W; j++) for (let i = 0; i < U; i++) { tri(at(j, i), at(j + 1, i), at(j + 1, i + 1)); tri(at(j, i), at(j + 1, i + 1), at(j, i + 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // Hairline: height at the front, sides (by the ear) and back, in radians.
  const line = (f, s, b, w = 0.75) => az => { const a = abs(az); return a < 1.5 ? lerp(f, s, smooth(w, w + 0.4, a)) : lerp(s, b, smooth(1.5, 2.1, a)); };

  const HAIR = {
    short(k, c) { k.add(shell(line(0.62, 0.12, -0.55), (a, e) => 1.07 + 0.03 * max(0, e)), c); },
    fade(k, c) { k.add(shell(line(0.6, 0.18, -0.35), () => 1.035), tint(c, 0.025)); k.add(shell(() => 0.62, (a, e) => 1.1 + 0.05 * smooth(0.6, 1.1, e)), c); },
    quiff(k, c) {
      k.add(shell(line(0.66, 0.1, -0.55), (a, e) => 1.07 + 0.07 * smooth(0.5, 1.2, e)), c);
      k.ball(0.25, 0.13, 0.17, 0.015, 0.365, 0.085, c, { rx: -0.35, rz: -0.12, n: 2.4 });
    },
    bun(k, c) { k.add(shell(line(0.68, 0.16, -0.55), () => 1.065), c); k.ball(0.15, 0.14, 0.15, 0, 0.42, -0.075, c); k.cyl(0.05, 0.055, 0.03, 0, 0.352, -0.062, '#f2b233', { rx: -0.35 }); },
    bob(k, c) { k.add(shell(line(0.6, -0.8, -0.85, 0.55), (a, e) => 1.1 + 0.1 * smooth(0.3, -0.6, e)), c); k.ball(0.2, 0.07, 0.07, 0.05, 0.315, 0.145, c, { rz: -0.35, rx: 0.4 }); },
    afro(k, c) { k.add(shell(line(0.55, 0.0, -0.5, 0.8), (a, e) => 1.2 + 0.2 * smooth(-0.3, 0.7, e)), c); },
    locs(k, c) {
      k.add(shell(line(0.62, 0.1, -0.5), () => 1.08), c);
      for (let i = 0; i < 13; i++) {
        const az = lerp(1.25, 2 * PI - 1.25, i / 12), p = headPoint(az, 0.3, 1.08), q = headPoint(az, -0.75, 1.32);
        k.rod([p.x, p.y, p.z], [q.x, q.y - (i % 2) * 0.03, q.z], 0.024, c, 6);
        k.ball(0.05, 0.05, 0.05, q.x, q.y - (i % 2) * 0.03, q.z, i % 4 === 2 ? '#f2b233' : c, { seg: 6 });
      }
    },
    hijab(k, c) {
      k.add(shell(line(0.72, -0.95, -1.1, 0.72), (a, e) => 1.1 + 0.05 * smooth(0, -0.8, e)), c);
      k.add(shell(az => lerp(-0.86, -0.5, smooth(0.35, 1, abs(az))), () => 1.09, true), c);
      k.ball(0.27, 0.13, 0.24, 0, 0.0, 0.005, tint(c, -0.1), { n: 2.3 }); k.ball(0.2, 0.15, 0.06, 0.04, -0.045, 0.125, c, { rz: 0.35, rx: -0.1 });
    },
    none() {},
  };

  const BUILD = { slim: [0.92, 0], regular: [1, 0], broad: [1.1, 0.02] };
  const HIP = 0.04, THIGH = 0.36, SHIN = 0.38, FOOT = 0.07, ARM1 = 0.26, ARM2 = 0.29, SHOULDER = 0.395;
  const STAND = HIP + THIGH + SHIN + FOOT;
  const JOINTS = ['hips', 'spine', 'head', 'armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'footL', 'footR'];

  function limb(k, r1, r2, len, c, cap = true) { // tapered limb hanging down from its joint
    k.add(new THREE.CylinderGeometry(r1, r2, len, 10, 1, true), c, 0, -len / 2, 0); if (cap) k.ball(r1 * 1.98, r1 * 1.98, r1 * 1.98, 0, 0, 0, c, { seg: 9 }); k.ball(r2 * 1.98, r2 * 1.98, r2 * 1.98, 0, -len, 0, c, { seg: 9 });
  }

  function buildBody(L) {
    const [bw, belly] = BUILD[L.build] || BUILD.regular, J = {}, g = n => (J[n] = new THREE.Group(), J[n].name = n, J[n]);
    const skin = L.skin, top = L.topColor, dark = tint(top, -0.22), lite = tint(top, 0.25);
    const hips = g('hips'), spine = g('spine'), head = g('head'); hips.add(spine); spine.add(head);
    spine.position.y = 0.06; head.position.y = 0.5;

    let k = new Kit(); // hips
    k.ball(0.3 * bw, 0.16, 0.168, 0, 0.005, 0, L.legs, { n: 3.2 }); hips.add(k.mesh());

    k = new Kit(); // torso
    const prof = [[0, -0.03], [0.158 + belly, -0.03], [0.163 + belly, 0.02], [0.162 + belly, 0.12], [0.17, 0.25], [0.18, 0.34], [0.176, 0.4], [0.15, 0.44], [0.075, 0.47], [0, 0.48]];
    const torso = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0] * bw, p[1])), 18); torso.scale(1, 1, 0.68); k.add(torso, top);
    k.cyl(0.05, 0.055, 0.1, 0, 0.45, 0, skin, { seg: 10 });
    const front = y => { let i = 1; while (i < prof.length - 2 && prof[i + 1][1] < y) i++; return lerp(prof[i][0], prof[i + 1][0], (y - prof[i][1]) / (prof[i + 1][1] - prof[i][1])) * 0.68 * bw; };
    const hem = c => { const h = new THREE.CylinderGeometry(0.17 * bw + belly, 0.165 * bw + belly, 0.05, 18); h.scale(1, 1, 0.71); k.add(h, c, 0, -0.008, 0); };
    if (L.top === 'hoodie') {
      hem(dark); k.ball(0.27, 0.13, 0.2, 0, 0.445, -0.045, dark, { n: 2.4, rx: 0.25 }); k.ball(0.19, 0.11, 0.05, 0, 0.1, front(0.1) - 0.006, dark, { n: 4 });
      for (const s of [-1, 1]) k.rod([s * 0.035, 0.43, front(0.42) + 0.005], [s * 0.04, 0.3, front(0.3) + 0.008], 0.006, '#fff8ec', 5);
    } else if (L.top === 'blazer') {
      const u = L.under || '#ffffff';
      k.ball(0.1, 0.3, 0.05, 0, 0.32, front(0.32) - 0.012, u, { n: 2.2 });
      for (const s of [-1, 1]) { k.box(0.05, 0.25, 0.018, s * 0.05, 0.19, front(0.32) - 0.004, dark, { rz: -s * 0.24, rx: 0.02, r: 0.008 }); k.box(0.07, 0.016, 0.02, s * 0.09, 0.09, front(0.1) - 0.012, dark, { ry: s * 0.4, r: 0.006 }); }
      k.ball(0.022, 0.022, 0.014, 0, 0.13, front(0.13) + 0.002, '#ffe9b8', { seg: 8 });
    } else if (L.top === 'shirt') {
      k.box(0.03, 0.4, 0.012, 0, 0.01, front(0.2) - 0.002, lite, { r: 0.005, rx: 0.05 });
      for (let i = 0; i < 4; i++) k.ball(0.014, 0.014, 0.01, 0, 0.07 + i * 0.09, front(0.07 + i * 0.09) + 0.009, '#ffffff', { seg: 6 });
      for (const s of [-1, 1]) k.box(0.075, 0.03, 0.05, s * 0.045, 0.445, 0.052, lite, { rz: -s * 0.5, ry: s * 0.35, r: 0.008 });
    } else if (L.top === 'jumper') {
      hem(dark); const n = new THREE.TorusGeometry(0.062, 0.02, 6, 14); n.rotateX(PI / 2); k.add(n, dark, 0, 0.47, 0);
      const st = new THREE.CylinderGeometry(0.1785 * bw, 0.1715 * bw, 0.05, 18, 1, true); st.scale(1, 1, 0.69); k.add(st, L.legs, 0, 0.29, 0);
    } else {
      const n = new THREE.TorusGeometry(0.064, 0.012, 6, 14); n.rotateX(PI / 2); k.add(n, dark, 0, 0.462, 0);
      k.ball(0.09, 0.09, 0.02, 0, 0.29, front(0.29) - 0.001, lite, { seg: 10 }); k.ball(0.04, 0.055, 0.02, 0, 0.29, front(0.29) + 0.006, '#fff8ec', { seg: 8 });
    }
    spine.add(k.mesh());

    k = new Kit(); // head
    k.ball(HEAD.a * 2, HEAD.b * 2, HEAD.c * 2, 0, HEAD.y, 0, skin, { n: HEAD.n, seg: 18 });
    const nose = headPoint(0, -0.1); k.ball(0.042, 0.046, 0.05, 0, nose.y, nose.z + 0.004, tint(skin, -0.1), { seg: 8 });
    for (const s of [-1, 1]) {
      if (!['hijab', 'bob', 'locs'].includes(L.hairStyle)) k.ball(0.04, 0.075, 0.055, s * (HEAD.a + 0.004), HEAD.y - 0.012, -0.008, tint(skin, -0.06), { seg: 8 });
      const b = headPoint(s * 0.4, 0.3), brow = L.hairStyle === 'hijab' ? '#2b1a1c' : tint(L.hair, -0.25);
      k.box(0.062, 0.014, 0.014, b.x, b.y - 0.007, b.z, brow, { rz: -s * 0.12, ry: s * 0.4, r: 0.006 });
      const ch = headPoint(s * 0.62, -0.28, 0.985); k.ball(0.05, 0.034, 0.02, ch.x, ch.y, ch.z, new THREE.Color(skin).lerp(new THREE.Color('#e8405a'), 0.22), { ry: s * 0.62, seg: 8 });
      if (L.glasses) {
        const e = headPoint(s * 0.4, 0.05), r = new THREE.TorusGeometry(0.046, 0.0065, 5, 16); k.add(r, L.glasses, e.x, e.y, e.z + 0.022, { ry: s * 0.25 });
        k.rod([s * 0.108, e.y, e.z + 0.008], [s * 0.168, e.y, -0.01], 0.006, L.glasses, 5);
      }
    }
    if (L.glasses) { const e = headPoint(0, 0.05); k.rod([-0.022, e.y, e.z + 0.018], [0.022, e.y, e.z + 0.018], 0.006, L.glasses, 5); }
    (HAIR[L.hairStyle] || HAIR.short)(k, L.hair);
    if (L.beard) k.add(shell(az => lerp(-0.56, 0.1, smooth(0.45, 1.25, abs(az))) - 0.9 * smooth(1.6, 2, abs(az)), () => 1.045, true), L.hair);
    head.add(k.mesh());

    const e = headPoint(0.38, 0.05); k = new Kit(); // eyes blink by squashing this mesh
    for (const s of [-1, 1]) { k.ball(0.04, 0.056, 0.022, s * e.x, 0, 0, '#241526', { seg: 10, ry: s * 0.35 }); k.ball(0.013, 0.015, 0.01, s * e.x + 0.008, 0.013, 0.011, '#ffffff', { seg: 6 }); }
    const eyes = k.mesh(paint, false); eyes.position.set(0, e.y, e.z); head.add(eyes);
    const m = headPoint(0, -0.4); k = new Kit(); const smile = new THREE.TorusGeometry(0.034, 0.0075, 5, 10, PI * 0.8); smile.rotateZ(PI * 1.1); k.add(smile, '#7a2436', 0, 0.022, 0);
    const mouth = k.mesh(paint, false); mouth.position.set(0, m.y, m.z + 0.002); head.add(mouth);
    k = new Kit(); k.ball(0.055, 0.045, 0.02, 0, 0, 0, '#7a2436', { seg: 10 }); const mouthOpen = k.mesh(paint, false); mouthOpen.position.copy(mouth.position); mouthOpen.visible = false; head.add(mouthOpen);

    const sx = 0.168 * bw;
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      const arm = g('arm' + S), el = g('elbow' + S), leg = g('leg' + S), knee = g('knee' + S), foot = g('foot' + S);
      spine.add(arm); arm.add(el); hips.add(leg); leg.add(knee); knee.add(foot);
      arm.position.set(s * sx, SHOULDER, 0); el.position.y = -ARM1; leg.position.set(s * 0.083 * bw, -HIP, 0); knee.position.y = -THIGH; foot.position.y = -SHIN;
      const bare = L.top === 'tee'; k = new Kit();
      if (bare) { limb(k, 0.046, 0.041, ARM1, skin); k.cyl(0.06, 0.066, 0.15, 0, -0.145, 0, top, { seg: 10 }); k.ball(0.116, 0.112, 0.116, 0, 0, 0, top, { seg: 10 }); } else limb(k, 0.056, 0.05, ARM1, top);
      arm.add(k.mesh());
      k = new Kit();
      if (bare) limb(k, 0.041, 0.034, 0.21, skin, false); else { limb(k, 0.05, 0.042, 0.19, top, false); k.cyl(0.046, 0.046, 0.03, 0, -0.215, 0, dark, { seg: 10 }); k.cyl(0.03, 0.03, 0.06, 0, -0.25, 0, skin, { seg: 8 }); }
      k.ball(0.07, 0.095, 0.075, 0, -ARM2 + 0.01, 0.004, skin, { n: 2.4, seg: 10 }); k.ball(0.028, 0.055, 0.03, -s * 0.03, -ARM2 + 0.025, 0.035, skin, { rx: -0.5, seg: 8 }); el.add(k.mesh());
      k = new Kit(); limb(k, 0.084 * bw, 0.066, THIGH, L.legs); leg.add(k.mesh());
      k = new Kit(); limb(k, 0.066, 0.054, SHIN - 0.03, L.legs, false); k.cyl(0.062, 0.062, 0.035, 0, -SHIN + 0.02, 0, tint(L.legs, 0.06), { seg: 10 }); knee.add(k.mesh());
      k = new Kit(); k.ball(0.105, 0.105, 0.23, 0, -0.012, 0.045, L.shoes, { n: 2.8 }); k.ball(0.115, 0.04, 0.245, 0, -FOOT + 0.02, 0.045, tint(L.shoes, 0.75), { n: 3.4 }); foot.add(k.mesh());
      J['hand' + S] = new THREE.Group(); J['hand' + S].position.y = -ARM2; el.add(J['hand' + S]);
    }
    return { J, eyes, mouth, mouthOpen, sx };
  }

  // Things a person can hold.
  const HOLD = {
    mug() { const k = new Kit(); k.cyl(0.04, 0.036, 0.09, 0, -0.045, 0.045, '#fff4e6', { seg: 12 }); k.cyl(0.034, 0.034, 0.004, 0, 0.043, 0.045, '#4a2a1c', { seg: 12 }); k.cyl(0.0405, 0.039, 0.022, 0, -0.012, 0.045, '#d8434e', { seg: 12 }); return k.mesh(); },
    pizza() {
      const k = new Kit(), t = (w, l, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, l); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(PI / 2); g.deleteAttribute('uv'); return g; };
      k.add(t(0.14, 0.19, 0.014), '#e0a052', 0, 0.02, -0.02); k.add(t(0.12, 0.165, 0.008), '#ffd15c', 0, 0.028, -0.015); k.rod([-0.072, 0.02, -0.02], [0.072, 0.02, -0.02], 0.016, '#c97f38');
      for (const [x, z] of [[-0.025, 0.03], [0.026, 0.04], [0, 0.085]]) k.cyl(0.016, 0.016, 0.006, x, 0.027, z, '#d8434e', { seg: 8 }); return k.mesh();
    },
    marker() { const k = new Kit(); k.rod([0, 0, -0.03], [0, 0.015, 0.09], 0.01, '#fff4e6'); k.rod([0, 0.015, 0.09], [0, 0.018, 0.115], 0.006, '#d8434e'); return k.mesh(); },
    laptop() { const k = new Kit(); k.box(0.3, 0.02, 0.21, 0, -0.06, 0.05, '#c7ccd8', { r: 0.006, rx: PI / 2 }); return k.mesh(); },
  };

  // One tiny shared picture for the sleeping "Z".
  let zMat; const zed = () => {
    if (!zMat) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.lineWidth = 11; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(15, 14); x.lineTo(49, 14); x.lineTo(15, 50); x.lineTo(49, 50); x.stroke(); zMat = new THREE.CanvasTexture(c); }
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: zMat, transparent: true, depthWrite: false }));
  };

  const ORIGIN = new V3(), e1 = new E(), q1 = new Q(), q2 = new Q(), va = new V3(), vb = new V3(), vc = new V3(), vd = new V3(), m1 = new M4(), m2 = new M4();

  // ---------- animations: each writes joint rotations for time t ----------
  const legsStand = P => { P.y = STAND; P.r('legL', 0, 0, 0.05); P.r('legR', 0, 0, -0.05); P.r('footL', 0, 0.12, -0.05); P.r('footR', 0, -0.12, 0.05); };
  const legsSit = (P, t = 0, sway = 0) => {
    P.y = P.h + 0.115; const a = sin(t * 0.7) * sway;
    P.r('legL', -PI / 2, 0, 0); P.r('legR', -PI / 2, 0, 0); P.r('kneeL', PI / 2 - 0.05 + a, 0, 0.1); P.r('kneeR', PI / 2 - 0.05 - a, 0, -0.1);
  };
  const lower = (P, t, o) => o.seated ? legsSit(P, t, 0.03) : legsStand(P);
  const armsRest = (P, t, o) => {
    if (o.seated) { P.hand('L', 0.1, 0.045, 0.23); P.hand('R', -0.1, 0.045, 0.23); return; }
    const b = sin(t * 1.7) * 0.02; P.r('armL', 0.04, 0, 0.12 + b); P.r('armR', 0.04, 0, -0.12 - b); P.r('elbowL', -0.22, 0, 0); P.r('elbowR', -0.22, 0, 0);
  };
  const CLIPS = {
    idle(P, t, o) { lower(P, t, o); armsRest(P, t, o); const s = sin(t * 0.8); if (!o.seated) { P.x = s * 0.012; P.r('hips', 0, 0, s * 0.012); P.r('spine', 0.01 + sin(t * 1.7) * 0.012, s * 0.05, -s * 0.02); } P.r('head', sin(t * 1.1) * 0.03, sin(t * 0.45) * 0.28, s * 0.03); },
    walk(P, t, o) {
      const f = t * 2 * PI * (o.speed || WALK_SPEED) / 1.5, A = 0.47, drop = [];
      for (const [S, ph] of [['L', 0], ['R', PI]]) {
        const s = sin(f + ph), c = cos(f + ph), a = -A * s - 0.03, k = 0.1 + 0.95 * max(0, c) ** 1.4;   // c>0 while the leg swings forward
        P.r('leg' + S, a, 0, 0); P.r('knee' + S, k, 0, 0);
        const roll = -0.3 * max(0, s) * (c < 0.4 ? 1 : 0.6) + 0.45 * max(0, -s) * (c > -0.2 ? 1 : 0.3); P.r('foot' + S, -(a + k) + roll, 0, 0);
        drop.push(THIGH * cos(a) + SHIN * cos(a + k) + FOOT + 0.05 * abs(sin(roll)));
        P.r('arm' + S, 0.55 * s, 0, S === 'L' ? 0.1 : -0.1); P.r('elbow' + S, -0.45 - 0.25 * max(0, -s), 0, 0);
      }
      P.y = HIP + max(...drop); P.r('hips', 0.03, -sin(f) * 0.1, cos(f) * 0.025); P.r('spine', 0.05, sin(f) * 0.2, -cos(f) * 0.03); P.r('head', -0.04, -sin(f) * 0.09, 0);
    },
    sit(P, t) { CLIPS.idle(P, t, { seated: true }); },
    type(P, t) {
      legsSit(P); const j = n => abs(sin(t * n)) * 0.022, pause = smooth(0.75, 0.95, sin(t * 0.6)); P.r('spine', 0.05 + sin(t * 1.6) * 0.01, 0, 0);
      P.hand('L', 0.1 + sin(t * 2.3) * 0.02, 0.185 + j(11), 0.43); P.hand('R', -0.1 + sin(t * 1.9) * 0.02 - pause * 0.17, 0.185 + j(13) * (1 - pause), 0.43); P.r('head', 0.06 + sin(t * 1.3) * 0.03, sin(t * 0.9) * 0.1, 0);
    },
    sleep(P, t) {
      const b = sin(t * 1.3); P.y = P.h + 0.115; P.r('hips', -PI / 2, 0, 0); P.r('head', 0.12, 0.25, 0); P.breathe = 1 + b * 0.025; P.eyes = 0.12;
      P.r('legL', 0, 0, 0.06); P.r('legR', -0.12, 0, -0.08); P.r('kneeR', 0.2, 0, 0); P.hand('L', 0.05, 0.16, 0.155 + b * 0.004); P.hand('R', -0.06, 0.1, 0.15 + b * 0.004); P.zzz = true;
    },
    eat(P, t, o) {
      lower(P, t, o); armsRest(P, t, o); const c = t % 3.2, u = smooth(0.1, 0.7, c) - smooth(1.1, 1.7, c); P.r('spine', 0.03 + u * 0.03, 0, 0); P.r('head', 0.05 + u * 0.05 + (c > 1.4 ? sin(t * 13) * 0.02 : 0), 0, 0);
      P.hand('R', lerp(-0.12, -0.02, u), lerp(0.24, 0.56, u), lerp(0.27, 0.32, u)); P.propTilt = -0.1; P.propYaw = PI; P.mouth = (u > 0.8 && c < 1.05) ? 1 : c > 1.4 ? 0.3 + 0.3 * abs(sin(t * 6.5)) : 0;
    },
    drink(P, t, o) {
      lower(P, t, o); armsRest(P, t, o); const c = t % 4.2, u = smooth(0.3, 1, c) - smooth(2.1, 2.9, c), k = smooth(0.9, 1.4, c) - smooth(1.8, 2.2, c); P.r('head', 0.05 - k * 0.2, 0, 0);
      P.hand('R', lerp(-0.12, -0.02, u), lerp(0.26, 0.57 + k * 0.02, u), lerp(0.27, 0.235, u)); P.propTilt = -k * 0.75; P.eyes = k > 0.5 ? 0.15 : null;
    },
    talk(P, t, o) {
      lower(P, t, o); const a = sin(t * 2.1), b = sin(t * 3.3 + 1); P.r('spine', 0.04, sin(t * 0.9) * 0.1, 0); P.r('head', b * 0.06, sin(t * 0.9) * 0.18, a * 0.05);
      P.hand('L', 0.2 + a * 0.05, 0.26 + b * 0.06, 0.3); P.hand('R', -0.2 + b * 0.05, 0.26 + a * 0.07, 0.3); P.mouth = max(0, sin(t * 9) * 0.6 + sin(t * 5.3) * 0.5);
    },
    write(P, t) { legsStand(P); armsRest(P, t, {}); P.r('spine', 0.04, 0.12, 0); P.r('head', -0.02, -0.08, 0); P.hand('R', -0.16 + sin(t * 1.1) * 0.12, 0.5 + sin(t * 6) * 0.03, 0.4); P.propTilt = 0; },
    cheer(P, t) {
      const f = t * 7, up = max(0, sin(f)), dip = max(0, -sin(f)); legsStand(P); const a = dip * 0.45;
      for (const S of ['L', 'R']) { const s = S === 'L' ? 1 : -1; P.r('leg' + S, -a, 0, s * 0.07); P.r('knee' + S, a * 2, 0, 0); P.r('foot' + S, -a + up * 0.5, 0, -s * 0.07); P.hand(S, s * (0.26 + sin(f) * 0.03), 0.86 + up * 0.05, 0.08, s, 0, -0.2); }
      P.y = HIP + (THIGH + SHIN) * cos(a) + FOOT + up * 0.13; P.r('head', -0.15, 0, sin(f / 2) * 0.08); P.mouth = 0.9;
    },
    tired(P, t, o) { lower(P, t, o); const s = sin(t * 0.9); P.r('spine', 0.15 + s * 0.03, 0, s * 0.03); P.r('head', 0.26 + s * 0.05, s * 0.06, 0.05); if (o.seated) armsRest(P, t, o); else { P.r('armL', -0.2, 0, 0.04); P.r('armR', -0.2, 0, -0.04); P.r('elbowL', -0.06, 0, 0); P.r('elbowR', -0.06, 0, 0); } P.eyes = 0.5; },
    game(P, t) { legsStand(P); const j = sin(t * 5), b = max(0, sin(t * 17)) * 0.02; P.r('spine', 0.06, 0, j * 0.03); P.r('head', 0.1, 0, j * 0.06); P.hand('L', 0.13 + j * 0.03, 0.15, 0.4); P.hand('R', -0.13, 0.15 + b, 0.4); P.mouth = sin(t * 0.8) > 0.8 ? 0.7 : 0; },
    drum(P, t, o) { // o.l and o.r: how far down each hand is, from 0 to 1
      const l = o.l || 0, r = o.r || 0; legsStand(P); P.r('spine', 0.1, (l - r) * 0.08, 0); P.r('head', 0.08 + (l + r) * 0.1, sin(t * 0.7) * 0.2, 0);
      P.hand('L', 0.1, 0.11 - l * 0.13, 0.36); P.hand('R', -0.1, 0.11 - r * 0.13, 0.36);
    },
    wash(P, t) { legsStand(P); const a = sin(t * 7) * 0.05; P.r('head', 0.08, 0, sin(t * 2) * 0.06); P.hand('L', 0.13, 0.82 + a, 0.03, 1, 0, 0.1); P.hand('R', -0.13, 0.82 - a, 0.03, -1, 0, 0.1); P.eyes = 0.12; },
  };
  const CLIP_PROP = { eat: 'pizza', drink: 'mug', write: 'marker' };

  class Person {
    constructor(look = 'founderHoodie') {
      this.look = { ...LOOKS.founderHoodie, ...(typeof look === 'string' ? { beard: false, glasses: null, build: 'regular', ...LOOKS[look] } : look) };
      if (typeof look === 'string' && !LOOKS[look]) throw new Error('Unknown look "' + look + '". Use one of: ' + Object.keys(LOOKS).join(', '));
      const o = this.object = new THREE.Group(); o.name = 'person'; o.userData.person = this;
      Object.assign(this, buildBody(this.look)); o.add(this.J.hips); this.blob = blob(0.2, 0.16, 0.34, 0.14); o.add(this.blob);
      this.now = {}; this.from = {}; this.goal = {}; for (const j of JOINTS) { this.now[j] = new Q(); this.from[j] = new Q(); this.goal[j] = new Q(); }
      this.h = SEAT; this.x = 0; this.y = STAND; this.pos = new V3(0, STAND, 0); this.posFrom = this.pos.clone();
      this.t = Math.random() * 10; this.blinkAt = 2 + Math.random() * 3; this.clock = 0; this.fade = 1; this.fadeTime = 0.3; this.props = {}; this.zs = null; this.using = null;
      this.animation = null; this.play('idle', { fade: 0 });
    }
    // Used by the animations above.
    r(j, x, y, z) { this.goal[j].setFromEuler(e1.set(x, y, z)); }
    hand(S, x, y, z, px, py, pz) { // reach a point in front of the chest; the elbow bends toward the pole
      const s = S === 'L' ? 1 : -1, h = va.set(x - s * this.sx, y - SHOULDER, z), d = min(h.length(), ARM1 + ARM2 - 0.004); h.normalize();
      const cb = (d * d - ARM1 * ARM1 - ARM2 * ARM2) / (2 * ARM1 * ARM2), bend = Math.acos(max(-1, min(1, cb)));
      const pole = vb.set(px ?? s * 0.45, py ?? -1, pz ?? -0.35); pole.addScaledVector(h, -pole.dot(h)).normalize();
      m1.makeBasis(vc.crossVectors(h, pole), h, pole);
      const ly = -(ARM1 + ARM2 * cos(bend)), lz = ARM2 * sin(bend), n = Math.hypot(ly, lz); vd.set(0, ly / n, lz / n);
      m2.makeBasis(new V3(1, 0, 0), vd, new V3(0, -lz / n, ly / n)).transpose();
      this.goal['arm' + S].setFromRotationMatrix(m1.multiply(m2)); this.goal['elbow' + S].setFromEuler(e1.set(-bend, 0, 0));
    }
    // play('walk'), play('eat', { seated: true }), play('walk', { speed: 1 }), play('idle', { hold: 'mug' })
    play(name, opts = {}) {
      if (!CLIPS[name]) throw new Error('Unknown animation "' + name + '". Use one of: ' + ANIMATIONS.join(', '));
      const same = this.animation === name && !!this.opts.seated === !!opts.seated;
      this.opts = opts; this.h = opts.height ?? SEAT;
      if (!same) { this.animation = name; for (const j of JOINTS) this.from[j].copy(this.now[j]); this.posFrom.copy(this.pos); this.fade = 0; this.fadeTime = opts.fade ?? 0.3; if (name !== 'idle') this.t = 0; }
      this.hold(opts.hold === undefined ? CLIP_PROP[name] || null : opts.hold);
      if (this.fadeTime === 0) this.update(0);
      return this;
    }
    hold(name) {
      if (name && !HOLD[name]) throw new Error('Cannot hold "' + name + '". Use one of: ' + Object.keys(HOLD).join(', '));
      for (const k in this.props) this.props[k].visible = false; this.prop = null;
      if (name) { if (!this.props[name]) this.J.handR.add(this.props[name] = HOLD[name]()); this.prop = this.props[name]; this.prop.visible = true; }
      return this;
    }
    // Sit, sleep, work or stand at a piece of furniture. Returns this. Call leave() before walking off.
    use(item, spotName, opts = {}) {
      const spots = item.userData.spots || {}, spot = spots[spotName || Object.keys(spots)[0]];
      if (!spot) throw new Error((item.userData.kind || 'This item') + ' has no spot "' + spotName + '"');
      this.leave(false); const p = spotWorld(item, spot); this.object.position.copy(p.at); this.object.rotation.set(0, p.turn, 0);
      this.using = { item, spot }; item.userData.setInUse?.(spot, true); this.blob.visible = spot.play !== 'sleep';
      return this.play(opts.play || spot.play, { seated: spot.seated, height: spot.height, ...opts });
    }
    leave(move = true) {
      if (!this.using) return this; const { item, spot } = this.using; this.using = null; item.userData.setInUse?.(spot, false); this.blob.visible = true;
      if (move) { this.object.position.copy(spotWorld(item, spot).from); this.play('idle'); } return this;
    }
    // Call once per frame with the seconds since the last frame.
    update(dt) {
      dt = min(dt, 0.1); this.t += dt; this.clock += dt; const J = this.J;
      for (const j of JOINTS) this.goal[j].identity();
      this.x = 0; this.breathe = 1; this.eyes_ = null; this.mouthOpenAmount = 0; this.propTilt = 0; this.propYaw = 0; this.zzz = false;
      const P = this.view || (this.view = makeView(this)); P.reset(); CLIPS[this.animation](P, this.t, this.opts);
      this.fade = this.fadeTime ? min(1, this.fade + dt / this.fadeTime) : 1; const w = this.fade * this.fade * (3 - 2 * this.fade);
      for (const j of JOINTS) { this.now[j].slerpQuaternions(this.from[j], this.goal[j], w); J[j].quaternion.copy(this.now[j]); }
      this.pos.lerpVectors(this.posFrom, va.set(P.x, P.y, 0), w); J.hips.position.copy(this.pos);
      J.spine.scale.z = P.breathe * (1 + sin(this.clock * 1.7) * 0.008);
      if (this.clock > this.blinkAt + 0.13) this.blinkAt = this.clock + 1.8 + Math.random() * 3.5;
      this.eyes.scale.y = P.eyes ?? (this.clock > this.blinkAt ? 0.12 : 1);
      const open = P.mouth > 0.12; this.mouth.visible = !open; this.mouthOpen.visible = open; if (open) this.mouthOpen.scale.y = P.mouth;
      if (this.prop) { // keep the thing in the hand level
        q1.copy(this.now.hips).multiply(this.now.spine).multiply(this.now.armR).multiply(this.now.elbowR).invert(); this.prop.quaternion.copy(q1.multiply(q2.setFromEuler(e1.set(P.propTilt, P.propYaw, 0, 'YXZ'))));
      }
      if (P.zzz && !this.zs) { this.zs = [zed(), zed(), zed()]; this.object.add(...this.zs); }
      if (this.zs) this.zs.forEach((z, i) => { const k = (this.clock * 0.35 + i / 3) % 1; z.visible = P.zzz; z.position.set(0.1 + sin(k * 5) * 0.06, this.h + 0.35 + k * 0.6, -0.72); z.scale.setScalar(0.07 + k * 0.1); z.material.opacity = sin(k * PI); });
    }
    dispose() { this.object.removeFromParent(); this.object.traverse(o => { if (o.isMesh && o.name !== 'blob') o.geometry.dispose(); }); }
  }
  const makeView = p => ({ reset() { this.x = 0; this.y = STAND; this.h = p.h; this.breathe = 1; this.eyes = null; this.mouth = 0; this.propTilt = 0; this.propYaw = 0; this.zzz = false; }, r: p.r.bind(p), hand: p.hand.bind(p) });

  function spotWorld(item, spot) {
    item.updateWorldMatrix(true, false); const f = new V3(0, 0, 1).transformDirection(item.matrixWorld);
    return { at: new V3(...spot.at).applyMatrix4(item.matrixWorld), from: new V3(...spot.from).applyMatrix4(item.matrixWorld), turn: Math.atan2(f.x, f.z) + spot.turn };
  }

  // ---------- furniture ----------
  const WOOD = '#d99a5b', WOOD2 = '#b87440', INK = '#2c2a45', CREAM = '#fff4e6', CORAL = '#ef6a5a', GOLD = '#f2b233', TEAL = '#2f9c95', STEEL = '#c7ccd8', LEAF = '#4f9d57', LEAF2 = '#7cc06a';
  function codeLines(k, w, h, x, y, z, o = {}) { // coloured lines on a screen
    const cols = [TEAL, GOLD, CORAL, '#8ec3e6', CREAM], rows = o.rows || 7, rnd = i => (sin(i * 91.7) + 1) / 2;
    for (let i = 0; i < rows; i++) { const ind = 0.06 * Math.round(rnd(i) * 2), a = 0.15 + rnd(i + 9) * 0.25, b = 0.1 + rnd(i + 20) * 0.2, yy = y + h * (0.86 - i * 0.76 / (rows - 1)); let xx = x - w * 0.44 + ind * w; for (const [l, c] of [[a, cols[i % 5]], [b, cols[(i * 3 + 1) % 5]]]) { k.add(new THREE.PlaneGeometry(w * l, h * 0.055), c, xx + w * l / 2, yy, z + 0.002); xx += w * (l + 0.04); } }
  }
  function screen(w, h, on = true) { const k = new Kit(); k.add(new THREE.PlaneGeometry(w, h), '#242347', 0, h / 2, 0); codeLines(k, w, h, 0, 0, 0); const m = k.mesh(glow, false); m.name = 'screen'; m.visible = on; return m; }
  const deskSpot = z => ({ work: { at: [0, 0, z], turn: PI, from: [0.75, 0, z + 0.1], play: 'type', seated: true } });

  const ITEMS = {
    desk: { label: 'Desk with computer', size: [1.4, 1.2, 0.7], build(o, G) {
      const c = o.color || CREAM, k = new Kit(); k.box(1.4, 0.045, 0.7, 0, 0.655, 0, c, { r: 0.018 });
      for (const x of [-0.62, 0.62]) for (const z of [-0.27, 0.27]) k.rod([x, 0, z], [x * 0.96, 0.66, z * 0.94], 0.022, WOOD, 8);
      k.box(0.36, 0.2, 0.56, 0.42, 0.455, -0.02, WOOD); k.box(0.32, 0.15, 0.02, 0.42, 0.48, 0.265, c); k.box(0.1, 0.018, 0.02, 0.42, 0.55, 0.28, INK, { r: 0.006 });
      const top = new THREE.Group(), t = new Kit(); top.name = 'onTop'; G.add(top); // see onTop in setup.js
      t.box(0.2, 0.014, 0.16, 0, 0.7, -0.2, INK, { r: 0.006 }); t.box(0.045, 0.16, 0.025, 0, 0.7, -0.22, INK); t.box(0.68, 0.41, 0.03, 0, 0.8, -0.2, INK, { r: 0.014 });
      t.box(0.42, 0.016, 0.14, 0, 0.7, 0.19, STEEL, { r: 0.007 }); for (let r = 0; r < 3; r++) t.box(0.38, 0.008, 0.032, 0, 0.714, 0.15 + r * 0.041, CREAM, { r: 0 });
      t.ball(0.06, 0.035, 0.09, 0.29, 0.712, 0.19, STEEL, { seg: 8 }); t.cyl(0.038, 0.034, 0.085, -0.5, 0.7, 0.08, CORAL); t.cyl(0.033, 0.033, 0.003, -0.5, 0.784, 0.08, '#4a2a1c');
      t.box(0.17, 0.03, 0.23, -0.5, 0.7, -0.18, TEAL, { r: 0.008, ry: 0.2 }); t.box(0.15, 0.025, 0.21, -0.5, 0.73, -0.18, GOLD, { r: 0.008, ry: -0.1 });
      t.box(0.07, 0.07, 0.005, 0.23, 1.1, -0.18, '#ffe27a', { r: 0, rz: 0.1 }); G.add(k.mesh()); top.add(t.mesh());
      const s = screen(0.64, 0.36); s.position.set(0, 0.825, -0.183); top.add(s); return { desk: { w: 1.4, d: 0.7, y: 0.7 }, spots: deskSpot(0.62), parts: { screen: s } };
    } },
    starterDesk: { label: 'Starter desk with laptop', size: [1.2, 0.95, 0.65], build(o, G) {
      const k = new Kit(); k.box(1.2, 0.04, 0.65, 0, 0.66, 0, o.color || WOOD, { r: 0.012 }); k.box(1.0, 0.004, 0.02, 0, 0.7, -0.22, WOOD2, { r: 0 });
      for (const x of [-0.45, 0.45]) { k.box(0.06, 0.05, 0.58, x, 0.61, 0, WOOD2); for (const z of [-1, 1]) for (const d of [-0.1, 0.1]) k.rod([x + d, 0, z * 0.27], [x, 0.63, z * 0.2], 0.018, WOOD2, 6); }
      k.box(0.36, 0.016, 0.25, 0, 0.7, 0.13, STEEL, { r: 0.007 }); k.box(0.3, 0.004, 0.1, 0, 0.716, 0.1, INK, { r: 0 }); k.box(0.1, 0.003, 0.06, 0, 0.716, 0.2, tint(STEEL, -0.15), { r: 0 });
      k.box(0.36, 0.25, 0.014, 0, 0.7, -0.04, STEEL, { r: 0.006, rx: -0.22 }); k.cyl(0.036, 0.03, 0.1, 0.42, 0.7, 0.05, CREAM); k.box(0.2, 0.05, 0.2, -0.42, 0.7, -0.05, '#c98e54', { ry: 0.3, r: 0.006 }); G.add(k.mesh());
      const s = screen(0.33, 0.215); s.position.set(0, 0.722, -0.004); s.rotation.x = -0.22; G.add(s); return { spots: deskSpot(0.6), parts: { screen: s } };
    } },
    chair: { label: 'Office chair', size: [0.55, 0.95, 0.55], build(o, G) {
      const c = o.color || CORAL, k = new Kit(); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + PI / 2; k.rod([0, 0.075, 0], [cos(a) * 0.23, 0.055, sin(a) * 0.23], 0.018, INK); k.ball(0.055, 0.055, 0.055, cos(a) * 0.235, 0.028, sin(a) * 0.235, INK, { seg: 8 }); }
      k.cyl(0.025, 0.03, 0.23, 0, 0.07, 0, STEEL); k.box(0.44, 0.09, 0.44, 0, SEAT - 0.09, 0.02, c, { r: 0.04 }); k.rod([0, 0.33, -0.18], [0, 0.6, -0.24], 0.02, INK); k.box(0.4, 0.4, 0.07, 0, 0.5, -0.225, c, { r: 0.034, rx: -0.1 }); G.add(k.mesh());
      return { spots: { sit: { at: [0, 0, 0], turn: 0, from: [0, 0, 0.55], play: 'sit', seated: true } } };
    } },
    bed: { label: 'Bed', size: [1.05, 0.95, 2.1], build(o, G) {
      const c = o.color || TEAL, k = new Kit(); k.box(1.05, 0.2, 2.05, 0, 0.08, 0, WOOD, { r: 0.03 }); k.box(1.1, 0.85, 0.08, 0, 0.05, -1.02, WOOD2, { r: 0.035 }); for (const x of [-0.45, 0.45]) for (const z of [-0.9, 0.9]) k.cyl(0.035, 0.028, 0.1, x, 0, z, WOOD2);
      k.box(0.98, 0.18, 1.94, 0, 0.24, 0.02, CREAM, { r: 0.05 }); k.ball(0.62, 0.15, 0.38, 0, 0.45, -0.74, '#ffffff', { n: 3 }); G.add(k.mesh());
      const flat = new Kit(); flat.box(1.04, 0.13, 1.28, 0, 0.32, 0.37, c, { r: 0.05 }); flat.box(1.045, 0.135, 0.2, 0, 0.32, -0.2, tint(c, 0.6), { r: 0.05 }); const tidy = flat.mesh(); G.add(tidy);
      const up = new Kit(); up.ball(1.08, 0.48, 1.3, 0, 0.5, 0.4, c, { n: 4, seg: 20 }); up.ball(1.02, 0.44, 0.22, 0, 0.51, -0.17, tint(c, 0.6), { n: 4, seg: 16 }); const full = up.mesh(); full.visible = false; G.add(full);
      return { spots: { sleep: { at: [0, 0, 0.0], turn: 0, from: [0.85, 0, 0.1], play: 'sleep', height: 0.41 } }, parts: { blanket: tidy, blanketInUse: full }, setInUse(s, on) { tidy.visible = !on; full.visible = on; } };
    } },
    sofa: { label: 'Sofa', size: [2.2, 0.8, 0.9], build(o, G) {
      const c = o.color || CORAL, d = tint(c, -0.14), k = new Kit(); k.box(2.1, 0.2, 0.82, 0, 0.08, 0, d, { r: 0.05 }); k.box(2.1, 0.62, 0.22, 0, 0.14, -0.33, d, { r: 0.08 });
      for (const x of [-1, 1]) { k.box(0.2, 0.45, 0.84, x * 0.99, 0.08, 0, d, { r: 0.08 }); for (const z of [-0.32, 0.32]) k.cyl(0.03, 0.02, 0.09, x * 0.95, 0, z, WOOD2); k.box(0.88, 0.15, 0.62, x * 0.445, SEAT - 0.15, 0.09, c, { r: 0.05 }); k.box(0.86, 0.4, 0.17, x * 0.445, 0.36, -0.2, c, { r: 0.07, rx: -0.14 }); }
      k.ball(0.38, 0.36, 0.15, -0.7, 0.55, -0.06, GOLD, { n: 3.4, rx: -0.3, rz: 0.15 }); G.add(k.mesh()); const seat = x => ({ at: [x, 0, 0.07], turn: 0, from: [x, 0, 0.75], play: 'sit', seated: true });
      return { spots: { left: seat(-0.45), right: seat(0.45), nap: { at: [0.02, 0, 0.13], turn: PI / 2, from: [0, 0, 0.75], play: 'sleep', height: SEAT } } };
    } },
    coffee: { label: 'Coffee machine', size: [0.9, 1.3, 0.5], build(o, G) {
      const c = o.color || TEAL, k = new Kit(); k.box(0.9, 0.76, 0.46, 0, 0.06, 0, c, { r: 0.02 }); k.box(0.86, 0.06, 0.4, 0, 0, -0.01, INK, { r: 0 }); k.box(0.96, 0.05, 0.52, 0, 0.82, 0, CREAM, { r: 0.018 });
      for (const x of [-0.225, 0.225]) { k.box(0.41, 0.66, 0.02, x, 0.11, 0.228, tint(c, 0.12), { r: 0.008 }); k.ball(0.03, 0.03, 0.03, x * 0.25, 0.5, 0.25, GOLD, { seg: 8 }); }
      k.box(0.34, 0.06, 0.34, -0.18, 0.87, 0, INK); k.box(0.34, 0.34, 0.14, -0.18, 0.9, -0.1, CORAL, { r: 0.03 }); k.box(0.34, 0.13, 0.32, -0.18, 1.13, -0.01, CORAL, { r: 0.035 }); k.cyl(0.035, 0.025, 0.05, -0.18, 1.085, 0.07, STEEL); k.cyl(0.036, 0.032, 0.08, -0.18, 0.93, 0.07, CREAM);
      for (const [x, q] of [[-0.27, GOLD], [-0.21, '#8ec3e6']]) k.ball(0.03, 0.03, 0.02, x, 1.2, 0.15, q, { seg: 8 }); k.cyl(0.075, 0.095, 0.12, -0.18, 1.255, -0.04, tint(CREAM, -0.1));
      for (let i = 0; i < 3; i++) k.cyl(0.037, 0.033, 0.08, 0.14 + (i % 2) * 0.1 + (i > 1 ? 0.14 : 0), 0.87, -0.08 + (i % 2) * 0.12, [CREAM, GOLD, CORAL][i]); k.cyl(0.05, 0.05, 0.16, 0.37, 0.87, -0.13, '#8a5636'); k.cyl(0.053, 0.053, 0.025, 0.37, 1.03, -0.13, CREAM); G.add(k.mesh());
      return { spots: { drink: { at: [-0.1, 0, 0.62], turn: PI, from: [-0.1, 0, 0.75], play: 'drink' } } };
    } },
    fridge: { label: 'Fridge', size: [0.7, 1.65, 0.65], build(o, G) {
      const c = o.color || GOLD, k = new Kit(); for (const x of [-0.31, 0.31]) k.box(0.06, 1.6, 0.58, x, 0.05, -0.03, c, { r: 0.02 }); k.box(0.66, 0.07, 0.58, 0, 1.58, -0.03, c, { r: 0.03 }); k.box(0.66, 0.06, 0.58, 0, 0.05, -0.03, c); k.box(0.62, 1.54, 0.04, 0, 0.08, -0.29, '#dfeaf2', { r: 0 }); k.box(0.6, 0.05, 0.5, 0, 0, -0.03, INK, { r: 0 });
      for (const y of [0.45, 0.8, 1.1]) k.box(0.58, 0.02, 0.44, 0, y, -0.06, '#eef6fa', { r: 0 }); k.box(0.58, 0.04, 0.5, 0, 1.12, -0.04, c, { r: 0 });
      k.cyl(0.05, 0.05, 0.18, -0.18, 0.47, 0.02, CORAL); k.cyl(0.045, 0.045, 0.2, -0.05, 0.47, 0, CREAM); k.box(0.2, 0.09, 0.2, 0.15, 0.47, 0, LEAF2); k.ball(0.1, 0.1, 0.1, -0.15, 0.87, 0.02, CORAL); k.ball(0.1, 0.1, 0.1, -0.03, 0.87, 0.04, GOLD); k.box(0.24, 0.05, 0.24, 0.14, 0.82, 0, '#c98e54'); k.box(0.4, 0.1, 0.3, 0, 0.12, 0, LEAF); G.add(k.mesh());
      const door = new THREE.Group(); door.position.set(-0.34, 0, 0.26); const d = new Kit(); d.box(0.68, 1.03, 0.07, 0.34, 0.08, 0.035, c, { r: 0.03 }); d.box(0.68, 0.5, 0.07, 0.34, 1.14, 0.035, c, { r: 0.03 }); d.box(0.03, 0.34, 0.035, 0.6, 0.68, 0.085, CREAM); d.box(0.03, 0.2, 0.035, 0.6, 1.2, 0.085, CREAM);
      d.box(0.13, 0.16, 0.006, 0.25, 0.8, 0.071, '#ffffff', { r: 0, rz: 0.08 }); d.box(0.09, 0.09, 0.006, 0.36, 0.68, 0.071, '#8ec3e6', { r: 0, rz: -0.12 }); d.ball(0.03, 0.03, 0.02, 0.25, 0.95, 0.076, CORAL, { seg: 8 }); door.add(d.mesh()); G.add(door);
      return { spots: { eat: { at: [0.05, 0, 0.85], turn: PI, from: [0.05, 0, 0.95], play: 'eat' } }, parts: { door }, setOpen(v) { door.rotation.y = -1.9 * v; } };
    } },
    whiteboard: { label: 'Whiteboard', size: [1.6, 1.8, 0.5], build(o, G) {
      const k = new Kit(); k.box(1.6, 1.0, 0.035, 0, 0.8, 0, STEEL, { r: 0.014 }); k.box(1.52, 0.92, 0.01, 0, 0.84, 0.016, '#ffffff', { r: 0 }); k.box(1.0, 0.02, 0.07, 0, 0.785, 0.045, STEEL, { r: 0.008 });
      for (const x of [-0.7, 0.7]) { k.box(0.04, 0.85, 0.04, x, 0.03, -0.01, INK); k.box(0.05, 0.04, 0.48, x, 0.02, 0, INK); } for (const [x, c] of [[-0.2, CORAL], [-0.08, TEAL], [0.04, INK]]) k.rod([x, 0.812, 0.05], [x + 0.09, 0.812, 0.05], 0.009, c);
      const z = 0.024, L = (p, c, r = 0.008) => { for (let i = 1; i < p.length; i++) k.rod([...p[i - 1], z], [...p[i], z], r, c, 4); };
      L([[-0.64, 1.58], [-0.64, 1.02], [-0.02, 1.02]], INK); L([[-0.62, 1.08], [-0.46, 1.16], [-0.33, 1.13], [-0.2, 1.33], [-0.05, 1.56]], CORAL, 0.012); L([[-0.15, 1.54], [-0.05, 1.56], [-0.04, 1.45]], CORAL, 0.012);
      const R = (x, y, w, h, c) => L([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], c); R(0.14, 1.42, 0.2, 0.13, TEAL); R(0.48, 1.42, 0.2, 0.13, TEAL); R(0.31, 1.14, 0.2, 0.13, TEAL); L([[0.24, 1.42], [0.37, 1.27]], INK); L([[0.58, 1.42], [0.45, 1.27]], INK);
      for (let i = 0; i < 2; i++) L([[0.14, 1.03 - i * 0.07], [0.62 - i * 0.15, 1.03 - i * 0.07]], INK, 0.006); for (const [x, c, r] of [[-0.55, '#ffe27a', 0.06], [-0.42, '#ffb3a8', -0.08], [-0.29, '#bfe6de', 0.04]]) k.box(0.1, 0.1, 0.006, x, 0.875, 0.024, c, { r: 0, rz: r }); G.add(k.mesh());
      return { spots: { write: { at: [0.1, 0, 0.5], turn: PI, from: [0.1, 0, 0.75], play: 'write' }, present: { at: [1.0, 0, 0.45], turn: 0, from: [1.0, 0, 0.6], play: 'talk' } } };
    } },
    plant: { label: 'Leafy plant', size: [0.45, 1.2, 0.45], build(o, G) {
      const k = new Kit(); k.cyl(0.17, 0.12, 0.28, 0, 0.03, 0, o.color || CORAL, { seg: 14 }); k.cyl(0.185, 0.18, 0.05, 0, 0.29, 0, tint(o.color || CORAL, 0.15), { seg: 14 }); k.cyl(0.15, 0.15, 0.01, 0, 0.325, 0, '#4a2f2a'); k.cyl(0.13, 0.13, 0.03, 0, 0, 0, INK);
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + (i % 3) * 0.06, y = 0.6 + (i % 4) * 0.13 + (i > 6 ? 0.12 : 0), x = cos(a) * r, z = sin(a) * r; k.rod([0, 0.3, 0], [x, y, z], 0.009, LEAF, 5); k.ball(0.17, 0.32, 0.035, x * 1.35, y + 0.08, z * 1.35, i % 2 ? LEAF : LEAF2, { ry: PI / 2 - a, rx: 0.5 + (i % 3) * 0.15, seg: 8 }); } G.add(k.mesh()); return {};
    } },
    cactus: { label: 'Cactus', size: [0.3, 0.75, 0.3], build(o, G) {
      const k = new Kit(); k.cyl(0.13, 0.095, 0.2, 0, 0, 0, o.color || GOLD, { seg: 12 }); k.cyl(0.115, 0.115, 0.01, 0, 0.195, 0, '#4a2f2a'); k.ball(0.17, 0.5, 0.17, 0, 0.42, 0, LEAF, { n: 2.8 });
      k.rod([0.05, 0.38, 0], [0.16, 0.4, 0], 0.035, LEAF, 8); k.ball(0.08, 0.2, 0.08, 0.17, 0.47, 0, LEAF, { n: 2.6 }); k.rod([-0.05, 0.46, 0], [-0.14, 0.48, 0], 0.03, LEAF, 8); k.ball(0.07, 0.15, 0.07, -0.145, 0.53, 0, LEAF, { n: 2.6 }); k.ball(0.08, 0.06, 0.08, 0.02, 0.68, 0, '#e2607f', { seg: 8 }); G.add(k.mesh()); return {};
    } },
    bookshelf: { label: 'Bookshelf', size: [1.0, 1.6, 0.32], build(o, G) {
      const c = o.color || WOOD, k = new Kit(); for (const x of [-0.48, 0.48]) k.box(0.04, 1.6, 0.32, x, 0, 0, c); k.box(0.94, 1.55, 0.02, 0, 0.03, -0.14, WOOD2, { r: 0 }); for (const y of [0.05, 0.42, 0.79, 1.16, 1.56]) k.box(0.94, 0.035, 0.3, 0, y, 0, c, { r: 0.008 });
      const cs = [CORAL, TEAL, GOLD, INK, CREAM, '#8ec3e6', '#6c63c7']; for (let s = 0; s < 4; s++) { let x = -0.42; for (let i = 0; i < 11; i++) { const w = 0.035 + (i * 7 + s * 3) % 4 * 0.009, h = 0.2 + (i * 5 + s) % 5 * 0.018; if (s % 2 ? x > 0.08 : i > 5 && s === 0) break; k.box(w, h, 0.19, x + w / 2, 0.085 + s * 0.37, 0.02, cs[(i * 3 + s * 2) % 7], { r: 0 }); x += w + 0.004; } }
      k.cyl(0.03, 0.05, 0.03, 0.28, 0.455, 0.03, INK); k.cyl(0.012, 0.012, 0.08, 0.28, 0.48, 0.03, GOLD); k.cyl(0.055, 0.025, 0.1, 0.28, 0.55, 0.03, GOLD); k.box(0.26, 0.2, 0.2, 0.26, 0.085, 0.02, '#c98e54'); k.cyl(0.06, 0.045, 0.09, 0.28, 1.195, 0.03, CREAM); k.ball(0.17, 0.14, 0.17, 0.28, 1.33, 0.03, LEAF2, { seg: 8 }); G.add(k.mesh()); return {};
    } },
    table: { label: 'Meeting table', size: [1.6, 0.72, 0.9], build(o, G) {
      const k = new Kit(), t = new THREE.CylinderGeometry(0.8, 0.78, 0.05, 28); t.scale(1, 1, 0.56); k.add(t, o.color || WOOD, 0, 0.68, 0); for (const x of [-0.35, 0.35]) { k.cyl(0.035, 0.035, 0.62, x, 0.04, 0, CREAM); k.box(0.08, 0.04, 0.56, x, 0, 0, CREAM); }
      G.add(k.mesh()); return {};
    } },
    pizzaBox: { label: 'Pizza box', size: [0.4, 0.4, 0.4], build(o, G) {
      const k = new Kit(); k.box(0.36, 0.035, 0.36, 0, 0, 0, '#d9a066', { r: 0.004 }); k.box(0.36, 0.36, 0.015, 0, 0, -0.21, '#e6b27c', { r: 0.004, rx: -0.35 }); k.cyl(0.155, 0.155, 0.014, 0, 0.034, 0, '#d9913f', { seg: 18 }); k.cyl(0.135, 0.135, 0.006, 0, 0.046, 0, '#ffd15c', { seg: 18 });
      for (let i = 0; i < 6; i++) k.cyl(0.021, 0.021, 0.005, cos(i * 1.05) * 0.085, 0.051, sin(i * 1.05) * 0.085, '#d8434e', { seg: 8 }); G.add(k.mesh()); return {};
    } },
    lamp: { label: 'Floor lamp', size: [0.4, 1.55, 0.4], build(o, G) { const k = new Kit(); k.cyl(0.14, 0.16, 0.03, 0, 0, 0, INK, { seg: 16 }); k.cyl(0.012, 0.012, 1.3, 0, 0.02, 0, INK, { seg: 6 }); G.add(k.mesh()); const s = new Kit(); s.cyl(0.12, 0.2, 0.26, 0, 1.28, 0, o.color || '#ffe2a0', { seg: 16 }); const sh = s.mesh(glow, false); G.add(sh); return { parts: { shade: sh } }; } },
    server: { label: 'Server rack', size: [0.6, 1.5, 0.6], build(o, G) {
      const k = new Kit(), l = new Kit(); k.box(0.6, 1.5, 0.58, 0, 0, 0, INK, { r: 0.02 }); for (let i = 0; i < 8; i++) { k.box(0.5, 0.13, 0.02, 0, 0.12 + i * 0.165, 0.29, tint(INK, 0.18), { r: 0.006 }); for (let j = 0; j < 4; j++) l.box(0.02, 0.02, 0.01, -0.2 + j * 0.05, 0.175 + i * 0.165, 0.302, [LEAF2, LEAF2, GOLD, '#8ec3e6'][(i + j) % 4], { r: 0 }); for (let j = 0; j < 4; j++) k.box(0.17, 0.008, 0.01, 0.12, 0.145 + i * 0.165 + j * 0.025, 0.299, INK, { r: 0 }); }
      const li = l.mesh(glow, false); G.add(k.mesh(), li); return { parts: { lights: li } };
    } },
    shower: { label: 'Shower', size: [0.95, 2.2, 0.95], build(o, G) {
      const c = o.color || '#8ec3e6', k = new Kit(); k.box(0.95, 0.09, 0.95, 0, 0, 0, '#ffffff', { r: 0.02 }); k.box(0.95, 2.05, 0.05, 0, 0.09, -0.45, c, { r: 0 }); k.box(0.05, 2.05, 0.9, -0.45, 0.09, 0, tint(c, 0.12), { r: 0 });
      for (let y = 1; y < 7; y++) { k.box(0.88, 0.012, 0.006, 0, 0.09 + y * 0.29, -0.423, '#ffffff', { r: 0 }); k.box(0.006, 0.012, 0.86, -0.423, 0.09 + y * 0.29, 0, '#ffffff', { r: 0 }); } for (const x of [-0.2, 0.1, 0.4]) k.box(0.012, 2.03, 0.006, x, 0.1, -0.423, '#ffffff', { r: 0 });
      k.box(0.03, 2.1, 0.03, 0.46, 0.09, 0.46, STEEL, { r: 0 }); k.box(0.03, 0.03, 0.92, 0.46, 2.16, 0, STEEL, { r: 0 }); k.rod([0, 2.0, -0.42], [0, 2.06, -0.1], 0.014, STEEL); k.cyl(0.1, 0.12, 0.03, 0, 2.02, -0.08, STEEL, { seg: 14 }); k.ball(0.09, 0.09, 0.05, 0.2, 1.1, -0.41, GOLD, { seg: 8 }); G.add(k.mesh());
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.015, 2.0, 0.88), glass); pane.position.set(0.46, 1.12, 0); pane.renderOrder = 2; G.add(pane); const w = new Kit(); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.028; w.box(0.007, 0.3, 0.007, cos(a) * r, 1.72 - (i * 5 % 7) * 0.235, -0.08 + sin(a) * r, '#ffffff', { r: 0 }); } const water = w.mesh(glow, false); water.visible = false; G.add(water);
      return { spots: { wash: { at: [0, 0.09, -0.06], turn: 0, from: [0, 0, 0.8], play: 'wash' } }, parts: { water }, setInUse(s, on) { water.visible = on; } };
    } },
    toilet: { label: 'Toilet', size: [0.45, 0.85, 0.7], build(o, G) {
      const k = new Kit(); k.cyl(0.14, 0.17, 0.24, 0, 0, 0.04, '#ffffff', { seg: 14 }); k.ball(0.42, 0.3, 0.52, 0, 0.25, 0.08, '#ffffff', { n: 2.6 }); k.box(0.42, 0.04, 0.5, 0, SEAT - 0.04, 0.09, o.color || TEAL, { r: 0.018 }); k.box(0.46, 0.38, 0.2, 0, 0.36, -0.24, '#ffffff', { r: 0.04 }); k.box(0.48, 0.05, 0.22, 0, 0.74, -0.24, CREAM, { r: 0.02 }); k.cyl(0.03, 0.03, 0.015, 0, 0.79, -0.24, STEEL); k.box(0.36, 0.36, 0.035, 0, 0.4, -0.115, o.color || TEAL, { r: 0.015, rx: -0.12 }); G.add(k.mesh());
      return { spots: { sit: { at: [0, 0, 0.1], turn: 0, from: [0, 0, 0.7], play: 'sit', seated: true } } };
    } },
    arcade: { label: 'Arcade machine', size: [0.7, 1.75, 0.75], build(o, G) {
      const c = o.color || '#6c63c7', k = new Kit(), sh = new THREE.Shape(); [[-0.36, 0], [0.24, 0], [0.24, 0.86], [0.36, 0.93], [0.36, 1.0], [0.1, 1.06], [0.0, 1.5], [0.16, 1.55], [0.16, 1.75], [-0.36, 1.75]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p));
      for (const x of [-0.35, 0.31]) { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); g.rotateY(-PI / 2); k.add(g, GOLD, x + 0.04, 0, 0); } // side panels
      k.box(0.62, 0.88, 0.56, 0, 0.02, -0.07, c, { r: 0 }); k.box(0.62, 0.1, 0.5, 0, 0.88, 0.08, INK, { r: 0 }); k.box(0.62, 0.62, 0.3, 0, 0.98, -0.2, INK, { r: 0 }); k.box(0.62, 0.16, 0.5, 0, 1.57, -0.12, CORAL, { r: 0 }); k.box(0.62, 0.05, 0.2, 0, 1.03, 0.0, INK, { r: 0, rx: 0.2 });
      k.rod([-0.15, 0.97, 0.22], [-0.15, 1.05, 0.22], 0.01, STEEL); k.ball(0.05, 0.05, 0.05, -0.15, 1.07, 0.22, CORAL, { seg: 8 }); for (let i = 0; i < 4; i++) k.cyl(0.022, 0.022, 0.018, 0.08 + (i % 2) * 0.09, 0.98, 0.19 + (i >> 1) * 0.07, [CORAL, TEAL, GOLD, CREAM][i], { seg: 10 }); k.box(0.16, 0.2, 0.01, 0, 0.35, 0.212, INK, { r: 0 }); G.add(k.mesh());
      const s = new Kit(); s.add(new THREE.PlaneGeometry(0.56, 0.42), '#242347'); const px = (x, y, w, h, q) => s.add(new THREE.PlaneGeometry(w, h), q, x, y, 0.003); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) px(-0.2 + i * 0.1, 0.15 - r * 0.07, 0.055, 0.035, [CORAL, GOLD, LEAF2][r]); px(0.05, -0.16, 0.09, 0.025, CREAM); px(0.05, -0.135, 0.025, 0.03, CREAM); px(0.05, -0.07, 0.01, 0.04, '#8ec3e6'); px(-0.13, -0.05, 0.01, 0.04, CORAL);
      const m = s.mesh(glow, false); m.position.set(0, 1.28, 0.012 + 0.03); m.rotation.x = -0.22; G.add(m); const t = new Kit(); for (let i = 0; i < 5; i++) t.add(new THREE.PlaneGeometry(0.07, 0.07), CREAM, -0.2 + i * 0.1, 1.65, 0.132, { rz: PI / 4 }); G.add(t.mesh(glow, false)); return { spots: { play: { at: [0, 0, 0.62], turn: PI, from: [0, 0, 0.75], play: 'game' } }, parts: { screen: m } };
    } },
    door: { label: 'Door', size: [1.05, 2.12, 0.2], flat: true, build(o, G) {
      const c = o.color || TEAL, k = new Kit(); for (const x of [-0.48, 0.48]) k.box(0.08, 2.1, 0.18, x, 0, 0, CREAM); k.box(1.04, 0.08, 0.18, 0, 2.05, 0, CREAM); G.add(k.mesh());
      const d = new THREE.Group(); d.position.set(-0.44, 0, 0); const q = new Kit(); q.box(0.88, 2.04, 0.05, 0.44, 0.005, 0, c, { r: 0.01 }); for (const s of [-1, 1]) { for (const y of [0.2, 1.1]) q.box(0.62, 0.75, 0.015, 0.44, y, s * 0.027, tint(c, 0.15), { r: 0.006 }); q.ball(0.06, 0.06, 0.06, 0.8, 1.0, s * 0.055, GOLD, { seg: 10 }); } d.add(q.mesh()); G.add(d);
      return { parts: { door: d }, setOpen(v) { d.rotation.y = -1.7 * v; } };
    } },
    rug: { label: 'Rug', size: [2.2, 0.02, 1.5], flat: true, build(o, G) { const k = new Kit(), e = (r, c, y) => { const g = new THREE.CylinderGeometry(r, r, 0.006, 36); g.scale(1, 1, 0.68); k.add(g, c, 0, y, 0); }; e(1.1, o.color || CORAL, 0.004); e(0.95, CREAM, 0.007); e(0.86, o.color || CORAL, 0.01); e(0.5, GOLD, 0.013); G.add(k.mesh(paint, false)); return {}; } },
    boxes: { label: 'Moving boxes', size: [0.8, 0.8, 0.6], build(o, G) { const k = new Kit(), b = (w, h, d, x, y, z, r) => { k.box(w, h, d, x, y, z, '#cf9a60', { r: 0.006, ry: r }); k.box(0.07, 0.004, d * 1.002, x, y + h, z, '#f0d3a2', { r: 0, ry: r }); }; b(0.46, 0.38, 0.42, -0.14, 0, 0, 0.1); b(0.34, 0.28, 0.32, 0.3, 0, 0.08, -0.25); b(0.34, 0.26, 0.32, -0.12, 0.384, 0, -0.15); G.add(k.mesh()); return {}; } },
    bin: { label: 'Bin', size: [0.3, 0.4, 0.3], build(o, G) { const k = new Kit(); k.cyl(0.14, 0.11, 0.34, 0, 0, 0, o.color || '#8ec3e6'); k.cyl(0.128, 0.128, 0.01, 0, 0.332, 0, INK); for (const [x, z] of [[0.04, 0.02], [-0.05, 0.04], [0, -0.05]]) k.ball(0.1, 0.09, 0.1, x, 0.35, z, '#ffffff', { seg: 6 }); G.add(k.mesh()); return {}; } },
  };

  const cache = {};
  function item(kind, opts = {}) {
    const def = ITEMS[kind]; if (!def) throw new Error('Unknown item "' + kind + '". Use one of: ' + Object.keys(ITEMS).join(', '));
    const G = new THREE.Group(); G.name = kind; const ck = kind + (opts.color || ''), info = def.build(opts, G) || {};
    // Copies of the same item share one set of shapes.
    const meshes = []; G.traverse(o => o.isMesh && meshes.push(o)); if (cache[ck]) meshes.forEach((m, i) => { m.geometry.dispose(); m.geometry = cache[ck][i]; }); else cache[ck] = meshes.map(m => m.geometry);
    if (!def.flat && kind !== 'pizzaBox') G.add(blob(def.size[0], def.size[2], 0.3));
    G.userData = { kind, label: def.label, size: def.size, spots: {}, parts: {}, ...info }; return G;
  }

  // ---------- the room ----------
  // Floor centred on 0,0. Walls stand on the -Z and -X sides; the other two sides are open for the camera.
  function office({ width = 8, depth = 6.4, wall = '#8f9fdc', height = 2.6 } = {}) {
    const G = new THREE.Group(), w = width, d = depth; G.name = 'office'; let k = new Kit();
    k.box(w + 0.3, 0.2, d + 0.3, -0.0, -0.23, 0, '#5b3a4e', { r: 0.04 }); const cols = ['#e3a868', '#dc9f5e', '#e8b176', '#d79857'], rows = Math.round(d / 0.26), ph = d / rows;
    for (let r = 0; r < rows; r++) { let x = -w / 2, i = 0; while (x < w / 2 - 0.01) { const l = min(w / 2 - x, i === 0 ? 0.7 + (r * 37 % 5) * 0.3 : 1.9), g = new THREE.PlaneGeometry(l - 0.012, ph - 0.012); g.rotateX(-PI / 2); k.add(g, cols[(r * 5 + i * 3) % 4], x + l / 2, 0, -d / 2 + (r + 0.5) * ph); x += l; i++; } }
    const under = new THREE.PlaneGeometry(w, d); under.rotateX(-PI / 2); k.add(under, '#a8693c', 0, -0.012, 0); const floor = k.mesh(paint, false); floor.name = 'floor'; G.add(floor);
    const trim = '#fff4e6', low = tint(wall, -0.16), T = 0.14; // wall thickness
    // Wall runs along local X, inside face at z=0. holes: [x0, x1, y0, y1]
    const panel = (k, len, holes) => { let x = -len / 2; const seg = (a, b, y0, y1) => { if (b - a > 0.001 && y1 > y0) { if (y0 < 0.9) k.box(b - a, min(y1, 0.9) - y0, T, (a + b) / 2, y0, -T / 2, low, { r: 0 }); if (y1 > 0.9) k.box(b - a, y1 - max(y0, 0.9), T, (a + b) / 2, max(y0, 0.9), -T / 2, wall, { r: 0 }); } };
      for (const [a, b, y0, y1] of holes) { seg(x, a, 0, height); seg(a, b, 0, y0); seg(a, b, y1, height); x = b; } seg(x, len / 2, 0, height);
      x = -len / 2; for (const [a, b, y0] of [...holes, [len / 2, len / 2, 0]]) { const e = y0 > 0 ? b : a; if (e > x) { k.box(e - x, 0.1, 0.025, (x + e) / 2, 0, 0.012, trim, { r: 0 }); k.box(e - x, 0.035, 0.025, (x + e) / 2, 0.89, 0.012, trim, { r: 0 }); } x = b; } k.box(len, 0.05, T + 0.05, 0, height, -T / 2, trim, { r: 0.012 }); };
    const back = new THREE.Group(), left = new THREE.Group(); back.name = 'wallBack'; left.name = 'wallLeft'; back.position.z = -d / 2; left.position.x = -w / 2; left.rotation.y = PI / 2; G.add(back, left);
    const wx = w * 0.12, W0 = wx - 1.05, W1 = wx + 1.05; k = new Kit(); panel(k, w, [[W0, W1, 1.02, 2.2]]);
    for (const [x, y, a, b] of [[wx, 0.97, 2.2, 0.06], [wx, 2.17, 2.2, 0.06]]) k.box(a, b, 0.2, x, y, -0.05, trim); for (const x of [W0, wx, W1]) k.box(0.055, 1.18, 0.12, x, 1.02, -0.06, trim, { r: 0.01 }); k.box(2.1, 0.035, 0.08, wx, 1.6, -0.06, trim, { r: 0.008 }); 
    k.cyl(0.19, 0.19, 0.04, -w * 0.32, 1.85, 0.02, INK, { seg: 24, rx: PI / 2 }); k.cyl(0.165, 0.165, 0.045, -w * 0.32, 1.85, 0.021, '#ffffff', { seg: 24, rx: PI / 2 }); const cy = 1.87; k.rod([-w * 0.32, cy, 0.048], [-w * 0.32 - 0.07, cy + 0.05, 0.048], 0.008, INK, 4); k.rod([-w * 0.32, cy, 0.048], [-w * 0.32 + 0.05, cy + 0.11, 0.048], 0.006, CORAL, 4); back.add(k.mesh());
    k = new Kit(); const bands = ['#fbd9b8', '#f8c9ab', '#c9d8ee', '#a9cbee']; bands.forEach((c, i) => k.add(new THREE.PlaneGeometry(2.2, 0.34), c, wx, 1.12 + i * 0.33, -0.2)); [[-0.8, 0.5], [-0.5, 0.72], [-0.2, 0.4], [0.15, 0.62], [0.5, 0.85], [0.82, 0.48]].forEach(([x, h], i) => { k.add(new THREE.PlaneGeometry(0.28, h), i % 2 ? '#7f8fc4' : '#93a2d2', wx + x, 1.0 + h / 2, -0.19); for (let r = 0; r < 3; r++) k.add(new THREE.PlaneGeometry(0.05, 0.05), '#ffe9a8', wx + x - 0.06 + (r % 2) * 0.12, 1.0 + h - 0.09 - r * 0.1, -0.185); }); const sky = k.mesh(glow, false); sky.name = 'sky'; back.add(sky);
    // door on the left wall, near the open front
    const dx = -d / 2 + 0.95; k = new Kit(); panel(k, d, [[dx - 0.45, dx + 0.45, 0, 2.05]]); for (const x of [-0.48, 0.48]) k.box(0.07, 2.1, 0.19, dx + x, 0, -0.06, trim); k.box(1.03, 0.07, 0.19, dx, 2.05, -0.06, trim); k.box(0.89, 2.04, 0.05, dx, 0.005, -0.07, TEAL, { r: 0.01 }); for (const y of [0.2, 1.1]) k.box(0.62, 0.75, 0.02, dx, y, -0.042, tint(TEAL, 0.15), { r: 0.01 }); k.ball(0.06, 0.06, 0.06, dx + 0.36, 1.0, -0.02, GOLD, { seg: 10 });
    const px = d * 0.2; k.box(0.62, 0.8, 0.03, px, 1.2, 0.015, trim, { r: 0.008 }); k.box(0.54, 0.72, 0.01, px, 1.24, 0.028, CORAL, { r: 0 }); k.rod([px - 0.12, 1.4, 0.036], [px + 0.1, 1.72, 0.036], 0.05, CREAM, 8); k.ball(0.1, 0.13, 0.04, px + 0.13, 1.77, 0.036, GOLD, { rz: -0.6 }); k.ball(0.12, 0.1, 0.03, px - 0.16, 1.36, 0.036, GOLD, { rz: 0.9 }); left.add(k.mesh());
    G.userData = { kind: 'office', size: [w, height, d], door: new V3(-w / 2 + 0.4, 0, -dx), walls: { back, left } }; return G;
  }

  // Lights. shadows:false uses the cheap painted shadows; true adds real ones (needs renderer.shadowMap.enabled = true).
  function lights({ shadows = false, area = 6 } = {}) {
    const G = new THREE.Group(); G.name = 'lights'; G.add(new THREE.HemisphereLight('#fff6ea', '#a98bb0', 2.1)); const s = new THREE.DirectionalLight('#ffe8c8', 2.1); s.position.set(5, 9, 6.5); G.add(s, s.target); blobMat.visible = !shadows;
    if (shadows) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 24 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 3; } return G;
  }

  return { person: look => new Person(look), item, office, lights, spotWorld, looks: LOOKS, items: Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, { label: v.label, size: v.size }])), animations: ANIMATIONS, holdables: Object.keys(HOLD),
    // More things in the same style, from another file. f gets the tools and returns entries like those in ITEMS.
    addItems: f => void Object.assign(ITEMS, f({ Kit, paint, glow, tint })) };
}

// ---------- simple functions for the game ----------
let kit; const shared = () => (kit = kit || createArt(THREE_LIB));
export const makeProp = (name, options) => shared().item(name, options);        // THREE.Group, base at y=0
export const addItems = f => shared().addItems(f);
export const makeOffice = options => shared().office(options);
export const makeLights = options => shared().lights(options);
export const spotWorld = (item, name) => shared().spotWorld(item, item.userData.spots[name || Object.keys(item.userData.spots)[0]]); // { at, from, turn }

// look: a key of LOOKS, or colours such as { shirt, skin, hair, trousers, shoes, hairStyle, top, glasses, beard, build }.
// Returns { group, update(dt, pose, options), person }. pose is any name in ANIMATIONS, or 'sad' (same as 'tired').
export function makePerson(look = 'founderHoodie') {
  if (typeof look === 'object') { const { shirt, trousers, ...rest } = look; look = { beard: false, top: 'tee', ...rest }; if (shirt) look.topColor = shirt; if (trousers) look.legs = trousers; for (const k in look) if (look[k] === undefined) delete look[k]; }
  const person = shared().person(look); let last = null;
  return { group: person.object, person, update(dt, pose, options) {
    if (pose) { const key = pose + JSON.stringify(options || 0); if (key !== last) { last = key; person.play(pose === 'sad' ? 'tired' : pose, options); } }
    person.update(dt);
  } };
}
