// School and home: classes, tests, exams, fees, and the trust of your parents.
import { OPENING, NEWS, NOTICES, NOTICE_REPLIES, TEACHER_LINES } from '../story.js';
import { LESSONS, MISSED, SCHOOL_SAYS as SAYS } from '../lessons.js';
import { WEEK, money, clamp } from './common.js';

const FRIDAY = 4;
const weekdayOf = day => (day - 1) % 7;
const lessonOf = day =>
  weekdayOf(day) < FRIDAY ? LESSONS[(Math.floor((day - 1) / 7) % 4) * 4 + weekdayOf(day)] : null;
const put = (text, words) => text.replace(/\{(\w+)\}/g, (_, k) => words[k]);
// days: what you did on each school day (here, missed or leave). known: the lessons you understand. notes: photocopies you have.
const records = () => ({ days: {}, known: {}, notes: {}, results: [], fails: 0, out: false, homework: null, leave: 0 });

export const fields = ({ school: S }) => ({
  school: {
    grade: S.startGrade,
    trust: S.startTrust,
    paid: false,
    late: false,
    cut: false,
    ...records(),
    homework: { day: 1, state: '' },
  },
  scene: 0,
  news: [],
});

export const rules = {
  // Saves from before tests and exams were added start with a clean sheet.
  upgradeSchool() {
    if (this.s.school && !this.s.school.days) Object.assign(this.s.school, records(), { since: this.day });
  },
  get weekday() {
    return weekdayOf(this.day);
  },
  get atSchool() {
    return !!this.s.school && !this.s.school.out;
  },
  get feesNow() {
    return this.b.school.fees + (this.s.school?.late ? this.b.school.lateFine : 0);
  },
  get dadPaysRent() {
    return this.atSchool && !this.s.school.cut && this.s.office === 'garage';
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
    if (c.trust >= 20 && c.cut && !c.out) {
      c.cut = false;
      this.tell('dad', 'All right. I will pay the room again. Do not make me regret it.');
    }
  },

  whyFees() {
    const c = this.s.school;
    if (!c) return 'This save is from before school was added';
    if (c.out) return 'You are not registered';
    return c.paid ? 'Already paid' : this.s.cash < this.feesNow ? `You need ${money(this.feesNow)}` : '';
  },
  payFees() {
    const s = this.s;
    if (this.whyFees()) return;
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
    this.s.log.push({
      t: Math.floor(this.s.t),
      who: ['goodWeek', 'badWeek', 'cutOff'].includes(n.id) ? 'dad' : 'school',
      text: NEWS[n.id].title + (n.grade ? `: ${n.grade} out of 20` : ''),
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

  /* ---- lessons and class ---- */
  lessonOf,
  // Every second Friday is an exam about two weeks. The other Fridays are tests about one week.
  isExam(day) {
    return weekdayOf(day) === FRIDAY && Math.floor((day - 1) / 7) % 2 === 1;
  },
  get nextExam() {
    let d = this.day;
    while (!this.isExam(d)) d++;
    return d;
  },
  // The first school day of these two weeks, where the counting starts.
  get periodStart() {
    return Math.max(this.nextExam - 11, this.s.school.since || 1);
  },
  get missedNow() {
    return Object.entries(this.s.school.days).filter(([d, x]) => x === 'missed' && +d >= this.periodStart).length;
  },
  get barred() {
    return this.missedNow >= this.b.school.barredAfter;
  },
  get onLeave() {
    return this.s.school?.leave === this.day;
  },
  whyClass() {
    const c = this.s.school,
      S = this.b.school,
      hour = this.minuteOfDay / 60;
    if (!c) return 'This save is from before school was added';
    if (c.out) return 'You lost your place. Register again in the School app';
    if (c.late) return 'Pay your fees first';
    if (this.weekday > FRIDAY) return 'No class at the weekend';
    if (hour < S.classFromHour || hour >= S.classUntilHour)
      return `Class starts before ${S.classUntilHour}:00, Monday to Friday`;
    return this.isExam(this.day) && this.barred ? 'You missed too many classes to sit the exam' : '';
  },
  // Lessons of this period that you do not understand yet, and that a test can still ask about.
  get gaps() {
    const c = this.s.school,
      out = [];
    if (!c) return out;
    for (let d = this.periodStart; d < this.day; d++)
      if (lessonOf(d) && !c.known[d]) out.push({ day: d, notes: !!c.notes[d], ...lessonOf(d) });
    return out;
  },
  learn(day) {
    this.s.school.known[day] = 1;
    this.on('toast', `You understand ${lessonOf(day).title} now.`);
  },
  classDone(sleepy) {
    const c = this.s.school,
      d = this.day;
    this.addGrade(this.b.school.classGrade * (sleepy ? 0.5 : 1));
    c.days[d] = 'here';
    if (this.weekday === FRIDAY) {
      if (!c.results.some(r => r.day === d))
        this.markTest(this.testDays.filter(x => this.rnd() < (c.known[x] ? 0.85 : 0.33)).length);
    } else if (sleepy) {
      c.notes[d] = 1;
      this.on('toast', 'You slept through half the class. Study your notes tonight.');
    } else {
      c.known[d] = 1;
      this.on('toast', `Today you learned ${lessonOf(d).title}.`);
    }
  },
  studyDone() {
    this.addGrade(this.b.school.studyGrade);
    const gap = this.gaps.find(g => g.notes);
    if (gap) this.learn(gap.day);
    else if (this.gaps.length) this.on('toast', 'You are missing notes. Ask Junior for them in the School app.');
  },
  lessonDone() {
    this.addGrade(this.b.school.lessonGrade);
    this.tell('teacher', this.pick(TEACHER_LINES));
    if (this.gaps[0]) this.learn(this.gaps[0].day);
  },
  whyNotes(day) {
    return this.s.school.notes[day] ? 'You have them' : this.s.cash < this.b.school.notesCost ? 'Not enough cash' : '';
  },
  getNotes(day) {
    if (this.whyNotes(day)) return;
    const cost = this.b.school.notesCost;
    this.s.cash -= cost;
    this.s.school.notes[day] = 1;
    this.tell('junior', put(SAYS.notes, { title: lessonOf(day).title, cost: money(cost) }));
  },

  /* ---- tests and exams ---- */
  // The days whose lessons today's test asks about.
  get testDays() {
    const out = [];
    for (let d = this.isExam(this.day) ? this.periodStart : this.day - FRIDAY; d < this.day; d++)
      if (d > 0 && lessonOf(d)) out.push(d);
    return out;
  },
  get testToday() {
    return this.weekday === FRIDAY && !this.s.school.results.some(r => r.day === this.day);
  },
  // right: how many answers were right.
  markTest(right) {
    const c = this.s.school,
      S = this.b.school,
      exam = this.isExam(this.day),
      n = this.testDays.length,
      mark = n ? Math.round((right / n) * 40) / 2 : 10;
    if (!this.testToday) return;
    c.results.push({ day: this.day, exam, mark });
    c.grade = clamp(c.grade + (mark - c.grade) * (exam ? S.examPart : S.testPart), 0, 20);
    this.tell('school', put(exam ? SAYS.exam : SAYS.test, { mark }));
    return mark;
  },
  // Midnight after an exam day: did you pass these two weeks?
  examNight(day) {
    const c = this.s.school,
      S = this.b.school,
      grade = +c.grade.toFixed(1);
    if (c.grade >= S.passGrade) {
      c.fails = 0;
      this.news({ id: 'examPass', grade });
      return this.addTrust(S.trustExamPass);
    }
    if (++c.fails >= S.failsAllowed) return this.loseSchool();
    this.news({ id: c.days[day] === 'missed' ? 'examBarred' : 'examFail', grade });
    this.liesComeOut();
    this.addTrust(S.trustExamFail);
  },
  loseSchool() {
    const s = this.s,
      c = s.school,
      gone = Math.ceil((s.people.class || 0) / 2);
    c.out = true;
    c.cut = true;
    c.homework = null;
    c.trust = Math.min(c.trust, 15);
    s.people.class = (s.people.class || 0) - gone;
    s.users = Math.max(0, s.users - gone);
    this.news({ id: 'out' });
    this.liesComeOut();
  },
  whyBack() {
    return this.s.cash < this.b.school.backCost ? `You need ${money(this.b.school.backCost)}` : '';
  },
  registerAgain() {
    const c = this.s.school,
      S = this.b.school;
    if (!c.out || this.whyBack()) return;
    this.s.cash -= S.backCost;
    Object.assign(c, records(), { grade: Math.max(c.grade, S.startGrade), paid: true, late: false, since: this.day });
    this.addTrust(S.trustBack);
    this.tell('school', SAYS.back);
    this.on('paid');
  },

  /* ---- homework and free days ---- */
  // Due on Thursday at midnight. state: '' (to do), done or copied.
  whyHomework() {
    const h = this.s.school?.homework;
    return !h || !this.atSchool ? 'No homework now' : h.state ? 'You gave it in' : '';
  },
  homeworkDone() {
    if (this.whyHomework()) return;
    this.s.school.homework.state = 'done';
    this.addGrade(this.b.school.homeworkGrade);
    this.tell('teacher', SAYS.gotHomework);
  },
  copyHomework() {
    if (this.whyHomework()) return;
    const S = this.b.school;
    this.s.school.homework.state = 'copied';
    if (this.rnd() < S.copyCaught) {
      this.addGrade(-S.homeworkGrade * 2);
      this.addTrust(-4);
      this.tell('teacher', SAYS.copied);
    } else {
      this.addGrade(S.homeworkGrade / 2);
      this.tell('junior', SAYS.copyWorked);
    }
  },
  // One free day in each exam period. It does not count as missed, but you do not learn the lesson.
  get leaveDay() {
    const hour = this.minuteOfDay / 60;
    return this.weekday < FRIDAY && hour < this.b.school.classUntilHour && !this.s.today.class
      ? this.day
      : this.day + 1;
  },
  whyLeave() {
    const c = this.s.school,
      d = this.leaveDay;
    if (c.leave >= this.periodStart && c.leave > 0) return 'One free day in two weeks';
    if (weekdayOf(d) === FRIDAY) return 'Not on a test day';
    return weekdayOf(d) > FRIDAY ? 'No class that day' : '';
  },
  askLeave() {
    if (this.whyLeave()) return;
    const d = this.leaveDay;
    this.s.school.leave = d;
    this.tell('teacher', put(SAYS.leave, { day: WEEK[weekdayOf(d)] }));
  },

  /* ---- the clock ---- */
  schoolMorning() {
    if (!this.atSchool) return;
    const c = this.s.school,
      d = this.day,
      yesterday = lessonOf(d - 1);
    if (this.weekday === 0) {
      c.homework = { day: d, state: '' };
      if (this.nextExam === d + FRIDAY) this.tell('school', put(SAYS.examWeek, { max: this.b.school.barredAfter }));
    }
    if (yesterday && c.days[d - 1] === 'missed') this.tell('junior', put(this.pick(MISSED), yesterday));
  },
  // Midnight at school. The day that just ended is this.day - 1.
  schoolNight() {
    const s = this.s,
      c = s.school,
      S = this.b.school,
      day = this.day - 1,
      wd = weekdayOf(day);
    if (!this.atSchool) return;
    if (wd <= FRIDAY) this.schoolDayEnds(day, wd);
    if (c.out) return;
    if (!c.paid && !c.late && day >= S.feesDueDay) {
      c.late = true;
      this.news({ id: 'feesLate' });
      this.liesComeOut();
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
  schoolDayEnds(day, wd) {
    const s = this.s,
      c = s.school,
      S = this.b.school,
      leave = c.leave === day;
    if (!s.today.class) {
      c.days[day] = leave ? 'leave' : 'missed';
      if (!leave) this.addGrade(S.missedClass);
    }
    if (wd === FRIDAY && !c.results.some(r => r.day === day)) {
      const exam = this.isExam(day);
      c.results.push({ day, exam, mark: 0 });
      c.grade *= 1 - (exam ? S.examPart : S.testPart);
      this.tell('school', put(SAYS.noTest, { test: exam ? 'exam' : 'test' }));
    }
    if (wd === FRIDAY - 1 && c.homework && !c.homework.state) {
      c.homework.state = 'none';
      this.addGrade(-S.homeworkGrade);
      this.tell('teacher', SAYS.noHomework);
    }
    if (this.isExam(day)) return this.examNight(day);
    c.missed = c.days[day] === 'missed' ? (c.missed || 0) + 1 : 0;
    c.noStudy = s.today.study || s.today.lesson || s.today.homework ? 0 : (c.noStudy || 0) + 1;
    const why = c.missed >= S.noticeAfterMissed ? 'missed' : c.noStudy >= S.noticeAfterNoStudy ? 'noStudy' : '';
    if (!why || c.grade >= S.passGrade) return;
    // The school writes to your parents.
    const words = { n: c.missed, grade: c.grade.toFixed(1), pass: S.passGrade },
      text = put(NOTICES[why], words);
    c.notices = (c.notices || 0) + 1;
    const [who, reply] = NOTICE_REPLIES[c.notices % NOTICE_REPLIES.length];
    s.news.push({ id: 'notice', text, who, reply: put(reply, words) });
    this.tell('school', text);
    this.tell(who, put(reply, words));
    c.missed = c.noStudy = 0;
    this.liesComeOut();
    this.addTrust(S.noticeTrust);
  },
};
