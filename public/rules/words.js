// Lines that do not come back soon. The words stand in the word files, and here is only which one is next. A line is a
// text, or { text, when } when it only fits sometimes. {words} in it are the real numbers and names of now, see trueWords.
import { TOWNS } from '../world-people.js';
import { DISHES } from '../team-life.js';
import { WEEK, cap, money, put } from './common.js';

// heard: which lines of each list you read already, the newest last. New lines go to the end of a list.
export const fields = () => ({ heard: {} });

export const rules = {
  // The place in the list of a line that you never read. When you know them all: one of the oldest.
  // about: what when looks at, if it is not the whole game.
  nextLine(key, list, about = this) {
    const fits = list.map((_, i) => i).filter(i => !list[i].when || list[i].when(about)),
      heard = this.s.heard[key] || [],
      free = fits.filter(i => !heard.includes(i)),
      old = heard.filter(i => fits.includes(i));
    if (!fits.length) return -1;
    const i = this.pick(free.length ? free : old.slice(0, Math.ceil(old.length / 3)));
    this.s.heard[key] = [...heard.filter(x => x !== i), i];
    return i;
  },
  // key: a name for the list, more: words that only this line knows.
  vary(key, list, more) {
    const x = list[this.nextLine(key, list)];
    return x ? cap(put(x.text || x, { ...this.trueWords, ...more })) : '';
  },
  // One line from each list, so a few lines make many texts.
  varyParts(key, lists, more) {
    return lists.map((list, i) => this.vary(`${key}.${i}`, list, more)).join(' ');
  },
  // Something extra that nobody has to say. When you read all that fit, there is a pause before they start again.
  addMore(key, list, more) {
    const fits = list.map((_, i) => i).filter(i => !list[i].when || list[i].when(this)),
      heard = this.s.heard[key] || [];
    if (fits.some(i => !heard.includes(i))) return this.vary(key, list, more);
    this.s.heard[key] = heard.filter(i => !fits.includes(i));
    return '';
  },
  // What is true now, for the {words}.
  get trueWords() {
    const s = this.s,
      others = this.here.filter(p => !this.isHelper(p));
    return {
      me: s.name,
      it: this.idea?.short || 'what we build',
      other: this.otherName,
      users: Math.floor(s.users).toLocaleString('en'),
      paying: this.paying.toLocaleString('en'),
      bugs: Math.round(s.bugs),
      cash: money(s.cash),
      day: this.day,
      weekday: WEEK[this.weekday],
      team: this.seated.length,
      mate: others.length ? this.pick(others).name : 'somebody',
      town: this.pick(TOWNS),
      dish: this.pick(DISHES),
    };
  },
};
