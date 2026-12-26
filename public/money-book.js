// What stands on the list of your money, every morning and in the Money app. The first word is the name used in the
// rules, see book in rules/book.js. Then: what it is called, and why. A name behind it, such as what you bought, comes
// from the rules.
export const BOOK = {
  // Money that comes in
  users: ['People who use your app', 'The ones who pay, a little every day'],
  bills: ['Weekly bills', 'Customers who paid you'],
  sale: ['Sales', 'You sold it face to face'],
  freelance: ['Freelancing', 'The hours you worked at your desk'],
  gig: ['Jobs for clients', 'You finished their work'],
  shift: ['Your job', 'You were there for the whole shift'],
  site: ['The chantier', 'You carried blocks'],
  okada: ['Okada rides', 'After the repairs, if there were any'],
  family: ['Money from home', 'Your family sent it'],
  machines: ['Your machines', 'People rented them during the night'],
  investor: ['Investors', 'They own a part of your company now'],
  labs: ['The AI labs', 'What you signed with them'],
  prize: ['Prizes', 'You won it'],
  sold: ['Things you sold', 'You do not have them any more'],
  // Money that goes out
  rent: ['Rent', 'Taken every night at midnight'],
  office: ['The office', 'For a whole month. Your team works there'],
  team: ['Your team', 'You pay them for the hours they work, every day'],
  hire: ['Contracts', 'You pay this once, when they sign. Their daily pay comes on top'],
  fired: ['Sending somebody away', 'The rest of their contract'],
  treat: ['Treats for your team', 'You paid for everybody'],
  ads: ['Your ads', 'They take a part of the day’s money every hour'],
  crowd: ['A bigger server', 'For the day when everybody came at once'],
  freeweek: ['Free weeks', 'Your code promised them to people who pay'],
  servers: ['Servers', 'The computers that run your app. More people cost more, every night'],
  light: ['Electricity', 'Your machines use it all night'],
  repair: ['Repairs', 'Something broke'],
  food: ['Food and drinks', 'What you ate and drank'],
  collapse: ['You collapsed', 'You had no food or no energy left, and somebody had to look after you'],
  bought: ['Things you bought', ''],
  home: ['Your home', 'You moved, or you bought it'],
  fees: ['School fees', ''],
  school: ['Small things at school', ''],
  games: ['The game house', 'Pool, darts and Okada Rush'],
  phone: ['Phone credit', ''],
  meetup: ['The meetup', 'You paid to get in'],
  raise: ['Companies that look for investors', 'A fee to start, then their part of the money they bring'],
  apply: ['A company asked for money', 'You paid before you had the job'],
  training: ['Training your AI', 'The computers that you rented'],
  street: ['Musicians', 'You gave them a little'],
  // Both ways
  event: ['Things that happened', 'What you chose, and what came of it'],
  customers: ['For your customers', 'What you gave or promised them'],
  other: ['Other', ''],
};
// What you ate or drank, by the name of the action.
export const EATEN = {
  meal: 'cooking',
  snack: 'a snack',
  coffee: 'coffee',
  lunch: 'lunch in town',
  latte: 'coffee with a stranger',
};
