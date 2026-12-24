// The last piece of the AI story: you show your AI to the world, and the big labs write to you. Only words live here, the
// numbers are under offers in balance.json and the rules in rules/offers.js. How such deals go is close to real life: money
// that comes later, deadlines that move, letters to your friends. SPOILERS: every surprise and every ending is in this file.
import { loyal, proud } from './chapters.js';

/* ---- the video ---- */
export const VIDEO = 'One video, no cut. I tap, and my AI answers. I made it in my room.';
// What comes under it while it travels. likes: how many, one step after the other. who: a lab, when it is not just somebody.
export const WILD = [
  { likes: 900, said: ['Play it again. Play it AGAIN.', 'I tapped on my table and my dog came.'] },
  { likes: 21000, said: ['Who is this? Where is this?'], lab: 'How?' },
  { likes: 160000, said: ['I sent this to my teacher, my mother and my ex.'], press: true },
  { likes: 740000, said: ['Fake. There is a drummer behind the door.', 'I am the drummer. There is no door.'] },
  { likes: 2300000, said: ['Our whole street is tapping on things now.'], lab: 'We have a meeting about this at 6.' },
];
export const PRESS_SHOWN = {
  title: 'An AI that hears people. Not from a big lab',
  text: 'One room, one person, one video: {me}. We asked the five big labs why theirs cannot do this. Four did not answer. The fifth asked us for the phone number.',
};
export const MUM_SAW =
  'Tantine Rose sent me your video. I clapped at the phone and the phone clapped back. I switched it off. Then I switched it on again.';
// The first one that writes did not look at who you are.
export const INTERN = [
  'Hello! We love your energy. We have an INTERNSHIP for talents like you: three months, not paid, with free fruit. Please send your diploma. Do not answer to this message.',
  'Please forget our last message. The person who sent it did not see your video. Somebody more important is writing to you now.',
];

/* ---- the letters ---- */
// The three papers of every letter. ask: what they say. sign: what stands on the button.
export const PAPERS = {
  sell: { tab: 'Sell it', ask: 'We buy your AI. All of it.', sign: 'Sell it' },
  license: { tab: 'Rent it out', ask: 'It stays yours. We pay to use it.', sign: 'Rent it out' },
  join: { tab: 'Join them', ask: 'We want you too. Come and build it with us.', sign: 'Join them' },
};
export const GREET = [
  'We saw your video. We all saw your video.',
  'Our boss tapped on the table for the whole meeting. Then the boss said: write to them.',
  'We will be short, because we hear that others are writing to you too.',
  'This is our best offer, and our boss signed it by hand.',
  'You have not answered anybody. We respect that. Here is a new number.',
];
// The small print. line: what stands there. means: what it does to you, shown when you tap it. out: the line after they
// took it out. dad: what Dad says when he finds it. then: what it did to you, months later, if you left it in.
export const CLAUSES = {
  vest: {
    line: 'Forty percent is paid on the day of signing. The rest is paid over four years, while the Founder is employed.',
    means: 'You get {now} now. If they send you away in month eleven, the rest stays with them.',
    out: 'Everything is paid on the day of signing.',
    dad: '"While the Founder is employed." I know this one. The cement company did it with our thirteenth month. If they send you away, the rest does not go with you.',
    then: 'In month eleven they said thank you, and closed your desk. The other sixty percent needed four years.',
  },
  all: {
    line: 'This includes all future works of the Founder in the same field.',
    means: 'What you have not thought of yet is already theirs. You cannot train another AI of your own.',
    out: 'This is about one AI only: this one.',
    dad: '"Future works." So what you did not think of yet is already sold? Nobody buys the eggs and gets the hen.',
    then: 'You had another idea in March. A lawyer answered it.',
  },
  name: {
    line: 'The Buyer may show the work under its own name.',
    means: 'Nobody will know that it was you.',
    out: 'Wherever the work is shown, the name of the Founder is shown.',
    dad: 'I looked for your name on page two. It is not there. I gave you that name. Ask them to put it back.',
    then: 'It is in every phone now. They say that a team in the north made it.',
  },
  team: {
    line: 'This offer is for the Founder only.',
    means: '{people} built it with you. They get nothing. If you put them in, it costs you a tenth of the price.',
    out: 'Everybody who worked on it gets a part.',
    dad: 'It says the founder, only. And the ones who ate from your pot and worked at your table?',
    then: 'You called everybody together to tell them. {one} had brought drinks. They stayed closed.',
  },
  only: {
    line: 'Nobody else may use it, in any country.',
    means: 'Not a school, not a clinic, not your neighbour. Only them.',
    out: 'Others may use it too.',
    dad: '"Nobody else." So the hospital here must ask a company over there? For something from our street?',
    then: 'A clinic on your street asked if they could use it. You had to say no.',
  },
  once: {
    line: 'The Buyer pays once, and uses it without an end.',
    means: 'One payment. They earn with it for the rest of time, and you do not.',
    out: 'The Buyer pays {weekly} every week, as long as it is used.',
    dad: 'They pay once and use it for ever. When I rent a house, I do not pay once. Ask for every month, or every week.',
    then: 'They used it eleven billion times. You were paid for the first one.',
  },
  place: {
    line: 'The Founder works in the building of the Buyer.',
    means: 'The building is nine hours away, by plane. School, home and everybody here stay behind.',
    out: 'The Founder works from home.',
    dad: 'It says that you work in their building. It does not say where the building is. I looked. Your mother does not know yet.',
    then: 'You live on the fourteenth floor, and the window does not open. You know the price of the call home by heart.',
  },
  talk: {
    line: 'The Founder never speaks about the video of the Buyer.',
    means: 'They used your rhythm. With this line you may never say it.',
    out: 'The Buyer says in public whose rhythm it was.',
    dad: 'They pay you so that you keep quiet? Then what you know is worth more than what they pay.',
    then: 'A student asked you who was first, you or them. You looked at your shoes.',
  },
};
export const ON_PAPER = {
  sell: ['vest', 'all', 'name', 'team'],
  license: ['only', 'once'],
  join: ['place', 'all', 'team'],
};
// How they answer when you ask for something. yes and no: from friendly to nearly gone. bye: they had enough.
export const TALK = {
  yes: ['Fine. We take it out.', 'Our lawyer is not happy. But fine.', 'All right. This is the last thing.'],
  no: [
    'Not that one. We never take that one out.',
    'No. Please stop asking about that line.',
    'No. Do you want this, or not?',
  ],
  more: ['We found some more money.', 'We called somebody. They woke up, and said yes.', 'This is all we have.'],
  noMore: 'You asked for more already. This is the number.',
  rival: 'We know who else is writing to you. {lab}, yes? Fine. More.',
  found: 'Who told you that number? ... Fine.',
  bye: 'We wish you good luck. The offer is off the table.',
  longer: 'You did not answer, so our lawyer moved the date by one day. Only one day.',
  gone: 'The date passed. They do not write back.',
};
export const QUIET = 'No letter this week. The world looks at something else already. What you made is still yours.';

/* ---- what happens around it ---- */
export const DAD_HEARS =
  'A man at the barber says a company wants to buy your computer thing. Is there a paper? Send me the paper. All the pages.';
export const DAD_FOUND = 'I read it three times, with my glasses. {line} Tell them.';
export const KID = {
  text: 'Good evening. I am fourteen. At night I look at my phone and everybody is building the future. Then I put it down, and nothing is happening here. Is it true that you are from here?',
  says: {
    yes: [
      '"It is true. I am from here."',
      'I read your answer to my whole class. The teacher asked to see the phone. Then the teacher asked for your number.',
    ],
    give: [
      '"Take my recordings. Teach your own."',
      'It learns from my grandmother now. She talks all day, and it answers in the right moment. She thinks I pay it.',
    ],
  },
};
// A lab writes to one of your people. gone: when you did not treat them well, or never answered them.
export const POACH = {
  asks: '{lab} wrote to me. {pay} a month, and a computer that I may keep. I did not answer. I wanted to ask you first.',
  gone: 'I start at {lab} on Monday. I wanted you to hear it from me, and not on Social.',
  waited: 'I asked you, and I waited three days. I said yes to {lab}. It is not about the money.',
  helper:
    '{lab} gave me a job. On the first day they asked me what I know about your AI. I said: only that it had a bad night, and somebody stayed awake.',
  says: {
    go: ['"Go. You earned it."', 'You are the first person who ever said that to me. I will not forget it.'],
    stay: ['"Stay. I give you a part of it."', 'I already wrote them no. I only wanted to hear it.'],
    letter: [
      '"Can I see that letter?"',
      'Look at the bottom. Somebody forgot to take it out: "For the whole thing we can go up to {top}. Do not tell them." ... I stay, by the way.',
    ],
  },
};
export const COPY = {
  title: '{model} can feel the beat',
  text: 'We worked on this for years, with hundreds of people. Today {model} hears rhythm. This is our first demo, recorded in our lab this morning.',
  told: 'Play their demo. Now play your video. Now play their demo again.',
  under: 'I know this rhythm. Why do I know this rhythm?',
  does: {
    loud: [
      'Put your video next to theirs',
      'Same taps, same pauses. Mine is from day {day}. Theirs is from "this morning". You have ears.',
    ],
    quiet: [
      'Write to them, and to nobody else',
      'We should talk about this in private. A letter is on its way. A better one.',
    ],
    silent: ['Say nothing', 'You close the page. By evening, half of the comments thank {lab}.'],
  },
  sorry: {
    title: '{lab} says it was the wrong file',
    text: 'The demo is gone. "Somebody used a sound from the internet for a test," says the company. The sound had {n} taps. So does the video of {me}.',
  },
};

/* ---- the last evening ---- */
// The same room as on the first night, months later. feed: what is on the phone, [who: a lab, the press or a name, text].
export const FEED = {
  sell: x => [
    x.left('name')
      ? [x.lab, 'Our {model} now understands people. Not only what you say. How you say it. Made by our team.']
      : [x.lab, '{model} now understands people. The part that listens was made by {me}, in one room.'],
    ['press', 'They paid {price} for it. Nobody in that building has seen the street where it was made.'],
  ],
  license: x => [
    [x.lab, 'New in {model}: it hears how you say it. With the AI of {me}.'],
    ['press', 'Everybody expected a sale. Nobody expected {lab} to pay rent.'],
  ],
  join: x => [
    [
      x.lab,
      x.left('place')
        ? 'Say hello to {me}, who joined us this spring.'
        : 'Say hello to {me}, who works for us from a place that we had to look up.',
    ],
    ['press', 'Who taught {model} to listen? One new person, with one old laptop.'],
  ],
  free: () => [
    [
      'Dr Amina, from a clinic',
      'It hears when somebody says "no pain" and means pain. We use it every day. It cost us nothing.',
    ],
    ['press', 'The big labs had an answer for every price. They have no answer for free.'],
  ],
  own: () => [
    ['press', 'There are six big labs now. The sixth has {chairs} chairs, and one of them is broken.'],
    [null, '"We have worked on something similar for years." Our lawyers know this sentence is dangerous now.'],
  ],
};
// Your own words from long ago, when you wrote something on Social. Or this, when you did not.
export const OLD_POST = 'Somebody found this. Day {day}, before everything:';
export const NIGHT_AFTER = {
  when: 'One year later. Your room, late in the evening.',
  down: 'Put the phone down',
  quiet: ['A dog, somewhere.', 'The neighbour closes a door.', 'The fan turns.'],
  // Then you hear it, through the wall: your own rhythm. After it, what answers.
  hear: 'And then, through the wall:',
  child: 'A child laughs, and claps it back.',
  turn: {
    name: 'A voice from the phone next door: "Made by {lab}." The child does not care, and claps again.',
    sell: 'The child says your name, wrong. It is the best thing that you heard all year.',
    license: 'It answers, and somewhere {lab} pays for it.',
    join: 'You are only here for two weeks. You sit down on the floor, and you listen.',
    home: 'Tomorrow at nine you have a meeting with forty people. None of them can hear this.',
    free: 'It does not sound like yours any more. The child changed it. It is better now.',
    own: 'Your people send you numbers all day. Nobody ever sent you this one.',
  },
  // On the first night the last line was: Nothing is happening here.
  last: 'Something is happening here.',
  before: 'The first time you stood here, you said:',
  none: 'The first time you stood here, you said nothing.',
};

/* ---- how it ended, person by person ---- */
// x: { road, lab, price, left(clause): it stayed in the paper, m: marks, f: facts, school, people: [names], poach, kid, copy,
//   chairs, count: what Dad sent on the first day, vow }
const TITLES = {
  sell: x => (x.left('name') ? 'Somebody else\u2019s name' : 'Sold, with your name on it'),
  license: x => (x.left('only') ? 'Yours, behind their door' : 'Still yours'),
  join: x => (x.left('place') ? 'The fourteenth floor' : 'A desk at home'),
  free: () => 'It belongs to everybody',
  own: () => 'The sixth lab',
};
const KEVIN = {
  sell: x =>
    x.m.kevin === 'partner'
      ? 'He had ten percent. He bought his mother a fridge. Then a bigger one, because of her face.'
      : 'He helped you count the zeros. Twice. Then he asked if you still want the other half of the bread.',
  license: () => 'He checks every week if they paid. He was never this serious about anything.',
  join: x =>
    x.left('place')
      ? 'He writes to you every day at lunch, his lunch. He has your key, and he waters a plant that you never had.'
      : 'He sits next to you in your meetings, where the camera cannot see him, and makes faces.',
  free: () =>
    '"You gave it away," he said. Then for a long time nothing. Then: "I would have done it too. After a week of crying."',
  own: () => 'His card says "second person". He printed five hundred of them.',
};
const DAD = {
  // On the first morning he sent you the school fees with the words: Count it.
  sell: '{count} arrived on his phone, as much as he sent you on your first morning, and the same two words: "Count it." He called after one minute. For a while he only breathed. Then he said: "It is complete."',
  license:
    'He reads the contract on Sundays, like a newspaper. "They pay, and it stays yours. Who taught you that?" He knows who.',
  join: 'At the airport he gave you an envelope, and said not to open it in front of people. {count}. On it, in his writing: "School fees."',
  home: 'He tells the men at work that you have a job. With a contract. He has the contract with him.',
  free: 'He asked what you earned with it. Nothing, you said. He thought about it for a week. Then: "The road in front of our house was free too. Somebody built it."',
  own: 'He came to see it. He did not look at the computers. He counted the chairs. "{chairs}," he said. "So {chairs} families." And he sat down on the broken one.',
  cold: 'He heard it on the radio. He told Mum to tell you that it is good. She says he turned the radio up.',
};
const people = x => {
  const [one, two] = x.people;
  if (!one) return 'You did it alone. When somebody asks how many people worked on it, you still look behind you.';
  const names = two ? `${one} and ${two}` : one;
  if (x.road === 'free') return `${names} put the last file online with you. Nobody pressed the button alone.`;
  if (x.road === 'own') return `${names} came on the first day, before the chairs did.`;
  if (x.road === 'license')
    return `${names} still work${two ? '' : 's'} with you. When the money comes, you eat together.`;
  if (x.left('team'))
    return `${names} do${two ? '' : 'es'} not come by any more. ${one} still writes to you on your birthday.`;
  return `When you told ${names} what their part was, there was no shouting. ${one} asked for a chair.`;
};
const poach = ({ name, state, lab }) => [
  name,
  {
    go: `Runs a small team at ${lab} now. In the interview they asked for a role model. The answer was not somebody famous.`,
    stay: `Said no to ${lab}, and has a part of this. The letter from them hangs in the toilet.`,
    letter: 'Found one line at the bottom of a letter. You two still laugh about "Do not tell them."',
    gone: `Works at ${lab}. You met once, at an airport. You both looked at your phones.`,
  }[state],
];
const school = x =>
  !x.school
    ? 'They have your photo at the gate now, between two ministers. You owe them nothing, and they owe you a semester.'
    : x.f.grade >= 10
      ? 'One slide of the first lecture is about your AI. You sat in the third row. There was a mistake on the slide, and you said nothing.'
      : 'Your lecturer shows your AI in the first week. Then you get your paper back. You must write it again.';
const kid = {
  yes: 'Wrote again. "I put my phone down, and I built something." It is a small thing. It works.',
  give: 'Built the next one, with your recordings and a grandmother. It hears things that yours does not.',
  '': 'You never answered. The child built something all the same. At the top stands: "for the people who do not answer".',
};
const LAST = {
  sell: 'Money can be counted, so you counted it. The rest you hear through the wall.',
  license: 'They have the buildings. You have the key.',
  join: 'They wanted somebody who hears what they do not. Now you must not become like them.',
  free: 'You cannot buy it, and you cannot stop it. That was the idea.',
  own: 'Tomorrow somebody will show a video, somewhere, in a small room. You already know what you will write to them. Not an offer.',
};
export function endingOf(x, fill) {
  const { m, road, left } = x,
    traps = left.all.map(id => CLAUSES[id].then),
    warm = proud(m) || x.f.trust >= 55 || m.day === 'dad',
    lines = [
      ...(x.lab
        ? [
            [
              'The paper',
              traps.join(' ') ||
                'You read every line, and they took out every line you did not like. New lawyers at the lab learn your name first.',
            ],
          ]
        : []),
      ...(m.kevin
        ? [
            [
              'Kevin',
              loyal(m)
                ? KEVIN[road](x)
                : 'He saw you on the screen of a bar. "I know that one," he told everybody. Then he paid, and went home.',
            ],
          ]
        : []),
      ...(x.people.length || !['partner', 'back'].includes(m.kevin) ? [['Your people', people(x)]] : []),
      ...(x.poach ? [poach(x.poach)] : []),
      ...(x.parents ? [['Dad', warm ? DAD[road === 'join' && !left('place') ? 'home' : road] : DAD.cold]] : []),
      ...(x.parents ? [['School', school(x)]] : []),
      ...(x.kid === null ? [] : [['Somebody who is fourteen', kid[x.kid]]]),
    ];
  return { title: TITLES[road](x), lines: lines.map(([who, text]) => [who, fill(text)]), last: LAST[road] };
}

/* ---- the days after ---- */
// What the world does with it. Posts of builders, one every few days. {app}, {place} and {n} are filled in.
export const AFTER = {
  sell: x =>
    x.left('name')
      ? {
          title: '{model} understands people',
          text: 'Years of work by our team in the north. We are very proud of us.',
        }
      : {
          title: '{model} understands people',
          text: 'The part that listens is by {me}. Yes, one person. Yes, we also asked.',
        },
  license: () => ({
    title: '{model} can hear you now',
    text: 'With the AI of {me}, who wrote half of our contract and all of the good half.',
  }),
  join: () => ({
    title: 'Welcome, {me}',
    text: 'First day, first question from our new colleague: "Who uses this when the light goes?" We have a team for that now.',
  }),
};
export const BUILT = [
  'I put the AI of {me} into {app}. It heard that a customer was angry before the customer knew it.',
  'Thank you {me}. In {place} it tells my deaf brother when somebody jokes.',
  'It could not clap like we do in {place}. So I taught it. Took me {n} evenings.',
  'Our choir in {place} practises with it now. It is the only one that comes on time.',
  'I am from {place}, I am nobody, and I changed one line in the AI of {me}. They took my line.',
  'My grandfather in {place} talks to it. It waits until he finds the word. We never do.',
];
