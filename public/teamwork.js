// What your team says in the group chat, and what you can answer.
// {a} is the person who writes, {b} is the teammate they talk about. Only words and small settings live here.
// All of it was written by Claude for Lugard to review.

// Small talk, by the job of the person who writes.
export const SMALL_TALK = {
  builder: [
    'Good morning. Do not touch the login page today, please.',
    'It works. I do not know why, so nobody move.',
    'Light is gone at my place. I am coming to the office.',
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
};
export const WELCOME = [
  'Hello everybody. Happy to be here.',
  'Good morning, team. Where do I sit?',
  'Hi all. I brought groundnuts.',
];
export const GOODBYE = {
  ended: 'That was my last day. Thank you, everybody.',
  angry: 'I am done. I found a place where people answer me.',
  fired: '{a} has left the chat.',
};

// A problem that waits for your answer. pair: it needs two people. a and b in fx change how happy they are; the rest works like moments.js.
// by: only somebody with this job can write it.
// raise: pay goes up by this part. off: no work tomorrow. bonus: days of pay given at once.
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
    text: '{b} came at eleven again. I open the office alone every morning.',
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

// What you can say without waiting for a problem. Each one works once a day.
export const SAY = {
  thanks: {
    label: 'Thank the team',
    text: 'I see what you are doing. Thank you.',
    mood: 6,
    answers: ['We are together.', 'Thank you boss!', 'Can I print this message?'],
  },
  report: { label: 'Ask what they did', text: 'What did everybody do today?', mood: 0 },
  push: {
    label: 'Push hard today',
    text: 'Today we give everything. One big push.',
    mood: -9,
    answers: ['Okay. Coffee is on you.', 'Let us go.', 'Again?'],
  },
  food: {
    label: 'Order food',
    text: 'Lunch is on me. Say what you want.',
    mood: 11,
    answers: ['Chicken!', 'I will not say no.', 'This is the best company in town.'],
  },
};
