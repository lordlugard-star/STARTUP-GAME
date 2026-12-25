// The inside of the offices that you can rent, one for each entry in WORKPLACES (workplaces.js). They are rooms like the
// ones in interiors.js. desks: one for each person in your team, in the order in which they came. The thing called 'desk'
// is yours: you can work there as at home.
const pod = (xs, z) => [...xs.map(x => [x, z, 2]), ...xs.map(x => [x, z + 0.65, 0])]; // two rows, face to face

const around = (x, z) =>
  Object.fromEntries(
    [-1, 0, 1].flatMap(i => [
      [`n${i}`, [x + i * 0.95, z - 1, 0]],
      [`s${i}`, [x + i * 0.95, z + 1, 2]],
    ]),
  ); // six chairs at the big table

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
    w: 16,
    d: 9.8,
    floor: 0xe6e8e6,
    tile: 0xd6dbda,
    wall: 0x1f4a5c,
    band: 0x163745,
    trim: 0xf2b134,
    look: 'marble',
    windows: 3,
    back: [5.2, 7.4, 9.6],
    hang: [['chart', 11.9, 1.4]],
    signs: [['{board}', 2.4, 1.9, { w: 3.2, h: 0.7, ink: '#ffd873', lit: true }]],
    lamps: [
      ['lamp1', 11.6, 7.2],
      ['lamp1', 13, 7.2],
    ],
    light: [
      [12.3, 7.2, 2.2, 0xffd98a, 0.2],
      [2.4, 1.4, 1.6, 0xffd23f, 0.16],
    ],
    items: [
      ['desk', 14.4, 0.8, 0],
      ['meeting', 12.3, 7.2, 0],
      ['whiteboard', 9.6, 0.4, 0],
      ['coffee', 0.55, 4.4, 1],
      ['pingpong', 12.6, 3.7, 0],
      ['beanbag', 1.2, 6.2, 1],
      ['beanbag2', 1.3, 7.2, 1],
      ['sofa', 8.8, 8.9, 2],
      ['plant', 0.6, 0.6, 0],
      ['plant', 15.4, 9.1, 0],
      ['plant', 10.4, 9.1, 0],
    ],
    chairs: around(12.3, 7.2),
    models: { staffdesk: 'desk2', chair: 'darkChair' },
    desks: [...pod([3.6, 4.95, 6.3, 7.65], 2.7), ...pod([3.6, 4.95, 6.3], 6)],
  },
};
// What every room needs that has nobody of its own in it.
for (const o of Object.values(OFFICE_ROOMS)) {
  o.chairs ||= {};
  o.models = { coffee: 'coffee2', ...o.models };
  Object.assign(o, { me: {}, staff: [] });
}
