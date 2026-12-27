// The people who gave you money and own a part of your company. Once a week they come to see you: did you keep your promise,
// where does the money go, and what do you promise next? The more they own, the more they decide. Every deal in the game,
// from whoever it comes, goes through newBacker. The words are in backers.js, the numbers under backers in balance.json.
import * as W from '../backers.js';
import { PROMISES, QUESTIONS, WHY_MISSED } from '../backers.js';
import { REVENUE, SPENT } from '../reports.js';
import { FUNDS } from '../raising.js';
import { JUDGES } from '../pitch.js';
import { INVESTORS } from '../story.js';
import { INVESTORS_ONLINE } from '../builders.js';
import { WEEK, cap, clamp, money, put } from './common.js';

const LIKES = { story: 'users', demo: 'bugs', numbers: 'money' }, // how a fund likes to be told, and what it counts then
  JUDGE_LIKES = { eyenga: 'money', oumarou: 'users', chantal: 'bugs' };

// backers: { name, who: the person, likes: a promise in PROMISES, look: a fund whose look they have, paid, own, day, trust }.
// promise: { kind, size, want, from: how it was then, day: when it began }. meets: the day they come next.
// week: since the last meeting: rev, costs, you (your own life), sales (how many you had made then).
// kept: how many promises you kept. keptNow: one since the last money you took. held: they hold the money since that day.
// review: the meeting you are in, { step, result, ask, answers, heard, offers, bye }.
export const fields = () => ({
  ...{ backers: [], promise: null, meets: 0, kept: 0, keptNow: true, held: 0, review: null },
  week: { rev: 0, costs: 0, you: 0, sales: 0 },
});

export const rules = {
  /* ---- they come in ---- */
  newBacker({ name, who = name, likes = 'users', look = '', cash, own }) {
    const s = this.s,
      B = this.b.backers,
      old = s.backers.find(b => b.name === name);
    s.keptNow = false;
    if (old) {
      old.paid += cash;
      old.own += own;
      return;
    }
    s.backers.push({ name, who, likes, look, paid: cash, own, day: this.day, trust: B.start });
    if (s.backers.length > 1) return;
    s.meets = this.nextMeeting(B.firstAfter);
    this.newWeek();
    s.promise = this.promiseOf(likes, 'fair');
  },
  // How much of the company is theirs, all together, in %.
  get outside() {
    return this.s.backers.reduce((a, b) => a + b.own, 0);
  },
  // The one who speaks for all of them.
  get lead() {
    return [...this.s.backers].sort((a, b) => b.own - a.own)[0];
  },
  // How much they trust you. Who owns more counts more.
  get backersMood() {
    const all = this.outside;
    return all ? this.s.backers.reduce((a, b) => a + b.trust * b.own, 0) / all : this.b.backers.start;
  },
  trustMore(n) {
    for (const b of this.s.backers) b.trust = clamp(b.trust + n);
  },

  /* ---- what it costs you ---- */
  // free, ask, vote or held, see POWER.
  powerAt(own, outside) {
    return this.s.held ? 'held' : own < 50 && outside ? 'vote' : outside >= this.b.backers.askFrom ? 'ask' : 'free';
  },
  get control() {
    return this.powerAt(this.s.own, this.outside);
  },
  // Why they do not let you pay for something big. '' when you can. yours: it is for your own life, and not for the company.
  whyBackers(cost, yours = true) {
    const B = this.b.backers,
      power = this.control,
      need = { free: 0, ask: yours ? B.askTrust : 0, vote: yours ? B.voteTrust : B.askTrust, held: 101 }[power];
    if (!this.s.backers.length || cost < B.bigFrom || this.backersMood >= need) return '';
    return power === 'held'
      ? 'Your investors hold the money. Keep a promise first'
      : 'Your investors say no. They do not trust you enough';
  },
  // Nobody gives you more before you kept a promise.
  whyNewMoney() {
    const s = this.s;
    if (!s.backers.length || s.keptNow) return '';
    return 'Keep one promise to your investors first';
  },
  // What a new deal means, in one or two sentences.
  dealMeans(own) {
    const after = Math.max(1, this.s.own - own),
      power = this.powerAt(after, this.outside + own),
      share = Math.round((this.weekProfit * own) / 100);
    return [
      share > 0
        ? `At today’s numbers, about ${money(share)} of your profit goes to them every week.`
        : `Every week, ${own}% of your profit goes to them.`,
      `You keep ${after}%. ${put(W.POWER[power].join(': '), {})}`,
      'They come every Thursday and look at what you promised.',
    ].join(' ');
  },
  get weekProfit() {
    return Math.max(0, (this.allIncome - this.dailyCosts.pay - this.dailyCosts.servers) * 7);
  },
  // What one of them wants for their part. It is worth more when the company is worth more.
  buyBackPrice(b) {
    const B = this.b.backers,
      paid = (b.paid / b.own) * B.backTimes,
      now = (this.allIncome * B.valueDays) / 100;
    return Math.ceil((Math.max(paid, now) * b.own) / 1000) * 1000;
  },
  whyBuyBack(b) {
    const B = this.b.backers;
    if (this.s.held) return 'They hold the money';
    if (this.day - b.day < B.backAfter) return `They stay for at least ${B.backAfter} days`;
    if (b.trust < B.askTrust) return 'They only sell to somebody they trust';
    return this.s.cash < this.buyBackPrice(b) ? `You need ${money(this.buyBackPrice(b))}` : '';
  },
  buyBack(name) {
    const s = this.s,
      b = s.backers.find(b => b.name === name);
    if (!b || this.whyBuyBack(b)) return false;
    this.book(-this.buyBackPrice(b), 'back', b.name);
    s.own = Math.min(100, s.own + b.own);
    s.backers = s.backers.filter(x => x !== b);
    this.tell(b.who, this.backerSays('sold', W.SOLD, b), false);
    if (!s.backers.length) Object.assign(s, { promise: null, meets: 0, review: null, keptNow: true });
    return true;
  },

  /* ---- a promise ---- */
  get allBugs() {
    return Math.round(this.total(() => this.s.bugs));
  },
  promiseNow(kind) {
    const s = this.s;
    if (kind === 'users') return Math.floor(this.allUsers);
    if (kind === 'bugs') return this.allBugs;
    return Math.round(s.week.rev + Object.values(s.book.sold || {}).reduce((a, n) => a + n, 0));
  },
  // How far you get in a week if you go on like this, times how much you dare.
  promiseOf(kind, size) {
    const B = this.b.backers,
      // The first meeting can be sooner than in a week.
      k = B.dare[size] * (this.s.meets > this.day ? Math.min(1, (this.s.meets - this.day) / 7) : 1),
      round = n => {
        const unit = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1);
        return Math.ceil(n / unit) * unit;
      },
      users = Math.floor(this.allUsers),
      grew = this.total(() => this.s.users - (this.s.history.at(-8)?.[1] ?? this.s.history[0]?.[1] ?? 0)),
      want = {
        users: () => round(users + Math.max(B.leastUsers, users * B.leastPart, grew) * k),
        money: () => round(Math.max(B.leastMoney, this.allIncome * 7) * (0.8 + k / 4)),
        bugs: () => Math.max(3, Math.round(Math.max(8, this.allBugs) * (1.3 - k / 2))),
      }[kind]();
    return { kind, size, want, day: this.day };
  },
  get promiseKept() {
    const p = this.s.promise,
      now = this.promiseNow(p.kind);
    return p.kind === 'bugs' ? now <= p.want : now >= p.want;
  },
  // From 0 to 1.
  get promisePart() {
    const p = this.s.promise,
      now = this.promiseNow(p.kind);
    return clamp(p.kind === 'bugs' ? p.want / Math.max(1, now, p.want) : now / p.want, 0, 1);
  },
  show(kind, n) {
    return kind === 'money' ? money(n) : n.toLocaleString('en');
  },
  promiseText(p = this.s.promise) {
    return put(PROMISES[p.kind][1], { want: this.show(p.kind, p.want) });
  },

  /* ---- the week ---- */
  nextMeeting(after = 1) {
    let day = this.day + after;
    while ((day - 1) % 7 !== this.b.backers.weekday) day++;
    return day;
  },
  newWeek() {
    this.s.week = { rev: 0, costs: 0, you: 0, sales: this.s.sales };
  },
  // How big a part of what you spent was for yourself, and how many days the money lasts.
  get lifePart() {
    const { you, costs } = this.s.week;
    return you / Math.max(1, you + costs);
  },
  get daysLeft() {
    const lost = this.dailyCosts.total - this.allIncome;
    return lost <= 0 ? Infinity : Math.max(0, Math.floor(this.s.cash / lost));
  },
  // Every morning, before the list of yesterday is put away.
  backersMorning() {
    const s = this.s,
      B = this.b.backers;
    if (!s.backers.length) return;
    for (const l of this.bookNow.lines) {
      if (REVENUE.includes(l.id)) s.week.rev += l.n;
      else if (l.n < 0 && !['share', 'back', 'raise'].includes(l.id))
        s.week[SPENT.you[2].includes(l.id) ? 'you' : 'costs'] -= l.n;
    }
    if (this.day > s.meets) return this.nobodyCame();
    if (s.meets - this.day === B.checkBefore) this.backerChecks();
  },
  // In the middle of the week one of them writes.
  backerChecks() {
    const b = this.pick(this.s.backers),
      part = this.promisePart,
      how = this.promiseKept ? 'ahead' : part > 0.8 ? 'close' : 'behind';
    this.tell(b.who, this.backerSays(`check.${how}`, W.CHECKS[how], b), how === 'behind');
  },
  // Their part of the profit of the week.
  paysShare() {
    const { week } = this.s,
      share = Math.round((Math.max(0, week.rev - week.costs) * this.outside) / 100);
    if (share) this.book(-share, 'share', this.lead.who);
    return share;
  },
  nobodyCame() {
    const s = this.s,
      b = this.lead;
    this.paysShare();
    this.trustMore(-this.b.backers.noShow);
    this.tell(b.who, this.backerSays('nobody', W.NOBODY_CAME, b), true);
    this.weekEnds(this.promiseKept);
    s.promise = this.promiseOf(b.likes, 'fair');
  },
  // Words that every line of theirs can use.
  backerSays(key, list, b = this.lead, more = {}) {
    const s = this.s,
      p = s.promise;
    return this.vary(`backers.${key}`, list, {
      ...{ name: s.name, who: b.who, part: b.own, own: Math.round(s.own), cash: money(s.cash), team: s.staff.length },
      ...{ life: money(s.week.you), left: this.daysLeft, bugs: this.allBugs, day: WEEK[this.weekday] },
      ...{ users: Math.floor(this.allUsers).toLocaleString('en') },
      ...(p && {
        want: this.show(p.kind, p.want),
        now: this.show(p.kind, this.promiseNow(p.kind)) + PROMISE_WORD[p.kind],
      }),
      ...more,
    });
  },

  /* ---- the meeting ---- */
  get reviewDay() {
    return this.s.backers.length ? this.s.meets : 0;
  },
  get reviewOpen() {
    const { fromHour, untilHour } = this.b.backers,
      h = this.minuteOfDay / 60;
    return !!this.s.promise && !this.s.review && this.reviewDay === this.day && h >= fromHour && h < untilHour;
  },
  get reviewMust() {
    const others = this.s.backers.length - 1;
    return {
      id: 'review',
      title: `${this.lead.who} is here`,
      text: `${others ? `And ${others} more. Together they` : 'They'} own ${this.outside}% of ${this.s.name}. You promised: ${lower(this.promiseText())}. Now it is ${this.show(this.s.promise.kind, this.promiseNow(this.s.promise.kind))}.`,
      act: 'review',
    };
  },
  whyReview() {
    if (this.reviewOpen) return '';
    return this.reviewDay
      ? `They come ${this.dayName(this.reviewDay)}, ${this.b.backers.fromHour}:00`
      : 'Nobody invested yet';
  },
  startReview() {
    const s = this.s,
      b = this.lead,
      kept = this.promiseKept,
      first = !s.backers.some(x => x.met),
      how = kept ? 'kept' : 'missed';
    if (!this.reviewOpen) return;
    const p = s.promise,
      { profit, share } = { profit: Math.round(s.week.rev - s.week.costs), share: this.paysShare() },
      hard = !kept ? WHY_MISSED : QUESTIONS[this.pick(this.askable())],
      key = kept ? `ask.${Object.keys(QUESTIONS).find(k => QUESTIONS[k] === hard)}` : 'ask.missed';
    s.review = {
      ...{ step: 'ask', kept, who: b.who, look: b.look, change: 0, kind: p.kind },
      ...{ promised: this.promiseText(p), now: this.show(p.kind, this.promiseNow(p.kind)), profit, share },
      hello: `${first ? `${this.backerSays('hello.first', W.HELLO.first)} ` : ''}${this.backerSays(`hello.${how}`, W.HELLO[how])}`,
      ask: this.backerSays(key, hard.ask),
      answers: this.shuffled(hard.answers).map(([say, trust, back, fx]) => ({
        say: this.backerFill(say),
        trust,
        back: this.backerFill(back),
        fx,
      })),
    };
    this.reviewMoves(this.b.backers[how][p.size]);
    s.review.help = this.financeHelps;
    this.reviewMoves(s.review.help);
    for (const x of s.backers) x.met = 1;
  },
  // What is true for you now comes before what anybody could be asked. Not the same one twice in a row.
  askable() {
    const all = Object.keys(QUESTIONS).filter(k => !QUESTIONS[k].when || QUESTIONS[k].when(this)),
      last = this.s.week.asked,
      real = all.filter(k => QUESTIONS[k].when && k !== last),
      list = real.length && (last === 'heart' || this.rnd() < 0.75) ? real : ['heart'];
    return list;
  },
  backerFill(text) {
    return put(text, {
      ...{ name: this.s.name, bugs: this.allBugs, users: Math.floor(this.allUsers).toLocaleString('en') },
    });
  },
  reviewMoves(n) {
    this.trustMore(n);
    this.s.review.change += n;
  },
  answerReview(i) {
    const r = this.s.review,
      a = r?.step === 'ask' && r.answers[i];
    if (!a) return;
    r.step = 'promise';
    r.heard = { said: a.say, back: a.back, trust: a.trust };
    this.reviewMoves(a.trust);
    const { team = 0, ...fx } = a.fx || {};
    for (const p of this.s.staff) p.mood = clamp(p.mood + team);
    this.give(fx);
    const likes = this.lead.likes,
      other = this.pick(Object.keys(PROMISES).filter(k => k !== likes));
    r.offers = [this.promiseOf(other, 'small'), this.promiseOf(likes, 'fair'), this.promiseOf(likes, 'big')];
  },
  makePromise(i) {
    const s = this.s,
      r = s.review,
      p = r?.step === 'promise' && r.offers[i];
    if (!p) return;
    const mood = this.backersMood,
      how = mood >= 65 ? 'good' : mood >= 35 ? 'okay' : 'bad';
    r.bye = this.backerSays(`bye.${how}`, W.BYE[how]);
    r.step = 'end';
    r.mood = Math.round(mood);
    r.next = this.promiseText(p);
    this.weekEnds(r.kept);
    r.held = !!s.held;
    s.promise = p;
  },
  endReview() {
    const r = this.s.review;
    if (r?.step !== 'end') return;
    this.s.review = null;
    this.give({ company: 8, energy: -6 });
    this.step(this.b.backers.minutes);
  },
  // What the promise changes, and then a new week begins.
  weekEnds(kept) {
    const s = this.s,
      B = this.b.backers,
      b = this.lead,
      mood = this.backersMood;
    if (kept) {
      s.kept++;
      s.keptNow = true;
    }
    if (kept && s.held) {
      s.held = 0;
      this.tell(b.who, this.backerSays('freed', W.FREED, b), true);
    } else if (kept && mood >= B.helpsFrom) {
      const [text, fx] = W.HELPS[this.nextLine('backers.helps', W.HELPS)];
      this.give(fx);
      this.tell(b.who, cap(put(text, { name: s.name })), false);
    } else if (!kept && mood < B.doubtsFrom) {
      this.feed({
        ...{ who: b.who, job: `Invested in ${s.name}`, text: this.backerSays('doubts', W.DOUBTS, b) },
        likes: 200 + Math.round(this.rnd() * 900),
      });
      this.give({ hype: -B.doubtsHype });
      if (s.own < 50 && !s.held) {
        s.held = this.day;
        this.tell(b.who, this.backerSays('held', W.HELD, b), true);
      }
    }
    s.meets = this.nextMeeting();
    this.newWeek();
  },

  /* ---- older saves ---- */
  // Until 0.56.0 investors gave money and were never seen again. They remember you.
  upgradeBackers(isNew) {
    const s = this.s,
      I = this.b.network.investors,
      A = this.b.orders.angel,
      list = [];
    if (!isNew || !this.launched) return;
    for (const id of s.deals) {
      const d = this.b.investors.deals.find(d => d.name === id);
      if (d && INVESTORS[id])
        list.push({ name: INVESTORS[id].name, likes: 'money', cash: d.cash, own: d.ownershipGiven });
    }
    for (const r of s.raised) if (JUDGES[r.by]) list.push(judgeBacker(r));
    for (const r of s.rounds) if (FUNDS[r.by]) list.push(fundBacker(r));
    for (const [id, l] of Object.entries(s.net.letters))
      if (l.state === 'in' && INVESTORS_ONLINE[id] && I[id])
        list.push({ name: INVESTORS_ONLINE[id].name, likes: LIKES[INVESTORS_ONLINE[id].likes], ...I[id] });
    const known = [...list.map(x => x.name), ...Object.values(FUNDS).map(f => f.name)],
      angels = s.reports.who.filter(n => !known.includes(n)).slice(0, s.orders.angel?.n || 0);
    for (const name of angels) list.push({ name, cash: A.cash[1], own: A.own });
    for (const x of list) this.newBacker(x);
  },
};
const PROMISE_WORD = { users: ' users', money: '', bugs: ' bugs' };
const lower = t => t[0].toLowerCase() + t.slice(1);
// The investors of Pitch Night and the funds, as backers.
export const judgeBacker = ({ by, cash, own }) => ({ name: JUDGES[by].name, likes: JUDGE_LIKES[by], cash, own });
export const fundBacker = ({ by, cash, own }) => ({
  ...{ name: FUNDS[by].name, who: FUNDS[by].who, likes: LIKES[FUNDS[by].likes], look: by, cash, own },
});
export const onlineBacker = (id, { cash, own }) => ({
  ...{ name: INVESTORS_ONLINE[id].name, likes: LIKES[INVESTORS_ONLINE[id].likes], cash, own },
});
