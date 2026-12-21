// A few extra pieces the art set does not have: kitchen counter, phone table, plain coffee pot, small TV.
import * as THREE from 'three';
const mats = {}, M = c => (mats[c] ||= new THREE.MeshLambertMaterial({ color: c }));
const G = parts => { const g = new THREE.Group(); for (const [w, h, d, c, x = 0, y = 0, z = 0, ry = 0] of parts) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y + h / 2, z); m.rotation.y = ry; g.add(m); } return g; };
const W = 0xf4efe6, D = 0x2a2f3a, WOOD = 0xb9793f, TEAL = 0x2f8f8b, RED = 0xe5533d, YEL = 0xf2b134;
const P = {
  kitchen: () => G([[1.6, .86, .6, W], [1.66, .05, .64, D, 0, .86], [.5, .01, .42, 0x111418, -.4, .91], [.14, .01, .14, RED, -.5, .92, .05], [.45, .02, .35, 0xb9c4cc, .42, .91], [.04, .25, .04, 0xb9c4cc, .42, .92, -.2], [.02, .5, .02, D, 0, .2, .31], [.26, .14, .26, RED, -.3, .92, -.08]]),
  coffee: () => G([[.7, .85, .5, WOOD], [.3, .1, .28, D, 0, .85], [.2, .2, .2, 0x5b3a22, 0, .95], [.3, .3, .06, D, 0, .95, -.12]]),
  arcade: () => G([[1.1, .45, .4, WOOD], [1, .6, .06, D, 0, .55], [.92, .52, .01, 0x8f6fe0, 0, .59, .035], [.3, .07, .2, W, -.3, .45, .08]]),
  phone: () => G([[.5, .7, .45, WOOD], [.3, .08, .22, RED, 0, .7], [.36, .06, .08, D, 0, .79]]),
  boxes: () => G([[.6, .45, .5, 0xc99a62], [.45, .35, .4, 0xd9ad78, .05, .45, 0, .3]]),
};
export const makeBasic = n => P[n]?.();
