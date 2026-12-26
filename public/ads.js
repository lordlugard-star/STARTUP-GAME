// The words of the ads that you pay for: who sees them, what they say, and what comes back.

// leads: the customers in story.js that this group is like. How much they need your idea is their fit. size: FCFA that you
// can spend on them before they have seen it too often. reach: how many of them really look at it, compared with a
// group that you chose.
export const AUDIENCES = {
  students: { name: 'Students', leads: ['junior'], size: 60000, reach: 1 },
  shops: { name: 'Shops and market', leads: ['solange'], size: 60000, reach: 1 },
  sites: { name: 'Building sites', leads: ['talla'], size: 50000, reach: 1 },
  alone: { name: 'People who work alone', leads: ['kevin'], size: 60000, reach: 1 },
  homes: { name: 'Families and savings groups', leads: ['rose', 'grace'], size: 75000, reach: 1 },
  all: { name: 'Everybody', leads: ['junior', 'solange', 'talla', 'kevin', 'rose', 'grace'], size: 650000, reach: 0.8 },
};
// Ways of saying it. Which one works for whom is different in every game.
export const ANGLES = {
  problem: 'Their problem',
  price: 'The price',
  proof: 'A real customer',
  funny: 'Something funny',
  big: 'A big promise',
};
// The ready words for each idea in story.js, a different one each time you ask. The player can write their own.
export const LINES = {
  chat: {
    problem: [
      'Too many messages, and none from the person you wait for?',
      'You scroll through 300 messages to find one address. Again.',
      'Your best friend moved away. Who tells you good night?',
      'The family group has 84 new messages. None of them is for you.',
    ],
    price: [
      'Chat with everybody. It costs nothing to try.',
      'Free to try. Your data bundle will not even notice.',
      'It costs less than the call that you do not make.',
      'Zero to start. If it bores you, you lost one minute.',
    ],
    proof: [
      '“My cousin and I moved here. It is quiet.” Brice, 24',
      '“I found my old class again. Eleven of us.” Nadine, 31',
      '“My brother answers me now. My brother!” Eric, 19',
      '“We plan the football here, and people really come.” Coach Ali',
    ],
    funny: [
      'A new chat app. Your aunt is not in it yet.',
      'Finally an app where “I am on my way” shows where you really are. No, it does not.',
      'Your mother will find you here too. But you have one week.',
      'Say hello to somebody who is not selling something.',
    ],
    big: [
      'The number one chat app in Africa.',
      'Everybody you know will be here by Friday.',
      'The last chat app that you will ever need.',
      'You will never feel alone again.',
    ],
  },
  past: {
    problem: [
      'You have the old exam paper. Who explains the answer?',
      'Exam in nine days, and page one still looks new?',
      'You copied the answer. Now they changed the question.',
      'The lecturer said “it is easy”. It was not easy.',
    ],
    price: [
      'One photocopy or one week of answers. Same price.',
      'Less than one taxi to the library. And it is open at night.',
      'A week of answers for the price of a plate of beans.',
      'Your photocopies cost more, and they do not explain anything.',
    ],
    proof: [
      '“I had 6 in Maths. Now I have 13.” Carine, second year',
      '“I understood it at midnight, alone, in bed.” Serge, first year',
      '“Question 4 came. I had seen question 4.” Laure, 21',
      '“I explain Maths to my friends now. Me!” Hassan, 18',
    ],
    funny: [
      'Your lecturer hopes that you do not see this.',
      'It explains it eleven times and never sighs.',
      'Read on the toilet. Nobody will know how you passed.',
      'Your group work has five names and one worker. Give the worker a rest.',
    ],
    big: [
      'Pass every exam. Guaranteed.',
      'Be the best of your year. Without studying.',
      'Know the exam before the lecturer does.',
      'From 4 to 20 in one night.',
    ],
  },
  pay: {
    problem: [
      'Friday, six o’clock. Who worked on Tuesday?',
      'Eleven men say they worked. Your list says nine.',
      'Rain on Wednesday, half a day. Who remembers that on Friday?',
      'You pay twice, because nobody wrote it down.',
    ],
    price: [
      'One clear pay list a day, for less than a bag of cement.',
      'Costs less than one hour of shouting.',
      'One day of one worker pays for the whole month.',
      'Cheaper than the bag of cement that disappeared.',
    ],
    proof: [
      '“No more shouting on Friday.” A foreman near the port',
      '“They look at the list, take the money, and go home.” A site boss',
      '“I found two men who do not exist.” Boss of a road crew',
      '“My workers asked me to keep it.” A builder in the hill quarter',
    ],
    funny: [
      'Your notebook fell into the concrete. Again.',
      'The only man on your site who is never late.',
      'Your pencil broke. Your phone did not.',
      'Now even the man who “was just behind the truck” is on the list.',
    ],
    big: [
      'Never lose one franc again.',
      'No worker will ever argue with you again.',
      'Your site will run without you.',
      'Finish every building in half the time.',
    ],
  },
  invoice: {
    problem: [
      '“I will pay you tomorrow.” Which tomorrow?',
      'The work took two days. Getting paid took two months.',
      'You check your account before your messages. Still nothing?',
      'You are the only one who feels bad about the bill. Why?',
    ],
    price: [
      'It pays for itself with the first client who remembers you.',
      'One bill paid on time, and it was free for the year.',
      'It costs less than calling them five times.',
      'For the price of a coffee, somebody else asks for your money.',
    ],
    proof: [
      '“He paid the same evening.” Fabrice, designer',
      '“Three old bills, paid in one week.” Judith, photographer',
      '“They thought that I have an office now.” Paul, translator',
      '“I did not have to call. That alone!” Estelle, tailor',
    ],
    funny: [
      'It asks for your money, so that you can stay polite.',
      '“The transfer is on the way.” By bicycle?',
      'It never gets tired of asking. You did in March.',
      'Your client saw your message. Now your client sees it every Monday.',
    ],
    big: [
      'Every client pays. Always.',
      'You will never wait for money again.',
      'All your old debts, paid by tomorrow.',
      'Get rich while you sleep. Literally.',
    ],
  },
  shop: {
    problem: [
      'Who took sugar on credit, and how much?',
      'The rice is finished. You found out from a customer.',
      'She says she paid. The notebook says nothing. Who is right?',
      'You sold all day. Where is the money?',
    ],
    price: [
      'Your debt book on your phone, for the price of two eggs.',
      'Less than the bread that gets old on your shelf.',
      'Two eggs a week, and you know who owes you what.',
      'It costs less than one forgotten debt.',
    ],
    proof: [
      '“I found 18,000 that people owed me.” Mireille, shop owner',
      '“Now I order before it is empty.” Abena, at the bridge',
      '“My husband asked how I know all that.” Pauline, market',
      '“It counts, I sell.” Moussa, two shops',
    ],
    funny: [
      'Your notebook has oil on page 12. Page 12 owes you money.',
      '“Put it on my list.” Now there really is a list.',
      'Your notebook cannot do sums. It never told you.',
      'The goat ate the last notebook. It does not eat phones.',
    ],
    big: [
      'Double your sales in one week.',
      'Your shop will be a supermarket next month.',
      'Nobody will ever steal from you again.',
      'Three times the money, half the work.',
    ],
  },
  savings: {
    problem: [
      'Whose turn is it to get the money this month?',
      'Fourteen people, one notebook, and one of them lost it.',
      '“I gave it to Rose.” Rose says no. And now?',
      'The meeting was for saving. It was three hours of arguing.',
    ],
    price: [
      'One clear record for the whole group. A few francs each.',
      'Cheaper than the drinks at one meeting.',
      'A few francs each, and nobody asks “who has the book?”',
      'It costs your group less than one quarrel.',
    ],
    proof: [
      '“We did not quarrel this month.” A savings group of 14',
      '“We finished in twenty minutes. Then we ate.” Mama Odile, 22 members',
      '“Everybody sees everything. It got quiet.” A treasurer',
      '“My turn came on the right day.” Bernadette, market',
    ],
    funny: [
      'Tantine says she paid. The app also has an opinion.',
      'The treasurer can finally sleep. And you can finally sleep about the treasurer.',
      'It never says “I will bring it next time”.',
      'Now you see who is always “just around the corner”.',
    ],
    big: [
      'Your group will be rich by December.',
      'Double your savings without doing anything.',
      'No group that uses us has a problem. Ever.',
      'Everybody gets the money first.',
    ],
  },
};
export const COLORS = ['#13807b', '#c2410c', '#3b62c4', '#8a2f5c', '#1b2a33'];

// What the game tells you about your ads, see vary in rules/words.js.
export const AD_NEWS = {
  refused: [
    'Not allowed. The ad promises something that you cannot prove. Change the words. You paid nothing.',
    'They looked at it and asked: “Can you prove that?” You cannot. Change the words. You paid nothing.',
    'Not allowed. Big words need big proof. Write what is true, and send it again. You paid nothing.',
    'Somebody at the ad office laughed, and then said no. Promise less. You paid nothing.',
  ],
  broke: [
    'Your ad stopped. There is no money left for it.',
    'The ad ate the last coins and stopped.',
    'No money, no ad. It stopped in the middle of the day.',
  ],
  first: [
    'You do not know them, and they do not know you. They just came.',
    'A stranger. Not a cousin, not a classmate. A stranger.',
    'They saw your words on their phone, and here they are.',
  ],
  nobody: [
    'Nobody came from it.',
    'Nobody came. Other words, or other people, may do better.',
    'It ran, people scrolled, and nobody came.',
    'Not one person. It happens to big companies too, only with more money.',
  ],
  some: [
    '{people} came from it.',
    '{people} came because of these words.',
    'It is over. {people} came and stayed.',
    '{people} came. Look at the numbers before you start the next one.',
  ],
};
// What the numbers of one ad mean. One of each list for each ad.
export const AD_SAYS = {
  scrollGood: [
    'It brings its money back, but many scroll on. Try other words for these people.',
    'It pays for itself, and still most thumbs do not stop. Other words may stop them.',
    'Fine with the money. Less fine with the words: many scroll past. Try others.',
  ],
  scrollBad: [
    'They see it and scroll on. Try other words for these people.',
    'The thumb does not stop. These words are not for these people.',
    'It is like shouting at a bus that drives by. Try other words.',
    'Seen by many, loved by few. Say it differently.',
  ],
  leave: [
    'They tap, look, and leave. These people may not need it, or your app has too many bugs.',
    'The words work, the visit does not. Either they do not need it, or bugs send them away.',
    'They come to the door and turn around. Wrong people, or too many bugs.',
  ],
  works: [
    'These words work for these people.',
    'You found the right words for them. Remember this one.',
    'They stop, they read, they tap. Do not change a word.',
    'This one works. Your next ad for them can start from here.',
  ],
  normal: [
    'It works. Other words may work better.',
    'Not bad, not great. Try one other way of saying it, and compare.',
    'It does its job. You will only know if it is the best when you try another.',
  ],
};
