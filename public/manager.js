// Naya, the social media manager: who she is, what she can do, and her words. The rules are in rules/manager.js, the
// numbers under manager in balance.json.
export const MANAGER = {
  name: 'Naya',
  job: 'Social media manager',
  about:
    'She ran the pages of a radio show, a bakery and two musicians, all from one phone. She answers people before they get bored, and she writes like you, not like a robot.',
  look: {
    skin: 0x8a5a34,
    hair: 0x5a1f33,
    hairStyle: 'bun',
    top: 'blazer',
    topColor: 0x6d3bd1,
    under: 0xffd9c2,
    legs: 0x23263a,
    shoes: 0xffc83d,
    glasses: 0xffc83d,
    build: 'slim',
  },
};

// How good she is, out of 10. {x} is the real number that the game uses.
export const TRAITS = [
  ['Speed', 9, 'She does something about every {speed} minutes'],
  ['Words', 8, 'Her answers win somebody more often: +{words}%'],
  ['Selling', 6, '{link} in 100 people say yes to your link'],
  ['Contacts', 6, 'She talks to {network} builders or investors a day'],
  ['Care', 5, 'One post in {slip} goes too far. She is bold'],
];

// What she can do. You switch each one on or off. The order is what she does first.
export const SKILLS = {
  comments: ['Answer your comments', 'She reads what people write under your posts and answers them'],
  messages: ['Read your messages', 'Friends, customers and bills. What needs you stays with you'],
  links: ['Send your link', 'She writes to people who comment, and tells you who said yes'],
  network: ['Builders and investors', 'She goes to their pages, asks for advice and writes to investors for you'],
  others: ['Comment under other posts', 'She reads the whole page for you and mentions your app where it fits'],
  posts: ['Post for you', 'In the afternoon, when you did not post yourself'],
};
// These always stay with you.
export const YOURS =
  'Your family, school and jobs always stay with you. She never spends your money and never signs with an investor.';

export const HELLO = [
  'You have {n} things you did not read',
  'Naya here, social media manager. I can answer all of it for you.',
];

// What she posts for you. The first word is the kind of post.
export const HER_POSTS = {
  story: [
    'Day {day} of {me}. Somebody asked for one small thing this morning. It is already in.',
    'What nobody tells you about building {it}: you answer the same question forty times, and the last one becomes a friend.',
    'We read every comment here. Yes, also yours. Tell us what does not work.',
    'A year ago this was a drawing in a school book. Today it is {it}.',
  ],
  joke: [
    'Our server and I have the same problem: we work better after coffee.',
    'Somebody asked if {me} is a big company. We have one good chair.',
    'Monday called. We did not pick up.',
    'My phone is at 4%, and so is my patience. Good afternoon to everybody.',
  ],
  advert: [
    'If this problem is yours too, try {it}. It takes one minute, and I answer you myself.',
    'We made {it} here, for here. The link is one message away.',
    'Three people sent {it} to a friend today. Be the friend.',
  ],
};
// The bold ones that go too far. People talk, but some leave.
export const SLIPS = [
  'Some apps have offices, lawyers and a coffee machine. We have an app that works.',
  'If your cousin says he can build this in one night, please ask him where it is.',
  'Unpopular opinion: your favourite app is ugly, and you know it.',
];

// What she answers to people who write to you.
export const REPLIES = [
  'Thank you! I read it, and I tell {me} about it. Naya',
  'Got it, thank you for writing. Naya, for {me}',
  'Good to hear from you. {me} knows now. Naya',
];
