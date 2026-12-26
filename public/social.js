// The words of the social app: posts, comments, answers and private messages.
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

// What people write and answer is taken in turns, see vary in rules/words.js.
// Comments under your posts. on: the kinds of post they fit. p: the chance that an answer wins them as a user.
export const COMMENTS = {
  price: {
    on: ['advert'],
    text: [
      'How much is it?',
      'Is it free? If it is free I am in.',
      'Price?',
      'And what does it cost? The real price, please.',
      'Is that a month or a year?',
      'Nice. But my pocket has a hole. How much?',
      'Do you take mobile money?',
      'My boss will ask what it costs. So I ask.',
      'Is there a student price?',
      'You wrote everything except the price. How much?',
      'Cheap or “cheap”?',
    ],
    answers: [
      {
        label: 'Say the price, and what they get for it',
        p: 0.6,
        yes: [
          'That is fair. I am trying it.',
          'Okay, that I can pay. I am in.',
          'Finally somebody who says a number. I take it.',
          'Less than I thought. Send me the link.',
        ],
        no: [
          'Okay. Let me think about it.',
          'Hm. After payday, maybe.',
          'I have paid more for worse. But not today.',
          'Thank you for the honest answer. I will see.',
        ],
      },
      {
        label: '"Message me for the price"',
        p: 0.2,
        yes: ['Okay, sent you a message.', 'Fine, look in your messages.', 'I wrote to you. Be quick.'],
        no: [
          'Why hide it? No thank you.',
          'If I must ask twice, it is too much.',
          'At the market they also whisper when it is expensive.',
        ],
        fx: { fans: -2 },
      },
      {
        label: 'Offer a free week',
        p: 0.8,
        yes: [
          'Free? I am already inside!',
          'A free week? I know people who live like that. I am in!',
          'Good. I test it until it cries.',
        ],
        no: [
          'I will look at it on Sunday.',
          'Free things cost me the most time. Maybe later.',
          'I write it on my hand. If I do not wash it...',
        ],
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
      'Who is behind this? I see a name, no face.',
      'I tried something like this once. It ate my battery.',
      'And when the light is gone, what then?',
      'Sounds good. Things that sound good make me careful.',
      'My paper never needed an update.',
      'Do real people use it, or only your friends?',
      'What do you do with my number?',
      'I give it until {weekday}.',
    ],
    answers: [
      {
        label: 'Ask what they need',
        p: 0.45,
        yes: [
          'Nobody ever asked me that. Send me the link.',
          'What I need? Wow. Okay, that, exactly. Link, please.',
          'Good question. You get one chance from me.',
        ],
        no: [
          'Hmm. At least you listen.',
          'I need less apps. But thank you for asking.',
          'I do not know what I need. That is my problem, not yours.',
        ],
        fx: { fans: 3 },
      },
      {
        label: 'Show it working',
        p: 0.5,
        yes: [
          'Ah. It really works. I take it.',
          'Okay, I was wrong. I say it only once. I take it.',
          'I pressed everything, and it still stands. I stay.',
        ],
        no: [
          'I see bugs, my friend.',
          'It worked for you. For me it blinked.',
          'Nice film. Is it also like that in real life?',
        ],
      },
      {
        label: 'Argue with them',
        p: 0.05,
        yes: ['You have a hot head. I like it.', 'You fight for it. So it must be worth something. Okay.'],
        no: [
          'You see how this one talks to people?',
          'I asked a question and I got a storm.',
          'I take a picture of this answer.',
        ],
        fx: { fans: -5, hype: 4 },
      },
    ],
  },
  fan: {
    on: ['story', 'joke', 'advert'],
    text: [
      'Big boss! We see you.',
      'This one will go far.',
      'I showed this to my mother.',
      'I read everything you write. I never say it, so I say it now.',
      '{me}! From our street to the world.',
      'My little brother wants to be like you. Please sleep more, for him.',
      'You answer people. Do you know how rare that is?',
      'I said it on day one. Ask my wife.',
      'This is the first post today that did not make me tired.',
      'Greetings from {town}! We watch you.',
      'When you are big, remember who wrote here first.',
      'I needed this today. Thank you.',
    ],
    answers: [
      {
        label: 'Thank them by name',
        p: 0.35,
        yes: [
          'Now I have to try your thing!',
          'You know my name? Now I am a customer for life.',
          'Okay, okay, I download it!',
        ],
        no: ['Always!', 'We are behind you.', 'Do not stop.', 'Say hello to the team!'],
        fx: { company: 5, fans: 2 },
      },
      {
        label: 'Ask them to share it',
        p: 0.3,
        yes: [
          'Shared, and I joined too.',
          'It is in the family group now. God help you. I joined too.',
          'Sent to nine people, and one of them is me.',
        ],
        no: ['Shared!', 'Done, it is on my page.', 'I sent it to my sister. She sends everything to everybody.'],
        fx: { fans: 7 },
      },
    ],
  },
  tease: {
    on: ['story', 'joke'],
    text: [
      'Is this not the person who sleeps in class?',
      'CEO of what? Of data bundles?',
      'My cousin made the same thing in one night.',
      'Writes like a CEO, eats like a student.',
      'Is the office in the room, or is the room the office?',
      'Our future minister of apps!',
      'You owe me 500 from second class. I also invest, it seems.',
      { text: '{bugs} bugs, I counted. No, I am joking. Or not.', when: S => S.s.bugs >= 3 },
      'Ask them who carried the generator. It was me.',
      'A founder! And yesterday they borrowed my charger.',
      'Do your parents know that you are famous?',
    ],
    answers: [
      {
        label: 'Laugh with them',
        p: 0.25,
        yes: [
          'Ha! You are all right. Send me the link.',
          'Good answer. Now I must look at it. Link?',
          'I wanted to be mean, and now I like you. Link, please.',
        ],
        no: ['Ha! At least you can laugh.', 'One point for you.', 'I come back tomorrow with a better one.'],
        fx: { fun: 6, fans: 4 },
      },
      {
        label: 'Give a serious answer',
        p: 0.15,
        yes: ['Okay, respect. I will try it.', 'I made a joke and learned something. Okay, I try it.'],
        no: ['Relax, it was a joke.', 'So serious! Drink some water.', 'I only came for the jokes.'],
      },
      {
        label: 'Delete the comment',
        p: 0,
        no: ['My comment is gone! Interesting.', 'Ah, we delete now? I have more.', 'I wrote it again. And again.'],
        fx: { fans: -4 },
      },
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
