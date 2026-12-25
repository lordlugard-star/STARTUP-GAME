// Your university, seen from the street: a gate with its name, a courtyard with a mango tree, two floors of classrooms
// with open galleries, a clock tower, and the round lecture hall. The inside is the school in interiors.js.
import * as THREE from 'three';
import { makeSign } from './props-basic.js';

// Before you choose a school. wall, trim and roof are its colours, see look in schools.js.
const ANY = { name: 'University', wall: 0xe0a458, trim: 0x9c4a2e, roof: 0xa5583f };
const WHITE = 0xf7f1e4,
  IRON = 0x2f343d,
  WOOD = 0x8a5a34,
  LEVEL = 2.35; // how high one floor is

// k and glass are the Kits of town.js. x0 is the left side of the ground, z1 the street side.
// It is 9 wide and 7.4 deep. Returns the signs, which are not part of a Kit.
export function buildCampus(k, glass, x0, z1, look = ANY) {
  const { wall, trim, roof } = look,
    z0 = z1 - 7.4,
    H = LEVEL * 2 + 0.2,
    shade = c => new THREE.Color(c).multiplyScalar(0.78),
    // From one corner to the other, which is easier to read here than middles and sizes.
    fill = (kit, xa, ya, za, xb, yb, zb, c) =>
      kit.box(xb - xa, yb - ya, zb - za, c, x0 + (xa + xb) / 2, ya, z0 + (za + zb) / 2),
    solid = (...a) => fill(k, ...a);

  // The courtyard: red earth, a paved way from the gate to the tower, and a kerb.
  solid(0, 0, 0, 9, 0.06, 7.4, 0xc98a5e);
  solid(3.75, 0.06, 2.9, 5.25, 0.09, 7.4, 0xe4d3b4);
  for (let z = 3.3; z < 7.2; z += 0.6) solid(3.75, 0.09, z, 5.25, 0.1, z + 0.05, 0xc4ae8a);

  // Classrooms at the back, and a wing on the left. A door and a window for every room.
  solid(0, 0, 0, 9, H, 2.1, wall);
  solid(0, 0, 2.1, 1.9, H, 6.3, wall);
  for (const y of [0.06, LEVEL + 0.1]) {
    for (const x of [2.95, 6.15, 7.85]) {
      solid(x - 0.75, y, 2.1, x - 0.25, y + 1.6, 2.14, trim);
      fill(glass, x, y + 0.7, 2.1, x + 0.6, y + 1.5, 2.14, 0xffffff);
    }
    for (const z of [3.1, 4.9]) {
      solid(1.9, y, z - 0.6, 1.94, y + 1.6, z - 0.1, trim);
      fill(glass, 1.9, y + 0.7, z + 0.15, 1.94, y + 1.5, z + 0.85, 0xffffff);
    }
  }
  // The galleries: a floor, thin columns, and a rail of pierced blocks.
  const gallery = (alongX, from, to, at) => {
    const put = (a, y, b, a2, y2, b2, c) => (alongX ? solid(a, y, b, a2, y2, b2, c) : solid(b, y, a, b2, y2, a2, c));
    put(from, LEVEL, at, to, LEVEL + 0.12, at + 0.7, WHITE);
    const n = Math.round((to - from) / 1.3);
    for (let i = 0; i <= n; i++) {
      const a = from + 0.06 + ((to - from - 0.12) * i) / n;
      put(a - 0.06, 0.06, at + 0.56, a + 0.06, H, at + 0.68, WHITE);
    }
    put(from, LEVEL + 0.72, at + 0.58, to, LEVEL + 0.8, at + 0.68, trim);
    const m = Math.round((to - from) / 0.22);
    for (let i = 0; i < m; i++) {
      const a = from + ((to - from) * (i + 0.5)) / m;
      put(a - 0.05, LEVEL + 0.12, at + 0.6, a + 0.05, LEVEL + (i % 2 ? 0.52 : 0.72), at + 0.66, i % 2 ? wall : trim);
    }
  };
  gallery(true, 1.9, 9, 2.1);
  gallery(false, 2.8, 6.3, 1.9);

  // Sheet metal roofs with ridges, falling to the courtyard.
  const slope = (xa, za, xb, zb, y, alongX) => {
    const w = xb - xa,
      d = zb - za,
      tilt = 0.13,
      lay = (geo, c, x, up, z) =>
        k.add(
          alongX ? geo.rotateX(tilt) : geo.rotateZ(-tilt),
          c,
          x0 + (xa + xb) / 2 + x,
          y + up - Math.tan(tilt) * (alongX ? z : x),
          z0 + (za + zb) / 2 + z,
        );
    lay(new THREE.BoxGeometry(w, 0.1, d), roof, 0, 0, 0);
    for (let a = 0.25; a < (alongX ? w : d); a += 0.5)
      lay(
        alongX ? new THREE.BoxGeometry(0.06, 0.06, d) : new THREE.BoxGeometry(w, 0.06, 0.06),
        shade(roof),
        alongX ? a - w / 2 : 0,
        0.07,
        alongX ? 0 : a - d / 2,
      );
  };
  slope(-0.2, -0.25, 9.2, 3, H + 0.2, true);
  slope(-0.25, 2.9, 2.85, 6.55, H + 0.16, false);

  // The end of the wing looks at the street: a tall panel of pierced blocks where the stairs are.
  const f = 6.3;
  solid(0.25, 0.4, f, 1.65, H - 0.35, f + 0.08, shade(trim));
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 11; j++) {
      const x = x0 + 0.44 + i * 0.34,
        y = 0.6 + j * 0.36;
      k.add(
        new THREE.BoxGeometry(0.21, 0.21, 0.1).rotateZ(Math.PI / 4),
        (i + j) % 2 ? WHITE : wall,
        x,
        y,
        z0 + f + 0.1,
      );
    }

  // The clock tower, over the way in.
  const top = H + 1.75;
  solid(3.8, 0, 1.2, 5.2, top, 2.9, trim);
  solid(4.05, 0.06, 2.9, 4.95, 2, 2.94, WHITE);
  solid(4.15, 0.06, 2.9, 4.85, 1.9, 2.97, IRON);
  for (const x of [4.02, 4.88]) solid(x, 2.3, 2.9, x + 0.1, top - 1.35, 2.98, WHITE);
  fill(glass, 4.3, 2.5, 2.9, 4.7, top - 1.5, 2.95, 0xffffff);
  solid(3.68, top, 1.08, 5.32, top + 0.12, 3.02, WHITE);
  k.add(new THREE.ConeGeometry(1.2, 0.8, 4).rotateY(Math.PI / 4), roof, x0 + 4.5, top + 0.5, z0 + 2.05);
  k.cyl(0.02, 0.02, 0.7, IRON, x0 + 4.5, top + 0.8, z0 + 2.05, 5);
  const face = (turn, x, z) => {
    const put = (geo, c, out) => k.add(geo.translate(0, 0, out), c, x, top - 0.65, z, turn);
    put(new THREE.CircleGeometry(0.5, 20), WHITE, 0.02);
    put(new THREE.CircleGeometry(0.42, 20), 0xfffdf6, 0.03);
    for (let i = 0; i < 12; i++)
      put(new THREE.PlaneGeometry(0.03, 0.08).translate(0, 0.35, 0).rotateZ((i * Math.PI) / 6), IRON, 0.035);
    put(new THREE.PlaneGeometry(0.045, 0.26).translate(0, 0.1, 0).rotateZ(1.1), IRON, 0.04);
    put(new THREE.PlaneGeometry(0.035, 0.36).translate(0, 0.15, 0).rotateZ(-0.5), IRON, 0.045);
  };
  face(0, x0 + 4.5, z0 + 2.9);
  face(Math.PI / 2, x0 + 5.2, z0 + 2.05);

  // The round hall, with tall fins against the sun.
  const cx = x0 + 7.25,
    cz = z0 + 4.95,
    R = 1.5;
  k.cyl(R, R, 2.7, wall, cx, 0.06, cz, 20).cyl(R + 0.14, R + 0.14, 0.3, trim, cx, 0.06, cz, 20);
  glass.cyl(R + 0.02, R + 0.02, 0.55, 0xffffff, cx, 1.95, cz, 20);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    k.add(new THREE.BoxGeometry(0.1, 2.5, 0.3).translate(0, 0, R + 0.12), i % 2 ? WHITE : trim, cx, 1.5, cz, a);
  }
  k.cyl(R + 0.36, R + 0.36, 0.14, WHITE, cx, 2.74, cz, 20);
  k.cyl(0.42, R + 0.3, 0.8, roof, cx, 2.88, cz, 18);
  k.cyl(0.34, 0.34, 0.2, WHITE, cx, 3.68, cz, 12).cyl(0.02, 0.55, 0.32, trim, cx, 3.88, cz, 12);

  // The mango tree, with a round bench. Everything is decided here.
  const tx = x0 + 3,
    tz = z0 + 5.3;
  k.cyl(0.62, 0.62, 0.3, WHITE, tx, 0.06, tz, 14).cyl(0.5, 0.5, 0.31, 0x7a4b32, tx, 0.06, tz, 14);
  k.cyl(0.11, 0.17, 1.5, 0x6d4a30, tx, 0.3, tz, 7);
  for (const [dx, y, dz, r, c] of [
    [0, 2.25, 0, 0.72, 0x2f7d4f],
    [0.5, 2, 0.25, 0.5, 0x3f9a56],
    [-0.42, 2.05, 0.3, 0.52, 0x37894c],
    [0.1, 2.7, -0.15, 0.5, 0x4ba55f],
  ])
    k.add(new THREE.IcosahedronGeometry(r, 1), c, tx + dx, y, tz + dz, dx * 5);
  for (const [dx, y, dz] of [
    [0.62, 1.68, 0.6],
    [-0.3, 1.62, 0.72],
    [0.15, 1.85, 0.72],
    [-0.75, 1.75, 0.45],
  ])
    k.add(new THREE.IcosahedronGeometry(0.09, 0), 0xf2a33a, tx + dx, y, tz + dz);

  // The wall on the street and the gate, which is always open.
  const s = 7.1;
  for (const [a, b] of [
    [0, 3.1],
    [5.9, 9],
  ]) {
    solid(a, 0, s, b, 0.6, s + 0.2, wall);
    solid(a, 0.6, s - 0.03, b, 0.68, s + 0.23, trim);
    for (let x = a + 0.18; x < b; x += 0.24) solid(x, 0.68, s + 0.08, x + 0.035, 1.3, s + 0.115, IRON);
    solid(a, 1.2, s + 0.075, b, 1.24, s + 0.12, IRON);
  }
  for (const x of [2.95, 5.65]) {
    solid(x, 0, s - 0.1, x + 0.4, 2.75, s + 0.3, trim);
    solid(x - 0.07, 0, s - 0.17, x + 0.47, 0.35, s + 0.37, WHITE);
    for (const y of [0.9, 1.5, 2.1])
      k.add(new THREE.BoxGeometry(0.2, 0.2, 0.04).rotateZ(Math.PI / 4), WHITE, x0 + x + 0.2, y, z0 + s + 0.31);
  }
  solid(2.75, 2.75, s - 0.15, 6.25, 3.5, s + 0.32, WHITE);
  solid(2.65, 3.5, s - 0.25, 6.35, 3.6, s + 0.42, roof);
  for (const [x, turn] of [
    [3.36, -1.1],
    [5.64, 1.1 + Math.PI],
  ])
    for (let i = 0; i < 5; i++)
      k.add(
        new THREE.BoxGeometry(0.035, 1.5, 0.035).translate(0.12 + i * 0.2, 0, 0),
        IRON,
        x0 + x,
        0.85,
        z0 + s + 0.05,
        turn,
      );

  // Somebody's motorbike and the board with the lists, next to the gate.
  solid(6.4, 0.06, 6.55, 7.7, 0.1, 6.62, WOOD);
  for (const x of [6.45, 7.6]) solid(x, 0.06, 6.55, x + 0.06, 1.75, 6.62, WOOD);
  solid(6.4, 0.95, 6.56, 7.7, 1.75, 6.64, WOOD);
  for (let i = 0; i < 4; i++)
    solid(
      6.5 + i * 0.3,
      1.05 + (i % 2) * 0.08,
      6.64,
      6.72 + i * 0.3,
      1.45 + (i % 2) * 0.12,
      6.66,
      i % 2 ? 0xf4d58a : WHITE,
    );

  const name = makeSign(look.name, { w: 3.3, h: 0.62, ink: `#${new THREE.Color(trim).getHexString()}` });
  name.position.set(x0 + 4.5, 3.13, z0 + s + 0.335);
  return [name];
}
