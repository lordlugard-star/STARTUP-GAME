// School and home: class, studying, homework, fees, and the trust of your parents. The marks are in rules/courses.js.
import { NEWS, NOTICES, NOTICE_REPLIES, TEACHER_LINES } from '../story.js';
import { SCHOOL_SAYS as SAYS } from '../lessons.js';
import { HEAD } from '../classroom.js';
import { WEEK, money, clamp, put } from './common.js';
import { newTerm, mondayAfter } from './courses.js';

const FRIDAY = 4;
const weekdayOf = day => (day - 1) % 7;
// days: the register, what you did on each school day (here, missed or leave). known: the lessons you understand.
// skill: how good you are at each subject, see skillIn in courses.js.
// notes: photocopies you have. term: this semester, see newTerm. past: the results of the ones before.
const records = () => ({ days: {}, known: {}, notes: {}, fails: 0, out: false, homework: null, leave: 0 });

export const fields = ({ school: S }) => ({
  school: {
    grade: S.startGrade,
    trust: S.startTrust,
    paid: false,
    late: false,
    cut: false,
    ...records(),
    homework: { day: 1, state: '' },
    term: newTerm(1, 1),
    past: [],
    skill: {},
  },
  news: [],
});

export const rules = {
  // Saves from before courses were added start their first semester next Monday.
  upgradeSchool() {
    const c = this.s.school;
    if (!c) return;
    c.skill ||= {};
    if (c.term?.subjects) return;
    Object.assign(c, records(), {
      fails: c.fails || 0,
      out: !!c.out,
      term: newTerm(1, mondayAfter(this.day)),
      past: [],
    });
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
    this.book(-this.feesNow, 'fees');
    s.school.paid = true;
    s.school.late = false;
    this.addTrust(this.b.school.trustFeesPaid);
    this.tell('school', 'Fees received. Thank you.', false);
    this.tell('dad', 'The school confirmed the payment. Good.', false);
    this.on('paid');
  },

  // A window that stops the game. It is also kept on the phone.
  news(n) {
    this.s.news.push(n);
    this.s.log.push({
      t: Math.floor(this.s.t),
      who: ['sunday', 'cutOff'].includes(n.id) ? 'dad' : 'school',
      text: NEWS[n.id].title + (n.grade ? `: ${n.grade} out of 20` : ''),
    });
  },

  /* ---- class ---- */
  // At the end of the day everybody goes home, and the doors close.
  get schoolOpen() {
    const { classFromHour, closesAt } = this.b.school,
      hour = this.minuteOfDay / 60;
    return this.weekday <= FRIDAY && hour >= classFromHour && hour < closesAt;
  },
  get onLeave() {
    return this.s.school?.leave === this.day;
  },
  whyClass() {
    const c = this.s.school,
      S = this.b.school,
      p = this.plan,
      hour = this.minuteOfDay / 60;
    if (!c) return 'This save is from before school was added';
    if (c.out) return 'You lost your place. Register again in the School app';
    if (c.late) return 'Pay your fees first';
    if (this.weekday > FRIDAY) return 'No class at the weekend';
    if (!p) return this.whenTermStarts;
    if (hour < S.classFromHour || hour >= S.classUntilHour)
      return `${p.exam ? 'The exam' : 'Class'} starts before ${S.classUntilHour}:00, Monday to Friday`;
    return p.exam && this.barred(p.slot) ? `You were never in ${p.subject.name}, so you cannot sit the exam` : '';
  },
  // Class has started and you did not say yet if you go. The screen shows a button until you do.
  get classCalls() {
    const s = this.s;
    return !!s.school && !s.today.class && !s.today.skip && !this.whyClass() && !s.queue.some(a => a.id === 'class');
  },
  // "Not today": nothing is lost yet, you can still go before the doors close.
  skipClass() {
    if (!this.classCalls) return;
    this.s.today.skip = 1;
    const more = Math.round(this.b.semester.rawWork * 100);
    this.on('toast', `No class today. At your desk you work ${more}% faster.`);
  },
  // Lessons of this semester that you do not understand yet, and that a paper can still ask about.
  get gaps() {
    const c = this.s.school,
      out = [];
    if (!this.atSchool) return out;
    for (let d = c.term.from; d < Math.min(this.day, this.examsFrom); d++) {
      const p = this.planOf(d);
      if (p && !c.known[d] && this.term.sheet[p.slot].exam === null)
        out.push({ day: d, notes: !!c.notes[d], subject: p.subject.name, title: p.lesson.title });
    }
    return out;
  },
  learn(day) {
    this.s.school.known[day] = 1;
    this.on('toast', `You understand ${this.planOf(day).lesson.title} now.`);
  },
  // sleepy: you slept through it. late: there was no chair left, and you stood outside.
  // Your name is on the register if you signed it, see register.js. What you learn depends on how long you listened.
  classDone(sleepy, late) {
    const c = this.s.school,
      p = this.plan,
      L = this.s.lecture,
      away = !!L && !sleepy && L.heard < this.b.classroom.mustHear,
      lost = sleepy || late || away;
    this.s.lecture = null;
    if (!p) return;
    this.writePaperAlone();
    c.term.chosen = true;
    if (p.exam) {
      c.days[p.day] = 'here';
      return;
    }
    const { list } = this.s;
    if (!list.state || list.state === 'asked') list.state = 'signed';
    const on = list.state === 'signed',
      name = on ? '' : ` Your name is not on the register. Call ${HEAD.name} before ${this.b.register.closesAt}:00.`;
    c.days[p.day] = on ? 'here' : 'missed';
    this.addGrade(this.b.school.classGrade * (lost ? 0.5 : 1));
    this.addSchoolPoints(this.b.campus.points.here);
    this.give({ energy: this.uni.classEnergy || 0 });
    if (lost) {
      c.notes[p.day] = 1;
      return this.on(
        'toast',
        sleepy
          ? `You slept through half the class.${name || ' Study your notes tonight.'}`
          : away
            ? `Class is over, and you heard almost nothing of it.${name || ' Study your notes tonight.'}`
            : 'You signed the register, but there was no chair left and you heard nothing. Study your notes tonight.',
      );
    }
    this.warmUp(1);
    c.known[p.day] = 1;
    this.practise(p.id, this.b.campus.skillGain.here);
    this.on(
      'toast',
      `${on ? 'You signed the register. ' : ''}Today you learned ${p.lesson.title}. ${p.subject.name}: ${this.skillIn(p.id)} of ${this.b.campus.skillMax}.${name}`,
    );
  },
  studyDone() {
    this.addGrade(this.b.school.studyGrade);
    const gap = this.gaps.find(g => g.notes);
    if (gap) this.learn(gap.day);
    else if (this.gaps.length) this.on('toast', 'You are missing notes. Ask Junior for them in the School app.');
  },
  lessonDone() {
    this.addGrade(this.b.school.lessonGrade);
    this.tell('teacher', this.pick(TEACHER_LINES), false);
    if (this.gaps[0]) this.learn(this.gaps[0].day);
  },
  whyNotes(day) {
    return this.s.school.notes[day] ? 'You have them' : this.s.cash < this.b.school.notesCost ? 'Not enough cash' : '';
  },
  getNotes(day) {
    if (this.whyNotes(day)) return;
    const cost = this.b.school.notesCost;
    this.book(-cost, 'school', 'notes');
    this.s.school.notes[day] = 1;
    this.tell('junior', put(SAYS.notes, { title: this.planOf(day).lesson.title, cost: money(cost) }));
  },

  /* ---- losing your place, and coming back ---- */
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
  get backCost() {
    return this.b.school.backCost + (this.uni.dad || 0) / 2;
  },
  whyBack() {
    return this.s.cash < this.backCost ? `You need ${money(this.backCost)}` : '';
  },
  registerAgain() {
    const c = this.s.school,
      S = this.b.school;
    if (!c.out || this.whyBack()) return;
    this.book(-this.backCost, 'fees');
    Object.assign(c, records(), {
      grade: Math.max(c.grade, S.startGrade),
      paid: true,
      late: false,
      term: newTerm(c.term.n, mondayAfter(this.day), c.term.course, c.term.subjects),
    });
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
    this.tell('teacher', SAYS.gotHomework, false);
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
  // One free day in each semester. The register is signed for you, but you do not learn the lesson.
  get leaveDay() {
    const hour = this.minuteOfDay / 60;
    return this.weekday <= FRIDAY && hour < this.b.school.classUntilHour && !this.s.today.class
      ? this.day
      : this.day + 1;
  },
  whyLeave() {
    const c = this.s.school,
      d = this.leaveDay;
    if (c.leave >= c.term.from) return 'One free day in a semester';
    const p = this.planOf(d);
    return !p ? 'No class that day' : p.exam ? 'Not on an exam day' : '';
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
    if (this.weekday === 0) this.s.school.homework = this.plan?.lesson ? { day: this.day, state: '' } : null;
    this.termMorning();
    this.registerMorning();
    this.campusMorning();
  },
  // Midnight at school. The day that just ended is this.day - 1.
  schoolNight() {
    const s = this.s,
      c = s.school,
      S = this.b.school,
      day = this.day - 1,
      wd = weekdayOf(day);
    if (!this.atSchool) return;
    if (this.planOf(day)) this.schoolDayEnds(day, wd);
    this.newList();
    if (c.out) return;
    if (!c.paid && !c.late && day >= S.feesDueDay) {
      c.late = true;
      this.news({ id: 'feesLate' });
      this.liesComeOut();
      this.addTrust(S.trustFeesLate);
    }
  },
  schoolDayEnds(day, wd) {
    const s = this.s,
      c = s.school,
      S = this.b.school,
      leave = c.leave === day;
    if (!s.today.class && c.days[day] !== 'signed') {
      c.days[day] = leave ? 'leave' : 'missed';
      if (!leave && !this.planOf(day).exam) this.addGrade(S.missedClass);
    }
    this.termNight(day);
    if (wd === FRIDAY - 1 && c.homework && !c.homework.state) {
      c.homework.state = 'none';
      this.addGrade(-S.homeworkGrade);
      this.tell('teacher', SAYS.noHomework);
    }
    if (this.isLastExam(day)) return this.termEnds();
    c.missed = c.days[day] === 'missed' ? (c.missed || 0) + 1 : 0;
    c.noStudy = s.today.study || s.today.lesson || s.today.homework ? 0 : (c.noStudy || 0) + 1;
    const why =
      c.missed >= (this.uni.noticeAfterMissed || S.noticeAfterMissed)
        ? 'missed'
        : c.noStudy >= S.noticeAfterNoStudy
          ? 'noStudy'
          : '';
    if (!why || c.grade >= S.passGrade) return;
    // The school writes to your parents.
    const words = { n: c.missed, grade: c.grade.toFixed(1), pass: S.passGrade },
      text = put(NOTICES[why], words);
    c.notices = (c.notices || 0) + 1;
    const [who, reply] = NOTICE_REPLIES[c.notices % NOTICE_REPLIES.length];
    s.news.push({ id: 'notice', text, who, reply: put(reply, words) });
    this.tell('school', text, false); // the news window says it already
    this.tell(who, put(reply, words), false);
    c.missed = c.noStudy = 0;
    this.liesComeOut();
    this.addTrust(S.noticeTrust);
  },
};
