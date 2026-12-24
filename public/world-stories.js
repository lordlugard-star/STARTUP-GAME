// The stories that run on Social by themselves. Nothing here is a single post: each story has steps, and it goes on by
// the clock of the game, also while you sleep. Words and small settings only. The rules are in rules/world.js.
//
// A story: cast (who plays in it, see world-people.js), start (its first step), when (f: facts about you and the world),
// after (things that can set it off), on ({ something that happens: the step it jumps to }), ai: it needs the AI news.
// A step: by (who posts: one of the cast, press, lab, lab2 or town), text (one of these), wait (hours before it, from and
// to), next ({ step: how likely }, nothing means the end). And, if you want: app or raised (a card), back (the comments,
// see BACK), says (something that others hear about), then (another story that begins with the same people), mod (a change
// for you, [id, days], as in frontier.js), fx (what it does to you, as in moments.js), tell (a message to you),
// choices (what you can do under the post: [what you tap, the step, what follows, fx]).
// Words to fill in: {hero} and the others of the cast, {app} {line} {users} of the hero, {app2} of the rival, {place},
// {lab} {model} {lab2} {model2}, {n} (3 to 19), {many} (200 to 900), {k} (2 to 60, for thousands), {it} and {me}: yours.
const B = 'builder';

export const TALES = {
  /* ---- people who build ---- */
  rise: {
    cast: { hero: B, investor: 'investor', friend: 'student' },
    weight: 3,
    again: 8,
    start: {
      by: 'hero',
      text: [
        'It is alive. {app}. {n} weeks of evenings, one broken chair. Be kind, or be honest.',
        'I made a thing for {users}. It is called {app}. My mother tested it and only cried once.',
        'Today {app} opens. If you live near {place}, you are the first who can try it.',
      ],
      app: 1,
      back: 'good',
      next: { quiet: 2, users: 3, bug: 2 },
    },
    quiet: {
      by: 'hero',
      text: [
        'Day {n} of {app}. Users: 4. One is me. One is me on my other phone.',
        'Nobody came today. I sat next to my laptop like somebody who sells umbrellas in the dry season.',
      ],
      back: 'bad',
      choices: [
        [
          'Tell your friends about it',
          'thanks',
          '"You did not have to do that. I will not forget it."',
          { fans: 4, company: 6 },
        ],
        ['Tell them the truth: the name says nothing', 'rename', '"That hurt. Then I read it again."', { fans: 1 }],
      ],
      next: { rename: 2, stop: 2, users: 2 },
    },
    thanks: {
      by: 'hero',
      text: [
        'Somebody I never met told their friends about {app}. {n} new people this morning. Who raised you? Thank you.',
      ],
      back: 'good',
      next: { users: 1 },
      tell: ['It is {hero}, from {app}. Because of you we are still alive. When you need something, write.'],
    },
    rename: {
      by: 'hero',
      text: [
        'I took everything out of {app} except the one thing people use. It took one hour. Building the rest took {n} weeks.',
        'I sat with one of the {users} for a whole day. Everything I believed was wrong. New version tonight.',
      ],
      next: { users: 3, stop: 1 },
    },
    users: {
      by: 'hero',
      text: [
        '{many} people used {app} this week. I know maybe ten of them. Who ARE you all?',
        'The {users} found us. {many} of them. My phone is hot, like a small stove.',
        'Somebody in the bus was using {app}. I said nothing. I smiled for three stops.',
      ],
      back: 'good',
      says: 'viral',
      next: { crash: 2, asked: 3, copied: 1 },
    },
    bug: {
      by: 'hero',
      text: [
        'If {app} said "good morning undefined" to you: yes. That was me. I am sorry.',
        '{app} sent the same message {n} times to everybody last night. I read your answers. All of them. I deserve it.',
      ],
      back: 'bad',
      next: { rename: 1, users: 2 },
    },
    crash: {
      by: 'hero',
      text: [
        '{app} is down. Too many people. It is the best problem that I ever had, and I hate it.',
        'Our server is one old laptop. It is now an old, very hot laptop. Back in some hours.',
      ],
      back: 'bad',
      choices: [
        [
          'Offer to look at it together',
          'fixed',
          '"Can you? Now? I will send you everything."',
          { energy: -8, points: 10, fans: 5 },
        ],
        ['Wish them courage', 'fixed', '"Thank you. I will sleep on Sunday."', { company: 3 }],
      ],
      next: { fixed: 3, stop: 1 },
    },
    fixed: {
      by: 'hero',
      text: ['We are back. I learned more in {n} hours than in one year of lectures. Do not tell my lecturers.'],
      back: 'good',
      next: { asked: 2, copied: 1 },
    },
    asked: {
      by: 'investor',
      text: [
        'Who is behind {app}? I have used it for three days and I would like to buy them a coffee.',
        'I look at {n} startups a week. This week one of them made me late for dinner: {app}.',
      ],
      next: { raised: 3, no: 2, abroad: 1 },
    },
    raised: {
      by: 'hero',
      text: [
        'We signed today. I read the paper {n} times, and my aunt read it once and found the mistake.',
        'It is official. {app} has money. Tomorrow is a normal day: {n} bugs and rice.',
      ],
      raised: 1,
      back: 'good',
      says: 'raise',
      next: { hires: 3, party: 1, war: 1 },
    },
    no: {
      by: 'hero',
      text: [
        'The answer was no. "Too early." I asked: when is it not early? They said: "When it is obvious."',
        '{investor} said no to {app}. Politely, with biscuits. I ate the biscuits.',
      ],
      back: 'bad',
      next: { alone: 3, stop: 1 },
    },
    alone: {
      by: 'hero',
      text: ['We asked our users to pay a little. {many} said yes. So we have an investor now. It is them.'],
      back: 'good',
      next: { hires: 1 },
    },
    abroad: {
      by: 'hero',
      text: [
        'They want {app}, but only if I move to a cold country. I am looking at my mango tree. I am looking at the paper.',
      ],
      back: 'think',
      choices: [
        ['"Stay. We need you here."', 'stays', '"That is what my mother said, but with more words."', { company: 4 }],
        ['"Go, and come back bigger."', 'goes', '"I will. Keep my seat."', { fun: 4 }],
      ],
      next: { stays: 1, goes: 1 },
    },
    stays: {
      by: 'hero',
      text: ['I said no to the cold country. {app} stays here. The mango tree also.'],
      back: 'good',
      next: { hires: 1 },
    },
    goes: {
      by: 'hero',
      text: [
        'Airport. One bag, one laptop, {n} kilos of food from my aunt. {app} goes with me, and it comes back with me.',
      ],
      back: 'good',
      next: { cold: 1 },
    },
    cold: {
      by: 'hero',
      text: [
        'Nobody told me that the air here can hurt. {app} has users in three countries. I have two pairs of socks on.',
      ],
      wait: [60, 140],
    },
    hires: {
      by: 'hero',
      text: [
        '{app} is looking for two people. No papers needed. Show me something that you repaired.',
        'First day with a team. We are {n} people and one kettle.',
      ],
      back: 'good',
      next: { milestone: 3, quarrel: 1 },
    },
    quarrel: {
      by: 'hero',
      text: ['Our team does not agree about anything today. Also not about the kettle.'],
      then: 'split',
      wait: [30, 90],
    },
    party: {
      by: 'friend',
      text: [
        'I know the person behind {app} since school. They still owe me a calculator. Tonight they pay, for everybody.',
      ],
      back: 'good',
      next: { hires: 1 },
    },
    milestone: {
      by: 'hero',
      text: [
        '{k},000 people. I started {app} because my own cousin needed it. She now tells everybody that it was her idea.',
      ],
      back: 'good',
      wait: [70, 160],
    },
    copied: {
      by: 'friend',
      text: ['Has anybody seen this new thing? It is {app}. But with another name. And the same spelling mistake.'],
      back: 'think',
      then: 'copy',
    },
    war: {
      by: 'investor',
      text: [
        'I put money into {app}. This morning somebody called me and offered to do "the same, but cheaper". Interesting.',
      ],
      then: 'copy',
    },
    stop: {
      by: 'hero',
      text: [
        'I closed {app} today. The {users} were kind. It was not enough. I will write down what I learned.',
        'The end of {app}. No drama. I am tired, and I am a bit proud. The code is free for everybody.',
      ],
      back: 'bad',
      says: 'end',
      next: { restart: 1 },
    },
    restart: {
      by: 'hero',
      text: [
        'I said I would never do this again. So. I have an idea. It is smaller, and this time I asked {n} people first.',
      ],
      back: 'good',
      wait: [80, 200],
      then: 'rise',
    },
  },
  split: {
    cast: { hero: B, partner: 'builder' },
    weight: 1.5,
    start: {
      by: 'partner',
      text: [
        'I am leaving {app}. We started it together, on one chair. I will not say more. Today.',
        'Some people wake up and forget who wrote the first line. That is all. Good morning.',
      ],
      back: 'think',
      next: { answer: 3, silent: 1 },
    },
    answer: {
      by: 'hero',
      text: [
        'I see that we talk about {app} here now, and not on the phone. Fine. I also have a phone full of messages.',
        'For everybody who asks: yes, {partner} wrote the first line. I wrote the other {many}.',
      ],
      back: 'think',
      choices: [
        ['Ask both to stop and talk', 'talk', 'Both liked your comment. At the same minute.', { fans: 5 }],
        ['Take a side', 'court', 'Half of them like you more now. The other half does not.', { fans: -2, fun: 5 }],
      ],
      next: { talk: 2, court: 2 },
    },
    silent: {
      by: 'hero',
      text: ['{app} goes on. Thank you for asking. I would like to talk about the new version instead.'],
      next: { talk: 1, court: 1 },
    },
    court: {
      by: 'partner',
      text: ['My new thing is ready. It is called {app2}. Any likeness to {app} is, I am told, "for the lawyers".'],
      back: 'think',
      next: { talk: 1, both: 1 },
    },
    talk: {
      by: 'hero',
      text: [
        'We talked. {n} hours, one plate of fish. {partner} is back. We bought a second chair.',
        'Turns out we were both angry at the server. {app} has two parents again.',
      ],
      back: 'good',
    },
    both: {
      by: 'partner',
      text: [
        'A year from now nobody will remember who was right. {app2} and {app} share an office. And a very cold silence.',
      ],
      wait: [60, 120],
    },
  },
  copy: {
    cast: { hero: B, reader: 'worker' },
    weight: 1.5,
    start: {
      by: 'press',
      title: ['A big company discovers {users}'],
      text: [
        'Its new button does what the small app {app} did first. "We are inspired by many people," says the company, and closes the window.',
      ],
      back: 'think',
      says: 'copied',
      next: { angry: 3, calm: 1 },
    },
    angry: {
      by: 'hero',
      text: [
        '{n} months of my life are now a button in their menu. A grey button.',
        'They even copied our mistake. We wrote "recieve". They write "recieve". I am going for a walk.',
      ],
      back: 'bad',
      choices: [
        ['Share their post', 'crowd', 'Within an hour, forty people did the same.', { fans: 4, company: 4 }],
        ['"They cannot copy that you know your users."', 'near', '"I am writing that on the wall."', { fans: 3 }],
      ],
      next: { crowd: 2, near: 2, gone: 1 },
    },
    calm: {
      by: 'hero',
      text: ['Good. Now {k},000 more people know that they need {app}.'],
      back: 'good',
      next: { near: 1 },
    },
    crowd: {
      by: 'reader',
      text: [
        'I do not even need {app}. I installed it today, out of anger. It is very good.',
        'We are {many} who removed the big one today. For {app}. Nobody planned this.',
      ],
      back: 'good',
      next: { near: 2, bought: 1 },
    },
    near: {
      by: 'hero',
      text: ['Their button does not know our {users}. We do. Today I visited {n} of them, on foot. {app} stays.'],
      back: 'good',
      next: { closes: 1 },
    },
    closes: {
      by: 'press',
      title: ['The grey button is gone'],
      text: [
        'The big company stops its new service after a few weeks. "Our users did not find it." The small app {app} sent flowers.',
      ],
      wait: [60, 160],
      back: 'good',
    },
    bought: {
      by: 'press',
      title: ['They could not beat it, so they paid'],
      text: [
        'The small app {app} is sold to the company that copied it. The grey button now has a face, and a very good salary.',
      ],
      back: 'think',
      says: 'raise',
    },
    gone: {
      by: 'hero',
      text: [
        'We tried for {n} weeks. Free is hard to beat. {app} closes on Friday. I will be fine. Not today, but I will be.',
      ],
      back: 'bad',
      says: 'end',
    },
  },
  rivals: {
    cast: { hero: B, rival: B },
    weight: 1.5,
    start: {
      by: 'hero',
      text: [
        'There is only room for one of us in {place}. Hello, {rival}. {app} is coming.',
        'My cousin uses {app2}. My own cousin. This is now personal.',
      ],
      back: 'think',
      next: { reply: 1 },
    },
    reply: {
      by: 'rival',
      text: [
        'Good luck to {app}. We were also small once. Last week, I think.',
        '{hero}, your cousin says hello. She is on our wall of happy customers.',
      ],
      back: 'think',
      next: { posters: 2, bet: 2 },
    },
    posters: {
      by: 'town',
      text: [
        'This morning every wall in {place} said {app}. This evening every wall says {app2}. The walls are tired.',
      ],
      back: 'think',
      next: { bet: 1, truce: 1 },
    },
    bet: {
      by: 'hero',
      text: ['A bet. In one week we count the users. Who has fewer cooks for the other team. {rival}, are you there?'],
      back: 'good',
      choices: [
        ['Bet on {app}', 'win', 'You wrote it for everybody to see.', { fun: 5 }],
        ['Bet on {app2}', 'lose', 'You wrote it for everybody to see.', { fun: 5 }],
      ],
      next: { win: 1, lose: 1 },
    },
    win: {
      by: 'rival',
      text: ['I am cutting onions for {n} people. Do not ask. Congratulations, {app}.'],
      back: 'good',
      wait: [120, 170],
      next: { truce: 1 },
    },
    lose: {
      by: 'hero',
      text: ['Rice for {n} people takes longer than you think. {app2} won. This time.'],
      back: 'good',
      wait: [120, 170],
      next: { truce: 1 },
    },
    truce: {
      by: 'rival',
      text: [
        'We ate together, and nobody was angry any more. From today {app} and {app2} work with each other. The food did it.',
      ],
      back: 'good',
    },
  },
  scam: {
    cast: { hero: B, wise: 'investor' },
    weight: 1.2,
    again: 18,
    start: {
      by: 'hero',
      text: [
        'An investor wrote to me! He puts money into {app}. I only pay a small "opening fee" first. Is that normal?',
      ],
      back: 'think',
      choices: [
        [
          '"Do not pay. Real ones never ask."',
          'saved',
          '"I had the money in my hand already."',
          { fans: 5, company: 5 },
        ],
        ['Say nothing', 'paid', 'You scroll on.', {}],
      ],
      next: { saved: 1, paid: 2 },
    },
    saved: {
      by: 'hero',
      text: [
        'I asked for a video call. He said his camera is "in another country". I did not pay. Thank you to those who wrote.',
      ],
      back: 'good',
      next: { list: 1 },
    },
    paid: {
      by: 'hero',
      text: ['His number does not exist any more. My money also not. Please do not laugh. Learn.'],
      back: 'bad',
      next: { list: 1 },
    },
    list: {
      by: 'wise',
      text: [
        'We made a list of names that ask founders for "fees". {n} names so far. An investor gives money. It is the whole job.',
      ],
      says: 'scam',
      back: 'good',
    },
  },
  thirty: {
    cast: { hero: 'student', friend: 'student' },
    weight: 1.2,
    again: 20,
    start: {
      by: 'hero',
      text: ['Day 1 of 30. One small app each day. I told my roommate, so now I cannot stop.'],
      choices: [
        [
          'Join for one evening',
          'five',
          'You build a tiny thing next to a stranger, on a video call. It is nice.',
          { energy: -6, points: 6, fun: 6 },
        ],
        ['"See you on day 3."', 'five', '"We will see."', { fun: 3 }],
      ],
      next: { five: 1 },
    },
    five: {
      by: 'hero',
      text: ['Day 5. An app that says if my shirt is clean enough. It has {many} users. What is wrong with you all?'],
      back: 'good',
      wait: [80, 110],
      next: { twelve: 3, gives: 1 },
    },
    twelve: {
      by: 'hero',
      text: ['Day 12. I forgot what day it is, so I built an app for that.'],
      wait: [140, 170],
      back: 'think',
      next: { thirtyth: 2, gives: 1 },
    },
    gives: {
      by: 'friend',
      text: ['My roommate sleeps on the keyboard. The app of today is called "gggggggg". It is not the worst one.'],
      back: 'bad',
      next: { thirtyth: 1 },
    },
    thirtyth: {
      by: 'hero',
      text: ['Day 30. 30 apps. 28 are bad. Two are not. I start with those two tomorrow. First I sleep.'],
      wait: [150, 200],
      back: 'good',
      then: 'rise',
    },
  },
  tool: {
    cast: { hero: 'student', other: B },
    weight: 1,
    again: 18,
    start: {
      by: 'other',
      text: [
        'Half of our apps are broken this morning. The same small tool is inside all of them. One person makes it, for free, at night.',
      ],
      back: 'think',
      next: { tired: 1 },
    },
    tired: {
      by: 'hero',
      text: ['Hello. I am the one person. I have an exam at 10. I will repair it at 12. Please stop sending me "???".'],
      back: 'bad',
      choices: [
        [
          'Send a repair',
          'done',
          'They use your repair, and your name is in it for ever.',
          { energy: -8, points: 12, fans: 8 },
        ],
        ['Send money for coffee', 'done', '"The first person in four years. Thank you."', { cash: -1000, fans: 5 }],
      ],
      next: { done: 1 },
    },
    done: {
      by: 'hero',
      text: ['It is repaired. I passed the exam too. {n} companies wrote to say thank you. One of them even paid.'],
      back: 'good',
      next: { job: 1 },
    },
    job: {
      by: 'other',
      text: ['We found the person who makes the tool. We hired them. It is cheaper than another morning like that.'],
      back: 'good',
    },
  },
  apprentice: {
    cast: { hero: 'worker', app: B },
    weight: 1,
    again: 18,
    start: {
      by: 'hero',
      text: ['47 years old. Today I wrote my first line of code. It said "Hello". I said hello back.'],
      back: 'good',
      next: { stuck: 1 },
    },
    stuck: {
      by: 'hero',
      text: ['Six evenings. One missing bracket. SIX. How are you people not all shouting?'],
      back: 'good',
      choices: [
        [
          'Explain how you look for it',
          'made',
          '"Read it aloud, like a letter? I found it in one minute."',
          { fans: 4, points: 3 },
        ],
        ['"We are shouting. Inside."', 'made', '"Then I am one of you now."', { fun: 6 }],
      ],
      next: { made: 1 },
    },
    made: {
      by: 'hero',
      text: [
        'It is ready. It counts the hours of everybody at my work. My boss was not happy. My colleagues carried me around the yard.',
      ],
      wait: [90, 160],
      back: 'good',
    },
  },

  /* ---- the big labs ---- */
  race: {
    ai: 1,
    weight: 2.5,
    again: 8,
    when: f => f.sinceRelease > 3,
    start: {
      by: 'lab',
      text: [
        'Something is coming.',
        'We did not sleep much this month. You will see why.',
        'Tomorrow is a good day to have a phone.',
      ],
      next: { mock: 2, leak: 2, out: 1 },
    },
    mock: {
      by: 'lab2',
      text: [
        'We also have something. We are just more polite about it.',
        'Our cook made fish today. We think that is bigger news.',
      ],
      next: { out: 3, late: 1 },
    },
    leak: {
      by: 'press',
      title: ['Somebody left a laptop in a taxi'],
      text: [
        'On it: the next model of {lab}. The driver asked it for the fastest way to the port. "It was right," he says. "But it never stopped talking."',
      ],
      next: { out: 3, late: 1 },
    },
    late: {
      by: 'lab',
      text: ['We need some more days. It is ready. It also thinks that it is 1987. We are talking to it.'],
      next: { out: 1 },
    },
    out: { rule: 'releaseNow', next: { tests: 2, funny: 3, shame: 1 } },
    tests: {
      by: 'press',
      title: ['We gave {model} to {n} grandmothers'],
      text: [
        'It wrote perfect letters for them. Then they asked who will carry the water. "It became quiet," says one of them. "Like my husband."',
      ],
      next: { funny: 1, sleep: 1 },
    },
    funny: {
      by: 'town',
      text: [
        'I asked {model} the way to {place}. It gave me a poem. I am still not there.',
        '{model} wrote my apology to my wife. She said: "Beautiful. Who wrote it?"',
        'My son did his homework with {model}. The teacher answered with {model}. Nobody learned anything, but the marks are great.',
        'I asked {model} to be honest. It said that my business plan is "brave".',
      ],
      next: { sleep: 1 },
    },
    shame: {
      by: 'press',
      title: ['{lab} had seen the exam before'],
      text: [
        'The test that made {model} famous was in the books it learned from. "It is like finding the answers in your own bag," says a teacher.',
      ],
      says: 'shame',
      next: { sorry: 1 },
    },
    sorry: {
      by: 'lab',
      text: ['We looked into it. It was an accident. We have {n} people who only look for accidents now.'],
      next: { sleep: 1 },
    },
    sleep: { by: 'lab2', text: ['Congratulations to {lab}. Enjoy the week. Something is coming.'] },
  },
  down: {
    ai: 1,
    cast: { hero: B, boss: 'worker' },
    weight: 1.5,
    again: 18,
    start: {
      by: 'town',
      text: [
        'Is {model} dead for you too? I had to think for myself this morning. In a meeting.',
        '{model} does not answer. I have been staring at an email since 8. How do you start an email?',
      ],
      says: 'aidown',
      next: { admits: 1 },
      wait: [1, 6],
    },
    admits: {
      by: 'lab',
      text: [
        '{model} is resting. We are not. Back soon.',
        'We turned it off. We turned it on. We are now at the part where we call people.',
      ],
      wait: [1, 5],
      next: { hero: 2, back: 1 },
    },
    hero: {
      by: 'hero',
      text: [
        'The whole world is down, and {app} works. We never used {model}. It was too expensive for us. Poor and awake!',
      ],
      wait: [1, 6],
      back: 'good',
      next: { back: 1 },
    },
    back: {
      by: 'boss',
      text: ['It is back. In {n} hours without it my team finished the work of a week. I said nothing. I am thinking.'],
      wait: [3, 12],
      back: 'think',
    },
  },
  prices: {
    ai: 1,
    cast: { hero: B, other: B },
    weight: 1.2,
    again: 18,
    start: {
      by: 'lab',
      text: [
        'To serve you better, {model} costs a little more from today. {n} times more. Thank you for growing with us.',
      ],
      says: 'pricey',
      next: { moan: 1 },
    },
    moan: {
      by: 'hero',
      text: ['{app} pays {lab} more than it pays me now. I do the washing up at home to feel useful.'],
      back: 'bad',
      choices: [
        [
          '"Use a smaller model. Test it first."',
          'small',
          '"I never even tried. Why did I never try?"',
          { fans: 4, points: 4 },
        ],
        ['"Raise your prices too."', 'raise', '"My users will eat me."', {}],
      ],
      next: { small: 2, raise: 1 },
    },
    raise: {
      by: 'hero',
      text: ['We raised our prices. {many} people left. Those who stayed wrote nice messages. I print them.'],
      back: 'bad',
      next: { cut: 1 },
    },
    small: {
      by: 'hero',
      text: [
        'We moved {app} to a small free model. It is less clever. It also does not pretend. Our {users} did not notice.',
      ],
      back: 'ai',
      next: { cut: 1, own: 1 },
    },
    own: {
      by: 'other',
      text: ['{n} of us now share one computer in a back room, and run the small model there. It is hot. It is ours.'],
      back: 'good',
      next: { cut: 1 },
    },
    cut: {
      by: 'lab2',
      text: ['{model2} costs half from today. We heard that some people are looking for a new home.'],
      says: 'cheapai',
      wait: [40, 110],
    },
  },
  chips: {
    ai: 1,
    cast: { hero: 'worker', buyer: B },
    weight: 1,
    again: 18,
    when: f => !f.mods.dear && !f.mods.cheap,
    start: {
      by: 'press',
      title: ['Where are all the graphics cards?'],
      text: [
        'Shops are empty in {n} countries. {lab} says it has "enough". A photo shows a hall. You cannot see the end of the hall.',
      ],
      next: { dear: 1 },
    },
    dear: {
      by: 'press',
      title: ['Vidya cards become dearer'],
      text: [
        'Everybody wants them, so for some days cards and servers cost much more. Vidya says it is "touched by the interest".',
      ],
      mod: ['dear', 5],
      says: 'dear',
      next: { box: 2, fake: 1 },
    },
    fake: {
      by: 'buyer',
      text: [
        'Bought a graphics card behind the station. Very cheap. Inside the box: a brick, and a note that says "sorry".',
      ],
      back: 'bad',
      next: { box: 1 },
    },
    box: {
      by: 'hero',
      text: [
        'I work at the port. There is a container here since three months, and nobody asks for it. The paper says V-I-D-Y-A. Is that food?',
      ],
      wait: [90, 150],
      back: 'think',
      next: { found: 1 },
    },
    found: {
      by: 'press',
      title: ['A forgotten container changes the price'],
      text: [
        '{many} machines were waiting between onions and tyres. Cards and servers are cheaper for some days. The one who found them asked for one, for a son.',
      ],
      mod: ['cheap', 4],
      says: 'cheap',
      next: { son: 1 },
    },
    son: {
      by: 'hero',
      text: [
        'They gave me one! My son says it is a very good one. He is explaining it to me now. He has been explaining it for two hours.',
      ],
      back: 'good',
    },
  },
  hall: {
    ai: 1,
    cast: { hero: 'worker', maker: 'student' },
    weight: 1,
    again: 40,
    when: f => !f.mods.light,
    start: {
      by: 'press',
      title: ['{lab} looks at a field near {place}'],
      text: ['It wants to build a hall for computers here. The goats who live there were not asked.'],
      back: 'think',
      next: { against: 1, infavour: 1 },
    },
    against: {
      by: 'hero',
      text: ['They promise {many} jobs. I counted the jobs on their paper. Eleven. And one is the gate.'],
      back: 'think',
      next: { meeting: 1 },
    },
    infavour: {
      by: 'maker',
      text: ['Computers here, at home! We could learn on them. Or do we only guard the door?'],
      back: 'think',
      next: { meeting: 1 },
    },
    meeting: {
      by: 'town',
      text: ['Big meeting tonight about the computer hall. Bring a chair. Bring your uncle who shouts.'],
      choices: [
        [
          'Go, and ask for free compute for schools',
          'deal',
          'You say it with a dry mouth. The room becomes loud, in a good way.',
          { fans: 10, school: 2, energy: -5 },
        ],
        [
          'Go, and ask about the electricity',
          'dark',
          'Nobody on the stage has an answer. Everybody saw that.',
          { fans: 6, energy: -5 },
        ],
        ['Stay at home', 'dark', 'You hear the shouting from your window.', {}],
      ],
      next: { deal: 1, dark: 2 },
    },
    dark: {
      by: 'press',
      title: ['The first test took our light'],
      text: [
        '{lab} switched on a small part of its hall. The power company says that some nights this week will be dark.',
      ],
      mod: ['light', 4],
      says: 'dark',
      next: { leaves: 2, deal: 1 },
    },
    deal: {
      by: 'press',
      title: ['The town and the hall shake hands'],
      text: [
        '{lab} may build. It brings its own power, and one room is for the schools. The goats get a better field.',
      ],
      back: 'good',
      says: 'hallopen',
      next: { firstday: 1 },
    },
    leaves: {
      by: 'lab',
      text: ['We looked at other places too. Thank you for the honest talk, and for the goat.'],
      next: {},
    },
    firstday: {
      by: 'maker',
      text: [
        "First day in the schools' room of the computer hall. I touched a server. It is louder than my little brother.",
      ],
      wait: [90, 200],
      back: 'good',
    },
  },
  home: {
    ai: 1,
    cast: { hero: B, investor: 'investor' },
    weight: 1.3,
    again: 30,
    start: {
      by: 'hero',
      text: [
        'I worked for {lab} for {n} years. Today I left. I am going home. My badge still opens the kitchen, so I took a banana.',
      ],
      back: 'think',
      next: { arrives: 1 },
    },
    arrives: {
      by: 'hero',
      text: [
        'Back in {place}. My old school asked me to say something. I said: they are not smarter than you. They have more computers.',
      ],
      back: 'good',
      wait: [40, 90],
      next: { room: 1 },
    },
    room: {
      by: 'hero',
      text: [
        'I found a room with a strong floor and a weak door. A small AI lab begins here. Who wants to carry cables?',
      ],
      choices: [
        [
          'Go and carry cables',
          'first',
          'You carry, and you ask. For each cable you get one answer.',
          { energy: -12, points: 14, fun: 8, school: 1 },
        ],
        [
          'Ask how they train a model',
          'first',
          'They send you four pages, written for you. You read them twice.',
          { points: 6 },
        ],
      ],
      next: { first: 1 },
    },
    first: {
      by: 'hero',
      text: [
        'Our first model is ready. It is very small. It knows {n} proverbs of this town, and it uses them at the wrong time. Like everybody.',
      ],
      back: 'good',
      wait: [80, 150],
      next: { offer: 1, seen: 1 },
    },
    offer: {
      by: 'press',
      title: ['{lab} wants its worker back'],
      text: [
        'It offered "any number" to somebody who runs a small lab behind a barber near {place}. The answer was a photo of a banana.',
      ],
      back: 'good',
      next: { seen: 1 },
    },
    seen: {
      by: 'investor',
      text: [
        'I visited the small lab in {place}. No air conditioning, one fan, {n} people. I have seen worse in glass towers. I signed.',
      ],
      back: 'good',
      says: 'raise',
    },
  },
  judge: {
    ai: 1,
    cast: { hero: 'worker', other: 'worker' },
    weight: 1.2,
    again: 18,
    start: {
      by: 'hero',
      text: [
        'A machine said no to my loan. I asked why. It said: "I understand your question." That was the whole answer.',
        'I was in a photo for a job. The AI said that I am "a chair". I am not a chair.',
      ],
      back: 'bad',
      next: { more: 1 },
    },
    more: {
      by: 'other',
      text: [
        'The same happened to me. And to my neighbour. It is {n} of us now. Funny how it is always people from {place}.',
      ],
      back: 'think',
      next: { paper: 1 },
    },
    paper: {
      by: 'press',
      title: ['Who taught the machine?'],
      text: [
        '{model} learned from millions of pictures and papers. We counted those from our country. It was quick to count.',
      ],
      back: 'ai',
      next: { fix: 2, lazy: 1 },
    },
    fix: {
      by: 'lab',
      text: ['We hear you. Send us pictures, voices and stories from where you live, so that {model} learns.'],
      choices: [
        ['Send yours', 'thanks', 'You send your street, your market, and one photo of rain.', { fans: 3, fun: 3 }],
        ['Ask: "What do we get for it?"', 'pay', 'Your comment has more hearts than their post.', { fans: 9 }],
      ],
      next: { thanks: 1, pay: 1 },
    },
    lazy: {
      by: 'lab',
      text: ['{model} is "still learning". Please stand in better light.'],
      back: 'bad',
      next: { pay: 1 },
    },
    thanks: {
      by: 'other',
      text: ['It knows now what a market is. It still thinks that the plantain is a phone.'],
      back: 'ai',
    },
    pay: {
      by: 'press',
      title: ['"Our voices are not free"'],
      text: [
        'A group of {many} people sells its recordings to {lab2}, by the hour. The money goes to a school. "We only asked," they say.',
      ],
      back: 'good',
    },
  },
  bet: {
    ai: 1,
    cast: { hero: 'worker', rival: 'student' },
    weight: 1.2,
    again: 18,
    start: {
      by: 'hero',
      text: [
        '{model} will never tell a good joke in our language. I bet my moto on it.',
        'No AI will ever know if a soup needs salt. I bet my best pot.',
      ],
      back: 'think',
      next: { takes: 1 },
    },
    takes: {
      by: 'rival',
      text: ['I take the bet. You have until the next big model. Clean it, please, I want it clean.'],
      back: 'good',
      next: { still: 1 },
    },
    still: { by: 'hero', text: ['Still mine. Good night to all machines.'], wait: [90, 160], next: { still2: 1 } },
    still2: {
      by: 'rival',
      text: ['I am patient. I drive past the house of {hero} every day, and I look at it.'],
      wait: [90, 160],
    },
    on: { release: 'judged' },
    judged: {
      by: 'hero',
      text: [
        'The new model tried. {n} people were the jury. Nobody laughed, but my own aunt smiled. We share it now, one week each.',
      ],
      wait: [8, 30],
      back: 'good',
    },
  },
  exam: {
    ai: 1,
    cast: { hero: 'student', teacher: 'worker' },
    weight: 1.2,
    again: 18,
    when: f => f.school,
    start: {
      by: 'hero',
      text: [
        'Our lecturer says he can "smell" when {model} wrote it. He smelled mine. I wrote it myself. For three nights.',
      ],
      back: 'bad',
      next: { teacher: 1, test: 1 },
    },
    teacher: {
      by: 'teacher',
      text: [
        'I gave {n} students the same question. {n} times the same joke in line four. I did not laugh the second time.',
      ],
      back: 'think',
      next: { test: 1 },
    },
    test: {
      by: 'hero',
      text: [
        'New rule in our course: you must explain your work aloud, standing up. I was ready. Half of the room looked at the floor.',
      ],
      back: 'think',
      choices: [
        [
          '"That is fair."',
          'end',
          'A few people from your course do not say hello today.',
          { grade: 0.1, company: -3 },
        ],
        ['"And who checks the lecturers?"', 'end', 'It is the most liked comment of the week.', { fans: 8 }],
      ],
      next: { end: 1 },
    },
    end: {
      by: 'teacher',
      text: ['Best class in ten years. They argued with me for an hour. Not one of them looked at a phone.'],
      back: 'good',
    },
  },
  beat: {
    ai: 1,
    cast: { hero: 'student', singer: 'worker' },
    weight: 1.4,
    again: 25,
    when: f => f.crack('rhythm'),
    start: {
      by: 'hero',
      text: ['I gave {model} my drum. It wrote: "This is a person knocking on a door."'],
      back: 'ai',
      next: { asks: 1 },
    },
    asks: {
      by: 'singer',
      text: [
        'They want machines to make our music, and the machines cannot even clap. Who here is working on that? Somebody must be.',
      ],
      choices: [
        ['"I am."', 'watch', 'You wrote it before you could think. Now it stands there.', { fans: 10, hype: 4 }],
        ['Say nothing, and save the post', 'watch', 'You look at it again before you sleep.', { points: 4 }],
      ],
      next: { watch: 1 },
    },
    watch: { by: 'lab2', text: ['{model2} now understands music. Here is a waltz.'], next: { waltz: 1 } },
    waltz: {
      by: 'singer',
      text: ['A waltz. My grandfather would like to talk to them. Slowly. With a drum.'],
      back: 'good',
    },
  },
  words: {
    ai: 1,
    cast: { hero: 'worker', student: 'student' },
    weight: 1.2,
    again: 25,
    when: f => f.crack('tongues'),
    start: {
      by: 'hero',
      text: [
        'My mother talked to {model} in our language. It answered in another one. She was polite, and spoke louder.',
      ],
      back: 'ai',
      next: { count: 1 },
    },
    count: {
      by: 'student',
      text: [
        'I counted: {n} old people in my village still know the word for "the light just before rain". I am recording them on Sundays.',
      ],
      back: 'good',
      next: { loss: 1 },
    },
    loss: {
      by: 'student',
      text: ['We lost one of them this week. I have four hours of her voice. She laughs a lot in it.'],
      back: 'bad',
      wait: [60, 130],
    },
  },

  /* ---- the town ---- */
  dark: {
    cast: { hero: 'worker', girl: 'student', shop: 'worker' },
    weight: 1.3,
    again: 18,
    when: f => !f.mods.light,
    start: {
      by: 'town',
      text: [
        'Something said BOOM near {place}, and now we are in the year 1800.',
        'The big transformer near {place} is smoking. It is the only one here who can afford it.',
      ],
      says: 'dark',
      back: 'bad',
      wait: [1, 9],
      next: { climb: 2, wait: 1 },
    },
    wait: {
      by: 'press',
      title: ['Light: "soon"'],
      text: [
        'The power company knows about {place}. The part must come from the capital. The road also needs repair. Some nights stay dark.',
      ],
      mod: ['light', 3],
      next: { climb: 1 },
    },
    climb: {
      by: 'girl',
      text: [
        'I study electricity. I looked at it from below. I think that I know what it is. They say: "Go home, small one."',
      ],
      back: 'think',
      choices: [
        [
          'Go along, and tell them to listen',
          'light',
          'Two of you are harder to send home than one.',
          { energy: -6, fans: 7, company: 6 },
        ],
        ['Lend your torch', 'light', 'It comes back with a new battery.', { company: 4 }],
      ],
      next: { light: 1 },
    },
    light: {
      by: 'hero',
      text: [
        'Light! LIGHT! A student showed the company men which part it was. They wrote it down as their own idea. We all saw it.',
      ],
      back: 'good',
      says: 'lightback',
      next: { hired: 1 },
    },
    hired: {
      by: 'girl',
      text: ['They asked me to start on Monday. I said: after my exam. They said yes!'],
      back: 'good',
      wait: [40, 90],
    },
  },
  sea: {
    ai: 1,
    cast: { hero: 'worker', seller: B },
    weight: 0.8,
    again: 24,
    when: f => !f.mods.cable,
    start: {
      by: 'hero',
      text: [
        'I am on a boat. The captain asks what the thick thing on his anchor is. It says "INTERNET". What do I tell him?',
      ],
      wait: [4, 12],
      next: { cut: 1 },
    },
    cut: {
      by: 'press',
      title: ['The coast is slow'],
      text: ['An anchor pulled the big cable out of its place. For some days nobody abroad can rent a computer here.'],
      mod: ['cable', 3],
      says: 'cut',
      next: { without: 1 },
    },
    without: {
      by: 'seller',
      text: [
        'No internet, so we sell {app} on paper. {many} papers today. My grandfather says that this is how it always was.',
      ],
      back: 'good',
      next: { diver: 1 },
    },
    diver: {
      by: 'press',
      title: ['One diver, one cable, 40 metres down'],
      text: [
        'It is whole again. "It is dark there," says the diver, "and somebody down there watches a lot of football."',
      ],
      wait: [50, 70],
      back: 'good',
    },
  },
  laptop: {
    cast: { hero: 'student', finder: 'worker' },
    weight: 1.3,
    again: 18,
    start: {
      by: 'hero',
      text: [
        'My laptop is gone. In a taxi, near {place}. My whole project is on it, and I must show it on Friday. Please share this.',
      ],
      back: 'bad',
      choices: [
        [
          'Share it, and ask the drivers you know',
          'found',
          'You write to nine drivers. One writes back: "Red bag?"',
          { company: 6, fans: 5, energy: -3 },
        ],
        ['Lend them some money', 'copy', '"I will pay it back." You believe it.', { cash: -3000, company: 6 }],
      ],
      next: { found: 2, copy: 1, lost: 1 },
    },
    found: {
      by: 'finder',
      text: ['Somebody forgot a laptop in my taxi. There is a cat on the first screen. Whose cat?'],
      back: 'good',
      next: { friday: 1 },
    },
    copy: {
      by: 'hero',
      text: [
        'A small wonder: I had sent an old copy to my sister, because it had a funny mistake in it. I start from there. No sleep.',
      ],
      back: 'good',
      next: { friday: 1 },
    },
    lost: {
      by: 'hero',
      text: ['It did not come back. I will draw the whole project on paper, and explain it with my hands.'],
      back: 'bad',
      next: { friday: 1 },
    },
    friday: {
      by: 'hero',
      text: ['Friday. I shook. I talked. They clapped. Whatever I build next, I make {n} copies of it.'],
      back: 'good',
      wait: [30, 70],
      then: 'rise',
    },
  },
  njangi: {
    cast: { hero: 'worker', cousin: 'worker', app: B },
    weight: 1.1,
    again: 18,
    start: {
      by: 'hero',
      text: [
        'Our savings group met today. We are {n} people. The box has money for {n} people minus one. Everybody looks at the ceiling.',
      ],
      back: 'think',
      next: { blame: 1 },
    },
    blame: {
      by: 'cousin',
      text: ['For those who write about boxes here: I was at a funeral. I have photos of the funeral.'],
      back: 'think',
      next: { truth: 2, goat: 1 },
    },
    truth: {
      by: 'hero',
      text: ['It was me. I counted wrong. I said sorry {n} times, and I bring the drinks until August.'],
      back: 'good',
    },
    goat: {
      by: 'cousin',
      text: ['The box fell behind the cupboard, and the goat ate one envelope. We have a witness. It is the goat.'],
      back: 'good',
    },
  },
  match: {
    cast: { hero: B, fan: 'worker' },
    weight: 1.2,
    again: 18,
    start: {
      by: 'fan',
      text: ['Derby tonight. {place} against the bakery quarter. If we lose, I do not know you people.'],
      back: 'think',
      wait: [2, 12],
      next: { goal: 1 },
    },
    goal: {
      by: 'fan',
      text: ['GOOOOAL! 1-0! I do not have a voice any more, I am typing this with my forehead'],
      wait: [4, 9],
      back: 'good',
      next: { server: 1, draw: 2, won: 1 },
    },
    server: {
      by: 'hero',
      text: ['{k},000 people opened {app} in the same second, because of one goal. We are down. But 1-0!'],
      wait: [0.5, 2],
      back: 'think',
      next: { won: 1, draw: 1 },
    },
    draw: {
      by: 'fan',
      text: ['1-1 in the last minute. The goalkeeper was looking at a bird. A BIRD.'],
      wait: [1, 3],
      back: 'bad',
      next: { bird: 1 },
    },
    won: {
      by: 'fan',
      text: ['We won. My neighbour from the bakery quarter gave me bread for free, and he cried a little on it.'],
      wait: [1, 3],
      back: 'good',
    },
    bird: {
      by: 'town',
      text: ['For everybody who asks: the bird is fine. It has its own page now, with {many} followers.'],
      back: 'good',
    },
  },
  radio: {
    cast: { hero: 'worker', singer: 'student' },
    weight: 1.1,
    again: 18,
    start: {
      by: 'singer',
      text: ['I sang into my phone under a blanket, because of the neighbours. Here it is. Do not be nice.'],
      back: 'good',
      next: { plays: 2, silent: 1 },
    },
    plays: {
      by: 'hero',
      text: [
        'I play this song every hour, and people call the radio to ask who it is. WHO IS IT? Somebody sings under a blanket!',
      ],
      back: 'good',
      says: 'viral',
      next: { stage: 1, fame: 1 },
    },
    silent: {
      by: 'singer',
      text: ['{n} people listened. One of them was from another country. That one is my fan club.'],
      next: { plays: 1 },
    },
    fame: {
      by: 'singer',
      text: ['My lecturer hummed my song today while he wrote on the board. He does not know. I passed out inside.'],
      back: 'good',
      next: { stage: 1 },
    },
    stage: {
      by: 'singer',
      text: ['Tonight, on a real stage, near {place}. I bring the blanket.'],
      back: 'good',
      wait: [60, 120],
    },
  },
  market: {
    cast: { hero: 'worker', app: B },
    weight: 1.2,
    again: 18,
    start: {
      by: 'hero',
      text: ['I put my cakes on this internet of yours. {n} people wrote. I have one oven.'],
      back: 'good',
      next: { many: 1 },
    },
    many: {
      by: 'hero',
      text: ['{many} orders. For Saturday. I closed the phone and opened it again, and it still said {many}.'],
      back: 'good',
      wait: [10, 30],
      next: { helpers: 1 },
    },
    helpers: {
      by: 'hero',
      text: ['Saturday, 4 in the morning. My street is baking. All of it. I need more hands, and more eggs.'],
      choices: [
        [
          'Go and help',
          'done',
          'You have flour in places where there should be no flour. They pay you in cake and coins.',
          { energy: -12, food: 20, cash: 3000, company: 10 },
        ],
        [
          'Build a small page for the orders',
          'done',
          '"So I can see who paid? You are a child of God."',
          { points: 5, fans: 5, cash: 2000 },
        ],
      ],
      wait: [20, 50],
      next: { done: 1 },
    },
    done: {
      by: 'hero',
      text: ['All gone. We were {n} women, two boys and one policeman. Next Saturday again. I bought a second oven.'],
      back: 'good',
    },
  },
  water: {
    cast: { hero: 'worker', maker: B },
    weight: 1,
    again: 18,
    start: {
      by: 'hero',
      text: ['Three weeks without water in {place}. The bill came on time.'],
      back: 'bad',
      next: { map: 1 },
    },
    map: {
      by: 'maker',
      text: ['I made a map tonight. Tap it if your tap is dry. {many} red points already. It looks like a sickness.'],
      back: 'good',
      next: { office: 1 },
    },
    office: {
      by: 'press',
      title: ['A map walks into an office'],
      text: [
        'The water company said it did not know. Then somebody held up a phone with {many} red points. "Now you know," they said.',
      ],
      back: 'good',
      next: { runs: 2, slow: 1 },
    },
    runs: {
      by: 'hero',
      text: [
        'WATER. I washed everything. I washed things that were clean. I washed the dog, who did not vote for this.',
      ],
      back: 'good',
    },
    slow: {
      by: 'hero',
      text: ['They repaired half of the street. The other half now has very clean friends.'],
      back: 'think',
    },
  },

  /* ---- about you. They begin because of what you did. ---- */
  yourLaunch: {
    you: 1,
    cast: { hero: 'student', fan: 'worker' },
    after: ['launch'],
    start: {
      by: 'hero',
      text: [
        'Somebody here made this: {it}. It is called {me}. I pressed all the buttons, also those that I should not.',
      ],
      wait: [3, 10],
      back: 'think',
      next: { review: 1 },
    },
    review: {
      by: 'hero',
      text: [
        'My honest report about {me}: the idea is good. The second screen made me feel stupid. I am not stupid. I think.',
      ],
      choices: [
        [
          'Say thank you, and repair the second screen',
          'better',
          'It takes you half a night. It really was bad.',
          { energy: -8, points: 10, bugs: -1 },
        ],
        [
          'Explain that they used it wrong',
          'worse',
          'Now {n} people explain to you that they used it wrong too.',
          { fans: -4, hype: 3 },
        ],
      ],
      next: { better: 1, worse: 2 },
    },
    better: {
      by: 'hero',
      text: ['They listened. In ONE day. {me} now has the best second screen in the country. I told my whole course.'],
      back: 'good',
      fx: { hype: 8, people: 3 },
    },
    worse: {
      by: 'fan',
      text: ['I read the fight about {me}, so I tried it. It is fine. You are all very loud.'],
      back: 'think',
      fx: { hype: 4, people: 1 },
    },
  },
  yourUsers: {
    you: 1,
    cast: { hero: 'worker', jealous: 'student' },
    after: ['users'],
    again: 9,
    start: {
      by: 'hero',
      text: [
        'Today at work three people talked about {me}. Nobody told them to. I only listened, with my big ears.',
        'My mother sent me a link. It was {me}. My MOTHER. It is over, we are old now.',
      ],
      wait: [3, 20],
      back: 'good',
      next: { doubt: 1, love: 1 },
    },
    doubt: {
      by: 'jealous',
      text: ['Everybody loves {me} this week. I could build that in a weekend. I have just been busy. For two years.'],
      back: 'think',
      choices: [
        [
          'Invite them to build with you for a day',
          'love',
          'They come. They are good. They are also very quiet after the first hour.',
          { points: 14, company: 5 },
        ],
        ['Let them talk', 'love', 'You close the app. It feels excellent.', { fun: 6 }],
      ],
      next: { love: 1 },
    },
    love: {
      by: 'hero',
      text: ['I wrote to {me} with a problem at 11 at night. A real person answered. I think that they were eating.'],
      back: 'good',
      fx: { hype: 5, people: 2 },
    },
  },
  yourMoney: {
    you: 1,
    cast: { hero: 'student', cousin: 'worker', press: 'worker' },
    after: ['raised'],
    again: 10,
    start: {
      by: 'press',
      title: ['A student from here has an investor'],
      text: ['It is called {me}. The neighbours always knew it, they say. All of them, since this morning.'],
      wait: [4, 16],
      back: 'good',
      fx: { hype: 8 },
      next: { cousin: 1 },
    },
    cousin: {
      by: 'cousin',
      text: ['Is this the same {me} where I once lent somebody my charger? I would like to talk about that charger.'],
      back: 'good',
      tell: ['Hello, big boss of {me}. You remember the charger. I only need a small thing. It is an investment.'],
      choices: [
        ['Send something small', 'happy', '"I knew that you were raised well."', { cash: -4000, fans: 4, company: 5 }],
        ['Send a new charger', 'happy', 'The whole feed laughs, and so do they.', { cash: -1500, fun: 8, fans: 8 }],
        ['Do not answer', 'cold', 'You put the phone face down.', {}],
      ],
      next: { cold: 1 },
    },
    happy: {
      by: 'cousin',
      text: ['The person behind {me} did not forget the small people. Put that in your newspaper.'],
      back: 'good',
      fx: { hype: 6 },
    },
    cold: {
      by: 'cousin',
      text: ['Some people get money and lose their phone at the same time. Strange illness.'],
      back: 'think',
    },
  },
  yourRoom: {
    you: 1,
    cast: { hero: 'worker' },
    after: ['broken'],
    again: 9,
    start: {
      by: 'hero',
      text: [
        'There is a room in my street that hums at night and is warmer than my kitchen. Does somebody grow tomatoes in there?',
      ],
      wait: [2, 14],
      back: 'think',
      next: { knows: 1 },
    },
    knows: {
      by: 'hero',
      text: [
        'It is computers! They showed me. It looks like a bakery for numbers. I sit in front of it now when it rains.',
      ],
      back: 'good',
      fx: { company: 4 },
    },
  },
  yourSeat: {
    you: 1,
    cast: { hero: 'student', other: 'student' },
    after: ['missed'],
    again: 8,
    start: {
      by: 'hero',
      text: [
        'The empty chair in our class got the best mark for attention today. It is always there. It is always quiet.',
        'We have a ghost in our course. It has a name on the list, and it builds apps, they say.',
      ],
      wait: [3, 12],
      back: 'think',
      choices: [
        [
          '"The ghost needs your notes."',
          'notes',
          'Photos of six pages arrive. One is a drawing of a ghost.',
          { fun: 6, school: 1 },
        ],
        [
          '"The ghost is busy."',
          'proud',
          'Someone changes your name in the group to "Ghost".',
          { fans: 5, company: 3 },
        ],
      ],
      next: { proud: 1 },
    },
    notes: {
      by: 'hero',
      text: ['I gave the ghost my notes. The ghost said thank you. We are all growing.'],
      back: 'good',
      fx: { grade: 0.1 },
    },
    proud: {
      by: 'other',
      text: ['One day the ghost will buy this school, and we will all be on the wall behind the ghost.'],
      back: 'good',
    },
  },
  yourIdea: {
    you: 1,
    ai: 1,
    cast: { hero: 'student', doubter: 'worker', old: 'investor' },
    after: ['crack'],
    again: 9,
    start: {
      by: 'hero',
      text: [
        'Heard somebody in the street say that the big AIs miss something, and that we could be the ones who find it. I keep thinking about it.',
      ],
      wait: [4, 24],
      back: 'think',
      next: { laugh: 1 },
    },
    laugh: {
      by: 'doubter',
      text: ['They have {k} thousand engineers. We have a kettle. Be serious.'],
      back: 'think',
      choices: [
        [
          '"The kettle is a start."',
          'old',
          'It becomes a saying. You see it on a T-shirt one week later.',
          { fans: 10, hype: 3 },
        ],
        ['Close the app, open the laptop', 'old', 'You are angry in a useful way.', { points: 10, energy: -5 }],
      ],
      next: { old: 1 },
    },
    old: {
      by: 'old',
      text: [
        'Every big thing that I paid for started as a sentence that somebody laughed at. I keep a list of the sentences. And of those who laughed.',
      ],
      back: 'good',
    },
  },
  yourModel: {
    you: 1,
    ai: 1,
    cast: { hero: 'student', far: B },
    after: ['trained'],
    again: 6,
    start: {
      by: 'hero',
      text: [
        'Somebody here trained an AI. At HOME. On a normal computer. It is small, and it talks like us. I am not okay.',
      ],
      wait: [2, 14],
      back: 'ai',
      fx: { hype: 6 },
      next: { far: 2, lab: 1 },
    },
    far: {
      by: 'far',
      text: [
        'I showed the small model from {place} to my team. We were quiet for a while. Then somebody asked: why did we need so many machines?',
      ],
      back: 'good',
      next: { lab: 1 },
    },
    lab: {
      by: 'lab',
      text: ['We love to see small models from everywhere. We do. We are not nervous.'],
      tell: ['Hello, it is {hero}. Did you see that? They wrote "we are not nervous". They are SO nervous.'],
    },
  },
  yourTeam: {
    you: 1,
    cast: { hero: 'student', mum: 'worker' },
    after: ['staff'],
    again: 18,
    start: {
      by: 'mum',
      text: [
        'My child has a real job now, at {me}. With computers. I told the whole church. I do not know what they do there.',
      ],
      wait: [5, 20],
      back: 'good',
      fx: { hype: 4 },
      next: { lunch: 1 },
    },
    lunch: {
      by: 'mum',
      text: ['I sent food to {me} for everybody. If they work like that they must eat like that.'],
      back: 'good',
      fx: { food: 15, company: 5 },
    },
  },
  yourPrize: {
    you: 1,
    cast: { hero: 'student', coach: 'investor' },
    after: ['prize'],
    again: 10,
    start: {
      by: 'hero',
      text: ['I was in the room when {me} won. I clapped so hard that my watch stopped.'],
      wait: [2, 12],
      back: 'good',
      fx: { hype: 5 },
      next: { coach: 1 },
    },
    coach: {
      by: 'coach',
      text: ['Prizes are nice. I wait two weeks, and then I look who is still building. I am looking at {me}.'],
      back: 'think',
    },
  },
};

// What the people on Social write when something happens, whoever they are. {app} is their own.
export const ECHO = {
  shown: [
    'Somebody made an AI that hears rhythm. In a ROOM. I closed {app} for one hour and tapped on things.',
    'My mother asked why {app} cannot do what "that one with the tapping" does. Good question, Mum.',
    'I watched the video of {me} eleven times. Then I deleted my excuses.',
  ],
  caught: [
    'I played both videos at the same time. It was one video.',
    'So {lab} has nine hundred engineers and one screen recorder.',
    'If they copy {me}, they will copy {app}. I feel honoured and sick.',
  ],
  aidown: [
    '{app} is also down. It sits on {lab}. I sit on the floor.',
    'We asked a human at {app} to answer everybody today. The human is me.',
    'No {model}, so our whole office talks to each other. I learned three names.',
  ],
  pricey: [
    'The bill of {lab} came. I showed it to my co-founder. We now share a sandwich.',
    'So the clever part of {app} belongs to {lab}. I understood that today.',
  ],
  cheapai: ['{app} moved to the cheaper model this morning. By lunch we could afford lunch.'],
  release: [
    'I just finished {app}, and now the new model does half of it. Good morning to me too.',
    'New model, same question from my users: "Does it work without network?"',
    "I tested it on my hardest problem: my father's handwriting. It gave up. He is proud.",
    'Everybody talks about the new model. My customer talks about rain.',
  ],
  dear: [
    'I sell my old graphics card for more than I paid. I feel like a bank.',
    'Saw a graphics card behind glass, next to the gold. The gold looked worried.',
  ],
  cheap: [
    'I bought a card! It is bigger than my dinner!',
    'Whoever paid full price last week: do not look at Social today.',
  ],
  dark: [
    'We finish {app} by candle. It looks romantic. It is not.',
    'Battery 9%. If you read this: I was a good person.',
    'The light is gone, so the whole street sits outside. It is actually nice. Do not tell the power company.',
  ],
  lightback: [
    'You could hear one big "AAAAH" over the whole town.',
    'Everybody ironed at the same time, and it went off again for a minute.',
  ],
  cut: ['The internet is slow like a Sunday. I met my family. They seem nice.', 'It took nine minutes to send this.'],
  viral: [
    'Is everybody using {star} now, or is it only my whole bus?',
    'I also want one lucky night like {star}. Just one.',
  ],
  raise: [
    'Congratulations to {star}. I am not jealous. I am sitting in a dark room for another reason.',
    'So it is possible from here. Good. Back to work on {app}.',
  ],
  end: [
    '{star} closes. I used it on the day my son was born. Thank you, whoever you are.',
    'We had tea with the people of {star} last month. They were tired. Check on your friends.',
  ],
  copied: ['First {star}, and who is next? I hide my best button now.'],
  shame: [
    'My teacher would have sent me out for that.',
    'So I was also a genius, all those years, when I had the answers.',
  ],
  scam: ['He wrote to me too! The one with the camera in another country!'],
  hallopen: ['My cousin guards the computer hall. He says that it is like guarding a sleeping cow.'],
  launch: ['Another one from our town built something: {me}. I count them. We are many now.'],
  users: ['Who is behind {me}? Asking for my aunt. She has opinions.'],
  raised: ['{me} got money! From an investor! And I once stood behind them at the bread!'],
};

// Small things that somebody writes, in between. {app} is their own.
export const SMALL = [
  'Meeting with a customer at 8. It is 10. I am the only one here. The chair is comfortable.',
  'A user of {app} wrote: "It is okay." I read it to my whole family.',
  'I hired my own brother for {app}. He asked for a salary. I am shocked.',
  'My code works, and I do not know why. I walk around it slowly, on my toes.',
  'Somebody paid for {app} today with exact coins, in person. He had walked one hour. I gave him water, and a T-shirt.',
  'You learn who your friends are when you ask: "Can you test something quickly?"',
  'The bus to {place} broke down, so {n} strangers now know everything about {app}.',
  'I deleted half of {app}. Nobody noticed. I am thinking about the other half.',
  'My landlord asked what I do. I said software. He asked if I can repair his radio. I repaired his radio.',
  'Today I explained {app} to a child. She asked "why?" four times. After that I had a better plan.',
  'A customer wants a discount, because he is "early". He is number {many}.',
  'Rule of my mother: do not talk about money while you eat. So we have no board meetings.',
  'I found a note from one year ago: "Finish {app} by Sunday." It did not say which Sunday.',
  'The best office in {place} is the stairs of the bank. Free light, free internet, and one kind guard.',
  'My first user moved to another town, and she took {app} with her. Now we work in two towns.',
  'Somebody gave {app} one star. The reason: "I like the number one."',
  'If you see a person who talks to a laptop at the lake: it is a demo. I am practising.',
  'We changed one word on the button. Twice as many people tapped it. One word! I studied for five years!',
  'A goat ate our poster near {place}. It is still the best review so far.',
  'It rains, the roof is loud, I cannot hear the call. I just say "yes, exactly" every ten seconds. I think I sold something.',
  'Asked {n} people what they would pay for {app}. They all said "a lot". Nobody had a wallet with them.',
  'My password was "password". My aunt guessed it. She is 71.',
  'I promised a customer "tomorrow" on a Friday. Never do this.',
  'Woke up at 3 with the solution. Wrote it on my hand. In the morning it said: "bigger soup".',
  'The guard at the university asks me every evening: "Finished?" One day I will say yes.',
  'I took a day off from {app}. By noon I had cleaned the kitchen, the yard, and the kitchen of the neighbour.',
  'Someone asked if {app} is "like the famous one". I said yes. I do not know which one.',
  'It is Friday. Do not change anything in your app. I will now change something in my app.',
  'Two hours in the queue for one stamp. Met a lawyer, a baker and a user of {app}. Good day.',
  'I told my grandfather that people pay for things that they cannot touch. He said: "Like church?"',
  'When {app} makes its first million I buy a door that closes.',
  'New record: explained {app} between two stops of the bus. The driver asked for the link.',
  'Our meeting had to stop. There was a wedding in the room. We stayed. The food was good.',
  'A user sent me a voice message of six minutes. The problem was in minute five. The rest was about her sister.',
];

// Three parts that fit in every mix: when, what happened, and what they think of it.
export const MIX = [
  [
    'This morning',
    'In the bus',
    'At the market',
    'In the middle of a meeting',
    'While it rained',
    'At the barber',
    'In front of the bank',
    'During lunch',
    'At a wedding',
    'Ten minutes before the bank closed',
    'In the queue for water',
    'On the stairs of the university',
    'At {place}',
    'Late last night',
    'On the way to church',
    'While I was eating',
    'During the football match',
    'At the petrol station',
    'In the lift that never works',
    'Right after I had said "it cannot get better"',
  ],
  [
    'a customer asked if {app} also works for goats.',
    'somebody tried to pay for {app} with a chicken.',
    'my aunt showed {app} to her whole savings group.',
    'a man told me about {app}. He did not know that I made it.',
    'a girl of nine found a mistake in {app} that three of us had missed.',
    'a policeman stopped me. He wanted help with his password.',
    'somebody offered me {many} FCFA for the whole company.',
    'my old teacher asked if I "still do that computer thing".',
    'I met the person who gave {app} one star.',
    'two customers of {app} found out that they are cousins.',
    'I heard our own advert on the radio. They said the name wrong.',
    'a user called to ask how my mother is. I had never told her about my mother.',
    'an old man asked me to print {app} for him.',
    'somebody wore a T-shirt of {app}. We never made T-shirts.',
    'my phone rang {n} times, and it was always the same person.',
    'a company with a glass door asked us to "synergise". I had to look it up.',
    'one of the {users} explained my own product to me, and did it better.',
    'I gave a demo of {app}, and the light went at the best moment.',
    'a competitor said hello to me by my first name.',
    'someone paid for a whole year of {app}. In coins.',
    'I saw {app} on the phone of a stranger. He used it upside down.',
    'a child asked if I am famous. I said "a little". His mother laughed for a long time.',
    'I found the bug. It was me. It is always me.',
    'the landlord asked for free {app}, and offered nothing for it.',
    'a pastor thanked {app} from the front, by name.',
    'a user wrote: "It changed my life." The next one wrote: "Where is the button?"',
    'I got my first complaint from another country.',
    'somebody asked for a job. I have no money. He started anyway.',
    'I forgot what {app} does while I was explaining it.',
    'three people asked for the same thing that I took out last week.',
  ],
  [
    'I said yes. Now I must build it.',
    'I am still thinking about it.',
    'I wrote it down. This is why we do it.',
    'My co-founder does not believe me.',
    'I went home by another road.',
    'So that is a feature now.',
    'I did not know what to do with my face.',
    'I love this job.',
    'I need a holiday, or a lawyer.',
    'Nobody prepares you for this.',
    'We laughed. Then we stopped laughing, and made a plan.',
    'I bought a drink for both of us.',
    'My mother says that it is a sign.',
    'It is only Tuesday in my head.',
    'I will tell this to my grandchildren.',
    'Put that in a business book.',
    'I nodded as if this happens every day.',
    'I changed the first screen because of it.',
    'It made my whole week.',
    'In the end we both said sorry, and I do not know for what.',
    'I counted to ten. Twice.',
    'This town. I would not live anywhere else.',
    'Next week I try a hat.',
    'My team made a song about it.',
    'And they say that nothing happens here.',
  ],
];
// The same for the press: what an AI can do now, and how that goes.
export const AI_MIX = [
  [
    '{model} can now',
    'New: {model} can',
    'We tried it. {model} can really',
    'Since this morning {model} can',
    '{lab} says that {model} can',
  ],
  [
    'choose a name for your baby.',
    'write a will.',
    'tell you if your boss is angry, from one email.',
    'plan a whole wedding.',
    'read the handwriting of doctors.',
    'find a mistake in a contract of 300 pages.',
    'name every bird from its song.',
    'speak like your favourite uncle.',
    'drive a tractor.',
    'write a love letter in the style of a tax office.',
    'win at every board game that has rules.',
    'say what is in your fridge, and what to cook.',
    'draw the plan of a house from one sentence.',
    'answer your phone and say that you are busy.',
    'make a school timetable without a gap.',
    'translate a whole film while you watch it.',
    'guess your age from your voice.',
    'repair code that it broke itself.',
    'tell a pigeon from a dove.',
    'sit through a meeting for you.',
  ],
  [
    'It was right {n} times, and then it was very wrong.',
    'The first users are happy. The second users have questions.',
    'It needs strong internet, and a strong heart.',
    'A teacher tried it here. "Nice," he said, and took his chalk.',
    'It costs as much each month as a bag of rice.',
    'Nobody had asked for it. Everybody is trying it.',
    'We asked who checks it. They said: "That is a great question!"',
    'It works best in English. Of course it does.',
    'Three companies closed this morning. Four new ones opened at noon.',
    'It also apologised, before anything had happened.',
    'Near {place} somebody already found a better use for it.',
    '{lab2} says that it could do this last year.',
    'It does not know our town, but it is very sure about it.',
    'A grandmother beat it in the first round.',
    'It asked for a rating. We gave it a glass of water.',
  ],
];
