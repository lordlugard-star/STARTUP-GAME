// Who you can be, the surprises that find you during the day, and the questions asked in class.
// Only words and small settings live here, so it is safe to change. All of it was written by Claude for Lugard to review.

// The choice on the opening screen. build, sell and study change how good you are at each.
export const PATHS = {
  builder: {
    name: 'The Builder',
    line: 'You can make anything in one night. Talking to people is another story.',
    good: 'Builds 50% faster',
    bad: 'People are harder to convince',
    build: 1.5,
    sell: -6,
    study: 1,
    start: { points: 20 },
    dad: 'Always this computer. Did it ever feed anybody?',
  },
  hustler: {
    name: 'The Hustler',
    line: 'You could sell sand at the beach. Sitting still in class is the hard part.',
    good: 'People warm to you, and 20,000 FCFA saved',
    bad: 'Class does less for your marks',
    build: 0.8,
    sell: 8,
    study: 0.7,
    start: { cash: 20000, met: ['solange', 'talla'] },
    dad: 'They tell me you sell phone covers in front of the school. Is that why I pay?',
  },
  scholar: {
    name: 'The Bright One',
    line: 'First in class, pride of the family. Nobody can know you want something else.',
    good: 'Strong marks, and Dad trusts you',
    bad: "Dad's trust falls twice as fast",
    build: 1,
    sell: 0,
    study: 1.4,
    start: { grade: 12, trust: 75 },
    dad: 'You are the one who will be a doctor. Do not disappoint us.',
  },
};

export const L = (shirt, hairStyle, extra) => ({
  shirt,
  skin: 0x5c3a24,
  hair: 0x1d1512,
  trousers: 0x34405c,
  hairStyle,
  ...extra,
});
// Somebody walks up to you and you must choose. risk.p is the chance that it goes well.
// later: the result only arrives the next morning, on your phone.
// old: only for saves from before school was added. In the other games the chapters tell this part, see chapters.js.
export const MOMENTS = [
  {
    id: 'double',
    who: 'Fabrice',
    job: 'Always has a deal',
    look: L(0x8a4fbf, 'fade', { glasses: 0x22303a, top: 'blazer' }),
    text: 'My brother, listen. Give me 25,000 today. Tomorrow morning I give you back 60,000. My cousin works at the port.',
    choices: [
      {
        label: 'Give him 25,000',
        need: 25000,
        hint: 'You could more than double it, or lose it',
        fx: { cash: -25000 },
        text: 'He counts it, winks and walks off fast. Too fast?',
        risk: {
          p: 0.4,
          later: 1,
          win: { text: 'What did I tell you? 60,000, sent. Same time next week?', fx: { cash: 60000, fun: 15 } },
          lose: { text: 'The number you are calling is not available.', fx: { fun: -25 } },
        },
      },
      {
        label: 'Ask to call the cousin first',
        hint: 'Safe',
        text: 'He suddenly has somewhere to be. You keep your money.',
        fx: { fun: 5 },
      },
    ],
  },
  {
    id: 'leak',
    school: 1,
    who: 'Steve',
    job: 'Classmate',
    look: L(0x3b62c4, 'fade'),
    text: 'Psst. I have the test paper. The real one. 5,000 and it is yours. Nobody will know.',
    choices: [
      {
        label: 'Buy it',
        need: 5000,
        hint: 'A big jump in marks, or a big scandal',
        fx: { cash: -5000 },
        risk: {
          p: 0.6,
          win: {
            text: 'It was the real paper. You finish in twenty minutes and look at the ceiling.',
            fx: { grade: 1.8 },
          },
          lose: {
            text: 'Mr Ndi changed the test, and he found the copy in your bag. He calls home.',
            fx: { grade: -1.5, trust: -20 },
          },
        },
      },
      {
        label: 'Study together instead',
        hint: 'Takes energy',
        fx: { energy: -12, grade: 0.5, company: 15 },
        text: 'You explain chapter four to each other until it makes sense.',
      },
      { label: 'Walk away', hint: 'Nothing changes', text: 'He shrugs and finds somebody else.' },
    ],
  },
  {
    id: 'dadvisit',
    old: 1,
    school: 1,
    minDay: 3,
    who: 'Dad',
    job: 'He did not say he was coming',
    look: 'dad',
    text: 'I was passing by. Your mother said you are always tired. Is it school, or is it this business thing?',
    choices: [
      {
        label: 'Tell him the truth',
        hint: 'He may respect it',
        risk: {
          p: 0.5,
          win: {
            text: 'He is quiet for a long time. "Your grandfather also sold things nobody believed in." He leaves 10,000 on the table.',
            fx: { trust: 15, cash: 10000 },
          },
          lose: { text: '"So it is true." He picks up his bag and does not finish his water.', fx: { trust: -12 } },
        },
      },
      {
        label: '"It is school, Dad"',
        hint: 'A lie. Somebody may tell him',
        text: 'He looks at your laptop, then at you. "Hmm." He goes home.',
        risk: {
          p: 0.65,
          later: 1,
          win: { text: 'Good to see you serious. Continue like that.', fx: { trust: 8 } },
          lose: { text: 'Tantine Rose told me about your business. You lied to my face.', fx: { trust: -25 } },
        },
      },
    ],
  },
  {
    id: 'bet',
    who: 'Chef Talla',
    job: 'Site boss',
    customer: 'talla',
    text: 'My team did not come. If this wall is finished before night, I pay you 15,000. If it is not, I pay nothing.',
    choices: [
      {
        label: 'Finish the wall',
        hint: 'Very tiring',
        fx: { energy: -30 },
        risk: {
          p: 0.65,
          win: {
            text: 'The last block goes in as the sun goes down. He pays without a word, then nods.',
            fx: { cash: 15000 },
          },
          lose: { text: 'It rains at five. The cement never sets. "Next time," he says.', fx: { fun: -10 } },
        },
      },
      {
        label: 'Ask for 6,000 up front',
        hint: 'Less money, but sure',
        fx: { energy: -20, cash: 6000 },
        text: 'He laughs. "You are learning." You both get something.',
      },
      { label: 'Not today', hint: 'Save your energy', text: 'He is already calling somebody else.' },
    ],
  },
  {
    id: 'cofounder',
    old: 1,
    launched: 1,
    who: 'Kevin',
    job: 'Your best friend',
    customer: 'kevin',
    text: 'I have watched you do this alone. Let me in. Ten percent, and I bring everybody I know.',
    choices: [
      {
        label: 'Give him 10%',
        hint: 'You own less, but you are not alone',
        fx: { own: -10, users: ['friends', 12], points: 40, company: 30 },
        text: 'You shake hands like it is a big contract. It is.',
      },
      {
        label: 'Pay him for one job',
        need: 10000,
        hint: '10,000 FCFA',
        fx: { cash: -10000, points: 40 },
        text: 'He does good work. He does not mention the ten percent again.',
      },
      {
        label: '"I need to do this alone"',
        hint: 'It may hurt him',
        fx: { company: -20 },
        text: 'He says it is fine. It is not fine.',
      },
    ],
  },
  {
    id: 'copy',
    old: 1,
    launched: 1,
    who: 'Jordan',
    job: 'Another founder',
    look: L(0xffc83d, 'fade'),
    text: 'Funny thing. I built the same product as you this weekend. Mine is free.',
    choices: [
      {
        label: 'Challenge him: who signs up more today?',
        hint: 'Win the street, or lose face',
        risk: {
          p: 0.5,
          win: { text: 'By evening people are saying your name, not his.', fx: { hype: 25, users: ['neighbours', 6] } },
          lose: { text: 'He is loud, and it works. A few people say yours looks old.', fx: { hype: -15, fun: -15 } },
        },
      },
      {
        label: 'Build something he cannot copy tonight',
        hint: 'Tiring, better product',
        fx: { energy: -18, points: 45, bugs: 3 },
        text: 'You go home angry, and you write the best code of your life.',
      },
      {
        label: 'Offer to work together',
        hint: 'He may say yes',
        risk: {
          p: 0.45,
          win: { text: 'He thinks about it. "Okay. I bring my people."', fx: { users: ['class', 9], company: 15 } },
          lose: { text: '"Why would I need you?" He says it in front of everybody.', fx: { fun: -15 } },
        },
      },
    ],
  },
  {
    id: 'nolight',
    who: 'Tantine Rose',
    job: 'Your neighbour',
    customer: 'rose',
    text: 'They have cut the light on the whole street! They say until tomorrow. I have a small generator, but no fuel.',
    choices: [
      {
        label: 'Buy fuel and share it',
        need: 4000,
        hint: '4,000 FCFA. The street will remember',
        fx: { cash: -4000, users: ['neighbours', 5], company: 20 },
        text: 'Twelve phones charge in your corridor. Everybody asks what you are working on.',
      },
      {
        label: 'Work by candle',
        hint: 'Slow, and hard on you',
        fx: { energy: -15, points: 15 },
        text: 'The battery dies at two in the morning, in the middle of a line.',
      },
      { label: 'Sleep early', hint: 'Rest', fx: { energy: 15 }, text: 'For once, a full night.' },
    ],
  },
  {
    id: 'grant',
    who: 'Unknown number',
    job: 'New message',
    phone: 1,
    text: 'CONGRATULATIONS! You are selected for the Youth Startup Grant of 500,000 FCFA. To receive it, send the 8,000 FCFA file fee today.',
    choices: [
      {
        label: 'Send the 8,000',
        need: 8000,
        hint: '500,000 is a lot of money',
        fx: { cash: -8000, fun: -20 },
        text: 'The number is switched off. You read the message again. "Congratulatoins." You should have seen it.',
      },
      {
        label: 'Look for the real office',
        hint: 'Takes energy',
        fx: { energy: -10 },
        risk: {
          p: 0.3,
          win: {
            text: 'The message was fake, but the office is real, and they have a small fund. You fill in the form and get it.',
            fx: { cash: 40000 },
          },
          lose: { text: 'The office has never heard of it. At least you kept your money.', fx: {} },
        },
      },
      { label: 'Delete it', hint: 'Safe', fx: { fun: 3 }, text: 'Real money does not ask for money first.' },
    ],
  },
  {
    id: 'borrow',
    minDay: 2,
    who: 'Grace',
    job: 'Your cousin',
    customer: 'grace',
    text: 'I hate to ask. My salary is late and the rent is today. Can you lend me 10,000? You will have it back tomorrow.',
    choices: [
      {
        label: 'Lend it to her',
        need: 10000,
        hint: 'She usually keeps her word',
        fx: { cash: -10000, company: 15 },
        text: 'She hugs you. "I will not forget this."',
        risk: {
          p: 0.8,
          later: 1,
          win: {
            text: 'Sent, with a little extra. I also told the family about your product.',
            fx: { cash: 13000, users: ['family', 3] },
          },
          lose: { text: 'I am so sorry. They did not pay us again. Please give me time.', fx: {} },
        },
      },
      {
        label: '"I do not have it"',
        hint: 'Your money stays yours',
        fx: { company: -12 },
        text: 'She saw your wallet. She says nothing.',
      },
    ],
  },
  {
    id: 'party',
    who: 'Junior',
    job: 'Student',
    customer: 'junior',
    text: 'Big party tonight, the whole class is coming. You have been inside your computer for days. Come!',
    choices: [
      {
        label: 'Go and enjoy it',
        hint: 'Fun, but tiring',
        fx: { fun: 40, company: 30, energy: -25 },
        text: 'You dance badly and nobody cares. Best night in weeks.',
      },
      {
        label: 'Go, and sell to everybody',
        hint: 'Could be genius, could be awkward',
        fx: { energy: -20 },
        risk: {
          p: 0.5,
          win: {
            text: 'You show it on the big screen between two songs. People cheer.',
            fx: { hype: 20, users: ['class', 8] },
          },
          lose: { text: 'Somebody turns the music up while you are talking.', fx: { fun: -15 } },
        },
      },
      {
        label: 'Stay home and work',
        hint: 'Quiet',
        fx: { points: 15, fun: -10 },
        text: 'You hear the music from your desk until three.',
      },
    ],
  },
  {
    id: 'wallet',
    who: 'Moussa',
    job: 'Taxi driver',
    look: L(0x13807b, 'short'),
    text: 'Is this your wallet? It was on my back seat. There is 18,000 in it, and no name.',
    choices: [
      {
        label: '"Yes, it is mine"',
        hint: 'It is not',
        risk: {
          p: 0.5,
          win: {
            text: 'He hands it over and drives away. Nobody ever asks. You think about it for days.',
            fx: { cash: 18000, fun: -10 },
          },
          lose: {
            text: 'The owner is standing behind you. By evening everybody has heard the story.',
            fx: { hype: -20, company: -20, trust: -8 },
          },
        },
      },
      {
        label: 'Help him find the owner',
        hint: 'Takes energy',
        fx: { energy: -8 },
        risk: {
          p: 0.55,
          win: {
            text: 'It belongs to a man with three shops. "Honest people are rare. What do you do?" You tell him.',
            fx: { cash: 5000, users: ['market', 6] },
          },
          lose: { text: 'You never find the owner, but Moussa says he will remember you.', fx: { company: 15 } },
        },
      },
    ],
  },
];

// Asked in class. The first answer is the right one; the game mixes them.
export const QUIZ = [
  ['Your rice costs 400 and you sell it for 700. What is your profit on ten plates?', '3,000', '7,000', '4,000'],
  [
    'What is the best first step for a new business?',
    'Talk to people who have the problem',
    'Print business cards',
    'Rent a big office',
  ],
  ['You have 60,000 and spend 5,000 a day. How long does it last?', '12 days', '10 days', '15 days'],
  ['100 people try your app. 20 come back. What share is that?', '20%', '80%', '5%'],
  [
    'A customer says "it is too expensive". What do you ask first?',
    '"Compared to what?"',
    '"How about half?"',
    '"Are you serious?"',
  ],
  ['You own 100% and give an investor 15%. What do you have left?', '85%', '15%', '115%'],
  [
    'What does "bootstrapping" mean?',
    'Growing with your own money',
    'Buying new boots for the team',
    'Borrowing from a bank',
  ],
  ['Users double every week. You have 10. How many after three weeks?', '80', '30', '60'],
  ['Income is 9,000 and costs are 12,000. What happens?', 'You lose 3,000', 'You make 3,000', 'You break even'],
  ['Which feedback helps you the most?', '"I stopped using it because..."', '"Nice!"', '"My cousin also has an app"'],
  ['What is an MVP?', 'The smallest version people can use', 'The most expensive plan', 'The final version'],
  ['A price of 2,000 goes up by 10%. What is the new price?', '2,200', '2,010', '2,100'],
];
