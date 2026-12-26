// What the people who own a part of your company write when a month is over. Words only, see reportLetter in rules/reports.js.
// A letter is a beginning, a line about your real numbers, what they think, sometimes what they did, and an end. Lines
// that were not used yet come first. Words in {} are filled in. To add a line, just write it in its list.

// By how the month was: good, okay or bad.
export const BEGIN = {
  good: [
    'I read your report twice, because I liked it.',
    'I read this one standing up.',
    'My coffee got cold while I read your numbers. Worth it.',
    'I opened your report before my own post. That does not happen often.',
    'I was in a taxi when your report came. I made the driver listen.',
    'Good evening, {name} people. I am smiling at a table of numbers.',
    'I looked for the bad news in your report and had to stop looking.',
    'My accountant asked if this is real. I said yes.',
    'I printed this one. It is on the wall now.',
    'Somebody has been working.',
  ],
  okay: [
    'Thank you for the numbers.',
    'I read your report on the bus. It was a short ride.',
    'Received, read, thought about.',
    'I read it once. Once was enough, and that is not an insult.',
    'So that was month {month}.',
    'Your report came between two storms here, so I had time.',
    'I put your report next to the one before. They could be sisters.',
    'I read this with one eyebrow up. Only one.',
    'No surprises. I am not sure if I like that.',
    'I have your report here, under a plate of plantain.',
  ],
  bad: [
    'I read your report, and then I went for a walk.',
    'Sit down for a minute, please.',
    'I will say this once, and as a friend.',
    'I started your report at breakfast. I did not finish the breakfast.',
    'I called my sister after reading this. She knows nothing about startups, and she was worried too.',
    'We need to talk about month {month}.',
    'I hoped that I had opened the wrong file.',
    'I have seen worse. Not this year.',
    'I will not shout. I wrote this letter three times so that I do not shout.',
    'You sent it on time. That is the good part.',
  ],
};

// About the real numbers of the month, by subject: [when it can be said, the words]. f is made in letterFacts.
// A letter never has two lines of one subject.
export const NUMBERS = {
  grew: [
    [f => f.grew >= 100, 'More than double the month before. I counted it again by hand.'],
    [f => f.grew >= 40, '{grew}% more a day than the month before is not luck any more.'],
    [f => f.grew >= 15, 'Up {grew}% a day. I would frame that.'],
    [f => f.grew > 0 && f.grew < 15, 'Up {grew}% a day. A small step, but it goes up the hill.'],
    [f => f.grew > 0, 'Each day brought {grew}% more than in the month before.'],
    [f => f.grew !== null && Math.abs(f.grew) <= 5, 'The revenue stands almost where it stood a month ago.'],
    [f => f.grew < 0, 'Each day brought {fell}% less than in the month before.'],
    [f => f.grew < 0 && f.grew > -15, 'Down {fell}% a day. Not a fall. A trip on the stairs.'],
    [f => f.grew <= -15, 'You lost {fell}% of what a day used to bring.'],
    [f => f.grew <= -40, '{fell}% less a day. Something broke, and I do not mean the app only.'],
    [f => f.grew === null, 'I have no other month to compare it with yet, so I read every line of this one.'],
  ],
  revenue: [
    [f => f.revenue > 0, '{revenue} from customers in one month. Real people, real money.'],
    [f => f.revenue > 0, 'That is about {daily} a day from customers.'],
    [f => f.revenue === 0, 'Under revenue there is a zero. I looked for the other digits.'],
    [f => f.each > 0, 'I did a sum: one user brought you about {each} in this month.'],
    [
      f => f.each > 0 && f.users > 50,
      '{users} users, and each is worth about {each} a month. Remember that second number.',
    ],
  ],
  best: [
    [f => f.best, '{best} carries the house: {bestShare}% of the revenue.'],
    [f => f.best && f.bestShare < 60, 'Your products share the work almost like brothers. {best} is a little ahead.'],
    [f => f.best && f.bestShare >= 80, 'Without {best} there would be almost nothing here. That makes me think.'],
  ],
  sales: [
    [f => f.sales > 0, '{sales} came from things that you sold face to face. I like that line the most.'],
    [f => f.sales === 0 && f.revenue > 0, 'Nothing under sales face to face. Did you leave your chair this month?'],
  ],
  top: [
    [f => f.top === 'team', 'Most of the money went to your team: {topShare}%. People first, I agree.'],
    [
      f => f.top === 'team' && f.topShare > 60,
      '{topShare}% of the spending is pay. Is everybody busy on a Wednesday afternoon?',
    ],
    [f => f.top === 'grow', '{topShare}% went into getting users. Ask each ad what it brought back.'],
    [f => f.top === 'run', 'Your biggest cost is to keep the app running: {topShare}%. Boring, and honest.'],
    [
      f => f.top === 'gear',
      'You bought a lot of things: {topShare}% of the money. I hope that they are all plugged in.',
    ],
  ],
  own: [
    [f => f.own <= 10, 'Only {own}% of the money went into your own life. Do you eat?'],
    [f => f.own > 10 && f.own <= 25, '{own}% for your own life. That is fair.'],
    [f => f.own > 40, '{own}% of the money went into your own life. I had to look for the company.'],
    [f => f.home > 0, 'I also see {home} for a new home.'],
    [f => f.games > 0, 'There is a line that says game house. {games}. I hope that you won.'],
  ],
  left: [
    [f => f.left > 0, '{left} is left over after all costs of the company.'],
    [f => f.left < 0, 'The company spent {minus} more than it earned.'],
    [f => f.left < 0 && f.lasts < 90, 'I divided your cash by your losses. It gives {lasts} days.'],
  ],
  ads: [
    [f => f.ads === 0 && f.revenue > 0, 'You spent nothing on ads. Brave, or careful. Tell me which.'],
    [f => f.ads > 0, '{ads} went into ads. Do you know which of them worked?'],
  ],
  staff: [
    [f => f.staff === 0, 'And all of this with nobody on the payroll.'],
    [f => f.staff >= 4, '{staff} people live from this now. Think about that when you are tired.'],
  ],
};

// What they think. good, okay, or the check that was worst (CHECKS in reports.js).
export const THINK = {
  good: [
    'Go on like this, and do not get clever.',
    'More comes in, and it stays in the company. That is the whole secret.',
    'Now comes the hard part: do it again.',
    'Hire slowly now. Good months make people hire badly.',
    'Write down what you did this month. In a bad month you will want to read it.',
    'This is the moment to ask for a better price from everybody.',
    'Save a part of it. Rain does not send a message first.',
    'Do not celebrate too long, but please celebrate.',
    'I put money in many startups. I talk about three of them. You are one.',
    'Whatever you stopped doing this month, do not start it again.',
  ],
  okay: [
    'Nothing burns, nothing flies.',
    'I do not mind a quiet month. I would mind three.',
    'Pick one number and make it move. Only one.',
    'You keep the boat dry. Now row.',
    'I think that you know what to do and wait for a better day to do it.',
    'Ask your oldest customer what is missing. Then ask your newest one.',
    'It is enough to go on. It is not enough to sleep well.',
    'I would try a new price, for one month, and look.',
    'You are careful. I like careful, in small portions.',
    'I see work here, but I do not see a bet.',
  ],
  grows: [
    'What changed? Look at your price, your bugs, and who left.',
    'Talk to ten users this week, before you do anything else.',
    'Do not add a feature now. Find out why people go.',
    'A line that goes down is a question. Bring me the answer, not an excuse.',
    'Call three people who stopped paying. They will tell you for free what I would charge for.',
    'When did you last use your own app for a whole day? Do it tomorrow.',
    'You can lose a month. You cannot lose the reason.',
    'Somebody else is solving this for your users now. Find out who.',
    'Bugs, price or boredom. It is always one of the three.',
    'Go back to where your first users came from. I think that you stopped going there.',
  ],
  own: [
    'I did not invest in your house.',
    'You live well. I am happy for you. Now let the company live well too.',
    'Pay yourself a fixed amount and stop there.',
    'The company is not your wallet. It only sits next to it.',
    'When you spend on yourself, your team sees it before I do.',
    'Every founder does this once. Once.',
    'Show me next month that you can wait for nice things.',
    'I also like nice things. I buy them with my money.',
    'If the company does not grow, all of it goes away, also the sofa.',
    'My father had two pockets, and never mixed them. Please get a second pocket.',
  ],
  lasts: [
    'Earn more or spend less, but choose this week.',
    'Please count too, and then call me.',
    'Stop the biggest cost that brings nothing. You know which one it is.',
    'A startup does not die from bad ideas. It dies on the day the account is empty.',
    'Raise money while you still have some. Nobody helps a hungry man at a good price.',
    'Look at your price before you look at your people.',
    'You drive fast with little fuel. Slow down or find a station.',
    'I would send your three newest costs home.',
    'Spending before earning is allowed. For a while. This was the while.',
    'Write on your wall how many days you have. Change the number each morning.',
  ],
};

// Sometimes they also do something: [words, what it changes]. Nothing here touches your cash.
export const DID = {
  good: [
    ['I told two friends about you over dinner. They have it on their phones now.', { people: 4 }],
    ['I showed the app to my whole office. Some of them kept it.', { people: 9 }],
    ['I wrote about you on Social. I do not do that for everybody.', { hype: 8, fans: 25 }],
    ['There is a box of beignets on the way to you. Share it.', { food: 25, company: 6 }],
    ['I gave your name to a journalist. Answer if she calls.', { hype: 12 }],
    ['My nephew tested the app all weekend. I send you his list, he already found the reasons.', { bugs: -4 }],
    ['I said your name at a wedding, with a microphone. Sorry. Or you are welcome.', { hype: 6, people: 6 }],
    ['Take Sunday off. That is an order from an owner.', { energy: 15, fun: 10 }],
    ['I sent your numbers to a friend who builds apps. She answered with ideas, I put them below.', { points: 25 }],
    ['I called your number just to say well done, but you were working. So I say it here.', { fun: 12, company: 8 }],
  ],
  okay: [
    ['I asked a friend to try the app. She stayed.', { people: 1 }],
    ['I found two small bugs, and wrote down how to repeat them.', { bugs: -2 }],
    ['I liked your last post. Post more.', { fans: 6 }],
    ['I drew something for the first page. It is ugly, but the idea is good.', { points: 10 }],
    ['I put a sticker of {name} on my laptop. People ask.', { hype: 4 }],
    ['I called your mother by mistake. We talked for an hour. Lovely woman.', { company: 6 }],
    ['I tell people that I know you. I will tell them more when there is more.', { hype: 3 }],
    ['I went to a talk about startups for you. It was bad, so I saved you the evening.', { energy: 6 }],
  ],
  bad: [
    ['I told another investor to wait before he calls you.', { hype: -4 }],
    ['I want to hear your voice every Monday until this is better.', { fun: -6 }],
    ['I could not sleep, so I tested the app at night. I send you what I found.', { bugs: -3, fun: -3 }],
    ['Somebody asked me about you at a dinner. I talked about the food.', { hype: -5 }],
    ['I asked a founder who had a month like this to write to you. She came out of it.', { company: 8, points: 10 }],
    ['I sent the report back with red ink. Read the ink.', { fun: -5, points: 15 }],
    ['I called you at six this morning. Yes, that was me.', { energy: -8 }],
    ['I put your report away, so that nobody else in my office reads it.', { fun: -4 }],
    ['I will not come to the next event. I do not want to answer questions about this.', { hype: -3 }],
    ['I spoke to two of your users myself. They like you. That is why I am still here.', { company: 6 }],
  ],
};

export const END = {
  good: [
    'Same time next month.',
    'Do not answer. Work.',
    'I am proud, but do not tell the others.',
    'Greet the team from me, by name.',
    'Next month I want to read it sitting down.',
    'Please drink some water.',
    'I keep my part. Do not even ask.',
    'More of this.',
  ],
  okay: [
    'Surprise me next month.',
    'I am still here.',
    'Next month, one number in bold. You choose which.',
    'Write to me before you need me.',
    'That is all. Back to work.',
    'I will read the next one slowly.',
    'Eat something, then do something new.',
    'We see each other in thirty days.',
  ],
  bad: [
    'I still believe in you. It costs me more this month.',
    'Next month will be better, or it will be shorter.',
    'Call me. Not tomorrow.',
    'I wait for one good line. One.',
    'Now stop reading and start.',
    'I have been where you are. It has a door.',
    'Do not hide. Hiding is the only thing that I do not forgive.',
    'I will read the next one first thing in the morning.',
  ],
};
