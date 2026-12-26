// What your team says in the group chat, and what you can answer.
// {a} is the person who writes, {b} is the teammate they talk about. Only words and small settings live here.

// Small talk, by the job of the person who writes.
export const SMALL_TALK = {
  builder: [
    'Please, nobody touches the first page today. It is held together by hope.',
    'It works. I do not know why, so nobody move.',
    'The light was gone at my place all night. I wrote code by candle, like in the old days.',
    'Who wrote this function? ... It was me.',
  ],
  tester: [
    'Found one. If you press the button twice, it charges twice.',
    "I tested it on my mother's phone. It is a massacre.",
    'Everything is green today. I do not trust it.',
    'Bug number 40 is back. We should give it a name.',
  ],
  promoter: [
    'A lady at the bus stop was using our app. I almost cried.',
    'Our post passed 200 likes. The comments are... mixed.',
    'I need one true story from a customer. Anybody?',
    'I put our name on the wall of the photocopy shop.',
  ],
  social: [
    'Somebody wrote to us at four in the morning. I answered at nine. They call that slow.',
    'The comments are kind today. I took a picture, in case it never happens again.',
    'Boss, your best post is still the one with the typing mistake.',
    'I blocked nobody today. That is growth.',
  ],
  secretary: [
    'Whoever took my pen has until noon.',
    'A man called for the boss. I said the boss is in a meeting. The boss was asleep.',
    'I put your names on the cups. Now nobody can say it was not them.',
    'In the ministry we had three stamps for this. Here we just do it. I like it.',
  ],
};
export const WELCOME = [
  'Hello everybody. Happy to be here.',
  'Good morning, team. Where do I sit?',
  'Hi all. I brought groundnuts.',
  'Hello! Which one of you is the funny one?',
  'Good day, everybody. Is this chair free?',
  'Hi. I tried the app on the way here. I have questions.',
];
export const GOODBYE = {
  ended: 'That was my last day. Thank you, everybody.',
  angry: 'I am done. I found a place where people answer me.',
  fired: '{a} has left the chat.',
};

// A problem that waits for your answer. pair: it needs two people. a and b in fx change how happy they are; the rest works like moments.js.
// by: only somebody with this job can write it.
// hire: see below. raise: pay goes up by this part. off: no work tomorrow. bonus: days of pay given at once.
export const ISSUES = [
  {
    id: 'code',
    pair: 1,
    by: 'builder',
    text: '{b} changed my code without asking, and now it is broken. I fixed it at two in the morning.',
    reply: 'It worked on my computer.',
    choices: [
      { label: '{a} is right. {b}, ask before you change it', a: 14, b: -14, say: ['Thank you.', 'Okay. Noted.'] },
      {
        label: 'Both of you, call me now. We fix it together',
        hint: 'Costs you energy, removes bugs',
        a: 6,
        b: 6,
        fx: { energy: -10, bugs: -6 },
        say: ['Fine. It was a good call.', 'We should do that every Monday.'],
      },
      {
        label: 'I do not care who. Just finish it',
        a: -14,
        b: -6,
        fx: { points: 10, bugs: 4 },
        say: ['...', 'Okay boss.'],
      },
    ],
  },
  {
    id: 'credit',
    pair: 1,
    text: '{b} showed my work to the customer and said "I made this".',
    reply: 'I said WE. I am almost sure I said we.',
    choices: [
      {
        label: 'From now on, everybody shows their own work',
        a: 10,
        b: 0,
        say: ['That is all I wanted.', 'Fair enough.'],
      },
      {
        label: '{b}, say sorry here, in front of everybody',
        a: 16,
        b: -18,
        say: ['Thank you, boss.', 'Sorry. Happy now?'],
      },
      { label: 'We are one team. It does not matter', a: -16, b: 4, say: ['It matters to me.', 'Exactly.'] },
    ],
  },
  {
    id: 'late',
    pair: 1,
    late: 1, // b really came late in the last days, see the list in the chat
    text: '{b} comes late, and I open the office alone.',
    reply: 'I live on the other side of town, and there was no taxi.',
    choices: [
      { label: "Nine o'clock is for everybody", a: 10, b: -10, say: ['Finally.', 'Then I need a taxi at six...'] },
      {
        label: '{b} can start late and finish late',
        a: -4,
        b: 14,
        say: ['And me? I also have a life.', 'Thank you! You will see the work.'],
      },
      {
        label: 'I pay the taxi this week',
        hint: '3,000 FCFA',
        a: 4,
        b: 12,
        fx: { cash: -3000 },
        say: ['Okay. That solves it.', 'You are serious? Thank you.'],
      },
    ],
  },
  {
    id: 'loud',
    pair: 1,
    text: 'Please, somebody tell {b} that earphones exist.',
    reply: 'It is gospel. It helps everybody.',
    choices: [
      {
        label: "Music after four o'clock only",
        a: 6,
        b: 2,
        say: ['I can live with that.', "Four o'clock, big concert."],
      },
      {
        label: 'I like the music',
        a: -10,
        b: 10,
        fx: { fun: 8 },
        say: ['Of course you do.', 'You see? The boss has taste.'],
      },
      { label: 'Silence in the office. Always', a: 6, b: -12, say: ['Thank you.', 'It is like a bank in here now.'] },
    ],
  },
  {
    id: 'raise',
    text: 'Can we talk about pay? Another company offered me more. I like it here, but I also have rent.',
    choices: [
      { label: 'You earned it. 15% more from today', a: 24, raise: 0.15, say: ['I will not make you regret it.'] },
      {
        label: 'Not every day, but here is a bonus now',
        hint: 'Three days of pay, once',
        a: 14,
        bonus: 3,
        say: ['That helps. We talk again next month.'],
      },
      {
        label: '1% of the company, not cash',
        a: 20,
        fx: { own: -1 },
        say: ['So I am also an owner? My mother will not believe it.'],
      },
      { label: 'We cannot do it now', a: -20, say: ['I understand. I will think about it.'] },
    ],
  },
  {
    id: 'tired',
    text: 'I have not slept properly this week. Can I take tomorrow?',
    choices: [
      {
        label: 'Take it. Come back rested',
        hint: 'No work tomorrow',
        a: 22,
        off: 1,
        say: ['Thank you. Phone off, see you after.'],
      },
      { label: 'Work from home tomorrow', a: 8, say: ['Better than nothing.'] },
      { label: 'We are all tired', a: -16, say: ['Okay.'] },
    ],
  },
  {
    id: 'charger',
    text: 'My charger is dead. I am at 9%. After that, I am only decoration.',
    choices: [
      { label: 'Buy a new one', hint: '6,000 FCFA', a: 10, fx: { cash: -6000 }, say: ['Bought. I am alive.'] },
      {
        label: 'Take mine for today',
        hint: 'You build less',
        a: 14,
        fx: { points: -8 },
        say: ['You are a good boss. A slow one, today.'],
      },
      { label: 'Find a way', a: -10, off: 1, say: ['The way is that I go home.'] },
    ],
  },
  {
    id: 'idea',
    text: 'I had an idea in the taxi. Give me one day on it. It could be big, or it could be nothing.',
    choices: [
      { label: 'Go. One day', a: 14, fx: { points: 28, bugs: 4 }, say: ['It is not nothing! Come and see.'] },
      { label: 'Write it down, we look at it later', a: -2, say: ['"Later". I know that word.'] },
      { label: 'Do your own job first', a: -14, say: ['Understood.'] },
    ],
  },
  // Too much work for the people you have. hands: the job that is missing, see handsNeeded in rules/team-life.js.
  // {bugs} and {days} are the real numbers. hire: you promise it, and they remember.
  {
    id: 'hands-tester',
    hands: 'tester',
    text: 'It is too much, boss. {bugs} bugs now, and we do not get them down any more. We need one more tester.',
    choices: [
      {
        label: 'You are right. I will find somebody',
        hint: 'They remember it',
        a: 6,
        hire: 1,
        say: ['Thank you. Before we all go crazy, please.'],
      },
      {
        label: 'I sit down and fix some of them myself',
        hint: 'Costs you energy, removes bugs',
        a: 4,
        fx: { energy: -12, bugs: -5 },
        say: ['The boss with a bug list. I take a picture.'],
      },
      { label: 'Not now. We manage', a: -8, say: ['We manage. Okay.'] },
    ],
  },
  {
    id: 'hands-builder',
    hands: 'builder',
    text: 'I counted. Like this, we need {days} more days for the next level. With one more builder it goes much faster.',
    choices: [
      {
        label: 'Good point. I will find a builder',
        hint: 'They remember it',
        a: 6,
        hire: 1,
        say: ['Somebody who writes comments in the code, please.'],
      },
      {
        label: 'I build with you tonight',
        hint: 'Costs you energy, brings points',
        a: 5,
        fx: { energy: -12, points: 14 },
        say: ['Then I bring the coffee.'],
      },
      { label: 'Slowly is fine', a: -3, say: ['Okay. Slowly it is.'] },
    ],
  },
  {
    id: 'hands-promoter',
    hands: 'promoter',
    text: 'We build and we build, and outside nobody knows our name. Can we get somebody who talks to people?',
    choices: [
      {
        label: 'Yes. I will find a promoter',
        hint: 'They remember it',
        a: 6,
        hire: 1,
        say: ['Good. Not me, I get red when I speak.'],
      },
      {
        label: 'I do the talking myself',
        hint: 'Costs you energy, brings hype',
        a: 2,
        fx: { energy: -8, hype: 8 },
        say: ['Then please, more than one post a month.'],
      },
      { label: 'Good work speaks for itself', a: -6, say: ['It speaks very quietly.'] },
    ],
  },
  {
    id: 'another',
    never: 1, // only comes when you begin a second product, see teamHears in rules/products.js
    text: 'Another app? {it}? We are still busy with {other}. Too many changes, boss. Who works on what now?',
    choices: [
      {
        label: 'You stay on {other}. I find new people for {it}',
        hint: 'They remember it',
        a: 10,
        seek: 1,
        say: ['Good. Then I can finish one thing in my life.'],
      },
      {
        label: 'Everybody works on both for now',
        hint: 'Both move, but they get tired',
        a: -4,
        both: 1,
        say: ['So two jobs. And one salary?'],
      },
      { label: 'Trust me. I have a plan', a: -4, say: ['A plan. Okay. I liked the last plan too.'] },
    ],
  },
  {
    id: 'twice',
    never: 1, // only comes from somebody who works on two products, see overworked in rules/products.js
    text: 'Boss, I work on {it} and on {other}. That is two jobs, and I am paid for one. Can we talk?',
    choices: [
      {
        label: 'You are right. 30% more from today',
        hint: 'They get less tired of it',
        a: 22,
        raise: 0.3,
        paid: 1,
        say: ['Now it is two jobs and one and a half salaries. I can live with that.'],
      },
      {
        label: 'Then do only {it} from now on',
        hint: '{other} loses their work',
        a: 8,
        one: 1,
        say: ['Thank you. Tell the other one that I loved it.'],
      },
      { label: 'Hold on a little longer', a: -14, say: ['A little. I write down the date.'] },
    ],
  },
  {
    id: 'unpaid',
    never: 1, // only comes when you are in debt
    text: 'Boss, the money did not come today. Is there a problem?',
    choices: [
      { label: 'Tell them the truth', a: 6, say: ['Thank you for saying it. We can hold on a little. A little.'] },
      { label: 'It is the bank. Tomorrow', a: -8, say: ['The bank. Okay.'] },
    ],
  },
];

// What you can say without waiting for a problem. Each one works once a day, while they are there.
// What they answer depends on how they are, see REPLIES in team-life.js.
export const SAY = {
  thanks: { label: 'Thank the team', text: 'I see what you are doing. Thank you.', mood: 6 },
  report: { label: 'Ask how it goes', text: 'How is it going, everybody?', mood: 0 },
  push: { label: 'Push hard today', text: 'Today we give everything. One big push.', mood: -9 },
  food: { label: 'Order food', text: '{meal} is on me. Say what you want.', mood: 11 },
};
