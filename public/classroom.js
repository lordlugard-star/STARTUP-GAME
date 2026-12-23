// Everything that can happen in any class: the room, your friends, your laptop under the table, and the register.
// What belongs to one subject is in subject-tasks.js. Only words and small settings, so it is safe to change.
// All of it was written by Claude for Lugard to review.
//
// An event: who speaks, what happens, and what you can do about it. {by} is the lecturer of today.
// A choice: what you do, what comes of it, and what it changes (see give in rules/surprises.js).
// A choice with a chance: what you do, how likely it is to go well, and then the good and the bad end.
export const ev = (who, text, ...choices) => ({
  who,
  text,
  choices: choices.map(([label, a, ...x]) =>
    typeof a === 'number'
      ? { label, p: a, win: { text: x[0], fx: x[1] }, lose: { text: x[2], fx: x[3] } }
      : { label, win: { text: a, fx: x[0] } },
  ),
});
// idea: only when you have a startup. launched: only when people can use it.
const withIdea = e => ({ ...e, idea: true }),
  launched = e => ({ ...e, launched: true });

// The three things you can do while the lecturer talks. You can change at any time.
export const MODES = {
  listen: { label: 'Listen', now: 'You listen and take notes' },
  laptop: { label: 'Work on my startup', now: 'Your laptop is open, and it is not for notes' },
  friends: { label: 'Chat with friends', now: 'You whisper with the back row' },
};

// When all the chairs are taken.
export const DOOR =
  'The chairs are gone. You stand at the door with nine others, and {by} is very far away. You will need the notes tonight.';

export const RIGHT = [
  'Right. {by} nods, once.',
  'Right! Somebody behind you writes it down.',
  '"Correct. Who helped you?" Nobody did.',
  'Right. You try not to smile.',
  '"Good. Louder, for the corridor."',
  'Right. Nadine looks up. That never happens.',
];
export const RIGHT_BUSY = [
  'Right, and you did not even look up from what you were doing.',
  '"Correct." {by} looks almost disappointed.',
  'Right. Eric whispered it, but nobody has to know.',
];
export const WRONG = [
  'No. {by} waits, and then says it.',
  '"No. But thank you for being brave."',
  'Not this time. Half of the class thought the same.',
  '"Sit down, and write it in your book."',
  'No. Steve says that he knew it. He did not.',
];

export const ANY = {
  outage: ev(
    'The light',
    'The fan stops and the lamps go out. It is suddenly very quiet and very warm.',
    [
      'Shout "Light don go!"',
      'Everybody shouts it with you. {by} waits, then teaches in the dark.',
      { fun: 9, company: 5 },
    ],
    ['Light the board with your phone', '"Thank you. At least one of you wants to pass."', { grade: 0.15, energy: -1 }],
  ),
  ring: ev(
    'Your phone',
    'It rings. Loud. It is the song that Kevin put on it.',
    [
      'Turn it off, very fast',
      0.6,
      'Two seconds. {by} did not see who it was.',
      { fun: 4 },
      'It falls, and goes on singing under the chair.',
      { fun: 6, grade: -0.1 },
    ],
    ['Look at Steve, shocked', 'Everybody looks at Steve. He is used to it.', { fun: 9, friends: -0.2 }],
  ),
  late: ev(
    'A student at the door',
    'He is fifty minutes late, with bread in his hand. "Good morning, sorry, the traffic."',
    ['Make place for him', 'He gives you half of the bread.', { food: 8, friends: 0.2 }],
    ['"What traffic?"', 'He lives across the road. The room falls apart.', { fun: 10 }],
  ),
  goat: ev(
    'A goat',
    'It walks in, looks at the board, and stays.',
    ['Lead it out gently', 'It follows you like a friend. You get applause at the door.', { fun: 10, company: 5 }],
    ['Let it learn something', '"At least this one is on time," says {by}.', { fun: 12 }],
  ),
  rain: ev(
    'The rain',
    'It starts on the metal roof. Nobody can hear {by} any more, who writes instead of talking.',
    ['Copy everything from the board', 'Your best notes of the week.', { grade: 0.2 }],
    [
      'Put your head down for a minute',
      'The best sound to sleep to. You wake up with a pen on your cheek.',
      { energy: 8 },
    ],
  ),
  sleeper: ev(
    'Steve',
    'He sleeps with his eyes open. It is a talent. {by} is coming closer.',
    ['Kick his chair', 'He says "Forty-two!" It is wrong, but he is awake.', { fun: 8, friends: 0.4 }],
    ['Film it', 'It gets sixty views before the class is over.', { fun: 9, fans: 4, friends: -0.3 }],
    ['Do nothing', '{by} sits down next to him and waits. Eleven minutes.', { fun: 7 }],
  ),
  noChair: ev(
    'Larissa',
    'Her chair breaks, in the middle of a sentence of {by}. She sits on the floor with all her dignity.',
    ['Give her yours', 'You stand for an hour. She will remember it for a year.', { friends: 0.8, energy: -5 }],
    ['Share yours', 'Half a chair each. You see her notes now.', { friends: 0.5, grade: 0.1 }],
  ),
  pen: ev(
    'Somebody behind you',
    '"Do you have a pen? I give it back."',
    [
      'Give your pen',
      0.5,
      'It comes back! With a sweet.',
      { friends: 0.3, fun: 4 },
      'You will never see that pen again.',
      { cash: -100, friends: 0.3 },
    ],
    ['"It is my last one"', 'They ask the next person. This pen question is as old as school.', {}],
  ),
  photocopy: ev(
    '{by}',
    '"The handout is 300. It is not obligatory." That means that it is obligatory.',
    ['Buy it', 'Two of the pages are upside down, but the exam is in there.', { cash: -300, grade: 0.25 }],
    [
      'Share one with your neighbour',
      'You read at two different speeds. It almost works.',
      { grade: 0.1, friends: 0.2 },
    ],
    ['Take a photo of the pages', 'Page two has your thumb on it.', { grade: 0.1 }],
  ),
  rep: ev(
    'Somebody from another class',
    '"Good morning, thirty seconds! Vote for me and we get water on every floor."',
    ['Ask how they will pay for it', 'A long silence. Then they write your question down.', { school: 1, company: 5 }],
    ['Clap', 'You clap for water. Everybody claps for water.', { fun: 4 }],
  ),
  birthday: ev(
    'The back row',
    "It is somebody's birthday. They sing very quietly, forty people, while {by} writes.",
    [
      'Sing the second voice',
      '{by} does not turn around, but writes "Happy birthday" on the board.',
      { fun: 12, company: 8 },
    ],
    [
      'Collect coins for a cake',
      'You get enough for five beignets, and you share them by forty.',
      { cash: -200, food: 3, friends: 0.6 },
    ],
  ),
  window: ev(
    'The window',
    'Outside, two men are trying to load a sofa on one okada.',
    ['Watch until the end', 'They did it. You have seen engineering today.', { fun: 10 }],
    ['Look back at the board', 'There is an arrow now, and you do not know from where.', { grade: 0.1 }],
  ),
  snack: ev(
    'Eric',
    'He opens a bag of groundnuts, one centimetre a minute, so that nobody hears it. Everybody hears it.',
    ['Hold out your hand', 'Eleven nuts. He counted them.', { food: 6, friends: 0.2 }],
    ['Cough every time he opens it', 'You are a team. The bag is open.', { food: 6, fun: 7, friends: 0.4 }],
  ),
  market: ev(
    'A trader at the window',
    '"Water, egg, plantain chips!" {by} closes the window. The trader opens the next one.',
    ['Buy an egg, very quietly', 'You peel it under the table like a surgeon.', { cash: -150, food: 12 }],
    [
      'Ask who buys the most here',
      '"Students, the last day before the money comes." You did not know that one could learn that here.',
      { grade: 0.1, company: 4 },
    ],
  ),
  group: ev(
    '{by}',
    '"Make groups of four." In three seconds everybody has a group. Except you, and a shy girl near the door.',
    [
      'Go and sit with her',
      'She has done this whole chapter already. You have the best group.',
      { grade: 0.25, company: 8 },
    ],
    [
      'Push yourself into the group of Nadine',
      '"We are five now," says Nadine. Nobody dares to say more.',
      { grade: 0.2, friends: -0.1 },
    ],
  ),
  joke: ev(
    '{by}',
    'A joke. It is the same joke as last week. The whole room waits.',
    ['Laugh', 'You are the only one. {by} will remember it.', { grade: 0.15, fun: 3 }],
    ['Tell the end before {by} does', '"So you do listen."', { fun: 8, grade: 0.05 }],
  ),
  mosquito: ev(
    'A mosquito',
    'It has chosen you. Out of eighty people.',
    [
      'Kill it, in the silence',
      0.5,
      'One clap. "Thank you," says {by}, who thinks it was for the lesson.',
      { fun: 11 },
      'It moves on to Eric. Life goes on.',
      { fun: 3, energy: -1 },
    ],
    ['Give up some blood', 'You think about the exam and scratch.', { energy: -2 }],
  ),
  roof: ev(
    'The ceiling',
    'A drop on your book. Then another one, on the same word.',
    ['Put your bottle under it', 'Plop. Plop. It becomes the clock of the class.', { fun: 6 }],
    [
      'Move to the front',
      'You are very close to {by} now. You learn a lot, without wanting to.',
      { grade: 0.25, fun: -3 },
    ],
  ),
  mic: ev(
    '{by}',
    'The microphone whistles, dies, whistles. "Can you hear me at the back?"',
    ['"Yes!"', '"Then you can answer the next one."', { grade: 0.1, fun: 4 }],
    ['"No!"', '"Then how did you know what I asked?"', { fun: 9 }],
  ),
  rumour: ev(
    'Junior',
    'He leans over. "I heard that our books are collected today. The books with ALL the notes."',
    ['Copy like a machine', 'Nobody collects anything. But you have all the notes.', { grade: 0.2, energy: -3 }],
    ['"Junior, you said that last week"', 'He thinks about it. "Last week it was true too."', { fun: 6 }],
  ),
  uncle: ev(
    'A man in a suit',
    '"Is this the class for the driving licence?" {by} says no. He sits down anyway.',
    [
      'Explain the lesson to him',
      'He understands it before the third row. He gives you his card.',
      { company: 8, grade: 0.15 },
    ],
    [
      'Ask him what he does',
      'He sells buses. He has never used a computer, and he makes more than all of you.',
      { grade: 0.05, company: 6 },
    ],
  ),
  fan: ev(
    'The fan',
    'It makes a new sound. The students under it move away one by one.',
    ['Move too', 'It holds. It has held since 1998.', { fun: 4 }],
    ['Stay. You need the air', 'You are the bravest and the coolest person of the room.', { energy: 4, fun: 5 }],
  ),
  love: ev(
    'A folded paper',
    'It has gone through nine hands. It says: "For the one in blue. You explain well."',
    ['You are in blue. Smile at the room', 'Eleven people smile back. This does not help.', { fun: 10, company: 8 }],
    [
      'Pass it on, Eric is in blue too',
      'Eric reads it four times and learns nothing more today.',
      { fun: 9, friends: 0.4 },
    ],
  ),
  dictate: ev(
    '{by}',
    'It is dictated at the speed of a football commentator.',
    ['Write every second word', 'Tonight you can read "the of is by which". ', { grade: 0.05, fun: 4 }],
    [
      'Raise your hand: "Slower, please"',
      'Forty people breathe out. Somebody touches your shoulder.',
      { grade: 0.15, friends: 0.4 },
    ],
    ['Share it: Larissa takes the odd lines', 'Together you have it all.', { grade: 0.2, friends: 0.3 }],
  ),
  exam: ev(
    '{by}',
    'A long look out of the window. "This... I would look at this again, if I were you."',
    ['Draw three stars next to it', 'Everybody draws three stars.', { grade: 0.25 }],
    ['"Is it in the exam?"', '"I did not say that." It was said with the eyebrows.', { grade: 0.2, fun: 4 }],
  ),
  shoes: ev(
    'Your left shoe',
    'It opens, all along the front. It looks like it wants to say something.',
    ['Tape, from Eric', 'He takes 50 for the tape. He is Eric.', { cash: -50, fun: 5 }],
    ['Walk as if it is a fashion', 'By the break, two people ask you where you bought it.', { fun: 9, company: 4 }],
  ),
  visitor: ev(
    'The dean',
    'She opens the door, looks at everybody for ten seconds, says "Continue", and goes.',
    ['Sit very straight', 'Everybody sits straight until the end. Your back hurts.', { school: 1, energy: -2 }],
    ['Wave', 'She waves back. Nobody has ever seen that.', { fun: 9, school: 1 }],
  ),
  phoneTheft: ev(
    'A girl in row two',
    '"My phone! It was here!" The room goes cold.',
    ['Call her number', 'It rings in her own bag. Everybody breathes again.', { friends: 0.5, fun: 5 }],
    ['Help her look', 'It was in her bag. She hugs the bag, then you.', { company: 8 }],
  ),
  debate: ev(
    'The class',
    'Somebody says that you learn more in the street than at school. Now everybody shouts. {by} sits down and listens.',
    ['"In the street, I agree"', 'You talk about your customers. The room gets quiet.', { company: 8, hype: 2 }],
    ['"At school, I say"', '"Finally," says {by}. Boos from the back row. They mean it well.', { grade: 0.2, fun: 4 }],
    [
      '"You need both"',
      'Nobody shouts at you, and nobody claps. That is the price of being right.',
      { company: 5, grade: 0.1 },
    ],
  ),
  marker: ev(
    '{by}',
    'The last marker is dry. "Who runs to the office?"',
    [
      'Run',
      'You are back in three minutes, out of breath, with four markers and new respect.',
      { school: 1, energy: -4 },
    ],
    [
      'Offer the charcoal from the kitchen',
      'It works better than the marker. The wall will never be white again.',
      { fun: 11 },
    ],
  ),
  baby: ev(
    'A student with a baby',
    'Her mother could not take him today. He begins to cry, and she stands up to go.',
    ['Make faces at him', 'He laughs with his whole body. She stays and gets her lesson.', { fun: 10, friends: 0.5 }],
    [
      'Take her notes for her',
      'She sends you a photo of him that evening. He says thank you, she writes.',
      { grade: 0.1, friends: 0.5 },
    ],
  ),
  bet: ev(
    'Steve',
    '"I bet you 500 that {by} says "in fact" ten times before the end."',
    [
      'Take the bet',
      0.5,
      'Nine! You have never listened so well.',
      { cash: 500, grade: 0.15, fun: 10 },
      'Ten, in the very last sentence. In fact.',
      { cash: -500, grade: 0.1, fun: 7 },
    ],
    ['Just count with him', 'You both count out loud at seven. You both stop.', { fun: 9 }],
  ),
  attendanceKid: ev(
    'A small boy',
    'He stands in the door with a pot. "Mama Junior says that Junior forgot his food."',
    [
      'Bring it to Junior',
      'It smells like home. He gives you two spoons, with tears in his eyes.',
      { food: 12, fun: 6 },
    ],
    [
      'Say that you are Junior',
      0.4,
      'It is ndolé. It is the best day of your life.',
      { food: 25, friends: -0.4 },
      'The boy is his brother.',
      { fun: 8 },
    ],
  ),
  question: ev(
    '{by}',
    '"Any questions?" The silence is so deep that you hear the road.',
    [
      'Ask the question everybody has',
      'Forty pens start to move. It was the question of all of them.',
      { grade: 0.25, friends: 0.4 },
    ],
    ['Look very busy with your bag', 'Everybody has something in their bag today.', { fun: 3 }],
  ),
  oldStudent: ev(
    'A former student',
    'He comes in to greet {by}. He has a car key in his hand. The whole class looks at the key.',
    [
      'Ask how he did it',
      '"I sold phone credit in front of this gate. For three years." He means it.',
      { company: 6, energy: 5 },
    ],
    ['Ask what he sells', 'He gives you two minutes and his number.', { company: 6, hype: 2 }],
  ),
  football: ev(
    'A shout from outside',
    'The whole quarter shouts GOAL. Nobody in here knows who scored. {by} does not either, and that hurts.',
    [
      'Look it up, under the table',
      'You hold up two fingers. {by} sees it, and smiles for the first time.',
      { fun: 10, friends: 0.3 },
    ],
    ['Wait, like everybody', 'The longest fifteen minutes in the history of education.', { grade: 0.1, fun: 3 }],
  ),
  swap: ev(
    'Nadine',
    'She looks at your page for a while. "Can I correct something?"',
    ['"Please"', 'She corrects four things. You understand the chapter.', { grade: 0.25, friends: 0.3 }],
    ['"It is a draft"', '"It is, yes," she says, very kindly.', { fun: 3 }],
  ),
  heat: ev(
    'The heat',
    'It is thirty-four degrees. {by} talks slower and slower, like a radio with an old battery.',
    ['Make a fan out of your notes', 'Good air, and you keep reading the same line.', { energy: 4, grade: 0.05 }],
    [
      'Ask if you can go on outside, under the tree',
      0.55,
      '"Take your chairs." The best class of the semester.',
      { energy: 6, fun: 8, grade: 0.15, friends: 0.3 },
      '"The tree is not in the programme."',
      { fun: 2 },
    ],
  ),
  charger: ev(
    'The only socket',
    'One socket, eighty people. A queue of phones lies next to it, like at the hospital.',
    ['Bring an extension cable tomorrow, and say it', 'You are elected without a vote.', { friends: 0.6, cash: -500 }],
    ['Put yours at the end', 'At noon you have four percent more. Four percent is life.', { fun: 4 }],
  ),
  translate: ev(
    'An exchange student',
    '"Sorry... what is "small small catch monkey"?"',
    [
      'Explain it well',
      'Step by step, you get there. "So that is how you build a startup," she says.',
      { company: 9, energy: 3 },
    ],
    ['Act it', 'You are the monkey. {by} watches the whole thing from behind.', { fun: 13 }],
  ),
  fall: ev(
    '{by}',
    'One step back to see the board better. There is no floor there. {by} disappears behind the desk.',
    [
      'Run to help',
      '"Where was I?" says a voice from below. You are never asked for your homework again.',
      { school: 1, friends: 0.2, company: 4 },
    ],
    [
      'Do not laugh. Do NOT laugh',
      0.4,
      'You hold it until the break. Something in you is broken now.',
      { fun: 9 },
      'It comes out through your nose.',
      { fun: 14, grade: -0.1 },
    ],
  ),
  silence: ev(
    'Everybody',
    '{by} went out for "two minutes". That was half an hour ago.',
    [
      'Go to the board and go on with the lesson',
      0.6,
      'You explain it badly, but in your own words. People take photos.',
      { grade: 0.25, company: 8, friends: 0.4 },
      '{by} listens from the door. For how long already?',
      { grade: 0.15, fun: 4 },
    ],
    ['Play the chair game', 'When {by} comes back, all of you sit, except Steve.', { fun: 14, company: 6 }],
  ),
};

// What your friends whisper. The key is the classmate, and you know them better after it.
export const CHATS = {
  steve: [
    ev(
      'Steve',
      '"Be honest. If I fall asleep in the exam, do you wake me up?"',
      ['"I throw a pen at you"', '"That is love." He is asleep again.', { fun: 7 }],
      ['"I sleep too"', '"Then who wakes US?" You both think about it for a long time.', { fun: 9 }],
    ),
    ev(
      'Steve',
      '"I know a girl who knows a guy who has a hall. For your launch party."',
      ['"There is no launch party"', '"There is now. I told people."', { hype: 3, fun: 6 }],
      ['"How many people?"', '"All of them," he says. He does not know a smaller number.', { fun: 8, hype: 2 }],
    ),
    ev(
      'Steve',
      '"Can you lend me 1,000 until Friday?"',
      [
        'Give it to him',
        0.6,
        'He pays you back right after class, with 500 on top. Do not ask.',
        { cash: 500, friends: 0.5 },
        'He did not say which Friday.',
        { cash: -1000, friends: 0.6 },
      ],
      ['"I have nothing either"', 'You look into your two empty pockets together. It helps.', { fun: 5, company: 6 }],
    ),
    ev(
      'Steve',
      '"Rate my new haircut. From one to ten. Think about our friendship first."',
      ['"Nine"', '"Not ten?" He is hurt until the break.', { fun: 6 }],
      ['"Who did this to you?"', 'He laughs so loud that {by} stops. "Share it with us!"', { fun: 12, grade: -0.05 }],
    ),
    withIdea(
      ev(
        'Steve',
        '"What does your app do, in one sentence? My uncle asks."',
        ['Say it in one sentence', 'He repeats it to four rows. It becomes better every time.', { hype: 4, points: 2 }],
        [
          '"It is complicated"',
          '"Then my uncle will not buy it." He is right, and he is half asleep.',
          { grade: 0.05 },
        ],
      ),
    ),
    ev(
      'Steve',
      '"I had a dream that you were very rich, and that you did not know me any more."',
      ['"I would give you a car"', '"What colour?" The rest of the class is about the colour.', { fun: 9, company: 8 }],
      ['"I do not know you now"', 'He puts his hand on his heart and falls off his chair.', { fun: 11 }],
    ),
  ],
  eric: [
    ev(
      'Eric',
      '"I made a list of who owes me photocopies. You are number six."',
      ['Pay him', 'He crosses you out with a ruler. He is moved.', { cash: -200, friends: 0.6 }],
      ['"Number six of how many?"', '"Forty-one." The whole class is on it. The lecturer is on it.', { fun: 9 }],
    ),
    ev(
      'Eric',
      '"Look: if you save the taxi money every day, in a year you have a motorbike."',
      ['"And how do I get to school?"', 'He turns the page. He had not thought of that.', { fun: 7 }],
      ['Count it with him', 'It is true, and you do not like it.', { grade: 0.1 }],
    ),
    withIdea(
      ev(
        'Eric',
        '"How much did you make this week? Really. Not the Social number."',
        [
          'Tell him the truth',
          'He writes three numbers on your hand. "Raise this one first."',
          { points: 3, grade: 0.1 },
        ],
        ['Tell him the Social number', '"Ah." He knows. He always knows.', { fun: 3 }],
      ),
    ),
    ev(
      'Eric',
      '"My mother wants me to take over the shop. I want to be an accountant. She says that it is the same."',
      ['"Is she right?"', 'He thinks about it until the break. "A bit," he says.', { company: 9 }],
      [
        '"Do her books, and see"',
        'On Friday he tells you that she was robbed by the bread man for six years.',
        { company: 7, friends: 0.4 },
      ],
    ),
    ev(
      'Eric',
      '"There are eleven kinds of beignets between here and the gate. I made a table."',
      [
        '"Which one is the best?"',
        '"By price, by weight, or by feeling?" You go to number four together.',
        { food: 10, cash: -100, fun: 6 },
      ],
      ['"You need help"', '"I need a second person who tastes." You have a job.', { food: 8, fun: 7 }],
    ),
  ],
  larissa: [
    withIdea(
      ev(
        'Larissa',
        '"I looked at your app. Do you want the short list or the long one?"',
        ['"The long one"', 'It has numbers. It has colours. She is right eleven times.', { points: 6, bugs: -2 }],
        ['"The short one"', '"Everything." That is the short one.', { fun: 7, points: 2 }],
      ),
    ),
    ev(
      'Larissa',
      '"Do you want my notes from last week? I want something for them."',
      ['"A coffee"', 'Her notes have a table of contents.', { cash: -300, grade: 0.25 }],
      [
        '"My eternal friendship"',
        '"I had that already, and it was slow." But she sends them.',
        { grade: 0.15, fun: 6 },
      ],
    ),
    ev(
      'Larissa',
      'She draws {by} in the corner of her book. It is very good, and not kind.',
      ['Ask for one of you', 'You have it on your wall now. Your ears are not that big.', { fun: 10 }],
      ['"Behind you"', '{by} looks at the drawing for a long time. "The nose is good."', { fun: 12 }],
    ),
    ev(
      'Larissa',
      '"People think that I am hard. Am I hard?"',
      [
        '"You are honest"',
        'She writes for a minute without writing anything. "Thank you."',
        { company: 10, friends: 0.5 },
      ],
      ['"Yes, and we need it"', 'She laughs. It is a good sound, and a rare one.', { company: 8, fun: 5 }],
    ),
    withIdea(
      ev(
        'Larissa',
        '"Why is your button there? I am not angry. I want to understand your pain."',
        ['Move it now, under the table', 'It was better there. You know it at once.', { points: 5 }],
        ['Defend the button', 'You lose, in six minutes, with four arguments against none.', { fun: 6, points: 2 }],
      ),
    ),
  ],
  nadine: [
    ev(
      'Nadine',
      '"Do you do this for the marks, or because you want to know it?"',
      ['"To know it"', 'She turns her book around so that you can see it too.', { grade: 0.2, friends: 0.4 }],
      [
        '"For my startup"',
        '"That is the third kind," she says. She did not have it on her list.',
        { company: 8, points: 2 },
      ],
    ),
    ev(
      'Nadine',
      '"I solved it in another way. Look. No, look."',
      ['Look', 'It is shorter, and it is beautiful. You had not known that this could be beautiful.', { grade: 0.25 }],
      ['"I believe you"', '"Belief is not a proof." She pushes the paper closer.', { fun: 6, grade: 0.1 }],
    ),
    ev(
      'Nadine',
      '"I got a letter. A scholarship, far away. I have not told anybody."',
      [
        '"Go. You must go"',
        'She looks at the window for a long time. "They have snow," she says.',
        { company: 10, friends: 0.6 },
      ],
      [
        '"And who corrects us then?"',
        'She laughs, with wet eyes. "Nobody. You will all fail."',
        { company: 10, fun: 5 },
      ],
    ),
    withIdea(
      ev(
        'Nadine',
        '"Your code has a function that is called "doTheThing"."',
        ['"It does the thing"', '"I know. I read it. It does two things." She is right.', { bugs: -2, fun: 7 }],
        ['Give it a new name', 'She nods. It is the nod that you wanted all year.', { bugs: -1, points: 3 }],
      ),
    ),
    ev(
      'Nadine',
      'She sleeps. Nadine. In class. Nobody has ever seen this.',
      [
        'Take notes for her',
        'You write as well as you can. She reads it later and corrects only two things.',
        { grade: 0.2, friends: 0.8 },
      ],
      [
        'Put your jacket on her shoulders',
        'She worked all night at the hospital, for her mother. She tells you after.',
        { company: 9, friends: 0.8 },
      ],
    ),
  ],
  junior: [
    ev(
      'Junior',
      '"My brother. I heard something. I cannot say from whom."',
      ['"Say it"', '"The canteen has fish today." You had expected more, but this is good.', { food: 5, fun: 6 }],
      ['"Is it true this time?"', '"This time my source is the source."', { fun: 8 }],
    ),
    ev(
      'Junior',
      '"Did you do number four? I ask for a friend. The friend is me."',
      ['Show him yours', 'He finds a mistake in it. By accident, but he finds it.', { grade: 0.15, company: 5 }],
      ['Do it together, now', 'It takes six minutes. It was not hard, it was only lonely.', { grade: 0.2, company: 7 }],
    ),
    ev(
      'Junior',
      '"If your thing works, do you need a driver? A director? I am free."',
      [
        '"You start as a driver"',
        '"And then director." He shakes your hand on it, under the table.',
        { fun: 9, company: 5 },
      ],
      ['"Bring me three customers"', 'He looks around the room, like a hunter.', { hype: 3, people: 1 }],
    ),
    ev(
      'Junior',
      '"Your father asked mine if you are in class. Mine said yes. So... you are in class."',
      ['"Tell him I send my greetings"', 'You are here, for once it is simple.', { trust: 2, fun: 4 }],
      ['"I AM in class"', '"I know. I am sitting next to you. I only say how it looks."', { fun: 8, trust: 1 }],
    ),
    ev(
      'Junior',
      '"I will tell you what is wrong with this country: the price of plantain chips."',
      [
        'Agree',
        'The bag gets smaller and the price does not. You talk about it for a good while.',
        { company: 9, fun: 5 },
      ],
      ['"Then sell better ones"', 'He is quiet. In his eyes a small shop opens.', { company: 7, energy: 3 }],
    ),
  ],
};

// Only when your laptop is open.
export const LAPTOP = {
  battery: ev(
    'Your battery',
    'Four percent. The socket is under the chair of the lecturer.',
    [
      'Walk there, as if you have a question',
      0.55,
      'You ask about the exam and plug it in with your foot.',
      { points: 6, fun: 8 },
      '"That is my foot."',
      { fun: 7, grade: -0.05 },
    ],
    ['Work on paper', 'You draw the whole page. It is better than what you had.', { points: 4 }],
  ),
  neighbour: launched(
    ev(
      'The student next to you',
      '"Is that yours? My aunt needs exactly that. How much?"',
      ['Show it, right now', 'Your best sale of the week, in the lesson about something else.', { people: 2, hype: 2 }],
      ['"After class"', 'After class there are three of them.', { people: 1, company: 5 }],
    ),
  ),
  bugFound: ev(
    'Your screen',
    'And there it is. The bug that you looked for all night. It was a comma.',
    ['Repair it and say nothing', 'You sit there with the face of a saint.', { bugs: -3, fun: 6 }],
    ['"YES!"', '"I am glad that you like the topic," says {by}.', { bugs: -3, fun: 11, grade: -0.05 }],
  ),
  angryUser: launched(
    ev(
      'A message from a customer',
      '"It does not open!!! I am in front of my client!!!"',
      ['Write back at once', 'Two minutes, one restart, one very happy person.', { hype: 3, energy: -2 }],
      ['Go out and call', 'You miss ten minutes of class, and save a customer.', { hype: 5, grade: -0.1 }],
    ),
  ),
  hotspot: ev(
    'Eric',
    '"You are on my hotspot. I can see it. That is 40 megabytes."',
    ['Pay for it', 'He has a price per megabyte. Of course he has.', { cash: -200, points: 5 }],
    [
      'Save it all and go offline',
      'Without the internet you work twice as fast. Interesting.',
      { points: 5, grade: 0.05 },
    ],
  ),
  idea: ev(
    'Your head',
    '{by} says a sentence about something else, and suddenly you know how your next page must work.',
    ['Build it now', 'You do not hear another word. It is done before the bell.', { points: 8, grade: -0.1 }],
    ['Write it down and listen', 'Six words on your hand. They will keep.', { points: 4, grade: 0.1 }],
  ),
  crowd: ev(
    'The back row',
    'Four people look over your shoulder. One of them points. "Why is it red?"',
    [
      'Ask what they would press',
      'Four people press four different things. You learn a lot.',
      { points: 5, company: 6 },
    ],
    ['Turn the brightness down', 'Now nobody can see it. You neither.', { points: 2 }],
  ),
  update: ev(
    'Your laptop',
    '"Installing update 1 of 94. Do not turn off." It shows it in very bright blue.',
    ['Close it and listen', 'So this is what the lecturer looks like.', { grade: 0.2 }],
    ['Watch the number', 'At 12 you begin to hope. At 13 it starts again.', { fun: 4, energy: 3 }],
  ),
  noise: ev(
    'Your laptop',
    'A video on some page starts by itself. "HELLO MY FRIENDS!" The whole room turns around.',
    ['Close everything', 'You close everything. Also the thing that you had not saved.', { points: -3, fun: 6 }],
    ['Say hello back to the room', 'Eighty people say hello. Even {by}.', { fun: 13 }],
  ),
};

// The lecturer saw it. mode is what you do after it.
export const CAUGHT = {
  behind: ev(
    '{by}',
    'You feel it before you see it. {by} stands behind you and reads your screen. "Interesting. This is not my subject."',
    ['Close it. "I am sorry"', '"Now you may tell us what I said last." You can almost do it.', { mode: 'listen' }],
    [
      '"It is my startup. May I show you?"',
      0.5,
      'Two minutes at your table. "Come and see me. And close it now."',
      { school: 1, points: 4, mode: 'listen' },
      '"After class. In my office. With an apology."',
      { grade: -0.2, mode: 'listen' },
    ],
  ),
  tell: ev(
    '{by}',
    '"The one who types so fast. You must have all of my words. Read them to us."',
    [
      'Read what is on the screen',
      '"Button, blue, does not work on Android." It becomes a saying in your class.',
      { fun: 11, grade: -0.1 },
    ],
    [
      'Make it up',
      0.45,
      'It is not what was said, but it makes sense. "Hm," says {by}.',
      { grade: 0.15, fun: 5 },
      '"I have never said that in my life."',
      { grade: -0.15, fun: 4 },
    ],
  ),
  deal: ev(
    '{by}',
    '"Everybody in the back row is doing something else. You too. Convince me why you can keep it open."',
    ['"I pay my fees with it"', 'A long look. "Quietly, then."', { points: 3 }],
    ['Close it', 'It is not a bad lesson, in fact.', { mode: 'listen', grade: 0.1 }],
  ),
  front: ev(
    '{by}',
    '"Bring it with you. There is a place for you here, in the first row."',
    ['Go to the first row', 'From here you see everything, and everything sees you.', { grade: 0.2, mode: 'listen' }],
    ['"I am fine here"', '"I did not ask that." You go.', { grade: 0.1, fun: -4, mode: 'listen' }],
  ),
};

// You were too tired to stay awake.
export const SLEEPY = {
  drool: ev(
    'The whole class',
    'You wake up. It is quiet. Everybody is looking at you.',
    ['"Yes"', '"The question was: which city?" says {by}.', { fun: 6, energy: 5 }],
    ['Go on sleeping, very slowly', 'There is a kind of respect for it.', { energy: 9 }],
  ),
  dream: ev(
    'Your dream',
    'You dream that you are in class. In the dream you listen very well.',
    ['Wake up', 'You are in class. You did not listen.', { energy: 6 }],
    ['Stay a bit longer', 'In the dream you even answer a question.', { energy: 9, fun: 4 }],
  ),
  chalk: ev(
    '{by}',
    'A piece of chalk lands exactly in the middle of your book.',
    ['Say thank you', '"You are welcome." The next one is already in the hand.', { fun: 7, energy: 4 }],
    ['Give it back', 'You walk to the front, and back. You are a bit more awake.', { energy: 6 }],
  ),
};

/* ---- the register ---- */
// The class head passes the list around and gives it to the school. After that nobody can change it.
export const HEAD = { name: 'Clarisse', job: 'Class head. She holds the register' };
export const REGISTER = {
  comes: '{head} puts the list on your table. "Sign next to your name. Only yours."',
  signed: 'You sign. It is a small thing, and it is worth marks.',
  asks: '{friend} just wrote to you: "I went out for food and the queue is not moving. Mark me, please!"',
  signedBoth: 'Two names, two different pens. {head} looks at you a second too long, and goes on.',
  caughtBoth: '{head} counts the heads, and then the names. She crosses out both. "You know why."',
  refused: 'You write that you cannot do it. {friend} answers with one single dot.',
  passed: 'You look up from what you were doing. The list is already four rows away, and {head} is closing the pen.',
  after: 'Run after her',
  afterYes: '"You were here, I saw you. Quick." You sign on her back, standing.',
  afterNo:
    '"The list went past you. You were busy." It is a no, for now. You can still call her before it goes to the school.',
  leave: 'Let it go',
  left: 'You were here all morning, and the paper says that you were not.',
  // On the phone with the class head.
  ask: 'Hey, mark my name please.',
  askThere: 'I was in class, but the list passed me. Mark me, please.',
  yes: [
    'Fine. Once. I never saw you, and you never called me.',
    'You are lucky that I like you. It is done.',
    'All right, my friend. But come tomorrow, I miss your jokes.',
  ],
  yesThere: ['True, I saw you. I add you now.', 'You and that laptop! All right, you are on it.'],
  no: [
    'No. If the school finds out, it is my name, not yours.',
    'You again? No. Come to class.',
    'Today I cannot. The lecturer counted the heads.',
  ],
  wants: 'I can do it. But the class fund is empty: {cost} for the photocopies, and you are on the list.',
  pay: 'Send it to her',
  dontPay: 'No, leave it',
  paid: 'Received. Your name looks beautiful on my list.',
  // Asking a friend to sign for you.
  friendYes: [
    'Done. I wrote it with my left hand, so that it looks like yours.',
    'You are on it. You owe me one.',
    'Signed. I even made it ugly, like you do.',
  ],
  friendNo: [
    'Not today, they are watching me.',
    'I am not there either!',
    'Last time my heart stopped. Ask somebody else.',
  ],
  friendBurnt: 'After last time? No. Ask me next semester.',
  // At the end of the day the list goes to the school.
  called:
    '{by} read the names out loud today. At yours {friend} said "Present!" in a strange voice. You are both crossed out.',
  headCaught: 'The lecturer compared the list with the heads. I had to cross you out. Do not ask me again soon.',
  gone: 'The list is with the school now. Nobody can change it any more.',
  kept: 'The register of today: {subject}, present.',
  empty: 'The register of today: {subject}, absent.',
};
