// Your progress, and what you can tell people about it: a card on Social with three posts, or your own words.
// The rules are in rules/progress.js, the numbers under progress in balance.json.

// How you say it. What each one brings is in balance.json.
export const TONES = {
  honest: { name: 'Say it like it is', line: 'People feel close to you' },
  proud: { name: 'Show off', line: 'Everybody hears about it' },
  help: { name: 'Ask for help', line: 'Somebody may know the answer' },
};
// when: it happened. bad: it went wrong, and showing off does not work then. what: the title of the card.
// say: one post for each tone. {app}: your startup. {best}: the best AI today. said: what people write under it.
export const PROGRESS = {
  start: {
    when: sim => !!sim.s.idea,
    what: 'You know what you want to build',
    say: {
      honest: 'Day 1. I have an idea, an old laptop and nothing else. Its name is {app}.',
      proud: 'Remember this day. {app} starts here, and you were there.',
      help: 'I am starting {app}. If you ever built something: what should I know before I begin?',
    },
    said: [
      'Day 1! I will come back here in a year.',
      'My cousin also had a day 1. Good luck.',
      'Start small. But start.',
    ],
  },
  launch: {
    when: sim => sim.launched,
    what: 'Your app is out',
    say: {
      honest: '{app} is out. It is small and it has bugs. But it is real, and I made it.',
      proud: '{app} is LIVE. Others talk, I ship.',
      help: '{app} is out! Try it and tell me what is broken. Be hard with me.',
    },
    said: ['It opens on my phone! It really opens!', 'You made this alone?', 'Where is the button to go back?'],
  },
  customer: {
    when: sim => sim.s.sales > 0,
    what: 'Somebody said yes to you',
    say: {
      honest: 'Somebody I do not live with uses {app}. I read the message four times.',
      proud: 'First customer. The next ones, please make a line.',
      help: 'I have my first customer! How do I keep them?',
    },
    said: ['The first one is the hardest.', 'Frame that message!', 'One today. Then two. That is how it goes.'],
  },
  python: {
    when: sim => sim.programsOn.length > 0,
    what: 'Your own code works for you',
    say: {
      honest:
        'I wrote a small program for {app}. The first version wrote to the wrong people. The second one is better.',
      proud: 'I slept until nine. My code got up at seven.',
      help: 'My first Python program runs every morning for {app}. What should the next one do?',
    },
    said: [
      'So it was your computer that wrote to me?',
      'Can it wake up my brother too?',
      'You forgot an "if" once. We all remember.',
    ],
  },
  hundred: {
    when: sim => sim.s.users >= 100,
    what: '100 people use your app',
    say: {
      honest: '100 people. I tried to imagine them all in our street. They do not fit.',
      proud: '100 users. And I still have homework.',
      help: '100 people use {app} now. Who knows how you get from 100 to 1,000?',
    },
    said: ['I am number 63!', 'My whole village is smaller than that.', 'A hundred is not a joke any more.'],
  },
  thousand: {
    when: sim => sim.s.users >= 1000,
    what: '1,000 people use your app',
    say: {
      honest: '1,000 people. I remember when it was only me, and I had bugs.',
      proud: '1,000 users. Somebody tell the ones who laughed.',
      help: '1,000 people now, and my phone never sleeps. How do you do it?',
    },
    said: ['I did not laugh! I only smiled.', 'My aunt uses it. My AUNT.', 'We knew you when you had ten.'],
  },
  mate: {
    when: sim => sim.s.campus.mates.length > 0,
    what: 'A classmate builds with you',
    say: {
      honest: 'I am not alone any more. Somebody from my class builds {app} with me.',
      proud: 'The team doubled today. From one to two.',
      help: 'I have a partner now. How do two friends work together and stay friends?',
    },
    said: ['Write down who does what. Trust me.', 'Two heads! Now you can argue.', 'Do you need a third one?'],
  },
  hire: {
    when: sim => sim.s.staff.length > 0,
    what: 'You pay somebody to work with you',
    say: {
      honest: 'I hired somebody today. Now two people must eat from this.',
      proud: '{app} creates jobs. That is the post.',
      help: "My first day as somebody's boss. What does a good boss do?",
    },
    said: ['Pay on time. That is all.', 'Are you hiring? Asking for my brother.', 'Boss! We must call you boss now.'],
  },
  money: {
    when: sim => sim.s.deals.length > 0,
    what: 'An investor said yes',
    say: {
      honest: 'An investor believes in {app}. Now I must believe in it too, every morning.',
      proud: 'They asked me why they should invest. Now they ask me when I am free.',
      help: 'I got an investment. What do I do first, so that I do not waste it?',
    },
    said: ['Do not buy a car.', 'So it is a real company now?', 'Remember us when you are on TV.'],
  },
  home: {
    when: sim => sim.s.office !== 'garage',
    what: 'You left your student room',
    say: {
      honest: 'I left my student room today. I took a photo of the empty wall first.',
      proud: 'New place, more space. {app} did that.',
      help: 'I moved! Who can carry a desk, for a plate of rice?',
    },
    said: ['When do we eat there?', 'That room could tell stories.', 'I can carry. Is there fish with the rice?'],
  },
  office: {
    when: sim => !!sim.s.workplace,
    what: 'You have an office',
    say: {
      honest: '{app} has a door of its own now. I opened it three times, only to open it.',
      proud: 'The office of {app}. Second building after the chantier. You cannot miss it.',
      help: 'We have an office and four chairs. Who sells a table that does not shake?',
    },
    said: [
      'Is there a chair for visitors?',
      'From your room to this. Respect.',
      'I passed there today. The light was on at seven!',
    ],
  },
  train: {
    when: sim => !!sim.s.study.night,
    what: 'Your own AI is learning',
    say: {
      honest: 'Tonight my AI learns to listen to people. I do not know if it will work.',
      proud: 'The big labs have a thousand engineers. I have one laptop, and tonight.',
      help: 'I am training my own AI tonight. If you did this before, stay near your phone.',
    },
    said: [
      'You train an AI? From HERE?',
      'Do not sleep tonight.',
      'My cousin says you need a million dollars for that.',
    ],
  },
  failed: {
    bad: true,
    when: sim => sim.s.study.fails > 0,
    what: 'Your AI did not make it',
    say: {
      honest: 'My AI failed the test. I am sad, and I know why it failed. I will try again.',
      proud: 'It did not fail. The test was not ready for it.',
      help: 'My AI failed its first test. Who failed before, and what did you do the next morning?',
    },
    said: [
      'Failing at this is better than winning at nothing.',
      'What did it do wrong?',
      'Sleep first. Then try again.',
    ],
  },
  made: {
    when: sim => sim.s.study.mine > 0,
    what: 'Your AI understands people',
    say: {
      honest: 'I tapped a rhythm on my desk, and my AI answered. I had to go outside for a minute.',
      proud: '{best} did not understand it. Mine did.',
      help: 'My AI understands something that {best} does not. What do I do with this?',
    },
    said: ['Wait. WHAT?', 'Show us! Show us now!', 'From our street. I am telling everybody.'],
  },
  road: {
    when: sim => !!sim.s.offers.end,
    what: 'You chose your road',
    say: {
      honest: 'I made my choice about my AI. I read the question again every night. It is still my answer.',
      proud: 'They came to a small room to ask me something. That already was the news.',
      help: 'I chose what to do with my AI. What would you have done?',
    },
    said: [
      'I would have done the opposite. I respect it.',
      'You decided. Not them.',
      'I am still at the part with the small room.',
    ],
  },
  won: {
    when: sim => sim.s.won,
    what: 'Your startup made it',
    say: {
      honest: 'It began with an idea and an old laptop. Scroll down to day 1, it is all there.',
      proud: 'They asked if this is serious. This is my answer.',
      help: 'We made it. Who starts next? Write to me, I will help you.',
    },
    said: ['I scrolled down to day 1. I am crying.', 'You showed us that it is possible.', 'Tomorrow I begin mine.'],
  },
};
