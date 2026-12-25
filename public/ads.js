// The words of the ads that you pay for: who sees them, what they say, and what comes back.

// leads: the customers in story.js that this group is like. How much they need your idea is their fit. size: FCFA that you
// can spend on them before they have seen it too often. reach: how many of them really look at it, compared with a
// group that you chose.
export const AUDIENCES = {
  students: { name: 'Students', leads: ['junior'], size: 24000, reach: 1 },
  shops: { name: 'Shops and market', leads: ['solange'], size: 24000, reach: 1 },
  sites: { name: 'Building sites', leads: ['talla'], size: 20000, reach: 1 },
  alone: { name: 'People who work alone', leads: ['kevin'], size: 24000, reach: 1 },
  homes: { name: 'Families and savings groups', leads: ['rose', 'grace'], size: 30000, reach: 1 },
  all: { name: 'Everybody', leads: ['junior', 'solange', 'talla', 'kevin', 'rose', 'grace'], size: 260000, reach: 0.8 },
};
// Ways of saying it. Which one works for whom is different in every game.
export const ANGLES = {
  problem: 'Their problem',
  price: 'The price',
  proof: 'A real customer',
  funny: 'Something funny',
  big: 'A big promise',
};
// The ready words for each idea in story.js. The player can write their own.
export const LINES = {
  chat: {
    problem: 'Too many messages, and none from the person you wait for?',
    price: 'Chat with everybody. It costs nothing to try.',
    proof: '“My cousin and I moved here. It is quiet.” Brice, 24',
    funny: 'A new chat app. Your aunt is not in it yet.',
    big: 'The number one chat app in Africa.',
  },
  past: {
    problem: 'You have the old exam paper. Who explains the answer?',
    price: 'One photocopy or one week of answers. Same price.',
    proof: '“I had 6 in Maths. Now I have 13.” Carine, second year',
    funny: 'Your lecturer hopes that you do not see this.',
    big: 'Pass every exam. Guaranteed.',
  },
  pay: {
    problem: 'Friday, six o’clock. Who worked on Tuesday?',
    price: 'One clear pay list a day, for less than a bag of cement.',
    proof: '“No more shouting on Friday.” A foreman near the port',
    funny: 'Your notebook fell into the concrete. Again.',
    big: 'Never lose one franc again.',
  },
  invoice: {
    problem: '“I will pay you tomorrow.” Which tomorrow?',
    price: 'It pays for itself with the first client who remembers you.',
    proof: '“He paid the same evening.” Fabrice, designer',
    funny: 'It asks for your money, so that you can stay polite.',
    big: 'Every client pays. Always.',
  },
  shop: {
    problem: 'Who took sugar on credit, and how much?',
    price: 'Your debt book on your phone, for the price of two eggs.',
    proof: '“I found 18,000 that people owed me.” Mireille, shop owner',
    funny: 'Your notebook has oil on page 12. Page 12 owes you money.',
    big: 'Double your sales in one week.',
  },
  savings: {
    problem: 'Whose turn is it to get the money this month?',
    price: 'One clear record for the whole group. A few francs each.',
    proof: '“We did not quarrel this month.” A savings group of 14',
    funny: 'Tantine says she paid. The app also has an opinion.',
    big: 'Your group will be rich by December.',
  },
};
export const COLORS = ['#13807b', '#c2410c', '#3b62c4', '#8a2f5c', '#1b2a33'];

// The ad was looked at first. {n} is a number.
export const REFUSED =
  'Not allowed. The ad promises something that you cannot prove. Change the words. You paid nothing.';
export const NO_MONEY = 'Your ad stopped. There is no money left for it.';
