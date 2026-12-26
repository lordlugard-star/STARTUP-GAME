// Naya, the social media manager: who she is, what she can do, and her words. The rules are in rules/manager.js, the
// numbers under manager in balance.json.
export const MANAGER = {
  name: 'Naya',
  job: 'Social media manager',
  about:
    'She ran the pages of a radio show, a bakery and two musicians, all from one phone. She answers people before they get bored, and she writes like you, not like a robot.',
  look: {
    skin: 0x8a5a34,
    hair: 0x5a1f33,
    hairStyle: 'bun',
    top: 'blazer',
    topColor: 0x6d3bd1,
    under: 0xffd9c2,
    legs: 0x23263a,
    shoes: 0xffc83d,
    glasses: 0xffc83d,
    build: 'slim',
  },
};

// How good she is, out of 10. {x} is the real number that the game uses.
export const TRAITS = [
  ['Speed', 9, 'She does something about every {speed} minutes'],
  ['Words', 8, 'Her answers win somebody more often: +{words}%'],
  ['Selling', 6, '{link} in 100 people say yes to your link'],
  ['Contacts', 6, 'She talks to {network} builders or investors a day'],
  ['Care', 5, 'One post in {slip} goes too far. She is bold'],
];

// What she can do. You switch each one on or off. The order is what she does first.
export const SKILLS = {
  comments: ['Answer your comments', 'She reads what people write under your posts and answers them'],
  messages: ['Read your messages', 'Friends, customers and bills. What needs you stays with you'],
  links: ['Send your link', 'She writes to people who comment, and tells you who said yes'],
  network: ['Builders and investors', 'She goes to their pages, asks for advice and writes to investors for you'],
  others: ['Comment under other posts', 'She reads the whole page for you and mentions your app where it fits'],
  posts: ['Post for you', 'In the afternoon, when you did not post yourself'],
};
// These always stay with you.
export const YOURS =
  'Your family, school and jobs always stay with you. She never spends your money and never signs with an investor.';

export const HELLO = [
  'You have {n} things you did not read',
  'Naya here, social media manager. I can answer all of it for you.',
];

// What she posts for you. The first word is the kind of post. New lines go to the end, see vary in rules/words.js.
export const HER_POSTS = {
  story: [
    'Day {day} of {me}. Somebody asked for one small thing this morning. It is already in.',
    'What nobody tells you about building {it}: you answer the same question forty times, and the last one becomes a friend.',
    'We read every comment here. Yes, also yours. Tell us what does not work.',
    'A year ago this was a drawing in a school book. Today it is {it}.',
    {
      text: 'Somebody asked how many we are. {team} people, one kettle. That is the whole secret of {me}.',
      when: S => S.seated.length > 1,
    },
    'We lost an hour today because of one missing letter. If you build things, you know this hour.',
    'A woman from {town} told us what she does with {it}. It is not what we built it for. It is better.',
    'First mistake: we asked our friends. Friends say “nice”. Ask the ones who owe you nothing.',
    'It is {weekday}, the light is gone, and we build {me} by the lamp of one phone. Good evening.',
    'You see the new button. You do not see the six buttons that we threw away.',
    'Day {day}. If you want to start something: start it badly. You can be good later.',
    'The best sentence we heard this week: “I told my sister about it.” Thank you, whoever you are.',
    'We wanted to do ten things. We do one: {it}. The other nine still knock on the door.',
    'Somebody left {me} yesterday and told us why. It hurt, and it was right. It is fixed.',
    'People ask who had the idea. Nobody. Somebody complained, and we listened.',
    'We said no to something big today, because it was not for you. It was a long walk home.',
    'What is it like to build something from here? You explain where “here” is, and then you show that it works.',
    'Every morning I read what you wrote in the night. You are funny at three o’clock.',
  ],
  joke: [
    'Our server and I have the same problem: we work better after coffee.',
    'Somebody asked if {me} is a big company. We have one good chair.',
    'Monday called. We did not pick up.',
    'My phone is at 4%, and so is my patience. Good afternoon to everybody.',
    'We have a plan for the next five years. It is written on a napkin, and somebody wiped the table.',
    'A bug walked into {me}. It has a chair now, and it asks for a salary.',
    'My aunt told everybody that I repair phones. I now repair phones.',
    'They say sleep is important. They also say “quick question” at midnight.',
    'I asked the team for one word that describes {me}. Somebody said {dish}. We stopped the meeting.',
    'The internet was slow today, so I had to talk to people. They are nice. One of them works here.',
    'Our wifi password is longer than our business plan.',
    'If you hear shouting from our window: it works. If you hear nothing: it does not.',
    'I do not need coffee to work. I need coffee to not say what I think.',
    'Somebody from {town} sent us a voice message of eight minutes. We are at minute three. He is still greeting us.',
    'It is {weekday}. I checked. Twice. With hope.',
    'We fixed it with the oldest trick of all: we went out for lunch.',
    'My mother uses our app now. She sends me the bugs with her voice.',
    'Dress code at {me}: yes, please.',
  ],
  advert: [
    'If this problem is yours too, try {it}. It takes one minute, and I answer you myself.',
    'We made {it} here, for here. The link is one message away.',
    'Three people sent {it} to a friend today. Be the friend.',
    'You know somebody who needs {it}. You thought of a name just now. Send them this.',
    'Try {it} tonight. If it does not help you, write to me and complain. I like good complaints.',
    'It is called {me}. It is {it}. It does one thing, and it does it well.',
    'No office tower, no television, only {it}. And people in {town} who already use it.',
    'If you did it on paper until today: keep the paper, try {it}, then compare.',
    '{it}. My neighbour understood it in one minute, and my neighbour does not listen.',
    'You do not have to believe me. Ask somebody who uses {me}. Then come.',
    'We answer in minutes, not in weeks. That alone is worth a look at {me}.',
    'New here? {me} is {it}. Write “show me” under this, and I show you.',
    'You will forget this post. So open {me} now, before the next one comes.',
    'The first week with {it} feels strange. The second week you ask how you lived before.',
  ],
};
// The bold ones that go too far. People talk, but some leave.
export const SLIPS = [
  'Some apps have offices, lawyers and a coffee machine. We have an app that works.',
  'If your cousin says he can build this in one night, please ask him where it is.',
  'Unpopular opinion: your favourite app is ugly, and you know it.',
  'I saw what the others charge for this. I laughed so long that somebody brought me water.',
  'If you still do this on paper, your grandfather called. He wants you to move on.',
  'Some founders give talks. We give you an app that opens.',
  'To the man who said we would be gone by {weekday}: it is {weekday}.',
  'A big company asked how we do it. With people who read their messages. Try it.',
  'I will not say which app lost your data last month. You know. They know. I know.',
  'Our competitor has a new logo. Congratulations. Does it work now?',
];

// What she answers to people who write to you: one of the first list and one of the second.
export const REPLIES = [
  [
    'Thank you! I read it, all of it.',
    'Got it, thank you for writing.',
    'Good to hear from you.',
    'Ah, you again! I like that.',
    'I read this aloud, and somebody here laughed. The good way.',
    'You are right, and you are the first to say it.',
    'Thank you. That made my {weekday}.',
    'I hear you. Give me a moment to look at it.',
    'Now that is a message. Thank you.',
    { text: 'Sorry for the wait, we are {team} people and one kettle.', when: S => S.seated.length > 1 },
  ],
  [
    '{me} knows about it now. Naya',
    'I tell the others in a minute. Naya, for {me}',
    'If it happens again, write to me, not to the wall. Naya',
    'Tell me tomorrow if it is better. Naya, {me}',
    'And greet your people from us. Naya',
    'I put it on the list, near the top. Naya',
    'Come back any time, I am here until five. Naya, for {me}',
    'We talk about it today. Naya',
  ],
];
