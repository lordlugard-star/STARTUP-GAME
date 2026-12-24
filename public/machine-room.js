// The room around your machines: a raised floor with air holes, cable trays, white strip lights, and for the shop a row
// of dark racks behind. See ui/machines.js for what happens in it.
import * as THREE from 'three';
import { addItems } from './art/art.js';
import { metal } from './machine-models.js';

let Kit;
addItems(tools => {
  Kit = tools.Kit;
  return {};
});

const TILE = 0.6;
function floorPicture() {
  const c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = c.height = 512;
  for (let i = 0; i < 16; i++) {
    const u = (i % 4) * 128,
      v = Math.floor(i / 4) * 128,
      s = 116 + ((i * 7) % 5) * 3;
    x.fillStyle = `rgb(${s},${s + 4},${s + 10})`;
    x.fillRect(u, v, 128, 128);
    x.strokeStyle = '#3d424c';
    x.lineWidth = 3;
    x.strokeRect(u, v, 128, 128);
    if (i % 5 !== 2) continue;
    // Cold air comes up here.
    x.fillStyle = '#23262d';
    for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) x.fillRect(u + 14 + a * 11.5, v + 14 + b * 11.5, 7, 7);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.anisotropy = 4;
  return t;
}
// What shiny metal reflects: a dark room with long lamps.
function reflections(renderer) {
  const s = new THREE.Scene(),
    box = (w, h, d, x, y, z, color) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      );
      m.position.set(x, y, z);
      s.add(m);
    };
  box(12, 6, 12, 0, 0, 0, 0x2a2f38);
  for (const x of [-3, 0, 3]) box(0.7, 0.1, 9, x, 2.8, 0, 0xffffff);
  box(0.1, 3, 5, -5.8, 0.5, 2, 0xcfe0ff);
  box(5, 3, 0.1, 1, 0.5, 5.8, 0x9fb4d0);
  const gen = new THREE.PMREMGenerator(renderer),
    target = gen.fromScene(s, 0.03);
  gen.dispose();
  s.traverse(m => (m.geometry?.dispose(), m.material?.dispose()));
  return target;
}

// Puts the room into the scene. Returns how to take it away again.
export function machineRoom(scene, renderer, { low, shop }) {
  const group = new THREE.Group(),
    k = new Kit(),
    floor = new THREE.Mesh(
      new THREE.PlaneGeometry(TILE * 20, TILE * 20).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: floorPicture(), roughness: 0.5, metalness: 0.1 }),
    ),
    lamps = new THREE.MeshBasicMaterial({ color: 0xf4f8ff }),
    W = 18,
    BACK = -3.2,
    TOP = 3;
  scene.background = new THREE.Color(0x14171d);
  scene.fog = new THREE.Fog(0x14171d, 6, 12);
  // The wall behind, in panels.
  for (let i = 0; i < 20; i++)
    k.box(0.89, TOP, 0.05, (i - 9.5) * 0.9, 0, BACK, i % 2 ? '#6d747f' : '#717883', { r: 0 });
  k.box(W, 0.1, 0.03, 0, 0, BACK + 0.03, '#30343c', { r: 0 }).box(W, 0.05, 8, 0, TOP, BACK + 4, '#3b4049', { r: 0 });
  // The tray under the ceiling with all the cables.
  const y = 2.52,
    z = -1.7;
  for (const s of [-1, 1]) k.box(W, 0.07, 0.015, 0, y, z + s * 0.2, '#c79a3c', { r: 0 });
  for (let i = 0; i < 60; i++) k.box(0.02, 0.012, 0.4, (i - 29.5) * 0.3, y, z, '#c79a3c', { r: 0 });
  for (let i = 0; i < 9; i++)
    k.rod(
      [-W / 2, y + 0.03 + (i % 3) * 0.013, z - 0.15 + i * 0.037],
      [W / 2, y + 0.03 + ((i + 1) % 3) * 0.013, z - 0.14 + i * 0.035],
      0.011,
      ['#2f6fd0', '#1a1c22', '#2f6fd0', '#d8dbe2'][i % 4],
      5,
    );
  for (let i = 0; i < 5; i++) k.rod([(i - 2) * 2, y, z + 0.2], [(i - 2) * 2, TOP, z + 0.2], 0.006, '#aeb5c0', 4);
  if (shop)
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.66;
      k.box(0.64, 2.05, 0.7, x, 0, BACK + 0.45, '#1b1d23', { r: 0.004 }).box(
        0.5,
        1.88,
        0.01,
        x,
        0.08,
        BACK + 0.8,
        '#0e0f13',
        { r: 0 },
      );
      for (let n = 0; n < 20; n++) k.box(0.48, 0.004, 0.012, x, 0.12 + n * 0.092, BACK + 0.8, '#2c3038', { r: 0 });
    }
  else
    k.box(0.5, 0.34, 0.12, 2.5, 1.2, BACK + 0.08, '#c5cad2', { r: 0.01 }).box(
      0.03,
      1.4,
      0.03,
      2.5,
      1.54,
      BACK + 0.05,
      '#aeb5c0',
      { r: 0 },
    ); // the fuse box
  group.add(floor, k.mesh(metal, false));
  const strips = new Kit();
  for (const x of [-2.2, 0, 2.2]) strips.box(0.16, 0.03, 5.5, x, TOP - 0.03, 0, '#ffffff', { r: 0 });
  group.add(strips.mesh(lamps, false));
  // Small lights of the racks in the back. They do not blink one by one, that is only for the near ones.
  if (shop) {
    const P = [];
    for (let i = 0; i < 260; i++)
      P.push(((i % 9) - 4) * 0.66 + 0.1 + (i % 5) * 0.024, 0.15 + Math.floor(Math.random() * 20) * 0.092, BACK + 0.82);
    const far = new THREE.BufferGeometry();
    far.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    group.add(new THREE.Points(far, new THREE.PointsMaterial({ color: 0x46f59a, size: 0.014 })));
  }
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(1.5, 4, 4);
  scene.add(group, key, new THREE.HemisphereLight(0xf2f6ff, 0x59606c, low ? 1.7 : 1.1));
  const shine = low ? null : reflections(renderer);
  if (shine) scene.environment = shine.texture;
  return () => {
    group.traverse(m => {
      m.geometry?.dispose();
      if (m.material && m.material !== metal) (m.material.map?.dispose(), m.material.dispose());
    });
    shine?.dispose();
  };
}
