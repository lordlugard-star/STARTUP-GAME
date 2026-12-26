// The town outside: a giant desk, where every building is a thing that you find on one. The shapes are a file for each area,
// public/places/desk-<area>.bin, see desk.js. Here is what the game knows about it: where the places are, who walks there,
// and where nobody can walk.
import * as THREE from 'three';
import { loadDesk } from './desk.js';

// The colors of the ride in Okada Rush.
export const THEME = { skyline: [0xe9a58c, 0x9cc5c9, 0xf0cf8e, 0xb7b3dc, 0xdfe3e0, 0xd98f7e] };
// Where a home is. Each area is another desk: of a student, of a founder, of a boss.
export const AREAS = { quartier: { name: 'the quartier' }, centre: { name: 'the centre' }, gra: { name: 'the GRA' } };
// x is the middle of the building, w and h its size. Fronts face the street. tag: how high its name stands.
// What you can do there is in ACTIONS in sim.js.
export const PLACES = {
  bank: { label: 'Investor house', x: -26, w: 8, h: 12 }, // a calculator
  gear: { label: 'Gear shop', x: -36, w: 8, h: 8.8 }, // a computer case with headphones
  school: { label: 'School', x: -16.5, w: 9, h: 11.5 }, // books and a graduation cap
  cafe: { label: 'Corner café', x: -6.8, w: 8, h: 7.2 }, // a mug
  hub: { label: 'Founders hub', x: 21.5, w: 8, h: 17 }, // a pencil cup
  chantier: { label: 'Chantier', x: 31, w: 8, h: 8.5 }, // toy bricks
  gamehouse: { label: 'Game house', x: 51.5, w: 9, h: 10 }, // a game console
  office: { label: 'Offices', x: 41, w: 8, h: 12 }, // a cabinet with drawers
  agent: { label: 'House agent', x: 61.5, w: 7.5, h: 8 }, // a toy house with a big key
  park: { label: 'Park', bench: [7, 23.2] },
};
export const PEOPLE = [
  // These are the people you sell to. Their words are in story.js.
  {
    name: 'Ma Solange',
    shirt: 0xe8492f,
    trousers: 0x8a4fbf,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'bun',
    top: 'jumper',
    build: 'broad',
  },
  {
    name: 'Chef Talla',
    shirt: 0xffc83d,
    trousers: 0x4b3b32,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'fade',
    beard: true,
    top: 'shirt',
  },
  { name: 'Junior', shirt: 0x3b62c4, skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'afro', top: 'tee', build: 'slim' },
  {
    name: 'Kevin',
    shirt: 0x13807b,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'locs',
    top: 'hoodie',
    glasses: 0x22303a,
  },
  {
    name: 'Tantine Rose',
    shirt: 0xf08fb0,
    trousers: 0xe8492f,
    skin: 0x4a2c1a,
    hair: 0x1d1512,
    hairStyle: 'hijab',
    build: 'broad',
  },
  { name: 'Grace', shirt: 0xf4efe6, skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'bob', top: 'blazer', under: 0x13807b },
];
export const BOUNDS = { x0: -42, x1: 67, z0: -4, z1: 35 };
export const FRONT = 10.2;
const FACADE = 9.4, // where the buildings begin
  DEEP = 7.4,
  TAG = 7.6, // the names stand no higher than this, so that you see them from the street
  ENDS = [-61, 84]; // where a car turns up and where it is gone

// What you walk around, as x0, z0, x1, z1. The things themselves are in the file.
const around = (x, z, r, d = r) => [x - r, z - d, x + r, z + d];
const BENCHES = [0, 7, 13, 18.4];
const BLOCKS = [
  [-21.9, 25.8, -6.1, 33.2], // the phone, which is the pond
  [20.1, 25.1, 23.9, 28.9], // the globe
  around(16, 11.2, 0.3), // the post box
  around(-9.4, 11.1, 0.5), // the tables of the café
  around(-4.4, 11.1, 0.5),
  ...BENCHES.map(x => around(x, 23.2, 0.9, 0.32)),
  ...[
    [-26.4, 30.6],
    [-24, 34.4],
    [-5.4, 34],
    [21, 34],
    [28.6, 30],
    [33, 34],
    [37, 28.6],
    [-28.4, 26.6],
    [40.6, 33.6],
  ].map(([x, z]) => around(x, z, 0.65)), // trees
];
for (let x = -38; x < 66; x += 8.5) for (const z of [12.6, 18.8]) BLOCKS.push(around(x, z, 0.16)); // lamps

function findPlaces() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    places = {};
  for (const [id, { label, x, w, h }] of Object.entries(PLACES))
    if (w)
      places[id] = {
        id,
        label,
        x,
        z: FACADE,
        top: Math.min(h, TAG),
        spot: V(x, 0, 10.9),
        foot: new THREE.Box3(V(x - w / 2, 0, FACADE - DEEP), V(x + w / 2, h, FACADE + 0.6)),
      };
  const { label, bench } = PLACES.park,
    [x, z] = bench;
  places.park = {
    id: 'park',
    label,
    x,
    z,
    top: 1.6,
    spot: V(x, 0, z + 0.75),
    rest: V(x + 0.3, 0, z + 0.02),
    turn: 0,
    foot: new THREE.Box3(V(x - 0.9, 0, z - 0.4), V(x + 0.9, 1, z + 0.4)),
  };
  return places;
}

// campus: the name and the colors of your university.
export function buildTown(low, area = 'centre', campus) {
  const desk = loadDesk(`desk-${area}`, { low, campus });
  // The cars stop for people. They come out of the roll of tape at one end.
  const cars = [];
  desk.ready.then(({ cars: shapes }) =>
    shapes.slice(0, low ? 2 : 3).forEach((m, i) => {
      const dir = i % 2 ? -1 : 1;
      m.position.set(-30 + i * 27, 0, dir > 0 ? 17 : 14.4);
      m.rotation.y = dir > 0 ? 0 : Math.PI;
      cars.push({ m, dir, v: 4 + i * 0.7 });
    }),
  );
  return {
    ...desk,
    blocks: BLOCKS,
    places: findPlaces(),
    update(dt, people) {
      for (const c of cars) {
        const p = c.m.position,
          ahead = people.some(q => {
            const dx = (q.x - p.x) * c.dir;
            return dx > 0 && dx < 3.4 && Math.abs(q.z - p.z) < 1.3;
          });
        if (!ahead) p.x += c.v * c.dir * dt;
        const [from, to] = c.dir > 0 ? ENDS : [ENDS[1], ENDS[0]];
        if ((p.x - to) * c.dir > 0) p.x = from;
      }
      desk.tick(dt);
    },
    // Somewhere for a passer-by to stroll to
    stroll: () =>
      Math.random() < 0.7
        ? { x: -27 + Math.random() * 64, z: Math.random() < 0.5 ? 11.7 : 19.8 }
        : { x: -8 + Math.random() * 26, z: 24.2 + Math.random() },
  };
}
