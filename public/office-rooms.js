// The inside of the offices that you can rent, one for each entry in WORKPLACES (workplaces.js). They are rooms like the
// ones in interiors.js. desks: one for each person in your team, in the order in which they came. The thing called 'desk'
// is yours: you can work there as at home.

export const OFFICE_ROOMS = {
  small: {
    w: 8,
    d: 5.7,
    floor: 0xd8c3a0,
    tile: 0xc9b18a,
    wall: 0xf0d9a8,
    band: 0x2f7f79,
    trim: 0x1f5a56,
    windows: 1,
    hang: [
      ['hallClock', 7.05, 2.2],
      ['frame', 4.4, 1.6, 'left'],
    ],
    signs: [['{board}', 3, 2.1, { w: 2.6, h: 0.5, ink: '#1f5a56' }]],
    lamps: [['ceilingFan', 3.5, 2.9]],
    items: [
      ['desk', 7.05, 0.75, 0],
      ['coffee', 0.55, 2.9, 1],
      ['boxes', 7.3, 4.8, 0],
      ['bookshelf', 5.6, 0.35, 0],
      ['rug', 6.5, 3.4, 0],
      ['plant', 0.6, 0.6, 0],
    ],
    desks: [
      [2, 0.75, 0],
      [3.9, 0.75, 0],
      [2.7, 3, 0],
      [4.6, 3, 0],
    ],
  },
  floor: {
    // Launch hall, a baked room like the game house in interiors.js. desks and chairs are seats that the file shows.
    w: 17,
    d: 10,
    baked: 'launch',
    air: [0xd3dfe8, 0x1c1730],
    doorX: 6,
    view: [8.3, 0.8, 5.2, 18.6],
    signs: [['{board}', 7.3, 3.5, { w: 3.4, h: 0.4, ink: '#ffd873', lit: true, out: 0.45 }]],
    items: [],
    solids: [
      [0, 0, 4.4, 5.6, 1.6], // the steps
      [5.2, 0, 9.4, 0.5, 3.9], // under the screen
      [1.35, 6.25, 4.85, 9.75, 2.4], // the round meeting room
      [7.3, 4.25, 10.55, 5.75, 1.1], // the desks of the team
      [7.3, 7.15, 10.55, 8.65, 1.1],
      [11.55, 7.1, 12.45, 8.9, 1.2, 'desk'],
      [10.9, 3.4, 13.5, 6.3, 2.6], // the slide
      [14.1, 3.4, 14.3, 3.6, 2.6],
      [16.7, 3.4, 16.9, 3.6, 2.6],
      [11.7, 0, 15.3, 1.4, 2.2], // phone booths
      [15.4, 0.2, 17, 1, 1.4, 'coffee'],
      [13.8, 5.7, 14.8, 6.7, 0.8],
      [14.4, 7, 15.4, 8, 0.5],
      [15.8, 6.2, 17, 8.8, 0.8],
      [15.8, 4.8, 16.6, 5.6, 2.5],
      [16, 8.9, 16.8, 9.6, 2],
      [0.2, 9.1, 1, 9.9, 1.5],
    ],
    chairs: { desk: [12.72, 8, 3] },
    desks: [5, 7.9].flatMap(z =>
      [8.1, 9.75].flatMap(x => [
        [x, z - 1.03, 0],
        [x, z + 1.03, 2],
      ]),
    ),
  },
  top: {
    // Founders floor, a baked room too: a long row of ten desks, and four more near the coffee.
    w: 18,
    d: 10,
    baked: 'founders',
    air: [0xdccfca, 0x1c1628],
    doorX: 5.2,
    view: [9, 0.3, 5.2, 19.6],
    signs: [['{board}', 16.1, 2.4, { w: 3, h: 0.6, ink: '#ffd873', lit: true }]],
    items: [],
    solids: [
      [1.3, 1.35, 4.1, 2.85, 1.2, 'desk'],
      [1.6, 3, 2.45, 3.8, 0.8], // who comes to see you sits here
      [2.95, 3, 3.8, 3.8, 0.8],
      [5.25, 0, 5.35, 5.2, 2.6], // a wall of glass
      [5.4, 1.2, 10.1, 4.2, 1.1], // the long table
      [10.7, 0, 14.3, 0.5, 3],
      [16.1, 0, 18, 0.75, 1.4, 'coffee'],
      [6.5, 6.55, 14.7, 8.05, 1.1], // the desks of the team
      [15.35, 2.75, 16.85, 6.05, 1.1],
      [0.2, 5, 1.3, 7.8, 0.8],
      [0.3, 4.4, 0.7, 4.8, 2],
      [1.7, 5.8, 2.9, 7, 0.5],
      [3.35, 5.35, 4.25, 6.25, 0.8],
      [3.15, 6.85, 4.05, 7.75, 0.8],
      [9.5, 0.5, 10.3, 1.3, 2.9],
      [5.55, 5.35, 6.25, 6.05, 1.5],
      [0.2, 9, 1, 9.8, 1.6],
    ],
    chairs: { desk: [2.7, 1.05, 0] },
    desks: [
      ...[7.3, 8.95, 10.6, 12.25, 13.9].flatMap(x => [
        [x, 6.26, 0],
        [x, 8.34, 2],
      ]),
      ...[3.58, 5.22].flatMap(z => [
        [15.06, z, 1],
        [17.14, z, 3],
      ]),
    ],
  },
};
// What every room needs that has nobody of its own in it.
for (const o of Object.values(OFFICE_ROOMS)) {
  o.chairs ||= {};
  o.models = { coffee: 'coffee2', ...o.models };
  Object.assign(o, { me: {}, staff: [] });
}
