// The words of the game house: who you play against, and what they say.
// miss: how far off their shots are (small is good). tries: how many balls they think about. spin: they use spin.
// plans: they think about the next shot, or about how to leave you nothing. stakes: the money you can play for.
export const RIVALS = {
  bobo: {
    name: 'Bobo',
    about: 'Plays every day, wins almost never.',
    miss: 0.05,
    tries: 2,
    stakes: [0, 500, 1000],
    start: 'Ah, a customer! I mean, a friend.',
    good: ['You see that? Nobody saw that?', 'I meant to do that.'],
    bad: ['The table is not flat!', 'The wind. It was the wind.'],
    win: 'I won? I WON! Somebody call my mother!',
    lose: 'I let you win. You looked sad.',
  },
  mamajoe: {
    name: 'Mama Joe',
    about: 'Owns the game house. Has watched ten thousand games.',
    miss: 0.02,
    tries: 4,
    stakes: [0, 1000, 3000],
    start: 'Chalk your stick. And no crying at my table.',
    good: ['Clean.', 'I taught that shot to half this town.'],
    bad: ['Hm. My knee.', 'Do not get used to that.'],
    win: 'Good game. Now go to school.',
    lose: 'Well played. Your drink is on the house.',
  },
  sam: {
    name: 'Old Sam',
    about: 'Three shops, one golden tooth. He has not lost since Easter.',
    miss: 0.008,
    tries: 6,
    spin: true,
    plans: true,
    stakes: [0, 5000, 10000],
    start: 'Young people always hit too hard.',
    good: ['Soft hands, my friend. Soft hands.', 'Sit down. This can take a while.'],
    bad: ['Interesting.', 'Now you woke me up.'],
    win: 'Come back when you have patience.',
    lose: 'Finally somebody. What do you do in life? Tell me about this app.',
  },
};
// What happens the first time you beat somebody.
export const FIRST_WIN = {
  bobo: { fx: { fans: 10 }, text: 'Bobo tells everybody. You have 10 new followers.' },
  mamajoe: { fx: { company: 15, trust: 3 }, text: 'Mama Joe tells Mum that you are a serious person.' },
  sam: { fx: { hype: 10, users: ['market', 4] }, text: 'Old Sam puts your app in his three shops.' },
};
export const CAUGHT = 'Somebody saw you at the game house at {hour}. In class time. I am waiting for the explanation.';
// Why a shot was a foul, or why a game is lost.
export const FOULS = {
  white: 'the white ball fell in',
  nothing: 'the white ball hit nothing',
  wrong: 'the wrong ball first',
  eightfirst: 'the 8 cannot be the first ball',
  rail: 'no ball reached a cushion',
  soft: 'four balls must reach a cushion on the break',
  early: 'the 8 went in too early',
  foul8: 'the 8 went in with a foul',
  pocket: 'the 8 went into another pocket',
};
