// The semester: your courses, the attendance register, the CAs and the exams. The words are in lessons.js.
// A course has 100 marks: 30 for the CA (10 for being in class, 20 for the paper) and 70 for the exam.
import { COURSES, MISSED, CA_STARTS, SCHOOL_SAYS as SAYS } from '../lessons.js';
import { WEEK, put, clamp } from './common.js';

export const DEFAULT_COURSES = ['marketing', 'accounting', 'computing', 'management', 'communication'];

// n: which semester. from: its first day, always a Monday. courses: one for each day from Monday to Friday.
// chosen: you chose them. sheet: your marks in each course, null until you have them. caDay: the last day on which a CA was given.
export const newTerm = (n, from, courses = DEFAULT_COURSES) => ({
  n,
  from,
  courses: [...courses],
  chosen: false,
  sheet: courses.map(() => ({ ca: null, exam: null })),
  caDay: 0,
});
export const mondayAfter = day => day + 7 - ((day - 1) % 7);

// These save inside school, see fields in rules/school.js.
export const fields = () => ({});

export const rules = {
  get term() {
    return this.s.school.term;
  },
  // What happens at school on a day: a class or an exam, in which course. Nothing at the weekend and between semesters.
  planOf(day) {
    const t = this.s.school?.term,
      B = this.b.semester,
      at = day - t?.from,
      slot = at % 7,
      week = Math.floor(at / 7);
    if (!(at >= 0) || slot >= B.courses || week >= B.weeks) return null;
    const id = t.courses[slot],
      course = COURSES[id],
      exam = week >= B.classWeeks,
      lesson = exam ? null : course.lessons[((t.n - 1) * B.classWeeks + week) % course.lessons.length];
    return { day, slot, week, id, course, exam, lesson };
  },
  get plan() {
    return this.planOf(this.day);
  },
  // The days on which a course has class this semester.
  classDays(slot) {
    return Array.from({ length: this.b.semester.classWeeks }, (_, w) => this.term.from + slot + 7 * w);
  },
  get examsFrom() {
    return this.term.from + 7 * this.b.semester.classWeeks;
  },

  /* ---- choosing ---- */
  whyCourses(ids) {
    const n = this.b.semester.courses,
      left = n - ids.length;
    if (this.term.chosen) return 'You chose already. Next semester';
    if (ids.some(id => !COURSES[id]) || new Set(ids).size !== ids.length) return 'Choose different courses';
    return left > 0 ? `Choose ${left} more` : left < 0 ? `Only ${n} courses` : '';
  },
  chooseCourses(ids) {
    if (this.whyCourses(ids)) return;
    this.term.courses = [...ids];
    this.term.chosen = true;
  },

  /* ---- the register and the marks ---- */
  // One line of the mark sheet. register: what happened on each day of class, '' if it is still to come.
  marksOf(slot) {
    const c = this.s.school,
      B = this.b.semester,
      { ca, exam } = this.term.sheet[slot],
      register = this.classDays(slot).map(d => c.days[d] || ''),
      signed = register.filter(x => x === 'here' || x === 'leave').length,
      present = Math.round((signed / B.classWeeks) * B.presentMarks);
    return {
      name: COURSES[this.term.courses[slot]].name,
      register,
      present,
      ca,
      exam,
      total: present + (ca || 0) + (exam || 0),
    };
  },
  get markSheet() {
    return this.term.sheet.map((_, slot) => this.marksOf(slot));
  },
  // Never on the register: you cannot sit the exam.
  barred(slot) {
    return this.marksOf(slot).register.every(x => x === 'missed');
  },
  get missedNow() {
    return this.term.sheet.reduce(
      (n, _, slot) => n + this.marksOf(slot).register.filter(x => x === 'missed').length,
      0,
    );
  },

  /* ---- papers: a CA that comes by surprise, or an exam ---- */
  // The paper you must write now, or nothing.
  get paper() {
    const p = this.atSchool && this.plan,
      B = this.b.semester,
      now = this.s.queue[0],
      lost = !!(now?.sleepy || now?.late);
    if (!p) return;
    const cell = this.term.sheet[p.slot];
    if (p.exam ? cell.exam !== null || this.barred(p.slot) : cell.ca !== null || this.term.caDay !== this.day) return;
    return {
      exam: p.exam,
      course: p.course.name,
      by: p.course.by,
      max: p.exam ? B.examMarks : B.caMarks,
      lesson: lost ? null : p.lesson,
      start: p.exam ? '' : CA_STARTS[(this.day + p.slot) % CA_STARTS.length],
      questions: this.classDays(p.slot)
        .filter(d => d <= this.day)
        .flatMap(d =>
          this.planOf(d).lesson.quiz.map(quiz => ({ quiz, known: d === this.day ? !lost : !!this.s.school.known[d] })),
        ),
    };
  },
  // right: how many answers were right. Returns the mark.
  markPaper(right) {
    const paper = this.paper;
    if (!paper) return;
    const mark = Math.round((right / paper.questions.length) * paper.max),
      cell = this.term.sheet[this.plan.slot];
    cell[paper.exam ? 'exam' : 'ca'] = mark;
    this.pullGrade(mark / paper.max, paper.exam);
    if (!paper.exam && mark >= paper.max / 2) this.addSchoolPoints(this.b.campus.points.ca);
    this.tell('school', put(SAYS[paper.exam ? 'exam' : 'ca'], { ...paper, mark }));
    return mark;
  },
  // part: how good a paper was, from 0 to 1. Your average moves towards it.
  pullGrade(part, exam) {
    const c = this.s.school,
      B = this.b.semester;
    c.grade = clamp(c.grade + (part * 20 - c.grade) * (exam ? B.examPart : B.caPart), 0, 20);
  },
  // Without the small game (a closed page), chance decides: well if you know the lesson, badly if you guess.
  writePaperAlone() {
    const paper = this.paper;
    if (paper) this.markPaper(paper.questions.filter(q => this.rnd() < (q.known ? 0.85 : 0.33)).length);
  },

  /* ---- the clock ---- */
  termMorning() {
    const t = this.term,
      p = this.plan,
      B = this.b.semester,
      yesterday = this.planOf(this.day - 1);
    if (yesterday?.lesson && this.s.school.days[this.day - 1] === 'missed')
      this.tell(
        'junior',
        put(this.pick(MISSED), {
          subject: yesterday.course.name,
          by: yesterday.course.by,
          title: yesterday.lesson.title,
        }),
      );
    if (this.day === t.from && t.n > 1) this.tell('school', SAYS.newTerm);
    if (this.day === this.examsFrom)
      this.tell('school', put(SAYS.examWeek, { max: B.examMarks, until: this.b.school.classUntilHour }));
    if (!p || p.exam || t.sheet[p.slot].ca !== null) return;
    // The lecturer decides this morning. In the last week it must happen.
    const now = p.week === B.classWeeks - 1 || this.rnd() < (this.uni.caEarly ?? B.caEarly);
    if (now) t.caDay = this.day;
    if (this.rnd() < (now ? B.rumour : B.falseRumour)) this.tell('junior', put(SAYS.rumour, p.course));
  },
  // Midnight: a paper that you did not write.
  termNight(day) {
    const p = this.planOf(day),
      B = this.b.semester,
      cell = p && this.term.sheet[p.slot],
      words = p && { course: p.course.name, by: p.course.by, max: p.exam ? B.examMarks : B.caMarks };
    if (p?.exam && cell.exam === null) {
      cell.exam = 0;
      this.pullGrade(0, true);
      this.tell('school', put(SAYS.noExam, words));
    }
    if (p && !p.exam && this.term.caDay === day && cell.ca === null) {
      const free = this.s.school.leave === day;
      cell.ca = free ? Math.round((this.s.school.grade / 20) * B.caMarks) : 0;
      if (!free) this.pullGrade(0);
      this.tell('school', put(free ? SAYS.leaveCa : SAYS.noCa, { ...words, mark: cell.ca }));
    }
  },
  isLastExam(day) {
    return day === this.examsFrom + this.b.semester.courses - 1;
  },
  // The night after the last exam: the results, and a new semester on Monday.
  termEnds() {
    const c = this.s.school,
      S = this.b.school,
      B = this.b.semester,
      t = this.term,
      marks = this.markSheet,
      average = marks.reduce((a, m) => a + m.total, 0) / marks.length,
      passed = average >= B.passMark,
      grade = +(average / 5).toFixed(1),
      neverThere = t.sheet.some((_, slot) => this.barred(slot));
    c.grade = clamp(c.grade + (average / 5 - c.grade) * B.resultPart, 0, 20);
    c.past.push({ n: t.n, average: Math.round(average), marks });
    this.addSchoolPoints(this.b.campus.points.passed * marks.filter(m => m.total >= B.passMark).length);
    Object.assign(c, { term: newTerm(t.n + 1, mondayAfter(this.day - 1), t.courses), days: {}, known: {}, notes: {} });
    if (passed) {
      c.fails = 0;
      this.news({ id: 'examPass', grade, marks });
      return this.addTrust(S.trustExamPass);
    }
    if (++c.fails >= S.failsAllowed) return this.loseSchool();
    this.news({ id: neverThere ? 'examBarred' : 'examFail', grade, marks });
    this.liesComeOut();
    this.addTrust(S.trustExamFail);
  },
  // A course in the save may be gone from lessons.js. Another one takes its place.
  dropCourses() {
    const t = this.s.school?.term;
    if (!t) return;
    const free = Object.keys(COURSES).filter(id => !t.courses.includes(id));
    t.courses = t.courses.map(id => (COURSES[id] ? id : free.shift()));
  },
  get whenTermStarts() {
    return `The new semester starts on ${WEEK[0]}`;
  },
};
