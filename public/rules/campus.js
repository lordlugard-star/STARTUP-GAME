// Life at the university: which one you go to, school points, favours, and classmates who build with you.
import { SUBJECTS } from '../lessons.js';
import { SCHOOLS, CLASSMATES, EXAM_BREAK } from '../schools.js';
import { clamp } from './common.js';

// place: your university. points: school points. used: the semester in which you had each favour. said: the last answer.
// warm: how well you know each classmate. greeted: the day of your last hello. mates: the ones in your startup.
// left: the ones who went away and kept their part, so they can come back for free.
export const fields = () => ({
  campus: { place: null, points: 0, used: {}, said: null, warm: {}, greeted: {}, mates: [], left: [] },
});

export const rules = {
  /* ---- your university ---- */
  // Its numbers. Empty until you choose one, and then everything is as in an ordinary school.
  get uni() {
    return this.b.schools[this.s.campus.place] || {};
  },
  chooseSchool(id) {
    const c = this.s.campus,
      U = SCHOOLS[id] && this.b.schools[id];
    if (!U || !this.s.school || c.place) return;
    c.place = id;
    this.s.school.trust = clamp(this.s.school.trust + U.trust);
    if (U.warm) this.warmUp(U.warm);
  },
  // The window that must come before your next class: choose a school, a course, the subjects you add to it, or nothing.
  get toEnrol() {
    if (!this.atSchool) return '';
    return !this.s.campus.place ? 'schools' : this.term.chosen ? '' : this.term.wish ? 'subjects' : 'courses';
  },
  // After this hour the room is full, and you listen from the corridor.
  get noSeat() {
    const until = this.uni.seatsUntil;
    return !!until && !this.plan?.exam && this.minuteOfDay >= until * 60;
  },

  /* ---- school points and favours ---- */
  addSchoolPoints(v) {
    if (v > 0) this.s.campus.points += Math.max(1, Math.round(v * this.path.study * (this.uni.points || 1)));
  },
  // The lecturers of your subjects, and your school itself.
  get favours() {
    const C = this.b.campus,
      place = this.s.campus.place,
      out = this.term.subjects.map(id => ({
        id,
        by: SUBJECTS[id].by,
        from: SUBJECTS[id].name,
        ...SUBJECTS[id].favour,
        fx: C.favours[id],
        cost: C.favourCost,
      }));
    if (place)
      out.push({
        id: place,
        from: 'Your school',
        ...SCHOOLS[place].favour,
        fx: this.uni.favour,
        cost: C.schoolFavourCost,
      });
    return out;
  },
  whyFavour(id) {
    const f = this.favours.find(f => f.id === id),
      c = this.s.campus;
    if (!f) return 'Not one of your subjects';
    if (c.used[id] === this.term.n) return 'Next semester';
    if (f.fx.points && !this.s.idea) return 'Choose an idea first';
    if ((f.fx.people || f.fx.hype || f.fx.bugs) && !this.launched) return 'Build something first';
    return c.points < f.cost ? `${f.cost} points` : '';
  },
  askFavour(id) {
    if (this.whyFavour(id)) return;
    const f = this.favours.find(f => f.id === id),
      c = this.s.campus;
    c.points -= f.cost;
    c.used[id] = this.term.n;
    c.said = { by: f.by, text: f.text, fx: f.fx };
    this.give(f.fx);
  },

  /* ---- classmates ---- */
  // You know all of them a little better, for example after a class together.
  warmUp(v) {
    const w = this.s.campus.warm;
    for (const id of Object.keys(CLASSMATES)) w[id] = Math.max(0, (w[id] || 0) + v);
  },
  // You said hello at school. It counts once a day for each of them.
  greet(name) {
    const c = this.s.campus,
      id = Object.keys(CLASSMATES).find(id => CLASSMATES[id].name === name);
    if (!id || c.greeted[id] === this.day) return;
    c.greeted[id] = this.day;
    c.warm[id] = (c.warm[id] || 0) + 1;
  },
  whyMate(id) {
    const s = this.s,
      c = s.campus,
      M = this.b.campus.mates[id];
    if (c.mates.includes(id)) return 'In your team';
    if (s.way.id === 'solo') return 'You build alone';
    if (c.mates.length >= this.b.campus.maxMates) return `${this.b.campus.maxMates} is enough`;
    if ((c.warm[id] || 0) < M.warm) return 'Get to know them';
    if (M.grade && s.school.grade < M.grade) return `Needs ${M.grade} out of 20`;
    if (!s.idea) return 'Choose an idea first';
    return s.own <= this.partOf(id) ? 'You own too little' : '';
  },
  // How much of your company a classmate asks for.
  partOf(id) {
    return this.s.campus.left?.includes(id) ? 0 : this.b.campus.mates[id].own;
  },
  addMate(id) {
    if (!CLASSMATES[id] || this.whyMate(id)) return;
    this.s.campus.mates.push(id);
    this.joinedBy();
    this.s.own -= this.partOf(id);
    this.write({ id, name: CLASSMATES[id].name }, CLASSMATES[id].welcome);
  },
  campusMorning() {
    if (!this.s.campus.mates.length) return;
    if (this.day === this.examsFrom) {
      const id = this.s.campus.mates[0];
      this.write({ id, name: CLASSMATES[id].name }, EXAM_BREAK);
    }
    if (!this.plan?.exam) this.soon((this.b.campus.matesFrom - this.b.time.dayStartHour) * 60, 'matesWork');
  },
  // In the evening, after their own homework. They are not paid, they own a part of the company.
  matesWork() {
    if (!this.atSchool || !this.s.idea) return;
    const sum = { points: 0, bugs: 0, hype: 0, users: 0 };
    let money = 0;
    const lines = this.s.campus.mates.map(id => {
      const did = this.mateWork(this.b.campus.mates[id].gives);
      for (const k in sum) sum[k] += did[k];
      money += did.money;
      const text = this.doneText(did);
      return `${CLASSMATES[id].name}: ${did.money ? `got ${did.money.toLocaleString('en')} FCFA that ${did.from} owed you` : text}`;
    });
    this.write(null, `Your classmates worked tonight. ${lines.join('. ')}.`);
    this.alert({
      kind: 'team',
      title: 'Your classmates worked tonight',
      text: money && !Object.values(sum).some(v => Math.round(v)) ? 'Somebody paid you' : this.doneText(sum),
      go: 'app:work',
    });
  },
  // One classmate, one evening. Returns what really changed.
  mateWork(G) {
    const s = this.s,
      more = 1 + this.wayBoost('team'),
      did = { points: 0, bugs: 0, hype: 0, users: 0, money: 0, from: '' };
    if (G.points && this.nextLevel) this.addPoints((did.points = G.points * more));
    if (G.bugs && this.launched) {
      did.bugs = Math.max(-s.bugs, G.bugs * more);
      s.bugs += did.bugs;
    }
    if (G.hype && this.launched) {
      did.hype = clamp(s.hype + G.hype * more) - s.hype;
      s.hype += did.hype;
    }
    if (G.people && this.canBring && !s.spread && this.openCircles.length)
      did.users = this.join(this.pick(this.openCircles), G.people, 'events');
    const late = G.collects && s.accounts.find(a => a.owes);
    if (late && this.rnd() < this.b.campus.collectChance)
      Object.assign(did, { money: this.settleAccount(late), from: late.name });
    return did;
  },
  dropMates() {
    const c = this.s.campus;
    if (!SCHOOLS[c.place]) c.place = null;
    c.mates = c.mates.filter(id => CLASSMATES[id]);
  },
};
