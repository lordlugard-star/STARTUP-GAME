// The okada ride: three lanes, your motorbike and everything that stands in its way.
// The same ride is a game at the game house and paid work from the Jobs app.
import * as THREE from 'three';
import { makeProp, makePerson } from '../props.js';
import { THEME } from '../town.js';
import { knock } from './audio.js';
import { g } from './state.js';

const LANE = 1.7,
  FAR = 62,
  START = 9, // metres a second
  FASTEST = 30;
const mat = color => new THREE.MeshLambertMaterial({ color });
const build = parts => {
  const o = new THREE.Group();
  for (const [w, h, d, c, x, y, z] of parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y + h / 2, z);
    o.add(m);
  }
  return o;
};
const car = c => () =>
  build([
    [1.25, 0.5, 2.6, c, 0, 0.25, 0],
    [1.1, 0.45, 1.3, 0x22303a, 0, 0.75, -0.1],
    [1.14, 0.08, 1.2, c, 0, 1.2, -0.1],
    ...[-0.55, 0.55].flatMap(x => [-0.8, 0.8].map(z => [0.2, 0.5, 0.5, 0x15191d, x, 0, z])),
    [0.25, 0.14, 0.04, 0xffe45c, -0.4, 0.45, 1.31],
    [0.25, 0.14, 0.04, 0xffe45c, 0.4, 0.45, 1.31],
  ]);
const THINGS = {
  taxi: car(0xffc83d),
  car: car(0x3b62c4),
  goat: () =>
    build([
      [0.35, 0.4, 0.8, 0xf4efe6, 0, 0.35, 0],
      [0.25, 0.3, 0.3, 0xe0d6c2, 0, 0.7, 0.45],
      ...[-0.1, 0.1].map(x => [0.05, 0.2, 0.05, 0x5a4a3a, x, 1, 0.42]),
      ...[-0.12, 0.12].flatMap(x => [-0.28, 0.28].map(z => [0.08, 0.35, 0.08, 0xb8a98c, x, 0, z])),
    ]),
  hole: () => {
    const o = new THREE.Group(),
      a = new THREE.Mesh(new THREE.CircleGeometry(0.62, 14).rotateX(-Math.PI / 2), mat(0x6b5a48)),
      b = new THREE.Mesh(new THREE.CircleGeometry(0.48, 14).rotateX(-Math.PI / 2), mat(0x241c18));
    a.position.y = 0.02;
    b.position.y = 0.03;
    o.add(a, b);
    return o;
  },
  coin: () => {
    const o = new THREE.Group(),
      m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.07, 18).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffc83d }),
      );
    m.position.y = 0.75;
    o.add(m);
    return o;
  },
};
const BAD = ['taxi', 'hole', 'goat', 'car', 'hole'];

// done(metres) after the crash. Each coin adds 20 metres. el: where the buttons go.
export function openRide(el, best, done) {
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
  scene.background = new THREE.Color(0x9fdcf0);
  scene.fog = new THREE.Fog(0x9fdcf0, 34, FAR);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfae84, 2.1));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.9);
  sun.position.set(-6, 12, 6);
  scene.add(sun);
  const flat = (w, d, c, x, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat(c));
    m.position.set(x, y, -d / 2 + 12);
    scene.add(m);
  };
  flat(120, 120, 0xd9b98a, 0, -0.03);
  flat(3 * LANE + 0.6, 120, 0x5d5148, 0, 0);
  // things beside the road, moved to the front again when you have passed them
  const passing = [];
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1,
      c = THEME.skyline[i % 6],
      h = 2.2 + ((i * 7) % 5) * 0.4,
      m =
        i % 5 === 4
          ? build([
              [0.3, 1.8, 0.3, 0x8a5a34, 0, 0, 0],
              [1.6, 1.4, 1.6, 0x3f9a56, 0, 1.6, 0],
            ])
          : build([
              [3.4, h, 3.4, c, 0, 0, 0],
              [3.9, 0.16, 3.9, i % 3 ? 0x9aa3a8 : 0xa5583f, 0, h, 0],
              [0.05, 1.5, 0.8, 0x5a3622, -side * 1.72, 0, 0.6],
              [0.05, 0.6, 0.8, 0xbfe6ff, -side * 1.72, 1, -0.8],
            ]);
    m.position.set(side * (5.6 + (i % 3) * 0.5), 0, 8 - i * 3.2);
    scene.add(m);
    passing.push([m, 70.4]);
  }
  for (let i = 0; i < 24; i++)
    for (const x of [-LANE / 2, LANE / 2]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 1.3).rotateX(-Math.PI / 2), mat(0xf4efe6));
      m.position.set(x, 0.012, 8 - i * 3);
      scene.add(m);
      passing.push([m, 72]);
    }
  // you, on the bike
  const bike = new THREE.Group(),
    moto = makeProp('moto'),
    me = makePerson(g.sim.s.look);
  moto.rotation.y = Math.PI / 2;
  me.group.rotation.y = Math.PI;
  me.group.position.set(0, 0.28, 0.2);
  me.person.play('type', {});
  bike.add(moto, me.group);
  scene.add(bike);

  el.innerHTML = `<div class="ride-top"><p><b class="metres">0 m</b><small>Best ${best} m</small></p><p class="call">Tap left or right to change lane</p></div>
    <button class="lane l" aria-label="Left"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="lane r" aria-label="Right"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  const metres = el.querySelector('.metres'),
    call = el.querySelector('.call');
  let lane = 0,
    way = 0,
    extra = 0,
    speed = START,
    gap = 18,
    over = 0,
    size = '',
    free = 0;
  const things = [];
  const steer = d => {
    if (!over) lane = Math.max(-1, Math.min(1, lane + d));
  };
  const key = e => {
    if (e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') steer(-1);
    if (e.key === 'ArrowRight' || e.key === 'd') steer(1);
  };
  addEventListener('keydown', key);
  el.onpointerdown = e => {
    steer(e.clientX < el.clientWidth / 2 ? -1 : 1);
    e.preventDefault();
  };
  // One row of things. One lane always stays open, next to the lane that was open before.
  const row = () => {
    const open = Math.max(-1, Math.min(1, free + [-1, 0, 1][Math.floor(Math.random() * 3)])),
      lanes = [-1, 0, 1].filter(l => l !== open),
      n = Math.random() < Math.min(0.75, 0.25 + way / 1500) ? 2 : 1;
    if (n === 1) lanes.splice(Math.floor(Math.random() * 2), 1);
    for (const l of lanes) add(BAD[Math.floor(Math.random() * BAD.length)], l);
    if (Math.random() < 0.6) add('coin', open);
    free = open;
  };
  const add = (kind, l) => {
    const m = THINGS[kind]();
    m.position.set(l * LANE, 0, -FAR);
    scene.add(m);
    things.push({ kind, l, m });
  };
  const drop = t => {
    scene.remove(t.m);
    t.m.traverse(m => m.geometry?.dispose());
  };
  function tick(dt) {
    if (size !== el.clientWidth + 'x' + el.clientHeight) {
      size = el.clientWidth + 'x' + el.clientHeight;
      cam.aspect = el.clientWidth / (el.clientHeight || 1);
      const tall = cam.aspect < 1;
      cam.fov = tall ? 62 : 48;
      cam.position.set(0, tall ? 4.6 : 3.7, tall ? 6.6 : 6);
      cam.lookAt(0, 0.6, tall ? -5 : -6);
      cam.updateProjectionMatrix();
    }
    me.person.update(dt);
    if (over) {
      over += dt;
      bike.rotation.z = Math.min(1.35, bike.rotation.z + dt * 5);
      if (over > 1.5) {
        over = -Infinity;
        done(Math.floor(way) + extra);
      }
      return;
    }
    speed = Math.min(FASTEST, START + way / 65);
    const go = speed * dt;
    way += go;
    metres.textContent = `${Math.floor(way) + extra} m`;
    if (way > 60 && call.textContent) call.textContent = '';
    const x = lane * LANE,
      side = x - bike.position.x;
    bike.position.x += side * Math.min(1, dt * 11);
    bike.rotation.z = -side * 0.22;
    bike.position.y = Math.abs(Math.sin(way * 1.3)) * 0.03;
    for (const [m, loop] of passing) {
      m.position.z += go;
      if (m.position.z > 11) m.position.z -= loop;
    }
    if ((gap -= go) < 0) {
      row();
      gap = 8 + speed * 0.44;
    }
    for (const t of [...things]) {
      t.m.position.z += go * (t.kind === 'taxi' || t.kind === 'car' ? 1.1 : 1);
      if (t.kind === 'coin') t.m.rotation.y += dt * 4;
      const near = Math.abs(t.m.position.z - 0.1) < (t.kind === 'taxi' || t.kind === 'car' ? 1.9 : 0.75),
        same = Math.abs(t.m.position.x - bike.position.x) < 0.85;
      if (near && same) {
        if (t.kind !== 'coin') {
          over = 0.01;
          knock('pocket', 1);
          call.textContent = {
            hole: 'A pothole!',
            goat: 'The goat did not move.',
            taxi: 'The taxi did not see you.',
            car: 'That car has a new scratch.',
          }[t.kind];
          return;
        }
        extra += 20;
        knock('coin', 1);
      }
      if ((near && same) || t.m.position.z > 9) {
        drop(t);
        things.splice(things.indexOf(t), 1);
      }
    }
  }
  return {
    scene,
    cam,
    tick,
    steer, // these three are for testing
    lane: () => lane,
    things,
    end() {
      removeEventListener('keydown', key);
      el.onpointerdown = null;
      me.person.dispose();
      scene.traverse(m => m.geometry?.dispose());
    },
  };
}
