// The people who own a part of your company: what they say when they come to see you once a week, what they ask, and what
// they do when they trust you or not. Words only. The rules are in rules/backers.js, the numbers under backers in
// balance.json. {words}: name, who (the investor), part (what they own), want and now (the promise and where you are),
// day, life (what went into your own life), left (days the money lasts), cash, team, bugs, users.

// What you can promise: [name, the sentence with the number, how it reads on the screen].
export const PROMISES = {
  users: ['Users', '{want} people use it', 'users'],
  money: ['Revenue', 'Customers pay us {want} in one week', 'from customers'],
  bugs: ['Quality', 'No more than {want} bugs', 'bugs, or fewer'],
};
export const SIZES = {
  small: ['A careful promise', 'Easy to keep. They will not be impressed'],
  fair: ['A fair promise', 'You have to work for it'],
  big: ['A big promise', 'Hard. Keep it, and they talk about you everywhere'],
};

// How they are, by what they care about most.
export const HELLO = {
  first: [
    '“So this is where my money lives. Show me.”',
    '“I do not come to drink your coffee. Well, also. Show me the numbers.”',
    '“Good to see you outside of a pitch. People are more honest sitting down.”',
    '“I own {part}% of this room now. I choose that chair.”',
    '“My father kept goats. Every week he counted them. That is all we do here.”',
  ],
  kept: [
    '“You said {want}. It is {now}. You have no idea how rarely that happens.”',
    '“{now}. I read it twice in the taxi. You kept your word.”',
    '“I told my partner that you would do it. He owes me lunch now. {now}!”',
    '“A promise is a promise, and this one is {now}. Sit. Today is a nice meeting.”',
    '“I came with a list of worries. {now}. I leave the list in my bag.”',
    '“{want} was the number, {now} is the answer. Good.”',
    '“Most founders send me a poem. You send me {now}.”',
  ],
  missed: [
    '“You said {want}. I see {now}. Help me with the difference.”',
    '“{now}. We shook hands on {want}, in this same company.”',
    '“I will not shout. I only put two papers next to each other: {want}, and {now}.”',
    '“On the phone it sounded better. {now} is not {want}.”',
    '“I believed {want}. My partner did not. Today he smiles, and I do not.”',
    '“It is {now}. Do not say almost. My landlord does not take almost.”',
    '“I counted again, in case it was me. It was not me. {now}.”',
  ],
};

// One hard question at every meeting. when: only if it is true. S is the game. Each answer: [what you say, trust, what they
// say back, what else it does].
export const QUESTIONS = {
  life: {
    when: S => S.lifePart > 0.35 && S.s.week.you >= 15000,
    ask: [
      '“{life} went into your own life this week. Home, food, games. Is that what I paid for?”',
      '“I went through the list. {life} of it is you, not {name}. Talk to me.”',
      '“Nice place you have. {life} this week. Did our customers move in too?”',
    ],
    answers: [
      ['“It was too much. I keep the company’s money for the company.”', 5, '“Good. Say it once, and then show it.”'],
      ['“I work better when I live well.”', -5, '“So do I. I pay for it with my own money.”'],
      ['“There must be a mistake in the list.”', -12, '“I made the list.”'],
    ],
  },
  asleep: {
    when: S => S.s.cash > 3e6 && S.s.cash > S.dailyCosts.total * 120,
    ask: [
      '“{cash} sleeps on your account. I have a bank for that. What is it waiting for?”',
      '“I gave you fuel, and the car stands in the garage. {cash}. Why?”',
      '“{cash}, and {team} people in the team. You look like somebody who is afraid to open the box.”',
    ],
    answers: [
      ['“I will hire, and I know which people we miss.”', 6, '“Then next week I want to shake a new hand.”'],
      ['“I keep it for bad days.”', -4, '“Bad days come to companies that stand still.”'],
      [
        '“To be honest, I do not know what to do with it yet.”',
        2,
        '“That is honest. Find somebody who knows money, and ask.”',
      ],
    ],
  },
  bugs: {
    when: S => S.allBugs >= 12,
    ask: [
      '“My niece uses {name}. She sent me a picture of an error. {bugs} bugs, I hear?”',
      '“I opened {name} in the taxi. It closed itself. How many bugs are there?”',
      '“{bugs} bugs. Would you eat in a restaurant with {bugs} flies?”',
    ],
    answers: [
      [
        '“{bugs}. We stop with new things and repair first.”',
        6,
        '“Thank you. People forgive slow. They do not forgive broken.”',
      ],
      ['“Every app has bugs.”', -4, '“And every app that died had them too.”'],
      ['“Your niece should update it.”', -7, '“I will tell her that you said it.”', { hype: -4 }],
    ],
  },
  short: {
    when: S => S.daysLeft < 45,
    ask: [
      '“At this speed the money is gone in {left} days. Did you know that?”',
      '“{left} days. That is how long you can still pay everybody. What is the plan?”',
      '“I count {left} days until the account is empty. When did you want to tell me?”',
    ],
    answers: [
      ['“Yes. I cut what does not bring customers, starting tomorrow.”', 6, '“Good. Cutting early is cheap.”'],
      ['“Then we raise more money.”', -6, '“From whom? They will call me first.”'],
      ['“I did not know. Thank you for telling me.”', -1, '“Look at it every Monday. Every single one.”'],
    ],
  },
  alone: {
    when: S => !S.s.staff.length && S.s.users >= 150,
    ask: [
      '“You do everything yourself. What happens to {name} if you get malaria?”',
      '“I invested in a company, and I see one chair. Where is everybody?”',
      '“Who picks up when a customer calls and you are asleep?”',
    ],
    answers: [
      [
        '“You are right. I look for the first person this week.”',
        4,
        '“Somebody who is better than you at something. That is the trick.”',
      ],
      ['“Alone I decide faster.”', 1, '“True. You also fall faster.”'],
      ['“Nobody works as hard as me.”', -5, '“Then learn to choose people.”'],
    ],
  },
  many: {
    when: S => S.s.staff.length >= 5,
    ask: [
      '“{team} people now. If I ask them what we are building, do I get one answer or {team}?”',
      '“I greeted {team} people on the way in. What did the last one that you hired change?”',
      '“{team} salaries. Which one would you miss tomorrow morning?”',
    ],
    answers: [
      ['“I sit with them every week, and each one has one job.”', 5, '“Then it is a team, and not a waiting room.”'],
      ['“I would have to look at the list.”', -5, '“Look at the people. The list is only paper.”'],
      ['“All of them. That is why I pay them.”', 2, '“A good answer. A bit too good.”'],
    ],
  },
  weak: {
    when: S => S.s.own < 50,
    ask: [
      '“You own {own}% now. Who decides here, you or us?”',
      '“Together we have more of {name} than you. Do you sleep well?”',
      '“If we raise our hands today, you lose the vote. So convince me. Why you?”',
    ],
    answers: [
      [
        '“You can outvote me. But nobody knows our customers like I do.”',
        6,
        '“That is the only good reason. Keep it true.”',
      ],
      ['“It is still my company.”', -7, '“It was. I have it in writing.”'],
      ['“I gave away too much, too early.”', 3, '“Many do. You can buy it back one day, if we still like each other.”'],
    ],
  },
  lazy: {
    when: S => S.s.sales === S.s.week.sales && S.s.sales > 0,
    ask: [
      '“When did you last sell it to somebody yourself, face to face?”',
      '“No sale by your own hand this week. What did you do instead?”',
      '“Building is easy, selling is hard. I see a lot of the easy one.”',
    ],
    answers: [
      ['“Not this week. I go out tomorrow.”', 4, '“Go in the morning. In the afternoon people say no.”'],
      ['“The product sells itself.”', -6, '“Nothing does. Not even water.”'],
      ['“Selling is the job of the team.”', -2, '“At first it is yours. Then they learn it from you.”'],
    ],
  },
  heart: {
    ask: [
      '“Tell me about one customer. Not the number. The person.”',
      '“If {name} stops tomorrow, who is angry first?”',
      '“What did you learn this week that you did not know last Thursday?”',
      '“What is the one thing you would not do again?”',
      '“Somebody with more money can copy this. What can they not copy?”',
    ],
    answers: [
      [
        '“There is a woman at the market who opens it before she opens her shop.”',
        5,
        '“Now I know what I own. Write that story down.”',
      ],
      ['“We have {users} of them. It is hard to say.”', -3, '“You used to know their names.”'],
      ['“Let me show you what they write to us, also the bad ones.”', 4, '“The bad ones first, please.”'],
    ],
  },
  tired: {
    when: S => S.mood < 40,
    ask: [
      '“You look terrible. When did you last sleep and eat like a human?”',
      '“I invested in a person, and the person falls asleep in front of me. What is going on?”',
      '“Your mother would take you home if she saw you now. What do I do?”',
    ],
    answers: [
      ['“I push too hard. I will sleep tonight.”', 5, '“Do it. A dead founder pays no dividends.”', { energy: 5 }],
      ['“Sleep is for people without a startup.”', -4, '“I heard that one at two funerals of companies.”'],
      ['“I am fine.”', -1, '“You put salt in your coffee.”'],
    ],
  },
};
// The question after a promise that you did not keep. It comes before all others.
export const WHY_MISSED = {
  ask: [
    '“So, what happened?”',
    '“I listen. Slowly, please, and from the beginning.”',
    '“Whose fault is it? And think before you answer.”',
    '“Did you know it on Monday already?”',
  ],
  answers: [
    [
      '“Mine. I promised more than I could do, and I should have called you.”',
      7,
      '“Next time, call. A bad number on Monday is better than a surprise on Thursday.”',
    ],
    ['“The team was too slow.”', -6, '“You chose the team.” Somebody behind the wall stopped typing.', { team: -7 }],
    ['“Next week it will be there, I am sure.”', -3, '“That is what the paper says about the bus.”'],
  ],
};

export const BYE = {
  good: [
    '“Go on like this. I will tell people about you.”',
    '“I leave with a light bag. See you on Thursday.”',
    '“Good meeting. My driver will not hear me complain today.”',
    '“You are becoming a boss. Do not let it go to your head.”',
  ],
  okay: [
    '“Good. We see each other on Thursday.”',
    '“I wrote it down. So did you, I hope.”',
    '“Fine. Work, sleep, and pick up when I call.”',
    '“We go on. Next Thursday, same chair.”',
  ],
  bad: [
    '“I will be honest. I think about my money more than I want to.”',
    '“We cannot have many more meetings like this one.”',
    '“I go now. I have to explain this to others.”',
    '“Next Thursday I want to be wrong about you.”',
  ],
};

// In the middle of the week, on your phone.
export const CHECKS = {
  ahead: [
    '{now} already? And it is only {day}. Do not stop now.',
    'I looked at your numbers, I admit it. {now}. I slept well.',
    'We said {want}, and you are there. What will you do with the other days?',
    'Somebody asked me at dinner how my startup is doing. MY startup. I said: {now}.',
    '{now}. I showed it to a friend who said no to you once.',
  ],
  close: [
    '{now} of {want}. You can do it. What do you need from me?',
    'Halfway through the week: {now} of {want}. I say nothing. I only look.',
    'How is it going? I see {now}. Thursday we said {want}.',
    'I drove past your place. The light was on. Good. {now} of {want}.',
    'No pressure. {now} now, {want} on Thursday. Okay, a little pressure.',
  ],
  behind: [
    '{now}. We said {want}. Should I worry now or on Thursday?',
    'I do the maths with coffee: from {now} to {want} is a long way. Do you have a plan?',
    'My phone is on. If {want} will not happen, tell me before Thursday.',
    '{now} of {want}. What is stopping you? One sentence.',
    'You are quiet, and the number is quiet too: {now}. Call me if something is wrong.',
  ],
};

// What they do for you when they trust you, [what they write, what it brings].
export const HELPS = [
  ['I told a room full of people about {name}. Some of them have phones, imagine.', { people: 18, hype: 8 }],
  ['A friend runs three pharmacies. She wants to try it with her people. Be nice to her.', { people: 25 }],
  [
    'I sent you a man who tests things for a bank. For free, he owed me something. Look at your bugs now.',
    { bugs: -8 },
  ],
  ['You are in my newsletter this week. Do not get used to it.', { hype: 15, fans: 60 }],
  ['I spoke about you on the radio. Your mother may have heard it.', { hype: 12, trust: 4 }],
  ['An old colleague helped your team with one hard thing this afternoon. He says they are good.', { points: 25 }],
];
// And when they do not, what they say in public: [their post, what it costs].
export const DOUBTS = [
  'Some founders are better at pitching than at Thursdays.',
  'Invested with the heart again. I know. I know.',
  'A promise is a small thing. That is why I notice when it breaks.',
  'If somebody asks me about {name}: ask me next month.',
  'Learned this week: count the goats yourself.',
];
export const NOBODY_CAME = [
  'I sat there for an hour. Alone. With the coffee that you did not drink.',
  'We had a meeting. One of us was there.',
  'I own {part}% of your company, and I could not find you in it.',
  'I waited until the cleaner asked me to lift my feet. We need to talk.',
  'Were you sick? Say yes. I would prefer it.',
];

// Who decides, by how much is still yours.
export const POWER = {
  free: ['You decide alone', 'They own a small part. They ask, you answer.'],
  ask: ['They want to be asked', 'For a home or another big thing for yourself, they must trust you.'],
  vote: ['They can outvote you', 'You own less than half. Without their trust, no big spending and no new office.'],
  held: ['They hold the money', 'No home, no big things and no office until you keep a promise. Salaries go on.'],
};
export const HELD = [
  'We voted. From today, big payments go through us. Keep one promise, and we give you the key back.',
  '“We raised our hands, and yours was not enough. The company card stays with us until you keep a promise.”',
  '“This is not a punishment. It is {part}% of the votes. Keep the next promise, and we talk again.”',
];
export const FREED = [
  'You kept it. The card is yours again. Do not make us do that twice.',
  'We voted again. Everybody for you, one was asleep. You have the key back.',
];
export const SOLD = [
  'A handshake, a signature, and you own more of {name} again. It was a good ride.',
  'I sell with a smile. Not many founders come back with the money.',
  'Then it is yours. I will tell people that I was there at the beginning.',
];
