// What you can tell Naya, your social media manager, and what she says. Who she is stands in manager.js, the rules are in
// rules/orders.js, the numbers under orders in balance.json.

// Her jobs, in the order in which she does them: how she calls it, the skill it belongs to (manager.js), how she hears it in
// your words (small letters, no accents), and if she needs a product that people can use.
export const JOBS = {
  comments: [
    'your comments',
    'comments',
    /\b(answer|answering|reply|replying|respond)\b(?!.*\b(messages?|dms?|inbox)\b)|\bcomments\b/,
  ],
  messages: [
    'your messages',
    'messages',
    /\b(messages|dms|inbox)\b|\b(answer|answering|reply|replying|respond)\b.*\b(customers?|clients?)\b/,
  ],
  investors: ['investors', 'network', /\binvest|\bangels?\b|\bvcs?\b|\bfund(s|ers?|ing)?\b|\bpitch|\braise\b/, true],
  founders: ['other founders', 'network', /\b(founders?|builders?|entrepreneurs?|ceos?|other startups)\b/, true],
  users: [
    'new people',
    'links',
    /\b(users?|customers?|clients?|my link|the link|links|strangers|students|sign ?ups?|(find|get|message|write to|look for|bring|reach|contact)\b.*\bpeople)\b/,
    true,
  ],
  others: [
    'posts of other people',
    'others',
    /\b(other|others|their|people s|builders?|investors?|founders?) (posts?|pages?|comments?)( sections?)?\b|\bcomment (on|under|sections?)\b/,
  ],
  post: ['a post', 'posts', /\b(post|posts|posting|tweet|tweeting|publish|joke|jokes|advert)\b/],
};
export const GROW = /\b(followers?|viral|famous|hype|known|noise|traffic|promote|grow)\b/, // others, new people and a post
  ALL =
    /\b(everything|all of (it|this|them)|do it all|handle (it|all)|do your (job|work|thing)|take care|(run|manage|handle) (my|our|the) (social|accounts?|pages?))\b/,
  DAILY = /\b(every ?day|daily|always|each day|every morning)\b/,
  STOP = /\b(stop|cancel|no more|don t|do not|dont|enough|pause)\b/,
  AGAIN = /\b(again|start|switch on|turn on|continue)\b/,
  REPORT =
    /\b(what (did|have|are) you|report|any (news|answers?|offers?)|who (answered|said|replied)|how many|how (is|are) (it|things|we|my|the)|how did|did (you|they|anybody|anyone|he|she)|status|results?)\b/;

// Your own words: “Post: we are live”, “Tell people that we launch on Friday”. The last group is what she posts.
export const OWN_WORDS = [
    /^(?:please )?(?:can you )?(?:post|tweet|publish|announce|write (?:a )?(?:post|tweet))\b[^:"“]*[:"“]\s*(.+?)\s*["”]?$/i,
    /^(?:please )?(?:tell (?:people|everybody|everyone|the world|my followers|them)|announce) (?:that )?(?!about\b|to\b)(\S+ .+)$/i,
  ],
  ABOUT = /\b(?:post|tweet|tell people|write)\b.*? about (.+)$/i,
  ABOUT_POSTS = [
    'You ask me about {x} every day. Here is the short answer: we work on it, and you see it here first.',
    'Let us talk about {x}. What do you want to know? I answer all of you.',
    'Today it is all about {x}. If you have an opinion, the comments are open.',
  ];

// Things that are not hers, or only talk: [how she hears it, what she says, a page to open].
export const TALK = [
  [/\bads?\b|\bcampaign\b/, 'Ads cost money, so you press that button yourself. I only do what is free.', 'app:ads'],
  [
    /\b(develop|tester|hire|hungry|food|remind|salary|bugs?|office)/,
    'That is not Social. For the team, food and your day, ask Colette or look in the Team app.',
    'work:',
  ],
  [
    /\b(what can you|help|your job|who are you)\b/,
    'Say it like you say it to a friend. “Find investors and pitch them.” “Message other founders.” “Send my link to people.” “Post: we are live!” “Write to Amina.” “Answer everything.” Add “every day”, and I do it each morning. “Stop” stops it.',
  ],
  [/\b(thank|thanks|merci|love you|good (job|work)|well done|bravo)\b/, 'I know. But say it again tomorrow.'],
  [/\bhow are you|ca va\b/, 'Two phones, one charger, zero unread. I am fine.'],
  [/^(hi|hey|hello|yo|bonjour|salut|good (morning|evening|afternoon))\b/, 'Hey boss. Who do I write to?'],
];

// What you can tap instead of typing.
export const NAYA_QUICK = [
  'Find investors and pitch them',
  'Message other founders',
  'Send my link to new people',
  'Answer everything',
  'Comment under other posts',
  'Post something',
  'What did you do today?',
  'Do everything, every day',
];

export const NAYA_SAYS = {
  first:
    'You can give me orders now. Write it like you say it: “Go and look for investors and pitch them”. I do it, and I tell you who said yes.',
  lost: [
    'I did not get that one. Tell me who I should write to, or tap a line below.',
    'Say it shorter. Investors, founders, new people, comments or a post?',
  ],
  notOut: 'Nothing is out yet, so I have nothing to show them. Build the first version first.',
  nothing: 'Yes to what? Tell me who I should write to.',
  stopped: 'Okay, I drop it. My normal work goes on. The switches for that are on my page.',
  no: 'Good. I tell them no, but nicely.',
  gone: 'The offer is gone. They do not wait longer than two days.',
};
// A founder who tried your app, on Social. And what an investor writes when you took the money.
export const FOUNDER_POSTS = [
  'Somebody from {me} wrote to me today. I tried {it} to be polite. I am still using it.',
  'Founders should help founders, so: look at {it}. Made by {me}.',
  'I get ten messages a day with a link. This one was good: {it}, by {me}.',
];
export const ANGEL_POST = 'I put a little money into {me} today. Small team, real users.';
