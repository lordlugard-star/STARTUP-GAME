// The story: every line people say, what you can build, and who you sell to.
// Only words and small settings live here, so it is safe to change. Prices and other numbers are in balance.json.
// Lines marked PLACEHOLDER were written by Claude and wait for real ones from Lugard.

// PLACEHOLDER: what Dad says when the game opens. Each answer changes how much he trusts you.
export const OPENING = [
  { who: 'Dad', text: 'Count it well. Fifty thousand. {school}', next: 'Go on' },
  {
    who: 'Dad',
    text: 'I borrowed part of it. The school wants it by Friday. {path}',
    choices: [
      { label: 'Yes, Dad. I will pay it by Friday.', trust: 5, reply: 'Good. Finish school first. The rest can wait.' },
      {
        label: 'Dad, I also want to start a business.',
        trust: -5,
        reply: 'Business? With which money? Your mates are reading their books. Pass your exams, then we can talk.',
      },
    ],
  },
];
export const AFTER_OPENING =
  'Dad goes home. The fees are in your pocket, mixed with your own small money. Nobody is checking.';

// Messages that come by themselves in the morning. {grade} and {money} are filled in by the game. PLACEHOLDER lines.
export const NEWS = {
  notice: { title: 'The school wrote to your parents' },
  feesLate: {
    title: 'The school called Dad',
    text: 'Dad: "The fees are not paid? So where is my money?" You are out of class until you pay, and there is now a late fine of {fine}.',
  },
  goodWeek: {
    title: 'Sunday call from home',
    text: 'Your average is {grade} out of 20. Mum: "You see? When you want, you can." She sends you {money}.',
  },
  goodWeekNoMoney: {
    title: 'Sunday call from home',
    text: 'Your average is {grade} out of 20. Mum: "Good. Your school took all our money, so I am sending you a prayer."',
  },
  badWeek: {
    title: 'Sunday call from home',
    text: 'Your average is {grade} out of 20, and you need {pass}. Dad: "This is what I am paying for?" No pocket money this week.',
  },
  examFail: {
    title: 'You failed the semester',
    text: 'Your semester average is {grade} out of 20, and you need {pass}. The school office: "This is a warning. If it happens again, you lose your place."',
  },
  examBarred: {
    title: 'You failed the semester',
    text: 'You were never on the register of some subjects, so you could not sit their exams. Your semester average is {grade} out of 20, and you need {pass}. The school office: "This is a warning. If it happens again, you lose your place."',
  },
  examPass: {
    title: 'You passed the semester',
    text: 'Your semester average is {grade} out of 20. Dad says nothing for a moment. Then: "I will tell your uncle."',
  },
  out: {
    title: 'You lost your place at school',
    text: 'Two bad semesters. Your classmates stop using what you built, and Dad stops paying your room. But the whole day is yours now, and some people build like that. If you want to go back, the School app takes you for {back}.',
  },
  cutOff: {
    title: 'Dad has had enough',
    text: 'Dad: "Since you are now a big boss, pay your own rent." From today the room costs you {rent} a day, until he trusts you again.',
  },
};

// What you can build. no = its number in the list of 30. unlock = the actions that let you see the problem.
// build and sell: 1 easy, 3 hard. pays = money you get for each sale, in FCFA. growth = how well it spreads by itself.
// subjects = what you can study that helps this startup most, and why.
// fit = how much each person needs it: 0 not at all, 1 a little, 2 a lot.
export const IDEAS = {
  chat: {
    no: 30,
    name: 'Yet another chat app',
    short: 'a new chat app',
    buyers: 'Nobody, really',
    build: 1,
    sell: 3,
    pays: 1000,
    growth: 0.3,
    unlock: [],
    how: '',
    problem: 'You had this idea in the shower. Everybody already has a chat app.',
    subjects: {
      design: 'It must feel better than the one they have',
      marketing: 'You must give people a reason to change',
      networks: 'Messages must arrive at once',
      crypto: 'People write private things',
    },
    fit: { solange: 0, talla: 0, junior: 0, kevin: 0, rose: 0, grace: 0 },
  },
  past: {
    no: 12,
    name: 'Past questions with an AI tutor',
    short: 'past exam questions with an AI tutor',
    buyers: 'Students',
    build: 1,
    sell: 1,
    pays: 3000,
    growth: 1,
    unlock: ['class'],
    how: 'Go to class.',
    problem: 'The whole class photocopies the same old exam papers, and nobody can explain the answers.',
    subjects: {
      ai: 'The tutor must explain the answers',
      data: 'It finds the questions that come back every year',
      communication: 'A hard answer needs simple words',
      maths: 'Half of the questions are sums',
    },
    fit: { solange: 1, talla: 0, junior: 2, kevin: 2, rose: 1, grace: 1 },
  },
  pay: {
    no: 1,
    name: 'Daily pay tracker for site workers',
    short: 'a daily pay list for your site',
    buyers: 'Site bosses',
    build: 1,
    sell: 3,
    pays: 10000,
    growth: 0.9,
    unlock: ['site'],
    how: 'Work a day at the chantier.',
    problem: 'On pay day everyone shouts, because no one agrees on who worked which day.',
    subjects: {
      management: 'You know how a team and its days work',
      accounting: 'A pay list must be exact',
      databases: 'Hundreds of days, and none may be lost',
      physics: 'You speak the language of the site',
    },
    fit: { solange: 1, talla: 2, junior: 0, kevin: 1, rose: 1, grace: 0 },
  },
  invoice: {
    no: 11,
    name: 'Invoices and payment reminders',
    short: 'invoices that remind people to pay',
    buyers: 'Freelancers',
    build: 1,
    sell: 2,
    pays: 5000,
    growth: 1,
    unlock: ['freelance'],
    how: 'Freelance at your desk.',
    problem: 'Your client says "tomorrow" every day. You are not the only one waiting to be paid.',
    subjects: {
      accounting: 'An invoice is their subject',
      communication: 'A reminder must be polite, and still work',
      software: 'It must never send the same bill twice',
      economics: 'You know what a late payment costs',
    },
    fit: { solange: 1, talla: 1, junior: 1, kevin: 2, rose: 0, grace: 1 },
  },
  shop: {
    no: 18,
    name: 'Stock and debt book for shops',
    short: 'a phone book for your stock and debts',
    buyers: 'Shopkeepers',
    build: 1,
    sell: 3,
    pays: 8000,
    growth: 0.9,
    unlock: ['lunch', 'latte', 'gear'],
    how: 'Eat at the café or look around the gear shop.',
    problem: 'The owner writes who owes what in an old notebook. Half the pages are gone.',
    subjects: {
      design: 'The owner uses it with one hand',
      data: 'It says what to buy next',
      marketing: 'One shopkeeper brings the next',
      databases: 'The old notebook lost half its pages. Yours may not',
    },
    fit: { solange: 2, talla: 1, junior: 0, kevin: 0, rose: 1, grace: 1 },
  },
  savings: {
    no: 24,
    name: 'Savings group manager',
    short: 'a clear record for your savings group',
    buyers: 'Savings groups',
    build: 2,
    sell: 3,
    pays: 8000,
    growth: 1.1,
    unlock: ['home'],
    how: 'Call home.',
    problem: 'Mum says her savings group quarrelled again about who has paid.',
    subjects: {
      security: "It is other people's money",
      hacking: 'Somebody will try to get in',
      accounting: 'Every coin needs a line',
      communication: 'Clear words stop a quarrel',
    },
    fit: { solange: 2, talla: 1, junior: 1, kevin: 1, rose: 2, grace: 2 },
  },
};

// How the person feels today. cue is what you see. Each number makes that way of talking work better or worse.
export const MOODS = {
  rush: { listen: -12, proof: 6, price: 4, joke: -12, push: 4 },
  easy: { listen: 6, proof: 0, price: -2, joke: 8, push: -6 },
  broke: { listen: 4, proof: 2, price: 10, joke: -10, push: -10 },
};
// The people you can sell to. npc = which passer-by they are in town.js. taste = which way of talking they like.
export const CUSTOMERS = {
  solange: {
    npc: 'npc0',
    circle: 'market',
    name: 'Ma Solange',
    job: 'Shopkeeper',
    about: 'Careful with money. Respect first, business after.',
    taste: { listen: 14, proof: 4, price: 12, joke: 4, push: -18 },
    cue: {
      rush: 'She is carrying two bags and looking down the road for a taxi.',
      easy: 'She has put her bag down. She smiles and has time for you.',
      broke: 'She is counting coins, and counting them again.',
    },
    hello: 'Good day, my child. What is it?',
    doubt: [
      'And what will I do with that? It is not for me.',
      'Maybe it can help. But I have lived without it.',
      'My notebook works fine. Why should I change?',
    ],
    good: ['Ah. You, you were well brought up.', 'Hmm! Now you are talking.'],
    ok: ['Hmm. Go on.', 'I am listening.'],
    bad: ['Eh! Is that how you talk to people?', 'My child, you are tiring me.'],
    yes: 'All right. Put it on my phone. If it spoils, I know where you live.',
    no: 'Not today. Greet your mother for me.',
  },
  talla: {
    npc: 'npc1',
    circle: 'site',
    name: 'Chef Talla',
    job: 'Site boss',
    about: 'Runs the chantier. Hates wasted time. Trusts what he can see.',
    taste: { listen: -2, proof: 16, price: 4, joke: -10, push: 2 },
    cue: {
      rush: 'He checks his watch before you even open your mouth.',
      easy: 'He is leaning on a wall, watching the road. No hurry.',
      broke: 'He is frowning at a cement bill.',
    },
    hello: 'Yes? Be quick.',
    doubt: [
      'What has that got to do with a building?',
      'It could be useful. Could be.',
      'I pay my boys from my head. I have never made a mistake. Almost never.',
    ],
    good: ['Now that is clear.', 'Good. I can see it.'],
    ok: ['And so?', 'Continue.'],
    bad: ['Do I look like I have time for this?', 'Talk, talk, talk.'],
    yes: 'Fine. We try it on one site. One.',
    no: 'Come back when it is serious.',
  },
  junior: {
    npc: 'npc2',
    circle: 'class',
    name: 'Junior',
    job: 'Student',
    about: 'Always joking, never has money. Knows everybody on campus.',
    taste: { listen: 4, proof: 2, price: 14, joke: 14, push: -6 },
    cue: {
      rush: 'He is walking fast with a book half open. A test, surely.',
      easy: 'He is laughing at something on his phone.',
      broke: 'He turns out his pockets to show you. Empty.',
    },
    hello: 'Big boss! What are you selling today?',
    doubt: [
      'Bro, honestly, who needs this?',
      'It is not bad. But I can manage without it.',
      'I need this, for real. But you know my pocket.',
    ],
    good: ['Ha! You got me.', 'Okay, okay, I like that.'],
    ok: ['Mm hm.', 'Okay, and then?'],
    bad: ['Bro, relax.', 'You sound like an advert.'],
    yes: 'I am in. I will put it in the class group tonight.',
    no: 'Next time, boss. Next time.',
  },
  kevin: {
    npc: 'npc3',
    circle: 'friends',
    name: 'Kevin',
    job: 'Your best friend',
    about: 'Freelances at night. Loyal, but he will tell you the truth.',
    taste: { listen: 10, proof: 12, price: 4, joke: 12, push: -12 },
    cue: {
      rush: 'He has one shoe on and his bag half closed. He is late.',
      easy: 'He taps the wall next to him. Come and sit.',
      broke: 'He looks at his bank app, sighs and puts the phone away.',
    },
    hello: 'My guy! What is new?',
    doubt: [
      'I love you, but I would never open this.',
      'It is okay. Not yet something I would tell people about.',
      'I could really use this. Is it solid, or will it crash on me?',
    ],
    good: ['See? That is why I believe in you.', 'Ah, now I get it.'],
    ok: ['Okay...', 'I hear you.'],
    bad: ['Do not talk to me like a customer.', 'My guy, no.'],
    yes: 'I am in, and I am telling the others.',
    no: 'Not yet, my guy. Fix it and come back.',
  },
  rose: {
    npc: 'npc4',
    circle: 'neighbours',
    name: 'Tantine Rose',
    job: 'Your neighbour',
    about: 'Knows everything that happens on the street. Loves to talk.',
    taste: { listen: 16, proof: 8, price: 12, joke: 8, push: -14 },
    cue: {
      rush: 'Something is burning on her stove. She keeps turning her head.',
      easy: 'She has pulled out a second chair before you even arrive.',
      broke: 'She is asking everyone the price of tomatoes, and shaking her head.',
    },
    hello: 'Ah, the computer child! Come, come.',
    doubt: [
      'And who on this street will use that?',
      'Maybe. I will ask the others what they think.',
      'We quarrelled about exactly this on Sunday!',
    ],
    good: ['You see, this child listens.', 'That is sweet. Continue.'],
    ok: ['Mm.', 'And then?'],
    bad: ['Eh! Do not rush me.', 'Your mother must hear how you talk.'],
    yes: 'Good. By tonight the whole street will know.',
    no: 'Another day, my dear.',
  },
  grace: {
    npc: 'npc5',
    circle: 'family',
    name: 'Grace',
    job: 'Your cousin',
    about: 'The one with a real job. She helps, but she wants facts.',
    taste: { listen: 6, proof: 16, price: 6, joke: 2, push: -10 },
    cue: {
      rush: 'She is walking to work and does not slow down.',
      easy: 'She takes out her earphones and gives you her full attention.',
      broke: 'She says the whole family called her for money this week.',
    },
    hello: 'So, big entrepreneur. Show me.',
    doubt: [
      'Be honest. Does anyone in this family need that?',
      'I see the idea. I am not sure yet.',
      'We do need this. But is my information safe with you?',
    ],
    good: ['Okay, that is serious work.', 'I did not expect that. Good.'],
    ok: ['Go on.', 'Fine.'],
    bad: ['That is not an answer.', 'You sound like the men who sell miracle phones.'],
    yes: 'I will put the family on it. Do not embarrass me.',
    no: 'Not like this. Call me when it is ready.',
  },
};

// Your first 100 people. lead = the person who opens the door to the group.
export const CIRCLES = {
  friends: { name: 'Friends', size: 15, lead: 'kevin' },
  class: { name: 'Classmates', size: 25, lead: 'junior' },
  neighbours: { name: 'Neighbours', size: 20, lead: 'rose' },
  market: { name: 'Market people', size: 15, lead: 'solange' },
  site: { name: 'Site workers', size: 15, lead: 'talla' },
  family: { name: 'Family', size: 10, lead: 'grace' },
};
export const FIRST_NAMES = [
  'Brice',
  'Carine',
  'Yannick',
  'Estelle',
  'Fabrice',
  'Mireille',
  'Ibrahim',
  'Aissatou',
  'Boris',
  'Nadège',
  'Patrick',
  'Clarisse',
  'Hervé',
  'Bih',
  'Ngwa',
  'Laure',
  'Serge',
  'Amina',
  'Franck',
  'Doris',
  'Emile',
  'Vanessa',
  'Loic',
  'Achu',
];

// ---- the phone ----
// Everyone in your contacts who is not a customer. PLACEHOLDER lines, except names of roles.
export const CONTACTS = {
  mum: { name: 'Mum', job: 'Your mother' },
  dad: { name: 'Dad', job: 'Pays your room' },
  school: { name: 'School office', job: 'Fees and marks' },
  teacher: { name: 'Mr Ndi', job: 'Your lecturer in Computing, and your adviser' },
};
// The investor behind each deal in balance.json. They join your contacts when they say yes.
export const INVESTORS = {
  'Early backer': {
    name: 'Madame Eyenga',
    job: 'Early backer',
    hello: 'The money is sent. Spend it like it is your last. Send me your numbers every week.',
  },
  'Growth fund': {
    name: 'Mr Oumarou',
    job: 'Growth fund',
    hello: 'Welcome. Now we grow. Hire well and do not lose sight of your costs.',
  },
};
export const NOTICES = {
  missed: 'Good day. Your child has missed class {n} days in a row. The average is now {grade} out of 20.',
  noStudy:
    'Good day. Your child comes to class but does not study. The average is {grade} out of 20, and {pass} is needed.',
};
export const NOTICE_REPLIES = [
  ['dad', 'The school wrote to me. {grade} out of 20? Explain yourself.'],
  ['mum', 'Your father showed me the message from school. What is going on, my child?'],
  ['dad', 'Again a message from school. I am tired.'],
];
export const TEACHER_LINES = [
  'You are not lazy. You are absent. That is different, and worse.',
  'Read chapter four again. Then come and explain it to me.',
  'Better. Keep this rhythm until the exam.',
];

// ---- interviews ---- Each question shows you one thing. good and bad are the two possible answers.
export const QUESTIONS = {
  work: {
    ask: 'Show me something you made.',
    good: 'Here. I finished this one last month, and people still use it.',
    bad: 'I have not finished it yet. But the idea is very good.',
    learn: ['Strong work', 'Weak work'],
  },
  trust: {
    ask: 'There is no light and the work is due tonight. What do you do?',
    good: 'I charge at the café before it closes. You will have it tonight.',
    bad: 'If there is no light, there is no light. We see tomorrow.',
    learn: ['Reliable', 'May not finish the job'],
  },
  why: {
    ask: 'Why do you want to work with me?',
    good: 'I have followed what you do. I would come for a bit less, just to learn.',
    bad: 'I need the money. That is all.',
    learn: ['Believes in you, asks for less', 'Here for the pay'],
  },
};
// What you can say, in three steps. {it} is your product, {users} is how many people use it.
export const WORDS = {
  open: {
    listen: [
      'Good day. How is the work going these days?',
      'Good day. You look like you have had a long week. What was the hardest part?',
    ],
    proof: ['I made {it}. Give me one minute and I will show you.', 'Look at my phone for a second. This is {it}.'],
    joke: [
      'I am selling something, but first tell me I look like a big boss.',
      'Good news: I am not here to borrow money.',
    ],
    push: ['You need {it}. Everybody is taking it.', 'Stop everything. I have {it}, and you want it.'],
  },
  doubt: {
    listen: ['I understand. So what gives you the most trouble today?', 'Tell me how you do it now. I want to learn.'],
    proof: ['Let us try it now with one real example of yours.', 'See, here it is working. Touch it yourself.'],
    price: [
      'It costs less than what you lose in one bad week.',
      'You can start with the small price and stop when you like.',
    ],
    joke: [
      'If it does not help, I will wash your plates for a week.',
      'Even my father doubts me, and he still answers when I call.',
    ],
  },
  close: {
    listen: [
      'Use it this week. I will come back and fix what you do not like.',
      'What would it need to do for you to say yes?',
    ],
    proof: [
      'I set it up here, in front of you, and we test it together.',
      "We put in today's work now. You will see the result tonight.",
    ],
    price: ['First week free. You pay only if it helps you.', 'Pay half now, and half when you are happy.'],
    push: ['Pay now. Tomorrow the price goes up.', 'Decide now, I have other customers waiting.'],
  },
};
export const STEPS = ['open', 'doubt', 'close'];
