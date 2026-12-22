// The inside of each building: its furniture, and the people who belong there and what they do.
// items: [thing, x, z, quarter turns, tap]. Tapping a thing marked tap opens the building's menu.
// chairs and desks are places to sit. me says where you go for each action: a chair, or a spot to stand and what to look at.
const S = { a: 0x5c3a24, b: 0x8a5a34, c: 0x4a2c1a }, H = 0x1d1512;
const P = (name, job, shirt, hairStyle, extra) => ({ name, job, look: { shirt, skin: S.a, hair: H, hairStyle, trousers: 0x34405c }, ...extra });

export const INTERIORS = {
  cafe: {
    w: 9, d: 7, floor: 0xe6c79a, tile: 0xd9b583, wall: 0xf4b860, trim: 0xe8492f, windows: 1,
    items: [['counter', 5.6, 1.35, 0, 1], ['coffee2', 7.9, .5, 0, 1], ['fridge', 4, .5, 0], ['cafetable', 2.5, 3, 0], ['cafetable', 6.5, 3.6, 0], ['cafetable', 3.9, 5.2, 0, 1], ['cafetable', 7.3, 5.9, 0], ['plant', 8.5, 2.6, 0]],
    chairs: { a: [1.75, 3, 1], b: [3.25, 3, 3], c: [5.75, 3.6, 1], d: [7.25, 3.6, 3], me: [3.15, 5.2, 1], e: [8.05, 5.9, 3] }, desks: {},
    me: { lunch: 'me', latte: 'me' },
    staff: [
      P('Paulette', 'Waitress', 0xe8492f, 'bun', { at: [3.4, 1.8, 0], serves: [4.75, 5.35], rounds: [[3.4, 1.8], [5.2, 2.3], [4.6, 3.9], [6.3, 4.7]], keep: 1, say: ['Coffee or food? Sit, I am bringing it.', 'That table by the wall has the only plug. Everybody fights for it.'] }),
      P('Tonton Marcel', 'Runs the café', 0xf4efe6, 'none', { at: [5.6, .65, 0], keep: 1, say: ['I write every debt in this notebook. Half of it is coffee stains now.', 'No credit. Even for future millionaires.'] }),
      P('Arnaud', 'Customer', 0x3b62c4, 'fade', { seat: 'a', pose: 'drink', say: ['I come for the plug, not the coffee.'] }),
      P('Sylvie', 'Customer', 0x8a4fbf, 'bob', { seat: 'b', pose: 'talk', say: ['He has been talking about his business idea for one hour.'] }),
      P('Moussa', 'Taxi driver on a break', 0x13807b, 'short', { seat: 'c', pose: 'eat', say: ['The road is bad today. Eat first, then drive.'] }),
      P('Ines', 'Customer', 0xffc83d, 'afro', { seat: 'e', pose: 'drink', say: ['Shh. I have an exam.'] }),
    ],
  },
  school: {
    w: 11, d: 8, floor: 0xcfc8b8, tile: 0xc2baa8, wall: 0xf0e2c4, trim: 0x13807b, windows: 2,
    items: [['whiteboard', 4.6, .45, 0, 1], ['bookshelf', 8.2, .35, 0], ['schooldesk', 2.2, 3.2, 0], ['schooldesk', 4.6, 3.2, 0], ['schooldesk', 7, 3.2, 0], ['schooldesk', 2.2, 5.3, 0], ['schooldesk', 4.6, 5.3, 0, 1], ['schooldesk', 7, 5.3, 0], ['counter', 9.7, 2.6, 3, 1], ['plant', 10.4, 7.3, 0]],
    chairs: { a: [2.2, 3.9, 2], b: [4.6, 3.9, 2], c: [7, 3.9, 2], d: [2.2, 6, 2], me: [4.6, 6, 2], e: [7, 6, 2] }, desks: {},
    me: { class: 'me', lesson: [5.6, 2.2, 6.2, 1.4], fees: [8.9, 2.6, 10.4, 2.6] },
    staff: [
      P('Mr Ndi', 'Teacher', 0x2b4a7d, 'short', { at: [6.2, 1.4, 0], open: [7, 17], pose: 'talk', look2: { glasses: 0x22303a, top: 'shirt', beard: true }, say: ['You are not lazy. You are absent.', 'Sit in front. The back row is where marks go to die.'] }),
      P('Madame Bessong', 'Takes the school fees', 0x8a4fbf, 'bun', { at: [10.4, 2.6, 3], open: [7, 17], say: ['Fees on this side. Exact money, please.', 'No receipt, no class. I did not make the rule.'] }),
      P('Larissa', 'Classmate', 0xe8492f, 'afro', { seat: 'a', open: [7, 14], pose: 'type', say: ['I have the notes. What do I get?'] }),
      P('Steve', 'Classmate', 0x3b62c4, 'fade', { seat: 'b', open: [7, 14], pose: 'type', say: ['Wake me up if he looks this way.'] }),
      P('Nadine', 'Best in class', 0xffc83d, 'locs', { seat: 'c', open: [7, 14], pose: 'type', say: ['I do the past questions twice. That is the whole secret.'] }),
      P('Eric', 'Classmate', 0x13807b, 'short', { seat: 'd', open: [7, 14], pose: 'type', say: ['My photocopies are missing page three.'] }),
    ],
  },
  hub: {
    w: 11, d: 7.5, floor: 0xd9a566, tile: 0xcd9857, wall: 0x13807b, trim: 0xffc83d, windows: 2,
    items: [['whiteboard', 5.4, .4, 0, 1], ['coffee2', 8.6, .5, 0], ['sofa', 8.4, 5.9, 0], ['plant', 10.4, 1, 0], ['plant', .6, 6, 0], ['table', 5.2, 5.6, 0, 1]],
    chairs: {}, desks: { a: [2.4, 2.8, 0], b: [8.2, 2.8, 0] },
    me: { network: [4.6, 4.4, 5.8, 4.1] },
    staff: [
      P('Nadia', 'Runs the hub, helps founders', 0xe8492f, 'locs', { at: [5.8, 4.1, 3], keep: 1, pose: 'talk', say: ['Do not tell me about the app. Tell me who paid you.', 'Talk to ten people before you write one more line.'] }),
      P('Collins', 'Builder', 0x2a2f3a, 'short', { seat: 'a', pose: 'type', say: ['It works on my machine.'] }),
      P('Fatou', 'Founder', 0x8a4fbf, 'hijab', { seat: 'b', pose: 'type', say: ['My first ten customers were all neighbours. Do not be shy.'] }),
      P('Jordan', 'Founder', 0xffc83d, 'fade', { at: [7, 4.8, 3], pose: 'talk', say: ['Building took me a weekend. Selling is taking a year.'] }),
    ],
  },
  bank: {
    w: 9, d: 7, floor: 0x8f7a66, tile: 0x857060, wall: 0x2b4a7d, trim: 0xf2b134, windows: 1,
    items: [['bookshelf', 3.4, .35, 0], ['bookshelf', 7.4, .35, 0], ['plant', 8.4, .9, 0], ['plant', .6, 1, 0], ['sofa', 6.6, 6.2, 2], ['rug', 5.4, 3.6, 0]],
    chairs: { me: [5.4, 3.75, 2] }, desks: { a: [5.4, 2.3, 2, 1] },
    me: { meet: 'me' },
    staff: [
      P('Madame Eyenga', 'Investor', 0x2a2f3a, 'bun', { seat: 'a', open: [8, 19], pose: 'type', look2: { top: 'blazer', under: 0xf4efe6, glasses: 0x22303a }, say: ['I do not invest in ideas. I invest in people who sell.', 'What did you learn from your last ten customers?'] }),
      P('Victor', 'Her assistant', 0xf4efe6, 'fade', { at: [2.6, 3, 1], open: [8, 19], look2: { top: 'shirt' }, say: ['One pitch a day. She does not like people who come back angry.'] }),
    ],
  },
  gear: {
    w: 9, d: 7, floor: 0xc9d3da, tile: 0xbcc8d0, wall: 0x3f7fc4, trim: 0xffc83d, windows: 1,
    items: [['shelf', 2.6, .4, 0, 1], ['shelf', 4.7, .4, 0, 1], ['shelf', 6.8, .4, 0, 1], ['counter', 5, 2.6, 0, 1], ['arcade2', 8.2, 1.6, 0], ['server', 8.3, 3, 0], ['boxes', 7.9, 5.9, 0], ['chair', 2.2, 4.4, 1]],
    chairs: {}, desks: {}, me: { gear: [5, 3.5, 5, 2] },
    staff: [
      P('Bertrand', 'Sells and repairs gear', 0xffc83d, 'short', { at: [5, 1.8, 0], keep: 1, say: ['Original. Almost original. Which one do you want?', 'People owe me money in three different notebooks.'] }),
      P('Alvine', 'Customer', 0x8a4fbf, 'afro', { at: [2.9, 1.6, 2], say: ['Is this charger real? Be honest with me.'] }),
    ],
  },
  agent: {
    w: 8, d: 6.5, floor: 0xe6dccb, tile: 0xdacdb8, wall: 0xe58a74, trim: 0x13807b, windows: 1,
    items: [['whiteboard', 2.8, .4, 0, 1], ['plant', 7.4, .8, 0], ['bookshelf', 6, .35, 0], ['rug', 4.8, 3.6, 0]],
    chairs: { me: [4.8, 3.75, 2] }, desks: { a: [4.8, 2.3, 2, 1] }, me: { move: 'me' },
    staff: [P('Monsieur Paul', 'Rents out offices', 0x3b62c4, 'none', { seat: 'a', keep: 1, pose: 'type', look2: { top: 'shirt', beard: true }, say: ['Two months in advance. For you, only two.', 'A small room is fine. Move when your people have no chair.'] })],
  },
};
// People at work outside, seen in the daytime. at: x, z, quarter turns.
export const STREET_STAFF = [
  P('Essomba', 'Builder at the chantier', 0xf2b134, 'fade', { at: [28.6, 10.6, 2], pose: 'game', block: 1, say: ['Cement on your left, sand on your right, and do not think too much.'] }),
  P('Petit Paul', 'Builder at the chantier', 0x5b6b74, 'short', { at: [33.6, 10.7, 1], pose: 'game', block: 1, say: ['They owe me two days from last month.'] }),
];
