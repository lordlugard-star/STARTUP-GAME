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
