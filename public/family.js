// Money from home. The prouder Dad is of you, the more he sends, and the more often. Only words live here.
// All of it was written by Claude for Lugard to review.
// One entry for each level of pride, from the lowest. From which trust, and how much money, is under family in balance.json.
// sunday: what Dad says with the money of the week. extra: what he writes when he sends some on another day.
export const PRIDE = [
  { name: 'Very disappointed', sunday: 'Do not ask me for money. Ask yourself what you are doing there.', extra: [] },
  {
    name: 'Not happy',
    sunday: 'This is for food. Only food.',
    extra: ['Your mother says you sound thin. {money}. Eat.'],
  },
  {
    name: 'Waiting to see',
    sunday: 'I am watching. So far, I have not closed my eyes.',
    extra: ['A client paid me today. {money} for you. Do not get used to it.', '{money}. For transport. To school.'],
  },
  {
    name: 'Proud of you',
    sunday: 'You are doing well. I will not say it twice.',
    extra: [
      'I passed the bank. {money}. No reason.',
      'Your uncle asked about you, and for once I had an answer. {money}.',
      '{money}. Buy a book. Or whatever you people buy now.',
    ],
  },
  {
    name: 'He tells the whole quartier',
    sunday: 'I showed your marks to the man who fixes my car. He did not ask. I showed him.',
    extra: [
      'I told the whole bus about you. {money}. The driver says well done.',
      'When I was your age, nobody sent me anything. So here is {money}.',
      '{money}. Your mother does not know. Keep it like that.',
    ],
  },
];
