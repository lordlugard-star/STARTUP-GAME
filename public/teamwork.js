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
  finance: [
    'Who bought four chargers? I have the receipt. I want the story.',
    'The books are closed for today. They are right to the last franc.',
    'Somebody paid us before I called. I keep a copy of it on the wall.',
    'Please, receipts. With a date. Not on a napkin.',
    'I printed the week on one page. It is the good kind of page.',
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
// text can be a list, then a different one is taken each time, also what they say back. when: only if this is true.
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
    text: [
      'Another app? {it}? We are still busy with {other}. Too many changes, boss. Who works on what now?',
      'I come in, I sit down, and we have a second app. {it}. Does {other} know? Who does what now?',
      'Hey, wait. Yesterday it was only {other}. Now also {it}. Boss, slowly. Who works on it?',
      '{it}? Nice name. And when do we do it, at night? {other} is not finished. What is the plan?',
      'I told my family that I build {other}. Now I have to explain {it} too. So which one is mine, boss?',
      'Please do not say that {it} is “only a small thing”. {other} was also a small thing. Who takes it?',
      'Two names on the door, {it} and {other}, and the same number of chairs. Who works on what, boss?',
      'Okay, {it}. I am not against it. I am only tired in advance. How do we share the work with {other}?',
      'My notebook says {other} on every page. Do I buy a new one for {it}, or does somebody else?',
      'Every time I understand this company, it changes. Now {it}. Tell me one thing: who does what?',
    ],
    choices: [
      {
        label: 'You stay on {other}. I find new people for {it}',
        hint: 'They remember it',
        a: 10,
        seek: 1,
        say: [
          [
            'Good. Then I can finish one thing in my life.',
            'That is fair. The new ones can have my old mouse.',
            'Thank you. I was already looking for a second head.',
            'Good. But find them soon, I know how “soon” works here.',
          ],
        ],
      },
      {
        label: 'Everybody works on both for now',
        hint: 'Both move, but they get tired',
        a: -4,
        both: 1,
        say: [
          [
            'So two jobs. And one salary?',
            'Both. Okay. “For now”, you said. I wrote that down, with the date.',
            'Then we do both, and none of us does it well. But we try, boss.',
            'Okay. I tell my evenings that I cannot come.',
          ],
        ],
      },
      {
        label: 'Trust me. I have a plan',
        a: -4,
        say: [
          [
            'A plan. Okay. I liked the last plan too.',
            'Is it written somewhere, or only in your head?',
            'I trust you. I would trust you more with a list of names.',
          ],
        ],
      },
    ],
  },
  {
    id: 'twice',
    never: 1, // only comes from somebody who works on two products, see overworked in rules/products.js
    text: [
      'Boss, I work on {it} and on {other}. That is two jobs, and I am paid for one. Can we talk?',
      'I did the sum last night. {it} plus {other} is two. My pay is still one. Something is wrong with the sum.',
      'I like both, I do. But I go home when the street is empty. Two apps, one pay. How do we fix it?',
      'My landlord asked if I have a second job. I said yes: {other}. He asked what it pays. What do I tell him?',
      'I am not angry, boss. I just want you to know that {it} gets my morning, {other} gets my evening, and I get nothing.',
      'Can I say something? When {it} breaks, you call me. When {other} breaks, you call me. My pay does not call.',
      'Two products, two lists, two people asking me “is it ready?”. One salary. Do you think that is right?',
      'A friend does one app somewhere else and earns what I earn. I do {it} and {other}. Let us talk, please.',
      'I ate lunch at four today, between {it} and {other}. I do not mind the work. I mind the pay.',
      'I waited some days to see if you notice it yourself. I do two jobs. Can we talk about money?',
    ],
    choices: [
      {
        label: 'You are right. 30% more from today',
        hint: 'They get less tired of it',
        a: 22,
        raise: 0.3,
        paid: 1,
        say: [
          [
            'Now it is two jobs and a bit more than one salary. I can live with that.',
            'You did not even argue. Thank you, boss. Tonight I pay for the drinks.',
            'That is a real answer. My landlord says thank you too.',
            'Good. Then I do not have to call my friend back.',
          ],
        ],
      },
      {
        label: 'Then do only {it} from now on',
        hint: '{other} loses their work',
        a: 8,
        one: 1,
        say: [
          [
            'Thank you. Tell the other one that I loved it.',
            'Only {it}. I feel ten kilos lighter.',
            'That also works. Sleep is a kind of money.',
          ],
        ],
      },
      {
        label: 'Hold on a little longer',
        a: -14,
        say: [
          [
            'A little. I write down the date.',
            'Okay. I hold on. With one hand.',
            'That is what they said at my last place. I am not there any more.',
          ],
        ],
      },
    ],
  },
  // Only with several products. {it} is one that they work on, {other} the other one.
  {
    id: 'mixedup',
    when: S => S.severalProducts,
    text: 'I sent the news of {it} to all the customers of {other}. All of them. They ask what it is. What do I write back?',
    choices: [
      {
        label: 'Say sorry, and show them {it} properly',
        hint: 'Costs you energy, brings hype',
        a: 8,
        fx: { energy: -6, hype: 8 },
        say: ['Two of them want to try it. I will make mistakes more often.'],
      },
      { label: 'A short “sorry, wrong list”', a: 2, say: ['Sent. To the right list this time. I checked four times.'] },
      { label: 'How can that happen?', a: -12, say: ['Two apps, two lists, one tired finger. Like that.'] },
    ],
  },
  {
    id: 'first',
    pair: 1,
    when: S => S.severalProducts,
    text: 'I say we finish {it} first. {b} says {other} first. We have said it for an hour. Boss?',
    reply: 'I only said it because it is true.',
    choices: [
      {
        label: '{it} first',
        a: 10,
        b: -8,
        fx: { points: 6 },
        say: ['You see?', 'Fine. I will not say anything on Friday.'],
      },
      { label: '{other} first', a: -8, b: 10, say: ['Okay. I go and get some air.', 'Thank you. Back to work.'] },
      {
        label: 'Coffee for both of you. Then you decide together',
        hint: '1,500 FCFA',
        a: 6,
        b: 6,
        fx: { cash: -1500 },
        say: ['We agreed. We take turns.', 'We agreed that the coffee was good.'],
      },
    ],
  },
  {
    id: 'oneapp',
    when: S => S.severalProducts,
    text: 'What if we put {it} and {other} into one app? I drew it. It looks good, or I am tired.',
    choices: [
      {
        label: 'Show me. We look at it for an hour',
        hint: 'Costs you energy, brings building points',
        a: 14,
        fx: { energy: -8, points: 14 },
        say: ['It does not work, but half of the drawing is useful for {it}!'],
      },
      { label: 'No. Two things for two kinds of people', a: 2, say: ['True. My drawing was mostly arrows anyway.'] },
      { label: 'Please, no new ideas this week', a: -10, say: ['I put it in the drawer, with the others.'] },
    ],
  },
  {
    id: 'sameserver',
    when: S => S.severalProducts,
    text: 'When many people open {it}, {other} gets slow. They live on one server, like cousins in one room.',
    choices: [
      {
        label: 'Give each of them a room of its own',
        hint: '12,000 FCFA, removes bugs',
        a: 12,
        fx: { cash: -12000, bugs: -5 },
        say: ['Done. You can hear the silence.'],
      },
      {
        label: 'We clean up tonight, you and me',
        hint: 'Costs you energy, removes bugs',
        a: 8,
        fx: { energy: -10, bugs: -3 },
        say: ['We threw away so much. Why did we keep pictures of a goat?'],
      },
      { label: 'Cousins survive that', a: -6, fx: { bugs: 2 }, say: ['They do. They also fight.'] },
    ],
  },
  {
    id: 'jealous',
    when: S => S.severalProducts,
    text: 'You ask about {other} three times a day. You never ask about {it}. We are also here, boss.',
    choices: [
      {
        label: 'You are right. Show me everything',
        hint: 'Costs you energy',
        a: 16,
        fx: { energy: -6 },
        say: ['Sit down. It takes an hour. I made slides.'],
      },
      { label: 'No question means that I trust you', a: 6, say: ['Hm. That is a nice way to say it.'] },
      { label: 'It has the bigger numbers', a: -14, say: ['Numbers grow where somebody looks.'] },
    ],
  },
  {
    id: 'bothsale',
    when: S => S.severalProducts,
    text: 'A man wants to pay for {it} only if he gets {other} for free. He is standing next to me. What do I say?',
    choices: [
      {
        label: 'Yes. Two weeks free, then he pays',
        a: 8,
        fx: { hype: 6 },
        say: ['He said yes, and told his brother on the phone.'],
      },
      { label: 'Two products, two prices', a: 2, say: ['He laughed. He is still standing here. I think he likes me.'] },
      { label: 'You decide, you know him', a: 10, fx: { hype: 3 }, say: ['Then half price. We shook hands on it.'] },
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
