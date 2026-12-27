// Ferdinand, your finance manager (role "finance" in rules/team.js). He says every Monday if you gain or lose, collects what
// customers owe, warns you early and sits next to you when the investors come. He reads the money book, see rules/book.js.
// His words are in finance.js, the numbers under finance in balance.json.
import { FINANCE, ORDERS, SAYS, ADVICE, NEEDS, BUDGETS } from '../finance.js';
import { REVENUE, SPENT } from '../reports.js';
import { WEEK, money, plain } from './common.js';

// chat and new: like Colette's in rules/secretary.js. days: the last days of the money book, { in, gift, out: { group: how
// much } }. q: his open question. budget: for your own life in a week. told: { what: the day he said it }. got: collected.
export const fields = () => ({ fin: { chat: [], new: 0, days: [], q: '', budget: 0, told: {}, got: 0, met: false } });

export const rules = {
  get finance() {
    return this.s.staff.find(p => p.role === 'finance') || null;
  },
  get financeCard() {
    const { skill, seed } = this.b.finance;
    return {
      ...{ name: FINANCE.name, role: 'finance', tier: 'high', skill, seed, flaky: false, fan: false, asked: [] },
      pay: this.b.staff.roles.finance.payPerDay,
    };
  },
  whyFinance(contract = 'day') {
    const { fee } = this.b.staff.contracts[contract];
    return this.finance ? 'He works for you' : this.s.cash < fee ? `You need ${money(fee)}` : '';
  },
  hireFinance(contract) {
    if (!this.b.staff.contracts[contract] || this.whyFinance(contract)) return;
    const p = this.takeOn(this.financeCard, contract);
    Object.assign(this.s.fin, { met: true, q: '', told: { monday: this.day } });
    this.finSays(SAYS.first);
    return p;
  },

  /* ---- the chat ---- */
  ferdinand(key, more) {
    return this.vary(`fin.${key}`, SAYS[key], more);
  },
  finSays(text, loud = false) {
    this.finLine({ text, ...(loud && { loud: 1 }) });
    this.s.fin.new++;
  },
  finLine(m) {
    const { chat } = this.s.fin;
    chat.push({ t: Math.floor(this.s.t), ...m });
    if (chat.length > this.b.finance.keep) chat.shift();
  },
  get finChoices() {
    if (this.s.fin.q !== 'budget') return [];
    return Object.entries(BUDGETS).map(([id, label]) => {
      const n = this.budgetOf(id);
      return {
        label: `${money(n)} a week`,
        hint: label,
        why: '',
        act: () => {
          this.s.fin.budget = n;
          return this.ferdinand('budgetSet', { budget: money(n) });
        },
      };
    });
  },
  finAnswer(i) {
    const c = this.finChoices[i];
    if (!c || !this.finance) return;
    this.finLine({ me: 1, text: c.label });
    this.s.fin.q = '';
    this.finSays(c.act());
  },
  // Rent and food first, and then more or less on top of it.
  budgetOf(size) {
    const B = this.b.finance,
      { rent } = this.dailyCosts;
    return Math.ceil(((rent + B.food) * 7 * B.life[size]) / 1000) * 1000;
  },

  /* ---- his book ---- */
  // Every morning, also before you hire him, so that he can say something on his first day.
  financeMorning() {
    const { fin } = this.s,
      day = { in: 0, gift: 0, out: {} };
    for (const { id, n } of this.bookNow.lines) {
      if (REVENUE.includes(id)) day.in += n;
      else if (n > 0) day.gift += id === 'investor' ? n : 0;
      else {
        const group = Object.keys(SPENT).find(g => SPENT[g][2].includes(id)) || 'other';
        day.out[group] = (day.out[group] || 0) - n;
      }
    }
    fin.days.push(day);
    if (fin.days.length > 7) fin.days.shift();
  },
  // The last seven days in one: what customers brought, what it cost, and what is left.
  get weekSum() {
    const { days } = this.s.fin,
      out = {};
    for (const d of days) for (const g in d.out) out[g] = (out[g] || 0) + d.out[g];
    const sum = k => days.reduce((a, d) => a + d[k], 0),
      spent = Object.values(out).reduce((a, n) => a + n, 0);
    return { n: days.length, in: sum('in'), gift: sum('gift'), out, spent, left: sum('in') - spent };
  },
  // How many days the money lasts if every day is like the last seven. What you buy once does not come again.
  lastsAfter(cash = this.s.cash) {
    const w = this.weekSum,
      lost = w.n ? (w.spent - (w.out.gear || 0) - (w.out.investors || 0) - w.in) / w.n : 0,
      a = Math.max(lost, this.dailyCosts.total - this.allIncome);
    return a <= 0 ? Infinity : Math.max(0, Math.floor(cash / a));
  },
  get moneyFacts() {
    const w = this.weekSum,
      [top, big] = Object.entries(w.out).sort((a, b) => b[1] - a[1])[0] || ['other', 0],
      lasts = this.lastsAfter(),
      owing = this.each(() => this.s.accounts.filter(a => a.owes)).flat(),
      need = this.handsNeeded;
    return {
      ...{ left: money(w.left), minus: money(-w.left), n: w.n, gift: money(w.gift), cash: money(this.s.cash) },
      ...{ biggest: SPENT[top][0].toLowerCase(), big: money(big), life: money(w.out.you || 0) },
      ...{ lasts, end: lasts < 1e4 ? this.dateIn(lasts) : '', budget: money(this.s.fin.budget) },
      ...{ owed: money(owing.reduce((a, x) => a + x.owes, 0)), names: owing.map(a => a.name).join(', ') },
      ...{ need: NEEDS[need] || 'a builder', part: money(Math.ceil((this.s.cash * 0.05) / 1000) * 1000) },
    };
  },
  dateIn(days) {
    const day = this.day + days;
    return days < 7 ? WEEK[(day - 1) % 7] : `day ${day}`;
  },

  /* ---- his day ---- */
  // Every step of the clock.
  finTick() {
    const s = this.s,
      F = s.fin,
      B = this.b.finance,
      p = this.finance;
    if (!p) return this.finMeets();
    if (!this.isHere(p)) return;
    // Once in so many days, and never two things at the same time.
    const once = (what, days = 1) => {
      if (this.day - (F.told[what] ?? -99) < days) return false;
      F.told[what] = this.day;
      return true;
    };
    if (this.reviewDay === this.day && this.minuteOfDay < this.b.backers.fromHour * 60 && once('prep'))
      return this.finSays(this.prepNow(), true);
    if (this.weekday === 0 && once('monday')) {
      this.finSays(this.mondayNow(), true);
      F.told.short = this.day; // he said how long it lasts just now
      if (!F.budget) {
        F.q = 'budget';
        this.finSays(this.ferdinand('budgetAsk'));
      }
      return;
    }
    if (this.launched && this.lastsAfter() < B.warnDays && once('short', 7))
      return this.finSays(this.ferdinand('soonGone', this.moneyFacts), true);
    if (F.budget && (this.weekSum.out.you || 0) > F.budget && once('life', 7))
      return this.finSays(this.ferdinand('tooMuch', this.moneyFacts), true);
    if (this.minuteOfDay > B.collectAt * 60 && once('collect')) this.collects();
  },
  // One customer a day. He is patient, and he does not lose them.
  collects() {
    const p = this.finance,
      open = this.each(id => this.s.accounts.filter(a => a.owes && !this.whyChase(a.id)).map(a => [id, a])).flat();
    if (!open.length) return;
    const [id, a] = this.pick(open);
    this.inside(id, () => {
      a.asked = this.day;
      if (this.rnd() > this.b.finance.collects) return;
      const got = this.settleAccount(a);
      this.s.fin.got += got;
      this.dayWork(p).arranged = (p.done.arranged || 0) + 1;
      this.finSays(this.ferdinand('collected', { who: a.name, got: money(got) }));
    });
  },
  // Once, when there is money that somebody should look after.
  finMeets() {
    const s = this.s;
    if (s.fin.met || !this.launched || !s.sales || s.cash < this.b.finance.meetFrom || this.isNight) return;
    if (!s.backers.length && !s.staff.length) return;
    s.fin.met = true;
    const [title, text] = SAYS.meet;
    this.alert({ kind: 'startup', title, text, go: 'finpage:', need: true });
  },
  // He helps in the meeting with the investors: trust on top, for the papers and for a budget that you kept.
  get financeHelps() {
    if (!this.finance) return 0;
    const F = this.s.fin,
      B = this.b.finance;
    return B.papers + (F.budget && (this.weekSum.out.you || 0) <= F.budget ? B.budgetKept : 0);
  },

  /* ---- what he knows ---- */
  gainNow() {
    const w = this.weekSum,
      f = this.moneyFacts;
    if (!w.n) return this.ferdinand('early');
    return [
      this.ferdinand(w.left >= 0 ? 'gains' : 'loses', f),
      `• Customers paid ${money(w.in)}`,
      `• The company cost ${money(w.spent - (w.out.you || 0))}`,
      `• Your own life cost ${f.life}`,
      w.gift ? this.ferdinand('notOurs', f) : '',
    ]
      .filter(Boolean)
      .join('\n');
  },
  lastsNow() {
    const f = this.moneyFacts;
    return this.ferdinand(f.lasts === Infinity ? 'forever' : 'lasts', f);
  },
  mondayNow() {
    return `${this.gainNow()}\n${this.lastsNow()}\n${this.moneyAdvice()}`;
  },
  whereNow() {
    const w = this.weekSum,
      list = Object.entries(w.out)
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1]);
    if (!list.length) return this.ferdinand('early');
    return [
      `The last ${w.n === 1 ? 'day' : `${w.n} days`}, the biggest first:`,
      ...list.slice(0, 5).map(([g, n]) => `• ${SPENT[g][0]}: ${money(n)}, ${Math.round((n / w.spent) * 100)}%`),
    ].join('\n');
  },
  prepNow() {
    const p = this.s.promise;
    return `${this.ferdinand('prep', { hour: this.b.backers.fromHour, promise: this.promiseText(), now: this.show(p.kind, this.promiseNow(p.kind)) })} ${this.ferdinand(this.promiseKept ? 'prepGood' : 'prepBad')}`;
  },
  // The one thing with your money that helps most now.
  moneyAdvice() {
    const s = this.s,
      B = this.b.finance,
      w = this.weekSum,
      f = this.moneyFacts,
      rich = s.cash > B.richFrom && f.lasts > B.safeDays,
      back = rich && s.backers.find(b => !this.whyBuyBack(b) && this.buyBackPrice(b) < s.cash / 3),
      what =
        !this.launched || !s.sales
          ? 'first'
          : f.lasts < B.safeDays
            ? 'short'
            : (w.out.you || 0) > w.spent * 0.4 && w.out.you > B.lifeFrom
              ? 'life'
              : rich && this.noDesk && this.nextWorkplace
                ? 'office'
                : rich && s.way.id !== 'solo' && this.handsNeeded
                  ? 'hire'
                  : back
                    ? 'back'
                    : s.cash > B.adsFrom && s.hype < 40
                      ? 'ads'
                      : 'build';
    return this.vary(`fin.do.${what}`, ADVICE[what], {
      ...f,
      ...(back && { who: back.who, price: money(this.buyBackPrice(back)) }),
    });
  },

  /* ---- what you ask him ---- */
  finOrder(typed) {
    const text = String(typed).trim().slice(0, 200);
    if (!text || !this.finance) return;
    this.finLine({ me: 1, text });
    const t = plain(text),
      sum = sumIn(t),
      kind = ORDERS.find(([, x]) => x.test(t))?.[0] || (sum ? 'afford' : '');
    if (this.s.fin.q === 'budget' && sum && kind !== 'gain') {
      this.s.fin.q = '';
      this.s.fin.budget = sum;
      return this.finSays(this.ferdinand('budgetSet', { budget: money(sum) }));
    }
    this.finSays(kind ? this[`money_${kind}`](sum) : this.ferdinand('lost'));
  },
  money_gain() {
    return this.gainNow();
  },
  money_where() {
    return this.whereNow();
  },
  money_lasts() {
    return this.lastsNow();
  },
  money_advice() {
    return this.moneyAdvice();
  },
  money_cut() {
    return `${this.whereNow()}\n${this.vary('fin.do.short', ADVICE.short, this.moneyFacts)}`;
  },
  money_debts() {
    const f = this.moneyFacts;
    return this.ferdinand(f.names ? 'debts' : 'noDebts', f);
  },
  money_budget() {
    this.s.fin.q = 'budget';
    return this.ferdinand('budgetAsk');
  },
  money_investors() {
    return this.s.promise ? this.prepNow() : this.ferdinand('noInvestors');
  },
  money_afford(sum) {
    const { cash } = this.s,
      B = this.b.finance;
    if (!sum) return this.ferdinand('howMuch');
    const after = this.lastsAfter(cash - sum),
      words = {
        sum: money(sum),
        after: after === Infinity ? 'as long as customers stay' : `${after} days`,
        why: cash < sum ? `We have ${money(cash)}.` : `After it, the money is gone in ${after} days.`,
      },
      no = this.whyBackers(sum);
    if (cash >= sum && no) return `${no}.`;
    return this.ferdinand(cash < sum || after < B.warnDays ? 'nope' : after < B.safeDays ? 'careful' : 'yes', words);
  },
  money_can: () => SAYS.can,
  money_thanks() {
    return this.ferdinand('thanks');
  },
  money_hello() {
    return this.ferdinand('hello');
  },
};
// "500000", "500,000", "500 000", "500k" or "2 million"
export function sumIn(t) {
  const m = t.match(/(\d[\d., ]*)\s*(k|m|thousand|million|mil)?\b/);
  if (!m) return 0;
  const by = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, mil: 1e6 }[m[2]],
    digits = m[1].trim(),
    n = by ? parseFloat(digits.replace(',', '.')) : +digits.replace(/[., ]/g, '');
  return Math.round(n * (by || 1)) || 0;
}
