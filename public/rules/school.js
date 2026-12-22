// School and home: grades, fees, the trust of your parents.
import { OPENING, NEWS, NOTICES, NOTICE_REPLIES } from '../story.js';
import { clamp } from './common.js';

export const fields = ({ school: S }) => ({
  school: { grade: S.startGrade, trust: S.startTrust, paid: false, late: false, cut: false },
  scene: 0,
  news: [],
});

export const rules = {
  get weekday() {
    return (this.day - 1) % 7;
  },

  get feesNow() {
    return this.b.school.fees + (this.s.school?.late ? this.b.school.lateFine : 0);
  },

  get dadPaysRent() {
    return !!this.s.school && !this.s.school.cut && this.s.office === 'garage';
  },

  addGrade(v) {
    const c = this.s.school;
    if (v > 0) v *= this.path.study;
    if (c) c.grade = clamp(c.grade + v, 0, 20);
  },

  addTrust(v) {
    const c = this.s.school;
    if (!c) return;
    if (v < 0 && this.s.path === 'scholar') v *= 2;
    c.trust = clamp(c.trust + v);
    if (c.trust <= 0 && !c.cut) {
      c.cut = true;
      this.news({ id: 'cutOff' });
    }
    if (c.trust >= 20 && c.cut) {
      c.cut = false;
      this.tell('dad', 'All right. I will pay the room again. Do not make me regret it.');
    }
  },

  payFees() {
    const s = this.s;
    s.cash -= this.feesNow;
    s.school.paid = true;
    s.school.late = false;
    this.addTrust(this.b.school.trustFeesPaid);
    this.tell('school', 'Fees received. Thank you.');
    this.tell('dad', 'The school confirmed the payment. Good.');
    this.on('paid');
  },

  // A window that stops the game. It is also kept on the phone.
  news(n) {
    this.s.news.push(n);
    const text = NEWS[n.id].title;
    this.s.log.push({
      t: Math.floor(this.s.t),
      who: n.id === 'feesLate' ? 'school' : 'dad',
      text: text + (n.grade ? `: ${n.grade} out of 20` : ''),
    });
  },

  // The opening scene with Dad. i is the chosen answer, if there was one.
  sceneStep(i) {
    const s = this.s,
      o = OPENING[s.scene]?.choices?.[i];
    if (o) {
      this.addTrust(o.trust);
      s.answer = i;
    }
    s.scene = s.scene >= OPENING.length ? null : s.scene + 1;
  },

  // Midnight at school. The day that just ended is this.day - 1.
  schoolNight() {
    const s = this.s,
      c = s.school,
      S = this.b.school,
      day = this.day - 1,
      wd = (day - 1) % 7;
    if (!c) return;
    if (wd < 5) {
      if (!s.today.class) this.addGrade(S.missedClass);
      c.missed = s.today.class ? 0 : (c.missed || 0) + 1;
      c.noStudy = s.today.study || s.today.lesson ? 0 : (c.noStudy || 0) + 1;
      const why = c.missed >= S.noticeAfterMissed ? 'missed' : c.noStudy >= S.noticeAfterNoStudy ? 'noStudy' : '';
      if (why && c.grade < S.passGrade) {
        // the school writes to your parents
        const fill = t =>
            t.replace('{n}', c.missed).replace('{grade}', c.grade.toFixed(1)).replace('{pass}', S.passGrade),
          [who, text] = NOTICE_REPLIES[(c.notices = (c.notices || 0) + 1) % NOTICE_REPLIES.length];
        s.news.push({ id: 'notice', text: fill(NOTICES[why]), who, reply: fill(text) });
        this.tell('school', fill(NOTICES[why]));
        this.tell(who, fill(text));
        c.missed = c.noStudy = 0;
        this.addTrust(S.noticeTrust);
      }
    }
    if (!c.paid && !c.late && day >= S.feesDueDay) {
      c.late = true;
      this.news({ id: 'feesLate' });
      this.addTrust(S.trustFeesLate);
    }
    if (wd === 5) {
      // Sunday morning: the family looks at the week
      const ok = c.grade >= S.passGrade,
        m = ok ? S.pocketMoney : 0;
      s.cash += m;
      this.news({ id: ok ? 'goodWeek' : 'badWeek', grade: +c.grade.toFixed(1), money: m });
      this.addTrust(ok ? S.trustGoodWeek : S.trustBadWeek);
    }
  },
};
