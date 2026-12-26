// Companies that raise money for startups: who they are, the funds they write to, and what an investor asks when they come
// to see you. Words and small settings only. The rules are in rules/raising.js and the numbers under raising in balance.json.

// color: the sign of the company. ad: how they sell themselves. says: what they do, in their words. paper: the lines at the
// bottom of the contract. ref: a founder who worked with them, { who, says }. hello, begins: their messages.
export const RAISERS = {
  baobab: {
    name: 'Baobab Bridge',
    color: '#13807b',
    who: 'Solange',
    ad: 'We know them. They pick up when we call.',
    says: 'Two people, one small office, and a phone book from twenty years at a bank. They only do first rounds.',
    paper: [
      'The start fee pays for our work. You do not get it back, also if nobody invests.',
      'Our part is taken only from money that really arrives.',
      'We open doors. You do the talking.',
    ],
    ref: {
      who: 'Sylvie Ateba, Njangi Box',
      says: 'Solange told me what was wrong with my numbers before she took my money. We got 9 answers. 8 were no.',
    },
    begins: 'I read your numbers twice. The first letters go out today. Keep your phone on.',
  },
  crest: {
    name: 'Crestline & Sons',
    color: '#2a2f3a',
    who: 'Mr Adjei',
    ad: 'We raise millions. Of dollars.',
    says: 'Offices in Accra, London and Dubai. They take few startups, and the big funds read what they send.',
    paper: [
      'The start fee pays for our work. You do not get it back, also if nobody invests.',
      'Our part is taken only from money that really arrives.',
      'We expect you to know every number of your company.',
    ],
    ref: {
      who: 'Dr Adèle Ngo Bum, Labo+',
      says: 'Expensive, and cold. But every fund on their list answered. I still have their coffee cup.',
    },
    begins: 'Welcome. Our analysts have opened your file. Please do not change your numbers. We already know them.',
  },
  rocket: {
    name: 'FundRocket 360',
    color: '#e8492f',
    who: 'Coach Brandon',
    ad: 'MONEY IN 4 DAYS. GUARANTEED!!!',
    says: 'They take every startup, of every size. "Your success is our passion." They answer in nine seconds.',
    paper: [
      'The start fee pays for our work. You do not get it back, also if nobody invests.',
      'We send your startup to our list of more than 5,000 investors by email.',
      '"Guaranteed" means that we guarantee to do our best.',
    ],
    ref: {
      who: 'Patrick Moukoko, Kwik Invoice',
      says: 'They wrote to 5,000 people. My name was wrong in all of them. Real investors do not answer a letter like that.',
    },
    begins: 'WELCOME TO THE ROCKET FAMILY!!! Sit back and relax. The money is coming to YOU.',
  },
};

// What FundRocket tells you, one after the other. The last one comes when nobody picks up any more.
export const ROCKET = {
  updates: [
    'We just sent your startup to 1,200 investors. BOOM.',
    'Another 1,900 emails are out! One has already answered: "Who is this?" That is INTEREST.',
    'We are at 5,000 emails! Two people asked us to stop. That means that they READ it.',
  ],
  gone: 'The number that you have dialled does not exist.',
};

// The funds. All of them are invented. likes: the way to start that they like best, see STARTS in pitch.js.
// look: how they are when they come to see you.
export const FUNDS = {
  mango: {
    name: 'Blue Mango Ventures',
    who: 'Nana Boateng',
    from: 'Accra',
    likes: 'story',
    look: { skin: 0x5c3a24, hair: 0x1d1512, hairStyle: 'bun', shirt: 0x3b62c4, top: 'blazer', under: 0xf4efe6 },
  },
  boat: {
    name: 'Paper Boat Capital',
    who: 'Lucas Ferrand',
    from: 'Paris',
    likes: 'demo',
    look: { skin: 0xf3cfab, hair: 0x4a2c1a, hairStyle: 'short', shirt: 0xf6efe2, top: 'jumper', glasses: 0x22303a },
  },
  harmattan: {
    name: 'Harmattan Fund',
    who: 'Hadiza Sule',
    from: 'Kano',
    likes: 'numbers',
    look: { skin: 0x8a5a34, hair: 0x13807b, hairStyle: 'hijab', shirt: 0x2a2f3a, top: 'blazer', under: 0xf6d7c3 },
  },
  cup: {
    name: 'Third Cup Ventures',
    who: 'Wanjiku Mwangi',
    from: 'Nairobi',
    likes: 'story',
    look: { skin: 0x5c3a24, hair: 0x1d1512, hairStyle: 'locs', shirt: 0xffc83d, top: 'shirt' },
  },
  harbour: {
    name: 'Old Harbour Partners',
    who: 'Mr Ekane',
    from: 'Douala',
    likes: 'numbers',
    look: { skin: 0x5c3a24, hair: 0x9a9a9a, hairStyle: 'short', shirt: 0x34405c, top: 'blazer', beard: true },
  },
  grass: {
    name: 'Tall Grass Capital',
    who: 'Thabo Nkosi',
    from: 'Johannesburg',
    likes: 'demo',
    look: { skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'fade', shirt: 0x1f9d55, top: 'hoodie' },
  },
  bus: {
    name: 'Night Bus Ventures',
    who: 'Ife Adeyemi',
    from: 'Lagos',
    likes: 'demo',
    look: { skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'afro', shirt: 0x8a4fbf, top: 'tee', glasses: 0xf4f1ea },
  },
  red: {
    name: 'Red Earth Fund',
    who: 'Madame Tchoumi',
    from: 'Bafoussam',
    likes: 'numbers',
    look: { skin: 0x5c3a24, hair: 0x4a2c1a, hairStyle: 'bob', shirt: 0xc23b3b, top: 'blazer', under: 0xffffff },
  },
  long: {
    name: 'Long Road Ventures',
    who: 'Moussa Diop',
    from: 'Dakar',
    likes: 'story',
    look: { skin: 0x5c3a24, hair: 0x1d1512, hairStyle: 'short', shirt: 0xf4f1ea, top: 'shirt', build: 'slim' },
  },
  quiet: {
    name: 'Quiet Money',
    who: 'Ingrid Dahl',
    from: 'Oslo',
    likes: 'numbers',
    look: { skin: 0xf3cfab, hair: 0xe0b95a, hairStyle: 'bob', shirt: 0x5b6b74, top: 'jumper' },
  },
  nine: {
    name: 'Nine Lives Capital',
    who: 'Dev Raman',
    from: 'Dubai',
    likes: 'demo',
    look: { skin: 0xb97f50, hair: 0x1d1512, hairStyle: 'quiff', shirt: 0x2a2f3a, top: 'blazer', under: 0xffffff },
  },
  first: {
    name: 'First Rain Partners',
    who: 'Aline Mugisha',
    from: 'Kigali',
    likes: 'story',
    look: { skin: 0x8a5a34, hair: 0x1d1512, hairStyle: 'bun', shirt: 0xd6336c, top: 'blazer', under: 0xfff4e6 },
  },
};

// Why a fund says no. The key is the weakest part of your startup, so it tells you what to fix.
export const NO = {
  users: ['Too few people use it for us. Show us that it grows.', 'We like it. Come back with more users.'],
  paying: ['Many use it, few pay. We want to see that they pay.', 'Who pays for it? We could not see it.'],
  bugs: ['We tried it. It broke. We stopped there.', 'Our intern found the first bug before I found the button.'],
  story: ['We read the letter and did not see why it had to be you.', 'The letter could be about any startup.'],
  books: [
    'We read your report of last month. We stopped at the page where the money goes.',
    'The product is good. The monthly report is not. Send us a better one.',
    'Your last month tells another story than your letter. We believed the month.',
    'We asked who read your report before us. Nobody wanted to say.',
    'Good people, good app, sad table of numbers.',
    'We look at one page only, and it was that page.',
    'Come back after two better months. We will still have the same phone number.',
    'Our youngest partner made a chart of your month. We put the chart away.',
  ],
  talk: ['A nice visit. But the answers did not hold.', 'We asked simple questions, and got long answers.'],
  luck: ['Not for us, but we will remember the name.', 'We just put money in something similar. Bad timing.'],
  full: ['We have our three startups for this season.', 'We are too late, I think. Next round, call us first.'],
  slow: ['We waited. Then we put the money somewhere else.'],
  missed: ['We came to see you and you had no time. We understood.'],
  taken: ['You chose another fund. We will watch you.'],
};
// Under each letter in the list. What the weak part is called, for the summary at the end.
export const WEAK = {
  users: 'Get more users',
  paying: 'Get more of them to pay',
  bugs: 'Fix your bugs',
  story: 'Start your letter with what is strong for you now',
  books: 'Look at your last month in the Revenue app, and make the next one better',
  talk: 'Prepare better answers',
  luck: 'Some of it was bad luck',
  full: 'Some came too late',
  slow: 'Answer offers in time',
  missed: 'Meet the people who come to see you',
};

// What they ask when they sit in front of you, next to a question about your real numbers. As in pitch.js:
// answers: [what you say, how good it is (2, 1 or 0), what they answer]. {ask} is the money of this round.
export const VC_QUESTIONS = [
  {
    id: 'spend',
    ask: '{ask} is on your account tomorrow. What is the first thing you do?',
    answers: [
      ['I tell everybody, and we have a big party', 0, 'I was young too. I did not have a startup then.'],
      ['Nothing for a week. Then one person who sells.', 2, 'A week of nothing. That is harder than it sounds.'],
      [
        'I hire ten people, so that we go ten times faster',
        1,
        'Ten people do not go ten times faster. They have ten meetings.',
      ],
    ],
  },
  {
    id: 'big',
    ask: 'How big can this get? Think before you speak.',
    answers: [
      ['Every person on earth will use it', 0, 'My grandmother too? She is on earth.'],
      [
        'This town first, then every town that has the same problem',
        2,
        'You see the next step and the one after it. Good.',
      ],
      ['Big enough for me to live from it', 1, 'That is a nice shop. We look for something else.'],
    ],
  },
  {
    id: 'others',
    ask: 'Who else are you talking to about money?',
    answers: [
      ['Some funds. I tell you when one of them makes an offer.', 2, 'Fair. Then we will not sleep on it.'],
      ['Everybody wants us. You should hurry up', 0, 'Then you do not need me.'],
      ['Nobody. Only you, I promise', 1, 'Your agency told me something else.'],
    ],
  },
  {
    id: 'agency',
    ask: 'Your agency wrote me a beautiful letter. Now you, without the letter. Why do people use this?',
    answers: [
      ['It is all in the letter, on page two', 0, 'I read page two. I came to hear you.'],
      ['It has many features, and there will be more', 1, 'You tell me what it has. I asked why.'],
      [
        'Before it, they lost time every single day. Now they do not.',
        2,
        'You wrote that letter better than they did.',
      ],
    ],
  },
  {
    id: 'quarter',
    ask: 'What if I want half of your company?',
    answers: [
      ['Then I work for you, and you did not come to hire me.', 2, 'Ha! Good. Never say yes to that. To anybody.'],
      ['Okay, if the money is good', 0, 'You should not have said yes to that.'],
      ['Maybe we can talk about it later, when we know each other better', 1, 'Later is where bad deals live.'],
    ],
  },
  {
    id: 'quit',
    ask: 'Your best person leaves tomorrow for a big company. What do you do?',
    answers: [
      ['I offer double pay, so that they stay with us', 1, 'And the others? They will hear of it before lunch.'],
      ['I thank them, and ask them who should come next', 2, 'People come back to a boss like that.'],
      ['I never talk to them again', 0, 'It is a small town. You will need them.'],
    ],
  },
  {
    id: 'half',
    ask: 'Some funds pay half now, and half when you have grown. How do you feel about that?',
    answers: [
      ['You do not trust me', 0, 'I met you twenty minutes ago.'],
      ['I would like it all at once, because it is easier for me to plan', 1, 'Easier for you, yes.'],
      ['Fine, if we write down the number today', 2, 'The number, on paper, today. You were advised well.'],
    ],
  },
  {
    id: 'badmonth',
    ask: 'Tell me about a week in which everything went wrong.',
    answers: [
      ['There was no such week, we only went up from the first day', 0, 'Then it is still coming.'],
      ['I lost users, called them, and fixed what they told me', 2, 'You called them. Most people hide.'],
      ['It was hard, but I am strong', 1, 'I believe you. I asked what you did.'],
    ],
  },
  {
    id: 'house',
    when: f => f.yours >= 25,
    ask: 'I read your report. {yours}% of the money you spent last month went into your own life. Why?',
    answers: [
      ['A founder has to look rich, so that people trust the company', 0, 'I came by bus.'],
      ['I still have to eat and to sleep somewhere', 1, 'So do I. It costs me less.'],
      ['Too much. From now on I pay myself a fixed amount.', 2, 'Fixed. Good. I will read the next one.'],
    ],
  },
  {
    id: 'boss',
    ask: 'We are in. One day we do not agree with you. Who decides?',
    answers: [
      ['Me. But I ask you before I do, not after.', 2, 'That is all we want. Before, not after.'],
      ['You, because it is your money', 0, 'I do not want to run your company. I have a garden.'],
      ['We will always agree, I can feel it', 1, 'I have been married. No.'],
    ],
  },
];
// While they think about it.
export const THINKS = [
  'I have what I need. You will hear from me.',
  'Thank you for the water. I will talk to my partners.',
  'Good. I have a plane, but I will call.',
];

export const RAISING = {
  hello: {
    title: 'Solange, Baobab Bridge',
    text: 'I look for investors for startups like yours. Look at the Funding app, and do not sign with the first one who shouts.',
  },
  meet: '{who} from {fund} wants to see you before they decide. You have two days.',
  offer: '{fund} makes you an offer: {cash} for {own}%.',
  hurry: 'I told the others that you have an offer. Now they pick up faster.',
  pushYes: 'They looked at each other, and said yes to me. Do not wait too long.',
  pushNo: 'That was not a good idea. They looked again, and now it is a little less.',
  checks: 'They send people to look at your numbers, your users and your papers. Do nothing strange now.',
  found:
    'We checked. A number that you told us was bigger than the real one. We still want in, but for less money. And next time, please say the real one.',
  signed: 'New in our family: {name}, from Cameroon. They asked for our money last. That is why they got it.',
  none: 'We knocked on every door. Nobody said yes this time. I wrote down why, so that the next time is better.',
  second: '{fund} kept their word. You have {users} users, so the second half is here: {cash}.',
  mum: 'They said a big number on the radio, and then they said your name. I sat down. Is it all yours? Do not lend anything to your uncle.',
  team: [
    'Is it true? Did we get the money? I am shouting and I am on a bus.',
    'So it is real now. I told my mother that this was a real job.',
    'Nobody celebrates before I say that the servers are fine. ... They are fine. Now.',
    'Please, one thing with that money: a chair that does not move by itself.',
  ],
};
