// The programs that you write in Python for your startup. They run on the people who use your app, once by hand and then
// every morning. The words are in programs.js, the language in python.js, the numbers under programs in balance.json.
import { CODE_NEWS, CODE_POSTS, INBOX, PEOPLE_SAY, PROGRAMS, SAY_IT } from '../programs.js';
import { PyError, explain, parse, run, show } from '../python.js';
import { FIRST_NAMES } from '../story.js';
import { GIVEN_NAMES } from '../world-people.js';
import { clamp, money } from './common.js';

const WEEK_DAYS = 7,
  LONGEST = 1500; // letters in one program

// people: some of your users, by name. { k, name, acc (a customer with a bill), quiet: days, pays, got: the days when you
// wrote to them, o: their place in the list }. inbox: the messages that wait, { k, name, n (in INBOX), text }.
// away: how many people went quiet lately, all together. pays, helped: from 0 to 1, how well your code asks for money
// and answers. list: your programs, { set: the choices, own: what you typed yourself, on: it runs every morning, ran:
// how often, last: what came of it }.
export const freshPrograms = () => ({
  day: 0,
  people: [],
  inbox: [],
  away: 0,
  pays: 0,
  helped: 0,
  k: 1,
  told: false,
  list: {},
});
export const fields = () => ({ python: freshPrograms() });

const NEW = { back: 0, paid: 0, angry: 0, left: 0, taken: 0, lost: 0, money: 0, helped: 0, asked: 0, me: 0, waits: 0 };

export const rules = {
  get whyPrograms() {
    if (!this.launched || !this.app) return 'Launch your product first';
    return this.s.users < 1 ? 'Find your first user first' : '';
  },
  // A program as it is now, also when you never opened it.
  program(id) {
    const { list } = this.s.python;
    return (list[id] ||= { set: { ...PROGRAMS[id].start }, own: null, on: false, ran: 0, last: null });
  },
  programText(id) {
    const p = this.program(id);
    return p.own ?? PROGRAMS[id].code(p.set);
  },
  get programsOn() {
    return Object.keys(PROGRAMS).filter(id => this.s.python.list[id]?.on);
  },
  setProgram(id, key, v) {
    const p = this.program(id);
    if (!(key in p.set)) return;
    const was = p.set[key];
    p.set[key] =
      typeof was === 'number'
        ? clamp(Math.round(+v) || 0, 0, 30)
        : typeof was === 'boolean'
          ? !!v
          : String(v).slice(0, 160);
    p.own = null;
  },
  // Your own words in Python. null: back to the sentence.
  typeProgram(id, text) {
    this.program(id).own = text === null ? null : String(text).slice(0, LONGEST);
  },
  // { lines, error } in plain words.
  readProgram(id) {
    try {
      return { lines: explain(parse(this.programText(id)), SAY_IT) };
    } catch (e) {
      if (!(e instanceof PyError)) throw e;
      return { lines: [], error: e };
    }
  },

  /* ---- the people ---- */
  accountOf(m) {
    return m.acc ? this.s.accounts.find(a => a.id === m.acc) : null;
  },
  // Some of your users by name, brought up to date once a day.
  codePeople() {
    const s = this.s,
      c = s.python,
      B = this.b.programs;
    if (c.day === this.day && c.people.length) return c.people;
    const first = !c.day,
      days = first ? 0 : this.day - c.day;
    c.day = this.day;
    c.inbox = [];
    if (first) {
      // Before you had this, some people tried your app and went away.
      c.away = Math.max(c.away, Math.min(B.firstAwayMax, 2 + s.users * B.firstAway));
      if (this.weeklyFee && !s.accounts.some(a => a.owes))
        for (const a of s.accounts.slice(0, 3)) {
          a.owes += this.weeklyFee; // their bill comes a little early
          a.due = this.day + WEEK_DAYS;
        }
    }
    let P = c.people.filter(m => !m.left && (!m.acc || this.accountOf(m)));
    for (const m of P) {
      m.got = m.got.filter(d => d > this.day - WEEK_DAYS);
      if (m.quiet) m.quiet += days;
    }
    const quiet = Math.min(B.quiet, Math.floor(c.away)),
      free = this.shuffled([...FIRST_NAMES, ...GIVEN_NAMES]),
      isNew = name => !P.some(m => m.name === name) && !s.accounts.some(a => a.name === name),
      add = m => P.push({ k: c.k++, acc: 0, quiet: 0, pays: false, got: [], o: this.rnd(), ...m }),
      someone = m => {
        const name = free.find(isNew);
        if (name) add({ name, ...m });
      };
    // Who was quiet too long is gone for good, and others went quiet.
    P = P.filter(m => m.quiet <= B.goneAfter);
    const silent = P.filter(m => m.quiet).slice(-quiet || P.length);
    P = P.filter(m => !m.quiet || (quiet && silent.includes(m)));
    while (P.filter(m => m.quiet).length < quiet)
      someone({ quiet: first ? 1 + Math.floor(this.rnd() ** 1.5 * 11) : 1 + Math.floor(this.rnd() * 3) });
    // Customers with a bill first, the ones who owe you on top, and then the others.
    const accounts = [...s.accounts].sort((a, b) => !!b.owes - !!a.owes).slice(0, B.accounts);
    P = P.filter(m => !m.acc || accounts.some(a => a.id === m.acc));
    for (const a of accounts) if (!P.some(m => m.acc === a.id)) add({ name: a.name, acc: a.id, pays: true });
    const here = Math.min(B.people - quiet, Math.floor(s.users));
    let active = P.filter(m => !m.quiet).length;
    while (active < here) {
      someone({ pays: this.rnd() < this.payingShare });
      active++;
    }
    for (const m of P.filter(m => !m.acc && !m.quiet).slice(0, Math.max(0, active - here))) P.splice(P.indexOf(m), 1);
    c.people = P.sort((a, b) => a.o - b.o);
    return c.people;
  },
  codeInbox() {
    const c = this.s.python,
      B = this.b.programs;
    this.codePeople();
    if (c.inbox.length) return c.inbox;
    const names = this.shuffled(c.people.filter(m => !m.quiet && !m.left).map(m => m.name)),
      n = Math.min(names.length, B.inbox);
    for (let i = 0; i < n; i++) {
      const at = this.nextLine('code.inbox', INBOX);
      c.inbox.push({ k: c.k++, name: names[i], n: at, text: INBOX[at].text.replace('{town}', this.trueWords.town) });
    }
    return c.inbox;
  },
  // How many people one name stands for.
  get codeWeight() {
    return this.s.users / Math.max(1, this.s.python.people.filter(m => !m.quiet && !m.left).length);
  },

  /* ---- running ---- */
  // dry: only look who it would be for. Nobody gets anything. auto: it is the run of every morning.
  // Returns { error, log, events, sum, points }. events: { line, k, name, kind, sent, says }, in the order they happen.
  runProgram(id, { dry = false, auto = false } = {}) {
    const s = this.s,
      c = s.python,
      p = this.program(id),
      B = this.b.programs,
      R = { id, dry, log: [], events: [], sum: { ...NEW }, error: null, points: 0 };
    if (this.whyPrograms) return R;
    if (!dry && !auto) this.step(B.minutes);
    const members = [...this.codePeople()],
      letters = [...this.codeInbox()],
      whose = new Map(),
      about = new Map(),
      owing = members.filter(m => !m.left && this.accountOf(m)?.owes),
      well = new Set(); // who was asked for money in a good way
    const users = members
        .filter(m => !m.left)
        .map(m => {
          const u = {
            name: m.name,
            days_quiet: m.quiet,
            owes: this.accountOf(m)?.owes || 0,
            pays: m.pays && !this.accountOf(m)?.owes,
            messages: m.got.length,
          };
          whose.set(u, m);
          return u;
        }),
      inbox = letters.map(x => {
        const o = { name: x.name, text: x.text, angry: !!INBOX[x.n]?.angry };
        about.set(o, x);
        return o;
      }),
      app = { name: s.name, price: this.price, users: Math.floor(s.users), bugs: Math.round(s.bugs) },
      done = new Set(), // each message counts once, however often the program answers it
      twice = { kind: 'cold', says: 'They had an answer already.' },
      need = (o, map, line, what) => {
        if (R.events.length >= B.most)
          throw new PyError(
            'RuntimeError',
            'too many messages',
            'Your phone gets hot. That is too many messages for one run.',
            line,
          );
        if (map.has(o)) return map.get(o);
        throw new PyError(
          'TypeError',
          `expected a ${what}`,
          `In the brackets comes first a ${what}, and then your text in quotes.`,
          line,
        );
      },
      words = (x, line) => {
        if (typeof x === 'string' && x.trim()) return x.trim();
        throw new PyError('TypeError', 'expected a text', 'There is no text to send. Put your words in quotes.', line);
      },
      add = (line, who, e) => R.events.push({ line, k: who.k, name: who.name, ...e });
    const names = {
      my_users: users,
      inbox,
      app,
      send: ({ args: [o, t], line }) => {
        const m = need(o, whose, line, 'user'),
          sent = words(t, line);
        add(line, m, { sent, ...(dry ? { kind: 'would' } : this.codeSend(m, sent, R.sum, well)) });
        if (!dry) o.messages++;
      },
      reply: ({ args: [o, t], line }) => {
        const x = need(o, about, line, 'message'),
          sent = words(t, line),
          again = done.has(x);
        done.add(x);
        add(line, x, { sent, ...(dry ? { kind: 'would' } : again ? twice : this.codeReply(x, sent, R.sum)) });
      },
      call_me: ({ args: [o], line }) => {
        const x = need(o, about, line, 'message'),
          again = done.has(x);
        done.add(x);
        add(line, x, {
          sent: '',
          ...(dry ? { kind: 'would', says: 'You would get a call.' } : again ? twice : this.codeCall(R.sum)),
        });
      },
      print: ({ args }) => {
        if (R.log.length < 40) R.log.push(args.map(show).join(' '));
      },
      len: ({ args: [x], line }) => {
        if (typeof x === 'string' || Array.isArray(x)) return x.length;
        throw new PyError('TypeError', 'this has no len()', 'len counts a list or a text.', line);
      },
      str: ({ args: [x] }) => show(x),
    };
    try {
      run(parse(this.programText(id)), names);
    } catch (e) {
      if (!(e instanceof PyError)) throw e;
      R.error = { type: e.type, text: e.text, help: e.help, line: e.line };
    }
    if (dry) return R;
    // Who wrote to you and got nothing. Only for a program that looks at the messages.
    if (!R.error && (id === 'help' || done.size)) {
      for (const x of letters.filter(x => !done.has(x))) {
        R.sum.waits++;
        add(0, x, { sent: '', kind: 'waits', says: this.vary('code.alone', PEOPLE_SAY.alone) });
      }
      c.helped = clamp((R.sum.helped + R.sum.me) / Math.max(1, letters.length), 0, 1);
      c.inbox = [];
    }
    if (owing.length && well.size) c.pays = Math.max(c.pays, well.size / owing.length);
    this.codeEnds(id, R, auto);
    if (!p.ran && !R.error && R.events.length) {
      R.points = B.points;
      this.addPoints(B.points);
    }
    if (!R.error) p.ran++;
    p.last = { t: Math.floor(s.t), auto, error: R.error, sum: R.sum, n: R.events.length };
    return R;
  },
  // What a text does to people, from how it is written.
  codeTone(text, name) {
    const letters = text.replace(/[^\p{L}]/gu, '');
    return {
      loud: (letters.length > 5 && letters === letters.toUpperCase()) || /!!/.test(text),
      free: /\bfree\b/i.test(text),
      money: /\b(pay|paid|bill|owe|owes|money|debt|fcfa)\b/i.test(text),
      name: text.includes(name),
      long: text.length > this.b.programs.longText,
    };
  },
  // One message to one person. Returns { kind, says }.
  codeSend(m, text, sum, well) {
    const s = this.s,
      c = s.python,
      B = this.b.programs,
      T = this.codeTone(text, m.name),
      a = this.accountOf(m),
      says = (kind, more) => this.vary(`code.${kind}`, PEOPLE_SAY[kind], { n: m.quiet, times: m.got.length, ...more }),
      angry = (kind, leaves = B.leaves) => {
        sum.angry++;
        if (this.rnd() >= leaves) return { kind: 'angry', says: says(kind) };
        const out = { kind: 'left', says: `${says(kind)} ${says('left')}` };
        this.codeLeaves(m, sum);
        return out;
      };
    if (m.left) return { kind: 'cold', says: 'This number does not take your messages any more.' };
    sum.asked++;
    m.got.push(this.day);
    if (m.got.length > B.weekly) return this.rnd() < B.spam ? angry('spam') : { kind: 'cold', says: says('cold') };
    if (m.quiet) {
      const base = B.back.find(x => m.quiet <= x.until) || B.back.at(-1),
        chance =
          base.chance *
          (B.taste.plain +
            (T.free ? B.taste.free : 0) +
            (T.name ? B.taste.name : 0) -
            (T.long ? B.taste.long : 0) -
            (T.money ? B.taste.money : 0));
      if (T.loud && this.rnd() < B.loud) return angry('loud', 1);
      if (m.quiet <= B.early && this.rnd() < B.earlyAngry) return angry('early', B.earlyLeaves);
      if (this.rnd() >= chance) return { kind: 'cold', says: says('cold') };
      const quiet = Math.max(1, c.people.filter(x => x.quiet && !x.left).length),
        n = Math.max(1, Math.round((c.away / quiet) * B.returns)),
        said = says(T.free && this.rnd() < 0.5 ? 'freeback' : 'back');
      c.away = Math.max(0, c.away - c.away / quiet);
      m.quiet = 0;
      sum.back += this.arrive(n, 'code');
      return { kind: 'back', says: said };
    }
    if (a?.owes) {
      if (!T.money) return { kind: 'cold', says: says('unclear') };
      if (!T.loud) well.add(m.k);
      if (T.loud && this.rnd() < B.loud) return angry('loud');
      const fee = money(a.owes);
      if (
        a.asked === this.day ||
        this.rnd() >= this.b.customers.chase[a.kind] + (T.name ? B.nameAsks : 0) - this.tooDear
      )
        return { kind: 'cold', says: says('later') };
      sum.money += this.settleAccount(a);
      sum.paid++;
      return { kind: 'paid', says: says('paid', { fee }) };
    }
    // Everything is fine with this one, so why do you write?
    if (T.loud && this.rnd() < B.loud) return angry('loud');
    if (T.free && m.pays) {
      const cost = Math.round(
        (this.dailyIncome / Math.max(1, c.people.filter(x => x.pays && !x.quiet).length)) * B.freeDays,
      );
      sum.taken++;
      if (cost) this.book(-cost, 'freeweek');
      sum.lost += cost;
      return { kind: 'taken', says: says('taken') };
    }
    if (T.money && this.rnd() < B.wrongPerson) return angry('isPaid');
    if (/miss you|come back|where are you|went wrong/i.test(text) && this.rnd() < B.wrongPerson) return angry('isHere');
    return { kind: 'fine', says: says('fine') };
  },
  codeLeaves(m, sum) {
    const n = m.quiet ? 0 : Math.max(1, Math.round(this.codeWeight * this.b.programs.leavers)),
      a = this.accountOf(m);
    m.left = true;
    sum.left += n;
    if (a) this.dropAccount(a);
    if (n > (a ? 1 : 0)) this.give({ people: -(n - (a ? 1 : 0)) });
  },
  // Your code answers a message.
  codeReply(x, text, sum) {
    const { about, angry } = INBOX[x.n] || {},
      right = {
        price: /\d|free/i,
        password: /forgot|new (one|password)|reset|code/i,
        network: /later|saved|back|again/i,
      }[about];
    if (!angry && right?.test(text)) {
      sum.helped++;
      return { kind: 'helped', says: this.vary('code.helped', PEOPLE_SAY.helped) };
    }
    if (angry) {
      sum.angry++;
      this.give({ people: -1 });
      sum.left++;
    }
    return {
      kind: angry ? 'left' : 'cold',
      says: `${this.vary('code.useless', PEOPLE_SAY.useless)}${angry ? ` ${this.vary('code.left', PEOPLE_SAY.left)}` : ''}`,
    };
  },
  codeCall(sum) {
    const { needs } = this.s;
    sum.me++;
    needs.energy = Math.max(1, needs.energy - this.b.programs.callEnergy);
    return { kind: 'me', says: this.vary('code.called', PEOPLE_SAY.called) };
  },
  // What everybody hears about it.
  codeEnds(id, R, auto) {
    const { sum } = R,
      s = this.s,
      B = this.b.programs,
      go = 'laptop:python';
    if (sum.angry >= B.postFrom && !s.daily.codePost) {
      s.daily.codePost = 1;
      const from = R.events.filter(e => ['angry', 'left'].includes(e.kind)),
        who = this.pick(from).name;
      R.post = this.feed({
        who,
        text: this.vary('code.post', CODE_POSTS, { app: s.name }),
        likes: Math.round(20 + this.rnd() * 90),
      }).id;
      this.give({ hype: -B.postHype });
    }
    if (!auto) return;
    const kind = sum.angry >= B.tellAngry ? 'angry' : sum.money ? 'paid' : sum.back ? 'back' : '';
    if (R.error)
      this.alert({
        kind: 'startup',
        title: `${PROGRAMS[id].file} stopped`,
        text: `Line ${R.error.line}: ${R.error.help}`,
        go,
        need: true,
      });
    else if (kind === 'angry' || (kind && s.python.newsDay !== this.day)) {
      s.python.newsDay = this.day;
      this.alert({
        kind: 'startup',
        title: PROGRAMS[id].file,
        text: this.vary(`code.news.${kind}`, CODE_NEWS[kind], {
          n: kind === 'angry' ? sum.angry : sum.back,
          asked: sum.asked,
          money: money(sum.money),
        }),
        go,
        once: true,
      });
    }
  },
  // It runs every morning from now on, or not any more.
  switchProgram(id) {
    const p = this.program(id);
    if (!p.on && !p.ran) return;
    p.on = !p.on;
  },

  /* ---- every day ---- */
  programsTick() {
    const c = this.s.python;
    if (c.told || this.whyPrograms) return;
    c.told = true;
    this.alert({
      kind: 'startup',
      title: 'Your code can work for you',
      text: 'Some users went quiet. Write a few lines of Python on your laptop, and your code brings them back.',
      go: 'laptop:python',
      need: true,
    });
  },
  // lost: how many left in this night.
  programsNight(lost) {
    const c = this.s.python,
      B = this.b.programs;
    c.away = c.away * B.awayKept + lost;
    c.pays *= B.fades;
    c.helped *= B.fades;
  },
  programsMorning() {
    if (this.whyPrograms) return;
    for (const id of this.programsOn) this.runProgram(id, { auto: true });
  },
  // Your code answers people, so fewer leave. See lossBoost.
  get codeKeeps() {
    return 1 - this.b.programs.keeps * clamp(this.s.python.helped, 0, 1);
  },
  // Something in the save that does not exist any more.
  dropPrograms() {
    const { list, inbox } = this.s.python;
    for (const id of Object.keys(list)) {
      if (!PROGRAMS[id]) delete list[id];
      else list[id].set = { ...PROGRAMS[id].start, ...list[id].set };
    }
    this.s.python.inbox = inbox.filter(x => INBOX[x.n]);
  },
};
