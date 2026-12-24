// What is on the screen of your laptop. Words only. The rules are in rules/laptop.js.

// What should your app do? For everybody, also if you never saw code. The first answer is the good one, the screen mixes
// them. Each answer: what you tap, the code that the laptop writes for it, and what that code means.
// part: what your app can do after the good answer, and icon: its picture.
export const CHOICES = {
  join: {
    part: 'Easy to join',
    icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
    ask: 'Somebody new opens your app. What do you ask first?',
    picks: [
      [
        'Only their phone number',
        "const phone = await ask('Your number?');",
        'Ask one thing, and wait for the answer.',
      ],
      ['Twelve questions', 'for (const q of twelve) await ask(q);', 'Ask, and ask again, 12 times. Most people leave.'],
      ['A photo of their ID card', "await ask('Your ID card');", 'They do not know you yet. They close the app.'],
    ],
  },
  button: {
    part: 'A big, clear button',
    icon: '<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M8 12h8"/>',
    ask: 'Where do you put the most important button?',
    picks: [
      [
        'Big, near the thumb',
        "button.place = 'bottom'; button.size = 'big';",
        'Put it low on the screen, and make it big.',
      ],
      ['Inside a small menu', 'menu.hide(button);', 'It is there, but nobody finds it.'],
      [
        'Ten times on each page',
        'for (let i = 0; i < 10; i++) page.add(button);',
        'Ten buttons, and nobody knows which one.',
      ],
    ],
  },
  offline: {
    part: 'Works without network',
    icon: '<path d="M3 9c5-5 13-5 18 0M6.500 13c3-3 8-3 11 0M4 20L20 4"/><circle cx="12" cy="18" r="1"/>',
    ask: 'The network is gone. What should your app do?',
    picks: [
      [
        'Save it, and send it later',
        'if (!network) return saveForLater(work);',
        'No network? Keep it, and send it later.',
      ],
      ['Close itself', 'if (!network) crash();', 'No network? Close, in front of the customer.'],
      ['Show an advert', 'if (!network) show(advert);', 'No network, so the advert does not load either.'],
    ],
  },
  pay: {
    part: 'Safe to pay',
    icon: '<rect x="2.500" y="6" width="19" height="13" rx="2.500"/><path d="M2.500 10h19M16 15h2"/>',
    ask: 'Somebody wants to buy, but does not have enough money. What now?',
    picks: [
      [
        'Tell them kindly, and stop',
        "if (money < price) return say('Not enough yet');",
        'If the money is less than the price, say so.',
      ],
      ['Give it to them anyway', 'give(user, item);', 'They get it, and you get nothing.'],
      ['Take all that they have', 'user.money = 0;', 'Their money becomes zero. They will call you.'],
    ],
  },
  lock: {
    part: 'Passwords are locked',
    icon: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    ask: 'People give you their password. How do you keep it?',
    picks: [
      ['Locked, so nobody can read it', 'save(lock(password));', 'Lock the password first, then keep it.'],
      ['In a normal list', 'list.push(password);', 'Whoever opens the list can read them all.'],
      ['In the team chat', 'chat.send(password);', 'Now the whole team knows it.'],
    ],
  },
  news: {
    part: 'Polite messages',
    icon: '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
    ask: 'You have news. Who gets a message?',
    picks: [
      [
        'Those who said yes to news',
        'for (const user of users) if (user.saidYes) send(user);',
        'Look at each person. Send it if they said yes.',
      ],
      ['Everybody, every hour', "every('hour', () => sendAll(news));", 'Each hour, to everybody. They block you.'],
      ['Only your mother', "send('Mum', news);", 'She is proud. Nobody else heard about it.'],
    ],
  },
  search: {
    part: 'Search that helps',
    icon: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
    ask: 'A customer looks for "fone". They mean "phone". What do they see?',
    picks: [
      [
        'Everything that is close',
        'return items.filter(item => close(item, word));',
        'Keep each thing that is close to the word.',
      ],
      ['"Nothing found"', "return say('Nothing found');", 'You had it, and they went to somebody else.'],
      ['A spelling lesson', "return say('Learn to write');", 'It is rude. They tell their friends.'],
    ],
  },
  light: {
    part: 'Uses little data',
    icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/>',
    ask: 'Big pictures eat the data that people paid for. What do you do?',
    picks: [
      ['Make the pictures small first', 'show(small(picture));', 'Make it small, then show it.'],
      ['Send them as they are', 'show(picture);', 'Beautiful. And their data is finished by noon.'],
      ['Take all pictures away', 'pictures = [];', 'An empty list. Nobody sees what you offer.'],
    ],
  },
  sure: {
    part: 'Asks before it deletes',
    icon: '<path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14"/>',
    ask: 'Somebody taps "Delete" by mistake. What happens?',
    picks: [
      ['"Are you sure?"', 'if (await sure()) remove(item);', 'Ask first. Remove it only after a yes.'],
      ['It is gone', 'remove(item);', 'Gone, and there is no way back.'],
      ['Nothing at all', 'return;', 'Stop here. They tap it ten more times.'],
    ],
  },
  language: {
    part: 'French and English',
    icon: '<path d="M3 5h10M8 3v2M5 14c4-2 6-5 6-9M5 8c1 3 4 5 7 6M12 21l4.500-11L21 21M14 17h5"/>',
    ask: 'Some of your users read French, others English. What do you do?',
    picks: [
      ['Each one chooses', 'app.language = user.language;', 'Use the language of the person.'],
      ['English for everybody', "app.language = 'English';", 'Half of them guess what the buttons do.'],
      ['A new one each day', 'app.language = random(languages);', 'Today French, tomorrow nobody knows.'],
    ],
  },
  copy: {
    part: 'A copy of everything',
    icon: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
    ask: 'All your data is on one computer. It can break. What do you do?',
    picks: [
      ['Make a copy every night', "every('night', () => copy(data));", 'Each night, copy all of it.'],
      ['Hope', '// it will not break', 'This is only a note. The computer does not read it.'],
      ['Print it on paper', 'print(data);', '400 pages. The ink costs more than the computer.'],
    ],
  },
  sorry: {
    part: 'Honest when it breaks',
    icon: '<path d="M12 3l10 18H2zM12 10v5M12 18v.500"/>',
    ask: 'Something in your app breaks. What should people see?',
    picks: [
      [
        '"Sorry, we are looking at it"',
        "log(problem); say('Sorry. We are on it.');",
        'Write down what broke, and tell the person.',
      ],
      ['Nothing', 'try { run(); } catch {}', 'It breaks in silence. Not even you hear about it.'],
      ['"Your phone is bad"', "say('Your phone is bad');", 'It was not their phone.'],
    ],
  },
};
// For players who can code: a gap in your code, and three pieces. The first one is right, the screen mixes them.
export const GAPS = [
  ['if (user.money ___ price) sayNo();', ['<', '>', '=='], 'Too little money, so no.'],
  ['const total = price ___ amount;', ['*', '-', '/'], 'Three at 200 is 600.'],
  ['for (const user of ___) send(user, news);', ['users', 'news', 'price'], 'Everybody gets the news.'],
  ['if (password === ___) open(account);', ['saved', "''", 'user'], 'The one that you saved.'],
  ['button.onclick = ___;', ['payNow', "'pay now'", '42'], 'A button needs something to do.'],
  ['let tries = 0; tries ___ 1;', ['+=', '=', '=='], 'One more try.'],
  ['if (!network) return ___;', ['saveForLater()', 'crash()', 'ads()'], 'No network is normal here.'],
  ['const first = names[___];', ['0', '1', 'first'], 'Computers count from zero.'],
  ['list.sort((a, b) => a.price ___ b.price);', ['-', '+', '*'], 'The cheap ones first.'],
  ['try { pay(); } ___ { sayWhy(); }', ['catch', 'throw', 'else'], 'When it breaks, tell them why.'],
  ['const day = new ___();', ['Date', 'Day', 'Time'], 'That is its name.'],
  ['title.textContent = ___;', ['app.name', 'app.password', 'null'], 'Show the name. Not the password.'],
  ['while (queue.length ___ 0) serve(queue.shift());', ['>', '<', '==='], 'As long as somebody waits.'],
  ['return cents / ___;', ['100', '10', '0'], 'Never by zero.'],
];
// The code that writes itself while you work. {App} is the name of your product.
export const PROGRAM = `// {App}, made at night
import { db, pay, sms } from './tools.js';

const app = start('{App}');

app.page('home', async user => {
  const news = await db.last(20);
  if (!user) return show('welcome');
  return show('home', { user, news });
});

app.page('join', async form => {
  if (!form.phone) return say('Your number?');
  const code = random(1000, 9999);
  await sms.send(form.phone, code);
  return show('code');
});

app.page('buy', async (user, item) => {
  if (user.money < item.price) return say('Not enough');
  await pay.move(user, item.price);
  count('sold', 1);
  return show('thanks');
});

// No network? Keep it, and send it later.
app.offline(async work => {
  await db.keep(work);
  retry(work, 'in 5 minutes');
});

app.error(problem => {
  log(problem);
  return say('Sorry. We are looking at it.');
});

app.listen(8080);
`;

// Small models that you can train on your own computer. name, what it is, and what it says as it learns.
export const TINY = {
  names: {
    name: 'Name maker',
    line: 'It reads 5,000 names from here and makes new ones. A first model for everybody.',
    says: [
      'xqa oo zzr kk',
      'Aaann Mmbbe',
      'Nadge, Ibrahm, Solag',
      'Nadine, Ibrahima, Solandre',
      'Mirabelle, Etoudou, Sylvane',
    ],
  },
  market: {
    name: 'Market talk',
    line: 'It learns how people talk at the market, from messages that they gave you.',
    says: [
      'rr tt aaa ?? fsh',
      'fish fish how much fish',
      'how much for the the fish',
      'How much for this fish? Last price.',
      'Last price? My sister, look at this fish. It is still swimming.',
    ],
  },
  helper: {
    name: 'Small helper',
    line: 'It answers questions about your product. It needs many machines, or many days.',
    says: [
      '? . ? the app the',
      'app is the app that app',
      'You can pay in the app.',
      'You can pay with your phone. Tap Pay, then your number.',
      'You can pay with your phone. If the network goes, do not worry: it is saved, and it goes out later.',
    ],
  },
};
