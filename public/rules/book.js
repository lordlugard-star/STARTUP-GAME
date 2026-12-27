// Your money, line by line. Every rule that gives or takes money does it with book, so that you can always see why you
// have more or less than yesterday. The words are in money-book.js.
import { BOOK } from '../money-book.js';
import { REVENUE } from '../reports.js';

// from: what you had when this list began. lines: { id, n: how much, names }. A new list begins every morning.
// sold, when something was: { product: its revenue }, for the reports.
export const fields = b => ({ book: { from: b.start.cash, lines: [] } });

export const rules = {
  // n: more than 0 comes in, less goes out. id: a name in BOOK. name: what or who it was, if that helps.
  book(n, id, name = '') {
    if (!n) return;
    const { lines } = this.s.book;
    let l = lines.find(x => x.id === id && x.n > 0 === n > 0);
    if (!l) lines.push((l = { id, n: 0, names: [] }));
    this.s.cash += n;
    l.n += n;
    if (REVENUE.includes(id)) {
      const sold = (this.s.book.sold ||= {});
      sold[this.s.sid] = (sold[this.s.sid] || 0) + n;
    }
    if (name && !l.names.includes(name)) l.names.push(name);
  },
  // The list until now. If something is missing in it, that shows as "Other", so the sum is always right.
  get bookNow() {
    const { from, lines } = this.s.book,
      to = this.s.cash,
      rest = to - from - lines.reduce((a, l) => a + l.n, 0);
    return { from, to, lines: Math.abs(rest) < 1 ? lines : [...lines, { id: 'other', n: rest, names: [] }] };
  },
  bookMorning() {
    if (this.s.report) this.s.report.book = { ...this.bookNow, day: this.s.report.day };
    this.s.book = { from: this.s.cash, lines: [] };
  },
  // An older save has no list yet, or one with a line that does not exist any more.
  upgradeBook(isNew) {
    const { book, cash } = this.s;
    if (isNew) book.from = cash;
    for (const b of [book, this.s.report?.book]) if (b) b.lines = b.lines.filter(l => BOOK[l.id]);
  },
};
