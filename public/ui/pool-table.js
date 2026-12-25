// The things you see at the pool table: the table itself, the balls, the stick and the lines. The game is in ui/pool.js.
import * as THREE from 'three';
import { LONG, WIDE, R, POCKETS, CUSHIONS, HEAD, FOOT, kindOf } from '../pool.js';

// The usual colours: 1 and 9 are yellow, 2 and 10 blue, and so on.
export const BALL_COLORS = [
  '#fbf6e6',
  '#f2b707',
  '#1d4fb8',
  '#d92b22',
  '#5b2a86',
  '#ee6c1a',
  '#0f7a46',
  '#7d1d2b',
  '#15181b',
];
const FELT = 0x1c8f74,
  RUBBER = 0x15745d,
  WOOD = 0x6e3a20;
const mat = color => new THREE.MeshLambertMaterial({ color });

function ballSkin(n) {
  const cv = document.createElement('canvas'),
    x = cv.getContext('2d'),
    kind = kindOf(n),
    color = BALL_COLORS[n > 8 ? n - 8 : n],
    dot = (px, py, r, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(px, py, r, 0, 7);
      x.fill();
    };
  cv.width = 128;
  cv.height = 64;
  x.fillStyle = kind === 'stripe' ? BALL_COLORS[0] : color;
  x.fillRect(0, 0, 128, 64);
  if (kind === 'stripe') {
    x.fillStyle = color;
    x.fillRect(0, 15, 128, 34);
  }
  if (!n) {
    // red points, so that you see how the white ball spins
    for (const px of [0, 32, 64, 96, 128]) dot(px, 32, 4.5, '#d92b22');
    x.fillStyle = '#d92b22';
    x.fillRect(0, 0, 128, 3);
    x.fillRect(0, 61, 128, 3);
  } else
    for (const px of [32, 96]) {
      dot(px, 32, 12, '#fdfaf0');
      x.fillStyle = '#15181b';
      x.font = '700 16px Rubik, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(n, px, 33);
    }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return new THREE.MeshPhongMaterial({ map: t, shininess: 110, specular: 0x777777 });
}
// A flat shape on the table, made thick. Its points are x and y of the table.
function slab(shape, thick, top, color) {
  const m = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 14 }).rotateX(Math.PI / 2),
    mat(color),
  );
  m.position.y = top;
  m.castShadow = m.receiveShadow = true;
  return m;
}
const outline = points => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

// The wood around the table has an opening that follows the cushions and goes around each pocket.
function frame() {
  const IN = 0.55,
    rim = 0.1,
    out = LONG + 1.75,
    outY = WIDE + 1.75,
    c = 0.7,
    wood = new THREE.Shape();
  wood.moveTo(-out + c, -outY);
  wood.lineTo(out - c, -outY).quadraticCurveTo(out, -outY, out, -outY + c);
  wood.lineTo(out, outY - c).quadraticCurveTo(out, outY, out - c, outY);
  wood.lineTo(-out + c, outY).quadraticCurveTo(-out, outY, -out, outY - c);
  wood.lineTo(-out, -outY + c).quadraticCurveTo(-out, -outY, -out + c, -outY);
  // clockwise around the four sides, with a curve at each pocket
  const hole = new THREE.Path(),
    bend = (i, from, to) => {
      const [x, y, r] = POCKETS[i],
        a = Math.atan2(from[1] - y, from[0] - x);
      let b = Math.atan2(to[1] - y, to[0] - x);
      if (b < a) b += Math.PI * 2;
      hole.lineTo(...from);
      for (let k = 1; k <= 14; k++) {
        const t = a + ((b - a) * k) / 14;
        hole.lineTo(x + Math.cos(t) * (r + rim), y + Math.sin(t) * (r + rim));
      }
    },
    X = LONG + IN,
    Y = WIDE + IN,
    cut = (i, axis, at) => {
      const p = POCKETS[i],
        d = Math.sqrt((p[2] + rim) ** 2 - (at - p[axis]) ** 2);
      return d;
    },
    index = (sx, sy) => POCKETS.findIndex(p => Math.sign(p[0]) === sx && Math.sign(p[1]) === sy);
  let i = index(-1, -1);
  hole.moveTo(-X, 0);
  bend(i, [-X, POCKETS[i][1] + cut(i, 0, -X)], [POCKETS[i][0] + cut(i, 1, -Y), -Y]);
  i = index(0, -1);
  bend(i, [-cut(i, 1, -Y), -Y], [cut(i, 1, -Y), -Y]);
  i = index(1, -1);
  bend(i, [POCKETS[i][0] - cut(i, 1, -Y), -Y], [X, POCKETS[i][1] + cut(i, 0, X)]);
  i = index(1, 1);
  bend(i, [X, POCKETS[i][1] - cut(i, 0, X)], [POCKETS[i][0] - cut(i, 1, Y), Y]);
  i = index(0, 1);
  bend(i, [cut(i, 1, Y), Y], [-cut(i, 1, Y), Y]);
  i = index(-1, 1);
  bend(i, [POCKETS[i][0] + cut(i, 1, Y), Y], [-X, POCKETS[i][1] - cut(i, 0, -X)]);
  hole.closePath();
  wood.holes.push(hole);
  return wood;
}

const disc = (r, color, x, y, z, more) => {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, ...more }),
  );
  m.position.set(x, y, z);
  return m;
};
export function makeTable(scene) {
  const box = (w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  box(2 * LONG + 2.4, 0.6, 2 * WIDE + 2.4, FELT, 0, -0.3, 0);
  for (const c of CUSHIONS) scene.add(slab(outline(c), 0.36, 0.36, RUBBER));
  scene.add(slab(frame(), 1.1, 0.44, WOOD));
  // marks on the wood, the same as on a real table: they help you to count a bank
  const mark = (x, z) => scene.add(disc(0.09, 0xf6e7c1, x, 0.45, z));
  for (const s of [-1, 1]) {
    for (let i = -3; i < 4; i++) if (i) mark(i * 2.5, s * (WIDE + 1.15));
    for (let i = -1; i < 2; i++) mark(s * (LONG + 1.15), i * 2.5);
  }
  const line = box(0.04, 0.01, 2 * WIDE, 0x4fb39a, HEAD, 0.002, 0);
  line.receiveShadow = false;
  scene.add(disc(0.1, 0x0f5a48, FOOT, 0.006, 0));
  for (const [x, z, r] of POCKETS) scene.add(disc(r + 0.1, 0x2a1a12, x, 0.008, z), disc(r, 0x07090a, x, 0.012, z));
  for (const x of [-1, 1])
    for (const z of [-1, 1]) box(1.3, 7, 1.3, 0x4a2816, x * (LONG - 0.2), -4.1, z * (WIDE - 0.2));
}

// All balls. put(dt) shows them where the game has them, and rolls each one the way it really turns.
export function makeBalls(scene, game) {
  const shape = new THREE.SphereGeometry(R, 24, 16),
    round = new THREE.CircleGeometry(R * 1.02, 16).rotateX(-Math.PI / 2),
    shade = new THREE.MeshBasicMaterial({ color: 0x06251d, transparent: true, opacity: 0.38, depthWrite: false }),
    axis = new THREE.Vector3(),
    turn = new THREE.Quaternion(),
    all = game.balls.map(b => {
      const m = new THREE.Mesh(shape, ballSkin(b.n)),
        dark = new THREE.Mesh(round, shade);
      m.castShadow = true;
      m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      dark.position.y = 0.012;
      scene.add(m, dark);
      return { b, m, dark, x: b.x, y: b.y, fall: 0 };
    });
  return dt => {
    for (const o of all) {
      const { b, m, dark } = o;
      if (b.in) {
        // down into the pocket, through the black
        const hole = POCKETS.reduce((p, q) =>
          Math.hypot(q[0] - b.x, q[1] - b.y) < Math.hypot(p[0] - b.x, p[1] - b.y) ? q : p,
        );
        o.fall = Math.min(1, o.fall + dt * 5);
        o.x += (hole[0] - o.x) * Math.min(1, dt * 14);
        o.y += (hole[1] - o.y) * Math.min(1, dt * 14);
        m.visible = o.fall < 1;
        dark.visible = false;
      } else {
        o.fall = 0;
        o.x = b.x;
        o.y = b.y;
        m.visible = dark.visible = true;
        const roll = Math.hypot(b.rx, b.ry);
        if (roll)
          m.quaternion.premultiply(turn.setFromAxisAngle(axis.set(b.ry / roll, 0, -b.rx / roll), (roll * dt) / R));
        if (b.side) m.quaternion.premultiply(turn.setFromAxisAngle(axis.set(0, 1, 0), (-b.side * dt) / R));
      }
      m.position.set(o.x, R - o.fall * o.fall * 2.4 * R, o.y);
      dark.position.x = o.x + 0.07;
      dark.position.z = o.y + 0.05;
    }
  };
}

export function makeStick() {
  const stick = new THREE.Group(),
    part = (r1, r2, len, c, at) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 12).rotateZ(Math.PI / 2), mat(c));
      m.position.x = -at - len / 2;
      m.castShadow = true;
      stick.add(m);
    };
  part(0.065, 0.07, 0.12, 0x3b8fd9, 0); // the tip, with chalk
  part(0.07, 0.075, 0.25, 0xf7f1df, 0.12);
  part(0.075, 0.12, 7, 0xe9c98d, 0.37);
  part(0.12, 0.13, 0.25, 0xf7f1df, 7.37);
  part(0.13, 0.17, 5, 0x3a1d16, 7.62);
  return stick;
}

// A line over the table that can bend. draw([[x, y], ...]) shows it.
export function makeLine(scene, color, opacity, width, most = 260) {
  const m = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, width).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
      most,
    ),
    o = new THREE.Object3D();
  m.position.y = 0.03;
  m.frustumCulled = false;
  scene.add(m);
  return {
    mesh: m,
    draw(points) {
      let n = 0;
      for (let i = 1; i < points.length && n < most; i++) {
        const [x1, y1] = points[i - 1],
          [x2, y2] = points[i],
          len = Math.hypot(x2 - x1, y2 - y1);
        if (len < 1e-4) continue;
        o.position.set((x1 + x2) / 2, 0, (y1 + y2) / 2);
        o.rotation.y = -Math.atan2(y2 - y1, x2 - x1);
        o.scale.x = len;
        o.updateMatrix();
        m.setMatrixAt(n++, o.matrix);
      }
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
    },
  };
}
export const makeRing = (scene, r1, r2, color) => {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(r1, r2, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  m.position.y = 0.04;
  scene.add(m);
  return m;
};
