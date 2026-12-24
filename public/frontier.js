// The frontier: AI in the news, what it still cannot do, and the people who show it to you. The labs and their models
// are invented. What they cannot do is close to real life. Only words live here, the numbers are under frontier in balance.json.
import { L } from './moments.js';

// at: the name on Social. model and from: the newest model at the start of a game, it gets a higher number later.
export const LABS = {
  openaye: { lab: 'OpenAye', at: 'OpenAye', model: 'ChatGTP', from: 6, color: '#10a37f' },
  anthropos: { lab: 'Anthropos', at: 'AnthroposAI', model: 'Claudine', from: 5, color: '#d97757' },
  googol: { lab: 'Googol', at: 'GoogolDeepMine', model: 'Geminus', from: 4, color: '#4285f4' },
  mega: { lab: 'Mega', at: 'AIatMega', model: 'Lama', from: 5, color: '#0668e1' },
  deepseeker: { lab: 'DeepSeeker', at: 'deepseeker_ai', model: 'DeepSeeker V', from: 4, color: '#4d6bfe' },
};
// Who writes the news that is not from a lab.
export const PRESS = { name: 'Tech This Hour', at: 'TechThisHour', color: '#22303a' };

// The first night. {lab} and {model} are filled in, as in the news below.
export const NIGHT = {
  // [when, who: a lab or the press, what]
  feed: [
    ['2m', 'openaye', 'Meet {model}. It writes a whole film in one minute.'],
    ['9m', 'press', 'A lab in the north spends 40 billion on one building full of computers.'],
    ['14m', 'press', 'A student of nineteen sells her AI company. She says it took four months.'],
    ['21m', 'anthropos', '{model} passed the exam for doctors, for lawyers and for pilots. On the same day.'],
    ['26m', 'googol', 'The world will never be the same. Good night.'],
  ],
  down: 'Put the phone down',
  quiet: ['A dog, somewhere.', 'The neighbour closes a door.', 'The fan turns.', 'Nothing is happening here.'],
  ask: 'You look at the dark screen. What do you say to yourself?',
  // [id, what you say, what follows]
  says: [
    [
      'first',
      '"Somebody has to be the first from here."',
      'You say it out loud. It sounds less strange than you thought.',
    ],
    [
      'show',
      '"They will all see."',
      'You think of the names of everybody who laughed. It is a good list. You keep it.',
    ],
    [
      'small',
      '"What can one person even do?"',
      'It is an honest question. So you leave it open, and you do not sleep for a while.',
    ],
  ],
  after: 'From now on, you look at things in another way.',
};

// What to crack. can: what the best AI does today. idea: what you believe. asks: what you try on it, [you, the AI].
// no: what you see then. The first and the last one have their place, the others come in any order.
export const CRACKS = {
  rhythm: {
    name: 'Rhythm',
    can: 'It writes down every word of a song. It does not know when to clap.',
    idea: 'What if an AI could feel the beat, and not only read the words?',
    asks: [], // you tap it yourself, see ui/frontier.js
    no: 'It counted. It did not hear a rhythm.',
  },
  feeling: {
    name: 'The feeling in a voice',
    can: 'It hears what you say. It does not hear how you say it.',
    idea: 'What if an AI could hear that "I am fine" is not true?',
    asks: [
      ['(very quietly) I am fine.', 'Great! I am happy to hear that you are fine.'],
      [
        '(laughing so hard you cannot breathe) Stop, stop, I am dying!',
        'If you are in danger, call for help right now.',
      ],
      ['(like Mum when she is NOT happy) Well done.', 'Thank you! I am glad that you liked it.'],
    ],
    no: 'Every word was right, and it missed everything.',
  },
  tongues: {
    name: 'The languages of home',
    can: 'It speaks ninety languages. Not one of them is the one of your grandmother.',
    idea: 'What if an AI could talk with the people who never write anything down?',
    asks: [
      ['How far? You don chop?', 'The distance is not given. "Don Chop" may be a person.'],
      ['I di come now now.', 'You wrote "now" twice. Do you mean now?'],
      [
        'Tell my grandmother that I arrived. In her language.',
        'I do not have enough data for this language. Shall I use English?',
      ],
    ],
    no: 'It is not stupid. Nobody ever taught it your people.',
  },
  crops: {
    name: 'The sick leaf',
    can: 'It knows sick plants from clean photos in a laboratory. In a real field it guesses.',
    idea: 'What if a farmer could show a leaf to a cheap phone and get the truth?',
    asks: [
      ['(a cassava leaf, in the wind, half in the shade)', 'This is a lovely green hand.'],
      ['(the same leaf, closer, with mud on it)', 'The plant has a brown disease. Or it is mud.'],
      ['Will I lose the field?', 'Please ask an expert near you.'],
    ],
    no: 'The nearest expert is six hours away, and the rain comes tomorrow.',
  },
  doubt: {
    name: 'Knowing when it is wrong',
    can: 'It answers everything with the same calm voice. Also when it has no idea.',
    idea: 'What if an AI could say "I do not know", and mean it?',
    asks: [
      ['Who won the football match in my street yesterday?', 'The home team won 2 to 1, after a strong second half.'],
      ['Are you sure?', 'Yes. It was a well earned victory.'],
      ['There was no match.', 'You are right, I am sorry! There was no match. It ended 2 to 1.'],
    ],
    no: 'It was never unsure for one second. That is the problem.',
  },
  learn: {
    name: 'Learning on the job',
    can: 'It learned everything once, long ago. What you teach it today is gone tomorrow.',
    idea: 'What if an AI got better at its work every day, like any apprentice?',
    asks: [
      [
        'In this shop we give the change first, then the goods. Remember it.',
        'Of course! I will always remember that.',
      ],
      ['(the next morning) What do we give first?', 'First the goods, and then the change.'],
      ['I told you yesterday.', 'I am sorry! I have no memory of yesterday.'],
    ],
    no: 'An apprentice like that would not last until lunch.',
  },
  ideas: {
    name: 'An idea of its own',
    can: 'It has read everything that people ever thought. It has not had one thought that surprised them.',
    idea: 'What if an AI could ask a question that nobody asked before?',
    asks: [
      ['Tell me something that nobody knows yet.', 'Did you know that honey never goes bad?'],
      ['Everybody knows that.', 'You are right! Here is a new one: octopuses have three hearts.'],
      ['Ask me a question that nobody ever asked.', 'What is the meaning of life?'],
    ],
    no: 'It gives you the best of yesterday. You wanted tomorrow.',
  },
};

const NDI = { who: 'Mr Ndi', job: 'Your lecturer', look: L(0x5b6b74, 'short', { glasses: 0x22303a, top: 'shirt' }) },
  KEVIN = { who: 'Kevin', job: 'Your best friend', customer: 'kevin' },
  ROSE = { who: 'Tantine Rose', job: 'Your neighbour', customer: 'rose' },
  GRACE = { who: 'Grace', job: 'Your cousin', customer: 'grace' },
  DAD = { who: 'Dad', look: 'dad' },
  MUM = { who: 'Mum', job: 'On the phone', phone: 1 };

// What gives you each idea. One of them is drawn for every game, and they are written like the scenes in chapters.js.
// school: only if you go to school.
export const SPARKS = {
  rhythm: [
    {
      id: 'f-bench',
      school: 1,
      who: 'Steve',
      job: 'From the back of the class',
      look: L(0x13807b, 'fade'),
      text: 'You hear it? (He drums on the wood with two fingers and a pen, and three people start to move.) I sent this to that big AI and asked for a song on top. It told me that somebody is at the door.',
      choices: [
        {
          label: 'Drum with him',
          hint: 'You lose the beat, and find it again',
          fx: { fun: 14, energy: -4 },
          text: 'You are bad at it. Then, for four seconds, you are not. A machine has never felt those four seconds.',
        },
        {
          label: '"Do it again, slowly"',
          hint: 'You want to understand it',
          fx: { points: 6 },
          text: 'You write it down as dots. The same dots, and still they do not move when you read them. Something is missing between them.',
        },
        {
          label: '"Record it for me"',
          hint: 'You never know',
          fx: { friends: 4 },
          text: 'He records three minutes and adds his name at the end, twice. "For when you are famous."',
        },
      ],
    },
    {
      id: 'f-moto',
      who: 'Bernard',
      job: 'Rides a moto taxi',
      look: L(0xffc83d, 'short'),
      text: 'My engine is sick. Not the noise, the RHYTHM. Listen: tak-tak-ta, tak-tak-ta. It must be tak-tak-tak-ta. My nephew asked the AI on his phone. It said: "This is a motorcycle."',
      choices: [
        {
          label: 'Listen with your ear on the seat',
          hint: 'Your shirt will not survive',
          fx: { fun: 8, energy: -4 },
          text: 'You hear nothing. He moves your head two centimetres. Then you hear it, and you cannot stop hearing it.',
        },
        {
          label: '"How did you learn that?"',
          hint: 'He likes to tell it',
          fx: { company: 12 },
          text: '"Eleven years between my knees." No book. No words. Eleven years of a beat.',
        },
        {
          label: 'Film the engine',
          hint: 'Sick now, healthy later',
          fx: { points: 6 },
          text: 'You keep both sounds. In the evening you play them one after the other until your neighbour knocks on the wall.',
        },
      ],
    },
    {
      id: 'f-drums',
      who: 'Pa Ambe',
      job: 'Leads the drummers',
      look: L(0x7a3b2a, 'short', { hair: 0x9a9a9a, top: 'shirt' }),
      text: 'We play for a burial on Saturday. A young man came with a machine that "knows all music". We played. It wrote: "Drum. Drum. Drum." My child, in those drums we told the whole life of a man.',
      choices: [
        {
          label: '"What did the drums say?"',
          hint: 'Take your time',
          fx: { company: 14, energy: -5 },
          text: 'He plays it on his knee. Here he is young. Here he is in love. Here the fast part, his debts. You laugh, and then you do not.',
        },
        {
          label: 'Ask if you may record on Saturday',
          hint: 'With respect',
          fx: { school: 5 },
          text: '"You asked first," he says. "So you may." He says it as if it does not happen often.',
        },
        {
          label: '"A machine will never get that"',
          hint: 'Is it true?',
          fx: { fun: 6 },
          text: 'He looks at you for a long time. "They told me that you are good with machines," he says. "Is that all?"',
        },
      ],
    },
    {
      id: 'f-humming',
      who: 'Little Emile',
      job: 'Seven years old, sells groundnuts',
      look: L(0xe8492f, 'short', { size: 0.72 }),
      text: 'Mm-mm-MM-mm, mm-MM... You know this one? It is in my head since Sunday. I hummed it to the phone of my brother. It says: "I did not understand. Please use words." It HAS no words!',
      choices: [
        {
          label: 'Hum it back to him',
          hint: 'People are looking',
          fx: { fun: 14 },
          text: 'Two notes, and you both know it. A child of seven and you, from two notes. And the biggest computer in the world wants words.',
        },
        {
          label: 'Buy groundnuts and listen',
          need: 500,
          hint: '500 FCFA',
          fx: { cash: -500, food: 12 },
          text: 'He hums it eleven times. Each time a bit different, and each time the same song. How do you know that it is the same?',
        },
        {
          label: 'Hum it into your own phone',
          hint: 'To be sure',
          fx: { points: 6 },
          text: '"Did you mean: hmm?" the phone asks. Emile laughs so much that he drops the groundnuts.',
        },
      ],
    },
    {
      id: 'f-choir',
      ...ROSE,
      text: 'My choir sings without a book and without a teacher. Forty people. When one is late, all forty wait for her, and nobody gives a sign. Kevin says his AI can lead us. It counted: one, two, three, four. We nearly fell over.',
      choices: [
        {
          label: 'Go and hear the choir',
          hint: 'It takes longer than she says',
          fx: { company: 18, energy: -8 },
          text: 'You watch their feet. Nobody counts. The beat is not in the numbers, it is between the people.',
        },
        {
          label: '"How do you know when to start?"',
          hint: 'She must think about it',
          fx: { points: 6 },
          text: '"We breathe," she says in the end. And then: "Write that down, you with your computer." So you do.',
        },
        {
          label: 'Clap for her, badly',
          hint: 'For peace in the house',
          fx: { fun: 10 },
          text: '"No," she says, and takes your hands, and claps with them. It is not a lesson. It is a repair.',
        },
      ],
    },
  ],
  feeling: [
    {
      id: 'f-mumvoice',
      ...MUM,
      text: 'My child. How are you? Good. Good. We are fine here. Everything is fine. Your father is fine. Did you eat?',
      choices: [
        {
          label: '"Mum. What is wrong?"',
          hint: 'Three times "fine" is not fine',
          fx: { company: 14 },
          text: 'It is quiet. "How do you know?" she asks. It was not a word. It was one small stop before "fine".',
        },
        {
          label: '"I am fine too"',
          hint: 'You also know how to do it',
          fx: { company: -4 },
          text: '"Hm," says Mum. She heard it at once. Of course she did.',
        },
        {
          label: 'Stay on the line, say nothing',
          hint: 'Sometimes it helps',
          fx: { company: 10, energy: -3 },
          text: 'After a while she tells you. It is the roof, and it is not so bad. You heard it before she said it. How?',
        },
      ],
    },
    {
      id: 'f-helpline',
      who: 'Mireille',
      job: 'Answers phones for a clinic',
      look: L(0x3b62c4, 'locs'),
      text: 'They gave us an AI to answer the calls. Yesterday a man rang and said "it is nothing, only my chest". It gave him an appointment for Thursday. I heard the recording. I heard it in ONE second.',
      choices: [
        {
          label: '"What did you hear?"',
          hint: 'She needs to tell somebody',
          fx: { company: 10 },
          text: '"Fear," she says. She had sent a moto at once, and he is alive. "It wrote down every word. Every word was right."',
        },
        {
          label: '"Is he all right?"',
          hint: 'First things first',
          fx: { company: 12 },
          text: 'He is. He brought her plantains. You both think of all the clinics that have no Mireille.',
        },
        {
          label: '"Which words did he use?"',
          hint: 'You look for the mistake',
          fx: { points: 6 },
          text: 'You go through them one by one. There is no mistake in the words. So it is not in the words.',
        },
      ],
    },
  ],
  tongues: [
    {
      id: 'f-grandma',
      who: 'Mama Lum',
      job: 'The grandmother of Kevin',
      look: L(0x8a4fbf, 'bun', { hair: 0x9a9a9a }),
      text: '(She says something long and beautiful to your phone. The phone says: "Sorry, I did not catch that." She says it again, louder. "Sorry." She turns to you.) Is it deaf, or am I nobody?',
      choices: [
        {
          label: '"It is deaf, Mama"',
          hint: 'The truth, more or less',
          fx: { company: 12 },
          text: '"Then repair it," she says, and gives you back the phone. That is all. She has decided.',
        },
        {
          label: 'Ask her what she said',
          hint: 'Sit down first',
          fx: { fun: 8, energy: -4 },
          text: 'It was the story of the river. She has nobody left who knows all of it. You realise that you just heard half of a library.',
        },
        {
          label: 'Try in English for her',
          hint: 'It will work',
          fx: { company: -4 },
          text: 'It works at once. She nods politely, like in the house of strangers.',
        },
      ],
    },
    {
      id: 'f-market',
      who: 'Honorine',
      job: 'Sells dried fish',
      look: L(0xd6336c, 'bun'),
      text: 'This telephone writes my accounts if I talk to it, they said. So I talk. "Two basin njanga, five-five." You know what it wrote? "To bass in, Jenga, high five." I sold NOTHING to anybody called Jenga!',
      choices: [
        {
          label: 'Laugh with her',
          hint: 'It is really funny',
          fx: { fun: 14 },
          text: 'The whole row of women wants to try it. It gets worse each time. Then one says: "So it is not made for us," and nobody laughs.',
        },
        {
          label: 'Write her accounts yourself',
          hint: 'One long column',
          fx: { company: 8, energy: -6, school: 3 },
          text: 'You write for half an hour as she talks. She speaks three languages in one sentence, and she never makes a mistake.',
        },
        {
          label: '"Say it more slowly"',
          hint: 'To the phone',
          fx: { fun: -3 },
          text: '"More slowly?" she says. "The fish will be old."',
        },
      ],
    },
  ],
  crops: [
    {
      id: 'f-uncle',
      who: 'Uncle Fon',
      job: 'Has a farm two hours from here',
      look: L(0x1f9d55, 'fade', { top: 'shirt' }),
      text: 'Look at this leaf. White lines, you see? I sent a photo to the famous AI. It says my cassava is "healthy and beautiful". My neighbour had the same lines. In a month he had no field.',
      choices: [
        {
          label: 'Take photos of all his leaves',
          hint: 'He has brought a full bag',
          fx: { points: 6, energy: -5 },
          text: 'Forty leaves on your floor. After the twentieth, you see it before he says it. After the fortieth, you see it too soon.',
        },
        {
          label: '"How do you see it?"',
          hint: 'His whole life in one answer',
          fx: { company: 10 },
          text: '"It is tired in the wrong place," he says. You look, and look, and suddenly you see a tired leaf.',
        },
        {
          label: 'Give him money for the medicine',
          need: 5000,
          hint: '5,000 FCFA',
          fx: { cash: -5000, company: 14 },
          text: 'He folds it into his shirt. "This helps me," he says. "But who helps the next one?"',
        },
      ],
    },
    {
      id: 'f-coop',
      who: 'Madame Sih',
      job: 'Speaks for ninety farmers',
      look: L(0xe89a12, 'bob', { top: 'blazer' }),
      text: 'A company sold us an app that knows every sick plant. In their photos the leaves lie on white paper. My farmers do not have white paper. They have wind, and children, and one phone for eleven families.',
      choices: [
        {
          label: '"Show me the phone"',
          hint: 'The real one',
          fx: { points: 6 },
          text: 'The screen is broken in the corner where the button is. So this is what it must work on. Not in a laboratory. Here.',
        },
        {
          label: '"What would you pay?"',
          hint: 'Business is business',
          fx: { hype: 4 },
          text: '"For the truth? A lot," she says. "We already pay for the other thing."',
        },
        {
          label: 'Call the company with her',
          hint: 'They will be polite',
          fx: { fun: -4, company: 10 },
          text: 'They are very polite. They suggest white paper.',
        },
      ],
    },
  ],
  doubt: [
    {
      id: 'f-homework',
      school: 1,
      ...NDI,
      text: 'Eleven students gave me the same homework, with the same book in it, by the same famous professor. A beautiful book. It does not exist. The machine made it up, and it did not even blush.',
      choices: [
        {
          label: '"I was not one of them"',
          hint: 'You hope he believes it',
          fx: { grade: 0.2 },
          text: '"I know," he says. "Yours had mistakes in it. Honest ones." You decide that it is a compliment.',
        },
        {
          label: '"Why does it not say that it does not know?"',
          hint: 'A real question',
          fx: { grade: 0.3, points: 4 },
          text: 'He takes off his glasses. "Because nobody ever gave it a mark for saying so," he says. He looks surprised at his own answer.',
        },
        {
          label: 'Look for the book, just in case',
          hint: 'It had such a good title',
          fx: { energy: -5, fun: 4 },
          text: 'You look for an hour. You find two other books that do not exist either.',
        },
      ],
    },
    {
      id: 'f-pharmacy',
      who: 'Pauline',
      job: 'Works at a pharmacy',
      look: L(0xf4efe6, 'bun', { top: 'shirt' }),
      text: 'A father came in with a paper. The AI told him how much to give his baby. It said it so nicely, with a list and everything. It was ten times too much. TEN. And at the bottom: "I hope this helps!"',
      choices: [
        {
          label: '"Did you stop him?"',
          hint: 'You need to know',
          fx: { company: 10 },
          text: 'She did. Her hands still shake a little. "I also do not know everything," she says. "But I know WHEN I do not know."',
        },
        {
          label: 'Ask for the paper',
          hint: 'You want to see it',
          fx: { points: 6 },
          text: 'You read it twice. There is no place where it sounds less sure. Not one word. That is what is wrong with it.',
        },
        {
          label: '"People should not ask a machine"',
          hint: 'Easy to say',
          fx: { fun: -2 },
          text: '"It was three in the morning," she says. "Who else was awake?"',
        },
      ],
    },
  ],
  learn: [
    {
      id: 'f-tailor',
      who: 'Master Issa',
      job: 'A tailor with five apprentices',
      look: L(0x3b62c4, 'fade', { top: 'shirt' }),
      text: 'My smallest apprentice cut a sleeve wrong on Monday. On Tuesday less wrong. Today I cannot see the difference with mine. The AI of my customer makes the same mistake since JANUARY, and every day it says sorry.',
      choices: [
        {
          label: 'Watch the apprentice work',
          hint: 'He pretends not to see you',
          fx: { fun: 8 },
          text: 'He looks at his old mistake before each cut. He has pinned it on the wall. Nobody told him to do that.',
        },
        {
          label: '"What do you do when he is wrong?"',
          hint: 'The method',
          fx: { points: 6 },
          text: '"I say nothing. I put my sleeve next to his sleeve." You write it down. It may be the best thing you wrote this year.',
        },
        {
          label: 'Let him repair your jacket',
          need: 2000,
          hint: '2,000 FCFA',
          fx: { cash: -2000, company: 10 },
          text: 'It is perfect. Inside, where nobody looks, he has sewn the date. He counts his days.',
        },
      ],
    },
    {
      id: 'f-newjob',
      ...GRACE,
      text: 'Day nine at the new job. On day one I gave a customer the wrong parcel. I will never, ever do that again, I still dream about it. The AI next to me did it on day one too. And today. Twice.',
      choices: [
        {
          label: '"So you are better than a machine"',
          hint: 'She will tell everybody',
          fx: { company: 12 },
          text: '"At being ashamed," she says. You laugh. Then you both think about that for a moment.',
        },
        {
          label: '"Can nobody teach it?"',
          hint: 'There must be a way',
          fx: { points: 6 },
          text: '"They send it back to the factory once a year," she says. Once a year. She learned it before lunch.',
        },
        {
          label: 'Bring her something to eat',
          need: 1500,
          hint: '1,500 FCFA',
          fx: { cash: -1500, company: 14 },
          text: 'You eat behind the counter. She shows you nine days of small notes. The last page is almost empty. That is what learning looks like.',
        },
      ],
    },
  ],
  ideas: [
    {
      id: 'f-child',
      who: 'Little Emile',
      job: 'Seven years old, with a question',
      look: L(0xe8492f, 'short', { size: 0.72 }),
      text: 'If I close my eyes, does the dark come from outside or from me? (He waits.) I asked the AI. It told me about the eye, with a drawing. I did not ask about the EYE.',
      choices: [
        {
          label: '"I do not know"',
          hint: 'It is the truth',
          fx: { fun: 8, company: 8 },
          text: 'He is very happy with that. "Nobody knows," he says, and runs off to tell everybody.',
        },
        {
          label: '"Where did you get that question?"',
          hint: 'You want to know',
          fx: { points: 6 },
          text: '"It came," he says. You go home and look at your computer. Nothing ever just comes to it.',
        },
        {
          label: 'Close your eyes and try',
          hint: 'Right here in the street',
          fx: { fun: 14 },
          text: 'You stand there with your eyes closed, both of you. After a minute you honestly cannot say.',
        },
      ],
    },
    {
      id: 'f-letter',
      who: 'Professor Achu',
      job: 'Stopped teaching long ago',
      look: L(0x22303a, 'none', { glasses: 0x22303a, top: 'blazer', beard: true }),
      text: 'I had one idea in my life. One. I was washing a pot. For thirty years people build on it. This machine has read all my books, and it writes a hundred pages in a minute. I asked it what comes AFTER my idea. It gave me my idea.',
      choices: [
        {
          label: '"What did it feel like?"',
          hint: 'The pot, the idea',
          fx: { company: 10, school: 4 },
          text: '"Like a mistake," he says. "I was sure that I had made a mistake. I still have the pot."',
        },
        {
          label: '"Could a machine ever do it?"',
          hint: 'He may laugh',
          fx: { points: 8 },
          text: 'He does not laugh. "Not one that wants to be right," he says. You think about that all the way home.',
        },
        {
          label: '"I would like to try"',
          hint: 'You said it before you thought',
          fx: { hype: 5, energy: -4 },
          text: 'He looks at your shoes, your bag, your old laptop. "Good," he says. "I had less."',
        },
      ],
    },
  ],
};

// Other scenes around it, on some days without an idea. when(m, f, own): m and f as in chapters.js, own is what machines you have.
const has = own => Object.values(own.own).some(n => n > 0),
  hasServer = own => own.own.slate > 0 || own.own.monolith > 0;
export const SCENES = [
  {
    id: 'f-ndi-paper',
    ...NDI,
    when: (m, f) => f.school,
    text: 'You ask strange questions lately. Good ones. The university has a machine room in the cellar. Nobody has opened it for two years, because nobody asked. (He holds a key.) I say this once.',
    choices: [
      {
        label: 'Take the key',
        hint: 'It means more work',
        fx: { grade: 0.3, school: 8, energy: -8 },
        text: 'It is hot, and it smells of dust, and one green light is still blinking. It has been waiting for two years.',
      },
      {
        label: '"May I bring my friends?"',
        hint: 'They will love you for it',
        fx: { friends: 6, school: 5 },
        text: '"May you clean it first?" he answers. You all clean it. Somebody finds a sandwich from another time.',
      },
      {
        label: '"I have no time, sir"',
        hint: 'Your startup needs you',
        fx: { points: 8 },
        text: 'He puts the key back in his pocket, slowly. "It is still here on Monday," he says.',
      },
    ],
  },
  {
    id: 'f-dad-meter',
    ...DAD,
    job: 'He is holding a piece of paper',
    when: (m, f, own) => has(own),
    text: 'I passed by your landlord. He showed me the paper from the electricity. He asked me if my child opened a welding shop. So. What are you welding?',
    choices: [
      {
        label: 'Show him the machines',
        hint: 'He wants to see, not to hear',
        fx: { trust: 6 },
        text: 'He stands in front of the lights with his hands behind his back. He asks what each one costs. Then he asks which one is the brain. He asks good questions.',
      },
      {
        label: '"They earn money while I sleep"',
        hint: 'Have you got the numbers?',
        fx: { trust: 4, energy: -2 },
        text: '"Write it down," he says. In, out, what is left. He checks your sums with his own pen, and he keeps the paper.',
      },
      {
        label: '"I am training a computer, Dad"',
        hint: 'It is not easy to explain',
        fx: { trust: -2, fun: 6 },
        text: '"To do what?" You explain for ten minutes. "So it goes to school," he says. "And who pays the fees?" You have no answer to that.',
      },
    ],
  },
  {
    id: 'f-kevin-night',
    ...KEVIN,
    when: (m, f, own) => has(own) && m.kevin !== 'cold',
    text: 'I came for five minutes and I am looking at your machine for an hour. It is like a fire, you know? You cannot stop. Give me one for my own work. Only the nights. I will bring you bread.',
    choices: [
      {
        label: '"Take the nights"',
        hint: 'A bit less for you',
        fx: { cash: -3000, company: 18, food: 8 },
        text: 'He does bring bread. He also brings a chair, and after a while it is simply his chair.',
      },
      {
        label: '"Half of what you earn"',
        hint: 'Friends, and business',
        fx: { cash: 8000, company: -2 },
        text: '"Vidya takes less," he says. But he pays, and he writes PAID on the wall with chalk.',
      },
      {
        label: 'Sit down and watch with him',
        hint: 'It is like a fire',
        fx: { fun: 16, energy: -4 },
        text: 'You talk about what you will do when it works. At some point you both stop saying "if".',
      },
    ],
  },
  {
    id: 'f-guard',
    who: 'The night guard',
    job: 'Of the whole street',
    look: L(0x2a2f3a, 'fade', { beard: true }),
    when: (m, f, own) => hasServer(own),
    text: 'Boss. Your window is blue all night. People ask me things. One says it is a film. One says it is a church. What must I tell them?',
    choices: [
      {
        label: '"Tell them it is a computer that learns"',
        hint: 'It will go round the town',
        fx: { hype: 6 },
        text: 'He tells it in his own way. By Friday you have a school for robots, and two mothers ask about the price.',
      },
      {
        label: '"Tell them nothing, and take this"',
        need: 5000,
        hint: '5,000 FCFA',
        fx: { cash: -5000, energy: 6 },
        text: 'From that night his chair stands in front of your door. You sleep better than you have for weeks.',
      },
      {
        label: '"Come and see it"',
        hint: 'He has never been inside',
        fx: { company: 14 },
        text: 'He holds his hand near the lights as you do with a horse. "It is warm," he says. "So it is alive." You do not correct him.',
      },
    ],
  },
  {
    id: 'f-laugh',
    who: 'Boris',
    job: 'Studied abroad for one year',
    look: L(0xf4efe6, 'fade', { glasses: 0x22303a, top: 'blazer' }),
    text: 'You? AI? From HERE? My friend, they burn more money before breakfast than this whole street in a hundred years. Make a nice little app on top of theirs. Everybody does it. Be realistic.',
    choices: [
      {
        label: '"Maybe you are right"',
        hint: 'He half is',
        fx: { energy: 6, fun: -6 },
        text: 'He pats you on the shoulder. Tonight you cannot stop thinking about the other half.',
      },
      {
        label: '"They do not have what I have"',
        hint: 'What do you have?',
        fx: { points: 8, fun: 6 },
        text: '"And what is that?" You look down the street. The noise, the voices, all of it. You say nothing. Why would you tell him?',
      },
      {
        label: 'Say nothing and write his name down',
        hint: 'A list is a list',
        fx: { hype: 3 },
        text: 'Boris, with a B. You will send him an invitation one day. In the second row.',
      },
    ],
  },
  {
    id: 'f-girl',
    who: 'Ngozi',
    job: 'Twelve years old, first in her class',
    look: L(0xe89a12, 'afro', { size: 0.84 }),
    when: (m, f) => f.launched,
    text: 'Are you the one with the computer? My teacher says that people from here use things, and people from there make things. I told her about you. Now I need you to be true.',
    choices: [
      {
        label: 'Show her what you make',
        hint: 'She has a lot of questions',
        fx: { company: 14, energy: -5 },
        text: 'She asks nineteen questions and breaks one thing. When she leaves, she walks differently.',
      },
      {
        label: 'Give her your old book',
        hint: 'It has your notes in it',
        fx: { school: 4, company: 8 },
        text: 'She smells the paper, and opens it in the middle. "You made a mistake here," she says. She is right.',
      },
      {
        label: '"Come back when it is finished"',
        hint: 'It is not ready yet',
        fx: { points: 6 },
        text: '"When?" she asks. You say a date. You have never been so afraid of a date.',
      },
    ],
  },
];

// A lab shows a new model. {n} is how much better it is, in percent.
export const RELEASES = [
  'Today we launch {model}. Our smartest model so far. We say this every time, and every time it is true.',
  'Meet {model}. It thinks longer, writes better and says sorry faster.',
  '{model} is here. {n}% better on the tests that we chose ourselves.',
  'We could not wait until Monday: {model}. Free for one week, then not.',
];
// Small talk of the labs on a quiet day.
export const CHATTER = [
  '{model} read four million books this week. It liked the one about fishing.',
  'We are hiring. You need ten years of experience with something that is three years old.',
  '{model} is a bit slow today. So are we. Good morning.',
  'What should {model} learn next? Tell us below.',
  'Our new computer has 100,000 graphics cards. The coffee machine is still broken.',
  'You asked for longer answers. You asked for shorter answers. {model} now gives both.',
];
// What people write under the posts about AI.
export const REPLIES = [
  'Does it speak Pidgin now?',
  'Great. My phone is still from 2019.',
  'And the price? Always they forget the price.',
  'I asked it to do my homework. The lecturer also asked it to correct it.',
  'My uncle says he had this idea first.',
  'Wake me up when it can find the owner of this goat.',
  'It is so good that I am a bit afraid.',
  'Light is gone here. Somebody tell me how it ends.',
  'They showed the demo from a country with good internet.',
  'I will believe it when it can cook.',
];

// The news. mod: what it changes for some days, see rules/machines.js. cable: nobody can rent your machines.
// dear and cheap: the prices of Vidya. light: the electricity goes at night.
export const NEWS = [
  {
    id: 'exam',
    title: '{model} is best in mathematics',
    text: 'It solved a problem in four minutes. Three professors had worked on it for a year. They would like their year back.',
  },
  {
    id: 'film',
    title: '{lab} makes films from one sentence',
    text: 'They are very beautiful. In one of them a man has seven fingers, and nobody in the film is worried.',
  },
  {
    id: 'wedding',
    title: '{model} spoils a wedding',
    text: 'It was asked to choose the music. It played the right songs, and everybody danced at the wrong moment.',
  },
  {
    id: 'price',
    title: '{lab} doubles its prices',
    text: 'Thousands of small apps are built on it. This morning, thousands of small companies did the same sum.',
  },
  {
    id: 'copy',
    title: 'A big lab copies a small app',
    text: 'Two brothers built it in three years. The lab added the same thing as a free button on Tuesday.',
  },
  {
    id: 'free',
    title: 'A lab gives its model away',
    text: 'Everybody may use it, open it and change it. The lab does not say why. The others are not amused.',
  },
  {
    id: 'lost',
    title: '{model} does not know our town',
    text: 'A visitor asked it for a place to eat here. It sent him to a restaurant that closed in 1994. He liked the walk.',
  },
  {
    id: 'court',
    title: 'A lawyer, a judge and an AI',
    text: 'An AI gave a lawyer six old cases as proof. The judge asked to see them. So did everybody else.',
  },
  {
    id: 'power',
    title: '{lab} buys a power station',
    text: 'Its newest computer needs as much electricity as a big city. The city asked if they could share.',
  },
  {
    id: 'job',
    title: 'A hotel sends its AI home',
    text: '{model} answered the guests for two months. It was friendly to everybody, also to the man who carried the television out.',
  },
  {
    id: 'village',
    title: 'A small team surprises everybody',
    text: 'Four people with nineteen graphics cards beat {model} at one single thing. "We only had one thing," they say.',
  },
  {
    id: 'cable',
    title: 'A ship cuts the internet cable',
    text: 'The internet is slow on the whole coast for some days. Nobody abroad can rent a computer here until it is repaired.',
    mod: 'cable',
    days: 3,
  },
  {
    id: 'gold',
    title: 'Everybody wants graphics cards',
    text: '{lab} ordered all it could get. Cards and servers of Vidya cost 40% more for some days.',
    mod: 'dear',
    days: 5,
  },
  {
    id: 'sale',
    title: 'Vidya made too many',
    text: 'A big lab cancelled its order. Cards and servers cost a quarter less for some days.',
    mod: 'cheap',
    days: 4,
  },
  {
    id: 'dry',
    title: 'Not enough rain for the dam',
    text: 'The power company says that the light will go on some nights this week. It also says that it is sorry.',
    mod: 'light',
    days: 5,
  },
];
