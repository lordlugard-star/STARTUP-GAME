// Two ways to build your startup: alone, or with a team. You can change during the game. Only words live here.
// All of it was written by Claude for Lugard to review.
// steps: what people call you after a while. When is under ways in balance.json. says: who writes to you on that day.
export const WAYS = {
  solo: {
    name: 'Alone',
    line: 'No boss, no partner, no meeting. If it works, it was you.',
    good: 'Every week alone makes you faster, and easier to believe. You keep your whole company',
    bad: 'Nobody works while you sleep or sit in class. You cannot hire, and classmates cannot join',
    steps: ['On your own', 'One-person company', 'The one who did it alone', 'A legend in the quartier'],
    says: [
      ['junior', 'You do support, sales AND code? Who do you complain to?'],
      ['kevin', 'People ask who is behind it. I say one person. They do not believe me.'],
      ['mum', 'Tantine Rose tells everybody that you did it alone. She says it like she helped.'],
    ],
  },
  team: {
    name: 'With a team',
    line: 'You lead. Others do what you cannot, or what you hate.',
    good: 'They work while you are in class. The longer you stay together, the more they do',
    bad: 'People cost money or a part of your company, and they have moods',
    steps: ['New faces', 'A real team', 'They finish your sentences', 'Like a family, with a payroll'],
    says: [
      ['kevin', 'I saw your people eat together. That is when you know it is serious.'],
      ['junior', 'Your team has its own jokes now. I did not understand one.'],
      ['mum', 'So other people listen to you? Teach me how. You never listen to me.'],
    ],
  },
};
// What a classmate writes when you go on alone. They keep their part.
export const ALONE_NOW = 'So you want to do it alone. Fine. I keep my part, and I will be watching.';
