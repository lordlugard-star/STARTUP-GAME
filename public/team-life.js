// What makes the team chat live: what everybody works on, what they get stuck on, how the others help,
// and what they say about what is really happening. Only words live here; the rules are in rules/team-life.js.
//
// {task} is what the writer works on, {last} what they finished before, {a} the writer or the person they talk to,
// {b} another person in the team, {name} somebody who comes or goes. The numbers {bugs}, {users}, {days} are always true.

// Pieces of work. Each one must fit in "I am on ...".
export const TASKS = {
  // A builder, by the idea you build.
  build: {
    chat: [
      'the list of chats',
      'pictures that load slowly',
      'the page where you pick a name',
      'the search in old messages',
      'messages that wait until the network is back',
      'the sound of a new message',
    ],
    past: [
      'the page where you choose a subject',
      'the answers of Physics 2019',
      'the timer for one paper',
      'the photo of a question',
      'the list of papers you finished',
      'the words the tutor uses when you are wrong',
    ],
    pay: [
      'the check-in for the morning',
      'the list for one week',
      'the page for a second site',
      'the total for each worker',
      'lists that work without network',
      'the paper that the boss prints on Saturday',
    ],
    invoice: [
      'the page where you write an invoice',
      'the reminder for Friday',
      'the list of clients',
      'the total with tax',
      'the PDF, which cuts the last line',
      'invoices in two languages',
    ],
    shop: [
      'the debt book',
      'the count of the stock',
      'the page for one sale',
      'the list of prices',
      'the total at the end of the day',
      'big buttons for small phones',
    ],
    savings: [
      'the list of whose turn it is',
      'the proof of a payment',
      'the page of the group',
      'the date of the next pot',
      'the message when somebody is late',
      'the history of one member',
    ],
    none: [
      'the first page',
      'the sign-up',
      'the settings',
      'the page for a customer',
      'the menu on small phones',
      'the speed of the first page',
    ],
  },
  // A tester who has bugs to find.
  test: [
    'the sign-up, on five old phones',
    'everything that breaks without network',
    'the page where people pay',
    'the back button, on every page',
    'the app with a very long name',
    'what happens when two people do the same thing',
    'the reports from customers, one by one',
    'the app at 2% battery',
  ],
  // A tester when there is nothing to find: they build.
  help: [
    'the small texts that nobody wrote yet',
    'a help page for new people',
    'the icons',
    'the words on the error pages',
  ],
  // A promoter, by how far you are. {circle} is a group that still has people in it.
  bring: ['talking to {circle}', 'a small demo for {circle}', 'a list of {circle} to call next'],
  hype: [
    'a post with a true story from a customer',
    'a short video',
    'posters for the bus stop',
    'answers to every comment',
    'a message to the campus radio',
    'photos of people who use the app',
  ],
  // Naya, who runs your Social.
  social: [
    'the comments under our posts',
    'the messages from last night',
    'a list of people who should see us',
    'the pages of the builders',
    'a kind word for somebody important',
    'the next post',
  ],
  // Ferdinand, your finance manager.
  books: [
    'the bills of this month',
    'a page with every franc of last week',
    'the papers for your investors',
    'who still has to pay us',
    'what one customer really costs',
    'a forecast, and a second one for bad days',
  ],
  // Colette, your secretary.
  desk: [
    'the letters of this week',
    'a list of people who could work for us',
    'the contracts',
    'your calendar',
    'the phone, which does not stop',
    'coffee, and who drinks too much of it',
  ],
  wait: ['a list of people to tell when we open', 'a name that people remember', 'the first poster'],
  // Nothing left to do for this job.
  idle: [
    'cleaning up old work',
    'notes, so that others understand our work',
    'learning something new',
    'old messages from customers that nobody answered',
    'the names of our files, which are a joke',
    'a list of what we could build next',
    'a drawing of how it all works together',
  ],
};

// They sign in, in the morning.
export const SIGN_IN = {
  start: [
    'I am here. Today: {task}.',
    'Good morning. I am on {task}.',
    'In. I start with {task}.',
    'Here. {task} is mine today.',
  ],
  again: [
    'I am here. Still on {task}, {part}% done.',
    'Morning. I go on with {task}. {part}% is there.',
    'In. {task} again. {part}% so far.',
  ],
  late: [
    'Sorry, there was no taxi. I am on {task}.',
    'I am late, I know. Starting: {task}.',
    'The road was closed. I am here now. {task}.',
  ],
};
export const DONE = [
  'Finished: {last}. Next: {task}.',
  '{last}: done. I take {task} now.',
  'You can look at it, it is ready: {last}. Now {task}.',
  'That is done: {last}. It took longer than I said, as always. Next is {task}.',
];

// What people get stuck on, by their job. help is what solves it: a teammate writes it, or you.
export const PROBLEMS = {
  builder: [
    {
      text: 'I am stuck on {task}. It works on my computer, and on the phone the page is white.',
      help: 'The phone keeps the old version. Empty it, then load it again.',
      thanks: 'It was the old version! One hour for that.',
    },
    {
      text: 'Anybody? {task}: the numbers are right, but in the wrong order. 10 comes before 2.',
      help: 'It sorts them like words. Turn them into numbers first.',
      thanks: 'Like words! Of course. It is right now.',
    },
    {
      text: 'I have the same error for an hour. {task} does not save anything.',
      help: 'Look at who is allowed to write there. I had the same thing last week.',
      thanks: 'Nobody was allowed. Not even me. Fixed.',
    },
    {
      text: 'If I open {task} twice, everything is there twice. I do not see why.',
      help: 'You listen to the button again each time you open it. Listen once, at the start.',
      thanks: 'Once. That was it. Thank you.',
    },
    {
      text: 'Everything stops when a name has an accent. Who named their son Léandre?',
      help: 'Save the file as UTF-8. It is one setting.',
      thanks: 'Léandre can come in now.',
    },
    {
      text: '{task} takes nine seconds to open. I would also delete us.',
      help: 'You load all the pictures at once. Load only what is on the screen.',
      thanks: 'Less than one second! Look at it, please, everybody.',
    },
    {
      text: 'The time is wrong by one hour, only for some people. I start to believe in ghosts.',
      help: 'The server is in another country. Save the time without a zone, and change it on the phone.',
      thanks: 'No ghosts. Only a server far from home.',
    },
    {
      text: 'I changed one line in {task} and three other pages broke.',
      help: 'Go back to the version of this morning, and change them one at a time.',
      thanks: 'Went back, did it slowly. All three work.',
    },
  ],
  tester: [
    {
      text: 'I saw a bug in {task}, once. I cannot make it come back.',
      help: 'Write down each thing you tapped. Then do it with a slow network.',
      thanks: 'Slow network! It comes every time now.',
    },
    {
      text: 'My test phone does not open the app at all any more.',
      help: 'It is full. Delete the old test versions, there must be thirty.',
      thanks: 'Forty-one. It opens.',
    },
    {
      text: 'I do not know if this is a bug or if we wanted it. {task}: the button goes away when you scroll.',
      help: 'Nobody wanted that. It is a bug, write it down.',
      thanks: 'Good. Then I have found four of them.',
    },
    {
      text: 'A customer writes "it does not work". That is all. What do I do with that?',
      help: 'Ask for a picture of the screen. Always.',
      thanks: 'They sent one. The phone was in flight mode.',
    },
    {
      text: 'My tests are all red since this morning, and nobody changed anything.',
      help: 'It is the date. One test only works in the first half of the month.',
      thanks: 'Who writes such a test? Ah. Me.',
    },
  ],
  promoter: [
    {
      text: 'I have to write one line about us, and all of them sound like an advert for soap.',
      help: 'Write what a customer said, not what we say.',
      thanks: 'I used the words of a customer. It is so much better.',
    },
    {
      text: 'People ask me if it is free, and I say "yes, but". They leave at the "but".',
      help: 'Say the price first. Then say what they get for it.',
      thanks: 'Nobody left this time.',
    },
    {
      text: 'The printer cut our name in half on the posters.',
      help: 'Leave two fingers of empty space around it. They always cut.',
      thanks: 'New posters. Whole name.',
    },
    {
      text: 'Somebody says under our post that we are a scam. Do I answer?',
      help: 'Answer once, politely, with a real name. Then stop.',
      thanks: 'I did. Two customers defended us after that.',
    },
    {
      text: 'I speak for ten minutes and people still do not know what we do.',
      help: 'Do not speak. Put the phone in their hand.',
      thanks: 'It works! They find it out themselves.',
    },
  ],
  social: [
    {
      text: 'Somebody copied our page, with our picture and our name.',
      help: 'Report it, and write one calm post that says which page is the real one.',
      thanks: 'It is gone. We even won followers with it.',
    },
    {
      text: 'Two people fight under our post. It is about football now.',
      help: 'Ask them a question about the app. They forget the football.',
      thanks: 'They both answered. One of them is a goalkeeper.',
    },
    {
      text: 'The app says I send too many messages, and I have to wait.',
      help: 'Do the comments first. The messages open again in an hour.',
      thanks: 'Open again. I write slower now, like a human.',
    },
  ],
};
// A teammate who does not know it well can be wrong.
export const WRONG = [
  'Just delete it and write it again.',
  'Turn it off and on. Twice.',
  'I think it is the network. It is always the network.',
  'Copy the old one over it.',
];
export const WORSE = [
  'I tried that, {b}. Now it is worse.',
  'No... that was not it, and now two things are broken.',
  'It did something. Nothing good.',
];
export const ALONE = [
  'I found it myself. {task} goes on.',
  'Solved. I will not say how long I looked at the wrong line.',
  'It works again. I went for a walk, and then I saw it.',
];
export const SLEPT = [
  'I thought about it in bed. I know what it was.',
  'The problem of yesterday is gone. I saw it in one minute this morning.',
];
// What you write when a problem is there. {a} is stuck, {b} could help.
export const STUCK_SAY = {
  look: { label: 'Look at it together', hint: 'Costs you some energy, solves it now' },
  ask: {
    label: 'Ask {b} to help',
    text: '{b}, can you look at it with {a}?',
    hint: 'They stop their own work for a moment',
  },
  drop: {
    label: 'Leave it, take something else',
    text: '{a}, leave it for now. Take something else.',
    hint: 'What was done on it is lost',
  },
};
export const DROPPED = ['Okay. It will wait for me. I take {task}.', 'Thank you, I was going in circles. Now: {task}.'];

// When you ask one person how it goes. The first one that is true.
export const HOW = [
  {
    when: (sim, p) => sim.worksTwice(p) && p.twice && !p.twice.paid && !p.stuck,
    text: [
      '{part}% of {task}. And then the other app wants the same from me.',
      'It goes: {task}, {part}%. But I do two jobs here, boss. You know that?',
      '{part}% of {task}. I changed between the two apps so often today that I greeted the wrong customer.',
      'Fine for one app: {part}% of {task}. Do not ask me about the other one.',
      '{task}: {part}%. In the morning I am good. After lunch I am two people.',
    ],
  },
  {
    when: (sim, p) => p.stuck,
    text: ['Honestly? Not good. I am stuck, see above.', 'I turn around the same problem. Any help is welcome.'],
  },
  { when: sim => sim.s.cash < 0, text: ['The work goes. But we all heard about the money. Will we be paid?'] },
  {
    when: (sim, p) => p.mood < 40,
    text: [
      'The work is one thing. I am tired, and I feel that nobody sees it.',
      '{part}% of {task}. To be honest, I am not happy here at the moment.',
    ],
  },
  { when: sim => sim.s.bugs > 20, text: ['{part}% of {task}. But every page I touch has a bug. We have {bugs}.'] },
  {
    when: (sim, p) => p.part > 0.7,
    text: ['Almost there. {task}, {part}% done.', 'Ask me again in a moment, I am finishing {task}.'],
  },
  {
    when: () => true,
    text: [
      '{task}: {part}% done. It goes well.',
      'Slowly. {part}% of {task}.',
      '{part}% of {task}. No drama today, touch wood.',
    ],
  },
];
export const PRAISED = [
  'You saw that? Thank you.',
  'It was hard, so I am glad you say it.',
  'My mother must read this message.',
];

// Your four buttons, answered by how they really are.
export const REPLIES = {
  thanks: {
    happy: ['We are together.', 'It is good to work here. I mean it.', 'Thank you boss!'],
    ok: ['Thank you.', 'Good to hear that.'],
    low: ['Thank you. Some rest would also help.', 'Okay. Thank you.'],
  },
  push: {
    happy: ['Let us go!', 'Phone on silent. See you at five.'],
    ok: ['Okay. {task} will be further tonight.', 'Okay. Coffee is on you.'],
    low: ['Again?', 'I am already pushing.'],
  },
  stuckPush: 'I would like to. First somebody must help me with my problem.',
  food: [
    '{dish} for me, please!',
    'If there is {dish}, I am the happiest person in town.',
    '{dish}. And something cold.',
    'I take {dish}. Thank you!',
  ],
  after: [
    'That {dish} was serious.',
    'I ate too much. {task} has to wait ten minutes.',
    'Who took my {dish}? I saw you, {b}.',
  ],
};
export const DISHES = [
  'ndolé',
  'eru',
  'poulet DG',
  'koki',
  'achu',
  'grilled fish and miondo',
  'jollof rice',
  'beans and puff-puff',
  'soya',
  'fried plantain and eggs',
];

// Talk about what is really happening. id: the same thing is not said again for some days. by: only this job says it.
export const LIVE_TALK = [
  {
    id: 'mixed',
    when: (sim, p) => sim.worksTwice(p),
    text: 'I looked for a bug for one hour. Then I saw that I had the wrong app open.',
    reply: 'I sent a customer of {it} to {other}. They liked it.',
  },
  {
    id: 'which',
    when: sim => sim.severalProducts,
    text: 'My aunt asked what we make. I said {it} and {other}. She asked: so which one is the real one?',
    reply: 'Tell her: the one that pays.',
  },
  {
    id: 'breadwinner',
    when: sim => sim.severalProducts && sim.productList.every(x => x.launched),
    text: 'Between us: {best} has the most users. I look at both numbers every morning, before I look at my phone.',
    reply: 'It is not a race. But who is winning?',
  },
  {
    id: 'names',
    when: sim => sim.severalProducts,
    text: 'A customer called and asked for {other}. I explained {it} to him for ten minutes. He was very polite.',
    reply: 'He just called me. He bought neither.',
  },
  {
    id: 'colours',
    when: sim => sim.severalProducts,
    text: 'I wrote {it} on a green paper and {other} on a yellow one. Whoever moves the papers buys lunch.',
    reply: 'I like {dish}. I only say it.',
  },
  {
    id: 'family',
    when: sim => sim.severalProducts,
    text: 'Having two apps is like having two children. One cries, and the other one breaks something quietly.',
    reply: 'And which one do you love more? Be honest.',
  },
  {
    id: 'habit',
    when: (sim, p) => sim.worksTwice(p),
    text: 'I dreamed that {it} and {other} were the same app. It was a beautiful dream. No, please do not do it.',
  },
  {
    id: 'secondtab',
    by: 'tester',
    when: (sim, p) => sim.worksTwice(p),
    text: 'I found a bug in {it} and wrote it in the list of {other}. Now both teams look for it. Both teams are me.',
    reply: 'I found it. It was in the list.',
  },
  {
    id: 'onecard',
    by: 'promoter',
    when: sim => sim.severalProducts,
    text: 'Which name do I say first at the market? {it} or {other}? People stop listening after one.',
    reply: 'Say the one with fewer bugs.',
  },
  {
    id: 'sharing',
    by: 'builder',
    when: (sim, p) => sim.worksTwice(p),
    text: 'Good news: the login of {it} also works in {other}. Bad news: so does its bug.',
    reply: 'Two for the price of one.',
  },
  {
    id: 'slowtwin',
    when: sim => sim.severalProducts && sim.productList.some(x => !x.launched),
    text: 'When does the second one come out? My brother asks every Sunday, and I say “soon” every Sunday.',
    reply: 'Tell your brother to help.',
  },
  {
    id: 'proud',
    when: sim => sim.severalProducts && sim.allUsers >= 200,
    text: 'I put both numbers together. It is more people than my old school. We made that. In this room.',
    reply: 'With that chair. Remember the chair.',
  },
  {
    id: 'top',
    by: 'builder',
    when: sim => sim.launched && !sim.nextLevel,
    text: 'The product is at the top level, boss. There is nothing left to build. What am I doing here?',
    reply: 'You bring the good snacks.',
  },
  {
    id: 'bugs',
    when: sim => sim.s.bugs >= 15,
    text: 'We have {bugs} bugs. I counted them twice, because I did not want to believe it.',
    reply: 'I stopped counting. It is better for my heart.',
  },
  {
    id: 'clean',
    by: 'tester',
    when: sim => sim.launched && sim.s.bugs < 1,
    text: 'Zero bugs. I repeat: zero. Somebody take a picture.',
    reply: 'It will not last. But well done.',
  },
  {
    id: 'broken',
    when: sim => !!sim.s.payButton.down,
    text: 'Boss, people write to me that they cannot pay. Is somebody on it?',
  },
  {
    id: 'near',
    by: 'builder',
    when: sim => sim.nextLevel && sim.nextLevel.pointsToReach - sim.s.points < 60 && sim.launched,
    text: 'We are {gap} points from the next level. I can smell it.',
    reply: 'That is my lunch you smell.',
  },
  {
    id: 'users50',
    when: sim => sim.s.users >= 50,
    text: '{users} people use what we make here. My whole street is smaller than that.',
  },
  {
    id: 'users',
    when: sim => sim.s.users >= 200,
    text: 'I looked at the numbers: {users} users. I had to sit down.',
    reply: 'You were already sitting.',
  },
  {
    id: 'none',
    when: sim => sim.launched && sim.s.users < 5,
    text: 'Almost nobody uses it yet. Can we go out and show it to people?',
  },
  {
    id: 'poor',
    when: sim => sim.s.cash >= 0 && sim.s.cash < 3 * sim.dailyCosts.total,
    text: 'Is the company okay? I heard you count coins this morning.',
  },
  {
    id: 'hype',
    by: 'promoter',
    when: sim => sim.s.hype > 60,
    text: 'Everybody talks about us at the moment. Somebody sang our name. Badly.',
    reply: 'I heard it. Very badly.',
  },
  {
    id: 'exam',
    when: sim => sim.atSchool && !!sim.planOf(sim.day)?.exam,
    text: 'Boss, is it not your exam today? Go. We hold the place.',
    reply: 'And read the question twice!',
  },
  {
    id: 'class',
    when: sim => sim.s.queue[0]?.id === 'class',
    text: 'The boss is in class. Now we can say what we want.',
    reply: 'You know that the boss reads this?',
  },
  {
    id: 'night',
    when: sim => sim.s.needs.energy < 25,
    text: 'Boss, I saw your face this morning. Did you sleep at all?',
  },
  {
    id: 'rain',
    when: () => true,
    text: 'The light went twice this morning. I now save after every word.',
    reply: 'I save before every word.',
  },
  {
    id: 'friday',
    when: sim => sim.weekday === 4,
    text: 'It is Friday. Who comes for a drink after five?',
    reply: 'If you pay, everybody.',
  },
  {
    id: 'saturday',
    when: sim => sim.weekday === 5,
    text: 'Tomorrow is Sunday. Nobody call me, I am going to sleep like a stone.',
    reply: 'Same. Phone off.',
  },
  {
    id: 'monday',
    when: sim => sim.weekday === 0,
    text: 'How was your Sunday? I went to three church services and one football match.',
    reply: 'I slept. It was the best match.',
  },
  {
    id: 'desk',
    when: sim => !!sim.noDesk,
    text: 'We sit so close here that I know what everybody had for breakfast.',
    reply: 'You also had beans, do not talk.',
  },
];
// When you say who works on which product.
export const SWITCH = {
  both: [
    'Both? Okay. In the morning this one, after lunch the other one. And who has lunch?',
    'Two apps, one head. I will try.',
    'So I work twice. Let us talk about money one of these days.',
    'Both. Good. I also have two hands, I had never thought about it like that.',
    'Okay, boss. If I answer strangely, I am in the other app.',
    'I can do that. For how long? No, do not answer, I see your face.',
    'My father had two jobs and was never at home. I will think of him.',
    'Fine, both. But then nobody talks to me before I had coffee.',
    'Two at once? Then I write lists. Many lists.',
    'Okay. I give each of them half a day, and my evenings to nobody.',
    'Both it is. If one of them breaks, I say it was the other one.',
    'You believe in me more than I do. Okay, I take both.',
  ],
  one: [
    'Only {it} for me now? Good. One thing, and I do it well.',
    '{it}, then. I close the other forty tabs.',
    'Okay, I am on {it}. Nobody call me about the other one.',
    'Just {it}. I feel lighter already.',
    '{it}, all day? I may even finish something.',
    'Good. {it} and me, we understand each other.',
    'Understood, {it}. I left notes for whoever takes the rest. Good luck to them.',
    'One app, one chair, one coffee. {it}. Perfect.',
    'Okay. I will miss the other one for about an hour.',
    '{it} it is. Then I throw away half of my papers. Slowly, I enjoy it.',
    'Thank you. My head was full. Now only {it} is in there.',
    'Fine. I had just learned the names in the other one, but fine. {it}.',
  ],
};
export const GREET_NEW = [
  'Welcome, {name}! The good chair is mine.',
  '{name}, welcome. We do not bite before ten.',
  'Finally one more. Welcome, {name}!',
];
export const MISS = ['It is quiet without {name}.', 'So {name} is really gone. I still have their charger.'];
// You said that you would hire somebody.
export const WISH = {
  kept: 'You said it, and you did it. Welcome, {name}!',
  broken: 'Boss, you said you would find somebody to help us. Three days ago.',
};
