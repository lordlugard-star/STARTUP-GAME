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
    begins: [
      'I read your numbers twice. The first letters go out today. Keep your phone on.',
      'I had tea with your papers last night. Now I know who will like you. The first letters go out today.',
      'Good. Two people work for you now: me, and my phone book. First letters today.',
      'I called an old friend about you already. She said “write to me properly”. So I do, today.',
      'We start. Do not dream of the money yet, dream of the questions. First letters go out today.',
    ],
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
    begins: [
      'Welcome. Our analysts have opened your file. Please do not change your numbers. We already know them.',
      'Your file has a number now. Please do not call us, we call you.',
      'We begin. You will receive few messages from us. Each of them matters.',
      'The partners have seen your file. One of them raised an eyebrow. That is a good sign here.',
      'Welcome to Crestline. From today, please wear shoes that you can be photographed in.',
    ],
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
    begins: [
      'WELCOME TO THE ROCKET FAMILY!!! Sit back and relax. The money is coming to YOU.',
      'YESSS!!! You just made the BEST decision of your LIFE. Do nothing. We do EVERYTHING.',
      'BOOM! You are IN. Tell your landlord that you are RICH (soon)!!!',
      'WOW. Of all our 4,000 founders YOU are my favourite. Lean back!!!',
    ],
  },
};

// What FundRocket tells you, one after the other. The last one comes when nobody picks up any more.
export const ROCKET = {
  updates: [
    [
      'We just sent your startup to 1,200 investors. BOOM.',
      '1,200 emails in ONE hour! My keyboard is SMOKING.',
      '1,200 investors know your name now! Well, we wrote “Dear Founder”. But STILL.',
    ],
    [
      'Another 1,900 emails are out! One has already answered: "Who is this?" That is INTEREST.',
      '1,900 more! Somebody replied “wrong address”. He READS his emails. HOT lead!!!',
      '3,100 emails in all! We got 212 automatic answers. People are on holiday, so they have MONEY.',
    ],
    [
      'We are at 5,000 emails! Two people asked us to stop. That means that they READ it.',
      '5,000!!! A lawyer wrote to us. A LAWYER. They only write when it is SERIOUS.',
      '5,000 emails! From now on it is only a question of BELIEVING. Do you believe???',
    ],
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
  users: [
    'Too few people use it for us. Show us that it grows.',
    'We counted your users, and then we counted ours at lunch.',
    '{users} users. We start to listen at a few times that.',
    'It is early. Not wrong, early. Write to us when it is bigger.',
    'I like the team. I do not like the size yet.',
    'A nice village. We look for towns.',
    'Our rule is simple, and it is about users. You are below it.',
    'We like it. Come back with more users.',
  ],
  paying: [
    'Many use it, few pay. We want to see that they pay.',
    'Who pays for it? We could not see it.',
    '{paying} people pay. We read that number three times.',
    'They love it for free. So would I.',
    'Users are applause. Paying users are tickets. We need tickets.',
    'We looked for the money in your numbers, and we are still looking.',
    'Ask for more, or ask more people. Then ask us.',
  ],
  bugs: [
    'We tried it. It broke. We stopped there.',
    'Our intern found the first bug before I found the button.',
    '{bugs} bugs. We stopped at the second one, to be polite.',
    'My partner opened it in front of everybody. It closed itself in front of everybody.',
    'I cannot show this to my partners before it is repaired.',
    'It works when nobody touches it.',
    'Fix it first. A leaking boat does not need a bigger sail.',
  ],
  story: [
    'We read the letter and did not see why it had to be you.',
    'The letter could be about any startup.',
    'I read the first line, and I still do not know what you do.',
    'It began like the other forty letters of this week.',
    'You are better than your letter. I heard so from somebody else.',
    'There was a good sentence in it. It was the last one.',
    'We fell asleep before the good part. Is there a good part?',
  ],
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
  talk: [
    'A nice visit. But the answers did not hold.',
    'We asked simple questions, and got long answers.',
    'We liked you. We did not like what you know about your numbers.',
    'One of the answers followed me home, and not in a good way.',
    'You talked very well about everything that we did not ask.',
    'My partner said: “Ask again in a year.” I agree.',
    'You were nervous. That is normal. But the answers were too.',
  ],
  luck: [
    'Not for us, but we will remember the name.',
    'We just put money in something similar. Bad timing.',
    'Three of us said yes, two said no. With us that is a no.',
    'Our budget for this year is already on a boat, a mill and two apps.',
    'I fought for you in the meeting. I lost. It happens.',
    'It is not you. We only do farms this season.',
    'The partner who loved it is on holiday until the end of the month.',
    'We tossed it around for an hour. Then somebody had a plane.',
  ],
  full: [
    'We have our three startups for this season.',
    'We are too late, I think. Next round, call us first.',
    'Your days are full already, we hear. Next time, then.',
    'We do not stand in queues, not even in good ones.',
  ],
  slow: [
    'We waited. Then we put the money somewhere else.',
    'An offer is like bread. Yours got old.',
    'Three days are long in our work. Somebody else said yes in one hour.',
    'No answer is also an answer. We took it as a no.',
  ],
  missed: [
    'We came to see you and you had no time. We understood.',
    'I sat in your town for two days and saw a lot of goats. I did not see you.',
    'The taxi, the hotel, the waiting. All of it was better than the meeting that we did not have.',
  ],
  taken: [
    'You chose another fund. We will watch you.',
    'So you go with them. Good luck. I mean it, mostly.',
    'They are lucky. Tell them that I said so.',
    'A pity. Remember our name for the next round.',
  ],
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
  {
    id: 'sleep',
    ask: 'What about this startup keeps you awake at night?',
    answers: [
      ['Nothing, I sleep like a baby', 0, 'Babies wake up every two hours and cry.'],
      ['That one customer pays a big part of it all', 2, 'You know where it hurts. Good.'],
      ['Everything, always, from the day that I started', 1, 'Everything is not an answer. It is a mood.'],
    ],
  },
  {
    id: 'fire',
    ask: 'Did you ever have to send somebody away? Or could you?',
    answers: [
      ['I could. The same day, and to their face', 2, 'It is never nice. But that is how it is done.'],
      ['I hope that it never comes to that, because we are like a family here', 1, 'Families are very bad at this.'],
      ['I would send them a message', 0, 'I will remember that when we work together.'],
    ],
  },
  {
    id: 'mind',
    ask: 'When did you last change your mind about something important?',
    answers: [
      ['I do not change my mind, that is why I am strong', 0, 'A wall is also strong. It goes nowhere.'],
      ['Last month. The users did not want what I loved', 2, 'And you let it go. That hurts, I know.'],
      ['Sometimes, about small things', 1, 'I asked about important ones.'],
    ],
  },
  {
    id: 'customer',
    ask: 'Can I call one of your customers? Now, with you in the room?',
    answers: [
      [
        'Of course. This one, she will also complain a little',
        2,
        'She did complain. And then she told me why she stays.',
      ],
      ['I have to prepare them first', 1, 'Prepare them. Interesting word.'],
      [
        'They do not like it when strangers call them, it is a cultural thing',
        0,
        'I am a stranger, and they talked to me for ten minutes on the stairs.',
      ],
    ],
  },
  {
    id: 'luck',
    ask: 'How much of what you did was luck?',
    answers: [
      ['A part. I was at the door when it opened', 2, 'Most people do not even stand at the door.'],
      ['None. Only hard work', 0, 'Then you do not see your luck. It may leave without a word.'],
      ['All of it, honestly, I still do not know how it happened', 1, 'Modest. But I do not invest in lotteries.'],
    ],
  },
  {
    id: 'rival',
    ask: 'Who is your most dangerous competitor?',
    answers: [
      ['A notebook and a pen. Most people still use that', 2, 'Finally somebody who says it.'],
      ['We have none, nobody in the world does what we do', 0, 'Then there is no market, or you did not look.'],
      ['The big companies', 1, 'They do not know you yet. Who is dangerous today?'],
    ],
  },
  {
    id: 'five',
    ask: 'Where are you in five years?',
    answers: [
      ['On a beach', 0, 'With my money, I guess.'],
      [
        'Still here, with more people who know it better than me',
        2,
        'You want to be the smallest one in the room. I like it.',
      ],
      ['We will be the number one in Africa and then in Europe and America', 1, 'That is a map, not a plan.'],
    ],
  },
  {
    id: 'founder',
    ask: 'What are you really bad at?',
    answers: [
      ['I am a perfectionist', 0, 'I hear that every week. From very untidy people.'],
      ['Saying no. So somebody else reads the contracts', 2, 'You know it, and you built something around it.'],
      ['Many things, but I am learning and I improve myself every day', 1, 'Name one, next time.'],
    ],
  },
  {
    id: 'deadline',
    ask: 'You promise a customer something for Friday. On Thursday you see that it will not work. And now?',
    answers: [
      ['I call on Thursday, and say the new day', 2, 'A bad day for you, a good one for them.'],
      [
        'I work through the night and hope that it will somehow be ready',
        1,
        'And on Saturday you break something else.',
      ],
      ['I wait until they ask', 0, 'They always ask. In front of others.'],
    ],
  },
  {
    id: 'partner',
    ask: 'What do you want from us, except money?',
    answers: [
      ['Nothing. Only the money, please', 0, 'You can get that at a bank. With better coffee.'],
      ['Tell me when I fool myself', 2, 'That I can do. You will not always like it.'],
      [
        'Your contacts, your experience, your network, your advice and your brand',
        1,
        'You read our website. Thank you.',
      ],
    ],
  },
  {
    id: 'price2',
    ask: 'Tomorrow you double your price. What happens?',
    answers: [
      ['Some leave. I would try it on ten of them first', 2, 'Ten first. That is how careful people get rich.'],
      ['Everybody stays, because they love us', 0, 'They love you at this price.'],
      ['I would never do that to my customers, they trust me', 1, 'Kind. Your costs are not kind.'],
    ],
  },
  {
    id: 'offer2',
    ask: 'A big company wants to buy you tomorrow. Do you sell?',
    answers: [
      ['Never! Not for all the money in the world', 0, 'Nobody will offer all of it.'],
      ['It depends on the number', 1, 'Everybody says that until they hear the number.'],
      ['I ask them what they do with my users first', 2, 'Then ask us the same thing. Please.'],
    ],
  },
  {
    id: 'friend',
    ask: 'Your best friend asks for a job. They are not good enough. What do you say?',
    answers: [
      ['I say no, and I pay the next dinner', 2, 'You keep the friend and the company.'],
      ['I give them something small, where they cannot break much', 1, 'There is no such place in a small company.'],
      ['A friend is a friend. They start on Monday', 0, 'Then on Tuesday you have one problem more.'],
    ],
  },
  {
    id: 'proof',
    ask: 'Show me one thing that proves that people need this. Not want. Need.',
    answers: [
      ['When it stopped for one hour, my phone did not', 2, 'They missed it. That is the proof I look for.'],
      ['Our posts have a lot of hearts', 0, 'I give hearts to goats.'],
      [
        'Everybody whom I asked says that it is a really good idea',
        1,
        'People are nice when you ask them to their face.',
      ],
    ],
  },
  {
    id: 'money2',
    ask: 'What is the most stupid thing that you ever paid for?',
    answers: [
      ['Shirts with our name, before we had a user', 2, 'Ha. I have three drawers full of those from others.'],
      ['I never waste money', 0, 'Then I hope I never see your drawers.'],
      ['I do not remember, but it cannot have been very expensive', 1, 'It is good to remember those.'],
    ],
  },
  {
    id: 'town',
    ask: 'Why from here? In a bigger city everything would be easier.',
    answers: [
      ['Because I am from here and I love it', 1, 'That is a reason to visit.'],
      ['My users are here. I can knock on their door', 2, 'And they can knock on yours. That keeps you honest.'],
      ['I do not have the money to move', 0, 'With ours you would leave them, then?'],
    ],
  },
  {
    id: 'news',
    ask: 'What will you tell me when things go badly?',
    answers: [
      ['The same day, and what I do about it', 2, 'Bad news is like fish. Bring it fresh.'],
      ['First I try to repair it, so that you do not have to worry', 1, 'I worry more when it is quiet.'],
      ['It will not go badly', 0, 'Then we are already at the first bad news.'],
    ],
  },
  {
    id: 'teach',
    ask: 'Explain it to me as if I were your grandmother.',
    answers: [
      ['It is a digital platform with smart tools for users', 0, 'Your grandmother has left the room.'],
      ['It remembers for you what you always forget', 2, 'She understood it. I did too.'],
      ['It is an app, on the phone, and you press on things', 1, 'She knows what a phone is.'],
    ],
  },
  {
    id: 'rule',
    ask: 'Tell me a rule in your team that everybody follows.',
    answers: [
      ['We have many rules, they are all written down in a document somewhere', 1, 'Somewhere.'],
      ['Who breaks it says so first', 2, 'Do you know what that saves you in a year?'],
      ['Everybody does what I say', 0, 'And when you are wrong?'],
    ],
  },
  {
    id: 'time',
    ask: 'I give you one more hour each day. What do you do with it?',
    answers: [
      ['More work, of course', 1, 'I was afraid of that.'],
      ['I call users. That is what I skip first', 2, 'And now you know what you skip. Stop skipping it.'],
      ['I would finally watch the football again', 0, 'Honest. Not very useful, but honest.'],
    ],
  },
  {
    id: 'bugsnow',
    when: f => f.bugs >= 8,
    ask: 'I opened it in the taxi and found a bug. How many more are there?',
    answers: [
      ['{bugs}, this morning. I can show you the list', 2, 'A founder with a list. I sleep better already.'],
      ['That was the only one, I am sure', 0, 'I found two. I wanted to see what you say.'],
      ['A few, but every app in the world has some', 1, 'A few is not a number.'],
    ],
  },
  {
    id: 'clean',
    when: f => f.bugs < 3 && f.users >= 200,
    ask: 'It did not break once. How do you do that?',
    answers: [
      ['We are just very talented people', 0, 'Talent also forgets to save.'],
      ['We stop building when the list gets long', 2, 'Do you know how few people can stop?'],
      ['We test a lot, really a lot, all the time, every day', 1, 'I believe you. How, was the question.'],
    ],
  },
  {
    id: 'lowpay',
    when: f => f.paying < f.users / 3,
    ask: '{users} use it and {paying} pay. What do the others tell you?',
    answers: [
      ['That they do not have the money at the moment', 1, 'That is what people say to be polite.'],
      ['They do not need it every day yet. I work on that', 2, 'Every day. That is the right word.'],
      ['I never asked the others', 0, 'They are most of your users.'],
    ],
  },
  {
    id: 'goodpay',
    when: f => f.paying >= 100,
    ask: '{paying} people pay you. Which of them would you lose first?',
    answers: [
      ['The ones who came for a low price', 2, 'Yes. They leave the way they came.'],
      ['None of them, they are all happy', 0, 'All {paying} of them? You spoke to each one?'],
      ['That is hard to say, you can never know it with people', 1, 'You can look at who stopped opening it.'],
    ],
  },
  {
    id: 'lone',
    when: f => f.staff === 0,
    ask: 'You are alone. Who tells you that you are wrong?',
    answers: [
      ['Nobody, and that makes me very fast', 0, 'Fast, in which direction?'],
      ['My users. They are not shy', 2, 'They never are. Keep listening.'],
      ['Sometimes my mother', 1, 'She is right, I am sure. But about the app?'],
    ],
  },
  {
    id: 'crew',
    when: f => f.staff >= 2,
    ask: 'Your team has {staff} people. Who of them could run it for a month without you?',
    answers: [
      ['None of them, without me nothing works', 0, 'Then you do not have a company. You have a job.'],
      ['One, and that person already does it on my free days', 2, 'So you already tried. Good.'],
      ['Maybe all of them together', 1, 'Together means nobody.'],
    ],
  },
  {
    id: 'thin',
    when: f => f.cash < f.costs * 5 && f.costs > 0,
    ask: 'How many days can you live if no money comes in from tomorrow?',
    answers: [
      ['Only a few. That is one reason why we sit here', 2, 'You said it before I had to look. Thank you.'],
      ['Long enough', 0, 'I looked. It is not long enough.'],
      ['I am not sure, but it was always okay until now', 1, 'Until now is the most dangerous word in business.'],
    ],
  },
  {
    id: 'student',
    when: f => f.school,
    ask: 'You are still a student. What if I say: money only if you leave school?',
    answers: [
      ['I leave tomorrow, where do I sign?', 0, 'That was too fast. For you, not for me.'],
      ['Then I look for other money', 2, 'Good. I would not have asked you to. I wanted to hear it.'],
      [
        'I would have to talk about that with my parents and think about it',
        1,
        'Do that. And then tell me what you want.',
      ],
    ],
  },
  {
    id: 'lowgrade',
    when: f => f.school && f.grade < 10,
    ask: '{grade} out of 20 at school. Did you try, or did you not care?',
    answers: [
      ['I chose the startup, and I pay for it there', 2, 'A choice, with a price. That I understand.'],
      ['The questions were unfair', 0, 'Life will be a surprise for you.'],
      ['I tried, but there was so much to do at the same time', 1, 'There will be more, not less.'],
    ],
  },
  {
    id: 'freeuse',
    when: f => f.price === 'free',
    ask: 'It is free. On which day does it stop being free?',
    answers: [
      ['When 1,000 people would miss it', 2, 'A number, not a feeling. Good.'],
      ['Never, money destroys everything', 0, 'You are talking to a fund.'],
      ['Soon, we are still discussing it in the team', 1, 'I know teams that have discussed it for years.'],
    ],
  },
  {
    id: 'dear',
    when: f => f.price === 'high',
    ask: 'Your price made me swallow. What do people get for it?',
    answers: [
      ['A lot of features', 1, 'I did not count features. I counted money.'],
      ['Their evening back. They told me what that is worth', 2, 'So they made the price, not you.'],
      ['Quality has its price', 0, 'That sentence also has no content.'],
    ],
  },
  {
    id: 'sold',
    when: f => f.sales >= 4,
    ask: 'Tell me about your very first sale.',
    answers: [
      ['It was a big success and everybody clapped', 0, 'Nobody claps at a first sale.'],
      ['I got three things wrong, and they still said yes', 2, 'And you still remember all three. Good.'],
      ['That was a long time ago, I think it was somebody from my street', 1, 'I still know the name of mine.'],
    ],
  },
  {
    id: 'split',
    when: f => f.own < 90,
    ask: 'You own {own}% now. How low would you go?',
    answers: [
      ['It does not matter, money is more important now', 0, 'Say that again in five years, to a lawyer.'],
      ['As low as I still decide what we build', 2, 'That is not a number, and it is the right answer.'],
      ['Not below fifty, because I read that somewhere', 1, 'You read something good. Do you know why it says that?'],
    ],
  },
  {
    id: 'big2',
    when: f => f.users >= 1500,
    ask: '{users} users. At which number does it break?',
    answers: [
      ['It cannot break', 0, 'Everything breaks. Ships too.'],
      ['At about double. I know which part goes first', 2, 'You know the weak screw. That is all I ask.'],
      ['We will see when we get there', 1, 'You will see it at night, on a Sunday.'],
    ],
  },
  {
    id: 'bank',
    when: f => f.cash >= 5000000,
    ask: 'You have {cash} FCFA already. Why do you want mine?',
    answers: [
      ['More is always better', 0, 'Not when it is mine.'],
      ['Mine is for the bad months. Yours is to go faster', 2, 'Two kinds of money. You keep them apart. Good.'],
      ['Because everybody raises money at some point, it is normal', 1, 'Normal is not a reason to sell a part of it.'],
    ],
  },
];
// Sums that they ask you to do in your head. roll: the numbers, others each time (r gives a number between two, in steps).
// sum: the right answer. cash: it is money.
export const SUMS = [
  {
    id: 'whole',
    cash: true,
    roll: r => ({ part: r(5, 25, 5), pays: r(1, 12, 1) * 1e6 }),
    sum: x => (x.pays * 100) / x.part,
    ask: 'A quick sum. I pay {pays} FCFA for {part}% of a company. How much is all of it worth?',
  },
  {
    id: 'leave',
    roll: r => ({ part: r(2, 12, 2), many: r(2, 40, 1) * 100 }),
    sum: x => (x.many * x.part) / 100,
    ask: 'A startup has {many} users, and {part}% of them leave in a month. How many must come, only to stay where it is?',
  },
  {
    id: 'months',
    roll: r => ({ burn: r(2, 9, 1) * 250000, left: r(4, 18, 1) }),
    sum: x => x.left,
    ask: 'A startup has {all} FCFA, and loses {burn} FCFA every month. In how many months is the money gone?',
    more: x => ({ all: x.burn * x.left }),
  },
  {
    id: 'payers',
    cash: true,
    roll: r => ({ many: r(5, 40, 1) * 100, one: r(4, 10, 1), price: r(4, 16, 1) * 250 }),
    sum: x => Math.floor(x.many / x.one) * x.price,
    ask: '{many} people use it. One in {one} pays, {price} FCFA a month. What comes in every month?',
  },
  {
    id: 'cost',
    cash: true,
    roll: r => ({ spent: r(2, 30, 1) * 10000, came: r(2, 10, 1) * 20 }),
    sum: x => x.spent / x.came,
    ask: 'An ad cost {spent} FCFA and brought {came} people. What did one of them cost?',
  },
];
export const SUM_SAYS = {
  right: [
    'Correct, and fast.',
    'Yes. You would not believe how many people get that wrong.',
    'Right. I do not have to worry when you go to the bank.',
    'Exactly. And no phone in your hand. I looked.',
    'That is it. Good.',
  ],
  wrong: [
    'No. Do it again tonight, on paper.',
    'I hope that somebody else does your bills.',
    'Not quite. With my money you would have to be exact.',
    'No. Slowly is better than wrong.',
    'Hm. That would have been an expensive mistake.',
  ],
};
// While they think about it.
export const THINKS = [
  'I have what I need. You will hear from me.',
  'Thank you for the water. I will talk to my partners.',
  'Good. I have a plane, but I will call.',
  'Do not get up. I find the door myself. You hear from me.',
  'I wrote down two things. One of them is good. I will call.',
  'I never decide on the day itself. That rule cost me little and saved me a lot.',
  'Nice chair. Nice people. I need to do some sums now.',
  'My partners will ask me one question about you. I think that I have the answer.',
  'You will know it soon, one way or the other. I hate to let people wait.',
  'I will walk back to the hotel. I think better when I walk.',
  'Greet your team from me. The one at the window works very hard.',
  'That was a good hour. Now I go and try to talk myself out of it.',
];

export const RAISING = {
  hello: {
    title: 'Solange, Baobab Bridge',
    text: 'I look for investors for startups like yours. Look at the Funding app, and do not sign with the first one who shouts.',
  },
  // {who}: the investor, {fund}: the fund, {cash} and {own}: the offer.
  wrote: [
    'I wrote to {fund}.',
    'Today it was the turn of {fund}. Now we wait.',
    'Your letter is at {fund}.',
    '{fund}: letter sent, with your name written correctly.',
    'I called {fund} first, and then I sent the letter. They like it that way.',
    'Next on the list: {fund}. It is out.',
    '{fund} have your letter on the table now.',
  ],
  wants: [
    '{fund} wants to meet you.',
    '{fund} picked up. They want to see you.',
    'Good news: {fund} read all of it, and they are coming.',
    '{fund} asked when you have time. I said: for you, always.',
    '{fund} said “interesting”, and bought a ticket. Clean the desk.',
  ],
  meet: [
    '{who} from {fund} wants to see you before they decide. You have two days.',
    '{who} from {fund} is in town for two days, and wants to sit across from you.',
    '{who} read your letter in the plane. {fund} gives you two days to meet.',
    'You get a visit: {who}, {fund}. Within two days, and know your numbers.',
    '{who} from {fund} says that paper is patient, but they want to see your face. Two days.',
    '{fund} sends {who}. They stay for two days. Water on the table, numbers in your head.',
    '{who}, {fund}. They have questions, and they do not send them by mail. You have two days.',
  ],
  offer: [
    '{fund} makes you an offer: {cash} for {own}%.',
    '{fund} said it with a number: {cash} for {own}%.',
    'They want in. {fund}: {cash} for {own}%.',
    '{fund} called me before breakfast. {cash} for {own}%. What do you say?',
    'A paper from {fund} is here: {cash} for {own}%. Read it slowly.',
  ],
  hurry: [
    'I told the others that you have an offer. Now they pick up faster.',
    'Now the others call me. Before, I called them.',
    'The word is out, and suddenly everybody finds your letter.',
    'I mentioned it to one of the others, by accident. You are welcome.',
  ],
  pushYes: [
    'They looked at each other, and said yes to me. Do not wait too long.',
    'It was quiet on the line for a long time. Then: “Fine.”',
    'I asked, they laughed, I did not laugh. They said yes.',
    'They call it their last word. It is a better word than before.',
  ],
  pushNo: [
    'That was not a good idea. They looked again, and now it is a little less.',
    'They did not like the question. The number got smaller.',
    'I asked for more and got less. It happens. I am sorry.',
    'They said that we should have been happy with it. Now it is a little less.',
  ],
  checks: [
    'They send people to look at your numbers, your users and your papers. Do nothing strange now.',
    'Now they look under every stone. Two people with laptops, very polite. Let them.',
    'They check everything: numbers, users, papers. It takes a day. Breathe.',
    'A person with a list visits your accounts now. Do not be funny.',
  ],
  found: [
    'We checked. A number that you told us was bigger than the real one. We still want in, but for less money. And next time, please say the real one.',
    'You told us a number, and your own books told us another one, a smaller one. We stay, for less money. Do not do that again.',
    'Our people found it in ten minutes: one of your numbers was too big. The offer stands, but it is smaller now.',
  ],
  signed: [
    'New in our family: {name}, from Cameroon. They asked for our money last. That is why they got it.',
    'We invested in {name}. The first thing they showed us was what does not work.',
    'Today we signed with {name}, from Cameroon. The office has one good chair, and they gave it to us.',
    'Why {name}? Because they answered before we finished the question.',
    'We said no 212 times this year. Today we said yes, to {name}.',
    '{name}. Remember where you read it first.',
    'People ask us what we look for. This: {name}, from Cameroon.',
    'We went to see {name} for one hour and stayed for lunch. Now we stay for years.',
  ],
  none: [
    'We knocked on every door. Nobody said yes this time. I wrote down why, so that the next time is better.',
    'That was the last door. No yes, but I kept all the reasons for you. Read them.',
    'Nobody this time. I have seen startups come back from this, with better numbers and a thicker skin.',
    'The list is empty, and so are our hands. Look at what they said, it is worth more than you think.',
  ],
  second: [
    '{fund} kept their word. You have {users} users, so the second half is here: {cash}.',
    'You did it: {users} users. The second half from {fund} is on your account: {cash}.',
    '{users} users. {fund} counted too, and sent the rest: {cash}.',
  ],
  mum: [
    'They said a big number on the radio, and then they said your name. I sat down. Is it all yours? Do not lend anything to your uncle.',
    'The neighbour ran into my kitchen with her phone. It was you, with a number behind it. Are you eating well?',
    'My child, three cousins called me today. I did not know that we had them. What did you do?',
    'Your father read it twice, and then he went outside to look at the car. He is proud. Do not tell him that I told you.',
    'They wrote about you, and they spelled our name correctly! Is this money real? Put some away. In a bank, not in a phone.',
  ],
  team: [
    'Is it true? Did we get the money? I am shouting and I am on a bus.',
    'So it is real now. I told my mother that this was a real job.',
    'Nobody celebrates before I say that the servers are fine. ... They are fine. Now.',
    'Please, one thing with that money: a chair that does not move by itself.',
    'I read the number to my father. He asked me to read it again, slowly.',
    'Boss, my cousin wants to work here now. Yesterday he called it a hobby.',
    'Does this mean that we can buy the good coffee?',
    'I took a picture of the bank message. I know that I should not. It is my new wallpaper.',
    'Okay. Now I am a little scared. The good kind.',
    'Everybody is so quiet here, and everybody is smiling at a screen.',
    'So who is investing in us? And do they know about the kettle?',
    'My landlord greeted me first today. How does he know?',
    'I will work exactly like yesterday. Okay, with louder music.',
    'I said that I believe in this. I said it quietly, but I said it.',
  ],
};
