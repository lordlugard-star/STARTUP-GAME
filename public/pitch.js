// Pitch Night, every Saturday at the Founders hub: the investors, how you can start, and everything they may ask you.
// Words and small settings only. The rules are in rules/pitch.js and the numbers under pitchNight in balance.json.

export const JUDGES = {
  eyenga: { name: 'Madame Eyenga', job: 'Invests in people who sell', chat: 'Early backer' },
  oumarou: { name: 'Mr Oumarou', job: 'Wants you to grow', chat: 'Growth fund' },
  chantal: { name: 'Chantal', job: 'Accountant. She checks every number', chat: 'Chantal' },
};

// How you begin. fits: when this is a strong start (2), when it is only okay (1). Otherwise it falls flat.
export const STARTS = [
  {
    id: 'demo',
    label: 'Show the product, live',
    hint: 'Strong if it has few bugs',
    worth: f => (f.bugs < 5 ? 2 : f.bugs < 15 ? 1 : 0),
    back: [
      'It freezes in front of everybody. Somebody coughs.',
      'It works, after a second try.',
      'It just works. They lean forward.',
    ],
  },
  {
    id: 'numbers',
    label: 'Start with your numbers',
    hint: 'Strong if many people pay you',
    worth: f => (f.paying >= f.goodPaying ? 2 : f.paying >= f.goodPaying / 4 ? 1 : 0),
    back: [
      'The numbers are too small to start with. The room is quiet.',
      'Small numbers, but real ones. They nod.',
      'They write your numbers down. All of them.',
    ],
  },
  {
    id: 'story',
    label: 'Tell the story of one customer',
    hint: 'Strong if you made sales yourself',
    worth: f => (f.sales >= 4 ? 2 : f.sales >= 1 ? 1 : 0),
    back: [
      'You have no real customer to talk about. They notice.',
      'A good story. They wish there were more of them.',
      'You know this customer by name, and they can hear it.',
    ],
  },
];

// The questions. Every night has a few, picked for what is true about your startup.
// when: only asked if this is true. The facts (f) are in pitchFacts in rules/pitch.js. {words} in brackets are facts too.
// ask can be a list, then you hear another one each time.
// number: a question about your real numbers. The wrong answers are made from the right one.
// answers: [what you say, how good it is (2, 1 or 0), what they answer].
export const PITCH_QUESTIONS = [
  /* ---- do you know your numbers? ---- */
  {
    id: 'users',
    by: 'chantal',
    number: f => f.users,
    ask: [
      'How many people use it today? The real number.',
      'Close your phone. How many users do you have?',
      'I read a number in your letter. How many people use it today, really?',
      'If I count your users right now, where do I stop?',
    ],
  },
  {
    id: 'paying',
    by: 'chantal',
    when: f => f.paying > 0,
    number: f => f.paying,
    ask: [
      'Not the people who use it. The people who pay. How many?',
      'How many people paid you? I do not mean promised.',
      'Users are nice. How many of them pay?',
      'If nobody new comes from today, how many people still pay you?',
    ],
  },
  {
    id: 'income',
    by: 'chantal',
    when: f => f.income >= 100,
    number: f => f.income,
    cash: true,
    ask: [
      'How much does your startup bring in on a normal day?',
      'A normal day, no miracle, no holiday. What comes in?',
      'You wake up, you do nothing, you go to bed. How much came in?',
    ],
  },
  {
    id: 'month',
    by: 'chantal',
    when: f => f.month >= 1000,
    number: f => f.month,
    cash: true,
    ask: 'What was your revenue last month? The whole month.',
  },
  {
    id: 'costs',
    by: 'chantal',
    when: f => f.costs >= 500,
    number: f => f.costs,
    cash: true,
    ask: [
      'And what goes out in one day? Rent, pay and servers together.',
      'What does one day of this startup cost you, with everything?',
      'Everybody tells me what comes in. What goes out in a day?',
    ],
  },
  {
    id: 'owed',
    by: 'chantal',
    when: f => f.owed > 0,
    number: f => f.owed,
    cash: true,
    ask: [
      'How much money do your customers owe you right now?',
      'Bills that are written and not paid: how much is it, all together?',
    ],
  },
  {
    id: 'own',
    by: 'chantal',
    when: f => f.own < 100,
    number: f => f.own,
    percent: true,
    ask: [
      'You took money before. How much of the company is still yours?',
      'Which part of the company belongs to you today?',
      'If we sell it tomorrow, how much of the money is yours?',
    ],
  },

  /* ---- about what you built ---- */
  {
    id: 'buyers',
    by: 'eyenga',
    when: f => f.idea !== 'chat',
    fromIdea: 'buyers',
    ask: 'In two words. Who pays for this?',
  },
  {
    id: 'problem',
    by: 'oumarou',
    when: f => f.idea !== 'chat',
    fromIdea: 'problem',
    ask: 'Forget the app. What problem did you see with your own eyes?',
  },
  {
    id: 'chat',
    by: 'eyenga',
    when: f => f.idea === 'chat',
    ask: 'Everybody already has a chat app. Why would they change to yours?',
    answers: [
      ['Most will not. I look for one group that needs it.', 2, 'Good. Find them, and forget the rest.'],
      ['Ours has better colours, and you can change the background picture', 0, 'Colours. I see.'],
      ['We will add more features than the others', 1, 'The others have a thousand people adding features.'],
    ],
  },
  {
    id: 'bugs',
    by: 'oumarou',
    when: f => f.bugs >= 10,
    ask: 'I tried it on the way here. It froze two times. What happened?',
    answers: [
      ['It must be your phone', 0, 'My phone is new.'],
      ['I know these bugs. I fix them on Monday.', 2, 'You know them. That is what I wanted to hear.'],
      ['Every app in the world has some bugs, even the big ones', 1, 'True. Not every app freezes in front of me.'],
    ],
  },
  {
    id: 'free',
    by: 'eyenga',
    when: f => f.price === 'free',
    ask: 'Your product is free. So who pays you?',
    answers: [
      ['Money is not important to me. I do this to help people', 0, 'Then why are you standing here?'],
      ['Nobody yet. First they need it, then I put a price.', 2, 'So you have a plan. Do not wait too long.'],
      ['Maybe we will put adverts', 1, 'With {users} people, adverts will buy you one beignet.'],
    ],
  },
  {
    id: 'high',
    by: 'oumarou',
    when: f => f.price === 'high',
    ask: 'Your price is high for this town. Are you not afraid?',
    answers: [
      ['Fewer pay, but each brings more. I watch who leaves.', 2, 'You did the sum. Good.'],
      [
        'If they are serious about their work, they will pay. Quality has a price',
        1,
        'Some serious people also have rent.',
      ],
      ['Is it high? I did not check', 0, 'You did not check your own price.'],
    ],
  },
  {
    id: 'debts',
    by: 'eyenga',
    when: f => f.owed > 0,
    ask: 'Some of your customers have not paid. What do you do about it?',
    answers: [
      ['I do not like to disturb people', 0, 'It is your money. Disturb them.'],
      ['I hope that they pay at the end of the month, when salaries come', 1, 'Hope is not a bill.'],
      ['I write to each one, then I call', 2, 'Like that. Exactly like that.'],
    ],
  },
  {
    id: 'small',
    by: 'oumarou',
    when: f => f.users < 100,
    ask: 'You have {users} people. My family at Christmas is bigger. Why so few?',
    answers: [
      ['I sold to each of them myself. I know why they stay.', 2, 'Small, but you know them. I can work with that.'],
      ['We only started. When people hear about it, it will explode everywhere', 1, 'They all say explode.'],
      ['People here do not understand technology', 0, 'People here understand very well. They did not understand you.'],
    ],
  },
  {
    id: 'ten',
    by: 'oumarou',
    when: f => f.users >= 100,
    ask: 'You have {users} people. How do you get ten times more?',
    answers: [
      ['With a big advert on television, just before the football', 0, 'My money, on television. No.'],
      ['I see who brings friends, and find more like them', 2, 'That is how it is done.'],
      ['I promote more, every day', 1, 'More of the same. It helps, a little.'],
    ],
  },
  {
    id: 'alone',
    by: 'oumarou',
    when: f => f.staff === 0,
    ask: 'You do everything alone. What happens if you are sick for a week?',
    answers: [
      ['I am never sick, and I can also work from my bed', 0, 'You look tired already.'],
      ['Today it would stop. My first hire fixes that.', 2, 'An honest answer, with a plan inside.'],
      ['My friend Kevin can help', 1, 'Does Kevin know that?'],
    ],
  },
  {
    id: 'team',
    by: 'eyenga',
    when: f => f.staff > 0,
    ask: 'Two people in your team stop talking to each other. What do you do?',
    answers: [
      ['They are adults. I leave them alone and it will pass in some days', 1, 'Sometimes. Sometimes they both leave.'],
      ['I hear each of them, then we decide together', 2, 'You have done this before. I can tell.'],
      ['I let both go and hire new ones', 0, 'And next month you do it again?'],
    ],
  },
  {
    id: 'debt',
    by: 'chantal',
    when: f => f.cash < 0,
    ask: 'Your account is below zero. Did you think I would not see it?',
    answers: [
      ['It is a mistake of the bank', 0, 'I called the bank.'],
      ['I am below zero, yes. I know why, and I work at night to close it.', 2, 'Good. You said it before I had to.'],
      ['It will be fine next week', 1, 'Which week is next week?'],
    ],
  },

  /* ---- about you ---- */
  {
    id: 'marks',
    by: 'eyenga',
    when: f => f.school && f.grade < 10,
    ask: 'Your average at school is {grade} out of 20. Why should I trust you with money?',
    answers: [
      ['School is useless', 0, 'I went to school. So did my money.'],
      ['That is my fault. But look at what I built.', 2, 'You do not hide. I respect that.'],
      ['The teacher does not like me, and he marks me lower than the others', 1, 'Teachers. Always teachers.'],
    ],
  },
  {
    id: 'goodmarks',
    by: 'eyenga',
    when: f => f.school && f.grade >= 12,
    ask: 'You are good at school. In two years you take a safe job and forget this. No?',
    answers: [
      ['Maybe. I do not know yet', 1, 'Honest. But I cannot invest in maybe.'],
      ['Of course not! Never! I will do this until I am eighty years old!', 0, 'Too fast. You did not even think.'],
      ['My customers call on Sundays, and I answer.', 2, 'Ha! I believe you.'],
    ],
  },
  {
    id: 'out',
    by: 'chantal',
    when: f => f.out,
    ask: 'You lost your place at school. Will you also stop this when it gets hard?',
    answers: [
      ['I did not plan my days. Now I do.', 2, 'You learned it the expensive way. But you learned.'],
      ['School was not for me', 1, 'And if we are not for you either?'],
      ['Who told you that?', 0, 'Everybody told me that.'],
    ],
  },
  {
    id: 'clash',
    by: 'oumarou',
    when: f => f.school,
    ask: 'Your exam and your biggest client are on the same morning. Where are you?',
    answers: [
      ['With the client. Always', 1, 'Your mother is not here, so I will say it: no.'],
      ['I call the client two days before and move the meeting', 2, 'A phone call. So simple, and nobody does it.'],
      ['I will see on that day', 0, 'On that day it is too late to see.'],
    ],
  },
  {
    id: 'parents',
    by: 'eyenga',
    when: f => f.school && f.trust < 40,
    ask: 'What do your parents say about all this?',
    answers: [
      ['They are very proud, and they tell the whole street about me', 0, 'I know your father. Try again.'],
      ['They worry. I show them results, not speeches.', 2, 'My father was the same. Go on.'],
      ['It is not their business', 1, 'They pay for your room, so it is a little bit their business.'],
    ],
  },
  {
    id: 'lies',
    by: 'chantal',
    when: f => f.lies > 0,
    ask: 'People say you do not always tell your parents the truth. Will you lie to me too?',
    answers: [
      ['I never lie', 0, 'That is the first one.'],
      ['I did, and it cost me. You get bad news first.', 2, 'The bad numbers first. I will hold you to that.'],
      ['That is private', 1, 'It is. Money is not.'],
    ],
  },
  {
    id: 'pool',
    by: 'oumarou',
    when: f => f.pool >= 5,
    ask: 'I hear that you are at the game house a lot. Are you a founder, or a pool player?',
    answers: [
      ['Pool teaches business', 1, 'It teaches pool.'],
      ['Me? I have never been there', 0, 'Old Sam is my cousin.'],
      ['I play when the work is done. Ask my customers.', 2, 'Good. Then teach me that corner shot.'],
    ],
  },
  {
    id: 'villa',
    by: 'chantal',
    when: f => ['villa', 'dune'].includes(f.home),
    ask: 'You live in the GRA. Why do you need our money?',
    answers: [
      ['For the garden, and a small pool behind the house', 0, 'Next question.'],
      ['My rent is my problem. Your money goes into sales.', 2, 'Two pockets. That is how it should be.'],
      ['Everybody needs money', 1, 'True, and it tells me nothing.'],
    ],
  },

  /* ---- for everybody ---- */
  {
    id: 'use',
    by: 'eyenga',
    ask: 'I give you money tonight. What do you do with it on Monday?',
    answers: [
      ['A nice office first, so that people take us seriously', 0, 'I have seen many nice empty offices.'],
      ['I build all the features that people have asked me for since the start', 1, 'And who will use them?'],
      ['I pay someone to sell, and save for bad months', 2, 'Bad months. So you know that they come.'],
    ],
  },
  {
    id: 'copy',
    by: 'oumarou',
    ask: 'A big company copies you tomorrow. What then?',
    answers: [
      ['Nobody can copy my idea, because I have not told anybody how it works', 0, 'I could copy it before dinner.'],
      ['They can copy the app, not my customers.', 2, 'No, they do not. Very good.'],
      ['I will make it cheaper than theirs', 1, 'They can lose money for longer than you can.'],
    ],
  },
  {
    id: 'no',
    by: 'oumarou',
    ask: 'We all say no tonight. What happens to your startup?',
    answers: [
      ['Then it is finished', 0, 'Then it was never there.'],
      ['It goes on. Slower, but it goes on.', 2, 'That is the answer I wait for every Saturday.'],
      ['I will come back next Saturday', 1, 'Come back with something new, then.'],
    ],
  },
  {
    id: 'learned',
    by: 'eyenga',
    ask: 'What did your last customers teach you?',
    answers: [
      ['That they buy when I listen first and speak second', 2, 'Some people need ten years to learn that.'],
      ['That they like the app', 1, 'People are polite. What do they do?'],
      ['Nothing. I am the one who teaches them, that is my work', 0, 'Hmm.'],
    ],
  },
  {
    id: 'light',
    by: 'chantal',
    ask: 'The light goes off for two days. What do your customers do?',
    answers: [
      ['They wait', 1, 'Or they go back to their notebook.'],
      ['That will not happen', 0, 'In which town do you live?'],
      ['The last page stays on their phone', 2, 'So you thought about it. Most did not.'],
    ],
  },
  {
    id: 'worst',
    by: 'chantal',
    ask: 'What is the worst thing about your startup? Be quick.',
    answers: [
      ['There is nothing bad about it. I checked everything two times', 0, 'Then you have not looked.'],
      ['I work too much', 1, 'Everybody says that one.'],
      ['It depends on me too much. I am changing that first.', 2, 'You looked in the mirror. Good.'],
    ],
  },
  {
    id: 'worth',
    by: 'chantal',
    ask: 'A quick sum. I pay 200,000 FCFA for 10% of your company. How much is the whole company worth?',
    answers: [
      ['2,000,000 FCFA', 2, 'Quick. You will not be cheated easily.'],
      ['220,000 FCFA', 0, 'At that price I buy all of it.'],
      ['1,000,000 FCFA', 0, 'No. Please never sign a paper alone.'],
    ],
  },
];

export const NUMBER_SAYS = {
  right: [
    'That is also what I have here.',
    'Exact. Most people guess.',
    'Correct. You look at your numbers.',
    'Yes. I had to look it up. You did not.',
    'To the last one. Good.',
    'Right. We can go on.',
    'That is the number. No drum, no story. I like it.',
  ],
  low: [
    'It is more than that. You do not know your own startup?',
    'Better than you think, and you did not know it.',
    'It is more. Be proud, and then learn it by heart.',
    'Too low. You sell yourself cheap, and by mistake.',
    'No, higher. Somebody here does not look at good news.',
  ],
  high: [
    'That is not what I have here. You made it bigger.',
    'I have the real number in front of me. It is lower.',
    'That is a nice number. It is not yours.',
    'It is less. I wonder if you did not know, or if you hoped that I do not.',
    'Lower. And I wrote down what you said.',
  ],
};
export const IDEA_SAYS = ['Clear. I understand it now.', 'Hmm. That is not what your product does.'];
export const FREEZE = 'You open your mouth, and nothing comes out. They look at the clock.';

export const NIGHT = {
  host: 'Nadia',
  invite:
    'Pitch Night is today at the hub, 16:00 to 19:00. Three investors, and they ask what they want. Look at your numbers before you come.',
  offer: [
    'I heard enough. I want to be part of this.',
    'I came here for the free drinks. Now I want to invest.',
    'You can stop. I am in.',
  ],
  haggleYes: 'You ask for a lot. Fine. You will be a hard boss, and I like that.',
  haggleNo: 'No. And because you asked, I looked again. This is what I can give.',
  no: 'Not today. Come back when you can answer us with your eyes closed.',
  signed: 'The money is sent. Spend it like it is your last, and send me your numbers.',
  mum: 'Tantine Rose says that people in suits gave you money. Is it a loan? Eat something, and call me.',
};
