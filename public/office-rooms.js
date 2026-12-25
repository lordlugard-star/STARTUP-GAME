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
    w: 13,
    d: 8.4,
    floor: 0xb98352,
    tile: 0xa87444,
    wall: 0xe9e2d2,
    band: 0xc65a35,
    trim: 0x5a3622,
    look: 'wood',
    windows: 2,
    back: [4.6, 6.4],
    hang: [
      ['frame', 5.6, 1.6, 'left'],
      ['chart', 9.1, 1.35],
    ],
    signs: [['{board}', 2.2, 2.05, { w: 2.6, h: 0.6, ink: '#c65a35' }]],
    lamps: [
      ['lamp1', 10.1, 5.9],
      ['lamp1', 11.3, 5.9],
    ],
    light: [[10.7, 5.9, 2, 0xffd98a, 0.18]],
    items: [
      ['desk', 11.6, 0.8, 0],
      ['meeting', 10.7, 5.9, 0],
      ['whiteboard', 7.6, 0.4, 0],
      ['coffee', 0.55, 4.5, 1],
      ['sofa', 4.6, 7.5, 2],
      ['plant', 6.3, 7.7, 0],
      ['plant', 0.6, 0.6, 0],
      ['bookshelf', 2.2, 0.35, 0],
    ],
    chairs: around(10.7, 5.9),
    desks: pod([2.9, 4.25, 5.6, 6.95], 3),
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
