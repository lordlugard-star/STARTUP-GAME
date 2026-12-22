// The words of the social app: posts, comments, answers and private messages. All of them are PLACEHOLDER lines by Claude.
export const SOCIAL = {
  name: 'Social',
  kinds: {
    story: [
      'A true story',
      [
        'Day {day}. Slept four hours, but it works. Somebody tell my father.',
        'A customer said no to me today. Tomorrow I go back.',
        'Class in the morning, code at night. My eyes have two shifts.',
      ],
    ],
    joke: [
      'A joke',
      [
        'My startup has two employees: me, and me when I am tired.',
        'My bank app opened and laughed before I could see the number.',
        'I told Mum I work in the cloud. She asked if I took a jacket.',
      ],
    ],
    advert: ['An advert', ['Try {it}. Built right here, by one of us.', 'You asked, I built it: {it}. Message me.']],
  },
  others: [
    ['Junior', 'Who has the notes from this morning? Asking for me.'],
    ['Tantine Rose', 'Light is gone again on our street. If you have a generator, we are neighbours.'],
    ['Kevin', 'Client said "I will pay tomorrow". It has been tomorrow for three weeks.'],
    ['Ma Solange', 'Fresh tomatoes. Come early, no credit.'],
    ['Grace', 'Proud of everyone building something this year.'],
    ['Chef Talla', "Need two strong people on site tomorrow, six o'clock sharp."],
    ['Brice', 'Everybody is a CEO now. Who will fix my tap?'],
    ['Carine', 'Exams are close and I have read one page.'],
    ['Nadège', 'My savings group ended in a quarrel again. Never with family.'],
    ['Ibrahim', 'Sold ten phones today. Eight people said they will pay on Friday.'],
  ],
  fans: ['Junior', 'Kevin', 'Tantine Rose'],
  praise: ['I use {it} from {me}. It really helps, try it.', 'Did you see what {me} built? From our street!'],
};

// Comments under your posts. on: the kinds of post they fit. p: the chance that an answer wins them as a user.
export const COMMENTS = {
  price: {
    on: ['advert'],
    text: ['How much is it?', 'Is it free? If it is free I am in.', 'Price?'],
    answers: [
      {
        label: 'Say the price, and what they get for it',
        p: 0.6,
        yes: 'That is fair. I am trying it.',
        no: 'Okay. Let me think about it.',
      },
      {
        label: '"Message me for the price"',
        p: 0.2,
        yes: 'Okay, sent you a message.',
        no: 'Why hide it? No thank you.',
        fx: { fans: -2 },
      },
      {
        label: 'Offer a free week',
        p: 0.8,
        yes: 'Free? I am already inside!',
        no: 'I will look at it on Sunday.',
        fx: { cash: -500 },
      },
    ],
  },
  doubt: {
    on: ['advert', 'story'],
    text: [
      'Another app? We already have too many.',
      'And who says it is safe?',
      'It will die in two months, like the others.',
    ],
    answers: [
      {
        label: 'Ask what they need',
        p: 0.45,
        yes: 'Nobody ever asked me that. Send me the link.',
        no: 'Hmm. At least you listen.',
        fx: { fans: 3 },
      },
      { label: 'Show it working', p: 0.5, yes: 'Ah. It really works. I take it.', no: 'I see bugs, my friend.' },
      {
        label: 'Argue with them',
        p: 0.05,
        yes: 'You have a hot head. I like it.',
        no: 'You see how this one talks to people?',
        fx: { fans: -5, hype: 4 },
      },
    ],
  },
  fan: {
    on: ['story', 'joke', 'advert'],
    text: ['Big boss! We see you.', 'This one will go far.', 'I showed this to my mother.'],
    answers: [
      {
        label: 'Thank them by name',
        p: 0.35,
        yes: 'Now I have to try your thing!',
        no: 'Always!',
        fx: { company: 5, fans: 2 },
      },
      { label: 'Ask them to share it', p: 0.3, yes: 'Shared, and I joined too.', no: 'Shared!', fx: { fans: 7 } },
    ],
  },
  tease: {
    on: ['story', 'joke'],
    text: [
      'Is this not the person who sleeps in class?',
      'CEO of what? Of data bundles?',
      'My cousin made the same thing in one night.',
    ],
    answers: [
      {
        label: 'Laugh with them',
        p: 0.25,
        yes: 'Ha! You are all right. Send me the link.',
        no: 'Ha! At least you can laugh.',
        fx: { fun: 6, fans: 4 },
      },
      { label: 'Give a serious answer', p: 0.15, yes: 'Okay, respect. I will try it.', no: 'Relax, it was a joke.' },
      { label: 'Delete the comment', p: 0, no: 'My comment is gone! Interesting.', fx: { fans: -4 } },
    ],
  },
};
// What you can write under somebody else's post.
export const REMARKS = {
  kind: {
    label: 'Say something kind',
    text: ['Courage! I feel this one.', 'We are together.', 'Well said.'],
    back: ['Thank you, my friend.', 'You are kind.'],
  },
  joke: {
    label: 'Make a joke',
    text: ['Write a book, we will read it.', 'This is why I do not go outside.'],
    back: ['Ha ha!', 'You are not serious.'],
  },
  plug: {
    label: 'Mention your app',
    text: ['By the way, I built {it}. It can help you.'],
    back: ['Ah? Send me the link.', 'My post is not your market.'], // yes, no
  },
};
// How you can start a private message.
export const OPENERS = {
  ask: {
    label: 'Ask how they are first',
    say: 'Hey {name}! I saw your comment. How are things? What is your biggest headache these days?',
    p: 0.55,
  },
  link: { label: 'Send the link', say: 'Hey {name}, check my app: {it}. Here is the link.', p: 0.3 },
  gift: {
    label: 'Offer a free week',
    say: 'Hey {name}, I built {it}. For you, the first week is free.',
    p: 0.65,
    cost: 500,
  },
};
export const DM_BACK = {
  yes: [
    'Okay, I installed it. Not bad at all!',
    'It works. I am showing it to my sister now.',
    'Fine, you convinced me. I am in.',
  ],
  no: ['I will look at it later.', 'Thank you, but it is not for me.', 'New phone, who is this?'],
};
