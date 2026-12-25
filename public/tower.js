// The tower of a home that is high up, seen from the street. World.lift shows it while you are outside, in place of the home.
import * as THREE from 'three';
import { makeSign } from './props.js';

const HIGH = 34, // metres
  FLOOR = 1.7,
  LOBBY = 3.4;

// o: the home, see baked-homes.js. The tower stands on its whole plot, and its door is where the door of the home is.
export function makeTower(o) {
  const group = new THREE.Group(),
    back = o.z0 ?? 0,
    front = o.d - 0.1,
    deep = front - back,
    box = (w, h, d, color, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
      m.position.set(x, y + h / 2, z);
      m.userData.own = true;
      group.add(m);
      return m;
    };
  box(o.w, HIGH, deep, 0x4c5560, o.w / 2, 0, (front + back) / 2);
  box(o.w + 0.1, 0.5, 0.2, 0x2a2624, o.w / 2, LOBBY, front);
  // the lobby: glass, a dark frame, and a roof over the door
  const lobby = box(o.w - 1.2, 2.7, 0.06, 0xffd9a0, o.w / 2, 0.3, front);
  for (let x = 0.6; x < o.w; x += 1.6) box(0.08, 2.7, 0.12, 0x2a2624, x, 0.3, front);
  box(1.7, 2.5, 0.2, 0x2a2624, o.doorX, 0, front);
  box(1.36, 2.3, 0.24, 0xb98a4a, o.doorX, 0, front);
  box(0.04, 2.3, 0.26, 0x2a2624, o.doorX, 0, front);
  box(3, 0.14, 1.1, 0xb98a4a, o.doorX, 2.7, front + 0.4);
  box(1.6, 0.04, 0.5, 0xe6d3ae, o.doorX, -0.02, 10.25);
  const sign = makeSign(o.tower, { w: 3.4, h: 0.62, lit: true });
  sign.position.set(o.doorX, 3.4, front + 0.12);
  group.add(sign);
  // the windows, all in one: the front, then the side that you can see from the street
  const at = [];
  for (let y = LOBBY + 0.9; y < HIGH - 1; y += FLOOR) {
    for (let x = 0.9; x < o.w; x += 1.22) at.push([x, y, front, 0]);
    for (let z = back + 0.9; z < front; z += 1.22) at.push([o.w, y, z, Math.PI / 2]);
  }
  const panes = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.72, 0.95, 0.04),
      new THREE.MeshBasicMaterial(),
      at.length,
    ),
    m = new THREE.Matrix4();
  at.forEach(([x, y, z, turn], i) => panes.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, y, z)));
  panes.userData.own = true;
  group.add(panes);
  // dark: 0 by day, 1 at night. Some people are at home, and some are out.
  const day = [0x9fc4d6, 0x8bb3c8, 0xb4d3e0].map(c => new THREE.Color(c)),
    night = [0xffce85, 0x1c2438, 0x27304a, 0x1c2438].map(c => new THREE.Color(c)),
    mix = new THREE.Color();
  let was = -1;
  group.userData.light = dark => {
    if (Math.abs(dark - was) < 0.04 && was >= 0) return;
    was = dark;
    lobby.material.emissive.set(0xffc070).multiplyScalar(dark * 0.5);
    at.forEach((_, i) => panes.setColorAt(i, mix.copy(day[(i * 7) % 3]).lerp(night[(i * i + i * 3) % 4], dark)));
    panes.instanceColor.needsUpdate = true;
  };
  group.userData.light(0);
  return group;
}
