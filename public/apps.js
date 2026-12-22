// What each of your products does once people use it: the words on your dashboard, the features you can add,
// and the messages customers write to you. The key is the idea's name in IDEAS (story.js).
// Only words and small settings live here. All of it was written by Claude for Lugard to review.
//
// people: what you call the users. now: [label, how many a day for each user]. each: what one customer has in the app ({n} is a number).
// does: lines for "Right now". features: help is one of pay (more people pay), keep (fewer leave), grow (more people come), bills (bills are paid on time).
// asks: a customer writes to you, and you choose what to do. fx uses the same names as the surprises in moments.js.
export const APPS = {
  chat: {
    people: 'People',
    now: ['Messages sent today', 3],
    each: '{n} messages this week',
    does: ['sent "hello" to an empty group', 'sent a sticker', 'left a group', 'asked how to delete the app'],
    features: [
      { id: 'voice', name: 'Voice notes', what: 'People like to talk', help: 'keep' },
      { id: 'groups', name: 'Big groups', what: 'One person brings many', help: 'grow' },
      { id: 'themes', name: 'Paid colours', what: 'A few people pay to look different', help: 'pay' },
      { id: 'bill', name: 'Pay by phone', what: 'No more "I forgot"', help: 'bills' },
    ],
    asks: [
      {
        text: 'Why should I leave the app where all my friends are?',
        choices: [
          { label: 'Be honest: "I do not know yet"', text: 'They laugh, and they stay to see.', fx: { fun: 5 } },
          {
            label: 'Build something the others do not have',
            text: 'You lose a night, and it is better.',
            fx: { energy: -12, points: 20 },
          },
        ],
      },
      {
        text: 'Somebody is sending adverts for a miracle phone to every group.',
        choices: [
          { label: 'Remove them now', text: 'Gone. Two of their friends go too.', fx: { people: -2, energy: -4 } },
          { label: 'Leave it', text: 'By evening there are nine of them.', fx: { people: -6 } },
        ],
      },
    ],
  },
  past: {
    people: 'Students',
    now: ['Questions answered today', 6],
    each: '{n} papers finished',
    does: [
      'is doing Physics 2019, question 4',
      'got 14 out of 20 in Maths 2021',
      "asked the tutor about Ohm's law",
      'started the Chemistry paper for the third time',
      'shared a hard question with a friend',
    ],
    features: [
      { id: 'explain', name: 'Step by step answers', what: 'Students stay when they understand', help: 'keep' },
      { id: 'exam', name: 'Mock exam with a timer', what: 'Worth paying for before the exam', help: 'pay' },
      { id: 'class', name: 'Class challenge', what: 'A whole class joins together', help: 'grow' },
      { id: 'parent', name: 'Parents can pay', what: 'The bill goes to somebody with money', help: 'bills' },
    ],
    asks: [
      {
        text: 'The answer to question 7 in Maths 2020 is wrong. I wrote it in my test!',
        choices: [
          {
            label: 'Fix it tonight and say sorry',
            text: 'They tell the class you answered in one hour.',
            fx: { energy: -8, bugs: -3, hype: 6 },
          },
          {
            label: 'Give a free week',
            text: 'They calm down. The mistake is still there.',
            fx: { cash: -1500, people: 1 },
          },
          {
            label: 'Blame the old answer sheet',
            text: 'A screenshot of your reply goes around.',
            fx: { hype: -10, people: -3 },
          },
        ],
      },
      {
        text: 'Five of us use one account. Is that a problem?',
        choices: [
          {
            label: 'Offer a group price',
            text: 'They pay together, and bring three more.',
            fx: { cash: 4000, people: 3 },
          },
          { label: 'Block it', text: 'One pays. Four leave.', fx: { cash: 1500, people: -4 } },
          { label: 'Let them', text: 'They tell everybody how kind you are. Nobody pays.', fx: { people: 5, hype: 4 } },
        ],
      },
      {
        text: 'I am a teacher. I have 40 old papers. Do you want them?',
        choices: [
          {
            label: 'Buy them',
            need: 10000,
            hint: '10,000 FCFA',
            text: 'You now have papers nobody else has.',
            fx: { cash: -10000, points: 45, hype: 8 },
          },
          {
            label: 'Ask him to share for free',
            text: 'He gives you five, to see what you do with them.',
            fx: { points: 10 },
          },
        ],
      },
    ],
  },
  pay: {
    people: 'Site workers',
    now: ['Days of work written down today', 1],
    each: '{n} workers on the list',
    does: [
      'checked in at six in the morning',
      'closed the list for today',
      'added two new workers',
      'compared this week with the old paper list',
      'printed the pay list for Saturday',
    ],
    features: [
      { id: 'photo', name: 'Photo at check-in', what: 'No more fights about who came', help: 'keep' },
      { id: 'advance', name: 'Pay in advance', what: 'Bosses pay to have it', help: 'pay' },
      { id: 'sms', name: 'Works by SMS', what: 'Even the oldest phone can join', help: 'grow' },
      { id: 'saturday', name: 'Bill on pay day', what: 'You are paid when they have money', help: 'bills' },
    ],
    asks: [
      {
        text: 'A worker says he came on Tuesday. The list says no. He is shouting.',
        choices: [
          {
            label: 'Check the records with them',
            text: 'He came to another site. Both of them trust the list now.',
            fx: { energy: -8, hype: 8 },
          },
          { label: 'Tell them to settle it', text: 'They settle it. Without your app.', fx: { people: -5 } },
          {
            label: 'Mark him as present',
            text: 'The boss finds out that anybody can change the list.',
            fx: { hype: -12, people: -3 },
          },
        ],
      },
      {
        text: 'I want to hide the late pay from my workers. Can you add that?',
        choices: [
          {
            label: 'Say no',
            text: 'He is angry. His workers hear about it, and they like you.',
            fx: { people: 6, cash: -2000 },
          },
          {
            label: 'Build it for 20,000',
            text: 'He pays. Two weeks later the workers know.',
            fx: { cash: 20000, people: -9, hype: -12 },
          },
        ],
      },
      {
        text: 'We are opening a second site. Can one account hold both?',
        choices: [
          {
            label: 'Yes, by tonight',
            text: 'It is not pretty, but it works.',
            fx: { energy: -10, bugs: 4, people: 8 },
          },
          { label: 'Yes, next week, done well', text: 'He grumbles, and waits.', fx: { points: 20, people: 3 } },
        ],
      },
    ],
  },
  invoice: {
    people: 'Freelancers',
    now: ['Invoices sent today', 0.4],
    each: '{n} invoices sent',
    does: [
      'sent an invoice for a logo',
      'was paid after two reminders',
      'set a reminder for Friday',
      'wrote "third and last reminder"',
      'marked an invoice as paid and put a heart',
    ],
    features: [
      { id: 'remind', name: 'Polite reminders', what: 'They ask so that you do not have to', help: 'keep' },
      { id: 'logo', name: 'Your own logo', what: 'Looks serious, worth paying for', help: 'pay' },
      { id: 'link', name: 'Pay link for clients', what: 'Every client sees your name', help: 'grow' },
      { id: 'auto', name: 'Automatic payment', what: 'You take your own medicine', help: 'bills' },
    ],
    asks: [
      {
        text: 'The reminder went to my client at three in the morning. He is not happy.',
        choices: [
          {
            label: 'Fix the hour and write to the client',
            text: 'The client answers, "Honest people. I will try it too."',
            fx: { energy: -8, bugs: -3, people: 2 },
          },
          { label: 'Say sorry', text: 'Fine. Until it happens again.', fx: { hype: -4 } },
        ],
      },
      {
        text: 'Can you remind my client in a way that is a little... scary?',
        choices: [
          { label: 'Firm, but polite', text: 'It works, and nobody is hurt.', fx: { hype: 6 } },
          { label: 'Scary it is', text: 'It works very well. A lawyer writes to you.', fx: { cash: -8000, people: 5 } },
        ],
      },
      {
        text: 'I did not earn this month. Must I still pay you?',
        choices: [
          { label: 'Pay when you earn', text: 'They never forget it.', fx: { people: 3, hype: 6, cash: -1000 } },
          {
            label: 'Yes, like everybody',
            text: 'They pay, and look for something cheaper.',
            fx: { cash: 2500, people: -2 },
          },
        ],
      },
    ],
  },
  shop: {
    people: 'Shopkeepers',
    now: ['Sales written down today', 4],
    each: '{n} people owe them',
    does: [
      'is running out of rice',
      'wrote down a debt of 1,500',
      'was paid for three bags of sugar',
      'counted the soap twice',
      'ordered oil before it finished',
    ],
    features: [
      { id: 'low', name: 'Low stock alert', what: 'The shop is never empty', help: 'keep' },
      { id: 'debts', name: 'Debt reminders', what: 'It pays for itself in one week', help: 'pay' },
      { id: 'list', name: 'Share the price list', what: 'Customers see your name', help: 'grow' },
      { id: 'daily', name: 'Pay a little each day', what: 'Small money is easier to find', help: 'bills' },
    ],
    asks: [
      {
        text: 'My phone fell in water. Is my debt book gone?',
        choices: [
          {
            label: 'Bring it back from the backup',
            text: 'She checks every line. All there. She tells the whole market.',
            fx: { energy: -6, people: 5, hype: 8 },
          },
          {
            label: 'There is no backup...',
            text: 'You build one the same night. Too late for her.',
            fx: { people: -4, points: 15, energy: -10 },
          },
        ],
      },
      {
        text: 'I cannot read well. Can it talk to me?',
        choices: [
          {
            label: 'Add pictures and voice',
            text: 'It takes two nights. Half the market can now use it.',
            fx: { energy: -14, people: 9, bugs: 3 },
          },
          {
            label: 'Show her yourself every morning',
            text: 'She learns. You are late for class.',
            fx: { people: 2, grade: -0.2, company: 10 },
          },
        ],
      },
      {
        text: 'A big supplier wants the list of what every shop sells. He pays 40,000.',
        choices: [
          {
            label: 'Refuse',
            text: 'You tell the shops. They trust you more than the bank.',
            fx: { hype: 14, people: 4 },
          },
          {
            label: 'Sell it',
            text: 'The money is sweet. Then the prices go up, and they know why.',
            fx: { cash: 40000, people: -14, hype: -25 },
          },
        ],
      },
    ],
  },
  savings: {
    people: 'Group members',
    now: ['Money saved today', 150],
    each: '{n} people in the group',
    does: [
      'put in 2,000 for this week',
      'asked whose turn it is',
      'received the full pot',
      'was late, and the group saw it',
      'invited an aunt',
    ],
    features: [
      { id: 'turn', name: 'Whose turn it is', what: 'The end of the biggest quarrel', help: 'keep' },
      { id: 'proof', name: 'Proof of every payment', what: 'Trust is worth paying for', help: 'pay' },
      { id: 'invite', name: 'Family groups', what: 'One aunt brings twelve people', help: 'grow' },
      { id: 'pot', name: 'Fee from the pot', what: 'Your bill is paid before the party', help: 'bills' },
    ],
    asks: [
      {
        text: 'One member did not pay, and it is her turn to receive. What do we do?',
        choices: [
          {
            label: 'Move her turn to the end',
            text: 'It is hard, and it is fair. The group stays.',
            fx: { hype: 8, people: 2 },
          },
          {
            label: 'Let the group vote',
            text: 'They vote for two hours. Then they thank you.',
            fx: { energy: -8, company: 10, people: 4 },
          },
          {
            label: 'Pay for her this once',
            need: 5000,
            hint: '5,000 FCFA',
            text: 'She cries. Next week, two others are late.',
            fx: { cash: -5000, people: -1 },
          },
        ],
      },
      {
        text: 'The old treasurer says your app is stealing. He has no proof, but he is loud.',
        choices: [
          {
            label: 'Open the records in front of everybody',
            text: 'Every coin is there. He asks for the app himself.',
            fx: { energy: -8, people: 7, hype: 10 },
          },
          { label: 'Answer him online', text: 'Now there are two loud people.', fx: { hype: -10, fun: -8 } },
        ],
      },
      {
        text: 'We are twelve women, and only three have a smartphone.',
        choices: [
          {
            label: 'Let one phone hold the whole group',
            text: 'It works. They call it "the little bank".',
            fx: { energy: -8, people: 9, bugs: 2 },
          },
          { label: 'Tell them to come back later', text: 'They go back to the notebook.', fx: { people: -3 } },
        ],
      },
    ],
  },
};

// What people say when you ask them to pay. good, slow and bad are the three kinds of payers.
export const PAYERS = {
  paid: ['Sorry! Sent it now.', 'You are right. Check your account.', 'I thought I had paid. Done.'],
  good: ['Give me until tonight, I am at work.', 'My salary is late too. I have not forgotten you.'],
  slow: ['I will see.', 'Tomorrow. I promise you, tomorrow.', 'Did I not pay already?'],
  bad: ['Who is this?', 'The app was not even working well.', 'My brother, times are hard. Pray for me.'],
  cross: 'You call me like a bank. I am leaving.',
  wait: ['Thank you. You are a human being.', 'God bless you. I will pay the two together.'],
  gone: ['{name} left without paying {money}.', '{name} deleted the app, and still owes {money}.'],
};
// How the people you sold to pay their bills.
export const PAYER_KIND = { solange: 'good', talla: 'slow', junior: 'bad', kevin: 'good', rose: 'slow', grace: 'good' };
