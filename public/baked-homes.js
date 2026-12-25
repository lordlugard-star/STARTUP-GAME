// Homes that are a file, like the rooms in interiors.js. Their walls and furniture are in public/places/<name>.bin, and
// each fills the whole plot, back to z = -4. What you use or buy is still a thing of its own, such as the desk.
// ghosts: things that the file already shows. Ours is there only to say where you lie or stand.
const PI = Math.PI;
// Something round that you walk around, as a row of small solids. [x, z] is its middle, r how far out, from a0 to a1 in
// half turns: 0 is the front, 0.5 the right side, 1 the back.
const curve = ([x, z], r, a0, a1, half = 0.2, tall = 1, tap) => {
  const n = Math.ceil(((a1 - a0) * PI * r) / 0.25);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * PI,
      u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r;
    return [u - half, v - half, u + half, v + half, tall, tap];
  });
};
const LIVING = [4.25, 0.35],
  BEDROOM = [11.05, -0.85];

export const dune = {
  // Dune villa: a round living room, a round bedroom, a pool, and a desk under the sky.
  area: 'gra',
  baked: 'dune',
  estate: true,
  air: [0xe9c9a0, 0x3a2f33],
  w: 14,
  d: 10,
  z0: -4,
  view: [7, 0.9, 3, 17.8],
  doorX: 7.2,
  bike: [9.2, 9, 1],
  models: {
    bed: 'kingBed',
    bed2: 'kingBed',
    arcade: 'arcade2',
    phone: 'console',
    desk: 'bossDesk',
    desk2: 'bossDesk',
    staffdesk: 'studioDesk',
    chair: 'darkChair',
    chair2: 'darkChair',
    door: 'woodDoor',
  },
  ghosts: ['bed'],
  items: [
    ['bed', 10.9, -1.75, 0],
    ['desk', 11.4, 4.05, 0],
    ['arcade', 1.35, 2.35, 1],
    ['phone', 8.35, -2.35, 0],
  ],
  deskWall: 0.55,
  art: [[11.85, 2.15, -3.38]],
  desks: [
    [10.3, 6.7, 0],
    [12.4, 6.7, 0],
  ],
  solids: [
    ...curve(LIVING, 4.2, 0.7, 1.86),
    ...curve(LIVING, 3.4, 1.02, 1.5, 0.4),
    ...curve(LIVING, 3, 0.74, 0.87, 0.3),
    [2.2, -1, 3.6, 0, 0.4], // low tables
    [3.4, -0.3, 4.1, 0.4, 0.4],
    [2.45, 0.9, 3.35, 1.8, 0.8],
    [5, -0.55, 6.7, 1.15, 2], // the olive tree
    [3.2, 1.9, 6.2, 4.1, 0.8], // the table
    ...curve(BEDROOM, 2.9, 0.68, 1.34),
    [9.4, -2.7, 9.95, -2, 0.9],
    [11.9, -2.7, 12.4, -2, 0.9],
    [12.2, -0.4, 13.3, 1.1, 0.6], // the bath
    [12.9, -1.7, 13.5, -1.1, 1.4],
    [9.5, 3.2, 13.3, 3.55, 2], // the wall behind your desk
    [9.05, 3.7, 9.65, 4.3, 1.3],
    [1.1, 5.4, 5.9, 8.8, 0.1], // the pool
    [0.4, 5, 1.6, 6.2, 0.5],
    [0.5, 8.7, 6.2, 10, 1],
    [8.3, 8.8, 8.9, 9.4, 1.5],
    [8.2, 9.6, 12.8, 10, 0.5],
    [4.3, -3.6, 5.1, -2.85, 1.9, 'fridge'],
    [6.1, -2.4, 7.2, -1.4, 0.95, 'kitchen'],
    [6.4, -1.7, 7.3, -0.7, 1.4, 'coffee'],
  ],
  bulbs: [
    [4.7, 2.2, 1, 14, 9],
    [11.4, 2.2, 4.6, 8, 7],
  ],
  machines: [
    [9.35, 5.2],
    [13.45, 4.4],
    [13.45, 5.3],
    [13.45, 6.2],
    [13.45, 7.1],
    [13.45, 8],
  ],
};

const PIT = [4.75, 0.35],
  UP = 3.15;
export const penthouse = {
  // Sky penthouse: two floors on top of a tower, with a fire, a pool and a car on the roof. From the street you see the tower.
  area: 'centre',
  baked: 'penthouse',
  tower: 'SKY TOWER',
  estate: true,
  air: [0xb9d3e6, 0x0b0e1f],
  w: 14,
  d: 10,
  z0: -4,
  view: [7, 1.2, 3.2, 18.8],
  doorX: 7.5,
  bike: [6.1, 7.6, 0],
  models: {
    bed: 'kingBed',
    bed2: 'kingBed',
    arcade: 'arcade2',
    phone: 'console',
    desk: 'bossDesk',
    desk2: 'bossDesk',
    staffdesk: 'studioDesk',
    chair: 'darkChair',
    chair2: 'darkChair',
    door: 'liftDoor',
  },
  ghosts: ['bed'],
  items: [
    ['desk', 0.65, 2.9, 1],
    ['arcade', 0.6, -1.5, 1],
    ['phone', 0.35, 0.35, 1],
  ],
  up: {
    y: UP,
    route: [
      [7.85, 0, 4.5],
      [7.85, UP, -0.5],
      [8.9, UP, -1.1],
    ],
    area: [7.35, -4, 14, 0.1],
    items: [['bed', 11.4, -2.75, 0]],
  },
  art: [[9.2, 5.25, -3.94]],
  desks: [
    [9.9, 3.1, 0],
    [11.9, 3.1, 0],
  ],
  solids: [
    ...curve(PIT, 2.3, 0, 2, 0.2, 0.3),
    [PIT[0] - 1.8, PIT[1] - 1.8, PIT[0] + 1.8, PIT[1] + 1.8, 0.3],
    [0.5, -3.5, 1.4, -2.6, 2], // the tree
    [7.3, -0.4, 8.4, 4.2, 2], // the stairs
    [6.6, -3.7, 7.2, -3.1, 1],
    [9.2, -4, 12.8, -3.3, 2],
    [9.3, 0.05, 11.6, 1.05, 0.95, 'kitchen'],
    [11.6, 0.05, 12.5, 1.05, 1.45, 'coffee'],
    [13.05, 0.2, 13.75, 0.9, 1.9, 'fridge'],
    [9.5, 1.05, 10, 1.6, 1],
    [0.3, 6.5, 5.4, 9.7, 0.1], // the pool
    [0.4, 5.2, 4.1, 5.9, 0.5],
    [9.2, 6.7, 13.8, 9.3, 1.1], // the car
    [5.8, 9.1, 6.3, 9.7, 1.3],
    [13.1, 5.5, 13.7, 6, 1.3],
  ],
  bulbs: [
    [4.75, 1.4, 0.4, 12, 8],
    [11, 2.4, 3.4, 9, 7],
  ],
  machines: [
    [9.2, 5.6],
    [13.45, 1.6],
    [13.45, 2.45],
    [13.45, 3.3],
    [13.45, 4.15],
    [13.45, 5],
  ],
};
