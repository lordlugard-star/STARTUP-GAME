// Money from Dad: a fixed amount every Sunday, and sometimes a surprise. How proud he is decides both.
// His pride is school.trust, from 0 to 100. The words are in family.js, the numbers under family in balance.json.
import { PRIDE } from '../family.js';
import { money, put } from './common.js';

export const fields = () => ({});

export const rules = {
  // The level of his pride: 0 to 4.
  get pride() {
    return this.b.family.from.filter(v => this.s.school.trust >= v).length - 1;
  },
  // What he sends on a Sunday at this level. An expensive school leaves him with less.
  get weeklyMoney() {
    return Math.round((this.b.family.weekly[this.pride] * (this.uni.pocket ?? 1)) / 500) * 500;
  },
  // Sunday morning: the family looks at the week. today is the day that just ended.
  familyNight(today) {
    const s = this.s,
      c = s.school,
      S = this.b.school;
    if (!c || today % 7 !== 6) return;
    if (this.atSchool) this.addTrust(c.grade >= S.passGrade ? S.trustGoodWeek : S.trustBadWeek);
    const sent = this.weeklyMoney,
      dad = PRIDE[this.pride].sunday;
    this.book(sent, 'family', 'Dad');
    if (this.atSchool) this.news({ id: 'sunday', grade: +c.grade.toFixed(1), money: sent, dad });
    else if (sent) this.tell('dad', `${dad} ${money(sent)}.`, false);
  },
  // On some other days he sends a little more. You do not know when.
  familyMorning() {
    const F = this.b.family;
    if (!this.s.school || this.weekday === 6 || this.rnd() >= F.extraChance[this.pride]) return;
    this.soon((F.extraFrom + this.rnd() * (F.extraUntil - F.extraFrom) - this.b.time.dayStartHour) * 60, 'dadSends');
  },
  dadSends() {
    const [low, high] = this.b.family.extraPart,
      sent = Math.round((this.weeklyMoney * (low + this.rnd() * (high - low))) / 500) * 500;
    if (!sent) return;
    this.book(sent, 'family', 'Dad');
    this.tell('dad', put(this.pick(PRIDE[this.pride].extra), { money: money(sent) }), false);
  },
};
