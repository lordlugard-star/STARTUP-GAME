// The reports of your startup: which lines of the money book are revenue, where the rest belongs, and what investors say
// about it. Words only. The rules are in rules/reports.js, the numbers under reports in balance.json.

// Money that customers paid you, by its name in money-book.js. Money from investors, jobs or home is not revenue.
export const REVENUE = ['users', 'bills', 'sale'];

// Where money went: [name, what it is, the lines of the money book]. What fits nowhere is "other".
export const SPENT = {
  team: ['Your team', 'Pay, contracts and treats', ['team', 'hire', 'fired', 'treat']],
  grow: ['Getting users and investors', 'Ads, meetups, companies that raise money', ['ads', 'meetup', 'raise']],
  run: [
    'Running the app',
    'Servers, the office, electricity, training',
    ['servers', 'crowd', 'office', 'light', 'repair', 'training', 'customers'],
  ],
  gear: ['Things you bought', 'Computers, machines, furniture', ['bought']],
  you: [
    'Your own life',
    'Your home, food, school, games',
    ['rent', 'home', 'food', 'fees', 'school', 'games', 'phone', 'street', 'collapse', 'apply'],
  ],
  other: ['Other', 'Things that happened', []],
};

// The three things that an investor looks at: [name, and what they think when it is bad, okay or good].
// {kind} is month, quarter or year.
export const CHECKS = {
  grows: [
    'Does the revenue grow?',
    [
      'It got less than the {kind} before.',
      'About the same as the {kind} before.',
      'Clearly more than the {kind} before.',
    ],
  ],
  own: [
    'Whose life does it pay for?',
    [
      'A lot of the money went into your own life.',
      'Some of it went into your own life.',
      'Almost all of it went into the company.',
    ],
  ],
  lasts: [
    'Does it pay for itself?',
    [
      'The company spends more than it earns, and the money will not last long.',
      'The company spends more than it earns, but there is money for a while.',
      'The company earns more than it spends.',
    ],
  ],
};
export const MARKS = ['Bad', 'Okay', 'Good'];

// What somebody who owns a part of your company writes when a month is over. good, okay, or the check that was worst.
export const LETTERS = {
  good: [
    'I read your report twice, because I liked it. Go on like this. I told two people about you.',
    'More comes in, and it stays in the company. That is the whole secret. Well done.',
  ],
  okay: [
    'Thank you for the numbers. Nothing burns, nothing flies. I want to see more next month.',
    'A quiet month. I do not mind one. I would mind three.',
  ],
  grows: [
    'Less revenue than the month before. What changed? Look at your price, your bugs, and who left.',
    'The line goes down. Talk to ten users this week, before you do anything else.',
  ],
  own: [
    'I see your life in this report, and not enough of the company. I did not invest in your house.',
    'You live well. I am happy for you. Now let the company live well too.',
  ],
  lasts: [
    'At this speed the money is gone soon. Earn more or spend less, but choose this week.',
    'I counted how many days your money lasts. Please count too, and then call me.',
  ],
};
