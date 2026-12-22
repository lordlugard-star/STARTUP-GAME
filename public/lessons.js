// What the university teaches, and what school says to you. Only words live here, so it is safe to change.
// All of it was written by Claude for Lugard to review.
//
// A course: its name, a short one for the timetable, who teaches it, what the lecturer says when you greet them,
// the favour they can do for your startup (its numbers are under campus.favours in balance.json), and four lessons.
// Two lessons are taught in a semester, the other two in the next one.
// A lesson: its title, what the lecturer says, and two questions. The right answer comes first, then two wrong ones.
const course = (name, by, look, says, favour, lessons, short = name) => ({
  name,
  short,
  by,
  look,
  says,
  favour,
  lessons: lessons.map(([title, teach, ...quiz]) => ({ title, teach, quiz })),
});

export const COURSES = {
  marketing: course(
    'Marketing',
    'Madame Ekane',
    { shirt: 0xd6336c, hairStyle: 'bob' },
    'If you are talking to everybody, nobody is listening.',
    { label: 'Fix your message', text: 'She crosses out nine of your ten words. "Now it sells."' },
    [
      [
        'Who it is for',
        'Choose one group of people and speak to them first. A product for everybody is a product for nobody.',
        [
          'You sell a debt book for shops. Who do you talk to first?',
          'Shopkeepers on one street',
          'Everybody in the country',
          'People who never buy anything',
        ],
        [
          'What is a target group?',
          'The people most likely to need it',
          'Everybody who saw your poster',
          'Your own family',
        ],
      ],
      [
        'The promise',
        'People do not buy what it does. They buy what gets better for them.',
        [
          'Which line sells a study app best?',
          'Pass your exam with one hour a day',
          'Built with modern technology',
          'Version 2.1 is out now',
        ],
        ['What is a benefit?', 'What gets better for the customer', 'A list of functions', 'The colour of the logo'],
      ],
      [
        'The cost of a customer',
        'Divide the money you spent by the customers who came.',
        ['You spend 20,000 on flyers and 10 people buy. What did one customer cost?', '2,000', '200', '10,000'],
        [
          'A customer costs you 3,000 and brings you 2,000 in all. You get more of them. What happens?',
          'You lose more',
          'You earn more',
          'Nothing changes',
        ],
      ],
      [
        'Word of mouth',
        'A happy customer brings the next one for free.',
        ['Ten users each bring one friend. How many users do you have now?', '20', '11', '100'],
        [
          'What makes people tell a friend?',
          'It solved a real problem for them',
          'It has a long name',
          'You asked them ten times a day',
        ],
      ],
    ],
  ),
  accounting: course(
    'Accounting',
    'Mr Eloundou',
    { shirt: 0x8f3b2c, hairStyle: 'fade' },
    'Show me your receipts, and I will tell you who you are.',
    { label: 'Check your books', text: 'He finds money you forgot to ask for. "It was on page two."' },
    [
      [
        'Profit',
        'Profit is what you sell for, minus everything it cost you.',
        ['You buy phones for 40,000 and sell them for 52,000. What is your profit?', '12,000', '52,000', '92,000'],
        [
          'You sell for 90,000. The goods cost 50,000 and the taxi 5,000. What is your profit?',
          '35,000',
          '40,000',
          '90,000',
        ],
      ],
      [
        'Break-even',
        'You break even when what you earn covers what you spend, exactly.',
        ['Rent is 30,000. You earn 500 on each plate. How many plates to break even?', '60', '15', '600'],
        ['Your costs are 24,000 a month. Each customer brings 800. How many to break even?', '30', '24', '80'],
      ],
      [
        'Simple interest',
        'Interest is the loan, times the rate, times the years.',
        [
          'You borrow 100,000 at 5% a year, simple interest. What is the interest after two years?',
          '10,000',
          '5,000',
          '25,000',
        ],
        [
          'You lend 50,000 at 10% a year, simple interest. How much do you get back after one year?',
          '55,000',
          '60,000',
          '5,000',
        ],
      ],
      [
        'Cash flow',
        'A sale on paper is not cash. Cash is what is in your hand.',
        ['You sold for 80,000, but 30,000 is still unpaid. How much cash came in?', '50,000', '80,000', '110,000'],
        [
          'You have 20,000. Rent of 30,000 is due today. A client pays you 40,000 next week. What is wrong?',
          'You do not have the cash today',
          'You are making a loss',
          'Nothing is wrong',
        ],
      ],
    ],
  ),
  computing: course(
    'Computing',
    'Mr Ndi',
    { shirt: 0x2b4a7d, hairStyle: 'short' },
    'You are not lazy. You are absent.',
    { label: 'Read your code', text: 'He reads it with a red pen, on paper. It hurts, and then it works.' },
    [
      [
        'Bits and bytes',
        'One byte is 8 bits. A simple letter takes one byte.',
        ['How many bits are in 4 bytes?', '32', '12', '4'],
        ['How many bits does the word "okada" take?', '40', '5', '13'],
      ],
      [
        'Binary',
        'Binary has only 0 and 1. Each place is worth double the place on its right.',
        ['What is binary 101 in normal numbers?', '5', '3', '101'],
        ['How do you write 6 in binary?', '110', '101', '011'],
      ],
      [
        'Loops',
        'A loop repeats the same steps until it is told to stop.',
        ['A loop adds the numbers from 1 to 5. What is the total?', '15', '5', '10'],
        ['You start with 1 and a loop doubles it three times. What do you have?', '8', '6', '3'],
      ],
      [
        'Search',
        'In a sorted list, look in the middle and throw away half each time.',
        ['You halve a list of 8 names until one is left. How many steps?', '3', '8', '4'],
        ['Halving only works if the list is...', 'Sorted', 'Short', 'Full of numbers'],
      ],
    ],
  ),
  management: course(
    'Management',
    'Madame Abena',
    { shirt: 0x5a2a6b, hairStyle: 'bun' },
    'A plan with no date is a dream.',
    { label: 'Tidy your week', text: 'She cuts your list of twenty things down to four. You can breathe again.' },
    [
      [
        'Priorities',
        'First do what is important and has a deadline.',
        [
          'Which one comes first?',
          'The bug that stops people from paying today',
          'A new colour for the logo',
          'Sorting old files',
        ],
        [
          'It is important, but it has no deadline. What do you do?',
          'Give it a day in your calendar',
          'Forget it',
          'Wait until it is urgent',
        ],
      ],
      [
        'Giving work to others',
        'Say what you want and by when. Then let the person work.',
        [
          'Which order is clear?',
          'Send me ten customer names by Friday',
          'Do something about the customers',
          'Work harder',
        ],
        [
          'You gave a job to a teammate. What now?',
          'Check on the day you agreed',
          'Ask every ten minutes',
          'Do the job yourself as well',
        ],
      ],
      [
        'Goals',
        'A good goal has a number and a date.',
        ['Which one is a good goal?', '50 users by the end of the month', 'Become very big', 'Get more users'],
        ['You have 30 of the 50 users you wanted. How far are you?', '60%', '30%', '20%'],
      ],
      [
        'Ending a quarrel',
        'Talk about the problem, not about the person.',
        [
          'Two teammates argue. What do you say first?',
          'Tell me what happened, one after the other',
          'Which one of you is guilty?',
          'Stop, or you are both out',
        ],
        [
          'Which sentence is about the problem?',
          'The file came two days late',
          'You are always lazy',
          'Nobody can work with you',
        ],
      ],
    ],
    'Manage',
  ),
  communication: course(
    'Communication',
    'Mr Njoya',
    { shirt: 0x13807b, hairStyle: 'locs' },
    'Say it again, with half of the words.',
    {
      label: 'Practise a hard talk',
      text: 'He plays your father, and he is good at it. You go home and call the real one.',
    },
    [
      [
        'Say it short',
        'Put the most important thing in the first sentence.',
        [
          'How do you start a message to an investor?',
          'We have 200 paying users',
          'I was born in a small village',
          'I hope that you have a minute, or maybe two',
        ],
        ['Where does the most important thing go?', 'At the start', 'In the middle', 'At the end'],
      ],
      [
        'Listening',
        'Ask, wait, and say back what you heard.',
        [
          'A customer complains. What do you do first?',
          'Let them finish',
          'Explain why they are wrong',
          'Offer them something new',
        ],
        [
          'Which question makes people talk the most?',
          'How do you do it today?',
          'Do you like it?',
          'Is it good or bad?',
        ],
      ],
      [
        'Bad news',
        'Give bad news early, and bring a plan with it.',
        [
          'You will be late for a client. When do you say it?',
          'As soon as you know',
          'After the deadline',
          'If they ask',
        ],
        ['What do you bring together with bad news?', 'What you will do about it', 'Somebody to blame', 'A joke'],
      ],
      [
        'Telling a story',
        'A good story has one person, one problem, and an end.',
        [
          'Which one is a story?',
          'Ma Solange lost her notebook. Now she knows who owes her',
          'Our app has nine functions',
          'Shops are important',
        ],
        ['Who is a customer story about?', 'One real person', 'All customers at once', 'Nobody'],
      ],
    ],
    'Comms',
  ),
  economics: course(
    'Economics',
    'Dr Wamba',
    { shirt: 0x5b6b74, hairStyle: 'none' },
    'Nothing is free. Somebody always pays.',
    { label: 'Find where demand is', text: 'He draws two lines on a napkin, and a circle. "Go and sell there."' },
    [
      [
        'Supply and demand',
        'When many people want it and few sell it, the price goes up.',
        [
          'It rains, and everybody wants a taxi. What happens to the price?',
          'It goes up',
          'It goes down',
          'Taxis become free',
        ],
        [
          'Ten new phone shops open on one street. What happens to the prices there?',
          'They go down',
          'They go up',
          'They double',
        ],
      ],
      [
        'What a choice costs',
        'The cost of a choice is the best thing that you gave up for it.',
        [
          'You could work today for 8,000. You stay home and build your app. What did the day cost you?',
          '8,000',
          'Nothing',
          '800',
        ],
        [
          'The concert is free, but it takes your study time. What does it cost you?',
          'The study time',
          'Nothing at all',
          'The price of a ticket',
        ],
      ],
      [
        'Inflation',
        'Inflation means that the same money buys less.',
        ['Bread was 200 and now it is 250. How much did it go up?', '25%', '50%', '20%'],
        [
          'Prices go up by 10% and your pay stays the same. What can you buy now?',
          'Less than before',
          'More than before',
          'The same as before',
        ],
      ],
      [
        'Growing big',
        'Some costs stay the same however many people you serve. So each person costs you less.',
        ['A server costs 10,000 a month. What is that for each of 100 users?', '100', '1,000', '10'],
        ['The same server now serves 1,000 users. What is that for each one?', '10', '100', '1'],
      ],
    ],
  ),
  maths: course(
    'Maths',
    'Mr Tabi',
    { shirt: 0x3b62c4, hairStyle: 'afro' },
    'The number does not care how you feel.',
    {
      label: 'Work out your prices',
      text: 'One small mistake in your sheet, every day, for weeks. He fixes it in a minute.',
    },
    [
      [
        'Percentages',
        '10% of a number is that number divided by 10. 25% is a quarter of it.',
        ['What is 15% of 20,000?', '3,000', '1,500', '5,000'],
        ['A phone of 40,000 is 25% cheaper today. What do you pay?', '30,000', '35,000', '10,000'],
      ],
      [
        'Averages',
        'Add all the numbers, then divide by how many there are.',
        ['Your marks are 8, 10 and 15. What is the average?', '11', '10', '33'],
        ['You earn 500, 700 and 900 on three days. What is your average day?', '700', '900', '2,100'],
      ],
      [
        'Equations',
        'What you do to one side, do to the other side.',
        ['3x + 4 = 19. What is x?', '5', '7', '15'],
        ['2x - 6 = 10. What is x?', '8', '2', '16'],
      ],
      [
        'Probability',
        'The chance is the results you want, divided by all the results that can happen.',
        ['You roll one die. What is the chance of a six?', '1 in 6', '1 in 2', '1 in 5'],
        [
          'A bag has 2 red pens and 6 blue ones. You take one without looking. What is the chance of red?',
          '1 in 4',
          '1 in 3',
          '1 in 2',
        ],
      ],
    ],
  ),
  physics: course(
    'Physics',
    'Madame Foning',
    { shirt: 0xe89a12, hairStyle: 'fade' },
    'If it is hot, you are paying for it.',
    {
      label: 'Test it on bad phones',
      text: 'She has a drawer of broken phones. Your app fails on six of them, and then on none.',
    },
    [
      [
        "Ohm's law",
        'Voltage is current times resistance.',
        ['A current of 2 amps goes through 5 ohms. What is the voltage?', '10 volts', '7 volts', '2.5 volts'],
        ['12 volts push a current of 3 amps. What is the resistance?', '4 ohms', '36 ohms', '9 ohms'],
      ],
      [
        'Speed',
        'Speed is distance divided by time.',
        ['A taxi does 120 km in 2 hours. What is its speed?', '60 km an hour', '240 km an hour', '122 km an hour'],
        ['An okada does 30 km an hour for 20 minutes. How far does it go?', '10 km', '20 km', '15 km'],
      ],
      [
        'Power',
        'Power is voltage times current.',
        ['A charger gives 5 volts and 2 amps. What is its power?', '10 watts', '7 watts', '2.5 watts'],
        ['A 60 watt lamp runs on 12 volts. What is the current?', '5 amps', '720 amps', '48 amps'],
      ],
      [
        'Energy',
        'Energy is power times time. 1,000 watts for one hour is 1 kilowatt-hour.',
        [
          'A 100 watt bulb is on for 10 hours. How much energy is that?',
          '1 kilowatt-hour',
          '10 kilowatt-hours',
          '110 kilowatt-hours',
        ],
        ['One kilowatt-hour costs 80. What does a 500 watt iron cost for 2 hours?', '80', '160', '40'],
      ],
    ],
  ),
};

// What Junior writes when you were not in class. PLACEHOLDER lines.
export const MISSED = [
  'You missed {subject}. We did {title}. It will be in the exam.',
  '{by} read the register in {subject}. Your name, then silence. We did {title}.',
  'My guy, where were you? {title} today, and I understood nothing.',
];
// How a lecturer starts a CA that nobody knew about. PLACEHOLDER lines.
export const CA_STARTS = [
  'Close your books. Take a sheet of paper. This is your CA.',
  'I feel like giving a CA today. Yes, now. Names at the top.',
  'You all look awake. Good. This one counts.',
];
// What the school office and Mr Ndi write. PLACEHOLDER lines.
export const SCHOOL_SAYS = {
  newTerm: 'A new semester starts today. Choose your five courses in the School app.',
  examWeek:
    'Exams from today to Friday, one course a day, before {until}:00. Each one is worth {max} marks. If you were never on the register of a course, you cannot sit its exam.',
  ca: '{course}, CA: {mark} out of {max}.',
  exam: '{course}, exam: {mark} out of {max}.',
  noCa: '{by} gave a CA in {course} today, and you were not there. 0 out of {max}.',
  leaveCa: '{by} gave a CA in {course} on your free day. You get the mark of your average: {mark} out of {max}.',
  noExam: 'You did not sit the exam in {course}. 0 out of {max}.',
  rumour: 'They say that {by} will give a CA today. Do not quote me.',
  noHomework: 'I did not receive your homework.',
  gotHomework: 'Homework received. Clean work.',
  copied: 'Two homeworks with the same mistakes. Zero for you and zero for Junior.',
  copyWorked: 'I sent you mine. Change some words before you give it in!',
  leave: 'You may stay away on {day}. I sign the register for you, but ask somebody for the notes.',
  notes: 'Here are my notes on {title}. The photocopy was {cost}.',
  back: 'You are registered again. Classes start on Monday. This is the last time.',
};
