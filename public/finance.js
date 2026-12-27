// Ferdinand, the finance manager you can hire: who he is, how he understands you, and his words. The rules are in
// rules/finance.js, the numbers under finance in balance.json. {words} are true numbers, see facts there.
export const FINANCE = {
  name: 'Ferdinand',
  job: 'Finance manager',
  about:
    'Fourteen years at a bank, saying no to people with big cars. He left because he wanted to say yes once. He knows where every franc went, and he will tell you.',
  look: {
    skin: 0x4a2f1f,
    hair: 0x1d1512,
    hairStyle: 'short',
    top: 'shirt',
    topColor: 0xdfe8f5,
    legs: 0x2b3142,
    shoes: 0x2b2320,
    glasses: 0x22303a,
    build: 'regular',
  },
};
// What he does. [name, what it is]
export const DOES = [
  [
    'Every Monday: are we gaining?',
    'What customers brought, what everything cost, and what is left. Without the money of investors',
  ],
  ['How long the money lasts', 'He tells you early, not when it is gone'],
  ['One advice', 'The one thing with your money that helps most now'],
  ['He collects', 'Customers who owe you money hear from him'],
  [
    'Before your investors come',
    'He gives you the numbers and what they will ask. They like it when he sits next to you',
  ],
  ['Your own life', 'You agree how much a week is for you, and he says when it is too much'],
];

// The first that fits wins. The text is small letters without accents.
export const ORDERS = [
  ['afford', /\b(afford|can i (buy|pay|spend|get)|is it okay to (buy|spend)|enough for)\b/],
  ['budget', /\b(budget|allowance|for myself|my own life|for me)\b/],
  ['cut', /\b(cut|save|less|reduce|cheaper|too expensive)\b/],
  ['lasts', /\b(last|runway|how long|run out|broke|days left)\b/],
  ['debts', /\b(owes?|debts?|collect|not paid|who has to pay|unpaid)\b/],
  ['investors', /\b(investors?|promise|share|thursday|meeting|board|equity|own|raise|funding)\b/],
  ['where', /\b(where|spend|spent|spending|costs?|cost most|goes)\b/],
  [
    'gain',
    /\b(gain(ing)?|profit|los(e|ing)|earn(ing)?|report|grow(ing)?|month|week|money|cash|numbers|revenue|how are we|doing)\b/,
  ],
  ['advice', /\b(advice|advise|what (should|do|can) i do|next|help|idea|do with)\b/],
  ['can', /\b(what can you|your job|who are you|what do you do)\b/],
  ['thanks', /\b(thanks?|merci|good (job|work)|well done|bravo)\b/],
  ['hello', /^(hi|hey|hello|yo|bonjour|good (morning|evening|afternoon)|salut)\b/],
];
export const QUICK = [
  'Are we gaining?',
  'Where does the money go?',
  'How long does it last?',
  'What should I do with the money?',
  'Can I afford 500000?',
  'What will the investors ask?',
  'How much is for my own life?',
];

export const SAYS = {
  meet: [
    'Do you know if you are gaining?',
    'Ferdinand here, I worked at a bank. I tell you every Monday, in three lines.',
  ],
  first:
    'Good. I read your papers tonight. Ask me anything about money, any time: “Are we gaining?” or “Can I afford 500000?”.',
  can: 'I tell you if we gain or lose, where the money goes and how long it lasts. I get the money from people who owe it. I prepare you for the investors. And before you buy something big, ask me: “Can I afford 500000?”.',
  lost: [
    'I only speak money. Ask me if we are gaining, where it goes, or if you can afford something.',
    'That is not in my books. Try “Are we gaining?”',
    'I looked in every column. It is not there. Ask me about money.',
    'For that you need Colette, or a priest. For money, me.',
    'Say it with a number in it, then I understand you.',
  ],
  hello: [
    'Good day. The numbers and I were just talking about you.',
    'Hello, boss. {cash} on the account. I counted before you asked.',
    'Good day. Sit, this takes one minute.',
    'Hello. Before you ask: yes, I saw the receipt.',
    'Boss. I am in the middle of a column, but for you I stop.',
    'Good day. A quiet {weekday}, says the account.',
  ],
  thanks: [
    'Thank the numbers. I only read them aloud.',
    'It is nothing. I mean it, I did not book anything.',
    'At the bank nobody said that. They said “finally”.',
    'You are welcome. Keep the receipt.',
    'Good. Then we can both sleep.',
  ],
  gains: [
    'Yes, we gain. {left} more than we spent, in {n} days.',
    'We gain: {left} in {n} days. Slowly is also a direction.',
    'Good news, I checked it twice: {left} are left after {n} days.',
    'Up. After everything is paid, {left} in {n} days.',
    'The company feeds itself, and there is {left} on the plate after {n} days.',
  ],
  loses: [
    'No. We lose {minus} in {n} days.',
    'We do not gain yet. {minus} went out more than came in, in {n} days.',
    'I say it plainly: minus {minus} in {n} days.',
    'The account looks full, but we lose. {minus} in {n} days.',
    'More goes out than comes in: {minus} in {n} days. We can change that.',
  ],
  early: ['I have less than a day in my books. Ask me tomorrow, then I know it and do not guess.'],
  notOurs: [
    'I did not count {gift} from investors. That is not earned, that is borrowed trust.',
    '{gift} came from investors. I leave it out, or we lie to ourselves.',
    'And {gift} is investor money. It makes the account big, not the company.',
  ],
  forever: [
    'Like this it does not run out.',
    'It lasts, as long as customers stay.',
    'We earn more than we spend, so there is no last day.',
  ],
  lasts: [
    'Like this, the money is gone on {end}. That is {lasts} days.',
    '{lasts} days, then the account is empty. That would be {end}.',
    'I put a cross in my calendar, on {end}. {lasts} days from now.',
  ],
  soonGone: [
    'Boss, this is serious. In {lasts} days we cannot pay any more. Ask me what to cut.',
    '{lasts} days of money left. I say it now, because next week it is too late to say it.',
    'I did not sleep. {lasts} days, and the account is empty. We have to talk.',
  ],
  collected: [
    '{who} paid. {got}. I only had to breathe on the phone.',
    'I got {got} from {who}. They said it was on the way. It is now.',
    '{who} remembered the bill, after I helped. {got}.',
    '{got} from {who}. I said please. Once.',
    'I went past {who} in person. {got}, and a coffee.',
  ],
  noDebts: ['Nobody owes us anything. I am almost bored.', 'All paid. I checked, twice, with pleasure.'],
  debts: [
    '{names} owe us {owed}. I ask one of them every day until it is here.',
    'Still out there: {owed}, at {names}. I am on it.',
  ],
  tooMuch: [
    'This week {life} went into your own life. We agreed on {budget}. I only hold up the paper.',
    'You are over your own budget: {life} of {budget}. The investors read this line first.',
    '{life} for your own life this week, and we said {budget}. Slow down until Thursday?',
  ],
  budgetAsk: [
    'How much a week is for your own life? Rent, food, games. We agree on a number, and I tell you when you are over it.',
    'One question that nobody likes: how much a week do you take for yourself?',
  ],
  budgetSet: [
    'Written down: {budget} a week for you. The rest works.',
    'Good. {budget} a week. I like people who can say a number.',
  ],
  yes: [
    'Yes. After {sum} you still have money for {after}.',
    'You can. {sum} is fine, {after} are left after it.',
    'I say yes, and I enjoy it. {sum}, and still {after} of air.',
  ],
  careful: [
    'You can pay it. But after {sum} the money lasts only {after}. Is it for the company or for you?',
    'It is possible, and I do not like it. {sum}, then {after}. Sleep one night on it.',
  ],
  nope: ['No. {sum} is more than we can carry. {why}', 'I am sorry, no. {why} Ask me again when we gain more.'],
  howMuch: ['How much is it? Tell me the number: “Can I afford 500000?”'],
  prep: [
    'Your investors come at {hour}:00. You promised: {promise}. It is {now} today.',
    'Today at {hour}:00 they sit here. The promise was: {promise}. My number says {now}.',
    '{hour}:00, the investors. They remember one thing: {promise}. We are at {now}.',
  ],
  prepGood: [
    'So you can look them in the eye. I sit next to you.',
    'Kept. Do not talk too much, let the number talk. I come with you.',
  ],
  prepBad: [
    'We are not there. Say it first, before they do, and say it is yours. I sit next to you.',
    'It is not enough. No stories. Say what happened and what you change. I bring the papers.',
  ],
  noInvestors: ['You have no investors, so nobody asks. Enjoy that, it is worth more than you think.'],
};
// The one advice, by what matters most. See moneyAdvice in rules/finance.js.
export const ADVICE = {
  short: [
    'First {biggest}: {big} in {n} days. Half of that, and we have time to think.',
    'We need air. The biggest hole is {biggest}, {big} in {n} days. Start there.',
  ],
  life: [
    'Your own life costs {life} this week. Put half of that into something that brings customers.',
    'Spend less at home and more on people who build. {life} for yourself this week is a lot.',
  ],
  hire: [
    'The money sleeps. {need} would bring more than any bank. Colette can find one.',
    'You have {cash} and a small team. Hire {need}. That is what this money is for.',
  ],
  office: [
    'There is no chair left, and there is money. Rent a bigger office, then hire.',
    'The next step has a door and more desks. We can pay it.',
  ],
  ads: [
    'People like it, and too few know it. Put {part} into ads and look what one user costs.',
    'Try ads for {part}. If a user costs less than they bring in a month, do it again.',
  ],
  back: [
    '{who} would sell their part back to you. {price}. After that their share of the profit is yours again.',
    'You have the money to buy back a part from {who}, for {price}. A company that is yours is a good thing to buy.',
  ],
  build: [
    'No big tricks. Build, repair, and sell to one person a day. The numbers will follow.',
    'Leave the money alone this week and make the product better. That is also finance.',
  ],
  first: [
    'Get the first customers. Until then I am a man with an empty book.',
    'One sale. Then I have something to count.',
  ],
};
export const NEEDS = { builder: 'a builder', tester: 'a tester', promoter: 'a promoter' };
export const BUDGETS = { small: 'I live simply', fair: 'Normal', big: 'I live well' };
