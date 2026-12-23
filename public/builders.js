// The people on Social who already built something, and the investors. Words and small settings only.
// The rules are in rules/network.js and the numbers under network in balance.json. All invented by Claude for Lugard to review.

// How far you are as a founder. It decides who answers you, and who wants to work for you.
export const LEVELS = [
  { name: 'Beginner', how: '' },
  { name: 'Known in town', how: 'Get {users} users, or win a prize at a hackathon' },
  { name: 'Respected founder', how: 'Get {users} users, or have an investor and a prize' },
];

// level: how far you must be before they answer. teaches: the subject they are good at.
// advice: [what they say, what it does]. shared: what they write about you. honest: when they do not share it.
export const BUILDERS = {
  sylvie: {
    name: 'Sylvie Ateba',
    built: 'Njangi Box',
    what: 'Savings groups, without the quarrel. 12,000 people use it.',
    story: 'She started with the savings group of her own aunt. They lost her money twice in the first month.',
    post: 'Four years ago I had one user, and it was my aunt. She still finds the most bugs.',
    level: 0,
    teaches: 'accounting',
    advice: [
      ['"Ask for money in week one. If they do not pay a little, they will not pay a lot."', { points: 6, hype: 4 }],
      ['"Write down who owes you. In your head everybody has paid."', { points: 5, cash: 1000 }],
      ['"Keep the ugly version that works. The beautiful one can wait."', { points: 10 }],
    ],
    shared: 'This student built something that works. I tried to break it. Look at it.',
    honest: '"I tried it. The first screen does not tell me what it is for. Fix that, then show me again."',
  },
  blaise: {
    name: 'Blaise Fotso',
    built: 'MotoNow',
    what: 'Call an okada with one tap. 40 riders, 3 towns.',
    story: 'He rode an okada himself for two years, with a laptop in his jacket.',
    post: 'Today a rider told me the app is "not bad". I will print that and put it on the wall.',
    level: 0,
    teaches: 'marketing',
    advice: [
      ['"Go where your users are. I found my first ten under a tree, waiting for passengers."', { people: 2, hype: 6 }],
      ['"Do not say app. Say what they can do now that they could not do yesterday."', { hype: 14 }],
      ['"Wear your own T-shirt. Every day. Yes, that one."', { hype: 10, fun: 4 }],
    ],
    shared: 'I like people who build before they talk. Try this one, from our own town.',
    honest: '"Good idea. But I pressed the button and waited. My riders do not wait."',
  },
  mireille: {
    name: 'Mireille Etoundi',
    built: 'Class in a Pocket',
    what: 'Lessons that work without internet. 300 schools.',
    story: 'A teacher who learned to code at 41, because nobody would build it for her.',
    post: 'A school with no light and no network used our lessons for a whole term. I read that message ten times.',
    level: 1,
    teaches: 'communication',
    advice: [
      ['"Schools and offices are slow. Start with one person inside who loves you."', { people: 4 }],
      ['"Test it on the oldest phone that you can find. That is your real customer."', { bugs: -6 }],
      [
        '"You are allowed to be a student. I built mine between two classes that I had to teach."',
        { fun: 12, grade: 0.1 },
      ],
    ],
    shared: 'I do not say this often: this one is made with care. Give it five minutes.',
    honest: '"My oldest pupil could not find the way back. Watch somebody use it, and say nothing."',
  },
  patrick: {
    name: 'Patrick Moukoko',
    built: 'Kwik Invoice',
    what: 'Bills for small shops. Sold it for a lot of money.',
    story: 'He failed three startups before this one, and he will tell you about all three.',
    post: 'People ask how I did it in one year. It was year nine.',
    level: 1,
    teaches: 'economics',
    advice: [
      ['"Your price is too low. How do I know? Everybody\'s price is too low."', { cash: 4000 }],
      ['"Close the thing that nobody uses. You will be sad for one day."', { bugs: -5, points: 6 }],
      ['"Pay your good people on time. The rest they forgive you."', { points: 10, company: 6 }],
    ],
    shared: 'I would have bought this one two years ago. Now I only write about it.',
    honest: '"Who is it for? You said everybody. That means nobody. Come back with one name."',
  },
  adele: {
    name: 'Dr Adèle Ngo Bum',
    built: 'Labo+',
    what: 'Test results on your phone. Works in 9 countries.',
    story: 'She hired her first engineer from a hackathon like the one at the hub.',
    post: "We are 60 people today. The first office was my mother's kitchen, and she asked for rent.",
    level: 2,
    teaches: 'management',
    advice: [
      ['"Hire slowly. One wrong person costs you more than one empty chair."', { points: 16 }],
      ['"When you grow, write everything down. Your memory does not have sixty chairs."', { bugs: -10 }],
      ['"Go home earlier on one day of the week. Tell everybody which one."', { energy: 15, fun: 10 }],
    ],
    shared: 'Keep an eye on this team. I do.',
    honest: '"There is something here, but it breaks when many people come. Make it strong first."',
  },
};

// The investors who are on Social. likes: the way to write to them that they like best, see OPENING.
// needs: the users you must have before they read your message.
export const INVESTORS_ONLINE = {
  amina: {
    name: 'Amina Bello',
    job: 'Puts small money into first ideas',
    wants: 'She likes founders who know their customers by name.',
    likes: 'story',
    post: 'I got 60 messages this week. 58 were about "the next big thing". Two were about a person. I answered two.',
  },
  serge: {
    name: 'Serge Tchamba',
    job: 'Made his money with phone shops',
    wants: 'He reads numbers. Everything else he reads later, which means never.',
    likes: 'numbers',
    post: 'If your message does not have a number in it, it is a poem. I like poems. I do not pay for them.',
  },
  helena: {
    name: 'Helena Costa',
    job: 'Looks for products that can cross borders',
    wants: 'She wants to press the buttons herself.',
    likes: 'demo',
    post: 'Do not explain it to me. Send me the thing. If I am still using it after ten minutes, we talk.',
  },
};
// How you start your message. The keys are those of STARTS in pitch.js, which knows when each of them is strong.
export const OPENING = {
  numbers: {
    label: 'Write your numbers',
    say: '{users} people use {it}, and {paying} of them pay. I would like to show you more.',
  },
  story: {
    label: 'Write about one customer',
    say: 'Let me tell you about the first person who paid for {it}, and why.',
  },
  demo: {
    label: 'Send the product',
    say: 'Here is {it}. Please try it for two minutes, and tell me what you hate about it.',
  },
};
export const ANSWERS = {
  offer: 'I read it twice. That is rare. Here is what I can do.',
  weak: 'Thank you. There is nothing in it yet that I can believe. Write to me when there is more.',
  no: 'Not for me at the moment. But I remember the name.',
  deal: 'Good. The money is on its way. Send me one message every month: what went well, and what did not.',
  refused: 'You say no to me? Interesting. Keep my number.',
};
