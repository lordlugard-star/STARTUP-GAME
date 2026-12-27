// Opens the real game in a browser, in laptop and phone size, and looks at every window and every app.
// Run it with: npm run test:browser. The first time, install the browser: npx playwright install chromium
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = fileURLToPath(new URL('../../public/', import.meta.url)),
  TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.webp': 'image/webp',
    '.mp3': 'audio/mpeg',
  };
const server = http.createServer((q, r) => {
  const file = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0]));
  if (!file.startsWith(root) || !fs.existsSync(file)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  r.end(fs.readFileSync(file));
});
await new Promise(ok => server.listen(0, ok));
const url = `http://localhost:${server.address().port}/`,
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }),
  problems = [];

// Runs inside the page. Returns what looks wrong.
const look = async () => {
  const bad = [],
    modal = document.getElementById('modal'),
    s = game.sim.s;
  game.world.render = () => {}; // we look at the windows here, not at the 3D view
  const click = what => {
    const b = modal.querySelector(`[data-do="${what}"]`);
    if (!b) throw new Error(`no button "${what}" in the window ${game.modalOpen}. So far: ${bad.join('; ')}`);
    b.click();
  };
  const check = name => {
    for (const a of modal.getAnimations({ subtree: true }))
      if (a.effect.getComputedTiming().endTime < Infinity) a.finish();
    const odd = modal.textContent.match(/.{0,30}(undefined|NaN|\[object).{0,20}/);
    if (odd) bad.push(`${name}: strange words "${odd[0]}"`);
    const page = modal.querySelector('.screen') || modal;
    if (page.scrollWidth > page.clientWidth + 2) bad.push(`${name}: wider than the screen`);
  };
  // In every home, with everything from the shop and a full team, you must be able to walk to each thing.
  const W = game.world,
    shop = [
      'goodBed',
      'goodDesk',
      'coffeeMachine',
      'bigArcade',
      'sofa',
      'art',
      'bike',
      ...Object.keys(game.sim.b.shop).filter(id => game.sim.b.shop[id].slot),
    ],
    setup = {
      computer: 'proPc',
      screen: 'stackScreens',
      lights: 'colorLights',
      keys: 'gamingKeys',
      desk: 'bossDesk',
      chair: 'bossChair',
      tablet: 'tablet',
      phone: 'phoneDock',
      colors: { desk: 'violet', trim: 'gold' },
      stickers: { desk: ['rocket'], chair: ['cat'], computer: ['gg'] },
      glow: 'all',
      show: 'charts',
    };
  // As many machines as fit in each home.
  const full = home => {
    const { room, items } = game.sim.b.machines,
      list = ['halo'];
    let left = room[home];
    for (const id of ['monolith', 'slate', 'nova', 'ember', 'nova', 'ember', 'nova', 'ember'])
      if (items[id].room <= left) {
        left -= items[id].room;
        list.push(id);
      }
    return list;
  };
  for (const [home, plan] of Object.entries(game.offices))
    for (const bought of [[], shop]) {
      W.build(home, bought, bought.length ? setup : game.sim.deskSetup, bought.length ? full(home) : []);
      if (bought.length && !W.items.machines) bad.push(`${home}: you do not see your machines`);
      W.live(0.1, { name: 'Test', users: 5, days: [1, 5] });
      plan.desks.forEach((d, i) => W.deskFor(i));
      const things = { ...W.items, ...W.staffDesks.map(d => ({ ...d, type: 'desk of the team' })) };
      for (const [id, it] of Object.entries(things)) {
        const end = W.climb({ x: 5, y: 0, z: 11.8 }, it.spot)?.at(-1);
        if (!end || Math.hypot(end.x - it.spot.x, end.z - it.spot.z) > 0.75)
          bad.push(`${home}: you cannot walk to ${it.type || id}`);
      }
    }
  // Everything that is sold for the setup has a shape.
  for (const [id, { slot }] of Object.entries(game.sim.b.shop).filter(([, t]) => t.slot)) {
    W.equip({ ...setup, [slot]: id });
    if (!W.setup.group.getObjectByName(slot)?.children.length) bad.push(`tech: ${id} has no shape`);
  }
  // The student room has a front wall: you leave it through the door, from everywhere.
  W.build('garage', [], game.sim.deskSetup);
  for (const [id, it] of Object.entries(W.items)) {
    if (!it.spot || it.spot.z > 5.5 || id === 'door') continue;
    let a = it.spot;
    for (const b of W.climb(a, { x: 5, y: 0, z: 9.5 })) {
      const x = a.x + ((b.x - a.x) * (5.5 - a.z)) / (b.z - a.z);
      if (a.z < 5.5 && b.z >= 5.5 && Math.abs(x - W.items.door.x) > 0.6)
        bad.push(`you walk through the wall from ${id}`);
      a = b;
    }
  }
  W.build(s.office, s.shop, game.sim.deskSetup);
  // The opening: the family chat, your photo, the torch, and Dad who rings on the first morning.
  const until = async (ok, what) => {
    for (let i = 0; i < 600; i++) {
      if (ok()) return true;
      modal.querySelector('.hurry')?.click();
      await new Promise(done => setTimeout(done, 20));
    }
    bad.push(`the opening stops at: ${what}`);
  };
  const button = what => modal.querySelector(`[data-do="${what}"]`);
  const say = async what => {
    await new Promise(done => setTimeout(done, 30)); // the last answer must be off the screen
    if (!(await until(() => button(`chatsay:${what}`), what))) return;
    check(`the family chat, ${what}`);
    click(`chatsay:${what}`);
  };
  const type = async text => {
    await until(() => modal.querySelector('#nm'), text);
    modal.querySelector('#nm').value = text;
    click('sendtext');
  };
  click('newgame');
  await type('<b>Ada</b>');
  await say('1');
  await until(() => button('sendphoto'), 'your photo');
  check('your photo');
  click('sendphoto');
  await until(() => modal.querySelector('.chat img'), 'the photo in the chat');
  for (const what of ['builder', 'public', 'kolemba', 'Business', 'finance']) await say(what);
  await type('Sika');
  for (const what of ['honest', '1', '1', '1']) await say(what);
  await until(() => button('torchnext'), 'the torch');
  for (const at of ['desk', 'bed', 'door']) {
    check(`the torch, ${at}`);
    click('torchnext');
  }
  check('the light comes back');
  await until(() => !game.modalOpen, 'the first morning');
  if (s.me !== '<b>Ada</b>' || s.name !== 'Sika' || s.path !== 'builder') bad.push('the opening is not kept');
  const hint = document.getElementById('hint');
  await until(() => !hint.hidden, 'the first tip');
  const { t } = s;
  game.advance(0.1);
  if (s.t !== t) bad.push('tips: time does not wait');
  hint.querySelector('[data-hint=ok]').click();
  if (!hint.hidden) bad.push('tips: "Got it" does not close it');
  await until(() => game.modalOpen === 'phone', 'the call from Dad');
  click('pickup');
  check('Dad and the fees');
  if (!modal.textContent.includes('Kolemba') || modal.querySelector('.chat b'))
    bad.push('school: Dad does not say where you study, or your name is not safe');
  click('callsay:0');
  click('hangup');
  // School: a course and its subjects, then class, with the surprise CA of the lecturer.
  game.close();
  if (s.campus.place !== 'kolemba') bad.push('school: the one you chose is not kept');
  document.getElementById('phone').click();
  click('app:school');
  click('enrol');
  check('the subjects of the course you told your family about');
  if (!modal.textContent.includes('Accounting')) bad.push('school: the course from the family chat is not kept');
  click('courses');
  check('the courses');
  click('course:marketing');
  if (!modal.querySelector('[data-do="signup"]').disabled) bad.push('school: no extra subject is enough');
  click('extra:economics');
  click('extra:data');
  if (!modal.querySelector('[data-do="extra:management"]').disabled) bad.push('school: three extra subjects fit');
  check('the subjects of a course');
  click('signup');
  if (game.sim.toEnrol) bad.push('school: the subjects are not kept');
  game.close();
  W.enter('school', 10, false, 'Marketing|Test', false, game.sim.plan.subject);
  for (const [id, it] of Object.entries(W.items)) {
    const end = it.spot && W.climb(W.exit, it.spot)?.at(-1);
    if (it.spot && (!end || Math.hypot(end.x - it.spot.x, end.z - it.spot.z) > 0.75))
      bad.push(`school: you cannot walk to ${id}`);
  }
  if (![...W.people.values()].some(e => e.name === game.sim.plan.subject.by))
    bad.push('school: the lecturer of today is not there');
  W.leave();
  // The button of every school day.
  s.t = 8 * 60;
  s.today = {};
  const call = document.getElementById('classCall');
  for (let i = 0; i < 50 && call.hidden; i++) await new Promise(ok => setTimeout(ok, 100));
  if (call.hidden || !call.textContent.includes(game.sim.plan.subject.name)) bad.push('school: no button for class');
  // The whole way to a CA: walk to school, sit down, listen, take a sheet of paper, answer, and see your mark.
  s.t = 8 * 60;
  game.sim.term.caDay = 1;
  call.querySelector('[data-class="go"]').click();
  if (!call.hidden || s.queue[0]?.id !== 'class') bad.push('school: the button does not take you to class');
  for (let i = 0; i < 600 && game.modalOpen !== 'game'; i++) {
    if (game.modalOpen) game.close();
    game.advance(0.1);
  }
  if (game.modalOpen !== 'game') bad.push('school: the CA does not start');
  else {
    check('the lesson');
    modal.querySelector('#arena button').click();
    check('the CA is announced');
    modal.querySelector('#arena button').click();
    check('a question of the CA');
    for (let i = 0; i < 80 && !modal.querySelector('.score'); i++) {
      modal.querySelector('#arena [data-a="1"]')?.click();
      await new Promise(ok => setTimeout(ok, 100));
    }
    check('the mark');
    if (game.sim.markSheet[0].ca !== 20) bad.push(`school: a perfect CA gives ${game.sim.markSheet[0].ca}`);
    click('endgame');
  }
  // Class goes on: every kind of thing that can pop up, the bar, and the register.
  game.drawPanels();
  const bar = document.getElementById('lecture');
  if (bar.hidden) bad.push('class: no bar to choose what you do');
  bar.querySelector('[data-mode=laptop]').click();
  if (s.lecture.mode !== (s.idea ? 'laptop' : 'listen')) bad.push('class: the laptop button does nothing');
  bar.querySelector('[data-mode=friends]').click();
  if (s.lecture.mode !== 'friends') bad.push('class: the friends button does nothing');
  const card = c => {
    s.lecture.card = c;
    game.open('lecture');
    check(`class, ${c.kind}`);
  };
  s.lecture.card = null;
  s.lecture.mode = 'laptop';
  s.lecture.beats = [0, 1, 2, 3];
  for (let i = 0; i < 20; i++) game.advance(0.1);
  if (game.modalOpen || s.lecture.card) bad.push('class: something pops up while you work on your laptop');
  card({ kind: 'open' });
  click('classmode:listen');
  for (const kind of ['question', 'sums', 'orders', 'spots', 'subject', 'any', 'chat', 'sleepy']) {
    card(game.sim.newCard(kind));
    const c = s.lecture.card;
    if (kind === 'sums') {
      modal.querySelector('#sum').value = c.a;
      click('classsum');
    } else if (kind === 'orders') for (let i = 0; i < c.mix.length; i++) click(`classorder:${i}`);
    else click('inclass:0');
    check(`class, after ${kind}`);
    if (!c.result || (['sums', 'orders', 'spots', 'question'].includes(kind) && !c.result.good))
      bad.push(`class: the right answer to "${kind}" is not right`);
    click('classon');
    if (s.lecture.card) bad.push('class: the card does not go away');
  }
  s.list.state = '';
  card({ kind: 'list', friend: 'junior' });
  click('inclass:0');
  if (s.list.state !== 'signed') bad.push('register: you cannot sign');
  click('classon');
  s.list.state = 'missed';
  card({ kind: 'passed' });
  click('inclass:1');
  click('classon');
  game.close();
  s.queue = [];
  Object.assign(s.today, { class: 0, skip: 1 });
  document.getElementById('phone').click();
  click('app:school');
  click('app:register');
  check('the register');
  if (!modal.querySelector('[data-do="askhead"]')) bad.push('register: you cannot ask the class head');
  click('askfriend:eric');
  check('the register, after asking');
  s.list.state = '';
  s.list.wants = true;
  s.cash += 5000;
  game.open('phone');
  check('the register, she wants money');
  click('payhead:1');
  if (s.list.state !== 'asked') bad.push('register: paying does not help');
  game.close();
  // It is time for the job: the clock waits until you choose. And the list of things to do.
  const day = s.t,
    jobCall = document.getElementById('jobCall'),
    todo = document.getElementById('todo');
  s.job = { id: 'waiter', since: 1, missed: 0 };
  s.t = 16.5 * 60;
  Object.assign(s, { soon: [], nextMoment: 0, ringing: null });
  game.drawPanels();
  if (jobCall.hidden) bad.push('jobs: no question when the shift starts');
  game.advance(0.1);
  if (s.t !== 16.5 * 60) bad.push('jobs: the clock does not wait');
  jobCall.querySelector('[data-job=go]').click();
  if (!jobCall.hidden || s.queue[0]?.id !== 'shift') bad.push('jobs: the button does not take you to work');
  s.queue = [];
  s.job = null;
  await until(() => !todo.hidden, 'the things to do');
  const things = [...todo.querySelectorAll('[data-todo]')];
  if (things.length > 2) bad.push(`things to do: ${things.length}, more than 2`);
  document.getElementById('fold').click();
  if (todo.querySelectorAll('[data-todo]').length !== 4) bad.push('things to do: "More to do" does not open them');
  document.getElementById('fold').click();
  s.t = day;
  game.close();
  s.queue = [];
  if (W.inside) W.leave();
  for (const tab of ['', 'marks', 'lessons', 'friends']) {
    document.getElementById('phone').click();
    click('app:school');
    click(`school:${tab}`);
    check(`the School app, ${tab || 'today'}`);
    game.close();
  }
  s.news.push({ id: 'examPass', grade: 12, marks: game.sim.markSheet });
  game.open('news');
  check('the results');
  s.news = [];
  game.close();
  // The startup world: the calendar, a hackathon from the first card to the end, builders, and an investor who says yes.
  const clock = s.t,
    save = { cash: s.cash, users: s.users, own: s.own };
  s.idea = s.ideas[0];
  s.level = Math.max(1, s.level);
  s.users = 120;
  s.t = 13 * 1440 + 9 * 60;
  s.needs.energy = 90;
  document.getElementById('phone').click();
  click('app:calendar');
  check('the calendar');
  click(`going:${modal.querySelector('[data-do^=going]').dataset.do.split(':')[1]}`);
  if (s.going.length !== 1) bad.push('calendar: no reminder');
  if (modal.querySelector('[data-do="act:techevent"]').disabled) bad.push('calendar: you cannot go to the hackathon');
  game.close();
  game.sim.startTechEvent();
  for (let i = 0; i < 3; i++) {
    game.open('techevent');
    check(`the hackathon, part ${i + 1}`);
    click('eventsay:0');
    check('the hackathon, after an answer');
    click('eventnext');
  }
  check('the hackathon, the end');
  click('eventleave');
  if (s.visit) bad.push('the hackathon does not end');
  if (W.inside !== 'hub') bad.push('the hackathon is not in the hub');
  W.leave();
  document.getElementById('phone').click();
  click('app:social');
  check('Social');
  for (const at of ['ai', 'inbox', 'mine']) {
    click(`social:${at}`);
    check(`Social, ${at || 'everyone'}`);
  }
  // Telling people about your progress: a ready post, and your own words.
  s.progress.wait = ['launch', 'failed'];
  game.follow('social:');
  check('Social, something to tell');
  click('social:tell,launch');
  check('tell people');
  click('tellit:launch,honest');
  check('your post about it');
  game.follow('social:tell,failed');
  const mark = '<b id="oops">my own words</b>';
  document.getElementById('own-words').value = mark;
  click('tellown:failed');
  if (document.getElementById('oops') || !modal.textContent.includes(mark))
    bad.push('Social: your own words are not safe');
  if (s.progress.wait.length) bad.push('Social: it asks again');
  game.follow('social:mine');
  while (!s.feed.some(p => p.by)) game.sim.founderPost();
  click('social:');
  const { id: postId, by } = s.feed.findLast(p => p.by);
  click(`social:${postId}`);
  check('a post of a builder');
  // The world: a story where you can do something, and the page of a person.
  const tale = game.sim.startTale('scam');
  game.sim.taleStep({ k: tale.k, turn: tale.turn, step: 'start' });
  const told = s.feed.at(-1);
  game.follow('social:');
  click(`social:${told.id}`);
  check('a story on Social');
  click(`taledo:${told.id},0`);
  check('what you did in it');
  click(`social:p,${told.person}`);
  check('the page of somebody');
  if (!s.world.people.length) bad.push('Social: nobody lives there');
  for (let i = 0; i < 40; i++) game.sim.smallPost();
  game.follow('social:');
  click('social:all');
  check('older posts');
  game.follow(`social:b,${by}`);
  check('their page');
  game.follow('social:b,sylvie');
  click('advice:sylvie');
  check('a builder, after advice');
  game.follow('social:b,amina');
  check('an investor');
  click('write:amina,story');
  s.net.letters.amina.yes = true;
  game.sim.investorAnswers('amina');
  game.open('phone');
  check('an investor, the offer');
  click('investor:amina,1');
  // Naya, the social media manager: you hire her, switch a skill off, and let her go.
  {
    const was = { staff: s.staff, cash: s.cash, manager: structuredClone(s.manager), t: s.t };
    s.cash = 100000;
    s.staff = s.staff.filter(p => p.role !== 'social');
    game.follow('social:');
    click('social:manager');
    check('Naya, before you hire her');
    const img = modal.querySelector('.naya-face');
    await img.decode().catch(() => bad.push('Naya: no picture'));
    click('hirenaya:1,week');
    if (!game.sim.manager) bad.push('Naya: you cannot hire her');
    click('nayaskill:posts');
    if (game.sim.managerDoes('posts')) bad.push('Naya: you cannot switch a skill off');
    game.sim.managerNotes('links', 'Sent Junior your link. They said yes', 'social:mine', 2);
    game.follow('social:manager');
    check('Naya at work');
    game.follow('social:');
    check('Social, with Naya');
    game.open('team');
    check('the team, with Naya');
    // You give her an order in the chat, and take the money of a private investor.
    {
      const orders = structuredClone(s.orders),
        input = document.getElementById('sec-say'),
        own = s.own;
      game.follow('social:manager');
      click('nayachat');
      if (document.getElementById('sec-chat').hidden) bad.push('Naya: no chat');
      input.value = '<b id="nayaoops">find investors</b>';
      input.form.requestSubmit();
      if (document.getElementById('nayaoops')) bad.push('Naya: your words are not safe');
      if (!s.orders.jobs.length) bad.push('Naya: she does not take an order');
      s.keptNow = true; // or nobody gives you money again
      game.sim.angelOffers('Aline Kamga');
      input.value = 'yes';
      input.form.requestSubmit();
      if (s.own !== own - 2) bad.push('Naya: you cannot take an offer');
      document.querySelector('#sec [data-sec="page"]').click();
      check('Naya, her page from the chat');
      Object.assign(s, { orders, own });
    }
    game.follow('social:manager');
    click(`letnayago:${game.sim.manager.id}`);
    if (game.sim.manager) bad.push('Naya: she does not leave');
    Object.assign(s, was);
  }
  // Colette, the secretary: you hire her, write to her, and answer her question from the message on the screen.
  {
    const was = { staff: s.staff, cash: s.cash, sec: structuredClone(s.sec), way: s.way, t: s.t },
      tap = what => document.querySelector(`#sec [data-sec="${what}"]`).click(),
      input = document.getElementById('sec-say'),
      write = text => {
        input.value = text;
        input.form.requestSubmit();
      };
    s.cash = 100000;
    s.staff = [];
    s.way = { id: 'team', days: 0 };
    game.follow('app:secretary');
    check('Colette, before you hire her');
    click('hiresec:1,week');
    if (!game.sim.secretary || document.getElementById('sec-chat').hidden) bad.push('Colette: no chat after hiring');
    write('<b id="secoops">hello</b>');
    if (document.getElementById('secoops')) bad.push('Colette: your words are not safe');
    write('hire somebody');
    tap('say:sec,1');
    if (!s.sec.looks.length) bad.push('Colette: she does not look for anybody');
    tap('page');
    check('Colette, her page');
    click('secduty:hire,do');
    if (s.sec.duty.hire !== 'do') bad.push('Colette: you cannot say what she may decide');
    game.open('team');
    check('the team, with Colette');
    game.follow('app:secretary');
    click(`letsecgo:${game.sim.secretary.id}`);
    if (game.sim.secretary) bad.push('Colette: she does not leave');
    Object.assign(s, was);
  }
  // A company that raises money: you sign, an investor comes to see you, an offer, and the money.
  {
    const was = { raise: s.raise, rounds: s.rounds, raiser: structuredClone(s.raiser), t: s.t, soon: s.soon },
      keep = { cash: s.cash, own: s.own, users: s.users, level: s.level, queue: s.queue };
    Object.assign(s, { cash: 1e6, own: 100, users: 700, level: 2, queue: [], soon: [] });
    s.t = Math.floor(s.t / 1440) * 1440 + 11 * 60;
    game.follow('app:funding');
    check('Funding');
    for (const id of ['rocket', 'crest', 'baobab']) {
      game.follow(`funding:${id}`);
      check(`Funding, ${id}`);
    }
    // Whoever gave you money before comes to see you now: the promise, the meeting, and Ferdinand.
    s.keptNow = true;
    if (!s.backers.length) bad.push('investors: nobody knows them after the deal');
    const day = s.t,
      must = document.getElementById('must');
    game.close();
    game.sim.hireFinance('week');
    s.t = (s.meets - 1) * 1440 + 15.2 * 60;
    s.queue = [];
    game.drawPanels();
    if (must.hidden) bad.push('investors: no question when they come');
    game.sim.startReview();
    game.open('review');
    check('the investors, a question');
    click('reviewsay:0');
    check('the investors, a promise');
    click('reviewpromise:1');
    check('the investors, the end');
    click('reviewbye');
    game.follow('app:finance');
    check('Finance, Ferdinand');
    game.sim.fire(game.sim.finance.id);
    game.follow('app:finance');
    check('Finance, before you hire');
    s.t = day;
    s.queue = [];
    s.keptNow = true;
    game.follow('funding:baobab');
    click('raiseref:baobab');
    click('raisestart:baobab,demo');
    check('Funding, before you sign');
    click('raisesign:baobab');
    if (!s.raise) bad.push('Funding: you cannot sign');
    const [first, second] = s.raise.leads;
    Object.assign(first, { state: 'meet', until: s.t + 1440 });
    game.open('phone');
    check('Funding, somebody wants to meet you');
    click(`vcmeet:${first.id}`);
    for (let i = 0; i < 3; i++) {
      check(`the investor, question ${i + 1}`);
      click('vcsay:0');
      check('the investor, after an answer');
      click('vcnext');
    }
    check('the investor leaves');
    click('vcbye');
    if (W.people.has('cand')) bad.push('Funding: the investor does not leave');
    Object.assign(first, { yes: true, big: false });
    game.sim.raiseDecides({ k: s.raise.k, id: first.id });
    Object.assign(second, { state: 'no', text: 'No.', why: 'users' });
    game.follow('app:funding');
    check('Funding, an offer');
    click(`vcpush:${first.id}`);
    click(`vcyes:${first.id}`);
    check('Funding, they check everything');
    game.sim.raiseSigned({ k: s.raise.k, id: first.id });
    game.open('raised');
    check('the money arrives');
    click('raisedok');
    game.follow('app:funding');
    check('Funding, your rounds');
    if (s.rounds.length !== 1) bad.push('Funding: no money after you said yes');
    game.close();
    Object.assign(s, was, keep);
  }
  if (s.net.letters.amina.state !== 'in') bad.push('investor: you cannot take the money');
  game.close();
  s.t = clock;
  Object.assign(s, save, { soon: [], prizes: 0 });
  // You write to one person after the other under the same post, and Back takes you one step back, to the same place.
  const mine = game.sim.feed({ who: 'me', kind: 'story', text: 'Look at this', likes: 3 });
  mine.comments = ['Awa', 'Boris', 'Clarisse', 'Doris'].map(who => ({ who, kind: 'praise', text: 'Nice.' }));
  document.getElementById('phone').click();
  click('app:social');
  click('social:mine');
  click(`social:${mine.id}`);
  for (const who of ['Awa', 'Boris']) {
    click(`writeto:${who}`);
    check('writing under a comment');
    click(`reach:${who},link`);
    if (s.dms[who] !== 'wait' || !button(`writeto:Clarisse`)) bad.push('Social: sending a link takes you away');
  }
  const back = () => modal.querySelector('header [data-do^="goback"]').click(),
    title = () => modal.querySelector('.inapp h2')?.textContent;
  back();
  if (title() !== s.name) bad.push(`phone: Back from a post goes to ${title()}`);
  back();
  back();
  if (title()) bad.push(`phone: the third Back goes to ${title()}`);
  click('app:startup');
  click('close');
  if (game.modalOpen !== 'phone') bad.push('phone: closing My startup does not take you back to it');
  click('close');
  if (game.modalOpen) bad.push('phone: you cannot put it away');
  // Ads: write one, with your own words, see it run, and where people come from. The clock goes on while you look.
  s.queue = [];
  s.cash = 50000;
  game.follow('app:ads');
  check('the Ads app');
  click('ad:new');
  check('a new ad');
  if (modal.querySelector('[data-do="adadvice"]')) {
    click('adadvice');
    if (modal.querySelector('[data-do="adadvice"]')) bad.push('ads: the advice is not taken');
    check('the ad that the game advises');
  }
  click('adwho:students');
  click('adsays:funny');
  click('adcolor:1');
  const words = document.getElementById('ad-words');
  words.value = '<b id="adoops">mine</b>';
  words.dispatchEvent(new window.Event('input', { bubbles: true }));
  click('adpay:3000');
  if (document.getElementById('adoops') || !modal.querySelector('.ad-pic').textContent.includes('mine'))
    bad.push('ads: your own words are not safe, or not kept');
  click('adstart');
  const myAd = s.ads.list.at(-1);
  myAd.angle = 'price';
  game.sim.adChecked(myAd.id);
  const adFrom = s.t;
  game.advance(0.1);
  if (s.t === adFrom) bad.push('ads: the clock stands still while you look');
  myAd.seen = 900;
  game.open('phone');
  check('an ad that runs');
  click(`social:${myAd.post}`);
  check('the ad as a post');
  game.follow(`ad:${myAd.id}`);
  click(`adstop:${myAd.id}`);
  if (myAd.state !== 'stopped') bad.push('ads: it does not stop');
  click(`adagain:${myAd.id}`);
  check('the same ad again');
  s.traffic.hosts = [{ who: 'Aline Bate', job: 'Tailor' }];
  game.sim.floodStarts();
  Object.assign(s.traffic.flood, { told: true, lost: 9 });
  game.follow('app:traffic');
  check('where people come from');
  click('moreserver');
  click('asknew');
  game.sim.newOneSays(s.traffic.flood.k);
  game.sim.floodKnown(s.traffic.flood.k);
  game.open('phone');
  check('where they came from, and you know it');
  s.traffic.flood.over = true;
  game.follow('dash:today');
  check('the dashboard, with where people come from');
  const asked = s.price;
  game.follow('dash:price');
  check('price');
  click('pricestep:1');
  if (s.price !== asked) bad.push('price: it changed before you said yes');
  check('price, before you say yes');
  click('priceset');
  if (s.price === asked) bad.push('price: it did not change');
  check('price, after');
  s.price = asked;
  game.close();
  Object.assign(s, save, { soon: [], alerts: [] });
  // The laptop, opened for the first time in the middle of your work. This once froze the game.
  s.queue = [{ id: 'build', on: true, m: 5, k: 1 }];
  s.laptopNext = 0;
  game.follow('laptop:code');
  if (game.modalOpen !== 'laptop' || !modal.querySelector('.picks'))
    bad.push('the laptop does not open while you build');
  check('the laptop');
  game.close();
  s.queue = [];
  // The list of your money, in the morning and in the Money app.
  game.sim.book(-180000, 'bought', 'Gaming PC');
  game.sim.midnight();
  game.sim.morning();
  s.moment = s.ringing = null;
  await until(() => game.modalOpen === 'report', 'the list of the morning');
  check('the money of yesterday');
  if (!modal.textContent.includes('Gaming PC')) bad.push('the morning list does not say what you bought');
  game.close();
  document.getElementById('phone').click();
  click('app:bank');
  check('the Money app');
  game.close();
  s.news = [];
  s.pendingEvent = null;
  s.t = clock;
  Object.assign(s, save, { soon: [] });
  // Notifications: the important one comes up, the other one only waits in the list.
  const box = document.getElementById('alert');
  Object.assign(s, { alerts: [], alertAt: 0, queue: [] });
  game.sim.tell('kevin', 'Nothing special.');
  game.sim.tell('dad', 'Call me <b>now</b>.');
  await until(() => !box.hidden, 'the notification');
  if (!box.textContent.includes('Call me <b>now</b>.')) bad.push(`notifications: ${box.textContent}`);
  box.querySelector('[data-alert=read]').click();
  if (!box.hidden || game.sim.openAlerts.length || s.log.at(-1).read !== 1) bad.push('notifications: still not read');
  game.sim.tell('mum', 'Did you eat?');
  document.getElementById('phone').click();
  click('app:alerts');
  check('the notifications');
  click(`alert:${s.alerts.at(-1).k}`);
  check('a chat, from the notifications');
  if (game.sim.openAlerts.length) bad.push('notifications: opening it does not mark it as read');
  click('goback:app:messages');
  if (!modal.textContent.includes('Notifications')) bad.push('phone: Back does not go to the notifications');
  click('home');
  click('app:alerts');
  click('allread');
  if (s.alerts.some(a => !a.read)) bad.push('notifications: "mark all as read" leaves some');
  game.close();
  Object.assign(s, { nextMoment: 0, idea: s.ideas[0], cash: 9e6, users: 400 });
  game.sim.addPoints(80);
  game.sim.addAccounts('class', 40);
  game.sim.hire(0, 'month');
  game.sim.post('story');
  game.advance(0.1);
  for (const w of ['shop', 'tech', 'team', 'office', 'help', 'town', 'ideas', 'dash', 'pool', 'darts', 'rush']) {
    game.open(w);
    check(w);
    game.close();
  }
  // The pool table, in the game house and on the phone: the picture, a shot, and the way out.
  for (const [start, back] of [
    ['rack:sam,0', 'gamedone'],
    ['phonepool:bobo', 'gamedone'],
    ['phonepool:alone', 'phone'],
  ]) {
    s.needs.energy = 90;
    s.queue = [];
    game.follow(start);
    const { show } = game.world,
      press = type => dispatchEvent(new KeyboardEvent(type, { key: ' ' }));
    for (let i = 0; i < 10; i++) show.tick(0.03);
    check(start);
    const lines = modal.querySelector('.aim-lines'),
      white = () => show.scene.children.filter(m => m.isInstancedMesh && m.visible && m.count).length;
    for (const [name, most] of [
      ['short', 2],
      ['off', 0],
      ['long', 3],
    ]) {
      lines.click();
      show.tick(0.03);
      if (!lines.textContent.includes(name) || white() > most || (name !== 'off' && !white()))
        bad.push(`${start}: the lines are wrong when they are ${name}`);
      check(`${start}, lines ${name}`);
    }
    modal.querySelector('.english').click();
    check(`${start}, where to hit the white ball`);
    modal.querySelector('.okay').click();
    modal.focus();
    press('keydown');
    for (let i = 0; i < 50; i++) show.tick(0.03);
    press('keyup');
    for (let i = 0; i < 500; i++) show.tick(0.05);
    if (!show.game.balls.some(b => b.n && Math.abs(b.x - 5) > 2.6)) bad.push(`${start}: the break moves nothing`);
    if (game.modalOpen === 'table') modal.querySelector('.leave').click();
    if (game.modalOpen !== back) bad.push(`${start}: it ends in the window ${game.modalOpen}`);
    check(`${start}, the end`);
    game.close();
  }
  // The first night, the Frontier app, and Obsidia.
  document.getElementById('phone').click();
  if (modal.querySelector('[data-do="app:frontier"]')) bad.push('frontier: the app is there before the first night');
  game.close();
  const saved = { t: s.t, cash: s.cash };
  game.sim.rollFrontier();
  Object.assign(s, { queue: [], moment: null, ringing: null, pendingEvent: null, news: [], alerts: [], soon: [] });
  Object.assign(s.lab.world, {
    night: game.sim.day,
    order: ['rhythm', 'feeling', 'tongues', 'crops', 'doubt', 'learn', 'ideas'],
  });
  s.t = (game.sim.day - 1) * 1440 + 20 * 60;
  W.people.get('founder').g.position.set(3, 0, 3); // at home
  for (let i = 0; i < 300 && game.modalOpen !== 'night'; i++) {
    if (game.modalOpen) game.close();
    s.moment = s.ringing = s.pendingEvent = null;
    game.advance(0.1);
  }
  if (game.modalOpen !== 'night') bad.push('frontier: the first night does not come');
  else {
    check('the first night, the phone');
    click('phonedown');
    check('the first night, the room');
    click('nightsay:first');
    check('the first night, the end');
    click('nightend');
  }
  if (!s.lab.began || game.modalOpen) bad.push('frontier: the first night does not end');
  for (const id of s.lab.world.order) {
    s.lab.next = s.lab.last = 0;
    game.sim.startMoment(game.sim.ideaDue);
    game.open('moment');
    check(`an idea, ${id}`);
    click('moment:0');
    check(`an idea, ${id}, after the answer`);
    click('endmoment');
    document.getElementById('phone').click();
    click('app:frontier');
    check('the Frontier app');
    click(`frontier:${id}`);
    if (id === 'rhythm') {
      for (let i = 0; i < 5; i++)
        modal.querySelector('[data-tap]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await until(() => s.lab.asked.rhythm, 'the AI that hears your rhythm');
    } else for (let i = 0; i < 3; i++) click('askai');
    check(`the Frontier app, ${id}`);
    if (!button(id === 'rhythm' ? 'study:rhythm' : 'machines:'))
      bad.push(`frontier: nothing comes after you tried ${id}`);
    game.close();
  }
  s.cash = 9e6;
  document.getElementById('phone').click();
  click('app:shop');
  await until(() => !modal.querySelector('img[data-pic]:not([src])'), 'the pictures in the Shop');
  check('the Shop');
  click('machines:');
  game.world.show.tick(0.1);
  check('the machine room, empty');
  click('app:shop');
  click('machines:fastLaptop');
  for (let i = 0; i < 9; i++) {
    game.world.show.tick(0.1);
    check(`a product of the Shop, ${i}`);
    click('shelfturn:1');
  }
  game.follow('machines:halo');
  click('buymachine:halo');
  game.follow('machines:ember');
  click('buymachine:ember');
  for (let i = 0; i < 20; i++) game.world.show.tick(0.1);
  check('the machine room');
  if (game.sim.plugged.join() !== 'ember,halo') bad.push(`machines: you have ${game.sim.plugged}`);
  click('machinemode:turbo');
  click('machineswitch');
  if (s.machines.on || s.machines.mode !== 'turbo') bad.push('machines: the switches do nothing');
  click('machineswitch');
  // A loose cable, a machine that is too hot, a broken disk: you repair each of them.
  const M = s.machines,
    broken = (f, office = s.office) => {
      s.office = office;
      M.dust = 60;
      M.faults = [f];
      game.follow('machines:');
      for (let i = 0; i < 5; i++) game.world.show.tick(0.1);
      check(`the machine room, ${f.kind}`);
      click(`lookat:${f.id},0`);
      for (let i = 0; i < 40; i++) game.world.show.tick(0.1);
      check(`from close by, ${f.kind}`);
    },
    // Taps on a part of the machine that you see.
    tap = part => {
      const { scene, cam } = game.world.show,
        room = document.getElementById('machine-room');
      let o;
      scene.traverse(m => m.userData.part && part(m.userData.part) && (o = m));
      scene.updateMatrixWorld(); // no picture was drawn since then
      cam.updateMatrixWorld();
      const p = o.getWorldPosition(new o.position.constructor()).project(cam),
        at = {
          bubbles: true,
          pointerId: 1,
          clientX: ((p.x + 1) / 2) * room.clientWidth,
          clientY: ((1 - p.y) / 2) * room.clientHeight,
        };
      room.setPointerCapture = () => {};
      room.dispatchEvent(new PointerEvent('pointerdown', at));
      room.dispatchEvent(new PointerEvent('pointerup', at));
    },
    livesIn = s.office;
  broken({ kind: 'cable', id: 'ember', n: 0 });
  click('fixmachine');
  if (M.faults.length) bad.push('machines: the cable is still loose');
  M.own.slate = 1;
  broken({ kind: 'disk', id: 'slate', n: 0, at: 2 }, 'villa');
  tap(p => p.kind === 'disk' && p.i === 2);
  check('the broken disk');
  click('fixmachine');
  if (M.faults.length) bad.push('machines: the disk is still broken');
  broken({ kind: 'hot', id: 'slate', n: 0 }, 'villa');
  for (let i = 0; i < 6; i++) tap(p => p.kind === 'fan' && p.i === i);
  if (M.faults.length || M.dust) bad.push('machines: the fans are still full of dust');
  s.office = livesIn;
  delete M.own.slate;
  click('close');
  // The laptop: the clock goes on, and your clicks count.
  game.follow('laptop:code');
  check('the laptop');
  s.queue = [{ id: 'build', on: true, m: 1, k: s.nid++ }];
  s.laptopNext = 0;
  const pts = s.points + s.level * 1e6;
  game.advance(0.1);
  await until(() => button('tellapp:0'), 'a question about your app');
  check('the laptop, a question');
  click('tellapp:0');
  if (s.points + s.level * 1e6 < pts + 2 || s.appParts.length !== 1) bad.push('laptop: a good answer gives nothing');
  check('the laptop, a good answer');
  s.laptopNext = 0;
  await until(() => button('nextask'), 'the next question');
  click('nextask');
  click('tellapp:1');
  check('the laptop, a bad answer');
  s.laptopNext = 0;
  click('realcode');
  await until(() => button('piece:0'), 'the gap in the code');
  check('the laptop, a gap');
  click('piece:0');
  click('realcode');
  for (const at of ['bugs', 'app', 'ai']) {
    click(`laptop:${at}`);
    check(`the laptop, ${at}`);
  }
  // Python on the laptop: every program from its sentence, typed by hand, with a mistake, and every morning.
  const coded = { level: s.level, users: s.users, price: s.price, idea: s.idea };
  Object.assign(s, { idea: 'past', price: null, level: Math.max(1, s.level), users: Math.max(200, s.users) });
  s.python = { ...s.python, day: 0, people: [], inbox: [], list: {} };
  const ends = () => until(() => button('pychange'), 'the end of the run'),
    set = (key, v) => {
      const el = modal.querySelector(`[data-py="${key}"]`);
      el.value = v;
      el.dispatchEvent(new window.Event('change', { bubbles: true }));
    };
  game.follow('laptop:python');
  check('Python, the list');
  for (const id of ['back', 'paid', 'help']) {
    game.follow('laptop:python');
    if (button('pyopen:')) click('pyopen:');
    click(`pyopen:${id}`);
    check(`Python, ${id}`);
    click('pylook');
    await ends();
    check(`Python, ${id}, who gets it`);
    click('pychange');
    if (id !== 'help') set('who', 'all');
    click('pyrun');
    await ends();
    check(`Python, ${id}, it ran`);
    click('pydaily');
    check(`Python, ${id}, every morning`);
  }
  if (game.sim.programsOn.length !== 3) bad.push('not every program runs every morning');
  click('pyopen:');
  click('pyopen:back');
  set('say', 'own');
  check('Python, your own words');
  click('pycode');
  const area = modal.querySelector('#pycode');
  area.value = 'for user in my_users:\n    if user.days_quite > 3:\n        send(user, "Hi")';
  area.dispatchEvent(new window.Event('input', { bubbles: true }));
  check('Python, typed');
  click('pyrun');
  await ends();
  if (!/days_quiet/.test(modal.textContent)) bad.push('the mistake in the code is not explained');
  check('Python, a mistake');
  click('pychange');
  click('pycode');
  click('pyopen:');
  game.sim.payBites();
  game.follow('laptop:bugs');
  check('the bugs, nobody can pay');
  s.payButton.down = null;
  game.follow('laptop:app');
  check('your app');
  Object.assign(s, coded);
  // Your own training: pick, record, listen, test and plan.
  s.lab.open = s.lab.open.filter(x => x !== 'rhythm');
  game.follow('train:examples');
  check('training, without an idea or with others');
  s.lab.open.unshift('rhythm');
  s.lab.how.rhythm ||= { id: s.lab.world.spark.rhythm, choice: '' };
  game.follow('train:examples');
  click('study:rhythm');
  check('training, no examples');
  game.follow('train:listen');
  check('training, nothing to listen to');
  for (const kind of Object.keys(game.sim.sources)) game.sim.addTakes(kind, 2);
  while (s.study.takes.length) {
    game.follow('train:listen');
    click('playtake');
    check('training, a recording');
    click('sorttake:keep');
    check('training, what it was');
    click('nexttake');
  }
  // The drummers in the park: they stand there, you say hello, go closer and record.
  s.study.told = [];
  game.sim.startLive('drums');
  game.open('live');
  const second = () => new Promise(ok => setTimeout(ok, 700));
  await until(() => W.people.has('band2'), 'the drummers');
  check('the drummers');
  const bubble = document.getElementById('guide');
  await until(() => !bubble.hidden && /hello/.test(bubble.textContent), 'the guide');
  const over = bubble.getBoundingClientRect(),
    under = modal.querySelector('[data-do=livehello]').getBoundingClientRect();
  if (over.bottom > under.top && over.top < under.bottom) bad.push('the guide covers the button that it is about');
  if (over.left < 0 || over.right > innerWidth) bad.push('the guide is outside the screen');
  click('livehello');
  check('the drummers, hello');
  click('livetip:');
  check('the drummers, an answer');
  click('livego');
  click('livecloser');
  click('liverecord');
  await second();
  check('the drummers, recording');
  if (!modal.querySelector('[data-do=livestop]').disabled) bad.push('a recording can be too short');
  await until(() => !modal.querySelector('[data-do=livestop]').disabled, 'a recording that is long enough');
  click('livestop');
  check('the drummers, keep it or not');
  click('livejudge:keep');
  check('the drummers, what it was');
  click('livego');
  click('livebye');
  click('livehome');
  if (s.live || game.modalOpen) bad.push('the drummers do not let you go');
  await until(() => !W.people.has('band0') && W.frame === null, 'an empty park again');
  game.follow('train:examples');
  await second();
  await until(() => !bubble.hidden, 'the guide on the examples');
  bubble.click();
  const first = bubble.textContent;
  await until(() => bubble.hidden || bubble.textContent !== first, 'the guide to go away');
  click('guide');
  await until(() => !bubble.hidden && bubble.textContent === first, 'the guide to come back');
  if (game.sim.examples < 100) bad.push('training: the examples are lost');
  check('training, examples');
  click('testkind:choir');
  if (s.study.testing !== 'choir') bad.push('training: the test does not start');
  game.sim.testDone('choir');
  game.follow('train:plan');
  check('training, the plan');
  s.cash += 1e6;
  s.lab.mods.cable = 1; // the news can cut the internet cable, and then there is no cloud and nobody to ask
  game.follow('train:plan');
  if (!modal.querySelector('[data-do="planplace:cloud"]').disabled)
    bad.push('training: the cloud works without internet');
  delete s.lab.mods.cable;
  game.follow('train:plan');
  click('planplace:cloud');
  click('plannights:1');
  click('plankind:voices');
  const clockBefore = s.t;
  s.t = (game.sim.day - 1) * 1440 + 20.5 * 60;
  const starts = modal.querySelector('[data-do="startplan"]').textContent; // says why not, when it cannot
  click('startplan');
  if (s.study.night?.plan.place !== 'cloud' || s.study.night.of !== 4)
    bad.push(`training: it does not start: ${starts}`);
  check('the training night');
  click('nighthear');
  game.sim.nightTrouble('fast');
  game.follow('train:plan');
  check('the training night, something is wrong');
  click('nightfix:1');
  check('the training night, a wrong fix');
  click('nightask');
  await until(() => modal.querySelectorAll('.nt-reply').length === 3, 'three builders');
  check('the training night, the internet');
  click('nightfix:0');
  if (s.study.night.trouble) bad.push('training: the right fix does not help');
  check('the training night, saved');
  for (const score of [90, 5]) {
    const name = score > 50 ? 'the test, good' : 'the test, bad';
    s.study.night = null;
    s.study.ready = { score, today: 50, why: 'mix', seed: 5 };
    game.follow('train:plan');
    for (let i = 0; i < 4; i++) {
      modal.querySelector('[data-beat]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await new Promise(ok => setTimeout(ok, 120));
    }
    await until(() => button('nightnext'), 'the answer to your rhythm');
    check(name);
    click('nightnext');
    click('nightfine');
    await until(() => button('nightresult'), 'the answer to your words');
    check(`${name}, words`);
    click('nightresult');
    check(`${name}, result`);
    if (s.study.ready || (score > 50 ? s.study.mine !== 90 : s.study.fails !== 1))
      bad.push(`${name}: it is not counted`);
    if (score > 50) click('nightplay');
    else click('nightnew');
  }
  s.t = clockBefore;
  // The video for the world, a letter with all its papers, the last evening, and the story app after it.
  const { offers, soon, feed, cash: had } = structuredClone({ ...s });
  click('train:plan');
  check('the plan, when your AI works');
  click('filmit');
  for (let i = 0; i < 4; i++) {
    modal.querySelector('[data-beat]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await new Promise(ok => setTimeout(ok, 90));
  }
  await until(() => button('nightnext'), 'the answer in the video');
  check('the video');
  click('nightnext');
  check('what you write under it');
  click('filmpost');
  check('your video on Social');
  s.t = Math.floor(s.t / 1440) * 1440 + 11 * 60;
  game.sim.offerComes();
  game.sim.kidWrites();
  game.sim.poachComes();
  game.sim.copyComes();
  game.follow('offers:');
  check('the letters');
  const [l] = game.sim.openLetters;
  if (l) {
    click(`offers:${l.id}`);
    for (const road of ['license', 'join', 'sell']) {
      click(`ofroad:${road}`);
      click(`ofline:${game.sim.linesOf(l, road)[0]}`);
      check(`a letter, ${road}`);
    }
    click('ofask:vest');
    click('ofmore');
    check('a letter, after you asked');
    click('ofpen');
    click('ofwrite');
    check('your signature');
    click('ofsign');
    click('ofsign');
    if (!s.offers.end?.sign.length || !s.offers.after) bad.push('offers: signing does nothing');
    s.study.ready = s.study.night = null;
    s.reportSeen = true;
    game.advance(0.1);
    if (game.modalOpen !== 'after') bad.push('offers: the last evening does not come');
    check('the last evening');
    click('ofdown');
    check('the last evening, quiet');
    click('ofend');
    check('how it ended');
    click('ofover');
    game.follow('app:story');
    check('how it ended, in My story');
    if (game.dark || s.offers.after) bad.push('offers: the last evening does not end');
  } else bad.push('offers: no letter by day');
  Object.assign(s, { offers, soon, feed, cash: had, t: clockBefore });
  game.follow('frontier:rhythm');
  check('the idea that you work on');
  game.follow('train:small');
  click('trainrun:names');
  await until(() => modal.querySelector('[data-n=says]')?.textContent, 'the training');
  check('the laptop, training');
  click('trainstop');
  s.queue = [];
  click('close');
  if (!W.items.machines) bad.push('machines: they are not in your room');
  s.machines.mode = 'normal';
  s.t = saved.t;
  s.cash = saved.cash;
  // The office of your team: rent it, walk there, and everybody who works now sits at a desk you can reach.
  {
    const was = { cash: s.cash, t: s.t, staff: s.staff, today: s.today };
    s.staff = ['builder', 'tester', 'promoter'].map((role, i) => ({
      ...{ id: 9001 + i, name: `Mate ${i}`, role, skill: 1, pay: 0, base: 0, seed: i, mood: 70, contract: 'month' },
      until: game.sim.day + 30,
    }));
    s.cash = 5000000;
    s.t = 7 * 1440 + 11 * 60; // a Monday
    s.today = { 'game:build': 1 }; // no small game in between
    for (const p of s.staff) p.signed = s.t;
    game.open('workplace');
    const shots = [...modal.querySelectorAll('.house img')];
    if (shots.length !== 3) bad.push(`offices: ${shots.length}, not 3`);
    for (const p of shots) {
      p.loading = 'eager';
      await p.decode().catch(() => bad.push(`offices: no picture at ${p.getAttribute('src')}`));
    }
    click('rentoffice:small');
    if (s.workplace !== 'small') bad.push('offices: you cannot rent one');
    check('workplace');
    click('visitoffice');
    game.setSpeed(3);
    for (let i = 0; i < 900 && W.inside !== 'office'; i++) {
      for (const k of ['moment', 'ringing', 'call', 'pendingEvent']) s[k] = null;
      s.news = [];
      if (game.modalOpen) game.close();
      game.advance(0.1);
    }
    if (W.inside !== 'office') bad.push('offices: you do not get there');
    const mates = [...W.people.values()].filter(e => e.mate);
    if (mates.length !== 3 || mates.some(e => !e.seat)) bad.push(`offices: ${mates.length} people at work, not 3`);
    // What you do in the office, you do there. You do not walk home for it.
    for (const [id, target] of [
      ['chat', 9001],
      ['build', ''],
      ['coffee', ''],
    ]) {
      s.queue = [];
      Object.assign(s.needs, { energy: 80, food: 80 });
      const no = game.sim.enqueue(id, target);
      for (let i = 0; i < 200 && s.queue[0] && !s.queue[0].on; i++) game.advance(0.1);
      if (no || W.inside !== 'office') bad.push(`offices: ${id} does not work there. ${no}`);
      if (W.inside !== 'office') break;
    }
    s.queue = [];
    for (const floor of ['small', 'floor', 'top']) {
      W.leave();
      W.enter('office', 11, false, s.name, false, null, floor);
      const seats = Object.entries(W.seats).filter(([id]) => !isNaN(id));
      if (seats.length !== game.sim.b.workplaces.floors[floor].desks)
        bad.push(`offices: ${floor} has ${seats.length} desks`);
      for (const [id, it] of [...seats, ...Object.entries(W.items)]) {
        const end = W.climb(W.exit, it.spot)?.at(-1);
        if (!end || Math.hypot(end.x - it.spot.x, end.z - it.spot.z) > 0.9)
          bad.push(`offices: you cannot walk to ${id} in ${floor}`);
      }
    }
    W.leave();
    if ([...W.people.values()].some(e => e.mate)) bad.push('offices: the team follows you home');
    s.workplace = '';
    s.paidUntil = 0;
    Object.assign(s, was, { queue: [], alerts: [] });
    game.close();
  }
  // The Homes app: every house with a picture, everything in the shop, and buying one thing keeps you there.
  game.open('office');
  const pictures = [...modal.querySelectorAll('.house img')];
  const homes = Object.keys(game.sim.b.offices).length;
  if (pictures.length !== homes) bad.push(`homes: ${pictures.length} houses, not ${homes}`);
  for (const p of pictures) {
    p.loading = 'eager';
    await p.decode().catch(() => bad.push(`homes: no picture at ${p.getAttribute('src')}`));
  }
  click('homestab:shop');
  if (game.modalOpen !== 'shop') bad.push('homes: the second tab does not open');
  for (const id of Object.keys(game.sim.b.shop).filter(id => !game.sim.b.shop[id].slot))
    if (!modal.querySelector(`[data-do="buy:${id}"]`)) bad.push(`homes: you cannot buy ${id}`);
  const before = s.cash;
  click('buy:sofa');
  if (!s.shop.includes('sofa') || s.cash !== before - game.sim.b.shop.sofa.cost)
    bad.push('homes: the sofa is not sold');
  if (game.modalOpen !== 'shop' || modal.querySelector('[data-do="buy:sofa"]'))
    bad.push('homes: buying does not show the thing as yours');
  check('homes, after buying');
  // The tech setup: every thing is sold, the desk is shown, and what you choose is kept.
  game.follow('machines:gamingPc');
  click('buymachine:gamingPc');
  game.follow('machines:proPc');
  click('buymachine:proPc');
  game.follow('machines:gamingPc');
  click('deskcomputer:gamingPc');
  game.open('tech');
  if (!modal.querySelector('#setup-view')) bad.push('tech: you do not see your desk');
  for (const id of [
    'bigScreen',
    'curvedScreen',
    'tradeScreens',
    'colorLights',
    'gamingKeys',
    'tablet',
    'phoneDock',
    'gamerDesk',
    'gamingChair',
  ]) {
    // A second computer or screen asks first, and buys nothing until you say yes.
    const second = !!game.sim.deskSetup[game.sim.b.shop[id].slot];
    if (second) {
      if (modal.querySelector(`[data-do="buy:${id}"]`))
        bad.push(`tech: ${id} does not ask before it replaces something`);
      click(`swap:${id}`);
      if (id === 'curvedScreen') {
        check('tech, the question');
        click(`keeptech:${id}`);
        if (game.sim.has(id) || modal.querySelector('.swap')) bad.push('tech: "keep" buys it all the same');
        click(`swap:${id}`);
      }
    }
    click(`buy:${id}`);
  }
  check('tech, after buying');
  click('techpart:own');
  click('paint:desk.violet');
  click('stick:rocket');
  click('stickon:chair');
  click('stick:cat');
  check('tech, make it yours');
  click('surprise');
  click('plain');
  click('glow:pink');
  click('onscreen:city');
  click('paint:desk.violet');
  if (JSON.stringify(W.setup.own.colors) !== '{"desk":"violet"}') bad.push('tech: the colour is not on the desk');
  click('techpart:buy');
  const own = game.sim.deskSetup;
  if (own.computer !== 'gamingPc' || own.screen !== 'tradeScreens' || own.glow !== 'pink' || own.show !== 'city')
    bad.push(`tech: the desk is not what you chose: ${JSON.stringify(own)}`);
  if (!W.setup || W.setup.own.computer !== 'gamingPc') bad.push('tech: the new computer is not on the desk');
  click('dash:big');
  click(`bigstart:${game.sim.bigProjects[0].id}`);
  check('big projects');
  if (!game.sim.project) bad.push('a big project does not start');
  game.sim.projectWork(99);
  game.advance(0.1);
  while (game.modalOpen && game.modalOpen !== 'ready') {
    game.close();
    game.advance(0.1);
  }
  check('a finished project');
  click('readyseen');
  game.open('office');
  click('homestab:shop');
  click('homestab:office');
  if (game.modalOpen !== 'office') bad.push('homes: the first tab does not open');
  game.close();
  // The last day of the story, and how it ends.
  Object.assign(s.story, {
    chapter: 4,
    begun: true,
    day: 0,
    marks: { kevin: 'partner', grace: 'repaid', kotto: 'yes' },
  });
  game.sim.startMoment('c5-day');
  game.open('moment');
  check('the last day');
  click('moment:0');
  check('the last day, answered');
  click('endmoment');
  if (!s.story.end) bad.push('the story does not end');
  game.advance(0.1);
  if (game.modalOpen !== 'epilogue') bad.push('the ending is not shown');
  check('the ending');
  game.close();
  // Pitch Night, from the first window to the last.
  s.t = (5 * 24 + 17) * 60;
  game.sim.startPitch();
  game.advance(0.1);
  if (game.modalOpen !== 'pitchnight') bad.push('Pitch Night does not open');
  for (let i = 0; s.pitch && i < 30; i++) {
    const p = s.pitch;
    check(`Pitch Night, ${p.step}`);
    const best = p.step === 'ask' && p.questions[p.at].answers.findIndex(a => a.worth === 2);
    click(
      { start: 'pitchstart:0', ask: `pitchsay:${best}`, heard: 'pitchnext', offer: 'pitchtake', end: 'pitchend' }[
        p.step
      ],
    );
  }
  if (!s.raised.length) bad.push('Pitch Night ends without money');
  const home = () => {
    game.close();
    document.getElementById('phone').click();
  };
  home();
  check('phone');
  const apps = [...modal.querySelectorAll('.app')];
  if (apps.length < 14) bad.push(`phone: only ${apps.length} apps`);
  // Each app must be inside the phone and have its own place.
  const phone = modal.querySelector('.handset').getBoundingClientRect(),
    boxes = apps.map(a => a.getBoundingClientRect());
  boxes.forEach((a, i) => {
    const name = apps[i].dataset.do;
    if (a.width < 30 || a.height < 30 || a.width > phone.width / 2) bad.push(`phone: ${name} has a strange size`);
    if (a.left < phone.left || a.right > phone.right || a.bottom > phone.bottom) bad.push(`phone: ${name} is outside`);
    for (const b of boxes.slice(i + 1))
      if (a.left < b.right - 4 && b.left < a.right - 4 && a.top < b.bottom - 4 && b.top < a.bottom - 4)
        bad.push(`phone: ${name} lies on another app`);
  });
  for (const a of apps.map(a => a.dataset.do)) {
    home();
    click(a);
    check(a);
  }
  // A second product next to the first one: begin it, share the team, change between them, and close it again.
  {
    const { sim } = game,
      old = s.name,
      idea = s.ideas.find(id => id !== s.idea);
    Object.assign(s, { talk: null, pitch: null, visit: null, interview: null, queue: [], issue: null });
    game.open('ideas');
    check('ideas');
    click(`pivot:${idea}`);
    check('pivot');
    click('replace');
    check('replace');
    game.open('pivot');
    modal.querySelector('#product-name').value = '<b>Second</b>';
    click(`newproduct:${idea}`);
    if (sim.productList.length !== 2 || s.name !== '<b>Second</b>') bad.push('products: the second one did not begin');
    check('whoworks');
    const p = s.staff.find(p => !sim.isHelper(p));
    if (p) {
      click(`workfor:${p.id},${sim.productIds.join('+')}`);
      if (!sim.worksTwice(p)) bad.push('products: nobody works on both');
      check('whoworks, both');
    }
    sim.addPoints(70);
    s.interview = null;
    for (const go of ['dash:today', 'dash:product', 'app:ads', 'app:traffic', 'app:first', 'app:team', 'app:bank']) {
      game.follow(go);
      check(`two products, ${go}`);
    }
    game.follow('dash:today');
    const first = sim.productIds[0];
    click(`workon:${first}`);
    if (s.name !== old) bad.push('products: the button does not change the product');
    check('dash of the first product');
    game.follow(`in:${sim.productIds[1]},dash:product`);
    if (s.name === old || game.modalOpen !== 'dash') bad.push('products: a notification opens the wrong product');
    game.close();
    game.drawPanels();
    const pills = document.querySelectorAll('#products button');
    if (pills.length !== 2) bad.push('products: no buttons on the screen');
    game.follow('dash:product');
    click('closeproduct');
    check('closeproduct');
    click('closenow');
    if (sim.productList.length !== 1 || s.name !== old) bad.push('products: closing one goes wrong');
    s.lost = { users: 180, from: 1, ideas: s.ideas.filter(id => id !== s.idea) };
    game.follow('lost:');
    check('lost');
    click('bringback');
    if (sim.productList.length !== 2) bad.push('products: the old one did not come back');
    check('dash after it came back');
    sim.closeProduct(sim.productIds[1]);
    game.close();
  }
  // Your saves, without a server.
  game.open('help');
  click('saves');
  check('your saves');
  modal.querySelector('#pw').value = 'a password';
  click('login');
  await until(() => modal.querySelector('.warn'), 'the online save without a server');
  check('your saves, no server');
  click('saved');
  if (game.modalOpen) bad.push('your saves: you do not come back to the game');

  // The Music app: every song loads, is long enough for its loop, and plays.
  const { TRACKS } = await import('./tracks.js');
  document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  home();
  click('app:music');
  for (const [id, { secs }] of Object.entries(TRACKS)) {
    click(`song:${id}`);
    for (let i = 0; i < 100 && game.nowPlaying() !== id; i++) await new Promise(ok => setTimeout(ok, 50));
    if (game.nowPlaying() !== id) bad.push(`music: ${id} does not play`);
    if (!secs) continue;
    const file = await (await fetch(`music/${id}.mp3`)).arrayBuffer(),
      sound = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(file);
    if (sound.duration < secs + 0.2) bad.push(`music: ${id} is shorter than its loop`);
  }
  click('song:off');
  if (game.nowPlaying()) bad.push('music: it does not stop');
  click('song:auto');
  check('music');
  game.close();
  return bad;
};

const sizes = [
  ['laptop', { width: 1366, height: 768 }],
  ['phone', { width: 390, height: 844 }],
];
// Both at the same time.
const playIn = async ([name, viewport]) => {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', e => problems.push(`${name}: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => window.game);
  problems.push(...(await page.evaluate(look)).map(p => `${name}, ${p}`));
  // Another quality of graphics makes a new 3D view. Turning the phone afterwards must not break it.
  await page.evaluate(() => {
    game.open('help');
    document.querySelector('[data-do=low]').click();
  });
  await page.setViewportSize({ width: viewport.height, height: viewport.width });
  await page.waitForTimeout(300);
  await page.close();
};
await Promise.all(sizes.map(playIn));
// A save that cannot be opened must not stop the game, and must not be lost.
for (const broken of ['{"v":2,"needs":{},"queue":[],"office":"garage"}', '{"v":99,"name":"From the future"}']) {
  const page = await browser.newPage();
  await page.addInitScript(s => localStorage.setItem('garage-to-glory-save', s), broken);
  await page.goto(url);
  const ok = await page
    .waitForFunction(() => window.game && document.querySelector('#modal .warn'), null, { timeout: 20000 })
    .catch(() => null);
  if (!ok) problems.push(`the game does not start with this save: ${broken}`);
  else if ((await page.evaluate(() => localStorage.getItem('garage-to-glory-save-broken'))) !== broken)
    problems.push('a broken save was not kept');
  await page.close();
}
await browser.close();
server.close();
console.log(problems.length ? 'Problems:\n' + problems.join('\n') : 'Every window looks right.');
process.exit(problems.length ? 1 : 0);
