// The inside of each building: its furniture, and the people who belong there and what they do.
// items: [thing, x, z, quarter turns, tap]. Tapping a thing marked tap opens the building's menu.
// look: checker (nothing), wood, marble or carpet. band: a second colour low on the walls. dim: under 1 for a darker room.
// windows: how many on the left wall, back: where they are on the back wall.
// hang: things on the walls, signs: words on the walls, lamps: from above, light: coloured light on the floor. See decorate() in world.js.
// night: what is different for a person on Pitch Night. false: not here then. 'only': here only then.
// chairs and desks are places to sit. me says where you go for each action: a chair, or a spot to stand and what to look at.
import { curve } from './curve.js';

const S = { a: 0x5c3a24, b: 0x8a5a34, c: 0x4a2c1a },
  H = 0x1d1512;
const P = (name, job, shirt, hairStyle, extra) => ({
  name,
  job,
  look: { shirt, skin: S.a, hair: H, hairStyle, trousers: 0x34405c },
  ...extra,
});

// At the investor house on working days, and in front of the stage on Pitch Night.
const INVESTORS = [
  P('Madame Eyenga', 'Investor', 0x2a2f3a, 'bun', {
    seat: 'a',
    open: [8, 19],
    pose: 'type',
    look2: { top: 'blazer', under: 0xf4efe6, glasses: 0x22303a },
    say: ['I do not invest in ideas. I invest in people who sell.', 'What did you learn from your last ten customers?'],
  }),
  P('Mr Oumarou', 'Growth fund', 0x8f3b2c, 'none', {
    seat: 'q',
    open: [9, 18],
    pose: 'talk',
    look2: { top: 'blazer', under: 0xf4efe6, beard: true },
    say: ['Growth is good. Growth with profit is a religion.'],
  }),
  P('Chantal', 'His accountant', 0x13807b, 'bob', {
    seat: 'p',
    open: [9, 18],
    pose: 'type',
    look2: { top: 'blazer', under: 0xffffff },
    say: ['He sees the dream. I see the receipts.'],
  }),
];

// The lecture hall. Three rows of two long desks. Every desk has three places.
// The Circle: the seats of the lecture hall stand in half circles, each row higher than the one in front of it.
const HALL = [6.05, 5.95], // its middle, where the lecturer stands
  seat = (row, n) => {
    const a = 0.93 + ((n + 0.5) / (5 + row)) * 0.75, // in half turns, 1 is the back
      r = 3.16 + row * 0.95;
    return [HALL[0] + Math.sin(a * Math.PI) * r, HALL[1] + Math.cos(a * Math.PI) * r, 2 * a + 2, 0.17 + row * 0.4];
  };

export const INTERIORS = {
  cafe: {
    // Rib café, a baked room like the game house. At the weekend and in the evening the café is another room, see the next two.
    w: 13,
    d: 6.2,
    baked: 'ribs',
    air: [0xefe2d0, 0x1c1724],
    doorX: 12.2,
    view: [6.5, 0.7, 3.2, 13.6],
    items: [],
    solids: [
      [3.5, 0, 9.8, 0.5, 0.9],
      [3.5, 1.65, 9.7, 2.6, 1.05, 1], // the bar
      [3.75, 2.7, 9, 3.1, 0.7],
      [2.25, 4, 2.95, 5.2, 0.75], // the tables, each with a chair
      [4.25, 4, 4.95, 5.2, 0.75],
      [6.25, 4, 6.95, 5.2, 0.75],
      [8.25, 4, 8.95, 5.2, 0.75, 1],
      [10.25, 4, 10.95, 5.2, 0.75],
      [1.6, 5.2, 11.7, 6.1, 0.8], // the long bench
      [10.3, 1, 12.6, 3.5, 0.7],
      [0.5, 0.7, 1.3, 1.5, 1.5],
      [0.3, 5.2, 0.9, 5.8, 1.5],
    ],
    chairs: {
      a: [2.65, 4.22, -0.13],
      b: [2.55, 5.42, 2],
      c: [6.65, 4.22, 0.09],
      e: [10.6, 5.42, 2],
      me: [8.65, 4.22, 0.08],
    },
    desks: {},
    me: { lunch: 'me', latte: 'me', shift: [5.6, 4.4, 4.6, 4.8] },
    staff: [
      P('Paulette', 'Waitress', 0xe8492f, 'bun', {
        at: [9.9, 3.6, 3],
        serves: [9.4, 4.5],
        rounds: [
          [9.9, 3.6],
          [7.6, 3.6],
          [5.6, 3.6],
          [3.4, 3.6],
        ],
        keep: 1,
        say: [
          'Coffee or food? Sit, I am bringing it.',
          'That table by the wall has the only plug. Everybody fights for it.',
        ],
      }),
      P('Tonton Marcel', 'Runs the café', 0xf4efe6, 'none', {
        at: [6.6, 1.1, 0],
        keep: 1,
        say: [
          'I write every debt in this notebook. Half of it is coffee stains now.',
          'No credit. Even for future millionaires.',
          'At seven in the evening I turn on the pink lights. Then it is another place.',
        ],
      }),
      P('Arnaud', 'Customer', 0x3b62c4, 'fade', {
        seat: 'a',
        pose: 'drink',
        say: ['I come for the plug, not the coffee.'],
      }),
      P('Sylvie', 'Customer', 0x8a4fbf, 'bob', {
        seat: 'b',
        pose: 'talk',
        say: ['He has been talking about his business idea for one hour.'],
      }),
      P('Moussa', 'Taxi driver on a break', 0x13807b, 'short', {
        seat: 'c',
        pose: 'eat',
        say: ['The road is bad today. Eat first, then drive.'],
      }),
      P('Ines', 'Customer', 0xffc83d, 'afro', { seat: 'e', pose: 'drink', say: ['Shh. I have an exam.'] }),
    ],
  },
  glasshouse: {
    // Glasshouse: the café on Saturdays and Sundays by day.
    w: 11.6,
    d: 7.4,
    baked: 'glasshouse',
    air: [0xd6e9e2, 0x14222a],
    doorX: 6.2,
    view: [6, 0.6, 4.1, 15.6],
    items: [],
    solids: [
      [3.8, 1.75, 8.2, 3.5, 1.05, 1], // the bar
      [4.2, 3.6, 7.9, 4.05, 0.7],
      [0, 0, 11.6, 0.8, 1.4], // plants along the glass
      [0, 0, 0.8, 6, 1.4],
      [1.2, 1, 2.2, 2, 2],
      [10.1, 0.9, 11.1, 1.9, 2],
      [1.75, 4.6, 3.45, 6.15, 0.75], // the tables
      [4.15, 4.65, 5.85, 6.2, 0.75],
      [6.6, 4.75, 8.25, 6.35, 0.75, 1],
      [8.85, 3.45, 10.35, 4.95, 0.75],
      [9.3, 5.3, 11.3, 7.3, 0.7],
    ],
    chairs: {
      a: [3.22, 4.84, 3.34],
      b: [1.97, 4.85, 0.67],
      c: [5.03, 4.88, 3.97],
      e: [8.05, 5.1, 3.27],
      me: [6.81, 4.99, 0.61],
    },
    desks: {},
    me: { lunch: 'me', latte: 'me', shift: [3, 1.3, 3.3, 0.5] },
    staff: [
      P('Paulette', 'Waitress', 0xe8492f, 'bun', {
        at: [8.7, 3, 3],
        serves: [6.2, 4.4],
        rounds: [
          [8.7, 3],
          [3.2, 4.2],
          [6.2, 6.7],
          [8.6, 6.6],
        ],
        keep: 1,
        say: ['Weekend! Even the plants are slow today.', 'Sit in the sun. I will find you.'],
      }),
      P('Tonton Marcel', 'Runs the café', 0xf4efe6, 'none', {
        at: [6, 2.6, 0],
        keep: 1,
        say: ['On Saturday I am a gardener who sells coffee.', 'Touch the leaves, pay for the leaves.'],
      }),
      P('Arnaud', 'Customer', 0x3b62c4, 'fade', {
        seat: 'a',
        pose: 'drink',
        say: ['No laptop today. I promised. It is in my bag.'],
      }),
      P('Sylvie', 'Customer', 0x8a4fbf, 'bob', {
        seat: 'b',
        pose: 'talk',
        say: ['He looks at his bag every two minutes.'],
      }),
      P('Moussa', 'Taxi driver, not today', 0x13807b, 'short', {
        seat: 'c',
        pose: 'eat',
        say: ['On Sunday the car rests, and me too.'],
      }),
      P('Ines', 'Customer', 0xffc83d, 'afro', { seat: 'e', pose: 'drink', say: ['The exam can wait until Monday.'] }),
    ],
  },
  nightshift: {
    // Night Shift: what the café is from 19:00 to 6:00, see roomOf in world.js.
    w: 12.4,
    d: 6.8,
    baked: 'nightshift',
    air: [0x2a1d3c, 0x150c24],
    late: 1, // it is always night in here
    dim: 0.85,
    doorX: 8.8,
    view: [6.2, 0.4, 3.6, 14.2],
    items: [],
    solids: [
      [0.2, 0, 6.4, 0.5, 0.9],
      [0.6, 1.65, 7, 2.82, 1.05, 1], // the bar
      [0.9, 3, 6.3, 3.5, 0.7],
      [8.1, 1, 11, 1.65, 0.95], // the decks
      [7.3, 0.3, 7.9, 0.8, 1.4],
      [11.3, 0.3, 11.9, 0.8, 1.4],
      [6.8, 2.2, 9.2, 4.2, 1], // two booths
      [9.7, 2.2, 12.1, 4.2, 1, 1],
      [3, 4.8, 5.8, 6.5, 0.8],
      [0.7, 5.3, 2.1, 6.1, 1],
      [6.7, 5.3, 8.1, 6.1, 1],
      [9.5, 5.3, 10.9, 6.1, 1],
    ],
    // The last number is how high the seat is, for the stools at the bar.
    chairs: { a: [8, 2.8, 0], b: [2.15, 3.25, 2, 0.3], c: [5, 3.25, 2, 0.3], me: [10.9, 2.8, 0] },
    desks: {},
    me: { lunch: 'me', latte: 'me', shift: [7.4, 4.9, 7.4, 5.7] },
    staff: [
      P('Paulette', 'Waitress', 0xe8492f, 'bun', {
        at: [7.2, 4.6, 0],
        serves: [10.9, 4.6],
        rounds: [
          [6.4, 4.3],
          [2.6, 4.2],
          [8.8, 4.8],
          [11.3, 4.8],
        ],
        keep: 1,
        say: [
          'In the day I carry rice. In the night I carry coffee. Same tray.',
          'Sit. I know that face. Strong coffee?',
        ],
      }),
      P('Tonton Marcel', 'Runs the café', 0xf4efe6, 'none', {
        at: [3.8, 1.1, 0],
        keep: 1,
        say: ['My daughter chose the pink. I said no. Look at it now.', 'I sleep in the afternoon. Tell nobody.'],
      }),
      P('Kiki', 'Plays the records', 0xffc83d, 'afro', {
        at: [9.55, 0.7, 0],
        keep: 1,
        pose: 'game',
        say: [
          'No requests. All right, one request.',
          'Slow songs for people who debug. Fast songs for people who ship.',
        ],
      }),
      P('Arnaud', 'Builds at night', 0x3b62c4, 'fade', {
        seat: 'a',
        keep: 1,
        pose: 'type',
        say: ['Here every table has a plug. I may never go home.'],
      }),
      P('Moussa', 'Taxi driver on a break', 0x13807b, 'short', {
        seat: 'b',
        keep: 1,
        pose: 'drink',
        say: ['The best customers are after midnight. They do not talk.'],
      }),
      P('Ines', 'Customer', 0x8a4fbf, 'afro', { seat: 'c', pose: 'drink', say: ['My exam was today. Do not ask.'] }),
    ],
  },
  school: {
    // The Circle, a baked room like the game house: a round lecture hall, a library, and the desk where you pay your fees.
    w: 18,
    d: 10,
    baked: 'circle',
    air: [0xc4dbe8, 0x0f1428],
    doorX: 9.6,
    view: [9, 0.6, 5, 19.2],
    rise: [...HALL, 1.75, 1.75, 0.14], // the stage
    signs: [
      ['{board}', 9.25, 1.58, { w: 2.1, h: 1.1, ink: '#f4efe6', out: 3.36 }],
      ['FEES', 16.4, 2.6, { w: 1.1, h: 0.42, back: '#22386b', out: 9.3 }],
    ],
    items: [],
    solids: [
      ...[2.75, 3.2, 3.65, 4.1, 4.55, 5, 5.45, 5.75].flatMap(r => curve(HALL, r, 0.92, 1.69, 0.24)),
      ...curve(HALL, 5.72, 0.86, 1.72),
      [0, 8.7, 0.7, 10, 0.1], // outside of the round floor
      [0.7, 9.4, 1.4, 10, 0.1],
      [4.3, 4.2, 7.8, 7.7, 0.14, 1, 1], // the stage: you can walk on it
      [5.95, 5.7, 7, 6.6, 1.1, 1], // the lecturer's table
      [6.8, 6.3, 7.3, 6.8, 0.9],
      [8.15, 3.1, 10.35, 3.6, 2.2, 1], // the board
      [9.8, 0, 17.9, 0.45, 4.2],
      [13.2, 0.4, 14.7, 0.7, 1],
      [12, 1.9, 15.8, 4.3, 0.8], // the long table
      [10.3, 6.2, 11.2, 7.1, 2], // the tree
      [11.5, 5.3, 14.9, 7.5, 0.8], // the round sofa
      [11.5, 7.5, 12.6, 8.5, 0.8],
      [15.9, 6.1, 16.9, 9.4, 1.4, 1], // where you pay
      [17.2, 1, 17.8, 1.6, 1.6],
    ],
    // me is your place, at the end of the first row.
    chairs: {
      a: seat(0, 3),
      b: seat(1, 5),
      c: seat(0, 1),
      d: seat(1, 3),
      e: seat(0, 2),
      f: seat(1, 1),
      g: seat(0, 0),
      h: seat(2, 5),
      me: seat(0, 4),
      x1: seat(1, 0),
      x2: seat(1, 2),
      x3: seat(1, 4),
      x4: seat(2, 0),
      x5: seat(2, 1),
      x6: seat(2, 2),
      x7: seat(2, 3),
      x8: seat(2, 4),
      x9: seat(2, 6),
    },
    me: { class: 'me', lesson: [5.3, 7.1, 5.5, 5.9], fees: [15.45, 8.5, 17.3, 8.1], shift: [5.3, 7.1, 5.5, 5.9] },
    desks: {},
    staff: [
      P('Mr Ndi', 'Lecturer', 0x2b4a7d, 'short', {
        teaches: true, // on a day of class, the lecturer of that course stands here instead
        at: [5.5, 5.9, 2.61],
        open: [7, 17],
        pose: 'talk',
        look2: { glasses: 0x22303a, top: 'shirt', beard: true },
        say: ['You are not lazy. You are absent.', 'Sit in front. The back row is where marks go to die.'],
      }),
      P('Madame Bessong', 'Takes the school fees', 0x8a4fbf, 'bun', {
        at: [17.35, 7.9, 3],
        open: [7, 17],
        say: ['Fees on this side. Exact money, please.', 'No receipt, no class. I did not make the rule.'],
      }),
      P('Larissa', 'Classmate', 0xe8492f, 'afro', {
        seat: 'a',
        open: [7, 14],
        pose: 'type',
        say: ['I have the notes. What do I get?'],
      }),
      P('Steve', 'Classmate', 0x3b62c4, 'fade', {
        seat: 'b',
        open: [7, 14],
        pose: 'type',
        say: ['Wake me up if he looks this way.'],
      }),
      P('Nadine', 'Best in class', 0xffc83d, 'locs', {
        seat: 'c',
        open: [7, 14],
        pose: 'type',
        say: ['I do the past questions twice. That is the whole secret.'],
      }),
      P('Eric', 'Classmate', 0x13807b, 'short', {
        seat: 'd',
        open: [7, 14],
        pose: 'type',
        say: ['My photocopies are missing page three.'],
      }),
      P('Blaise', 'Third time in second year', 0x8a5a34, 'fade', {
        seat: 'h',
        open: [7, 14],
        pose: 'talk',
        look2: { top: 'hoodie' },
        say: ['I know every question by heart. It is the answers that change.'],
      }),
      P('Mirabelle', 'Class delegate', 0x8a4fbf, 'bob', {
        seat: 'f',
        open: [7, 14],
        pose: 'type',
        look2: { top: 'shirt' },
        say: ['Sign the register yourself. I do not know your signature, and I do not want to.'],
      }),
      P('Aicha', 'Classmate', 0x13807b, 'hijab', {
        seat: 'g',
        open: [7, 14],
        pose: 'type',
        say: ['If he says "put your books away", breathe. It is only twenty marks.'],
      }),
    ],
  },
  hub: {
    // Sunrise hub, a baked room like the game house.
    w: 18,
    d: 10,
    baked: 'sunrise',
    air: [0xd9e3ee, 0x1c1a38],
    doorX: 8,
    view: [9.2, 0.6, 5.3, 19.4],
    rise: [3.5, 0, 3.1, 2.85, 0.2], // the stage: its middle, how far it goes to the side and to the front, its height
    signs: [['{board}', 3.5, 2.1, { w: 1.9, h: 0.95, ink: '#22303a', out: 0.1 }]],
    items: [],
    solids: [
      [0.4, 0, 6.6, 2.8, 0.3, 1, 1], // the stage: you can walk on it
      [1.8, 0.2, 2.8, 1, 0.6],
      [4.2, 1.5, 4.6, 1.9, 1.2],
      [1.4, 3.3, 5.6, 4.6, 0.8], // the seats for the audience
      [0.2, 4, 6.8, 6.2, 0.8],
      [7.4, 0.2, 12.7, 1.35, 2.2, 1], // four phone booths
      [6.9, 0.3, 7.4, 0.9, 1],
      [13.6, 0.3, 14.2, 0.9, 1],
      [14.3, 0, 17.6, 0.4, 2.4],
      [14.3, 1.7, 17.5, 2.75, 1.1, 1], // the coffee bar
      [14.6, 2.8, 17.2, 3.3, 0.7],
      [8.4, 3.5, 13.4, 5.9, 0.8], // the long table
      [13.6, 6.7, 16.2, 8.3, 0.9, 1], // ping pong
      [16.9, 4.8, 17.7, 5.6, 1],
      [9.4, 7, 11.9, 8.9, 0.5],
      [0.4, 8.5, 1.2, 9.3, 1],
    ],
    // They sit on seats that are in the file. a and b are at the long table.
    chairs: {
      p: [1.91, 3.72, 1.74],
      q: [3.5, 4.05, 2],
      r: [5.09, 3.72, 2.26],
      s: [2.65, 4.87, 1.89],
      t: [4.35, 4.87, 2.11],
      a: [9.67, 5.58, 2],
      b: [12.13, 5.58, 2],
    },
    desks: {},
    me: {
      network: [7.5, 7.6, 7.5, 6.5],
      techevent: [7.5, 7.6, 7.5, 6.5],
      pitchnight: [3.6, 1.75, 3.6, 3.7],
      shift: [1.7, 8.2, 0.8, 8.9],
    },
    staff: [
      P('Nadia', 'Runs the hub, helps founders', 0xe8492f, 'locs', {
        at: [7.5, 6.5, 0],
        keep: 1,
        pose: 'talk',
        say: [
          'Do not tell me about the app. Tell me who paid you.',
          'Talk to ten people before you write one more line.',
        ],
      }),
      P('Collins', 'Builder', 0x2a2f3a, 'short', { seat: 'a', pose: 'type', say: ['It works on my machine.'] }),
      P('Fatou', 'Founder', 0x8a4fbf, 'hijab', {
        seat: 'b',
        pose: 'type',
        say: ['My first ten customers were all neighbours. Do not be shy.'],
      }),
      P('Jordan', 'Founder, on the stage', 0xffc83d, 'fade', {
        at: [3.6, 1.75, 0],
        pose: 'talk',
        night: {
          at: null,
          seat: 's',
          pose: 'sit',
          say: ['They asked me how many goats have paid. None. No goat has paid.'],
        },
        say: ['Shh, I am practising. "Imagine a world where goats have GPS."'],
      }),
      P('Mado', 'Listens to every pitch', 0x3b62c4, 'afro', {
        seat: 'p',
        pose: 'sit',
        night: { seat: 't', say: ['The last one said that he has a million users. The accountant laughed.'] },
        say: ['I give marks. That one gets a four.'],
      }),
      P('Blaise', 'Founder', 0xe8492f, 'short', {
        seat: 'r',
        pose: 'sit',
        night: false,
        say: ['Goats with GPS. I should have thought of that.'],
      }),
      P('Tina', 'Designer on a break', 0xf08fb0, 'bob', {
        at: [13.15, 7.5, 1],
        pose: 'game',
        say: ['Nine to two. He says that he lets me win.'],
      }),
      P('Oscar', 'Builder on a break', 0x13807b, 'fade', {
        at: [16.65, 7.5, 3],
        pose: 'game',
        say: ['The table is my second office. My first office has no table.'],
      }),
      ...INVESTORS.map((p, i) => ({ ...p, seat: 'pqr'[i], open: null, keep: 1, pose: 'sit', night: 'only' })),
    ],
  },
  bank: {
    w: 12,
    d: 8.2,
    floor: 0xefe9dc,
    tile: 0xdfd6c4,
    wall: 0x2b4a7d,
    band: 0x5a3622,
    trim: 0xf2b134,
    look: 'marble',
    windows: 2,
    back: [10.7],
    hang: [
      ['chart', 8.8, 1.35],
      ['frame', 3.2, 1.6],
      ['mask', 1.6, 1.5],
      ['mask', 6.2, 1.5, 'left'],
    ],
    signs: [['EYENGA & PARTNERS', 5.9, 2.2, { w: 3, h: 0.42, ink: '#ffd873' }]],
    lamps: [
      ['lamp1', 7.6, 5.4],
      ['lamp1', 9, 5.4],
    ],
    light: [[8.3, 5.4, 2.3, 0xffd98a, 0.18]],
    items: [
      ['bookshelf', 3.4, 0.35, 0],
      ['bookshelf', 4.6, 0.35, 0],
      ['pillar', 0.6, 0.6, 0],
      ['pillar', 11.4, 0.6, 0],
      ['pillar', 11.4, 7.6, 0],
      ['meeting', 8.3, 5.4, 0],
      ['counter2', 1.2, 4.4, 1],
      ['rug', 5.6, 3.6, 0],
      ['plant', 10.6, 2.6, 0],
      ['sofa', 3.8, 7.4, 2],
      ['plant', 5.6, 7.5, 0],
    ],
    chairs: { me: [5.6, 3.75, 2], p: [7.4, 6.4, 2], q: [8.6, 4.4, 0], w: [3, 5.6, 0] },
    desks: { a: [5.6, 2.3, 2, 1] },
    me: { meet: 'me', shift: [2.2, 4.4, 1.2, 4.4] },
    staff: [
      ...INVESTORS.map(p => ({ ...p, night: false })),
      P('Victor', 'Her assistant', 0xf4efe6, 'fade', {
        at: [0.55, 4.4, 1],
        open: [8, 19],
        look2: { top: 'shirt' },
        say: ['One pitch a day. She does not like people who come back angry.'],
      }),
      P('Gaston', 'Waits for his turn', 0xffc83d, 'short', {
        seat: 'w',
        open: [8, 18],
        pose: 'sit',
        say: ['My pitch is at three. It was at one.', 'Do my hands look wet to you?'],
      }),
    ],
  },
  gear: {
    w: 9,
    d: 7,
    floor: 0xc9d3da,
    tile: 0xbcc8d0,
    wall: 0x3f7fc4,
    band: 0x274f7d,
    trim: 0xffc83d,
    windows: 1,
    hang: [['phones', 2.4, 1.15, 'left']],
    signs: [
      ['WE REPAIR EVERYTHING', 4.7, 2.3, { w: 4, h: 0.42, ink: '#ffe45c', lit: true }],
      ['NO CREDIT', 5, 1.4, { side: 'left', w: 1.4, h: 0.4, back: '#e8492f' }],
    ],
    lamps: [['lamp1', 2.6, 5.6]],
    light: [
      [2.6, 5.6, 1.3, 0xfff3c4, 0.3],
      [8.2, 2, 1.3, 0x4fd8ff, 0.2],
    ],
    items: [
      ['bench', 2.9, 5.5, 2],
      ['showcase', 5.4, 5.7, 0],
      ['shelf', 2.6, 0.4, 0, 1],
      ['shelf', 4.7, 0.4, 0, 1],
      ['shelf', 6.8, 0.4, 0, 1],
      ['counter', 5, 2.6, 0, 1],
      ['arcade2', 8.2, 1.6, 0],
      ['server', 8.3, 3, 0],
      ['boxes', 8.2, 5.9, 0],
    ],
    chairs: {},
    desks: {},
    me: { gear: [5, 3.5, 5, 2], shift: [5, 3.5, 5, 2] },
    staff: [
      P('Bertrand', 'Sells and repairs gear', 0xffc83d, 'short', {
        at: [5, 1.8, 0],
        keep: 1,
        say: ['Original. Almost original. Which one do you want?', 'People owe me money in three different notebooks.'],
      }),
      P('Zeph', 'Repairs phones', 0x2a2f3a, 'locs', {
        at: [2.9, 6.35, 2],
        pose: 'game',
        say: ['This one fell into soup. I have seen worse.'],
      }),
      P('Alvine', 'Customer', 0x8a4fbf, 'afro', {
        at: [2.9, 1.6, 2],
        say: ['Is this charger real? Be honest with me.'],
      }),
    ],
  },
  gamehouse: {
    // Arcade planet. The room is a file, see baked-room.js. solids: x0, z0, x1, z1, height, and 1 if you can click it.
    w: 17,
    d: 10,
    baked: 'arcade',
    air: [0xe3cbe8, 0x1d1038],
    dim: 0.82,
    doorX: 7.9,
    view: [8.5, 0.8, 5, 17],
    items: [],
    solids: [
      [0, 0, 4.2, 8.2, 0.4], // the bowling lanes
      [4.6, 7.6, 5.7, 8.1, 0.8],
      [0.5, 8.9, 4.3, 9.8, 0.7],
      [5.2, 0, 11.1, 0.95, 1.9, 1], // seven machines
      [11.35, 0, 12.15, 0.2, 2.1, 1], // darts
      [12.5, 0, 16.7, 0.2, 3.2],
      [13.1, 1.5, 14.1, 2.5, 0.5],
      [14.1, 2, 15.1, 3, 0.5],
      [15.1, 1.4, 16.1, 2.4, 0.5],
      [6.75, 3.5, 9.25, 5.3, 0.9, 1], // the pool tables
      [11.15, 3.7, 13.65, 5.5, 0.9, 1],
      [8.65, 7.2, 10.15, 8.2, 0.9], // table football
      [12.95, 6.35, 15.65, 9.05, 1.1], // the bar
      [16.2, 5.3, 16.8, 5.9, 1.6],
      [11.4, 9, 12, 9.6, 1.3],
    ],
    chairs: {},
    desks: {},
    me: { pool: [8, 5.75, 8, 4.4], darts: [11.75, 2.5, 11.75, 0.2], rush: [5.55, 1.5, 5.55, 0.4] },
    staff: [
      P('Mama Joe', 'Owns the game house', 0xff7ab8, 'bun', {
        at: [14.3, 7.7, 3],
        keep: 1,
        say: ['Money first, then the stick.', 'I closed at midnight once. People came to my house.'],
      }),
      P('Bobo', 'Plays every day', 0xffc83d, 'fade', {
        at: [10.2, 4.3, 3],
        keep: 1,
        say: ['One game? I will be gentle.', 'I was nearly champion. Twice.'],
      }),
      P('Old Sam', 'Has three shops', 0xf4efe6, 'none', {
        at: [14.4, 5, 3],
        open: [12, 24],
        look2: { top: 'blazer', under: 0x8f3b2c, beard: true },
        say: ['I do not play for fun. I play for the face you make.'],
      }),
      P('Petit Loic', 'Has the record on Okada Rush', 0x3b62c4, 'short', {
        at: [7.27, 1.42, 2],
        pose: 'game',
        say: ['Do not talk to me, I am at 900 metres!'],
      }),
      P('Rita', 'Babyfoot', 0xe8492f, 'locs', {
        at: [9.45, 8.55, 2],
        pose: 'game',
        say: ['No spinning! Spinning is for people without skill.'],
      }),
      P('Armand', 'Babyfoot', 0x13807b, 'afro', {
        at: [9.3, 6.85, 0],
        pose: 'game',
        say: ['She says no spinning because I am good at spinning.'],
      }),
    ],
  },
  agent: {
    w: 8,
    d: 6.5,
    floor: 0xe6dccb,
    tile: 0xdacdb8,
    wall: 0xe58a74,
    band: 0xb7604b,
    trim: 0x13807b,
    look: 'wood',
    windows: 1,
    hang: [
      ['map', 2.6, 1.3],
      ['keys', 7, 1.5],
      ['frame', 4.4, 1.5, 'left'],
    ],
    signs: [['HOMES FOR EVERY POCKET', 5.4, 2.25, { w: 3.2, h: 0.4, back: '#13807b' }]],
    lamps: [['lamp1', 2.4, 4]],
    light: [[2.4, 4, 1.4, 0xffd98a]],
    items: [
      ['models', 2.4, 3.3, 0, 1],
      ['plant', 7.4, 0.8, 0],
      ['bookshelf', 4.7, 0.35, 0],
      ['rug', 5.2, 3.6, 0],
    ],
    chairs: { me: [5.2, 3.75, 2] },
    desks: { a: [5.2, 2.3, 2, 1] },
    me: { move: 'me' },
    staff: [
      P('Monsieur Paul', 'Rents and sells homes', 0x3b62c4, 'none', {
        seat: 'a',
        keep: 1,
        pose: 'type',
        look2: { top: 'shirt', beard: true },
        say: [
          'Two months in advance. For you, only two.',
          'A small room is fine. Move when your people have no chair.',
        ],
      }),
      P('Madame Ateba', 'Wants a house with a garden', 0xffc83d, 'hijab', {
        at: [2.4, 4.6, 2],
        open: [9, 18],
        say: ['In the GRA? With that price, the birds must sing my name.'],
      }),
    ],
  },
};
// People at work outside, seen in the daytime. at: x, z, quarter turns.
export const STREET_STAFF = [
  P('Essomba', 'Builder at the chantier', 0xf2b134, 'fade', {
    at: [28.6, 10.6, 2],
    pose: 'game',
    block: 1,
    say: ['Cement on your left, sand on your right, and do not think too much.'],
  }),
  P('Petit Paul', 'Builder at the chantier', 0x5b6b74, 'short', {
    at: [33.6, 10.7, 1],
    pose: 'game',
    block: 1,
    say: ['They owe me two days from last month.'],
  }),
];
