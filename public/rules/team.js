// Hiring and the people who work for you.
import { money } from './common.js';

const NAMES = [
  'Ada',
  'Tobi',
  'Mina',
  'Kofi',
  'Lena',
  'Ravi',
  'Zuri',
  'Hugo',
  'Ines',
  'Femi',
  'Noor',
  'Theo',
  'Yuki',
  'Chidi',
  'Rosa',
  'Sam',
  'Amara',
  'Olek',
  'Priya',
  'Dayo',
];

export const fields = () => ({ interview: null });

export const rules = {
  startInterview(i) {
    if (this.s.candidates[i]) this.s.interview = { i, last: null };
  },

  ask(q) {
    const v = this.s.interview,
      c = v && this.s.candidates[v.i],
      B = this.b.staff;
    if (!c || c.asked.includes(q) || c.asked.length >= B.questionsPerInterview) return;
    c.asked.push(q);
    v.last = q;
    if (q === 'why' && c.fan) c.pay = Math.round(c.pay * B.fanDiscount);
  },

  answer(c, q) {
    return q === 'work' ? c.skill >= 1 : q === 'trust' ? !c.flaky : !!c.fan;
  },

  newCandidates() {
    const [a, b] = this.b.staff.skillRange,
      used = this.s ? this.s.staff.map(p => p.name) : [];
    const names = NAMES.filter(n => !used.includes(n)).sort(() => this.rnd() - 0.5);
    return Object.keys(this.b.staff.roles)
      .map((role, i) => {
        const skill = +(a + this.rnd() * (b - a)).toFixed(2);
        return {
          name: names[i],
          role,
          skill,
          pay: Math.round(this.b.staff.roles[role].payPerDay * skill),
          seed: Math.floor(this.rnd() * 1e6),
          flaky: this.rnd() < this.b.staff.flakyChance,
          fan: this.rnd() < 0.4,
          asked: [],
        };
      })
      .sort(() => this.rnd() - 0.5);
  },

  whyHire() {
    const s = this.s;
    return s.staff.length >= this.officeInfo.maxStaff
      ? 'No free desk. A bigger office has more.'
      : s.cash < this.b.staff.hireFee
        ? `Costs ${money(this.b.staff.hireFee)}`
        : '';
  },

  hire(i) {
    if (this.whyHire() || !this.s.candidates[i]) return;
    const s = this.s,
      [c] = s.candidates.splice(i, 1);
    s.cash -= this.b.staff.hireFee;
    s.staff.push({ ...c, id: s.nid++, day: this.day });
    s.did.hired = 1;
    s.interview = null;
    this.on('staff');
  },

  fire(id) {
    this.s.staff = this.s.staff.filter(p => p.id !== id);
    this.on('staff');
  },
};
