// The tech events at the Founders hub, and everything that can happen there. Words and small settings only.
// The rules are in rules/calendar.js and the numbers under techEvents in balance.json.
// All of it was written by Claude for Lugard to review.

// A choice: what you say or do, a hint, and a chance (p) to go well. helps: subjects that make it more likely.
// win and lose: what comes of it. A choice without p always goes the same way.
export const TECH_EVENTS = {
  evening: {
    name: 'Builders evening',
    what: 'People who build things eat, talk and show what they made. A good place to be seen.',
    cards: [
      {
        text: 'By the drinks stands a woman whose app you have on your own phone. Nobody talks to her right now.',
        choices: [
          {
            label: 'Ask what went wrong in her first year',
            p: 0.75,
            helps: ['communication'],
            win: [
              'She laughs. "How much time do you have?" You leave with a page full of notes.',
              { points: 8, fans: 3 },
            ],
            lose: ['She gives you a short answer. Her phone rings.', { company: 4 }],
          },
          {
            label: 'Show her your app at once',
            p: 0.4,
            helps: ['design'],
            win: ['She opens it, taps, taps again. "Send me the link."', { people: 3, hype: 12 }],
            lose: ['"Not now, I am eating." Fair enough.', { fun: -4 }],
          },
          {
            label: 'Stay with the people you know',
            win: ['An easy evening. You laugh a lot.', { fun: 14, company: 14 }],
          },
        ],
      },
      {
        text: 'Someone says into the microphone: "Two free minutes on stage. Who is brave?"',
        choices: [
          {
            label: 'Go up and tell your story',
            p: 0.55,
            helps: ['communication', 'marketing'],
            win: ['It gets quiet, then it gets loud. Three people wait for you at the stairs.', { hype: 20, fans: 8 }],
            lose: ['You forget the middle part. People clap anyway.', { hype: 5, fun: -5 }],
          },
          {
            label: 'Clap for the others',
            win: ['You learn how the good ones begin: with one person and one problem.', { points: 5 }],
          },
        ],
      },
      {
        text: 'A man you do not know offers to "make you famous" for 5,000 FCFA. He has a very shiny card.',
        choices: [
          {
            label: 'Pay him',
            p: 0.2,
            win: ['He really has a radio show. Your name is on it on Friday.', { cash: -5000, hype: 30 }],
            lose: ['The number on the shiny card does not exist.', { cash: -5000, fun: -8 }],
          },
          {
            label: 'Ask who he made famous before',
            win: ['He sees somebody he must greet, on the other side of the room.', { fun: 8 }],
          },
        ],
      },
      {
        text: 'Two founders argue about money: take it early, or never? They look at you.',
        choices: [
          {
            label: '"Never. Sell first"',
            p: 0.5,
            helps: ['accounting', 'economics'],
            win: ['"And how much do you sell?" You know your number. They nod.', { fans: 5, hype: 8 }],
            lose: ['"And how much do you sell?" You have to look it up.', { fun: -4 }],
          },
          {
            label: '"It depends on what it is for"',
            win: ['Both agree with you, and then they argue about that.', { company: 12 }],
          },
        ],
      },
    ],
  },
  workshop: {
    name: 'Workshop',
    what: 'An afternoon with somebody who has done it before. You get better at something your startup needs.',
    cards: [
      {
        text: 'Today: talk to users without selling. You get a partner, and five minutes to find their real problem.',
        teaches: 'communication',
        choices: [
          {
            label: 'Ask, and stay quiet after it',
            p: 0.8,
            helps: ['communication'],
            win: ['Silence works. They tell you things that they did not plan to say.', { points: 8 }],
            lose: ['The silence is too long. You both look at the wall.', { fun: -2 }],
          },
          {
            label: 'Ask if they would use your app',
            win: [
              '"Yes, sure!" says your partner. Everybody says that, says the trainer. It means nothing.',
              { points: 3 },
            ],
          },
        ],
      },
      {
        text: 'Today: keep the thieves out. The trainer has the login page of somebody in this room on the big screen.',
        teaches: 'security',
        choices: [
          {
            label: 'It is yours. Say it, and fix it here',
            p: 0.7,
            helps: ['security', 'hacking'],
            win: ['Twenty people help you close three holes. Free work!', { bugs: -9 }],
            lose: ['There are more holes than page. You take home a long list.', { bugs: -3, fun: -4 }],
          },
          {
            label: 'Say nothing and write everything down',
            win: ['You fix one of them on the way home.', { bugs: -3 }],
          },
        ],
      },
      {
        text: 'Today: what does one customer cost you? Everybody has to write their own number on the board.',
        teaches: 'accounting',
        choices: [
          {
            label: 'Work it out honestly',
            p: 0.65,
            helps: ['accounting', 'maths'],
            win: ['The number is ugly, but now you know where the money goes.', { cash: 3000, points: 4 }],
            lose: ['You forgot the airtime. And the taxi. And your own time.', { points: 3 }],
          },
          {
            label: 'Write what the others write',
            win: ['The trainer asks how you got it. A long minute.', { fun: -5 }],
          },
        ],
      },
    ],
  },
  fair: {
    name: 'Tech fair',
    needs: 'launched',
    what: 'You get a small table, and the whole town walks past. Bring something that works.',
    cards: [
      {
        text: 'Your table is between a phone company with lights and a boy with a talking robot. How do you get people to stop?',
        choices: [
          {
            label: 'Let them try it on their own phone',
            p: 0.6,
            helps: ['software', 'design'],
            win: ['One stops, then five. People stop where people stand.', { people: 7, hype: 12 }],
            lose: [
              'The network is gone, like at every tech fair. You explain it with your hands.',
              { people: 2, fun: -4 },
            ],
          },
          {
            label: 'Shout like Ma Solange at the market',
            p: 0.5,
            helps: ['marketing'],
            win: ['"Come and see, it is not even expensive!" It works on people in ties too.', { people: 9, fans: 6 }],
            lose: ['The phone company asks you to be quiet. Your voice is gone.', { people: 2, energy: -8 }],
          },
          {
            label: 'Ask the robot boy to work together',
            win: [
              'The robot says the name of your startup, wrong but loud. You both get people.',
              { people: 4, fun: 10 },
            ],
          },
        ],
      },
      {
        text: 'A woman from the ministry stops. Behind her stands a camera. "In one sentence. What is this?"',
        choices: [
          {
            label: 'Say who it helps, and how',
            p: 0.6,
            helps: ['communication', 'management'],
            win: ['She repeats your sentence into the camera, word for word.', { hype: 24, trust: 3 }],
            lose: ['It is a long sentence. The camera moves on to the robot.', { hype: 6 }],
          },
          {
            label: 'Say that you are a student and built it alone at night',
            p: 0.7,
            win: [
              '"At night?" says the woman. "And class?" But they show it on TV.',
              { hype: 18, fans: 10, trust: -2 },
            ],
            lose: ['They cut it out. The robot was on TV.', { hype: 4 }],
          },
        ],
      },
    ],
  },
  hackathon: {
    name: 'Hackathon',
    what: 'One day, one problem, and a jury in the evening. Food is free. The best three get a prize, and people hear about you.',
    // Three parts: what you build, what goes wrong, and the demo. One card of each comes up, see hackPart in rules/calendar.js.
    cards: [
      {
        part: 0,
        text: 'The problem of today: nobody knows when the water comes back. 14 teams, 8 hours. What do you build?',
        choices: [
          {
            label: 'One page: is there water in my street?',
            hint: 'Small, and it can be finished',
            p: 0.7,
            helps: ['software', 'design'],
            win: ['At noon it works. You have the whole afternoon to make it good.', {}],
            lose: ['It is small, and even the small thing has a problem.', {}],
          },
          {
            label: 'A machine that knows it before it happens',
            hint: 'If it works, everybody will talk about it',
            p: 0.35,
            big: true,
            helps: ['ai', 'data', 'maths'],
            win: ['It is right four times out of five. People leave their own tables to look.', {}],
            lose: ['It says that there is water. There has been none since Tuesday.', {}],
          },
        ],
      },
      {
        part: 0,
        text: 'The problem of today: farmers lose half of their tomatoes on the way to town. What do you build?',
        choices: [
          {
            label: 'Call three farmers first, then decide',
            hint: 'Costs time, but you know what they need',
            p: 0.65,
            helps: ['communication', 'economics'],
            win: ['They do not want an app. They want one number to call a truck. You build exactly that.', {}],
            lose: ['Nobody answers. Farmers work on Sunday morning.', {}],
          },
          {
            label: 'A map with every truck on it, live',
            hint: 'Hard, but it looks great',
            p: 0.35,
            big: true,
            helps: ['networks', 'databases', 'software'],
            win: ['Little trucks move over the map. The jury takes pictures.', {}],
            lose: ['There is one truck on the map. It is in the sea.', {}],
          },
        ],
      },
      {
        part: 1,
        text: "Two o'clock. The light goes. Your laptop has 30 percent, and the generator is for the coffee machine.",
        choices: [
          {
            label: 'Make friends with the coffee lady',
            hint: 'One plug, if she likes you',
            p: 0.65,
            helps: ['communication', 'management'],
            win: ['"One plug, my child. And you drink something." You work next to the coffee until the end.', {}],
            lose: ['"Everybody asks me that." You wait an hour in the dark.', {}],
          },
          {
            label: 'Write the rest on paper first',
            hint: 'Slow now, fast later',
            p: 0.6,
            helps: ['maths', 'computing'],
            win: ['When the light comes back you only have to type. No mistakes.', {}],
            lose: ['You cannot read your own writing.', {}],
          },
        ],
      },
      {
        part: 1,
        text: 'Four o\'clock. Somebody on your team changed one line, and now nothing works. "It was only one line!"',
        choices: [
          {
            label: 'Go back to the version from lunch',
            hint: 'You lose two hours of work, but it runs',
            p: 0.8,
            helps: ['management'],
            win: ['It runs. Less than before, but it runs.', {}],
            lose: ['There is no version from lunch. Everybody looks at everybody.', {}],
          },
          {
            label: 'Find that line',
            hint: 'You keep everything, if you find it',
            p: 0.45,
            big: true,
            helps: ['software', 'hacking'],
            win: ['A comma. It was a comma. You shout so loud that the whole room claps.', {}],
            lose: ['You find it at six, and two others that were hiding behind it.', {}],
          },
        ],
      },
      {
        part: 2,
        text: 'Evening. Two minutes in front of the jury. Your hands are not calm.',
        choices: [
          {
            label: 'Show it live',
            hint: 'Strong if it holds',
            p: 0.5,
            big: true,
            helps: ['software', 'computing'],
            win: ['You press the button. It does what you said. The room makes a sound.', {}],
            lose: ['"It worked a minute ago." The jury has heard that eleven times today.', {}],
          },
          {
            label: 'Tell the story of one person it helps',
            hint: 'Safe, if you tell it well',
            p: 0.7,
            helps: ['communication', 'marketing'],
            win: ['Somebody in the first row has the same problem, and says so.', {}],
            lose: ['A nice story. "And what does it do?" asks the jury.', {}],
          },
        ],
      },
      {
        part: 2,
        text: 'Evening. The team before you got a big applause. Now you. The jury asks: "Why does nobody do this already?"',
        choices: [
          {
            label: '"They do. Badly. Here is what is wrong with it"',
            hint: 'You need to know the others',
            p: 0.5,
            big: true,
            helps: ['economics', 'marketing'],
            win: ['You name two, and what people hate about them. The jury writes.', {}],
            lose: ['One of the two is built by the man in the middle of the jury.', {}],
          },
          {
            label: '"We asked people today. This is what they said"',
            hint: 'Real voices help',
            p: 0.7,
            helps: ['communication', 'data'],
            win: ['You play a voice message from this morning. That ends the question.', {}],
            lose: ['You asked two people. One was your cousin.', {}],
          },
        ],
      },
    ],
    places: [
      'First place! They hold up your hand, and for once nobody asks about your marks.',
      'Second place. You lose to the robot boy, and that is no shame.',
      'Third place. A photo, an envelope, and a very tired smile.',
      'No prize this time. But you built something from nothing in one day.',
    ],
  },
};
// Which event is on which day. It starts again after 28 days, and day 1 is a Monday.
export const EVENT_DAYS = {
  4: 'evening',
  10: 'workshop',
  14: 'hackathon',
  18: 'evening',
  19: 'fair',
  24: 'workshop',
  28: 'hackathon',
};
