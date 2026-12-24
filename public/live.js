// The people you record live. Words, looks and where they stand. The rules are in rules/live.js, the numbers under live in
// balance.json, the scene in ui/live.js. A kind of example (see SOURCES in training.js) that is not here has no scene yet.

// at: the middle of their circle. far and close: where you listen, from there.
// people: how each one looks, where in the circle (in degrees), and row: which line of sounds is theirs, see hitsOf.
export const BANDS = {
  drums: {
    at: { x: 8, z: 26 },
    far: { x: -3.4, z: 0.9 },
    close: { x: -1.75, z: 0.75 },
    people: [
      {
        name: 'Ekambi',
        row: 0,
        turn: 195,
        drum: { r: 0.25, color: 0xb3532c },
        look: {
          shirt: 0x2459c4,
          trousers: 0x2a2f3a,
          skin: 0x4a2d1b,
          hair: 0x1d1512,
          hairStyle: 'fade',
          beard: true,
          top: 'tee',
          build: 'broad',
        },
      },
      {
        name: 'Njoya',
        row: 2,
        turn: 285,
        drum: { r: 0.17, color: 0x7a3b1d },
        look: { shirt: 0xffc83d, trousers: 0x4b3b32, skin: 0x5c3a24, hair: 0x1d1512, hairStyle: 'locs', top: 'tee' },
      },
      {
        name: 'Tabi',
        row: 1,
        turn: 105,
        drum: { r: 0.21, color: 0xd9893b },
        look: { shirt: 0xd8431f, trousers: 0x3b4a6b, skin: 0x6b4427, hair: 0x1d1512, hairStyle: 'short', top: 'tee' },
      },
    ],
    who: 'Ekambi, Njoya and Tabi',
    hello: [
      'You have been standing there a long time. You want to dance, or you want something?',
      'My friend, people who listen like that are either musicians or police. Which one?',
    ],
    again: ['Ah, our listener is back! Come, stand here with us.'],
    paid: 'Now you are talking! For you, we play it properly. Tabi, put the phone away.',
    free: 'No problem, the park is free. But we play how we play.',
    bye: 'Come back any day. You do not need to ask again.',
  },
};
// Somebody who shouts while they play.
export const LOUD = {
  look: {
    shirt: 0x8a4fbf,
    trousers: 0x2a2f3a,
    skin: 0x5c3a24,
    hair: 0x1d1512,
    hairStyle: 'short',
    top: 'shirt',
    build: 'broad',
  },
  says: [
    'Is this one for the internet? Film me too!',
    'Play the one from the wedding! The one from the wedding!',
    'Who parked a car in front of my shop?',
    'You people are here every day! Every day!',
  ],
};
// sign: what you see just before something goes wrong, so that you can stop in time. now: while it goes wrong.
export const TROUBLE = {
  talk: { sign: 'Somebody is walking over, and does not look quiet.' },
  noise: { sign: 'The leaves start to move. Wind is coming.', now: 'The wind blows into your phone.' },
  lost: { sign: 'Tabi is looking at a phone while playing.', now: 'They lost the beat.' },
  cut: { sign: 'A child brings them water.', now: 'They stop and drink.' },
};
