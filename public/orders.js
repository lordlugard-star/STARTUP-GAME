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
    '{x}. There, I said it. Now you.',
    'Somebody has to talk about {x}, and today it is us. What did we not think of?',
    'Three things we learned about {x} this week: it is harder than it looks, it is worth it, and lunch helps.',
    'You wanted to know more about {x}. We are working on it right now, with the window open.',
    'A true story about {x}: last week we knew nothing. Today we know what we do not know.',
    'If you care about {x}, stay close to {me}. More soon.',
    {
      text: 'I asked the team about {x}. {team} people, and more opinions than people.',
      when: S => S.seated.length > 1,
    },
  ];

// Things that are not hers, or only talk: [how she hears it, what she says, a page to open].
export const TALK = [
  [
    /\bads?\b|\bcampaign\b/,
    [
      'Ads cost money, so you press that button yourself. I only do what is free.',
      'I would love to, but ads are your money. The button is here.',
      'Free things: me. Paid things: you. Here are the ads.',
    ],
    'app:ads',
  ],
  [
    /\b(develop|tester|hire|hungry|food|remind|salary|bugs?|office)/,
    [
      'That is not Social. For the team, food and your day, ask Colette or look in the Team app.',
      'Wrong desk! Colette does that, or the Team app.',
      'If I do that, Colette takes away my chair. Ask her, or look in the Team app.',
    ],
    'work:',
  ],
  [
    /\b(what can you|help|your job|who are you)\b/,
    'Say it like you say it to a friend. “Find investors and pitch them.” “Message other founders.” “Send my link to people.” “Post: we are live!” “Write to Amina.” “Answer everything.” Add “every day”, and I do it each morning. “Stop” stops it.',
  ],
  [
    /\b(thank|thanks|merci|love you|good (job|work)|well done|bravo)\b/,
    [
      'I know. But say it again tomorrow.',
      'Stop, I will put it on Social.',
      'You are welcome. Now quick, back to work, before we both get emotional.',
      'I took a picture of this message.',
      'Say it louder, Colette did not hear it.',
      'Anytime. Well, until five.',
      'That is worth more than a heart. It is worth two hearts.',
      'You see? Four thumbs, and they all work for you.',
      'Thank the people who write to us. I only answer. But thank you.',
      'I will be impossible for the rest of the day now.',
    ],
  ],
  [
    /\bhow are you|ca va\b/,
    [
      'Two phones, one charger, zero unread. I am fine.',
      'I dreamed in comments. Otherwise good.',
      'Somebody called me “sir” today. Three times. I am well.',
      'My thumbs hurt and my heart is full.',
      'Good! A baby laughed at our post. I count that as a user.',
      'I have eaten {dish}, and the internet is fast. What else is there?',
      'Better than the person who argued with me at breakfast.',
      'Honestly? A little bored. Give me somebody to write to.',
      { text: '{users} people use {me}, and it feels like I know half of them. I am great.', when: S => S.launched },
      { text: 'It is {weekday}, so everybody complains, and I love it.', when: S => S.weekday < 5 },
    ],
  ],
  [
    /^(hi|hey|hello|yo|bonjour|salut|good (morning|evening|afternoon))\b/,
    [
      'Hey boss. Who do I write to?',
      'Boss! Two seconds, I finish one comment. Okay. Tell me.',
      'Hello! I was just talking about you. Online. It was nice.',
      'Hey. Investors, founders, or do you just miss me?',
      'You are here! What do we do today?',
      'Hi! My coffee is hot and my phone is full. Perfect. What is next?',
      'Yes, yes, I am here. I am always here. What do you need?',
      'Hey boss. Quick, before my battery dies: who?',
      { text: 'Hello! {fans} people follow us. Which of them do we make happy today?', when: S => S.s.fans >= 20 },
      { text: 'Hey! Happy {weekday}. I have an idea, but you first.' },
      { text: '{mate} says hello too. So: who do I write to?', when: S => S.here.some(p => !S.isHelper(p)) },
      { text: 'Hey. Outside they are talking about us, did you see? Tell me what is next.', when: S => S.s.hype > 40 },
    ],
  ],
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
    'My thumbs are ready, but for what? Tell me who I should write to.',
    'I read it like a comment at 3 in the morning. Once more, with a person or a post in it?',
    'Hm. Is that about investors, founders, new people or a post?',
    'I nodded, but I did not understand. Who do I write to?',
    'That is over my head, and I wear high shoes. Tap a line below?',
    'If it is about Social, I can do it. Say who, or say what to post.',
  ],
  notOut: [
    'Nothing is out yet, so I have nothing to show them. Build the first version first.',
    'Show them what, boss? A drawing? Build the first version, then I run.',
    'I can talk, but not about air. First the first version.',
  ],
  nothing: [
    'Yes to what? Tell me who I should write to.',
    'I like the energy. But yes to what?',
    'There is no question open. Give me a job instead.',
  ],
  // {does}: the jobs. {start}: when she begins, if she is at home now.
  onIt: [
    'On it: {does}.',
    'Phone in the hand: {does}.',
    'I am already typing. {does}, and then I tell you.',
    'Good, I was getting bored. {does}.',
    'Okay! {does}. Do not wait next to the phone, I write to you.',
    'Give me a bit of time and a full battery: {does}.',
    'Yes. {does}. I start with the ones who are awake.',
    '{does}. I have been waiting for you to ask.',
    'Consider it done. No, wait, do not, I start now: {does}.',
    'My thumbs are warm. {does}.',
  ],
  onItLater: [
    'I am at home now. I start {start}: {does}.',
    'My shoes are off, boss. {start} I do it: {does}.',
    'It is on my list: {does}. I start {start}.',
    'At this hour they would block us. I start {start}: {does}.',
  ],
  stopped: [
    'Okay, I drop it. My normal work goes on. The switches for that are on my page.',
    'Stopped. I still do my normal work, and the switches for that are on my page.',
    'Phone down. Only the normal things now. You can switch those off on my page.',
    'Okay, hands off. If you also want less of my normal work, look at the switches on my page.',
  ],
  no: [
    'Good. I tell them no, but nicely.',
    'Then no. I say it with a flower.',
    'Okay, I write “not this time”. They always come back after that.',
    'No it is. I like it when we can say no.',
  ],
  gone: [
    'The offer is gone. They do not wait longer than two days.',
    'Too late, boss, the offer is gone. Two days, then they give it to somebody else.',
    'They stopped waiting. The money went to a man with chickens. The next one we answer faster.',
  ],
  angel: [
    '{who} said yes! {cash} for {own}% of {me}. Do we take it?',
    'Sit down. {who} wants in: {cash} for {own}% of {me}. Yes or no?',
    '{who} read it, called me, and asked good questions. {cash} for {own}%. What do I say?',
    'We have one! {who}, {cash}, and they want {own}% of {me}. You decide.',
    '{who} said “I like people who answer fast”. That is me. {cash} for {own}%. Do we take it?',
    'I did not think {who} would answer. They did: {cash} for {own}% of {me}. And now?',
  ],
  taken: [
    'Signed. {cash} is in your account. Now show them that it was a good idea.',
    'Done! {cash} is there. I screamed a little. Colette knows.',
    'It is signed, and {cash} is in your account. {who} sent a thumb.',
    'Money is in: {cash}. Please do something clever with it.',
  ],
  waits: [
    'I wrote to {who}. I tell you what they say.',
    'Sent, to {who}. Now we act like we do not care.',
    'Letters are out: {who}. I look at my phone every four seconds.',
    '{who} have it now. No answer yet. You hear it first.',
    'Done with writing: {who}. Now comes the part that I hate, waiting.',
  ],
  posted: [
    'It is online. Now we watch the comments.',
    'Posted. If somebody is rude, I am ready.',
    'It is out there. I already read it six times.',
    'Online! The first heart was mine, I admit it.',
    'Done. Go and read it, and do not touch it.',
  ],
  onePost: [
    'One post a day is enough. Ask me again tomorrow.',
    'We posted today. Two in one day is noise. Tomorrow.',
    'Not today, there is one already. People need time to miss us.',
  ],
  others: [
    'I wrote under {n} of other people.',
    '{n} of other people now have something clever under them. From us.',
    'Done: {n}. I was charming. Mostly.',
    'I visited {n}. Two of them are really good, you should read them.',
  ],
  noOthers: [
    'There is no post left that is worth a comment. More looks like begging.',
    'I have been everywhere. If I write one more, they ask if I am okay.',
    'The page is empty, or it is about football. I wait for new ones.',
  ],
  answered: [
    'Done. {n} answered.',
    '{n} answered, and nobody was hurt.',
    'All clean: {n}. One of them sent me a goat. A picture of a goat.',
    '{n}, answered one by one, no copy and paste.',
    'Finished. {n}. Somebody wants to marry the app.',
  ],
  noAnswers: [
    'There is no {x} that I can answer. What is left is for you, look on my page.',
    'No {x} for me at the moment. The rest needs the boss, it is on my page.',
    'I looked for a {x} and found my own reflection. What is left is on my page, for you.',
  ],
  badWeek: [
    'It was not us, they have no money this week. I try others tomorrow.',
    'They liked it. Liking is free. I try others tomorrow.',
    'Today everybody had “a lot going on”. Tomorrow I find people with less going on.',
    'One of them asked if we also do chickens. Tomorrow, others.',
  ],
};
// A founder who tried your app, on Social, and an investor when you took the money: one line of each list.
export const FOUNDER_POSTS = [
  [
    'Somebody from {me} wrote to me today.',
    'I get ten messages a day with a link. One of them was good: {me}.',
    'I never answer strangers. Today I did.',
    'A person called Naya does not give up, so I looked at {me}.',
    'I had five free minutes and a message from {me}.',
    'Okay, who is behind {me}?',
    'I wanted to say no to {me}. I had the “no” already typed.',
    'My team found me with another app open. It was {me}.',
    'Founders should help founders, so here is one: {me}.',
    'On {weekday} I try one new thing from somebody I do not know. This week: {me}.',
  ],
  [
    'I tried {it} to be polite. I am still using it.',
    'It is {it}, and it does not try to be anything else. I like that.',
    'It opened, it worked, and nobody asked for my birthday.',
    'It has rough edges, but the idea is right.',
    'My cousin in {town} needs exactly this.',
    'I showed it at lunch, and nobody finished their {dish}.',
    'It solves a small thing properly. That is rare.',
    'I found one bug, told them, and got an answer before my tea was cold.',
    'I wish I had thought of it. I say it once.',
    'I closed it after ten minutes. Then I opened it again.',
  ],
  [
    'Have a look.',
    'Go and be nice to them.',
    'More of this, please.',
    'Remember the name.',
    'If you need it, you will know.',
    'And no, they do not pay me. I asked.',
    'That is all. Back to my own bugs.',
    'Tell them I sent you, they owe me a coffee.',
  ],
];
export const ANGEL_POST = [
  [
    'I put a little money into {me} today.',
    'My wife asked where the money for the roof is. It is in {me}.',
    'New on my very short list: {me}.',
    'I do not understand every word they say at {me}, but I invested.',
    'Today I bought a small piece of {me}.',
    'I said I would never do this again. Then I met {me}.',
  ],
  [
    'Small team, real users.',
    'They answered every question, also the rude ones.',
    'They have {users} users and one kettle. I like the balance.',
    'They told me what does not work before I found it.',
    'Somebody there gets up early. You can smell it.',
    'If it goes wrong, I still have a good story.',
    'I tried to find somebody who does not like it. I found one. He is a competitor.',
  ],
];
