// A company that raises money for you. You sign with one, it writes to funds, some of them come to see you, and the best
// ones make an offer. The words are in raising.js, the numbers under raising in balance.json.
import { RAISERS, ROCKET, FUNDS, NO, VC_QUESTIONS, SUMS, SUM_SAYS, THINKS, RAISING } from '../raising.js';
import { PITCH_QUESTIONS, STARTS } from '../pitch.js';
import { DAY, clamp, money, put } from './common.js';
import { fundBacker } from './backers.js';

const OPEN = 9, // offices, from and to
  SHUT = 18,
  SUNDAY = 6;
// raise: the search that runs now, { k: its number, firm, round, sid: the product, day, start: how the letter begins, calls:
// how many came to see you, mails, burnt, leads, log, meet }. log: { t, text }, what the company told you.
// leads: one for each fund, { id, state, why, text, talk, big, until, offer: { cash, own, half, next, asked } }.
//   state: todo, wrote, no, meet, thinks, offer, checks, or out.
// meet: the visit you are in, { id, at, questions, heard: { worth, said, back } }.
// rounds: the money you raised this way, { round, firm, by, cash, now, fee, own, day, later: { cash, users } or null }.
// raiser: k: the last number, asked: the companies you asked about, burnt: your name was in too many emails, hello: they
// wrote to you, last: how the last search ended, party: the round that you did not celebrate yet, counted from 1.
export const fields = () => ({
  raise: null,
  rounds: [],
  raiser: { k: 0, asked: [], burnt: false, hello: false, last: null, party: 0 },
});

export const rules = {
  /* ---- before you sign ---- */
  // The next round that nobody gave you yet.
  get nextRound() {
    return this.b.raising.rounds[this.s.rounds.length];
  },
  whyRaise(firm) {
    const s = this.s,
      B = this.b.raising,
      F = B.firms[firm],
      r = this.nextRound;
    if (s.raise) return `You already work with ${RAISERS[s.raise.firm].name}`;
    if (!this.launched || !s.idea) return 'Build something first';
    if (!r) return 'You raised every round';
    if (this.whyNewMoney()) return this.whyNewMoney();
    if (s.rounds.length >= F.rounds) return 'They only do first rounds';
    if (F.needs && s.users < Math.max(F.needs, r.minUsers))
      return `From ${Math.max(F.needs, r.minUsers).toLocaleString('en')} users`;
    if (s.own - r.own < B.keep) return 'You own too little of your company to give more away';
    return s.cash < F.fee ? `You need ${money(F.fee)}` : '';
  },
  askRef(firm) {
    if (!this.s.raiser.asked.includes(firm)) this.s.raiser.asked.push(firm);
  },
  // Your numbers, as an investor sees them.
  raiseFacts(round) {
    const B = this.b.raising,
      { good, cash } = B.rounds[round];
    return { ...this.pitchFacts(), goodPaying: Math.ceil(good * B.goodPayingShare), ask: money(cash) };
  },
  // How strong you are for a round, from 0 to 1, and what is weakest. start: how the letter begins, see STARTS.
  raiseStrength(round, start) {
    const B = this.b.raising,
      f = this.raiseFacts(round),
      parts = {
        users: clamp(f.users / B.rounds[round].good, 0, 1),
        paying: clamp(f.paying / f.goodPaying, 0, 1),
        bugs: clamp(1 - f.bugs / B.bugsZeroAt, 0, 1),
        story: STARTS.find(x => x.id === start).worth(f) / 2,
      },
      missing = k => (1 - parts[k]) * B.strength[k],
      // what your last monthly report and the investors that you have add or take away
      books = this.booksWeight + (this.s.backers.length ? ((this.backersMood - 50) / 50) * this.b.backers.weight : 0),
      worst = Object.keys(parts).sort((a, b) => missing(b) - missing(a))[0];
    return {
      all: clamp(
        Object.keys(parts).reduce((a, k) => a + parts[k] * B.strength[k], books),
        0,
        1,
      ),
      weak: -books > missing(worst) ? 'books' : missing(worst) > 0.08 ? worst : 'luck',
    };
  },
  // The product that they show to the funds is the one in front on the day you sign.
  forRaise(fn) {
    return this.inside(this.s.raise.sid, fn);
  },
  signRaise(firm, start) {
    const s = this.s,
      B = this.b.raising,
      F = B.firms[firm];
    if (this.whyRaise(firm) || !STARTS.some(x => x.id === start)) return false;
    this.book(-F.fee, 'raise', RAISERS[firm].name);
    const funds = Object.keys(FUNDS)
      .sort(() => this.rnd() - 0.5)
      .slice(0, F.funds);
    s.raise = {
      ...{ k: ++s.raiser.k, firm, round: s.rounds.length, sid: s.sid, day: this.day, start },
      ...{ calls: 0, mails: 0, burnt: s.raiser.burnt, meet: null, log: [] },
      leads: funds.map(id => ({ id, state: 'todo' })),
    };
    s.raiser.last = null;
    this.raiseSays(this.vary(`raise.begins.${firm}`, RAISERS[firm].begins));
    if (firm === 'rocket') this.soon(B.rocketTurn / 4, 'rocketTurn', s.raise.k);
    else this.raiseSoon(B.first, 'raiseTurn', { k: s.raise.k });
    return true;
  },

  /* ---- the search ---- */
  // One of the lines in RAISING.
  raiseLine(key, words) {
    return this.vary(`raise.${key}`, RAISING[key], words);
  },
  raiseSays(text) {
    this.s.raise.log.push({ t: Math.floor(this.s.t), text });
  },
  raiseAlert(title, text, need = false) {
    this.alert({ kind: 'startup', title, text, go: 'app:funding', need });
  },
  // Later, but only while offices are open.
  raiseSoon(minutes, rule, data) {
    let t = this.s.t + minutes;
    const hour = () => (t % DAY) / 60;
    if (hour() >= SHUT) t += DAY;
    if (hour() < OPEN || hour() >= SHUT) t = Math.floor(t / DAY) * DAY + OPEN * 60 + this.rnd() * 120;
    if (Math.floor(t / DAY) % 7 === SUNDAY) t += DAY;
    this.soon(t - this.s.t, rule, data);
  },
  // The fund that a rule for later is about, or nothing when that search is over or something else happened to the fund.
  leadOf({ k, id }, state) {
    const r = this.s.raise;
    return r?.k === k ? r.leads.find(l => l.id === id && l.state === state) : undefined;
  },
  raiseTurn({ k }) {
    const r = this.s.raise,
      B = this.b.raising;
    if (r?.k !== k) return;
    const next = r.leads.filter(l => l.state === 'todo').slice(0, B.atOnce);
    if (!next.length) return;
    for (const l of next) {
      l.state = 'wrote';
      this.raiseSoon(this.between(B.reply), 'raiseReply', { k, id: l.id });
    }
    this.raiseSays(this.raiseLine('wrote', { fund: next.map(l => FUNDS[l.id].name).join(' and ') }));
    if (r.leads.some(l => l.state === 'todo')) this.raiseSoon(this.between(B.turn), 'raiseTurn', { k });
  },
  saysNo(l, why) {
    Object.assign(l, { state: 'no', why, text: this.forRaise(() => this.vary(`vc.no.${why}`, NO[why])) });
  },
  raiseReply(at) {
    const l = this.leadOf(at, 'wrote'),
      r = this.s.raise,
      B = this.b.raising;
    if (!l) return;
    const { all, weak } = this.forRaise(() => this.raiseStrength(r.round, r.start)),
      { name, who, likes } = FUNDS[l.id],
      p = B.firms[r.firm].door * (0.35 + all) * (r.burnt ? B.burnt : 1) + (likes === r.start ? B.likes : 0);
    if (this.rnd() >= p) this.saysNo(l, weak);
    else if (r.calls >= B.meetMost) this.saysNo(l, 'full');
    else {
      r.calls++;
      l.state = 'meet';
      l.until = this.s.t + B.meetDays * DAY;
      this.soon(B.meetDays * DAY, 'meetMissed', at);
      this.raiseAlert(RAISERS[r.firm].name, this.raiseLine('meet', { who, fund: name }), true);
      this.raiseSays(this.raiseLine('wants', { fund: name }));
    }
    this.raiseOver();
  },
  meetMissed(at) {
    const l = this.leadOf(at, 'meet');
    if (!l) return;
    if (this.s.raise.meet?.id === l.id) return; // you talk to them right now
    this.saysNo(l, 'missed');
    this.raiseOver();
  },

  /* ---- an investor comes to see you ---- */
  whyMeet() {
    const [from, to] = this.b.raising.meetHours,
      hour = this.minuteOfDay / 60,
      now = this.s.queue[0];
    if (this.whyWorkOn() || (now?.on && ['class', 'shift', 'sleep', 'collapse', 'site'].includes(now.id)))
      return 'Finish what you do now first';
    return hour < from || hour >= to ? `Between ${from}:00 and ${to}:00` : '';
  },
  // One question about your numbers, and two that only a fund asks. The last one can be a sum.
  startMeet(id) {
    const r = this.s.raise,
      B = this.b.raising,
      l = r?.leads.find(l => l.id === id && l.state === 'meet');
    if (!l || r.meet || this.whyMeet()) return false;
    r.meet = this.forRaise(() => {
      const f = this.raiseFacts(r.round),
        used = r.leads.flatMap(l => l.asked || []),
        from = (list, n) =>
          list
            .filter(q => !q.when || q.when(f))
            .sort(() => this.rnd() - 0.5)
            .sort((a, b) => used.includes(a.id) - used.includes(b.id))
            .slice(0, n),
        next = () => VC_QUESTIONS[this.nextLine('vc.ask', VC_QUESTIONS, f)],
        [number] = from(
          PITCH_QUESTIONS.filter(q => q.number),
          1,
        ),
        questions = [number, next()].map(q => this.writeQuestion(q, f));
      questions.push(this.rnd() < B.sums ? this.writeSum() : this.writeQuestion(next(), f));
      l.asked = questions.map(q => q.id);
      return { id, at: 0, questions, heard: [] };
    });
    return true;
  },
  // A sum with other numbers each time. A wrong answer is a mistake here, and not a number that you made bigger.
  writeSum() {
    const q = SUMS[this.nextLine('vc.sum', SUMS)],
      x = q.roll((from, to, step) => from + step * Math.floor(this.rnd() * ((to - from) / step + 1))),
      right = Math.round(q.sum(x)),
      wrong = this.shuffled([0.1, 0.5, 0.8, 1.25, 2, 10].map(k => Math.round(right * k))).filter(
        n => n > 0 && n !== right,
      ),
      show = n => (q.cash ? money(n) : n.toLocaleString('en')),
      words = Object.entries({ ...x, ...q.more?.(x) }).map(([k, n]) => [k, n.toLocaleString('en')]);
    return {
      ...{ id: `sum-${q.id}`, ask: put(q.ask, Object.fromEntries(words)) },
      answers: this.shuffled([right, ...new Set(wrong)].slice(0, 3)).map(n => ({
        say: show(n),
        worth: n === right ? 2 : 0,
        back: n === right ? this.vary('sum.right', SUM_SAYS.right) : this.vary('sum.wrong', SUM_SAYS.wrong),
      })),
    };
  },
  answerMeet(i) {
    const m = this.s.raise?.meet,
      a = m?.questions[m.at]?.answers[i];
    if (!a || m.heard.length > m.at) return;
    m.heard.push({ worth: a.worth, said: a.say, back: a.back });
  },
  nextMeet() {
    const r = this.s.raise,
      m = r?.meet;
    if (!m || m.heard.length <= m.at || ++m.at < m.questions.length) return;
    const l = r.leads.find(l => l.id === m.id),
      B = this.b.raising,
      { all } = this.forRaise(() => this.raiseStrength(r.round, r.start));
    l.talk = m.heard.reduce((a, h) => a + Math.max(0, h.worth), 0) / (2 * m.questions.length);
    l.big = m.heard.some(h => h.worth < 0); // a number that was bigger than the real one
    l.state = 'thinks';
    // It is decided now, so that waiting or a reload does not change it.
    l.yes = this.rnd() < B.offer.base + B.offer.talk * l.talk + B.offer.strength * all;
    m.bye = this.vary('vc.thinks', THINKS);
    this.raiseSoon(this.between(B.think), 'raiseDecides', { k: r.k, id: l.id });
  },
  endMeet() {
    const r = this.s.raise;
    if (!r?.meet?.bye) return;
    r.meet = null;
    this.give({ company: 6, energy: -4 });
    this.step(this.b.raising.meetMinutes);
  },

  /* ---- the offers ---- */
  raiseDecides(at) {
    const l = this.leadOf(at, 'thinks'),
      r = this.s.raise,
      B = this.b.raising;
    if (!l) return;
    const others = r.leads.filter(x => x.state === 'offer').length,
      fund = FUNDS[l.id].name,
      { all, weak } = this.forRaise(() => this.raiseStrength(r.round, r.start));
    if (!l.yes && !(others && this.rnd() < B.offer.others)) this.saysNo(l, l.talk < 0.6 ? 'talk' : weak);
    else {
      const R = B.rounds[r.round],
        good = (l.talk + all) / 2,
        mix = ([a, b]) => a + (b - a) * good,
        step = R.cash / 50;
      l.offer = {
        cash: Math.round((R.cash * mix(B.cash)) / step) * step,
        own: Math.round(R.own * mix(B.own)),
        half: this.rnd() < B.offer.half,
        // The users for the second half are always more than you have today.
        next: Math.max(R.next, Math.ceil((this.allUsers * B.offer.grow) / 100) * 100),
      };
      this.offerOpens(l);
      this.raiseAlert(
        RAISERS[r.firm].name,
        this.raiseLine('offer', { fund, ...l.offer, cash: money(l.offer.cash) }),
        true,
      );
      this.raiseSays(`${fund} made an offer.${others ? '' : ` ${this.raiseLine('hurry')}`}`);
    }
    this.raiseOver();
  },
  offerOpens(l) {
    const { days } = this.b.raising.offer;
    l.state = 'offer';
    l.until = this.s.t + days * DAY;
    this.soon(days * DAY, 'raiseOfferEnds', { k: this.s.raise.k, id: l.id });
  },
  raiseOfferEnds(at) {
    const l = this.leadOf(at, 'offer');
    if (!l || this.s.t < l.until - 1) return;
    this.saysNo(l, 'slow');
    this.raiseOver();
  },
  // The company asks for a better offer, once for each fund. Another offer on the table helps.
  pushChance(id) {
    const P = this.b.raising.push;
    return P.chance + (this.s.raise.leads.some(l => l.state === 'offer' && l.id !== id) ? P.others : 0);
  },
  pushOffer(id) {
    const l = this.s.raise?.leads.find(l => l.id === id && l.state === 'offer'),
      P = this.b.raising.push;
    if (!l || l.offer.asked) return;
    const good = this.rnd() < this.pushChance(id);
    l.offer.asked = true;
    if (good) l.offer.own = Math.max(1, Math.round(l.offer.own * P.own));
    else l.offer.cash = Math.round((l.offer.cash * P.cash) / 1000) * 1000;
    this.raiseSays(this.raiseLine(good ? 'pushYes' : 'pushNo'));
    return good;
  },
  sayNoTo(id) {
    const l = this.s.raise?.leads.find(l => l.id === id && l.state === 'offer');
    if (!l) return;
    l.state = 'out';
    l.text = 'You said no.';
    this.raiseOver();
  },
  // You choose one. The others are out, and the fund looks at everything before it pays.
  acceptRaise(id) {
    const r = this.s.raise,
      l = r?.leads.find(l => l.id === id && l.state === 'offer');
    if (!l) return;
    for (const x of r.leads)
      if (x !== l && !['no', 'out'].includes(x.state))
        Object.assign(x, { state: 'out', text: this.vary('vc.no.taken', NO.taken) });
    l.state = 'checks';
    this.raiseSays(this.raiseLine('checks'));
    this.raiseSoon(this.between(this.b.raising.check), 'raiseSigned', { k: r.k, id });
  },
  raiseSigned(at) {
    const s = this.s,
      r = s.raise,
      l = this.leadOf(at, 'checks'),
      B = this.b.raising;
    if (!l) return;
    const fund = FUNDS[l.id],
      o = l.offer;
    // They found out that you made a number bigger. You may still say no.
    if (l.big) {
      l.big = false;
      l.found = true;
      o.cash = Math.round((o.cash * B.found) / 1000) * 1000;
      this.offerOpens(l);
      const found = this.raiseLine('found');
      this.raiseSays(`${fund.name}: ${found}`);
      return this.raiseAlert(fund.name, found, true);
    }
    const now = o.half ? o.cash / 2 : o.cash,
      fee = this.raiseFee(r.firm, now);
    s.own = Math.max(1, s.own - o.own);
    s.rounds.push({
      ...{ round: r.round, firm: r.firm, by: l.id, cash: o.cash, now, fee, own: o.own, day: this.day },
      later: o.half ? { cash: o.cash - now, users: o.next } : null,
    });
    this.newBacker(fundBacker({ by: l.id, cash: now, own: o.own }));
    this.raisePays(r.firm, l.id, now);
    s.raiser.party = s.rounds.length;
    s.raiser.last = null;
    const name = this.forRaise(() => s.name);
    s.raise = null;
    this.give(B.after);
    this.feed({
      who: fund.name,
      job: `Invests from ${fund.from}`,
      text: this.raiseLine('signed', { name }),
      raised: { cash: o.cash, from: fund.name, for: name },
      likes: 900 + Math.round(this.rnd() * 2500),
    });
    s.staff.slice(0, 3).forEach((p, i) => this.sayLater(p, this.raiseLine('team'), 10 + i * 12));
    if (s.school) this.soon(B.mumAfter, 'mumHearsOfRound');
  },
  raiseFee(firm, cash) {
    return Math.round((cash * this.b.raising.firms[firm].cut) / 100);
  },
  raisePays(firm, fund, cash) {
    this.book(cash, 'investor', FUNDS[fund].name);
    this.book(-this.raiseFee(firm, cash), 'raise', RAISERS[firm].name);
  },
  mumHearsOfRound() {
    this.tell('mum', this.raiseLine('mum'));
  },

  /* ---- the end of a search ---- */
  // Nobody is left who could still say yes.
  raiseOver() {
    const r = this.s.raise;
    if (r && !r.leads.some(l => !['no', 'out'].includes(l.state))) this.endRaise('none');
  },
  endRaise(how) {
    const s = this.s,
      r = s.raise;
    if (!r) return;
    const count = {};
    for (const { why } of r.leads) if (why) count[why] = (count[why] || 0) + 1;
    s.raiser.last = {
      ...{ how, firm: r.firm, day: this.day, mails: r.mails, funds: r.leads.length },
      weak: Object.keys(count).sort((a, b) => count[b] - count[a]),
    };
    s.raise = null;
    if (how === 'none') this.raiseAlert(RAISERS[r.firm].name, this.raiseLine('none'), true);
  },
  rocketTurn(k) {
    const r = this.s.raise,
      B = this.b.raising;
    if (r?.k !== k) return;
    const i = r.log.length - 1,
      list = ROCKET.updates[i];
    if (list) {
      const text = this.vary(`raise.rocket.${i}`, list);
      r.mails = [1200, 3100, 5000][i];
      this.raiseSays(text);
      this.raiseAlert(RAISERS.rocket.name, text);
      return this.soon(B.rocketTurn, 'rocketTurn', k);
    }
    this.s.raiser.burnt = true;
    this.endRaise('gone');
    this.askRef('rocket'); // after that you know them
    this.give(B.rocketGone);
    this.raiseAlert(RAISERS.rocket.name, ROCKET.gone, true);
  },

  /* ---- every morning ---- */
  raisingMorning() {
    const s = this.s,
      B = this.b.raising,
      users = this.allUsers;
    for (const x of s.rounds)
      if (x.later && users >= x.later.users) {
        const { cash } = x.later,
          fund = FUNDS[x.by].name;
        x.later = null;
        this.raisePays(x.firm, x.by, cash);
        this.raiseAlert(
          fund,
          this.raiseLine('second', { fund, users: Math.floor(users).toLocaleString('en'), cash: money(cash) }),
          true,
        );
      }
    if (!s.raiser.hello && this.launched && s.idea && users >= B.helloFrom) {
      s.raiser.hello = true;
      this.raiseAlert(RAISING.hello.title, RAISING.hello.text, true);
    }
  },
  // What waits for you: people who want to see you, and offers.
  get raiseWaits() {
    return this.s.raise?.leads.filter(l => l.state === 'meet' || l.state === 'offer').length || 0;
  },
  // Something in the save may not exist any more.
  dropRaise() {
    const s = this.s,
      known = r => RAISERS[r.firm] && this.b.raising.firms[r.firm];
    if (s.raise && !(known(s.raise) && s.raise.leads.every(l => FUNDS[l.id]))) s.raise = null;
    if (s.raiser.last && !known(s.raiser.last)) s.raiser.last = null;
    s.rounds = s.rounds.filter(r => known(r) && FUNDS[r.by]);
    s.raiser.party = Math.min(s.raiser.party, s.rounds.length);
  },
};
