// Colette, your secretary: who she is, what she may do, how she understands you, and her words. The rules are in
// rules/secretary.js, the numbers under secretary in balance.json.
export const SECRETARY = {
  name: 'Colette',
  job: 'Secretary',
  about:
    'Nineteen years at the front desk of a ministry. Nobody got past her, and nobody waited without a chair. She is retired, she is bored, and she thinks you need to eat.',
  look: {
    skin: 0x6b4128,
    hair: 0x8d8a88,
    hairStyle: 'bun',
    top: 'blazer',
    topColor: 0x13807b,
    under: 0xfff4e6,
    legs: 0x2b3142,
    shoes: 0x2b3142,
    glasses: 0xe8492f,
    build: 'regular',
  },
};

// What she takes care of. For each one you choose: she leaves it, she asks you first, or she decides.
export const DUTIES = {
  hire: ['Find new people', 'When the team needs somebody, she talks to everyone and brings you the best'],
  contracts: ['Contracts', 'Before somebody leaves, she asks if they stay'],
  team: ['Problems in the team', 'She reads the team chat and brings you what they wait for'],
  customers: ['Questions of customers', 'The ones where somebody has to decide'],
  food: ['Your food', 'She sees when you forget to eat, and sends for something'],
  day: ['Your day', 'In the morning: class, events, money, and who leaves'],
};
export const MODES = { off: 'Leave it', ask: 'Ask me', do: 'You decide' };
export const YOURS_ALONE =
  'With “You decide” she may spend your money on new people, contracts and food, but only when you have enough for some days after it. Your company, your family and your exams always stay with you.';

// How she understands what you type, the first that fits wins. The text is small letters without accents.
const HIRE = '(hire|find|get|need|want|look for|looking for|search|recruit|bring|employ|trouve|cherche)',
  WHO = {
    social: /social media|community manager|naya/,
    tester: /tester|\bqa\b|testeur/,
    promoter: /promot|market|seller|sales ?(man|woman|person)/,
    builder: /develop|\bdevs?\b|builder|coder|programmer|engineer/,
  };
export const roleIn = text => Object.keys(WHO).find(r => WHO[r].test(text)) || '';
export const ORDERS = [
  ['naya', /^(please )?(tell|ask|say to|write to|inform) naya\b/],
  ['remind', /\b(remind|reminder|rappelle|wake me)\b/],
  // "you decide who we hire", "ask me before you hire", "stop hiring"
  [
    'mode',
    /\b(you decide|decide yourself|by yourself|on your own|ask me (first|before)|without asking|(stop|no more) (hiring|asking|food|ordering))\b/,
  ],
  ['fire', /\b(fire|sack|dismiss|get rid of|let .+ go)\b/],
  ['renew', /\b(renew|keep|extend)\b/],
  [
    'hire',
    new RegExp(
      `\\b${HIRE}\\b.*(develop|\\bdevs?\\b|builder|coder|programmer|engineer|tester|testeur|\\bqa\\b|promot|market|seller|sales|social media|community manager|naya|somebody|someone|people|staff|worker|employee)|\\b(hire|recruit)\\b`,
    ),
  ],
  [
    'teamfood',
    /\b(food|lunch|breakfast|dinner|eat|drinks?|pizza)\b.*\b(team|everybody|everyone|them|all|office)\b|\b(feed|team lunch)\b/,
  ],
  ['food', /\b(hungry|food|eat|lunch|breakfast|dinner|snack|faim|pizza|chicken|rice)\b/],
  ['praise', /\b(good work|good job|well done|bravo)\b/],
  ['thankteam', /\bthank\b.*\b(team|everybody|everyone|them)\b/],
  ['push', /\b(push|work hard|work harder|faster|hurry)\b/],
  ['tell', /^(please )?(tell|say to|write to|inform)\b/],
  ['team', /\b(who is (here|working|late)|team|staff|workers|what (is|are) .*(working|doing))\b/],
  ['desk', /\b(rent|bigger office|new office|office|desks?)\b/],
  ['tomorrow', /\btomorrow\b/],
  ['day', /\b(today|schedule|calendar|agenda|plan|planning|class|exam|appointments?)\b/],
  ['money', /\b(money|cash|balance|afford|broke|rich|argent|profit|spend)\b/],
  ['next', /\b(what (should|do|can) i do|advice|help me|what now|what next|next step)\b/],
  [
    'report',
    /\b(report|how are we|how is (it|the (startup|company|app|business))|users?|numbers|status|update|bugs?)\b/,
  ],
  ['social', /\b(post|social|comments?|messages?|dms?)\b/],
  ['call', /\b(call|phone)\b/],
  ['can', /\b(what can you|help|your job|who are you)\b/],
  ['howareyou', /\bhow are you|how do you feel|ca va\b/],
  ['thanks', /\b(thank|thanks|merci|love you|you are the best)\b/],
  ['hello', /^(hi|hey|hello|yo|bonjour|good (morning|evening|afternoon)|salut)\b/],
];
export const YES = /^(yes|yeah|yep|yup|ok|okay|sure|go|go ahead|do it|oui|fine|please do|of course)\b/,
  NO = /^(no|nope|nah|non|not now|later|leave it|never mind|forget it|nobody)\b/;

// What you can tap instead of typing. The words are what you say.
export const QUICK = [
  'How are we doing?',
  'What is on today?',
  'What should I do now?',
  'Find us a developer',
  'I am hungry',
  'Food for the team',
  'What can you do?',
];

export const SAYS = {
  meet: ['You have a team now. Who answers them?', 'Colette here, secretary. I can do it while you live a little.'],
  first:
    'Good. I have my own chair, my own pen, and your phone number. Write to me here any time, also at night. Try: “Find us a developer”.',
  can: 'I find people and talk to them first. I watch contracts, the team chat and customers. I remind you: “Remind me at 15:00 to call Mum”. I send food to you or to the team. I know your day, your money and your numbers. And I tell the team anything you want: “Tell the team we launch on Friday”. Just write it like you say it.',
  lost: [
    'That one I did not get. Say it another way, or tap one of the lines below.',
    'In nineteen years nobody asked me that. Can you say it with other words?',
    'I wrote it down, but I do not know what to do with it. Tell me who or what you need.',
  ],
  hello: ['Good day, boss. What do you need?', 'I am here. Tell me.', 'Yes, boss?'],
  thanks: ['That is what I am here for.', 'You are welcome. Drink some water.', 'Thank me when we are big.'],
  howareyou: [
    'My knees say rain, my heart says work. And you, did you eat?',
    'Fine. I closed eleven doors today and opened two.',
  ],
  no: ['Fine. We leave it.', 'As you like, boss.', 'Good, not today.'],
  nothing: 'There was nothing to say yes to. What do you need?',
  call: 'Calls you make yourself, boss. Mum hears it when it is me. Her number is in your Contacts.',
  social: 'Social is Naya’s, and she has it. Write to her, or I tell her: “Tell Naya to find investors”.',
  naya: 'I told Naya. Her answer is in her own chat.',
  solo: 'You said that you build alone. Change it in the Team app first, and I call people the same minute.',
  noTeam: 'There is no team yet, only you and me. Shall I find somebody? Tell me: a builder, a tester or a promoter.',
  home: 'They are at home now. I tell them when they are back.',
  told: ['Done. It is in the team chat.', 'I told them. They read it now.'],
  heard: ['Understood.', 'Okay, we heard it.', 'Noted, boss.', 'Good. Thank you, Colette.'],
  nobodyGood:
    'I talked to everybody who looks for work today. For a {role}, there is nobody who would come to us. I look again {when}.',
  stops: 'Three days, and nobody. I stop looking for a {role} for now. Tell me when I should try again.',
  searching: [
    'I am on it. Give me half an hour, I talk to all of them.',
    'A {role}. I make some calls and come back to you.',
  ],
  later: 'At this hour nobody picks up. I call them {when}, first thing.',
  foodComes: ['Rice and chicken, on the way. Stay where you are.', 'I sent for it. {min} minutes.'],
  foodHere: ['Your food is here. Eat before you do anything else.', 'Food. Now. The startup can wait ten minutes.'],
  foodNo: 'You already ate {n} times on my list today. That is enough, also for the money.',
  when: 'When? Tell me a time, like “at 15:00” or “in 2 hours”.',
};
