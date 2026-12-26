// The words about where people come from, and SPOILERS: the days when many come at once.

export const SOURCES = {
  known: 'People you know',
  talks: 'Comments and messages',
  mentions: 'What you wrote under other posts',
  posts: 'Your own posts',
  ads: 'Your ads',
  team: 'Your team',
  alone: 'They found you by themselves',
  events: 'Things that happened',
  code: 'Your code brought them back',
  flood: 'A link that you do not know',
};
// Under your comment on somebody else's post.
export const FROM_MENTION = n => (n === 1 ? '1 person came from this' : `${n} people came from this`);

// Where it came from. name: how it is called when you know it. clues: what two of the new people tell you, the first one says
// little. post: what appears on Social. by: who writes it, or the person you wrote to before (host). weight: how often.
// stay: the part that stays, when it is not normal.
export const FLOODS = {
  host: {
    host: 1,
    weight: 5,
    name: '{who}, who read your comment',
    clues: [
      'Somebody sent it in our family group. I do not know who had it first.',
      'It was in a post by {who}. They said that you wrote to them one day.',
    ],
    post: 'Some days ago somebody wrote under my post about {it}. I laughed. Then I tried it. Now my whole house uses it, so here is the link.',
  },
  teacher: {
    weight: 1,
    name: 'A teacher who wrote it on the board',
    by: ['Teacher, three schools', 'M. Ekane'],
    clues: [
      'My friend had it on his arm. Written with a pen.',
      'It is on the board at school. The teacher forgot to clean it.',
    ],
    post: 'I wrote the name of {it} on the board for one student. I have five classes in that room. I am sorry, or you are welcome.',
  },
  driver: {
    weight: 1,
    name: 'A bus driver on the night road',
    by: ['Drives the night bus', 'Papa Moussa'],
    clues: [
      'I was on a bus. Nine hours. You talk about everything.',
      'The driver tells it to every passenger, and he does not stop.',
    ],
    post: 'Nine hours of road and the radio is broken, so I tell my passengers about {it}. Seventy people a night. Nobody can leave.',
  },
  radio: {
    weight: 1,
    name: 'The evening show on the radio',
    by: ['Radio, 18:00 to 20:00', 'Lady Bih'],
    clues: [
      'My mother called me and said the name wrong three times.',
      'Lady Bih said it on the radio, between two songs.',
    ],
    post: 'A listener asked for help tonight and another one answered live: {it}. The phone has not stopped. Who built this?',
  },
  ugly: {
    weight: 1,
    name: 'Somebody who made fun of your app',
    by: ['Has opinions', 'Critique Mboa'],
    clues: [
      'I came to laugh. Now I have an account.',
      'There is a picture of your app. The words under it are not nice.',
    ],
    post: 'I found the ugliest app of the year: {it}. Look at it! And the worst part is that it works. I have used it for four days.',
  },
  voice: {
    weight: 1,
    name: 'A voice message from a grandmother',
    by: ['Four children, eleven grandchildren', 'Mami Christine'],
    clues: [
      'A voice message. Four minutes. She breathes a lot.',
      'It is somebody’s grandmother. She explains it better than you.',
    ],
    post: 'My grandson says my voice message about {it} is now in forty groups. I only wanted to tell my sister. Good evening to everybody.',
  },
  wrong: {
    weight: 0.7,
    stay: 0.6,
    name: 'People who looked for another app',
    by: ['Football results', 'Goal237'],
    clues: ['Where are the football results?', 'We all search for a football app. Its name is almost your name.'],
    post: 'Attention: we are NOT the app that opens when you write our name with one letter wrong. That is {it}. Some of you like it more. That hurts.',
  },
  ad: {
    ad: 1,
    weight: 2,
    name: 'Somebody who took a picture of your ad',
    by: ['Collects strange ads', 'Pub du Jour'],
    clues: [
      'A friend sent me a picture. It looks like an ad.',
      'It is your ad, but somebody drew a hat on it. It is everywhere.',
    ],
    post: 'Ad of the day: {it}. I put a hat on it, because it needed one. You have sent it to each other nine thousand times. Why?',
  },
};
export const FLOOD_TEXT = {
  first: ['{n} people in one hour', 'Normally it is almost nobody. Where do they come from?'],
  known: ['Now you know where they came from', '{name}.'],
};

// What a promoter writes at the end of a very bad or a very good day.
export const PROMOTER_DAY = {
  none: [
    'Nobody today. It rained, and I talked to one goat.',
    'Zero. Everybody said "tomorrow". All of them.',
    'I gave out forty papers. I found thirty of them on the ground. Nobody came.',
    'Nothing today. Some streets do not want to be spoken to.',
  ],
  lots: [
    '{n} people! A wedding. They gave me the microphone, and I did not give it back.',
    '{n} today. There was a football match, and half time is long.',
    '{n} people. I stood where the taxis fill up. Nobody could run away.',
    '{n}! One woman tried it, and she knows everybody. I only stood next to her.',
  ],
};
