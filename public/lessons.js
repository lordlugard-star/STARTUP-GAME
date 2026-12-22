// What the university teaches, and what school says to you. Only words live here, so it is safe to change.
// All of it was written by Claude for Lugard to review.
//
// A subject: its name, a short one for the timetable, who teaches it, what the lecturer says when you greet them,
// the favour they can do for your startup (its numbers are under campus.favours in balance.json), and four lessons.
// Two lessons are taught in a semester, the other two in the next one.
// A lesson: its title, what the lecturer says, and two questions. The right answer comes first, then two wrong ones.
const subject = (name, by, look, says, favour, lessons, short = name) => ({
  name,
  short,
  by,
  look,
  says,
  favour,
  lessons: lessons.map(([title, teach, ...quiz]) => ({ title, teach, quiz })),
});

export const SUBJECTS = {
  marketing: subject(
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
  accounting: subject(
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
  computing: subject(
    'Programming',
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
    'Program.',
  ),
  software: subject(
    'Software projects',
    'Madame Nkeng',
    { shirt: 0x0f766e, hairStyle: 'locs' },
    'It works on your laptop? Good. Now make it work on mine.',
    { label: 'Build with her lab group', text: 'Six students, one long table, one evening. The hard part is done.' },
    [
      [
        'Requirements',
        'Before you write code, write down what the user must be able to do.',
        [
          'Which one is a requirement?',
          'A shopkeeper can add a debt in ten seconds',
          'The code must be beautiful',
          'We will use a famous language',
        ],
        [
          'When is it cheapest to correct a wrong idea?',
          'Before you build it',
          'After the launch',
          'When users complain',
        ],
      ],
      [
        'Version control',
        'Save your code in small steps with a note. Then you can always go back.',
        [
          'Yesterday it worked, today it is broken. What does version control let you do?',
          "Go back to yesterday's code",
          'Make the laptop faster',
          'Hide the bug from users',
        ],
        [
          'Which note on a change helps your team most?',
          'Fix the wrong total on the bill',
          'Changes',
          'Work of Tuesday',
        ],
      ],
      [
        'Testing',
        'A test runs your code and checks the answer. Test the strange cases too, not only the easy ones.',
        [
          'Your app divides a bill between friends. Which test finds the worst problem?',
          'Zero friends',
          'Two friends',
          'Four friends',
        ],
        [
          'You repair a bug. What stops it from coming back unseen?',
          'A test for that bug',
          'A longer name for the app',
          'A new logo',
        ],
      ],
      [
        'Small releases',
        'Give users a small piece, listen, then give the next one.',
        [
          'What is a first version for?',
          'To learn from real users early',
          'To have every function',
          'To win a prize for design',
        ],
        [
          'You release ten changes at once and something breaks. Why is that hard?',
          'You do not know which change did it',
          'Ten is an even number',
          'Users like all ten',
        ],
      ],
    ],
    'Software',
  ),
  security: subject(
    'Cyber defence',
    'Mr Bakari',
    { shirt: 0x22303a, hairStyle: 'none' },
    'I read your password on a paper under your keyboard. Change it.',
    { label: 'Check your locks', text: 'He enters your app in four minutes, then shows you how to close every door.' },
    [
      [
        'Strong passwords',
        'Length helps most. Use a different password for every account.',
        ['Which password is the hardest to guess?', 'mango-river-lamp-seven-goat', 'password123', 'your date of birth'],
        [
          'One site is robbed, and you use the same password everywhere. What can happen?',
          'They can try it on your other accounts',
          'Nothing, it was another site',
          'Your phone gets slower',
        ],
      ],
      [
        'Phishing',
        'A false message hurries you and asks for a secret. Stop, and go to the real site yourself.',
        [
          '"Your account closes in one hour. Send your PIN." What is this?',
          'A trick to steal from you',
          'Normal service',
          'A gift',
        ],
        [
          'Your bank seems to send you a link. What is the safest thing to do?',
          'Open the bank app yourself',
          'Tap the link fast',
          'Send it to a friend to try',
        ],
      ],
      [
        'A second lock',
        'With two steps, a thief needs your password and also something that you have, such as your phone.',
        [
          'Which pair is really two different kinds of lock?',
          'A password, and a code on your phone',
          'Two passwords',
          'A password, and your username',
        ],
        [
          'Somebody asks for the code that you just received. What do you do?',
          'Never give it',
          'Give it if they are polite',
          'Give only half of it',
        ],
      ],
      [
        "Users' data",
        'Keep only the data you need, and let only the right people see it.',
        [
          'Your app reminds people to buy bread. What should it not ask for?',
          'Their identity card number',
          'The time of the reminder',
          'The name of the shop',
        ],
        [
          'How should an app store passwords?',
          'Hashed, so that nobody can read them',
          'In a list on the wall',
          'In a file with the names next to them',
        ],
      ],
    ],
    'Security',
  ),
  data: subject(
    'Statistics',
    'Dr Achu',
    { shirt: 0x7a5ad9, hairStyle: 'short' },
    'You feel that sales are good. I did not ask how you feel.',
    { label: 'Read your numbers', text: 'He finds the street where people love your app. You never went there.' },
    [
      [
        'Average and middle',
        'One very big number pulls the average up. The median, the one in the middle, does not move so much.',
        ['Find the median of 2, 3, 4, 5 and 86.', '4', '20', '86'],
        [
          'Four people earn 50 and one earns 5,000. Which number describes a normal person better?',
          'The median',
          'The average',
          'The biggest one',
        ],
      ],
      [
        'Clean data',
        'Wrong and double lines give wrong answers. Clean first, then count.',
        [
          'A list has 120 lines, and 20 of them are there twice by mistake. How many real customers?',
          '100',
          '120',
          '140',
        ],
        ['A customer is 212 years old in your list. What is it?', 'A mistake to check', 'A record', 'A good customer'],
      ],
      [
        'Cause or chance',
        'Two things can go up together without one causing the other.',
        [
          'Umbrellas and traffic jams go up on the same days. What causes both?',
          'The rain',
          'The umbrellas',
          'The traffic lights',
        ],
        [
          'You change the price and the logo on the same day, and sales go up. What do you know?',
          'Not which one did it',
          'The logo did it',
          'The price did it',
        ],
      ],
      [
        'Conversion',
        'Conversion is how many did it, divided by how many could have done it.',
        ['200 people open your page and 10 sign up. What is the conversion?', '5%', '10%', '20%'],
        [
          'Page A: 30 of 100 sign up. Page B: 40 of 200. Which page is better?',
          'Page A',
          'Page B',
          'They are the same',
        ],
      ],
    ],
    'Statistics',
  ),
  networks: subject(
    'Networks and cloud',
    'Mr Fotso',
    { shirt: 0x3b62c4, hairStyle: 'fade' },
    'The internet is not magic. It is cables, and somebody who forgot to pay.',
    { label: 'A credit for servers', text: 'He knows the people at a hosting company. They owe him one.' },
    [
      [
        'Addresses',
        'Every machine on a network has an IP address. DNS turns a name into that address.',
        ['What does DNS do?', 'It finds the address behind a name', 'It makes photos smaller', 'It charges the phone'],
        [
          'You type the name of a site. What does your phone need first?',
          'Its IP address',
          'Its password',
          'Its owner',
        ],
      ],
      [
        'Bits a second',
        'Network speed is in bits. 8 bits are one byte.',
        ['Your line does 16 megabits a second. How many megabytes is that?', '2', '16', '128'],
        [
          'A file has 10 megabytes. How long does it take at 8 megabits a second?',
          '10 seconds',
          '1 second',
          '80 seconds',
        ],
      ],
      [
        'Cache',
        'A cache keeps a copy close to you, so the same thing is not sent twice.',
        [
          'Why does a page open faster the second time?',
          'Parts of it are already on your phone',
          'The site knows you now',
          'The screen is warm',
        ],
        ['What does a cache save?', 'Data and time', 'Your password', 'Paper'],
      ],
      [
        'Many users at once',
        'One server can only answer so many. A load balancer shares the work between several.',
        ['One server handles 500 users. How many do you need for 1,800?', '4', '3', '2'],
        [
          'You have two servers and one stops. What is the use of the second?',
          'The service goes on',
          'The bill is zero',
          'The first one repairs itself',
        ],
      ],
    ],
    'Networks',
  ),
  ai: subject(
    'Artificial intelligence',
    'Dr Mballa',
    { shirt: 0xc2410c, hairStyle: 'afro' },
    'The machine is very sure of itself. So was my first student.',
    {
      label: 'A helper that finds mistakes',
      text: 'She trains a small model on your code. It is rude, and it is right.',
    },
    [
      [
        'Learning from examples',
        'A model learns patterns from examples. Bad examples give a bad model.',
        [
          'You train a model only on photos of ripe mangoes. What will it do badly?',
          'Recognise green ones',
          'Recognise ripe ones',
          'Use electricity',
        ],
        ['What does a model learn from?', 'Data', 'Its name', 'The colour of the computer'],
      ],
      [
        'Training and testing',
        'Test a model with examples that it has never seen.',
        [
          'Why not test with the training examples?',
          'It may have learned them by heart',
          'They are too long',
          'It is forbidden by law',
        ],
        [
          'Your model gets 99% on old data and 60% on new data. What happened?',
          'It learned the old data by heart',
          'It is perfect',
          'The new data is too new to matter',
        ],
      ],
      [
        'Accuracy',
        'Accuracy is the right answers divided by all the answers. It can hide a problem.',
        ['A model is right 45 times out of 50. What is its accuracy?', '90%', '45%', '95%'],
        [
          '1 message in 100 is spam. A model always says "not spam". What is its accuracy?',
          '99%, and it is useless',
          '1%, and it is useful',
          '50%',
        ],
      ],
      [
        'Check the answer',
        'A chatbot writes what sounds likely. That is not always true, so check it.',
        [
          'A chatbot gives you a law with its number. What do you do?',
          'Look it up in the real text',
          'Print it on your poster',
          'Ask it if it is sure, and stop there',
        ],
        [
          'What should you not paste into a public chatbot?',
          "Your customers' private data",
          'A question about maths',
          'Your own poem',
        ],
      ],
    ],
    'AI',
  ),
  design: subject(
    'App design',
    'Madame Sali',
    { shirt: 0xe0a100, hairStyle: 'hijab' },
    'If you must explain the button, it is the wrong button.',
    {
      label: 'Redraw your first screen',
      text: 'She removes seven buttons. People finally press the one that matters.',
    },
    [
      [
        'One screen, one job',
        'Make the most important button the easiest one to see.',
        ['What should stand out on the screen where people pay?', 'The Pay button', 'Your photo', 'Six other offers'],
        [
          'A screen has nine buttons of the same size. What is the problem?',
          'Nobody knows where to start',
          'Nine is too few',
          'The buttons are too honest',
        ],
      ],
      [
        'Contrast',
        'Text must be much darker or much lighter than what is behind it.',
        ['Which one can you read in the sun?', 'Black on white', 'Light grey on white', 'Yellow on white'],
        [
          'You show errors only in red. Who may miss them?',
          'People who do not see red well',
          'People with a new phone',
          'Nobody',
        ],
      ],
      [
        'Watch people use it',
        'Give somebody a task, then keep quiet and watch.',
        [
          'The tester cannot find the button. What do you do?',
          'Say nothing, and write it down',
          'Point at it',
          'Tell them that it is easy',
        ],
        [
          'Four out of five testers stop at the same place. What do you change?',
          'That place',
          'The testers',
          'The logo',
        ],
      ],
      [
        'Fewer steps',
        'Every extra step loses some people.',
        ['100 people start, and half leave at each step. How many are left after two steps?', '25', '50', '0'],
        ['Which form gets the most sign-ups?', 'Phone number only', 'Twelve questions', 'Twelve questions and a photo'],
      ],
    ],
    'Design',
  ),
  crypto: subject(
    'Cryptography',
    'Dr Ewane',
    { shirt: 0x4b3b8f, hairStyle: 'none' },
    'I can tell you my secret. You will not understand it.',
    {
      label: 'A word to a careful client',
      text: 'He tells a company that your messages are locked. They pay in advance.',
    },
    [
      [
        'Shift the letters',
        'The Caesar cipher moves every letter by the same number. It is easy to break, because there are only 25 ways.',
        ['You move every letter by one. What does BAG become?', 'CBH', 'ABF', 'GAB'],
        ['How do you break a Caesar cipher?', 'Try all 25 shifts', 'You cannot', 'Ask for the year'],
      ],
      [
        'One key or two',
        'With one key, both sides share the same secret. With two, everybody may know the public key, and only you have the private one.',
        [
          'Which key may you print on a poster?',
          'The public key',
          'The private key',
          'The key you share with one friend',
        ],
        [
          'Somebody locks a message with your public key. Who can open it?',
          'Only you, with your private key',
          'Everybody with the public key',
          'Nobody',
        ],
      ],
      [
        'Hash',
        'A hash turns any text into a short code. The same text always gives the same code, and you cannot go back.',
        [
          'The same file has a different hash today. What do you know?',
          'The file has changed',
          'The file is bigger',
          'The file is safe',
        ],
        ['Can you get the text back from its hash?', 'No, it goes one way', 'Yes, with a password', 'Yes, always'],
      ],
      [
        'HTTPS',
        'HTTPS locks what goes between you and the site. It does not say that the site is honest.',
        [
          'What does the lock next to a web address tell you?',
          'Others cannot read it on the way',
          'The shop is honest',
          'The price is good',
        ],
        [
          'You use public Wi-Fi. Which page is safer for a password?',
          'One with https',
          'One with http',
          'One with many pictures',
        ],
      ],
    ],
    'Crypto',
  ),
  hacking: subject(
    'Ethical hacking',
    'Madame Zra',
    { shirt: 0x15191d, hairStyle: 'bob' },
    'I break in for a living. With a contract, and in daylight.',
    { label: 'An honest attack', text: 'She attacks your app with your permission. The report has nineteen pages.' },
    [
      [
        'Permission first',
        'Testing the security of a system is only legal when its owner agreed in writing.',
        [
          'You find an open door in the system of a bank. What do you do?',
          'Tell the bank, and touch nothing',
          'Look around inside',
          'Post it on Social',
        ],
        ['What do you need before you test a client?', 'Their written agreement', 'A dark room', 'Their password'],
      ],
      [
        'Never trust what is typed',
        'A user can type anything in a box, also commands. Check it before you use it.',
        [
          'A box asks for an age. Somebody types a line of code. What must your app do?',
          'Refuse it',
          'Run it',
          'Save it as an age',
        ],
        [
          'Where must the check always happen?',
          'On your server',
          'Only on the phone of the user',
          'In the head of the user',
        ],
      ],
      [
        'Updates',
        'Old programs have known holes. An update closes them.',
        [
          'Why do attackers like old versions?',
          'Their holes are already known',
          'They are cheaper',
          'They have better colours',
        ],
        ['When do you install a security update?', 'As soon as you can', 'Next year', 'After you are attacked'],
      ],
      [
        'Only what they need',
        'Give each person only the access that their work needs.',
        [
          'Who should be able to delete all the customers?',
          'As few people as possible',
          'Everybody in the team',
          'The customers',
        ],
        [
          'Somebody leaves your team. What do you do the same day?',
          'Close their access',
          'Change the logo',
          'Wait for one month',
        ],
      ],
    ],
    'Hacking',
  ),
  databases: subject(
    'Databases',
    'Mr Kamga',
    { shirt: 0x2f7d4f, hairStyle: 'short', beard: true },
    'Where is it saved? No. Where is it really saved?',
    { label: 'Tidy your tables', text: 'He moves three columns, and your slow page opens before you blink.' },
    [
      [
        'Tables and keys',
        'A table has rows and columns. The key is the column that is different for every row.',
        ['Which one is the best key for a customer?', 'A customer number', 'The first name', 'The city'],
        ['One customer is one...', 'Row', 'Column', 'Table'],
      ],
      [
        'Say it once',
        'Keep each fact in one place. Then you only change it once.',
        [
          'The phone number of a client is saved in five tables. It changes. What can go wrong?',
          'Some tables keep the old number',
          'The phone stops ringing',
          'The client gets five phones',
        ],
        [
          'An order should save the customer as...',
          'Their customer number',
          'Their full name, address and phone again',
          'A photo',
        ],
      ],
      [
        'Ask a question',
        'SELECT says which columns you want. WHERE says which rows.',
        ['You want only the customers who owe you money. Which part does that?', 'WHERE', 'SELECT', 'The key'],
        [
          'SELECT name FROM customers. What do you get?',
          'The name of every customer',
          'Everything about one customer',
          'The number of customers',
        ],
      ],
      [
        'Backup',
        'A backup is a copy in another place. It only counts when you have tried to restore it.',
        ['Where do you keep the copy?', 'In another place', 'On the same computer', 'In the same folder'],
        [
          'You copy at midnight. The disk dies at 18:00. What do you lose?',
          'The work of that day',
          'Everything',
          'Nothing',
        ],
      ],
    ],
  ),
  management: subject(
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
  communication: subject(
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
  economics: subject(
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
  maths: subject(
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
  physics: subject(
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

// The courses you can study. core: the subjects that everybody in this course has. options: the ones that match it, and of
// which you choose some. How many is under semester in balance.json. A subject that does not match is not in the list.
export const COURSES = {
  cyber: {
    name: 'Cybersecurity',
    faculty: 'Computer and IT',
    line: 'You learn how people break in, so that nobody breaks into yours.',
    core: ['security', 'networks', 'crypto'],
    options: ['hacking', 'computing', 'databases'],
  },
  software: {
    name: 'Software engineering',
    faculty: 'Computer and IT',
    line: 'You learn to build things that still work on Monday.',
    core: ['software', 'computing', 'databases'],
    options: ['design', 'networks', 'ai', 'security'],
  },
  science: {
    name: 'Computer science',
    faculty: 'Computer and IT',
    line: 'You learn why it works, not only that it works.',
    core: ['computing', 'maths', 'ai'],
    options: ['software', 'databases', 'data', 'physics'],
  },
  data: {
    name: 'Data analysis',
    faculty: 'Computer and IT',
    line: 'You learn to ask numbers a question, and to doubt the answer.',
    core: ['data', 'databases', 'maths'],
    options: ['ai', 'computing', 'economics'],
  },
  business: {
    name: 'Business management',
    faculty: 'Business',
    line: 'You learn to run people, money and Mondays.',
    core: ['management', 'accounting', 'economics'],
    options: ['communication', 'marketing', 'data'],
  },
  marketing: {
    name: 'Marketing and communication',
    faculty: 'Business',
    line: 'You learn to say one thing so well that people repeat it.',
    core: ['marketing', 'communication', 'design'],
    options: ['economics', 'management', 'data'],
  },
  finance: {
    name: 'Accounting and finance',
    faculty: 'Business',
    line: 'You learn where money hides.',
    core: ['accounting', 'economics', 'maths'],
    options: ['management', 'data', 'databases'],
  },
  electronics: {
    name: 'Electronics',
    faculty: 'Science',
    line: 'You learn what happens under the button.',
    core: ['physics', 'maths', 'computing'],
    options: ['networks', 'software'],
  },
};
// What a subject does for your startup when you are good at it. {n} comes from campus.skills in balance.json.
export const SKILLS = {
  computing: 'Big projects go {n}% faster',
  software: 'You build {n}% faster',
  security: '{n}% fewer people leave you',
  crypto: 'Each sale pays {n}% more, because clients trust you',
  hacking: 'Your team makes {n}% fewer bugs',
  databases: 'Bugs drive {n}% fewer people away',
  data: '{n}% more new people find you',
  networks: 'Servers cost {n}% less',
  ai: 'You fix bugs {n}% faster',
  design: '{n} more in 100 people pay',
  marketing: 'You make hype {n}% faster',
  accounting: '{n} more bills in 100 are paid on time',
  management: 'Your team does {n}% more',
  communication: 'Selling is {n} points easier',
  economics: 'Each customer pays {n}% more',
  maths: 'Freelance work goes {n}% faster',
  physics: 'You make {n}% fewer bugs',
};
// Work that teaches you a subject without school. How fast is under campus.doing in balance.json.
export const BY_DOING = {
  software: 'building',
  ai: 'fixing bugs',
  marketing: 'making hype',
  communication: 'selling',
  maths: 'freelancing',
  computing: 'big projects',
  accounting: 'asking for your money',
  management: 'leading a team',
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
  newTerm: 'A new semester starts today. Choose your subjects in the School app.',
  examWeek:
    'Exams from today to Friday, one subject a day, before {until}:00. Each one is worth {max} marks. If you were never on the register of a subject, you cannot sit its exam.',
  ca: '{subject}, CA: {mark} out of {max}.',
  exam: '{subject}, exam: {mark} out of {max}.',
  noCa: '{by} gave a CA in {subject} today, and you were not there. 0 out of {max}.',
  leaveCa: '{by} gave a CA in {subject} on your free day. You get the mark of your average: {mark} out of {max}.',
  noExam: 'You did not sit the exam in {subject}. 0 out of {max}.',
  rumour: 'They say that {by} will give a CA today. Do not quote me.',
  noHomework: 'I did not receive your homework.',
  gotHomework: 'Homework received. Clean work.',
  copied: 'Two homeworks with the same mistakes. Zero for you and zero for Junior.',
  copyWorked: 'I sent you mine. Change some words before you give it in!',
  leave: 'You may stay away on {day}. I sign the register for you, but ask somebody for the notes.',
  notes: 'Here are my notes on {title}. The photocopy was {cost}.',
  back: 'You are registered again. Classes start on Monday. This is the last time.',
};
