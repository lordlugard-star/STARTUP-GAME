// What can happen in a class of each subject: things to choose, to put in order, to find, and to work out.
// Only words and small sums live here, so it is safe to change. All of it was written by Claude for Lugard to review.
//
// events: something happens and you choose, see classroom.js for how they are written.
// orders: a question, and then the steps in the right order. They are mixed on the screen.
// spots: a question, the line you must find, why, and then the other lines.
// sums: makes a new question each time. n(a, b) is a whole number from a to b. Returns the question and the answer, a whole number.
import { ev } from './classroom.js';

const money = v => v.toLocaleString('en');
const task = (events, orders, spots, sums = []) => ({ events, orders, spots, sums });

export const TASKS = {
  marketing: task(
    {
      pen: ev(
        '{by}',
        'She gives you an old pen. "Sell it to me. You have one sentence."',
        [
          '"When did you last need a pen and had none?"',
          'She looks for her own pen. The class laughs. "Good. You asked first."',
          { grade: 0.2, company: 5 },
        ],
        ['"It is a very good pen, Madame."', '"All pens are good pens. Sit."', { fun: -2 }],
        [
          '"It was the pen of a minister."',
          0.4,
          'She buys it for 100.',
          { cash: 100, fun: 8 },
          '"Which minister?" You have no name ready.',
          { fun: -4 },
        ],
      ),
      poster: ev(
        '{by}',
        'Two posters are on the board. One is full of words. One has a tired trader and five words. "Which one stops you in the street?"',
        ['The five words', '"Because you saw yourself in it." You write that down.', { grade: 0.2 }],
        ['The one with all the information', '"Nobody reads in the sun." Fair.', { grade: 0.05 }],
      ),
      jingle: ev(
        '{by}',
        '"Your group has two minutes. Write a jingle for bread."',
        [
          'Sing it yourself',
          0.6,
          'The whole room sings the second line with you.',
          { fun: 12, company: 8 },
          'Your voice breaks on "butter". Steve records it.',
          { fun: -4, company: 6 },
        ],
        ['Write it, and let Steve sing', 'Steve sings it four times. Nobody asked him to.', { fun: 8, friends: 0.3 }],
      ),
      yours: ev(
        '{by}',
        '"Who has something real to sell? Come and tell us in thirty seconds."',
        [
          'Go to the front',
          0.6,
          'Three people ask you for the name after.',
          { hype: 4, people: 2 },
          'You say "basically" nine times. She counted.',
          { grade: 0.1, fun: -4 },
        ],
        ['Look at the floor', "Somebody sells his cousin's perfume instead.", {}],
      ),
    },
    [
      [
        'Put this campaign in order.',
        'Choose who it is for',
        'Write the promise',
        'Put it where they already are',
        'Count who came',
      ],
      [
        'How does a stranger become a loyal customer?',
        'They hear your name',
        'They try it once',
        'It works for them',
        'They come back',
        'They tell a friend',
      ],
    ],
    [
      [
        'Which line talks about the customer, and not about you?',
        'Close your shop one hour earlier',
        'It is about their evening. The others are about you.',
        'We are the number one',
        'Founded by two brothers',
        'Our app has 14 functions',
      ],
      [
        'One of these is not a way to reach people. Which one?',
        'Changing the logo in secret',
        'Nobody sees what you do in secret.',
        'A voice note in the class group',
        'A sticker on an okada',
        'A free test at the market',
      ],
    ],
    [
      n => {
        const c = n(2, 12) * 5,
          each = n(2, 15) * 100;
        return [
          `You spent ${money(c * each)} on flyers, and ${c} people bought. What did one customer cost you?`,
          each,
        ];
      },
    ],
  ),
  accounting: task(
    {
      receipt: ev(
        '{by}',
        'He picks a receipt off the floor in front of you. "Whose is this? What did they buy?"',
        ['Read it out loud, slowly', 'Beignets, 300. Beans, 200. Eric turns red.', { fun: 8, grade: 0.1 }],
        [
          '"It is mine, sir"',
          '"Then you can afford lunch, and I can ask you more." He does.',
          { grade: 0.15, fun: -2 },
        ],
      ),
      missing: ev(
        '{by}',
        'The class fund is 1,500 short. Everybody looks at Eric, who keeps it.',
        [
          'Check the notebook with him',
          'The photocopies were counted twice. Eric can breathe again.',
          { friends: 0.5, grade: 0.15 },
        ],
        ['"Eric, explain!"', 'He explains for ten minutes. It was the photocopies.', { fun: 4, friends: -0.3 }],
        ['Put 500 in and say nothing', 'Eric saw it. He will not forget it.', { cash: -500, friends: 0.8 }],
      ),
      tax: ev(
        '{by}',
        '"Your uncle says: do not write that sale down, it is only for family. What do you do?"',
        ['Write it down', '"Good. The book does not know your uncle."', { grade: 0.2 }],
        ['Do not write it down', '"Then your book is a novel." The class enjoys that one.', { fun: 4 }],
      ),
      phoneAudit: ev(
        '{by}',
        '"Take out your phones. How much did you spend yesterday? To the franc."',
        ['Try to remember it all', 'Taxi, credit, two beignets... and 1,200 that you cannot explain.', { grade: 0.15 }],
        ['"Nothing, sir"', '"And that new phone cover?" He sees everything.', { fun: -3 }],
      ),
    },
    [
      [
        'The month of a small shop, in order.',
        'Buy the goods',
        'Sell them',
        'Write each sale in the book',
        'Add up the month',
        'Look at what is left',
      ],
      [
        'From the biggest number to the smallest, for a shop that makes money.',
        'All the sales',
        'What is left after paying for the goods',
        'What is left after the rent too',
        'What is left after tax',
      ],
    ],
    [
      [
        'Which line is wrong?',
        'Sold 10 at 250, received 2,000',
        '10 at 250 is 2,500.',
        'Sold 4 at 500, received 2,000',
        'Sold 6 at 150, received 900',
        'Sold 3 at 1,200, received 3,600',
      ],
      [
        'Which one is not a cost of the business?',
        "Your sister's birthday cake",
        'It is a gift from you, not from the shop.',
        'Rent of the shop',
        'Bags for the customers',
        'The taxi for the goods',
      ],
      [
        'Which line does not add up?',
        'Had 8,000, spent 2,500, left 6,500',
        '8,000 minus 2,500 is 5,500.',
        'Had 5,000, spent 1,200, left 3,800',
        'Had 9,000, spent 4,500, left 4,500',
        'Had 3,000, spent 700, left 2,300',
      ],
    ],
    [
      n => {
        const cost = n(3, 30) * 100,
          more = n(1, 12) * 50,
          k = n(4, 20);
        return [
          `You buy at ${money(cost)} and sell at ${money(cost + more)}. What is your profit on ${k} pieces?`,
          more * k,
        ];
      },
      n => {
        const each = n(2, 10) * 100,
          k = n(10, 60);
        return [
          `Your rent is ${money(each * k)}. You earn ${money(each)} on each sale. How many sales to break even?`,
          k,
        ];
      },
    ],
  ),
  computing: task(
    {
      projector: ev(
        '{by}',
        'The projector says NO SIGNAL. Forty people look at the cable. Nobody moves.',
        [
          'Get up and fix it',
          0.7,
          'It was the other plug. You are a hero until Friday.',
          { friends: 0.5, grade: 0.15 },
          'Now it says it in Chinese.',
          { fun: 8 },
        ],
        ['"Turn it off and on again"', 'It works. Of course it works.', { fun: 6, grade: 0.1 }],
      ),
      paper: ev(
        '{by}',
        '"No computers today. Write your program on paper."',
        ['Write it, and run it in your head', 'You find a mistake before the computer could.', { grade: 0.2 }],
        ['Draw a very good keyboard', 'Larissa says that the space bar is too small.', { fun: 7 }],
      ),
      old: ev(
        '{by}',
        'He opens an old computer on the table. "Who can show me the memory?"',
        [
          'Point at the long green card',
          '"That is it. It forgets everything when the light goes, like you."',
          { grade: 0.2 },
        ],
        ['Point at the fan', '"That is the fan." The fan was easy to recognise.', { fun: 4 }],
      ),
      robot: ev(
        '{by}',
        'He is the robot today. "Give me the instructions to open the door."',
        [
          '"Walk three steps, then turn the handle"',
          'He walks into a chair. You forgot the chair. You will never forget a chair again.',
          { fun: 8, grade: 0.15 },
        ],
        [
          '"Open the door"',
          '"I do not know the word open." He stands there for a full minute.',
          { fun: 5, grade: 0.05 },
        ],
      ),
    },
    [
      [
        'What happens when you open a website?',
        'You type the address',
        'Your phone asks where that address is',
        'The server receives your question',
        'The page comes back',
        'The browser draws it',
      ],
      ['From the smallest to the biggest.', 'A bit', 'A byte', 'A kilobyte', 'A megabyte', 'A gigabyte'],
    ],
    [
      [
        'Which one is not a part inside the computer?',
        'The browser',
        'It is a program. You cannot touch it.',
        'The processor',
        'The memory',
        'The hard disk',
      ],
      [
        'Which one gives an answer to the computer, and does not get one from it?',
        'The keyboard',
        'You put things in with it. The others show things to you.',
        'The screen',
        'The printer',
        'The loudspeaker',
      ],
    ],
    [
      n => {
        const v = n(5, 31);
        return [`Write the binary number ${v.toString(2)} as an ordinary number.`, v];
      },
      n => {
        const a = n(2, 9),
          k = n(3, 8);
        return [`x starts at ${a}. A loop runs ${k} times and adds 3 to x each time. What is x at the end?`, a + 3 * k];
      },
    ],
  ),
  management: task(
    {
      late: ev(
        '{by}',
        '"You are the boss. Your best worker came late for the third time. What do you say?"',
        ['"What is happening? Tell me."', '"Her child was sick. Now you know something useful."', { grade: 0.2 }],
        ['"You are fired"', '"Congratulations. Now you do her work too."', { grade: 0.05, fun: 3 }],
        [
          'Say nothing',
          '"Then tomorrow everybody comes late." Somebody comes in late at that exact moment.',
          { fun: 6 },
        ],
      ),
      group: ev(
        '{by}',
        'Group work, five people, twenty minutes. Nobody wants to be the leader.',
        [
          'Lead it',
          0.7,
          'Everybody has one job, and you finish first.',
          { grade: 0.25, friends: 0.5, energy: -3 },
          'You end up doing it all alone. That was the lesson.',
          { grade: 0.15, energy: -6 },
        ],
        ['Offer to write', 'You write what everybody says. It becomes a good text.', { grade: 0.15 }],
        ['Bring the biscuits', 'You are the most important person of the group.', { cash: -300, friends: 0.6, fun: 6 }],
      ),
      tower: ev(
        '{by}',
        'Each table gets ten sheets of paper. "Build the highest tower. No glue."',
        ['Plan first, then build', 'Not the highest, but it is the only one still standing.', { fun: 8, grade: 0.15 }],
        [
          'Build at once, as high as you can',
          0.4,
          'It holds for exactly as long as the lecturer looks.',
          { fun: 14 },
          'It falls on Eric.',
          { fun: 8, friends: -0.2 },
        ],
      ),
      meeting: ev(
        '{by}',
        '"A meeting of ten people that lasts one hour. How long is it really?"',
        [
          '"Ten hours"',
          '"Ten hours of work, gone. Keep it short." Then she talks for fifty minutes.',
          { grade: 0.2, fun: 3 },
        ],
        ['"One hour, sir"', '"For the clock, yes."', { grade: 0.05 }],
      ),
    },
    [
      [
        'How do you give somebody a job?',
        'Say what the result must be',
        'Ask if they understood',
        'Let them do it their way',
        'Look at the result together',
      ],
      [
        'Your house has four problems. Which first?',
        'The kitchen is on fire',
        'The rent is due today',
        'The door makes a noise',
        'The wall needs paint',
      ],
    ],
    [
      [
        'Which one is a clear goal?',
        '20 new customers by 30 June',
        'You can count it, and it has a day.',
        'Do better than before',
        'Become the best',
        'Work harder every day',
      ],
      [
        'Which job can you not give to anybody else?',
        'Deciding where the company goes',
        'That one stays with the boss.',
        'Printing the flyers',
        'Answering the phone',
        'Cleaning the office',
      ],
    ],
    [
      n => {
        const p = n(2, 6),
          d = n(2, 8),
          q = p * 2;
        return [`${p} people finish a job in ${d * 2} days. How many days do ${q} people need, at the same speed?`, d];
      },
    ],
  ),
  communication: task(
    {
      stage: ev(
        '{by}',
        '"One minute, no paper. The subject is: rain. You."',
        [
          'Tell about the day the roof left',
          0.7,
          'They laugh at the right place. You feel it in your chest.',
          { company: 10, grade: 0.2 },
          'You lose the word "umbrella". It takes a while.',
          { fun: -3, grade: 0.1 },
        ],
        ['"Rain is water. Thank you."', 'The shortest speech of the year. He writes it down.', { fun: 8, grade: 0.05 }],
      ),
      silence: ev(
        '{by}',
        'He asks a question and then says nothing. Ten seconds. Twenty.',
        ['Wait too', '"Good. The one who waits, hears more." You keep that one for your customers.', { grade: 0.2 }],
        ['Say anything', 'You say "yes". The question was "why".', { fun: 5 }],
      ),
      angry: ev(
        '{by}',
        'He plays an angry customer. "Your thing does not work! I want my money!"',
        [
          '"I am sorry. Show me what happened."',
          'He stops shouting. "You see? It is hard to shout at somebody who listens."',
          { grade: 0.25 },
        ],
        ['"Did you read the instructions?"', 'He shouts louder. The class next door comes to look.', { fun: 7 }],
      ),
      whisper: ev(
        '{by}',
        'A sentence goes from ear to ear through all the rows. You are the last one.',
        [
          'Say what you heard',
          '"The goat of the minister eats Wi-Fi." It started as "The boat of my sister is white".',
          { fun: 12, company: 6 },
        ],
        ['Say something better', '"There is no class tomorrow." Half the room stands up.', { fun: 9, grade: -0.05 }],
      ),
    },
    [
      [
        'Put this email in order.',
        'Good morning, Mrs Ngo',
        'I am writing about the order of Monday',
        'Two boxes are missing',
        'Could you send them this week?',
        'Thank you, and good day',
      ],
      [
        'How do you build a short speech?',
        'Say what it is about',
        'Tell one story',
        'Say what it means',
        'Say what you want from them',
      ],
    ],
    [
      [
        'Which line would close the door?',
        'As I told you already',
        'It says: you did not listen.',
        'Tell me more',
        'What do you need?',
        'Did I understand you well?',
      ],
      [
        'Which one is a question that opens a conversation?',
        'What is the hardest part of your day?',
        'Nobody can answer it with yes or no.',
        'Do you like it?',
        'Is it good?',
        'You agree, no?',
      ],
    ],
  ),
  economics: task(
    {
      auction: ev(
        '{by}',
        'He holds up one cold bottle of water. The fan is off. "I start at 100."',
        ['"500!"', 'You drink, forty people watch. "And that is demand."', { cash: -500, energy: 5, fun: 5 }],
        [
          'Wait and watch the price',
          'It goes to 900. Outside it costs 200. Everybody writes that down.',
          { grade: 0.2 },
        ],
        ['Take out your own bottle', 'He stops. "A new seller enters the market."', { fun: 9, grade: 0.1 }],
      ),
      tomato: ev(
        '{by}',
        '"It rained for two weeks, and the tomatoes rotted. What does your mother say tonight?"',
        ['"That tomatoes are gold now"', '"Less supply, higher price. Your mother is an economist."', { grade: 0.2 }],
        ['"That I must eat less"', '"She is an economist too."', { fun: 6, grade: 0.1 }],
      ),
      queue: ev(
        '{by}',
        '"There are two hours tonight. Study, or a match. What does the match cost?"',
        [
          '"The two hours of studying"',
          '"Yes. What you did not do is the price." He looks pleased, and a little sad.',
          { grade: 0.2 },
        ],
        ['"The match is free, sir"', '"Nothing is free." He says it like his father said it.', { grade: 0.05 }],
      ),
      trade: ev(
        '{by}',
        'Everybody gets a sweet and may exchange it. You have mint. You hate mint.',
        [
          'Swap with Larissa',
          'She loves mint. You both got richer, and no sweet was made.',
          { fun: 8, friends: 0.3, grade: 0.1 },
        ],
        ['Keep it. It may go up', 'It melts.', { fun: 3 }],
      ),
    },
    [
      [
        'The price of bread goes up. What happens, step by step?',
        'Bread costs more',
        'Some people buy less of it',
        'Other people buy yams',
        'Yams become more expensive too',
      ],
      ['From the bag of flour to your hand.', 'The farmer', 'The mill', 'The baker', 'The shop', 'You'],
    ],
    [
      [
        'Which one goes together with a higher price?',
        'Fewer people can sell it',
        'When few people have it, they can ask for more.',
        'A new shop opens next door',
        'Nobody wants it any more',
        'It is on every corner',
      ],
      [
        'Which one is a fixed cost?',
        'The rent',
        'You pay it even when you sell nothing.',
        'The flour for each loaf',
        'The bag for each customer',
        'The petrol for each delivery',
      ],
    ],
    [
      n => {
        const p = n(4, 40) * 100,
          r = n(1, 5) * 10;
        return [
          `A bag of rice cost ${money(p)}. The price went up by ${r}%. What does it cost now?`,
          p + (p * r) / 100,
        ];
      },
      n => {
        const k = n(20, 90),
          down = n(5, 15);
        return [
          `At 200 you sell ${k} drinks a day. At 300 you sell ${k - down}. How much more or less money is that? Write only the difference.`,
          Math.abs((k - down) * 300 - k * 200),
        ];
      },
    ],
  ),
  maths: task(
    {
      board: ev(
        '{by}',
        'He holds out the chalk in your direction. The whole class starts to study the ceiling.',
        [
          'Take the chalk',
          0.65,
          'You write, he nods, and you walk back two centimetres taller.',
          { grade: 0.3, company: 5 },
          'You forget what seven times eight is. In front of Nadine.',
          { fun: -5, grade: 0.1 },
        ],
        ['Pass it to Steve', 'Steve wakes up with chalk in his hand.', { fun: 10, friends: -0.3 }],
      ),
      trick: ev(
        '{by}',
        '"I throw a coin. Five times heads. What comes now?"',
        ['"Half and half, like before"', '"The coin has no memory. Remember that when you bet."', { grade: 0.2 }],
        ['"Tails, it must be"', '"Many people lost a house with that sentence."', { grade: 0.05 }],
      ),
      birthday: ev(
        '{by}',
        '"There are forty of you. I bet that two have the same birthday. Who bets against me?"',
        [
          'Bet 500 against him',
          0.12,
          'Nobody shares a day. He pays, and he checks the list twice.',
          { cash: 500, fun: 12 },
          'The 3rd of May, twice. With forty people he wins nine times out of ten.',
          { cash: -500, grade: 0.15 },
        ],
        [
          'Do not bet',
          'Two people were born on the 3rd of May. "It happens nine times out of ten," he says.',
          { grade: 0.2 },
        ],
      ),
      shortcut: ev(
        '{by}',
        '"Add all the numbers from 1 to 100. You have ten minutes." He opens a newspaper.',
        [
          'Look for a trick',
          '1 and 100, 2 and 99... fifty pairs of 101. 5,050. The newspaper goes down.',
          { grade: 0.3 },
        ],
        ['Start adding', 'At 34 somebody asks you for a pen, and you start again.', { grade: 0.1, fun: -3 }],
      ),
    },
    [
      [
        'Solve 3x + 4 = 19. What do you do, and in which order?',
        'Take 4 away on both sides',
        'Write 3x = 15',
        'Divide both sides by 3',
        'Write x = 5',
      ],
      ['From the smallest to the biggest.', '1/8', '20%', '1/4', '0.3', 'One half'],
    ],
    [
      ['Which line is wrong?', '7 x 8 = 54', 'It is 56.', '6 x 9 = 54', '12 x 5 = 60', '9 x 9 = 81'],
      [
        'Which number does not belong?',
        '21',
        'It is 3 times 7. The others can only be divided by 1 and by themselves.',
        '13',
        '17',
        '23',
      ],
      [
        'Which one is not the same as the others?',
        '0.05',
        'It is 5%. The others are all one half.',
        '50%',
        '4/8',
        '0.5',
      ],
    ],
    [
      n => {
        const x = n(2, 12),
          a = n(2, 9),
          b = n(1, 20);
        return [`${a}x + ${b} = ${a * x + b}. What is x?`, x];
      },
      n => {
        const p = n(1, 9) * 10,
          of = n(2, 30) * 10;
        return [`What is ${p}% of ${of}?`, (p * of) / 100];
      },
      n => {
        const a = n(2, 9),
          d = n(2, 7);
        return [`What comes next? ${[0, 1, 2, 3].map(i => a + i * d).join(', ')}, ...`, a + 4 * d];
      },
      n => {
        const w = n(3, 15),
          h = n(3, 12);
        return [`A field is ${w} metres by ${h} metres. How many metres of fence go around it?`, 2 * (w + h)];
      },
    ],
  ),
  physics: task(
    {
      drop: ev(
        '{by}',
        'She holds a coin and a heavy book. "I let go of both. Which one lands first?"',
        ['"Together, almost"', 'One sound. The first row jumps.', { grade: 0.2 }],
        ['"The book, it is heavier"', 'One sound. You ask her to do it again. One sound.', { grade: 0.1, fun: 4 }],
      ),
      shock: ev(
        '{by}',
        'You must touch the metal ball. Everybody says that it is nothing.',
        ['Touch it', 'Your hair stands up. There will be photos.', { fun: 12, company: 6 }],
        ['Send Eric', 'Eric asks first who pays if he dies.', { fun: 9 }],
      ),
      circuit: ev(
        '{by}',
        'Two wires, a battery and a small lamp. Your lamp does not light up.',
        [
          'Follow the wire with your finger',
          'One end was loose. Light! You say "let there be" out loud.',
          { grade: 0.25, fun: 5 },
        ],
        [
          'Hit it',
          0.35,
          'It lights up. She did not see how.',
          { fun: 9 },
          'Now you need a new lamp.',
          { cash: -200, fun: -2 },
        ],
      ),
      bucket: ev(
        '{by}',
        'She swings a bucket of water around in a full circle, over her head. Not one drop falls. "Who is next?"',
        [
          'You are',
          0.55,
          'Not one drop. The class stands up.',
          { fun: 14, company: 8 },
          'You slowed down at the top. Never slow down at the top.',
          { fun: 6, energy: -3 },
        ],
        ['Take a photo from far away', 'A good photo of somebody else getting wet.', { fun: 6 }],
      ),
    },
    [
      [
        'How does the light get to your room?',
        'Water falls in the dam',
        'The turbine turns',
        'The generator makes current',
        'The current goes through the lines',
        'Your lamp lights up',
      ],
      ['From the slowest to the fastest.', 'A person walking', 'An okada in traffic', 'Sound', 'Light'],
    ],
    [
      [
        'Which one does not let current through?',
        'A plastic spoon',
        'That is why wires have plastic around them.',
        'A copper wire',
        'An iron nail',
        'Salt water',
      ],
      [
        'Which unit does not measure energy or power?',
        'The metre',
        'It measures length.',
        'The watt',
        'The joule',
        'The kilowatt-hour',
      ],
    ],
    [
      n => {
        const i = n(2, 9),
          r = n(2, 15);
        return [`A current of ${i} amps goes through ${r} ohms. How many volts?`, i * r];
      },
      n => {
        const v = n(3, 12) * 10,
          h = n(2, 5);
        return [`A bus does ${v * h} km in ${h} hours. What is its speed, in km an hour?`, v];
      },
    ],
  ),
  software: task(
    {
      demo: ev(
        '{by}',
        '"Show us what you have. Now, on the big screen." Your last change was at two in the morning.',
        [
          'Show it',
          0.6,
          'It works. You do not breathe until it is over.',
          { grade: 0.25, hype: 3, fun: 6 },
          'It crashes on the first click. "Good. Now we have something to learn from."',
          { grade: 0.15, bugs: -1 },
        ],
        ['"The Wi-Fi is down, Madame"', '"Then show it without Wi-Fi." You both know.', { fun: 3 }],
      ),
      review: ev(
        '{by}',
        'You swap code with Nadine. She found four problems in yours before you opened hers.',
        [
          'Ask her to explain each one',
          'It stings for a minute, and helps for years.',
          { points: 5, bugs: -2, friends: 0.3 },
        ],
        ['Look for five in hers', 'You find one. She says thank you, which is worse.', { grade: 0.15 }],
      ),
      estimate: ev(
        '{by}',
        '"How long do you need for a login page? Say a number."',
        ['"Two hours"', 'She writes: two days. "I have met programmers before."', { grade: 0.1, fun: 5 }],
        ['"Two days, and one for testing"', '"This one has suffered already."', { grade: 0.2 }],
      ),
      duck: ev(
        '{by}',
        'She puts a rubber duck on your table. "Explain your bug to it. Out loud."',
        [
          'Explain it to the duck',
          'Halfway through, you stop. You see it. The duck says nothing.',
          { bugs: -3, grade: 0.1, fun: 5 },
        ],
        ['"I do not talk to ducks"', 'Steve does. He tells it about his weekend.', { fun: 8 }],
      ),
    },
    [
      [
        'A new function, from first to last.',
        'Ask what it must do',
        'Write it',
        'Test it',
        'Give it to the users',
        'Listen to what they say',
      ],
      [
        'A user reports a bug. What do you do?',
        'Make it happen on your own phone',
        'Find the line',
        'Repair it',
        'Test it again',
        'Tell the user',
      ],
    ],
    [
      [
        'Total of a basket. Which line has the bug?',
        'total = price',
        'It forgets everything before. It must be total = total + price.',
        'total = 0',
        'for each price in the basket:',
        'show total',
      ],
      [
        'Which message helps the next programmer?',
        'Fix wrong price when the basket is empty',
        'You know what changed without opening it.',
        'update',
        'final version 2',
        'it works now!!',
      ],
    ],
    [
      n => {
        const a = n(1, 9),
          b = n(1, 9);
        return [`a = ${a}, b = ${b}. Then: a = a + b, b = a * 2. What is b?`, (a + b) * 2];
      },
    ],
  ),
  security: task(
    {
      paper: ev(
        '{by}',
        'He walks through the rows and reads the screens out loud. Yours says: password 12345.',
        ['Change it now', 'You choose four odd words. He nods, and goes to scare somebody else.', { grade: 0.2 }],
        ['"It is only for class, sir"', '"And for your email?" Silence. "And for your bank?"', { fun: -3, grade: 0.1 }],
      ),
      call: ev(
        '{by}',
        'He calls Eric from the corridor. "This is your bank. Please read me the code that you received."',
        ['Shout "Do not!"', 'Eric had read four of the six numbers. He owes you lunch.', { friends: 0.5, food: 5 }],
        [
          'Let him learn',
          'Eric reads all six. The class groans. Nobody here will ever do it again.',
          { fun: 9, grade: 0.15 },
        ],
      ),
      key: ev(
        '{by}',
        'A USB key lies on the floor, with a label: "Exam answers".',
        ['Bring it to him', '"I dropped nine today. You are the first one who brought it back."', { grade: 0.3 }],
        [
          'Put it in your laptop',
          'A cat fills your screen. "Hello," says the cat. He is behind you.',
          { fun: 7, bugs: 2 },
        ],
      ),
      lock: ev(
        '{by}',
        'Larissa goes out and leaves her laptop open. He winks at you.',
        ['Lock it for her', 'She comes back and says nothing. Then she says thank you.', { friends: 0.4 }],
        [
          'Write in her name: "I bring cake for all"',
          'On Friday there is cake. It worked too well.',
          { fun: 12, food: 4, friends: -0.2 },
        ],
      ),
    },
    [
      [
        'Somebody is in your account. What do you do, in order?',
        'Change the password',
        'Log out all the other phones',
        'Turn on the second code',
        'Tell your contacts',
      ],
      [
        'From the weakest to the strongest password.',
        '1234',
        'Your name',
        'Your name and your year of birth',
        'Four odd words in a row',
      ],
    ],
    [
      [
        'Which message is a trap?',
        'You won! Send your PIN to receive 500,000',
        'Nobody who gives you money needs your PIN.',
        'Your parcel is at the agency, bring your ID card',
        'Your order is ready',
        'The class is in room 4 today',
      ],
      [
        'Which address is not the real one of "mybank.cm"?',
        'mybank.cm.login-help.net',
        'Read it from the end: it belongs to login-help.net.',
        'www.mybank.cm',
        'mybank.cm/login',
        'help.mybank.cm',
      ],
    ],
  ),
  data: task(
    {
      survey: ev(
        '{by}',
        '"Ask ten people how they came to school. You have five minutes. Go!"',
        [
          'Ask people you do not know',
          'Six okadas, three taxis, and one who says "with difficulty".',
          { grade: 0.2, company: 8 },
        ],
        ['Ask your own table twice', '"Strange. Everybody comes with Steve."', { fun: 6 }],
      ),
      average: ev(
        '{by}',
        '"Nine people here have 1,000 in their pocket. Now a minister with 1,000,000 walks in. On average you are all rich. Are you?"',
        ['"No. Look at the one in the middle"', '"The median! Somebody read the book."', { grade: 0.25 }],
        ['"Yes!"', '"Then buy us lunch." You check your pocket.', { fun: 7 }],
      ),
      chart: ev(
        '{by}',
        'A chart on the board: sales look three times as high. The axis starts at 95.',
        [
          'Say it out loud: "It starts at 95"',
          '"Never trust a chart before its axis." The front row turns around to look at you.',
          { grade: 0.25 },
        ],
        ['Clap', 'Everybody claps. Then the axis is shown again, slowly.', { fun: 6 }],
      ),
      cause: ev(
        '{by}',
        '"When more umbrellas are sold, more taxis are full. So umbrellas fill taxis?"',
        [
          '"No, the rain does both"',
          '"Exactly. Look for the rain." You will think of that in front of your own numbers.',
          { grade: 0.25 },
        ],
        [
          '"Then we must forbid umbrellas"',
          'You are made minister of umbrellas for the rest of the class.',
          { fun: 9 },
        ],
      ),
    },
    [
      [
        'How do you answer a question with numbers?',
        'Say exactly what you want to know',
        'Collect the numbers',
        'Throw out the broken ones',
        'Make the chart',
        'Decide something',
      ],
      [
        'From the least likely to the most likely.',
        'Six on a die, three times in a row',
        'Six on a die',
        'Heads with a coin',
        'Not a six on a die',
      ],
    ],
    [
      [
        'Ages in a class of students. Which one is a typing error?',
        '191',
        'Somebody wanted to write 19.',
        '19',
        '22',
        '24',
      ],
      [
        'Which question gives an honest answer?',
        'How often did you use it last week?',
        'It asks what they did, not what they want to please you with.',
        'You love our app, no?',
        'Would you maybe buy it one day?',
        'How great is it?',
      ],
    ],
    [
      n => {
        const m = n(5, 30),
          a = n(1, 4),
          b = n(1, 4);
        return [`What is the average of ${m - a}, ${m + a}, ${m - b} and ${m + b}?`, m];
      },
      n => {
        const m = n(8, 20),
          list = [m - n(3, 6), m - n(1, 2), m, m + n(1, 3), m + n(20, 60)],
          mixed = [3, 0, 4, 2, 1].map(i => list[i]);
        return [`What is the median (the one in the middle) of ${mixed.join(', ')}?`, m];
      },
    ],
  ),
  networks: task(
    {
      cable: ev(
        '{by}',
        'Everybody makes a network cable. Eight thin wires, eight colours, one order.',
        [
          'Work slowly',
          0.7,
          'All eight lights are green. You put it in your bag like a medal.',
          { grade: 0.25, fun: 5 },
          'Seven lights. Seven is nothing.',
          { grade: 0.1, fun: -2 },
        ],
        ['Borrow the one of Larissa', 'It has her name on it. In four places.', { fun: 5, friends: -0.2 }],
      ),
      wifi: ev(
        '{by}',
        'The Wi-Fi is slow. He writes on the board who uses it. You are at the top.',
        [
          '"I am sending my app to the server!"',
          '"At least it is not films." He looks at Steve.',
          { points: 4, fun: 4 },
        ],
        ['Turn it off', 'The whole room says "ahhh" as their pages open.', { friends: 0.4 }],
      ),
      human: ev(
        '{by}',
        'You are all a network now. A paper must go from Eric to Nadine, but nobody may stand up.',
        [
          'Pass it to the one who sits closest to her',
          'Four hands. He measures the time. "That was routing."',
          { grade: 0.2, company: 6 },
        ],
        [
          'Throw it',
          0.3,
          'Straight into her hands. "Wireless," says the lecturer.',
          { fun: 14 },
          'It lands on his table. "Packet lost."',
          { fun: 9 },
        ],
      ),
      cut: ev(
        '{by}',
        '"An excavator cut the cable of the whole town. What still works on your phone?"',
        [
          '"What I saved on it"',
          '"So build things that can wait for the network." You write that on your hand.',
          { grade: 0.2, points: 2 },
        ],
        ['"The torch"', '"The most used app of this country." He is not wrong.', { fun: 8 }],
      ),
    },
    [
      [
        'Your message to a friend. Which way does it go?',
        'Your phone',
        'The mast on the hill',
        'The cable',
        'The server',
        "Your friend's phone",
      ],
      [
        'The internet is dead at home. What do you check, in order?',
        'Is there light?',
        'Is the box on?',
        'Is the cable in?',
        'Does it work on another phone?',
        'Then call the company',
      ],
    ],
    [
      [
        'Which one is not an ordinary IP address?',
        '192.168.1.300',
        'Each number goes from 0 to 255.',
        '192.168.1.30',
        '10.0.0.1',
        '172.16.0.5',
      ],
      [
        'Which one is not a reason to put your app in the cloud?',
        'It never costs anything',
        'You pay every month, and more when people come.',
        'It stays on when your light goes',
        'You can add power in a minute',
        'Somebody else changes the broken disk',
      ],
    ],
    [
      n => {
        const mb = n(2, 12) * 10,
          s = n(2, 9);
        return [`A file is ${mb * s} megabytes. You download ${mb} megabytes a second. How many seconds?`, s];
      },
    ],
  ),
  ai: task(
    {
      sure: ev(
        '{by}',
        'The machine on the screen says: "The capital of Cameroon is Douala. I am 98% sure."',
        [
          'Raise your hand: "It is Yaoundé"',
          '"Sure and right are two different things." The machine says sorry, also with 98%.',
          { grade: 0.25, fun: 4 },
        ],
        ['Write down Douala', 'Nadine looks at your page, then at you.', { fun: -3 }],
      ),
      teach: ev(
        '{by}',
        'You teach a small program to know a goat. You have ten photos.',
        [
          'Take ten very different goats',
          'It knows the eleventh goat. The class claps for a goat.',
          { grade: 0.25, fun: 6 },
        ],
        ['Use the same goat ten times', 'It says that your lecturer is a goat. With 91%.', { fun: 13 }],
      ),
      job: ev(
        '{by}',
        '"Will this take your job?" The room goes quiet.',
        ['"It will take the boring part of it"', '"Then be good at the other part."', { grade: 0.2, energy: 3 }],
        ['"It can have my homework"', '"It has it already. I can see that." Half the class looks down.', { fun: 9 }],
      ),
      prompt: ev(
        '{by}',
        '"Everybody asks the machine for the same thing: a slogan for soap. The best question wins."',
        [
          'Say who it is for and give an example',
          'Yours sounds like a person. You keep the way you asked.',
          { grade: 0.2, points: 3 },
        ],
        ['"Make it good"', '"Good soap for good people." It did what you asked.', { fun: 6 }],
      ),
    },
    [
      [
        'How does a machine learn to know spam?',
        'Collect many old messages',
        'Say which ones were spam',
        'Let it look for what they share',
        'Test it with messages it never saw',
        'Let it watch your inbox',
      ],
      [
        'Before you believe an answer of the machine.',
        'Read all of it',
        'Ask where it comes from',
        'Check that in another place',
        'Then use it',
      ],
    ],
    [
      [
        'Which job is a bad one for a machine alone?',
        'Deciding who goes to prison',
        'It learns the mistakes of the past, and nobody can ask it why.',
        'Sorting photos by colour',
        'Finding a word in 1,000 pages',
        "Guessing tomorrow's traffic",
      ],
      [
        'It must know tomatoes. Which photo harms the training?',
        'An apple with the name "tomato"',
        'A wrong label teaches a wrong thing.',
        'A green tomato',
        'A tomato in the rain',
        'A cut tomato',
      ],
    ],
    [
      n => {
        const right = n(12, 19) * 5;
        return [`The machine got ${right * 2} of 200 photos right. How many percent is that?`, right];
      },
    ],
  ),
  design: task(
    {
      grandma: ev(
        '{by}',
        '"Your grandmother is holding your app. What does she press first?"',
        [
          'Draw it from her side',
          'You make one button bigger and remove four. It hurts, and it is better.',
          { points: 5, grade: 0.15 },
        ],
        [
          '"She presses the call button and calls me"',
          '"Then put the phone number on the first page." It is a real answer.',
          { fun: 7, points: 3 },
        ],
      ),
      colours: ev(
        '{by}',
        'She turns off the colours on your screen. All your buttons are the same grey now.',
        [
          'Add words and shapes',
          '"Some people never see your red. Now they can use it too."',
          { points: 4, grade: 0.2 },
        ],
        ['Turn the colours back on', 'She turns them off again. She has more time than you.', { fun: 4 }],
      ),
      critique: ev(
        '{by}',
        'All the drawings hang on the wall. Everybody puts one red dot on what confuses them. Yours has eleven.',
        ['Ask them why', 'It was one word. Eleven people did not know what "sync" means.', { points: 6, grade: 0.1 }],
        [
          'Say that they did not understand it',
          '"Exactly," says the lecturer. "They did not understand it."',
          { fun: -3, grade: 0.1 },
        ],
      ),
      paper: ev(
        '{by}',
        '"Make your app out of paper. Your neighbour is the user. You are the computer."',
        [
          'Play the computer',
          'Steve presses the paper with his whole hand. You learn a lot about users.',
          { fun: 10, points: 4 },
        ],
        [
          'Draw a loading screen',
          'You hold it up for five minutes. She lets you. Then she asks to see the next page.',
          { fun: 7 },
        ],
      ),
    },
    [
      [
        'How do you design a page?',
        'Ask who will use it',
        'Draw it on paper',
        'Let somebody try the drawing',
        'Change what confused them',
        'Build it',
      ],
      [
        'What should the eye see first, and then?',
        'What this page is',
        'What you can do here',
        'The details',
        'The small print',
      ],
    ],
    [
      [
        'Which button text is the clearest?',
        'Send 5,000 to Mum',
        'You know what happens before you press it.',
        'OK',
        'Submit',
        'Continue',
      ],
      [
        'Which one makes a page harder to use?',
        'Seven kinds of letters',
        'The eye does not know what matters.',
        'Space around the text',
        'Big buttons for thumbs',
        'Dark letters on a light page',
      ],
    ],
  ),
  crypto: task(
    {
      note: ev(
        '{by}',
        'A paper comes from the back row, all in secret letters: "GPPE BU UXP".',
        ['Move each letter back by one', '"FOOD AT TWO". You are there at two.', { food: 6, fun: 8, friends: 0.3 }],
        [
          'Give it to the lecturer',
          '"One letter forward. Children do this." The back row does not wave at you any more.',
          { grade: 0.1, friends: -0.3 },
        ],
      ),
      box: ev(
        '{by}',
        '"Send a secret in a box, but you and your friend have no key in common. How?"',
        [
          '"I put my lock on it, he adds his, I take mine off"',
          'The chalk stops. "Who told you that?" Nobody did.',
          { grade: 0.35 },
        ],
        ['"I send the key first"', '"With the same taxi driver?" Ah.', { grade: 0.1, fun: 3 }],
      ),
      dice: ev(
        '{by}',
        '"Write down fifty random coin throws, but do not throw a coin. I will know."',
        [
          'Write them out of your head',
          '"You never wrote five heads in a row. Real chance does." Everybody is caught.',
          { grade: 0.2 },
        ],
        [
          'Throw a coin under the table',
          '"This one is real." You say nothing about the noise.',
          { grade: 0.15, fun: 5 },
        ],
      ),
      finger: ev(
        '{by}',
        '"I change one letter in this book. How do you find out, without reading it all?"',
        [
          '"Compare the fingerprint of the file"',
          '"One letter, and the whole fingerprint is another one."',
          { grade: 0.25 },
        ],
        ['"Ask Nadine, she reads it all anyway"', 'Nadine is already on page nine.', { fun: 7 }],
      ),
    },
    [
      [
        'Ada sends Ben a secret with a public key. In which order?',
        'Ben makes two keys',
        'Ben gives everybody the public one',
        'Ada locks the message with it',
        'The locked message travels',
        'Ben opens it with his private key',
      ],
      [
        'How do you store the password of a user?',
        'Add some random letters to it',
        'Make a fingerprint of it all',
        'Save only the fingerprint',
        'Compare fingerprints at the next login',
      ],
    ],
    [
      [
        'Which one must you never share?',
        'The private key',
        'The rest was made to be shown.',
        'The public key',
        'The locked message',
        'The name of the method',
      ],
      [
        'Which one is only hidden, and not locked?',
        'A message written backwards',
        'Anybody who looks at it for a minute can read it.',
        'A chat with end-to-end encryption',
        'A page with https',
        'A disk with a password',
      ],
    ],
    [
      n => {
        const p = [2, 3, 5, 7][n(0, 3)],
          q = [11, 13, 17, 19, 23][n(0, 4)];
        return [`${p * q} is two prime numbers multiplied. One of them is ${p}. What is the other one?`, q];
      },
      n => {
        const m = n(5, 12),
          k = n(1, 4),
          r = n(1, 4);
        return [`What is left when you divide ${m * k + r} by ${m}?`, r];
      },
    ],
  ),
  hacking: task(
    {
      badge: ev(
        '{by}',
        '"Get into the staff room. No breaking, no lying about who you are. I called them, they know."',
        [
          'Carry four boxes and wait at the door',
          'Somebody holds it open for you. They always hold it open.',
          { grade: 0.25, fun: 9 },
        ],
        ['Knock, and ask', '"Come in." The class is speechless. It was never locked.', { fun: 8, grade: 0.15 }],
      ),
      own: ev(
        '{by}',
        '"Open your own project. Try to break it. You have permission, it is yours."',
        [
          'Type nonsense in every box',
          'It takes a name with 900 letters. It does not take it well.',
          { bugs: -4, grade: 0.1 },
        ],
        [
          '"Mine is safe"',
          'Larissa needs forty seconds. She is polite about it.',
          { bugs: 2, friends: 0.2, grade: 0.1 },
        ],
      ),
      offer: ev(
        'Somebody behind you',
        '"You can hack, no? 20,000 if you open the phone of my girlfriend."',
        [
          '"No. And tell her to change her code"',
          'Madame Zra heard it. She does not say it, but you have her respect.',
          { grade: 0.2, school: 1 },
        ],
        [
          '"Talk to her instead"',
          'He looks at you as if you had spoken Chinese. Then he goes out to call her.',
          { company: 6 },
        ],
      ),
      report: ev(
        '{by}',
        '"You found a hole in the app of a bank. What is the first thing you do?"',
        [
          'Write to the bank',
          '"And you wait for the answer before you talk about it. That is the whole job."',
          { grade: 0.25 },
        ],
        ['Post it, for the likes', '"Then I visit you in prison. I will bring oranges."', { fun: 6 }],
      ),
    },
    [
      [
        'A test of a system, with a contract. In which order?',
        'Get the permission in writing',
        'Look at what is there',
        'Try to get in',
        'Write down how you did it',
        'Help them close it',
      ],
      [
        'How does a thief get into an account by phone?',
        'He finds your number',
        'He says that he is from your bank',
        'He makes you afraid',
        'He asks for the code',
        'He is in',
      ],
    ],
    [
      [
        'Which one is legal?',
        'Testing your own website',
        'It is yours. The others need permission first, in writing.',
        'Testing the site of a rival',
        "Reading a friend's messages",
        'Guessing the Wi-Fi of the café',
      ],
      [
        'A visitor typed these in the "name" box. Which one is an attack?',
        "' OR 1=1 --",
        'It tries to talk to the database behind the box.',
        "Jean-Paul N'Diaye",
        'Marie 2',
        '???',
      ],
    ],
  ),
  databases: task(
    {
      twice: ev(
        '{by}',
        'The class list has "Junior", "junior" and "JUNIOR ". "How many people are that?"',
        [
          '"One, and a messy form"',
          '"Clean it when it comes in, not after." Junior feels very important.',
          { grade: 0.25, fun: 4 },
        ],
        ['"Three"', 'Three Juniors must now do the homework. He is not happy with you.', { fun: 9, friends: -0.1 }],
      ),
      lost: ev(
        '{by}',
        'He pulls out the plug of the old server. "Your data is gone. When was your last copy?"',
        [
          '"Last night, on another machine"',
          '"Give this person a chair." You already have a chair. You sit straighter.',
          { grade: 0.25 },
        ],
        [
          '"What copy?"',
          'He lets the silence work. You make a copy of your app under the table.',
          { bugs: -2, grade: 0.05 },
        ],
      ),
      market: ev(
        '{by}',
        '"Turn the market into tables. Who sells what, to whom, for how much?"',
        [
          'Sellers, goods and sales: three tables',
          'It fits. Ma Solange is row number one.',
          { grade: 0.25, points: 3 },
        ],
        [
          'One very big table',
          'You write "Ma Solange, tomatoes" forty times. At thirty you understand.',
          { grade: 0.15, energy: -3 },
        ],
      ),
      drop: ev(
        '{by}',
        'Steve typed DELETE and forgot WHERE. Four hundred students do not exist any more.',
        [
          'Bring back the copy',
          'You have them back in a minute. Steve wants to name his first child after you.',
          { friends: 0.6, grade: 0.15 },
        ],
        ['"No students, no exam"', 'For one beautiful minute, the whole class agrees.', { fun: 11 }],
      ),
    },
    [
      [
        'A customer buys something. What do you save, in order?',
        'Check that it is in stock',
        'Write the sale',
        'Take one from the stock',
        'Send the receipt',
      ],
      ['From the smallest to the biggest.', 'One field', 'One row', 'One table', 'The whole database'],
    ],
    [
      [
        'Phone numbers in a table. Which row is broken?',
        'Nadine, 6 77 ab 41 08',
        'Somebody typed letters in a number.',
        'Eric, 6 91 20 55 14',
        'Steve, 6 70 33 12 90',
        'Larissa, 6 55 08 71 26',
      ],
      [
        'Which one can be the key of a student?',
        'The student number',
        'It is different for everybody, and it never changes.',
        'The first name',
        'The age',
        'The village',
      ],
    ],
    [
      n => {
        const a = n(4, 30),
          b = n(2, 15);
        return [`A table has ${a + b} sales. SELECT ... WHERE paid = "no" gives ${b} rows. How many are paid?`, a];
      },
    ],
  ),
};
