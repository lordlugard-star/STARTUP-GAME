// Prints the stickers on one sheet, and puts them on the things of your setup.
import * as THREE from 'three';
import { STICKERS, cut } from './stickers.js';

const COLS = 6,
  ROWS = STICKERS.length / COLS,
  CELL = 128;
let sheet;
function print() {
  const canvas = document.createElement('canvas'),
    pic = document.createElement('img');
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  pic.onload = () => {
    canvas.getContext('2d').drawImage(pic, 0, 0, canvas.width, canvas.height);
    map.needsUpdate = true;
  };
  const all = STICKERS.map(
    (id, i) => `<g transform="translate(${(i % COLS) * 76 + 6} ${Math.floor(i / COLS) * 76 + 6})">${cut(id)}</g>`,
  );
  pic.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${COLS * 76} ${ROWS * 76}">${all.join('')}</svg>`)}`;
  return map;
}
// Puts stickers on the places in spots: { at: [x, y, z], turn: [x, y, z], size }. A sticker looks to its own +z.
export function decals(ids, spots) {
  const pos = [],
    uv = [],
    nor = [],
    q = new THREE.Quaternion(),
    v = new THREE.Vector3();
  ids.slice(0, spots.length).forEach((id, i) => {
    const n = STICKERS.indexOf(id),
      { at, turn, size } = spots[i];
    if (n < 0) return;
    q.setFromEuler(new THREE.Euler(...turn, 'YXZ'));
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      v.set((a - 0.5) * size, (b - 0.5) * size, 0).applyQuaternion(q);
      pos.push(at[0] + v.x, at[1] + v.y, at[2] + v.z);
      v.set(0, 0, 1).applyQuaternion(q);
      nor.push(v.x, v.y, v.z);
      uv.push(((n % COLS) + a) / COLS, 1 - (Math.floor(n / COLS) + 1 - b) / ROWS);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return new THREE.Mesh(
    g,
    new THREE.MeshLambertMaterial({
      map: (sheet ||= print()),
      alphaTest: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
}
