// Your product as a business: who pays, who owes you, what they write to you, the price and the features.
import { APPS, PAYERS, PAYER_KIND } from '../apps.js';
import { CUSTOMERS, CIRCLES, FIRST_NAMES } from '../story.js';
import { money } from './common.js';

export const fields = () => ({
  accounts: [],
  price: 'fair',
  shipped: [],
  toShip: 0,
  inbox: [],
  seenAsks: [],
  askedBy: {}, // who asked each question the last time
  strict: 0,
});

export const rules = {
  get app() {
    return APPS[this.s.idea];
  },
  get priceInfo() {
    return this.b.customers.prices[this.s.price];
  },

  /* ---- everybody who uses it ---- */
  // How many features and big projects of one kind you have added. See help in apps.js.
  helps(kind) {
    const count = (list, ready) => list.filter(f => f.help === kind && ready.includes(f.id)).length;
    return count(this.app?.features || [], this.s.shipped) + count(this.bigProjects, this.s.projects);
  },
  // The part of your users who pay, from 0 to 1.
  get payingShare() {
    const C = this.b.customers;
    if (!this.priceInfo.share) return 0;
    return Math.max(
      0.05,
      this.priceInfo.share +
        this.boost('design') +
        this.payButtonShare +
        C.featurePays * this.helps('pay') -
        Math.min(C.bugsHideMax, C.bugsHide * this.s.bugs),
    );
  },
  get paying() {
    return this.launched ? Math.floor(this.s.users * this.payingShare) : 0;
  },
  get payEach() {
    return this.launched
      ? (this.levelInfo.incomePerUserPerDay / this.b.customers.prices.fair.share) *
          this.priceInfo.pays *
          (1 + this.boost('economics'))
      : 0;
  },
  get growthBoost() {
    return this.priceInfo.grow * (1 + this.b.customers.featureGrows * this.helps('grow')) * (1 + this.boost('data'));
  },
  get lossBoost() {
    return (
      this.priceInfo.leave * (1 - this.b.customers.featureKeeps * this.helps('keep')) * (1 - this.boost('security'))
    );
  },

  whyPrice(id) {
    return this.s.price === id ? 'Now' : this.s.today.price ? 'Changed today' : '';
  },
  setPrice(id) {
    if (this.whyPrice(id)) return;
    this.s.price = id;
    this.s.today.price = 1;
  },

  ship(id) {
    const s = this.s,
      f = this.app?.features.find(f => f.id === id);
    if (!f || s.toShip < 1 || s.shipped.includes(id)) return;
    s.toShip--;
    s.shipped.push(id);
    this.on('ship', f);
  },

  /* ---- customers with a name, who get a bill every week ---- */
  get weeklyFee() {
    return this.idea
      ? Math.round(
          (this.idea.pays * this.b.customers.feePart * this.priceInfo.pays * (1 + this.boost('economics'))) / 100,
        ) * 100
      : 0;
  },
  get owed() {
    return this.s.accounts.reduce((a, c) => a + c.owes, 0);
  },
  addAccount(name, circle, kind) {
    const s = this.s,
      C = this.b.customers;
    if (!this.app || s.accounts.length >= C.max || s.accounts.some(a => a.name === name)) return;
    const roll = this.rnd();
    s.accounts.push({
      id: s.nid++,
      name,
      circle,
      kind: kind || (roll < 0.5 ? 'good' : roll < 0.83 ? 'slow' : 'bad'),
      since: this.day,
      due: this.day + 3 + Math.floor(this.rnd() * 5),
      n: 3 + Math.floor(this.rnd() * 20),
      paid: 0,
      missed: 0,
      owes: 0,
      cross: 0,
    });
  },
  // Some of the people who join get a name on your dashboard.
  addAccounts(circle, n) {
    const free = FIRST_NAMES.filter(x => !this.s.accounts.some(a => a.name === x));
    for (let i = 0; i < Math.ceil(n * this.b.customers.namedPart) && free.length; i++)
      this.addAccount(free.splice(Math.floor(this.rnd() * free.length), 1)[0], circle);
  },
  addBuyer(who) {
    this.addAccount(CUSTOMERS[who].name, CUSTOMERS[who].circle, PAYER_KIND[who]);
  },
  // An older save has users but no names yet.
  nameUsers() {
    if (!this.launched || !this.app || this.s.accounts.length) return;
    for (const who of Object.keys(this.s.sold)) this.addBuyer(who);
    for (const circle of Object.keys(CIRCLES)) this.addAccounts(circle, Math.min(4, this.s.people[circle] || 0));
  },
  dropAccount(a) {
    this.s.accounts = this.s.accounts.filter(x => x !== a);
    this.s.users = Math.max(0, this.s.users - 1);
    if (this.s.people[a.circle]) this.s.people[a.circle]--;
  },
  settleAccount(a) {
    const got = a.owes;
    this.book(got, 'bills', a.name);
    Object.assign(a, { owes: 0, missed: 0, paid: a.paid + 1, trusted: false });
    return got;
  },

  whyChase(id) {
    const a = this.s.accounts.find(x => x.id === id);
    return !a ? 'They left' : !a.owes ? 'Nothing to pay' : a.asked === this.day ? 'You asked today' : '';
  },
  // Ask for your money. how: remind, call, wait or cut.
  chase(id, how) {
    if (this.whyChase(id)) return;
    const s = this.s,
      C = this.b.customers,
      a = s.accounts.find(x => x.id === id);
    a.asked = this.day;
    if (how === 'cut') {
      this.dropAccount(a);
      s.strict = Math.min(C.strictMax, s.strict + C.strictStep);
      return { gone: true, text: `${a.name} can no longer use it. The others noticed.` };
    }
    if (how === 'wait') {
      a.trusted = true;
      a.due = this.day + 3;
      return (a.said = this.pick(PAYERS.wait));
    }
    if (how === 'call') s.needs.energy = Math.max(1, s.needs.energy - C.callEnergy);
    if (this.rnd() < C.chase[a.kind] + (how === 'call' ? C.callBonus : 0) + s.strict) {
      const got = this.settleAccount(a);
      this.learnByDoing('accounting');
      this.on('collected', { name: a.name, money: got });
      return (a.said = this.pick(PAYERS.paid));
    }
    if (how === 'call' && ++a.cross >= 2) {
      this.dropAccount(a);
      return { gone: true, text: `${a.name}: "${PAYERS.cross}"` };
    }
    return (a.said = this.pick(PAYERS[a.kind]));
  },

  /* ---- messages from customers ---- */
  answerAsk(k, i) {
    const s = this.s,
      m = s.inbox.find(m => m.k === k),
      c = m && this.app?.asks[m.n]?.choices[i];
    if (!c || m.answer !== undefined || (c.need && s.cash < c.need)) return;
    m.answer = i;
    this.give(c.fx, 'customers', m.who);
  },
  get openAsks() {
    return this.s.inbox.filter(m => m.answer === undefined);
  },

  /* ---- every day ---- */
  customersNight() {
    const s = this.s,
      C = this.b.customers,
      today = this.day - 1,
      late = [];
    if (!this.launched || !this.app) return;
    for (const a of [...s.accounts]) {
      if (today < a.due || !this.weeklyFee) continue;
      const p =
        C.pays[a.kind] +
        s.strict +
        this.boost('accounting') +
        (a.trusted ? C.trusted : 0) +
        C.featureBills * this.helps('bills') -
        (s.price === 'high' ? C.highPrice : 0);
      a.due = today + 7;
      a.owes += this.weeklyFee;
      if (this.rnd() < p) this.settleAccount(a);
      else if (++a.missed >= C.leaveAfter) {
        this.dropAccount(a);
        this.tell('app', this.pick(PAYERS.gone).replace('{name}', a.name).replace('{money}', money(a.owes)));
      } else late.push(a.name);
    }
    if (late.length)
      this.tell(
        'app',
        `${late.length === 1 ? `${late[0]} has` : `${late.length} customers have`} not paid this week. You are owed ${money(this.owed)}.`,
      );
    for (const m of s.inbox)
      if (m.answer === undefined && today - m.day >= C.askWaits) this.give({ people: -C.askLost });
    s.inbox = s.inbox.filter(m => today - m.day < C.askWaits);
  },
  customersMorning() {
    const s = this.s;
    if (
      !this.launched ||
      !this.app ||
      !s.accounts.length ||
      this.openAsks.length > 2 ||
      this.rnd() > this.b.customers.askChance
    )
      return;
    let free = this.app.asks.map((_, n) => n).filter(n => !s.seenAsks.includes(n) && !s.inbox.some(m => m.n === n));
    if (!free.length) s.seenAsks = [];
    free = free.length ? free : this.app.asks.map((_, n) => n).filter(n => !s.inbox.some(m => m.n === n));
    if (!free.length) return;
    const n = this.pick(free);
    s.seenAsks.push(n);
    // Somebody else asks it the next time. The same words from the same person look like an old message.
    const others = s.accounts.filter(a => s.askedBy[n] !== a.name),
      who = this.pick(others.length ? others : s.accounts).name;
    s.askedBy[n] = who;
    const m = { k: s.nid++, n, who, day: this.day };
    s.inbox.push(m);
    this.alert({
      kind: 'startup',
      title: `${who}, a customer`,
      text: this.app.asks[n].text,
      go: 'dash:inbox',
      need: !this.secHandles('customers') && (!this.managerDoes('messages') || this.bestReply(m) < 0),
    });
  },
};
