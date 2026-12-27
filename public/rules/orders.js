// The orders that you give Naya, your social media manager. You write to her, she turns it into jobs, does them one after
// another before her normal work, and tells you what came out. The words are in orders.js, the numbers in balance.json.
import { MANAGER } from '../manager.js';
import { BUILDERS, INVESTORS_ONLINE, OPENING } from '../builders.js';
import { FIRST_NAMES } from '../story.js';
import { GIVEN_NAMES, LAST_NAMES, MADE } from '../world-people.js';
import { YES, NO } from '../secretary.js';
import * as W from '../orders.js';
import { clamp, money, plain } from './common.js';

const { JOBS, NAYA_SAYS: SAYS } = W;
const names = list => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

// chat, new: as with Colette, and a line can have go, a page to open. jobs: { k, kind, in: the product, n: how much she did,
// who: whom she wrote to, waits: answers that did not come yet, yes: who said yes, users, done, from: the first day, daily }.
// offers: private investors who said yes, { name, cash, own, until }. daily: the jobs of every morning, { kind, in }.
// next: when she does the next thing. day: how often she did something today. angel: the last private investor, { n, users }.
export const fields = () => ({
  orders: { chat: [], new: 0, jobs: [], k: 0, offers: [], daily: [], next: 0, day: { day: 0 }, angel: null },
});

export const rules = {
  /* ---- the chat ---- */
  nayaSays(text, { loud = false, go = '' } = {}) {
    this.nayaLine({ text, ...(loud && { loud: 1 }), ...(go && { go }) });
    this.s.orders.new++;
  },
  // One of her lines, see NAYA_SAYS.
  nayaLines(key, more) {
    return this.vary(`naya.says.${key}`, SAYS[key], more);
  },
  nayaLine(m) {
    const { chat } = this.s.orders;
    chat.push({ t: Math.floor(this.s.t), ...m });
    if (chat.length > this.b.orders.keep) chat.shift();
  },
  // The offers of private investors that wait for you, as buttons. Only you can sign.
  get nayaChoices() {
    const { offers } = this.s.orders;
    if (!this.manager || !offers.length) return [];
    return [
      ...offers.map(o => ({
        label: `Take ${money(o.cash)} from ${o.name}`,
        hint: `They get ${o.own}% of the company. ${this.dealMeans(o.own)}`,
        why: this.s.own - o.own < this.b.orders.angel.keep ? 'You own too little' : '',
        act: () => this.takeAngel(o),
      })),
      {
        label: 'No, thank you',
        hint: 'You keep everything',
        why: '',
        act: () => ((this.s.orders.offers = []), this.nayaLines('no')),
      },
    ];
  },
  nayaAnswer(i) {
    const c = this.nayaChoices[i];
    if (!c || c.why) return;
    this.nayaLine({ me: 1, text: c.label });
    this.nayaSays(c.act());
  },
  nayaOrder(typed) {
    const text = String(typed).trim().slice(0, 200);
    if (!text || !this.manager) return;
    this.nayaLine({ me: 1, text });
    const t = plain(text),
      choices = this.nayaChoices,
      { offers } = this.s.orders,
      named = offers.findIndex(o => t.split(/\W+/).includes(plain(o.name).split(' ')[0])),
      i = !choices.length
        ? -1
        : NO.test(t)
          ? choices.length - 1
          : YES.test(t) || /^(take|accept)\b/.test(t)
            ? offers.length === 1
              ? 0
              : named
            : -1;
    if (i >= 0) return this.nayaSays(choices[i].why ? `Not possible. ${choices[i].why}.` : choices[i].act());
    if ((YES.test(t) || NO.test(t)) && t.length < 14)
      return this.nayaSays(offers.length ? 'Which one? Tell me the name.' : this.nayaLines('nothing'));
    const said = this.inside(this.productIn(t), () => this.understands(t, text));
    this.nayaSays(...[said].flat());
  },
  // What she says to it: the text, or [text, { go }].
  understands(t, text) {
    const post = this.wordsToPost(text);
    if (post) return this.takesJobs([['post', { text: post }]], t);
    if (W.STOP.test(t)) return this.stopsJobs(this.jobsIn(t));
    if (W.REPORT.test(t)) return this.nayaReport();
    if (W.TALK[0][0].test(t)) return this.nayaTalk(0);
    const people = this.peopleIn(t),
      kinds = people.length ? people.map(who => ['person', { name: who }]) : this.jobsIn(t).map(k => [k, {}]);
    if (kinds.length) return this.takesJobs(kinds, t);
    const talk = W.TALK.findIndex(([x]) => x.test(t));
    return talk < 0 ? this.nayaLines('lost') : this.nayaTalk(talk);
  },
  nayaTalk(i) {
    const [, says, go] = W.TALK[i];
    return [this.vary(`naya.talk.${i}`, [says].flat(), { fans: this.s.fans.toLocaleString('en') }), { go }];
  },
  // The words that you want to see in a post, or ''.
  wordsToPost(text) {
    for (const x of W.OWN_WORDS) if (x.test(text)) return text.match(x)[1];
    const about = text.match(W.ABOUT)?.[1].replace(/[.!?]+$/, '');
    return about ? this.vary('naya.about', W.ABOUT_POSTS, { x: about.replace(/\bmy\b/gi, 'our') }) : '';
  },
  // The jobs that are in your words, in the order of JOBS.
  jobsIn(t) {
    if (W.ALL.test(t)) return Object.keys(JOBS);
    const found = new Set(W.GROW.test(t) ? ['users', 'others', 'post'] : []),
      // "their posts" is about other people, and not a post for you
      rest = t.replace(new RegExp(JOBS.others[2], 'g'), () => (found.add('others'), ' '));
    for (const k in JOBS) if (JOBS[k][2].test(rest)) found.add(k);
    // "Answer everything", "reply to them"
    if (/\b(answer|reply|respond)\b/.test(t) && !/\bcomment/.test(t) && !found.has('messages')) found.add('messages');
    return Object.keys(JOBS).filter(k => found.has(k));
  },
  // Investors, builders and strangers from Social whose name you wrote.
  peopleIn(t) {
    const words = t.split(/\W+/),
      known = Object.values({ ...INVESTORS_ONLINE, ...BUILDERS }).map(x => x.name),
      feed = this.s.feed
        .flatMap(p => [p.who, ...p.comments.map(c => c.who)])
        .filter(n => FIRST_NAMES.includes(n) && !known.some(k => k.startsWith(`${n} `)));
    return [...new Set([...known, ...feed])].filter(n => {
      const parts = plain(n).split(' ');
      return words.includes(parts[0] === 'dr' ? parts[1] : parts[0]);
    });
  },

  /* ---- from your words to jobs ---- */
  canDoJob(kind) {
    return !(JOBS[kind]?.[3] || kind === 'person') || (this.launched && !!this.idea);
  },
  // list: [kind, more]. Returns what she says.
  takesJobs(list, t) {
    const O = this.s.orders,
      M = this.s.manager,
      ok = list.filter(([kind]) => this.canDoJob(kind)),
      daily = W.DAILY.test(t) ? ok.map(([kind]) => kind).filter(kind => kind !== 'person') : [];
    if (!ok.length) return this.nayaLines('notOut');
    // With many jobs at once she only talks about those where something happened.
    for (const [kind, more] of ok) this.addJob(kind, { ...more, ...(ok.length > 3 && { quiet: 1 }) });
    for (const kind of daily)
      if (!O.daily.some(x => x.kind === kind && x.in === this.s.sid)) O.daily.push({ kind, in: this.s.sid });
    if (W.ALL.test(t)) M.off = [];
    else if (W.AGAIN.test(t)) M.off = M.off.filter(skill => !ok.some(([kind]) => JOBS[kind]?.[1] === skill));
    const does = names(ok.map(([kind, more]) => more.name || (more.text ? 'your post' : JOBS[kind][0]))),
      late = ok.some(([kind]) => kind === 'post') && this.s.today.post;
    return [
      this.nayaLines(this.isHere(this.manager) ? 'onIt' : 'onItLater', { does, start: this.nayaStarts }),
      daily.length && 'And from now on every day. Say “stop” when it is enough.',
      late && 'You posted today already, so my post comes tomorrow.',
      ok.length < list.length && 'For the rest I need a product that people can use. Build the first version.',
    ]
      .filter(Boolean)
      .join(' ');
  },
  get nayaStarts() {
    const { fromHour } = this.b.staff,
      today = !this.restDay() && this.manager.off !== this.day && this.minuteOfDay < fromHour * 60;
    return `${today ? 'today' : this.nextWorkday} at ${fromHour}:00`;
  },
  addJob(kind, more = {}) {
    const { jobs } = this.s.orders,
      sid = this.s.sid;
    if (jobs.some(j => !j.done && j.kind === kind && j.in === sid && j.name === more.name && !more.text)) return;
    const from = kind === 'post' && this.s.today.post ? this.day + 1 : this.day;
    jobs.push({ k: ++this.s.orders.k, kind, in: sid, n: 0, who: [], waits: 0, yes: [], users: 0, from, ...more });
  },
  stopsJobs(kinds) {
    const O = this.s.orders,
      M = this.s.manager,
      all = !kinds.length || kinds.length === Object.keys(JOBS).length,
      hit = x => all || kinds.includes(x.kind);
    O.daily = O.daily.filter(x => !hit(x));
    // Answers that are on the way still come.
    for (const j of O.jobs) if (hit(j)) j.done = 1;
    O.jobs = O.jobs.filter(j => !j.done || j.waits);
    if (all) return this.nayaLines('stopped');
    M.off = [...new Set([...M.off, ...kinds.map(k => JOBS[k][1])])];
    return `Okay, no more: ${names(kinds.map(k => JOBS[k][0]))}. Tell me “start again” with the same words when you want it back.`;
  },
  nayaReport() {
    const O = this.s.orders,
      done = this.s.manager.log.filter(x => Math.floor(x.t / 1440) + 1 === this.day),
      came = done.reduce((a, x) => a + x.n, 0),
      now = O.jobs.filter(j => !j.done).map(j => j.name || JOBS[j.kind][0]),
      waits = O.jobs.reduce((a, j) => a + j.waits, 0),
      letters = Object.entries(this.s.net.letters).filter(([id]) => INVESTORS_ONLINE[id]),
      reads = letters.filter(([, l]) => l.state === 'wait').map(([id]) => INVESTORS_ONLINE[id].name),
      offers = [
        ...letters.filter(([, l]) => l.state === 'offer').map(([id]) => INVESTORS_ONLINE[id].name),
        ...O.offers.map(o => o.name),
      ],
      daily = [...new Set(O.daily.map(x => JOBS[x.kind][0]))];
    return [
      [
        `Today I did ${many(done.length, 'thing')}, and ${came ? many(came, 'person', 'people') : 'nobody'} joined through me.`,
        now.length && `• Working on: ${names(now)}`,
        waits && `• ${many(waits, 'answer')} on the way`,
        reads.length && `• Reading my message: ${names(reads)}`,
        offers.length && `• Offers you money: ${names(offers)}. Only you can sign`,
        daily.length && `• Every day: ${names(daily)}`,
      ]
        .filter(Boolean)
        .join('\n'),
      { go: 'social:manager' },
    ];
  },

  /* ---- she works on it ---- */
  // Every step of the clock while she is at work. True while an order keeps her busy.
  ordersTick(p) {
    const s = this.s,
      O = s.orders;
    if (O.day.day !== this.day) {
      O.day = { day: this.day };
      for (const x of O.daily) if (this.isProduct(x.in)) this.inside(x.in, () => this.addJob(x.kind, { daily: 1 }));
    }
    O.jobs = O.jobs.filter(j => this.isProduct(j.in));
    if (O.offers.some(o => o.until < this.day)) {
      O.offers = O.offers.filter(o => o.until >= this.day);
      this.nayaSays(this.nayaLines('gone'));
    }
    const job = O.jobs.find(j => !j.done && j.from <= this.day);
    if (!job) return false;
    if (s.t < O.next) return true;
    O.next = s.t + this.between(this.b.orders.every) / (this.outputOf(p) * this.speedOf(p));
    this.inside(job.in, () => {
      if (this.canDoJob(job.kind) && this[`order_for_${job.kind}`](job)) {
        job.n++;
        this.dayWork(p).handled++;
      } else {
        job.done = 1;
        this.jobEnds(job);
      }
    });
    return true;
  },
  mayOrder(kind) {
    const { day } = this.s.orders;
    if ((day[kind] || 0) >= this.b.orders.perDay[kind]) return false;
    day[kind] = (day[kind] || 0) + 1;
    return true;
  },
  order_for_comments() {
    return this.does_comments();
  },
  order_for_messages() {
    return this.does_messages();
  },
  order_for_others() {
    return this.mayOrder('others') && this.commentsUnder(false);
  },
  order_for_post(job) {
    if (job.n || this.s.today.post) return false;
    const p = job.text ? this.post('story', { text: job.text, via: MANAGER.name }) : this.herPost();
    if (!p) return false;
    job.go = `social:${p.id}`;
    if (job.text) this.managerNotes('posts', `Posted for you: “${p.text}”`, job.go);
    return true;
  },
  order_for_users(job) {
    return this.mayOrder('users') && this.sendsLink(job);
  },
  // The builders you know from Social first, then founders that nobody knows yet.
  order_for_founders(job) {
    const id = this.openBuilders.find(id => !job.who.includes(BUILDERS[id].name) && this.writesBuilder(id, job));
    if (id) return true;
    if (!this.mayOrder('founders')) return false;
    const F = this.b.orders.founder,
      name = this.newName(),
      [app] = this.pick(MADE);
    this.writesTo(job, name, 'founder', this.rnd() < clamp(F.yes - F.perBug * this.s.bugs, 0.05, 1), { app });
    this.managerNotes('network', `Wrote to ${name}, who builds ${app}`, 'social:manager');
    return true;
  },
  order_for_investors(job) {
    const id = Object.keys(INVESTORS_ONLINE).find(id => this.writesInvestor(id, job));
    if (id) return true;
    if (this.whyAngel() || !this.mayOrder('investors')) return false;
    const name = this.newName(),
      worth = Math.max(...Object.keys(OPENING).map(how => this.openingWorth(how)));
    this.writesTo(job, name, 'angel', this.rnd() < this.b.orders.angel.yes[worth]);
    this.managerNotes('network', `Found ${name}, who has some money to invest, and pitched to them`, 'social:manager');
    return true;
  },
  order_for_person(job) {
    if (job.n) return false;
    const by = list => Object.keys(list).find(id => list[id].name === job.name),
      investor = by(INVESTORS_ONLINE),
      builder = by(BUILDERS);
    if (investor) return this.writesInvestor(investor, job) || ((job.why = this.whyWrite(investor, true)), false);
    if (builder) return this.writesBuilder(builder, job) || ((job.why = this.whyShow(builder)), false);
    job.why = this.whyReach(job.name);
    return !job.why && this.sendsLink(job, job.name);
  },
  // Writes to an investor from builders.js, with the start that they like best.
  writesInvestor(id, job) {
    if (this.whyWrite(id, true)) return false;
    const likes = how => this.openingWorth(how) * 2 + (INVESTORS_ONLINE[id].likes === how),
      how = Object.keys(OPENING).sort((a, b) => likes(b) - likes(a))[0],
      { name } = INVESTORS_ONLINE[id];
    this.writeInvestor(id, how, true);
    job.who.push(name);
    this.managerNotes('network', `Wrote to ${name}, an investor, about you`, `social:b,${id}`);
    return true;
  },
  writesBuilder(id, job) {
    const { name } = BUILDERS[id],
      show = !this.whyShow(id);
    if (!show && this.whyAdvice(id)) return false;
    const had = this.s.users,
      { good, text } = show ? this.showBuilder(id) : this.askAdvice(id);
    job.users += Math.round(this.s.users - had);
    job.who.push(name);
    if (good) job.yes.push(name);
    job.heard = `${name}: ${text}`;
    this.managerNotes('network', `${show ? 'Showed your app to' : 'Asked for advice:'} ${job.heard}`, `social:b,${id}`);
    return true;
  },
  newName() {
    return `${this.pick(GIVEN_NAMES)} ${this.pick(LAST_NAMES)}`;
  },
  writesTo(job, name, as, yes, more) {
    job.who.push(name);
    job.waits++;
    this.soon(this.between(this.b.orders.answer), 'orderAnswer', { k: job.k, name, as, yes, ...more });
  },

  /* ---- what comes back ---- */
  orderAnswer({ k, name, as, yes, app }) {
    const job = this.s.orders.jobs.find(j => j.k === k);
    if (!job || !this.manager) return;
    let users = 0;
    if (yes && as === 'angel') yes = this.angelOffers(name);
    else if (yes) {
      const F = this.b.orders.founder;
      users = this.signUp(name.split(' ')[0], Math.round(this.between(F.people)), 'mentions');
      this.give({ fans: Math.round(this.between(F.fans)), hype: F.hype });
      const p = this.feed({
        ...{ who: name, job: `Building ${app}`, likes: Math.round(this.between(F.likes)) },
        text: this.varyParts('naya.founder', W.FOUNDER_POSTS),
      });
      job.go = `social:${p.id}`;
      this.managerNotes('network', `${name} wrote about you`, job.go, users);
    }
    this.jobHears(k, name, yes, users);
  },
  // One answer less to wait for.
  jobHears(k, name, yes, users) {
    const job = this.s.orders.jobs.find(j => j.k === k);
    if (!job) return;
    job.waits--;
    job.users += users;
    if (yes) job.yes.push(name);
    if (job.done && !job.waits) this.jobEnds(job);
  },
  // She did all of it, or the last answer came.
  jobEnds(job) {
    const O = this.s.orders,
      wrote = ['investors', 'founders', 'users', 'person'].includes(job.kind);
    if (job.waits) {
      if (!job.daily) this.nayaSays(this.named(this.nayaLines('waits', { who: names(job.who) })));
      return;
    }
    O.jobs = O.jobs.filter(j => j !== job);
    if (!this.manager || (job.daily && !job.yes.length) || (job.quiet && !job.n)) return;
    const text = wrote ? this.answersOf(job) : this.didOf(job);
    this.nayaSays(this.named(text), { loud: wrote && !!job.n && !job.daily, go: job.go });
  },
  didOf({ kind, n }) {
    if (kind === 'post') return this.nayaLines(n ? 'posted' : 'onePost');
    if (kind === 'others') return n ? this.nayaLines('others', { n: many(n, 'post') }) : this.nayaLines('noOthers');
    const what = kind === 'comments' ? 'comment' : 'message';
    return n ? this.nayaLines('answered', { n: many(n, what) }) : this.nayaLines('noAnswers', { x: what });
  },
  answersOf(job) {
    const { kind, who, yes, users, n } = job,
      asked = who.filter(x => Object.values(INVESTORS_ONLINE).some(i => i.name === x)),
      came = users ? ` ${many(users, 'new user')}.` : '';
    if (!n) return kind === 'person' ? `${job.name}: ${(job.why || 'not now').toLowerCase()}.` : this.whyNobody(kind);
    if (job.heard && who.length === 1) return job.heard;
    const reads = asked.length ? `${names(asked)} ${asked.length > 1 ? 'need' : 'needs'} some hours to read it. ` : '';
    if (asked.length === who.length) return `I wrote to ${names(who)}. ${reads}`.trim();
    if (kind === 'investors')
      return `${reads}${yes.length ? `Of the others, ${names(yes)} said yes.` : `The others said no. ${this.pitchTip}`}`;
    return `${yes.length} of ${who.length} said yes${yes.length ? `: ${names(yes)}` : ''}.${came}${
      this.s.bugs > 10 && yes.length * 2 < who.length
        ? ` They talk about bugs. We have ${Math.round(this.s.bugs)}.`
        : ''
    }`;
  },
  whyNobody(kind) {
    if (kind === 'investors') {
      const next = Object.keys(INVESTORS_ONLINE).map(
        id => `• ${INVESTORS_ONLINE[id].name}: ${this.whyWrite(id, true)}`,
      );
      return `I found nobody new to pitch to. ${this.whyAngel() || 'I wrote to enough private investors today'}.\n${next.join('\n')}`;
    }
    return kind === 'founders'
      ? 'I wrote to every founder I could find today. More tomorrow.'
      : 'I sent the link to enough people today. More, and they block us. Again tomorrow.';
  },
  // What would make the next pitch stronger.
  get pitchTip() {
    const f = this.pitchFacts();
    if (f.bugs > 12) return `They saw the bugs, all ${f.bugs}. Fix some, then I try again.`;
    if (f.paying < f.goodPaying)
      return `They ask who pays. ${many(f.paying, 'person pays', 'people pay')} now, ${f.goodPaying} would sound better.`;
    return this.nayaLines('badWeek');
  },
  // An investor from builders.js answered a message that she wrote on your order.
  nayaHears(id, l) {
    if (!l.hers || !this.manager) return;
    const { name } = INVESTORS_ONLINE[id];
    this.nayaSays(
      l.yes
        ? `${name} said yes: ${money(l.offer.cash)} for ${l.offer.own}%. Only you can sign.`
        : `${name} said no: “${l.text}”`,
      { go: `social:b,${id}` },
    );
  },

  /* ---- private investors: people with a little money, whom nobody knows ---- */
  // Why none of them would talk to you now, or ''. After one, the next wants to see that you grew.
  whyAngel() {
    const A = this.b.orders.angel,
      { angel, offers } = this.s.orders,
      needs = Math.max(A.from, angel ? Math.ceil(angel.users * A.growth) : 0);
    if (offers.length) return 'First answer the offer that you have';
    if (this.whyNewMoney()) return this.whyNewMoney();
    if (this.s.own - A.own < A.keep) return 'You own too little of your company to give more away';
    return this.allUsers < needs ? `Private investors want to see ${needs.toLocaleString('en')} users first` : '';
  },
  angelOffers(name) {
    const A = this.b.orders.angel,
      cash = Math.round((this.between(A.cash) + A.perUser * this.s.users) / 5000) * 5000;
    if (this.whyAngel() && !this.s.orders.offers.length) return false;
    this.s.orders.offers.push({ name, cash, own: A.own, until: this.day + A.days });
    this.nayaSays(this.nayaLines('angel', { who: name, cash: money(cash), own: A.own }), { loud: true });
    return true;
  },
  takeAngel({ name, cash, own }) {
    const s = this.s,
      O = s.orders;
    this.book(cash, 'investor', name);
    s.own -= own;
    this.newBacker({ name, cash, own });
    O.angel = { n: (O.angel?.n || 0) + 1, users: Math.floor(this.allUsers) };
    O.offers = [];
    this.feed({
      ...{ who: name, job: 'Private investor', raised: { cash, from: name, for: s.name } },
      ...{ text: this.varyParts('naya.angel', W.ANGEL_POST), likes: 80 + Math.round(this.rnd() * 200) },
    });
    return this.nayaLines('taken', { cash: money(cash), who: name });
  },
};
