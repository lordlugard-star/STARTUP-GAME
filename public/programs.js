// The programs that you write in Python for your startup: what they are for, the sentence that writes them, what people
// answer, and the messages that come in. Words only. The rules are in rules/programs.js, the language is python.js.

const quote = t => `"${t.replace(/["\\]/g, x => `\\${x}`)}"`;
// What you say: { id: [short name, text of the program] }. In an f-text, { } is filled for each person.
export const SAY = {
  back: {
    free: ['We miss you, 1 week free', '"We miss you! 1 week free"'],
    name: ['The same, with their name', 'f"{user.name}, we miss you! 1 week free"'],
    ask: ['Ask what went wrong', 'f"Hi {user.name}, what went wrong? I will repair it myself."'],
    loud: ['COME BACK NOW!!!', '"COME BACK NOW!!!"'],
  },
  paid: {
    bill: ['Please pay your bill', '"Please pay your bill this week."'],
    name: ['Their name and how much', 'f"{user.name}, your bill is {user.owes:,} FCFA. Can you pay today?"'],
    soft: ['Take your time', '"Take your time, no problem."'],
    loud: ['PAY OR WE CLOSE IT', '"PAY NOW OR WE CLOSE YOUR ACCOUNT!!!"'],
  },
};
// The answers to messages: the first one of each helps.
export const ANSWERS = {
  price: [
    ['The price', 'f"It is {app.price:,} FCFA a month."'],
    ['Look at our website', '"Please look at our website."'],
  ],
  password: [
    ['How to get a new one', '"Tap Forgot password, and you get a new one."'],
    ['Try to remember it', '"Please try to remember it."'],
  ],
  network: [
    ['It is saved, and sent later', '"No problem. It is saved, and sent when the network is back."'],
    ['Buy a better phone', '"Maybe you need a better phone."'],
  ],
};
// The other words that people use for the same thing.
const MORE_WORDS = { price: 'much', password: 'log in', network: 'loading' };

// Each program: file, name, line: what it is for. start: the choices of the first version, which is never the best one.
// code: makes the Python from the choices. ready: why it can not do anything yet, or ''.
export const PROGRAMS = {
  back: {
    file: 'come_back.py',
    name: 'Bring people back',
    line: 'Some people try your app and then go quiet. Your code writes to them.',
    start: { who: 'quiet', n: 1, once: false, say: 'free', own: '' },
    code: x => writeTo(x, `user.days_quiet > ${x.n}`, SAY.back),
  },
  paid: {
    file: 'get_paid.py',
    name: 'Get your money',
    line: 'Some people forget to pay. Your code asks them, so that you do not have to.',
    start: { who: 'all', n: 0, once: false, say: 'bill', own: '' },
    code: x => writeTo(x, 'user.owes > 0', SAY.paid),
  },
  help: {
    file: 'answers.py',
    name: 'Answer messages',
    line: 'People ask the same things every day. Your code answers, also while you sleep.',
    start: { price: '0', password: 'me', network: 'me', more: false, angry: false, rest: 'same' },
    code: answerAll,
  },
};
function writeTo(x, test, say) {
  const text = x.say === 'own' ? quote(x.own || 'Hello') : (say[x.say] || Object.values(say)[0])[1],
    tests = [x.who === 'all' ? '' : test, x.once ? 'user.messages < 1' : ''].filter(Boolean);
  return tests.length
    ? `for user in my_users:\n    if ${tests.join(' and ')}:\n        send(user, ${text})`
    : `for user in my_users:\n    send(user, ${text})`;
}
function answerAll(x) {
  const act = how =>
      ({ me: 'call_me(message)', same: 'reply(message, "Thank you for your message!")', none: 'pass' })[how],
    parts = [
      ...(x.angry ? [['message.angry', act('me')]] : []),
      ...Object.keys(ANSWERS).map(k => [
        `"${k}" in message.text${x.more ? ` or "${MORE_WORDS[k]}" in message.text` : ''}`,
        ANSWERS[k][x[k]] ? `reply(message, ${ANSWERS[k][x[k]][1]})` : act('me'),
      ]),
    ];
  return [
    'for message in inbox:',
    ...parts.map(([test, does], i) => `    ${i ? 'elif' : 'if'} ${test}:\n        ${does}`),
    `    else:\n        ${act(x.rest)}`,
  ].join('\n');
}

// How a line of code is said in plain words, see explain in python.js.
export const SAY_IT = {
  names: { my_users: 'your users', inbox: 'the messages of today', message: 'the message', user: 'the user' },
  parts: {
    name: 'their name',
    days_quiet: 'the days that they were quiet',
    owes: 'what they owe you',
    messages: 'how often you wrote to them this week',
    pays: 'they pay you',
    text: 'their message',
    angry: 'they are angry',
    price: 'your price',
    users: 'the number of your users',
    bugs: 'the number of your bugs',
  },
  tests: {
    days_quiet: (how, n) => `they were quiet for ${how} ${n} day${n === '1' ? '' : 's'}`,
    owes: (how, n) => `they owe you ${how} ${n} FCFA`,
    messages: (how, n) =>
      how === 'less than' && n === '1'
        ? 'you did not write to them this week'
        : `you wrote to them ${how} ${n} times this week`,
  },
  does: {
    send: 'Send them this message.',
    reply: 'Answer them with this.',
    call_me: 'Call me. I will answer this one myself.',
    print: 'Write this on my screen.',
  },
};
// What the program can use, for people who write it themselves.
export const CAN_USE = [
  ['my_users', 'user.name, user.days_quiet, user.owes, user.pays, user.messages'],
  ['inbox', 'message.name, message.text, message.angry'],
  ['app', 'app.name, app.price, app.users, app.bugs'],
  ['to do', 'send(user, "...")  reply(message, "...")  call_me(message)  print("...")'],
];

/* ---- what people answer ---- */
// {n}: days that they were quiet. {fee}: what they owe. Every line that fits is read before one comes back.
export const PEOPLE_SAY = {
  back: [
    'I forgot that I had this. I am in again.',
    'You noticed? {n} days, and you noticed. Okay, I am back.',
    'My phone was broken. New phone, same me. Hello again.',
    'Fine. But the button better work this time.',
    'I was at my aunt in {town}. No network there. Back now.',
    'I just opened it. My things are still there!',
    'My little brother deleted it. He was punished. I put it back.',
    'I thought {it} was finished. It is not? Good.',
    'Okay okay, I am coming.',
    'Funny, I talked about you this morning. I will try again.',
    'I had exams. Now I have time.',
    'Who told you that I need this today? I need this today.',
    'I went to another app. It was worse.',
    'You write to me yourself? Then I give it another week.',
    'Back. And I am bringing my cousin.',
    '{n} days without it, and my life was not better.',
  ],
  freeback: [
    'Free? I am already in.',
    'One week free, and I will not even pretend to think about it.',
    'You had me at free.',
    'Is it really free, or free like the bank says it? ... It is free! I am back.',
    'A free week is a free week. Let me look.',
    'My mother says nothing is free. I told her about you.',
  ],
  early: [
    'I used it yesterday. Are you okay?',
    'You miss me? I was here last night.',
    'I slept. That is all. I only slept.',
    'One day! I was away for one day!',
    'My girlfriend writes less often than this app.',
    'I closed it to charge my phone. Relax.',
    'You sound like my ex.',
    'I am allowed to have a Sunday, no?',
  ],
  cold: [
    'Read. No answer.',
    'Not read.',
    'Read at 02:14. No answer.',
    'Two blue ticks, and nothing.',
    'Typing... and then nothing.',
    'Delivered. The phone is off.',
    'Sent a thumb. Did not come back.',
    'Read, twice. No answer.',
    '"Later."',
    'New number. Somebody else reads it now.',
  ],
  paid: [
    'Sorry, I forgot! Sent.',
    'Oh. I thought my husband paid this. Sent now.',
    'Done. Do not tell anybody that I was late.',
    '{fee}, there you go.',
    'I was waiting for you to ask.',
    'Paid. That took me ten seconds, and I waited ten days.',
    'My salary came an hour ago. You are lucky. Sent.',
    'Sent. Now I can open the app without shame.',
    'You are more polite than my landlord. Paid.',
    'I had the money in my hand, going to buy {dish}. Fine. You first.',
    'Paid. Check it, the network is strange today.',
    'Ah, {fee}. I thought it was more. Sent.',
    'See? I am an honest person. A slow one.',
    'Sent it from my sister’s phone, so do not look for my name.',
  ],
  later: [
    'On Friday. I promise.',
    'Things are hard this week.',
    'I will pay. Did I say when? No.',
    'My brother has my card.',
    'Read. No answer.',
    'I am in a meeting. (It is a bar. You can hear it.)',
    'Send it again next week, please.',
    'The network took my money and gave it to nobody.',
    'First I have to talk to my wife.',
    'I am on the road. The road is long.',
  ],
  unclear: [
    'Okay! Thank you, that is kind.',
    'Good, I take my time.',
    'Nice message. What is it about?',
    'Thank you, you too.',
  ],
  isPaid: [
    'I paid THIS MORNING. Look at your list.',
    'What bill? I have the receipt here.',
    'I pay you on time every week, and this is my thanks?',
    'Do you even know who paid you?',
    'I do not owe you one franc. Not one.',
    'You ask everybody and hope that somebody pays twice?',
    'My receipt says {weekday}. What does your computer say?',
    'My boss saw this message. Now he thinks I have debts.',
    'I will send you a photo of my receipt. A big one.',
    'Is this real, or did somebody steal your account?',
  ],
  isHere: [
    'You miss me? I am using it RIGHT NOW.',
    'I am in the app while I read this.',
    'I never left. Did you even look?',
    'So I am here every day, and you do not see me.',
    'Did a computer write this?',
    'I use it more than my own kitchen, and you ask where I am.',
    'Who is this message for? It is not for me.',
  ],
  taken: [
    'I pay you already, but free is free. Thank you!',
    'One week free? I was going to pay today. Even better.',
    'I did not ask, but I take it.',
    'I love this company.',
    'I told my whole office. They all take their free week.',
    'So this week I keep my money. Correct?',
    'Am I dreaming? Do not wake me up.',
  ],
  spam: [
    'You again.',
    'That is {times} messages this week. My mother calls less.',
    'STOP.',
    'I read the first one. I read the second one. I am tired.',
    'If you write one more time, I block you.',
    'Do you get paid for each message?',
    'My phone knows you better than my friends now.',
    '{times} times this week. I counted.',
    'I put you on silent, next to my uncle.',
    'I wanted to come back. Now I do not.',
  ],
  loud: [
    'Why do you SHOUT at me?',
    'Who talks to people like that?',
    'My grandmother read this. She is 81. She asked if we are in danger.',
    'Shout at your goats, not at me.',
    'With that voice? Never.',
    'Even my father does not write like this.',
    'I showed this to my friends. We laughed. Then I got angry.',
  ],
  fine: [
    'Okay, thank you.',
    'Nice of you to write.',
    'Seen.',
    'Sent a heart.',
    'Read. All good.',
    'Hello to you too.',
    'Good to know.',
  ],
  left: [
    'I am deleting it.',
    'Goodbye. Really.',
    'Blocked.',
    'I am gone, and I take my cousin with me.',
    'Delete my number.',
    'That was the last one.',
  ],
  helped: [
    'So fast! Thank you.',
    'It works. Thank you, whoever you are.',
    'At this hour? You never sleep?',
    'Perfect, that was all I wanted.',
    'Okay, now it makes sense.',
    'Finally somebody who answers.',
    'Ah, simple. Thanks.',
    'You are quicker than my bank.',
    'Got it. Greetings to your team.',
    'I asked three apps today. Only you answered.',
  ],
  useless: [
    'That is not what I asked.',
    'Did you read my message?',
    'I ask A, you answer B.',
    'Am I talking to a wall?',
    'Thank you for nothing.',
    'So nobody is there. Okay.',
    'My question was a question.',
    'Is this a person? Say one thing that a person says.',
  ],
  called: [
    'You answered it yourself. They are happy.',
    'You called back. It took ten minutes, and they are calm now.',
    'You wrote back with your own hands.',
    'They wanted a person, and they got one.',
    'You listened. Half of the work was listening.',
  ],
  alone: ['Nobody answered.', 'Still waits.', 'Asked again. Nobody answered.', 'Waited, and went to sleep.'],
};
// What one of them writes on Social when your program wrote to the wrong people.
export const CODE_POSTS = [
  '{app} wrote to me, my sister and our neighbour in the same minute. The same words. None of us had a problem.',
  'Screenshot of the day: {app}. I did nothing. I am a good customer. Look at this.',
  'Does somebody at {app} press the button for everybody? Everybody in my office got it.',
  'I think the computer of {app} drank something this morning.',
  'Whoever wrote the code of {app}: there is a small word called "if".',
  'I counted: 11 people in my street got the same message from {app}. Two of them do not even use it any more.',
  '{app}, I love you, but check your list before you press send.',
  'My father got a message from {app}. He is 74 and he now thinks that the police will come.',
];

/* ---- messages that come in ---- */
// about: what helps, a name in ANSWERS, or '' when only a person can help. Some use the usual word, others do not.
export const INBOX = [
  { about: 'price', text: 'What is the price for one month?' },
  { about: 'price', text: 'Hello, is the price the same for students?' },
  { about: 'price', text: 'My cousin wants it too. What price do I tell him?' },
  { about: 'price', text: 'How much is it?' },
  { about: 'price', text: 'How much do I pay if I start today?' },
  { about: 'price', text: 'Good evening. Is that the price for a week or for a month?' },
  { about: 'price', text: 'how much for me and my wife, two phones' },
  { about: 'password', text: 'I forgot my password again.' },
  { about: 'password', text: 'My son changed the password and he does not say it.' },
  { about: 'password', text: 'It says wrong password. It is not wrong. I think.' },
  { about: 'password', text: 'I cannot log in since this morning.' },
  { about: 'password', text: 'New phone, and now I can not log in.' },
  { about: 'password', text: 'Which password do you want, the old one or the new one?' },
  { about: 'network', text: 'The network went and I do not know if it was sent.' },
  { about: 'network', text: 'Does it work without network? I go to the village on Friday.' },
  { about: 'network', text: 'No network here in {town}. Is my work lost?' },
  { about: 'network', text: 'It is loading and loading and loading.' },
  { about: 'network', text: 'The circle is loading since I started cooking.' },
  { about: '', text: 'Can somebody call me? It is about my brother’s account. He died last week.' },
  { about: '', text: 'I run a school with 200 pupils. Who can I talk to?' },
  { about: '', text: 'I want to work for you. I can start today.' },
  { about: '', text: 'My name is wrong in the app. I am Mrs, not Mr.' },
  { about: '', text: 'You are from {town} too? Who is your father?' },
  { about: '', text: 'Can you make the letters bigger? I am 68.' },
  { about: '', angry: 1, text: 'Your price is robbery! Give me my money back!' },
  { about: '', angry: 1, text: 'I paid the price, I got NOTHING. Call me!' },
  { about: '', angry: 1, text: 'You lost my work of three days! Do not tell me it is the network!' },
  { about: '', angry: 1, text: 'Third time that I write! Not the password! Read what I wrote!' },
  { about: '', angry: 1, text: 'Is a person there?? I want a PERSON!' },
  { about: '', angry: 1, text: 'My shop stood still for two hours because of you!' },
];

/* ---- what your phone tells you in the morning ---- */
export const CODE_NEWS = {
  back: [
    'come_back.py wrote to {asked} people while you slept. {n} came back.',
    '{n} people are back, and you did not lift a finger.',
    'Your code worked before you did: {n} people opened the app again.',
    'Good morning. {n} quiet people are not quiet any more.',
  ],
  paid: [
    'get_paid.py asked, and {money} came in.',
    '{money} came in before breakfast. Your code asked for it.',
    'You slept, your code asked, they paid: {money}.',
    'Nobody likes to ask for money. Your code does not mind: {money}.',
  ],
  angry: [
    '{n} people are angry about what your code sent this morning.',
    'Your code ran, and {n} people did not like it. Read what they wrote.',
    'Before you woke up, your code made {n} people angry.',
    '{n} angry answers to your code. It does what you wrote, not what you meant.',
  ],
};
// When a bug stops the payments of your app.
export const PAY_POSTS = [
  '{app} took my money TWICE. The page was slow, so I tapped again. Who do I call??',
  'I tapped Pay in {app}, the network went, and now it says that I never paid. I DID pay.',
  'I WANT to give {app} my money. It does not take it. What kind of business is this?',
  'Paying in {app} today: tap, wait, white page. Tap, wait, white page.',
  'It says that I have 0 FCFA. I have more than that, {app}. Not much more, but more.',
  'Three people at my shop cannot pay in {app}. We are all looking at the same white page.',
  '{app} says "thank you" and takes nothing. My nephew knows it already. The whole school knows it.',
];
export const SORRY = [
  'It works again. You were fast. Thank you.',
  'Okay, now it took my money. I never thought I would be happy about that.',
  'It goes through again. I take back half of what I wrote.',
  'Works. Thank you for not saying that it was my phone.',
];
// What you could do better, after a run. The first one that fits is said.
export const HINTS = {
  all: 'You wrote to people who had no problem. Choose who gets it.',
  early: 'Somebody who was away for one or two days is not gone. Wait some more days.',
  spam: 'Some of them hear from you too often. One message a week is enough.',
  loud: 'Nobody likes to be shouted at.',
  taken: 'People who pay you took the free week too. Write only to the ones who went quiet.',
  soft: 'They did not understand that it is about money.',
  much: 'Somebody asked "how much" and got the wrong answer. Your code only knows the word "price". Look for more words.',
  angry: 'An angry person got an answer from a computer. Let your code call you for those.',
  same: 'The same answer for everybody helps nobody. Let your code call you when it does not know.',
  name: 'It works. With their name in the message, more people answer.',
  keep: 'It works. Let it run every morning.',
};
