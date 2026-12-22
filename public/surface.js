// Painted walls and floors, joined into one mesh each. Used by the homes that build their own shell.
import * as THREE from 'three';

const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
export const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
// Always the same "random" number for the same place.
export const chance = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5;
  return v - Math.floor(v);
};

// Collects flat pieces on one wall or the floor. at(u, v, lift) turns a place on the surface into a place in the room.
export class Surface {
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

export const soft = (x, reach) => 1 - 0.36 * Math.max(0, 1 - x / reach) ** 2;

// Soft light on walls and floors, painted. [x, y, z, how wide, how high, 'floor' | 'back' | 'left', strength]
export function glows(list) {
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

// Rows of bricks on a wall made of Surface, from u0, v0 to u1, v1. colors: two ends of the mix. holes: [u0, v0, u1, v1] for windows and doors.
export function bricks(s, u0, v0, u1, v1, { colors, mortar, h = 0.18, w = 0.4, holes = [] }) {
  // The parts of the wall between v and v + height that no hole takes away.
  const free = (a, b, v, top) =>
    holes
      .filter(q => q[1] < top && q[3] > v)
      .reduce(
        (bits, q) =>
          bits.flatMap(([x, y]) => [
            [x, Math.min(y, q[0])],
            [Math.max(x, q[2]), y],
          ]),
        [[a, b]],
      )
      .filter(([x, y]) => y - x > 0.03);
  const edges = [...new Set([v0, v1, ...holes.flatMap(q => [q[1], q[3]])])]
    .filter(v => v >= v0 && v <= v1)
    .sort((a, b) => a - b);
  for (let i = 1; i < edges.length; i++)
    for (const [a, b] of free(u0, u1, edges[i - 1], edges[i])) s.sheet(a, edges[i - 1], b, edges[i], () => mortar);
  for (let j = 0; v0 + j * h < v1 - 0.01; j++)
    for (let i = 0; u0 + (i - 0.5) * w < u1; i++) {
      const start = u0 + i * w - (j % 2) * (w / 2),
        a = v0 + j * h + 0.012,
        b = Math.min(v1, v0 + (j + 1) * h - 0.012),
        color = mix(...colors, chance(i, j));
      for (const [x, y] of free(Math.max(u0, start + 0.012), Math.min(u1, start + w - 0.012), a, b)) {
        s.quad(x, a, y, b, color, 0.004);
        s.quad(x, b - 0.022, y, b, mix(color, 0xffe2b8, 0.3), 0.006); // the lit edge
        s.quad(x, a, y, a + 0.016, mix(color, 0x2a1410, 0.4), 0.006);
      }
    }
}
