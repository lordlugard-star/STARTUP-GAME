// The offices that you can rent in town, for your team. The first room is your own, that is where every startup begins.
// The rules are in rules/workplace.js, the numbers under workplaces in balance.json, the rooms in office-rooms.js.
export const WORKPLACES = {
  small: {
    name: 'One room, first floor',
    about: 'Over the shop that sells phone credit. Two fans, one window, and a door with your name on it.',
  },
  floor: {
    name: 'Launch hall',
    about:
      'Wide steps to sit on, a giant screen, a round room of glass, and an orange slide. Nobody admits who used it first.',
  },
  top: {
    name: 'Founders floor',
    about:
      'The whole top floor. Walnut, green marble, and a long table over the roofs of the town. Somebody put golf in the corner.',
  },
};
export const AGENT = 'Monsieur Paul'; // he has the keys
// What he writes to you.
export const SAYS = {
  soon: 'Hello boss. The rent of the office, {rent}, is for this week. I take it by myself when it is time.',
  late: 'Boss, the rent did not come. {rent}. The owner gives you {days}. After that he wants the key back.',
  lost: 'I am sorry. The owner took the key back. Your chairs are in the corridor. When you have money, call me, there is always a floor.',
  gift: 'Boss, so many people in one house, the neighbours are counting them. I put your team in an office in town. The first month is paid. Look in Homes, under Team office.',
};
// What your team says in the chat.
export const MOVED = [
  'A real office! I took a photo of the door for my mother.',
  'I chose the desk next to the window. It is written on it now.',
  'We have our own key. I feel tall.',
];
export const BACK_HOME = [
  'So we are back in your room. I will sit on the bed. Do not worry.',
  'It is fine, boss. Every big thing started in a small room. Twice, for us.',
];
// What somebody says when you greet them at their desk.
export const AT_DESK = {
  work: ['I am on this now: {task}.', 'Good to see you here, boss. Today it is {task}.'],
  stuck: ['I have been looking at the same thing for an hour. Come and look too.'],
  none: ['Good morning boss! You came to see us.'],
};
