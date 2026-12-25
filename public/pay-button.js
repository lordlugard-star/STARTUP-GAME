// The Pay button that you build by hand on your laptop. Words and code only. The rules are in rules/pay-button.js.

export const PAINTS = {
  orange: ['Orange', '#f59e2e', '#1b2a33'],
  green: ['Green', '#137a4b', '#ffffff'],
  blue: ['Blue', '#2563c9', '#ffffff'],
  black: ['Black', '#14181f', '#ffffff'],
};
// What can stand on the button. clear: everybody understands it.
export const LABELS = { Pay: { clear: true }, 'Pay {price}': { clear: true }, Continue: {}, OK: {} };

// The lines of its code: [the code, what it means]. {x} {y} {color} {label} {price} come from what you did.
export const LINES = {
  name: ["const pay = button('{label}');", 'Make a button with "{label}" on it.'],
  look: ["pay.color = '{color}';", 'Give it this color.'],
  place: ['pay.place({x}, {y});', 'Put it here: {x} from the left, {y} from the top.'],
  tap: ['pay.onTap(async user => {', 'When somebody taps this button, do what comes next.'],
  once: ['  pay.rest(5);', 'Ignore more taps for 5 seconds.'],
  net: ['  if (!network) return later(user);', 'No network? Keep the payment, and send it later.'],
  poor: [
    "  if (user.money < {price}) return say('Not enough yet');",
    'If they have less than {price}, say so and stop.',
  ],
  take: ['  await take(user, {price});', 'Take {price} FCFA from them.'],
  open: ['  openApp(user);', 'Open everything for them.'],
  thank: ["  say('Thank you');", 'Say thank you, and close the page.'],
  end: ['});', 'That is all.'],
};
// What the button can do when somebody taps it. You choose the order.
export const STEPS = {
  take: 'Take the money',
  open: 'Open the app for them',
  thank: 'Say thank you and close the page',
};
// When the order is wrong: what happens, and why.
export const WRONG_ORDER = {
  open: ['It is yours!', 'The app opened before anybody paid. Nobody comes back to pay.'],
  thank: ['Thank you!', 'The page closed before the money was taken. They think that they paid.'],
};

// What can be wrong. line: where. code, means: what stands there now. sees: what a person sees on the phone.
// log: what the computer writes. what: the problem in one sentence.
// fixes: two changes in plain words, the first one is right. The second one has what comes of it.
// check: the test that finds it, a name in CHECKS. Without one, you find it yourself with your first tap.
// post: what a customer writes about it on Social when it was never fixed.
export const FAULTS = {
  dead: {
    line: 'tap',
    code: 'help.onTap(async user => {',
    means: 'When somebody taps the help button, do what comes next.',
    sees: '',
    log: ['tap on "{label}"', 'nothing listens here'],
    what: 'You tap, and nothing happens.',
    fixes: [
      ['Listen to the Pay button'],
      ['Listen to every button', 'Now the help button takes money too. Try the other one.'],
    ],
  },
  rich: {
    line: 'poor',
    code: "  if (user.money > {price}) return say('Not enough yet');",
    means: 'If they have more than {price}, say "Not enough yet" and stop.',
    sees: 'Not enough yet',
    log: ['tap on "{label}"', 'user.money is 50,000', 'stopped: not enough'],
    what: 'You have 50,000 FCFA, and it says that you do not have enough.',
    fixes: [
      ['Stop people who have less than the price'],
      ['Stop everybody', 'Very safe. And nobody can ever pay. Try the other one.'],
    ],
  },
  zero: {
    line: 'take',
    code: '  await take(user, 0);',
    means: 'Take 0 FCFA from them.',
    sees: 'Thank you!',
    log: ['tap on "{label}"', 'took 0 FCFA', 'opened, said thank you'],
    what: 'It says thank you, but no money came.',
    fixes: [
      ['Take the price'],
      ['Take all that they have', 'They call you. Then their brother calls you. Try the other one.'],
    ],
  },
  twice: {
    line: 'once',
    check: 'twice',
    code: '  pay.rest(0);',
    means: 'Ignore more taps for 0 seconds.',
    sees: 'Paid. Paid.',
    log: ['tap, tap', 'took {price} FCFA', 'took {price} FCFA'],
    what: 'Two fast taps, and the money is taken twice.',
    fixes: [
      ['Ignore more taps for 5 seconds'],
      ['Ignore all taps', 'Now it does not even hear the first one. Try the other one.'],
    ],
    post: '{app} took my money TWICE. The page was slow, so I tapped again. Who do I call??',
  },
  poor: {
    line: 'poor',
    check: 'poor',
    code: "  if (user.money < 0) return say('Not enough yet');",
    means: 'If they have less than 0, say so and stop.',
    sees: 'Welcome!',
    log: ['user.money is 200', '200 is not less than 0: go on', 'opened for 200 FCFA'],
    what: 'Somebody with 200 FCFA gets everything.',
    fixes: [
      ['Stop people who have less than the price'],
      ['Stop people who look poor', 'A computer cannot see that. You should not either. Try the other one.'],
    ],
    post: 'Do not pay for {app}. Keep 200 FCFA on your phone, tap the button, and it opens. My whole quarter does it.',
  },
  net: {
    line: 'net',
    check: 'net',
    code: '  if (!network) return;',
    means: 'No network? Stop, and tell nobody.',
    sees: '...',
    log: ['tap on "{label}"', 'no network', 'stopped. The payment is lost'],
    what: 'The network goes for a second, and the payment is lost.',
    fixes: [
      ['Keep the payment, and send it later'],
      ['Tell them to buy a better phone', 'The network was gone, not the phone. Try the other one.'],
    ],
    post: 'I tapped Pay in {app}, the network went, and now it says that I never paid. I DID pay.',
  },
};
// The tests before you ship: what you try, and what you see and read when it is right.
export const CHECKS = {
  twice: {
    name: 'Tap it twice, fast',
    sees: 'Thank you!',
    log: ['tap, tap', 'second tap ignored', 'took {price} FCFA'],
  },
  poor: { name: 'Pay with only 200 FCFA', sees: 'Not enough yet', log: ['user.money is 200', 'stopped: not enough'] },
  net: {
    name: 'Turn off the network',
    sees: 'Saved for later',
    log: ['tap on "{label}"', 'no network, payment kept', 'network is back, sent'],
  },
};
// When everything works.
export const GOOD_TAP = {
  sees: 'Thank you!',
  log: ['tap on "{label}"', 'took {price} FCFA', 'opened, said thank you'],
};
// What the first customer says about how it looks: far from the thumb, a word that is not clear, or all good.
export const FIRST_WORDS = {
  high: 'I needed my other hand to reach the button. But I paid.',
  unclear: 'I did not know what "{label}" does. My sister told me: tap it.',
  good: 'That was all? One tap? Even my aunt can do that.',
};
export const SORRY = 'It works again. You were fast. Thank you.';
