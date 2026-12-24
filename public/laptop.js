// What is on the screen of your laptop. Words only. The rules are in rules/laptop.js.

// A gap in your code, and three pieces. The first one is right, the screen mixes them.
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
