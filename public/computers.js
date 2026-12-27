// How your computer feels: the old laptop that hangs, and the first time that you switch on a better one. Words only.
// The rules are in rules/laptop.js. New lines go to the end of a list.
export const HANGS = [
  '{me} does not answer. Neither does the mouse.',
  'The fan sounds like an okada going up the hill.',
  'The screen is thinking. It has thought since 2014.',
  'It wants to install something. It does not say what.',
  'The clock on the screen stopped. The one on your wall did not.',
  'You can smell the battery. That is not a good sign.',
  'It is saving. It has been saving for a while.',
  'The letters that you typed come out one by one, like old men from a taxi.',
  'It says 1% left to load. It said that before.',
  'It is too hot to hold on your knees.',
  'A window opened behind the window. You cannot reach it.',
  'It makes the sound that it made last time, before the long night.',
];
export const HIT_IT = {
  yes: [
    'It works again. Do not tell anybody how.',
    'One hit on the left side. It knows you.',
    'It woke up, and it is offended.',
  ],
  no: ['It did not like that.', 'Now it is slow and has a mark.', 'Nothing. Wait like everybody else.'],
};
// The first start of a computer that you bought. secs: how long your app takes to open, next to 14 on the old one.
export const FIRST_START = {
  fastLaptop: { secs: 5, line: 'No fan, no smell. You typed a word, and it was already there.' },
  bladeLaptop: { secs: 2, line: 'So thin that you check twice if it is all in the box.' },
  gamingPc: { secs: 2, line: 'The lights go on, one after the other. Your room has never looked like this.' },
  proPc: { secs: 1, line: 'You press the button. By the time you sit, everything is open.' },
};
export const SHARES = {
  fastLaptop: 'It never hangs, and you wait less.',
  bladeLaptop: 'It never hangs. You wait less than half as long.',
  gamingPc: 'It never hangs. You wait less than half as long.',
  proPc: 'You almost never wait.',
};
// Your team, in the chat, when they notice it.
export const NOTICED = [
  'Boss, is it true that you have a {pc}? Can I touch it?',
  'You answered in one minute today. Who are you, and where is the old laptop?',
  'I heard no fan on the call. Did you buy a new one?',
  'A {pc}! What happens to the old one? I ask for a friend.',
  'So that is where the money goes. No, it is good. Really. A {pc}.',
  'Can we all come and look at your {pc}? We bring drinks. Far from it, I promise.',
  '{mate} says that you have a {pc} now. {mate} is a little jealous. I am very jealous.',
  'Rest in peace, old laptop. You hung with honour.',
];
