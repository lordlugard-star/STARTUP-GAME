// The setup on your desk: computer, screens, coloured light, keyboard and speakers, and the chair that goes with it.
// Every home has its own desk, and says how big its top is with desk: { w, d, y }. Things here are placed from that.
import * as THREE from 'three';
import { addItems } from './art/art.js';
import { makeScreen } from './setup-screens.js';
import { CHAIRS, COLORS, DESKS } from './setup-furniture.js';
import { decals } from './setup-stickers.js';

const INK = '#17191f',
  INK2 = '#2b2e38',
  STEEL = '#c3c9d2',
  WHITE = '#eef0f4',
  FLAT = { r: 0 };
// The colours you can choose for the light. "all" runs through every colour.
export const GLOWS = {
  blue: 0x2f8bff,
  violet: 0x9a4bff,
  pink: 0xff3f8f,
  red: 0xff3b2f,
  gold: 0xffb020,
  green: 0x23d67a,
  all: 0,
};

let tools; // what art.js gives to addItems
addItems(kit => {
  tools = kit;
  return {};
});

// A home puts everything that lies on its desk in here, so that it can make room for your setup.
export function onTop(G) {
  const group = new THREE.Group();
  group.name = 'onTop';
  G.add(group);
  return group;
}

/* ---- screens ---- */
// All screens on the desk, joined into one mesh. bend: how round the screen is, 0 for flat.
class Panes {
  pos = [];
  uv = [];
  // part: which part of the picture it shows, from 0 to 1: left, bottom, right, top
  add(kit, w, h, [x, y, z], { bend = 0, turn = 0, tilt = 0, part = [0, 0, 1, 1], rim = 0.014, color = INK } = {}) {
    const N = bend ? 14 : 1,
      place = new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, turn, 0, 'YXZ')),
        new THREE.Vector3(1, 1, 1),
      ),
      bow = (u, wide) =>
        bend ? [bend * Math.sin((u * wide) / bend), bend * (1 - Math.cos((u * wide) / bend))] : [u * wide, 0],
      point = (i, v) => {
        const u = i / N - 0.5,
          [px, pz] = bow(u, w);
        this.pos.push(...new THREE.Vector3(px, v * h, pz + 0.004).applyMatrix4(place));
        this.uv.push(part[0] + (part[2] - part[0]) * (u + 0.5), part[1] + (part[3] - part[1]) * v);
      };
    for (let i = 0; i < N; i++)
      for (const [a, v] of [
        [i, 0],
        [i + 1, 0],
        [i + 1, 1],
        [i, 0],
        [i + 1, 1],
        [i, 1],
      ])
        point(a, v);
    // The case around it
    const box = new THREE.BoxGeometry(w + rim * 2, h + rim * 2, 0.03, N, 1, 1).toNonIndexed(),
      p = box.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [px, pz] = bow(p.getX(i) / (w + rim * 2), w + rim * 2);
      p.setXYZ(i, px, p.getY(i) + h / 2, p.getZ(i) - 0.015 + pz);
    }
    box.computeVertexNormals();
    box.applyMatrix4(place);
    kit.add(box, color);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return new THREE.Mesh(g, material);
  }
}
const stand = (k, x, y, z, up) =>
  k.box(0.045, up + 0.1, 0.03, x, y, z - 0.045, INK2, FLAT).box(0.3, 0.012, 0.17, x, y, z - 0.02, INK2, { r: 0.005 });

const SCREENS = {
  bigScreen(k, panes, { x, y }) {
    stand(k, x, y, -0.18, 0.14);
    panes.add(k, 0.74, 0.42, [x, y + 0.12, -0.18]);
  },
  curvedScreen(k, panes, { x, y }) {
    stand(k, x, y, -0.2, 0.14);
    k.rod([x, y + 0.01, -0.21], [x - 0.24, y + 0.01, -0.06], 0.012, INK2).rod(
      [x, y + 0.01, -0.21],
      [x + 0.24, y + 0.01, -0.06],
      0.012,
      INK2,
    );
    panes.add(k, 1.04, 0.43, [x, y + 0.12, -0.23], { bend: 0.95 });
  },
  tradeScreens(k, panes, { x, y }) {
    const w = 0.37,
      h = 0.225;
    k.box(0.05, 0.62, 0.04, x, y, -0.27, INK2, FLAT).box(0.42, 0.014, 0.2, x, y, -0.22, INK2, { r: 0.005 });
    for (const row of [0, 1])
      k.rod([x - 0.4, y + 0.24 + row * 0.27, -0.2], [x, y + 0.24 + row * 0.27, -0.29], 0.012, INK2).rod(
        [x + 0.4, y + 0.24 + row * 0.27, -0.2],
        [x, y + 0.24 + row * 0.27, -0.29],
        0.012,
        INK2,
      );
    for (let i = 0; i < 6; i++) {
      const col = (i % 3) - 1,
        row = i < 3 ? 1 : 0; // the first three are on top
      panes.add(k, w, h, [x + col * 0.375, y + 0.12 + row * 0.262, -0.23 + Math.abs(col) * 0.065], {
        turn: -col * 0.36,
        tilt: row ? 0.1 : -0.03,
        part: [(col + 1) / 3, row / 2, (col + 2) / 3, (row + 1) / 2],
        rim: 0.008,
      });
    }
  },
  // A laptop below, and three screens above it that stand around you with a gap between them. up: higher, over a tower.
  stackScreens(k, panes, { x, y, up }) {
    const low = y + 0.33 + up,
      h = 0.34;
    k.box(0.05, low - y + 0.2, 0.035, x, y, -0.26, INK2, FLAT).box(0.36, 0.014, 0.16, x, y, -0.23, INK2, { r: 0.005 });
    panes.add(k, 0.64, h, [x, low, -0.21], { part: [0.26, 0, 0.74, 1], rim: 0.01 });
    for (const s of [-1, 1]) {
      k.rod([x, low + h / 2, -0.275], [x + s * 0.4, low + h / 2, -0.275], 0.014, INK2).rod(
        [x + s * 0.4, low + h / 2, -0.275],
        [x + s * 0.51, low + h / 2, -0.165],
        0.014,
        INK2,
      );
      panes.add(k, 0.34, h, [x + s * 0.5, low, -0.13], {
        turn: -s * 0.5,
        part: s < 0 ? [0, 0, 0.26, 1] : [0.74, 0, 1, 1],
        rim: 0.01,
      });
    }
  },
};
// A tablet or a phone that leans on a small stand. turn: towards you.
function leaning(k, panes, { x, y, z, w, h, turn, color, part }) {
  k.box(w * 0.5, 0.01, 0.09, x, y, z, INK2, { r: 0.004, ry: turn }).box(0.03, h * 0.6, 0.012, x, y, z - 0.035, INK2, {
    r: 0,
    ry: turn,
    rx: -0.3,
  });
  panes.add(k, w, h, [x, y + 0.022, z + 0.012], { turn, tilt: -0.3, part, rim: 0.007, color });
}

/* ---- computers ---- */
// fine: a dark one with lit keys. blade: wider, with a line of light around it and air holes at the back.
function laptop(k, lit, panes, { x, y, z, turn, fine, blade, color }) {
  const w = blade ? 0.48 : fine ? 0.42 : 0.36,
    body = color || (fine ? '#3b3f4a' : STEEL),
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c],
    put = (kit, bw, bh, bd, dx, up, dz, color) => {
      const [px, pz] = at(dx, dz);
      kit.box(bw, bh, bd, px, y + up, pz, color, { r: 0, ry: turn });
    };
  put(k, w, 0.016, 0.26, 0, 0, 0.13, body);
  put(fine ? lit : k, w - 0.07, 0.003, 0.1, 0, 0.0165, 0.09, INK);
  put(k, 0.12, 0.002, 0.065, 0, 0.0165, 0.2, fine ? '#4c515e' : '#aab1bb');
  if (blade) {
    put(k, w, 0.03, 0.05, 0, 0, -0.02, INK2);
    put(lit, w + 0.006, 0.004, 0.264, 0, 0.005, 0.13, INK);
    for (const dx of [-0.15, 0.15]) put(lit, 0.1, 0.012, 0.004, dx, 0.009, -0.046, INK);
  }
  const [px, pz] = at(0, 0);
  panes.add(k, w - 0.03, 0.235, [px, y + 0.02, pz], { turn, tilt: -0.24, rim: 0.01, color: color || INK });
}
// A tower with a glass side. white: the strong one, with pipes of coloured water. Returns its fans.
function tower(k, lit, { x, y, z, side, white, color }) {
  const w = 0.21,
    h = white ? 0.5 : 0.42,
    d = 0.42,
    c = color || (white ? WHITE : INK),
    g = x + side * (w / 2),
    fans = [];
  k.box(w, 0.02, d, x, y + 0.01, z, c, FLAT).box(w, 0.02, d, x, y + h - 0.02, z, c, FLAT);
  k.box(0.012, h, d, x - side * (w / 2 - 0.006), y, z, c, FLAT).box(w, h, 0.012, x, y, z - d / 2 + 0.006, c, FLAT);
  for (const dz of [-d / 2 + 0.008, d / 2 - 0.008]) k.box(0.016, h, 0.016, g - side * 0.008, y, z + dz, c, FLAT);
  k.box(0.016, h, 0.016, x - side * (w / 2 - 0.008), y, z + d / 2 - 0.008, c, FLAT);
  // inside: the board, the graphics card, the memory
  k.box(0.006, h - 0.07, d - 0.08, x - side * 0.08, y + 0.04, z - 0.01, white ? '#3a4152' : '#2b3040', FLAT);
  k.box(0.1, 0.045, 0.27, x - side * 0.02, y + h * 0.34, z - 0.04, white ? '#d5d9e0' : INK2, FLAT);
  lit.box(0.1, 0.006, 0.25, x - side * 0.02, y + h * 0.34 - 0.008, z - 0.04, WHITE, FLAT);
  for (let i = 0; i < 4; i++)
    lit.box(0.03, 0.09, 0.007, x - side * 0.06, y + h * 0.6, z + 0.02 + i * 0.018, WHITE, FLAT);
  lit.cyl(0.04, 0.04, 0.02, x - side * 0.065, y + h * 0.68, z - 0.08, WHITE, { rz: Math.PI / 2, seg: 14 });
  // strips of light around the glass
  for (const up of [0.024, h - 0.028]) lit.box(0.008, 0.006, d - 0.05, g - side * 0.012, y + up, z, WHITE, FLAT);
  for (const dz of [-1, 1])
    lit.box(0.008, h - 0.05, 0.006, g - side * 0.012, y + 0.025, z + dz * (d / 2 - 0.024), WHITE, FLAT);
  if (white)
    for (const dz of [-0.03, 0.03])
      lit
        .rod(
          [x - side * 0.03, y + h * 0.7, z - 0.08 + dz],
          [x + side * 0.05, y + h * 0.7, z - 0.08 + dz],
          0.008,
          WHITE,
          6,
        )
        .rod(
          [x + side * 0.05, y + h * 0.7, z - 0.08 + dz],
          [x + side * 0.05, y + h - 0.02, z - 0.08 + dz],
          0.008,
          WHITE,
          6,
        );
  const n = white ? 3 : 2,
    r = Math.min(0.085, (h - 0.06) / n / 2 - 0.005);
  for (let i = 0; i < n; i++) fans.push([x, y + 0.035 + ((h - 0.07) / n) * (i + 0.5), z + d / 2 - 0.004, r]);
  return fans;
}
// A fan: a ring of light and blades that turn.
function fan([x, y, z, r], led) {
  const g = new THREE.Group(),
    ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 5, 24), led),
    k = new tools.Kit();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    k.box(r * 0.78, 0.024, 0.004, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5 - 0.012, 0, '#8f97a8', {
      r: 0,
      rz: a,
      rx: 0.5,
    });
  }
  const blades = k.mesh(undefined, false);
  g.add(ring, blades);
  g.position.set(x, y, z);
  return { g, blades };
}

/* ---- keyboard, mouse, headset, speakers ---- */
function mouse(k, lit, { x, y, color = INK }) {
  k.ball(0.06, 0.036, 0.1, x, y + 0.018, 0.15, color, { seg: 9 });
  lit.box(0.008, 0.005, 0.05, x, y + 0.033, 0.13, WHITE, FLAT);
}
function keys(k, lit, { x, y, side, room, color = INK }) {
  k.box(0.7, 0.005, 0.24, x + side * 0.1, y, 0.15, INK, FLAT); // the mat
  for (const dz of [0.03, 0.27]) lit.box(0.7, 0.004, 0.006, x + side * 0.1, y + 0.003, dz, WHITE, FLAT);
  k.box(0.42, 0.014, 0.14, x, y + 0.005, 0.15, INK2, FLAT);
  lit.box(0.405, 0.004, 0.125, x, y + 0.018, 0.15, WHITE, FLAT);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 4; j++)
      k.box(0.024, 0.012, 0.024, x - 0.186 + i * 0.031, y + 0.019, 0.103 + j * 0.031, color, FLAT);
  mouse(k, lit, { x: x + side * 0.32, y: y + 0.004, color });
  if (!room) return;
  // Speakers only fit next to a normal screen on a wide desk.
  for (const s of [-1, 1]) {
    const px = x + s * room;
    k.box(0.12, 0.22, 0.13, px, y, -0.18, INK, { r: 0.015 });
    k.cyl(0.04, 0.04, 0.012, px, y + 0.06, -0.113, INK2, { rx: Math.PI / 2, seg: 14 });
    k.cyl(0.022, 0.022, 0.012, px, y + 0.155, -0.113, INK2, { rx: Math.PI / 2, seg: 12 });
    lit.box(0.1, 0.006, 0.004, px, y + 0.012, -0.113, WHITE, FLAT);
  }
}
function headset(k, lit, { x, y, z = 0.03, color = INK }) {
  k.cyl(0.06, 0.07, 0.015, x, y, z, INK2).cyl(0.01, 0.01, 0.24, x, y, z, INK2);
  const band = new THREE.TorusGeometry(0.085, 0.013, 6, 16, Math.PI);
  k.add(band, color, x, y + 0.165, z);
  for (const s of [-1, 1]) {
    k.cyl(0.045, 0.045, 0.035, x + s * 0.085, y + 0.12, z, color, { rz: Math.PI / 2 });
    lit.cyl(0.03, 0.03, 0.04, x + s * 0.087, y + 0.1175, z, WHITE, { rz: Math.PI / 2 });
  }
}

/* ---- light ---- */
// Soft light on the wall, the desk and the floor. [x, y, z, half the width, half the height, lies flat, strength]
function haze(list, material) {
  const P = [],
    C = [],
    N = 24,
    RINGS = [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1],
    fade = r => (1 - r * r) ** 2.4; // bright in the middle, and no edge
  for (const [x, y, z, w, h, lies, power] of list) {
    const put = (r, i) => {
      const a = (i / N) * Math.PI * 2,
        [u, v] = [Math.cos(a) * w * r, Math.sin(a) * h * r],
        c = power * fade(r);
      P.push(x + u, lies ? y : y + v, lies ? z - v : z);
      C.push(c, c, c);
    };
    for (let k = 1; k < RINGS.length; k++)
      for (let i = 0; i < N; i++) {
        const [a, b] = [RINGS[k - 1], RINGS[k]];
        for (const [r, n] of [
          [a, i],
          [b, i],
          [b, i + 1],
          [a, i],
          [b, i + 1],
          [a, i + 1],
        ])
          put(r, n);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.Mesh(g, material);
  m.renderOrder = 2;
  return m;
}
const airy = () =>
  new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
// Honeycomb lamps on the wall on both sides of the desk, and two bars that stand behind the screens.
function lamps(k, lit, { y, w, back, comb }) {
  const R = 0.105;
  for (const from of comb || [-w / 2 - 0.2, w / 2 + 0.2])
    for (let i = 0; i < 4; i++) {
      const hex = (kit, r, z, color) =>
        kit.cyl(r, r, 0.02, from + Math.sign(from) * (i % 2) * R * 1.56, y + 0.42 + i * R * 0.94, z, color, {
          seg: 6,
          rx: Math.PI / 2,
        });
      hex(k, R, back + 0.02, INK2);
      hex(lit, R * 0.84, back + 0.024, WHITE);
    }
  for (const s of [-1, 1]) {
    const px = s * (w / 2 - 0.04);
    k.cyl(0.04, 0.045, 0.02, px, y, -0.26, INK, { seg: 10 });
    lit.cyl(0.013, 0.013, 0.56, px, y + 0.02, -0.26, WHITE, { seg: 7 });
  }
  lit.box(w - 0.06, 0.012, 0.012, 0, y - 0.075, 0.27, WHITE, FLAT); // under the front of the desk
}

// Where the stickers go on the desk and on the computer. turn: see decals in setup-stickers.js.
const onDesk = ({ w, d, y }) =>
  [
    [w / 2 - 0.085, d / 2 - 0.085, 0.2],
    [-w / 2 + 0.085, d / 2 - 0.085, -0.25],
    [w / 2 - 0.21, d / 2 - 0.08, -0.12],
    [-w / 2 + 0.21, d / 2 - 0.08, 0.15],
    [w / 2 - 0.08, d / 2 - 0.21, -0.3],
    [-w / 2 + 0.08, d / 2 - 0.21, 0.3],
  ].map(([x, z, a]) => ({ at: [x, y + 0.004, z], turn: [-Math.PI / 2, 0, a], size: 0.125 }));
const onTower = ({ x, y, z, side, white }) =>
  [
    [0.07, 0.1, 0.12],
    [-0.09, 0.09, -0.18],
    [0.08, 0.3, -0.15],
    [-0.1, 0.31, 0.2],
  ].map(([dz, up, a]) => ({
    at: [x + side * 0.107, y + up * (white ? 1.2 : 1), z + dz],
    turn: [0, (side * Math.PI) / 2, a],
    size: 0.12,
  }));
const onLaptop = ({ x, y, z, turn, fine }) =>
  [-1, 1]
    .flatMap(s => [s * (fine ? 0.165 : 0.14), s * 0.095])
    .map((dx, i) => ({
      at: [
        x + dx * Math.cos(turn) + 0.205 * Math.sin(turn),
        y + 0.02,
        z - dx * Math.sin(turn) + 0.205 * Math.cos(turn),
      ],
      turn: [-Math.PI / 2, turn, i % 2 ? 0.2 : -0.2],
      size: 0.055,
    }));
const onChair = ({ y, z, w, h, lean }) =>
  [
    [0, 0.26, 0.05],
    [-0.24, -0.06, -0.2],
    [0.24, 0.0, 0.18],
    [0.02, -0.32, -0.06],
  ].map(([u, v, a]) => ({ at: [-u * w, y + v * h, z - v * h * lean], turn: [-lean, Math.PI, a], size: w * 0.46 }));

// own: what you have in each slot, with your colours, your stickers, the light and what the screens show, see deskSetup in rules/tech.js.
// desk: the top of this desk. seat: where the chair stands. wall: how far behind the desk the wall is.
// comb: where the honeycomb lamps hang, when the usual place is taken.
// side: 1 when the camera sees the right side of the desk, -1 for the left. That is where the tower stands.
export function makeSetup(own, desk, { seat, wall, side, comb, low }) {
  const group = new THREE.Group(),
    { w, d, y } = desk,
    led = new THREE.MeshBasicMaterial(),
    air = airy(),
    shine = airy(),
    fans = [],
    slots = {},
    colors = own.colors || {},
    stickers = own.stickers || {},
    paint = (part, usual) => COLORS[colors[part]] || COLORS[usual],
    gear = own.computer || own.screen || own.keys || own.tablet || own.phone,
    isTower = own.computer === 'gamingPc' || own.computer === 'proPc',
    stacked = own.screen === 'stackScreens',
    screen = gear ? makeScreen() : null,
    back = -wall + 0.02,
    free = isTower ? side : -side, // the end of the desk where no computer stands
    // The screens stand a little to one side when something is next to them.
    x = !own.screen || stacked ? 0 : isTower ? side * 0.1 : -side * (own.screen === 'bigScreen' ? 0.2 : 0.1);
  const slot = (name, build) => {
    const k = new tools.Kit(),
      lit = new tools.Kit(),
      glass = new tools.Kit(),
      panes = new Panes(),
      g = (slots[name] = new THREE.Group());
    g.name = name;
    build(k, lit, panes, glass);
    if (k.parts.length) g.add(k.mesh());
    if (lit.parts.length) {
      const m = lit.mesh(led, false);
      m.geometry.deleteAttribute('color');
      g.add(m);
    }
    if (glass.parts.length)
      g.add(glass.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45 }), false));
    if (panes.pos.length) g.add(panes.mesh(new THREE.MeshBasicMaterial({ map: screen.map })));
    group.add(g);
    return g;
  };
  const stick = (where, spots) => stickers[where]?.length && slots[where].add(decals(stickers[where], spots));

  const table = DESKS[own.desk];
  slot('desk', (k, lit, panes, glass) =>
    table?.build({ k, lit, glass }, desk, paint('desk', table.colors[0]), paint('legs', table.colors[1])),
  );
  stick('desk', onDesk(desk));
  const chair = CHAIRS[own.chair];
  if (chair) {
    const g = slot('chair', k => chair.build(k, paint('chair', chair.colors[0]), paint('trim', chair.colors[1])));
    g.position.set(seat[0], 0, seat[2]);
    g.rotation.y = Math.PI;
    stick('chair', onChair(chair.back));
  }
  if (own.computer || own.screen) {
    const color = paint('gear'),
      // A laptop stands below stacked screens, in front of you without a screen, and else at the side.
      middle = !own.screen || stacked,
      lap = {
        x: middle ? 0 : side * (w / 2 - 0.24),
        y,
        z: middle ? -0.02 : -0.03,
        turn: middle ? 0 : -side * 0.42,
        fine: ['fastLaptop', 'bladeLaptop'].includes(own.computer) || isTower,
        blade: own.computer === 'bladeLaptop',
        color,
      };
    slot('computer', (k, lit, panes) => {
      if (isTower) {
        const at = {
          x: -side * (w / 2 - 0.13), // on the far side, so that it hides nothing
          y,
          z: Math.min(-0.02, d / 2 - 0.24),
          side,
          white: own.computer === 'proPc',
          color,
        };
        for (const f of tower(k, lit, at)) fans.push(fan(f, led));
        lap.tower = at;
      }
      if (!isTower || stacked) laptop(k, lit, panes, lap);
    });
    stick('computer', isTower ? onTower(lap.tower) : onLaptop(lap));
  }
  for (const f of fans) slots.computer.add(f.g);
  if (own.screen) {
    const up = !isTower ? 0 : own.computer === 'proPc' ? 0.2 : 0.12;
    slot('screen', (k, lit, panes) => SCREENS[own.screen](k, panes, { x, y, up }));
  }
  const color = paint('gear');
  if (own.keys)
    slot('keys', (k, lit) => {
      const normal = own.screen === 'bigScreen';
      if (stacked) mouse(k, lit, { x: side * 0.33, y, color });
      else if (own.screen || isTower)
        keys(k, lit, { x, y, side, color, room: normal && w > 1.4 && isTower && !own.tablet && !own.phone ? 0.46 : 0 });
      // With a tablet at the end of the desk, the headset hangs on top of the tower or stands further back.
      if (own.tablet && isTower)
        headset(k, lit, { x: -side * (w / 2 - 0.13), y: y + (own.computer === 'proPc' ? 0.5 : 0.42), color });
      else headset(k, lit, { x: free * (w / 2 - 0.12), y, z: own.tablet ? -0.14 : 0.03, color });
    });
  else if (own.screen)
    slot('keys', k => {
      if (stacked) return mouse(k, k, { x: side * 0.33, y, color });
      k.box(0.4, 0.014, 0.13, x, y, 0.15, color || INK2, FLAT).ball(
        0.058,
        0.035,
        0.09,
        x + side * 0.28,
        y + 0.014,
        0.15,
        color || INK2,
        { seg: 8 },
      );
    });
  if (own.tablet)
    slot('tablet', (k, lit, panes) =>
      leaning(k, panes, {
        x: free * (w / 2 - 0.13),
        y,
        z: isTower ? 0.02 : 0.1,
        w: 0.21,
        h: 0.155,
        turn: -free * 0.4,
        color: color || INK,
        part: [0.3, 0.1, 0.95, 0.95],
      }),
    );
  if (own.phone)
    slot('phone', (k, lit, panes) =>
      leaning(k, panes, {
        x: isTower ? -side * (w / 2 - 0.3) : free * (w / 2 - 0.3),
        y,
        z: isTower ? 0.13 : 0.02,
        w: 0.07,
        h: 0.14,
        turn: isTower ? side * 0.4 : -free * 0.3,
        color: color || INK,
        part: [0.34, 0, 0.58, 1],
      }),
    );
  if (own.lights) slot('lights', (k, lit) => lamps(k, lit, { y, w, back, comb }));
  // Its light falls on the wall, the desk and the floor. The screens give a little of their own.
  const mine = [];
  if (own.lights)
    mine.push([0, y + 0.5, back + 0.006, w * 0.95, 1.05, 0, 0.62], [0, 0.02, 0.35, w * 0.85, 0.85, 1, 0.5]);
  if (own.lights || own.keys || isTower) mine.push([0, y + 0.004, 0, w / 2, d / 2, 1, own.lights ? 0.45 : 0.25]);
  if (mine.length) group.add(haze(mine, air));
  if (gear) group.add(haze([[x, y + 0.007, 0.1, w * 0.42, d * 0.4, 1, 0.4]], shine));
  shine.color.set(0x9fc4ff);

  let bulb = null;
  if (own.lights && !low) {
    bulb = new THREE.PointLight(0xffffff, 0, 3.4, 1.6);
    bulb.position.set(0, y + 0.75, 0.25);
    group.add(bulb);
  }
  group.traverse(m => {
    if (m.isMesh) m.userData.own = true; // world.js gives its memory back when the room changes
  });

  const glow = new THREE.Color(),
    white = new THREE.Color(1, 1, 1);
  let time = 0,
    next = 0,
    popped = null;
  return {
    own, // the colour and the picture on the screens can change while you look at it
    group,
    // The thing you just bought grows onto the desk.
    pop(name) {
      popped = slots[name] && { g: slots[name], t: 0 };
      popped?.g.scale.setScalar(0.001);
    },
    tick(dt, dark, data) {
      time += dt;
      if (own.glow === 'all') glow.setHSL((time * 0.05) % 1, 0.95, 0.55);
      else glow.setHex(GLOWS[own.glow] ?? GLOWS.blue).multiplyScalar(0.9 + 0.1 * Math.sin(time * 1.6));
      led.color.copy(glow).lerp(white, 0.08);
      air.color.copy(glow).multiplyScalar(0.16 + 0.34 * dark);
      shine.opacity = 0.2 + 0.5 * dark;
      if (bulb) {
        bulb.color.copy(glow);
        bulb.intensity = 0.3 + 1.9 * dark;
      }
      for (const f of fans) f.blades.rotation.z -= dt * 7;
      if (popped) {
        const t = (popped.t = Math.min(1, popped.t + dt * 1.6));
        popped.g.scale.setScalar(1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2); // a little too big, then right
        if (t === 1) popped = null;
      }
      if (screen && time >= next) {
        next = time + (low ? 0.25 : 0.1);
        screen.paint(own.show, time, data);
      }
    },
  };
}
