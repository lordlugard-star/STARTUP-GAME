// Revenue and spending by month, quarter and year. Nothing is counted twice: every morning the money list of the day
// before (rules/book.js) is added to its month, and quarters and years are months added up. Investors read it, see
// booksCheck. The words are in reports.js, the numbers under reports in balance.json.
import { REVENUE, SPENT, LETTERS } from '../reports.js';
import { FUNDS } from '../raising.js';
import { JUDGES } from '../pitch.js';
import { INVESTORS } from '../story.js';
import { DAY, money, clamp } from './common.js';

const LENGTH = { month: 1, quarter: 3, year: 12 }, // in months
  NAME = { month: 'Month', quarter: 'Quarter', year: 'Year' },
  add = (to, from) => {
    for (const k in from) to[k] = (to[k] || 0) + from[k];
  },
  sum = o => Object.values(o).reduce((a, n) => a + n, 0),
  groupOf = id => Object.keys(SPENT).find(g => SPENT[g][2].includes(id)) || 'other';

// from: the first day that was counted. who: the names of your investors.
// months: { n: which month, from 0, days: how many were counted, in, out: { line of the money book: how much }, sold:
// { product: revenue }, users: at the end, said: { who, mood, text }, what an investor wrote }.
export const fields = () => ({ reports: { from: 1, who: [], months: [] } });

export const rules = {
  // The money list of a day goes on until the morning after it.
  get bookDay() {
    return Math.floor((this.s.t - this.b.time.dayStartHour * 60) / DAY) + 1;
  },
  monthOf(day) {
    return Math.floor((day - 1) / this.b.reports.monthDays);
  },
  // One day as a small month.
  dayReport({ lines }, sold = {}) {
    const m = { in: {}, out: {}, sold: { ...sold } };
    for (const l of lines) add(l.n > 0 ? m.in : m.out, { [l.id]: Math.abs(l.n) });
    return m;
  },
  // Every morning, before the new list begins.
  reportsMorning() {
    const { reports } = this.s,
      day = this.bookDay - 1,
      n = this.monthOf(day),
      list = this.bookNow;
    if (reports.months.at(-1)?.n !== n) reports.months.push({ n, days: 0, in: {}, out: {}, sold: {} });
    const m = reports.months.at(-1),
      today = this.dayReport(list, this.s.book.sold);
    for (const k of ['in', 'out', 'sold']) add(m[k], today[k]);
    m.days++;
    m.users = Math.floor(this.allUsers);
    for (const l of list.lines)
      if (l.id === 'investor' && l.n > 0) reports.who = [...new Set([...reports.who, ...l.names])];
    if (reports.months.length > this.b.reports.keep) reports.months.shift();
    if (day % this.b.reports.monthDays === 0) this.monthEnds(m);
  },

  /* ---- reading them ---- */
  // Every month, quarter or year that has numbers, the newest last. The one of today has today's money in it.
  periods(kind) {
    const { months } = this.s.reports,
      { monthDays } = this.b.reports,
      size = LENGTH[kind],
      day = this.bookDay,
      today = { n: this.monthOf(day), days: 0, now: true, ...this.dayReport(this.bookNow, this.s.book.sold) },
      all = new Map();
    today.users = Math.floor(this.allUsers);
    for (const m of [...months, today]) {
      const i = Math.floor(m.n / size);
      if (!all.has(i))
        all.set(i, {
          ...{ i, kind, name: `${NAME[kind]} ${i + 1}`, days: 0, in: {}, out: {}, sold: {}, said: null },
          ...{ length: size * monthDays, last: (i + 1) * size * monthDays },
        });
      const p = all.get(i);
      for (const k of ['in', 'out', 'sold']) add(p[k], m[k]);
      p.days += m.days;
      p.users = m.users;
      p.said = m.said || p.said;
      p.now = !!m.now;
    }
    return [...all.values()].map(p => {
      const spent = {};
      for (const id in p.out) add(spent, { [groupOf(id)]: p.out[id] });
      const revenue = REVENUE.reduce((a, id) => a + (p.in[id] || 0), 0),
        costs = sum(spent) - (spent.you || 0);
      return { ...p, revenue, spent, costs, left: revenue - costs, others: sum(p.in) - revenue };
    });
  },
  // How much more or less a day than the period before, in %. Nothing when there are too few days to say it.
  growthOf(p) {
    const before = this.periods(p.kind).find(x => x.i === p.i - 1),
      { fewDays } = this.b.reports;
    if (!before?.revenue || before.days < fewDays || p.days < fewDays) return null;
    return Math.round(((p.revenue / p.days) * before.days * 100) / before.revenue - 100);
  },
  // What it will be at the end if every day goes on like today.
  paceOf(p) {
    return p.revenue + this.allIncome * Math.max(0, p.last - this.bookDay + 1);
  },
  // What an investor sees in a period: { grows, own, lasts }, each 0 (bad), 1 or 2 (good), or null when it is too early.
  checksOf(p) {
    const B = this.b.reports,
      grows = this.growthOf(p),
      mark = (v, okay, good) => (v >= good ? 2 : v >= okay ? 1 : 0),
      own = (p.spent.you || 0) / Math.max(1, p.revenue, p.costs + (p.spent.you || 0));
    if (p.days < B.fewDays) return { grows: null, own: null, lasts: null };
    return {
      grows: grows === null ? null : mark(grows, ...B.grows),
      own: mark(-own, -B.own[0], -B.own[1]),
      lasts: p.left >= 0 ? 2 : this.s.cash / (-p.left / p.days) >= B.lasts ? 1 : 0,
    };
  },
  // The report that investors read: the last month that is over, or the one of now when there is no other.
  get readMonth() {
    const list = this.periods('month'),
      { fewDays } = this.b.reports;
    return list.findLast(p => !p.now && p.days >= fewDays) || list.at(-1);
  },
  // From -1 to 1, how much they like it, and the worst part of it.
  booksCheck(p = this.readMonth) {
    const marks = Object.entries(this.checksOf(p)).filter(([, v]) => v !== null);
    if (!marks.length) return { mood: 0, worst: null };
    return {
      mood: marks.reduce((a, [, v]) => a + v - 1, 0) / marks.length,
      worst: marks.sort((a, b) => a[1] - b[1])[0][0],
    };
  },

  /* ---- the end of a month ---- */
  monthEnds(m) {
    const B = this.b.reports,
      { reports } = this.s;
    if (m.days < B.fewDays) return; // an older save, which began to count some days ago
    const p = this.periods('month').find(x => x.i === m.n),
      kind = Object.keys(LENGTH).findLast(k => (m.n + 1) % LENGTH[k] === 0),
      all = this.periods(kind).find(x => x.i === Math.floor(m.n / LENGTH[kind])),
      grew = this.growthOf(all);
    if (reports.who.length && this.s.own < 100) {
      const { mood, worst } = this.booksCheck(p),
        how = mood >= B.happy ? 'good' : mood <= -B.happy ? worst : 'okay';
      m.said = {
        who: this.pick(reports.who),
        mood: how === 'good' ? 1 : how === 'okay' ? 0 : -1,
        text: this.pick(LETTERS[how]),
      };
      if (m.said.mood) this.give(m.said.mood > 0 ? B.good : B.bad);
    }
    this.alert({
      kind: 'startup',
      title: `${all.name}: ${money(all.revenue)} of revenue`,
      text: `${grew === null ? '' : `${grew < 0 ? grew : `+${grew}`}% a day on the ${kind} before. `}${m.said ? `${m.said.who} has read it: “${m.said.text}”` : 'See where it came from, and where the money went.'}`,
      go: `reports:${kind},${all.i}`,
      need: true,
    });
  },

  /* ---- older saves ---- */
  upgradeReports(isNew) {
    if (!isNew) return;
    const s = this.s;
    s.reports.from = this.bookDay;
    s.reports.who = [
      ...s.rounds.map(r => FUNDS[r.by].name),
      ...s.raised.map(r => JUDGES[r.by]?.name),
      ...s.deals.map(id => INVESTORS[id] && this.nameOf(id)),
    ].filter(Boolean);
  },
  // How much your reports add to how strong you look, or take away.
  get booksWeight() {
    return this.b.reports.weight * clamp(this.booksCheck().mood, -1, 1);
  },
};
