// What keeps the game calm. First: the few things that you must not miss. When one of them begins, the clock waits until you
// say if you go. Second: the apps on your phone, which come one after the other as your startup grows.
import { WEEK } from './common.js';

// apps: the ones that you have, { id: 1 when it is new, 2 when you opened it }.
export const fields = () => ({ apps: {} });

const two = n => String(Math.floor(n)).padStart(2, '0');
// Busy with something that you cannot just leave.
const HELD = ['class', 'shift', 'collapse', 'pitchnight', 'techevent', 'review'];

// When each app comes. An app that is not here is there from the first day. What came once stays.
export const COMES = {
  startup: S => !!S.s.idea || S.launched,
  first: S => S.launched,
  reports: S => S.launched && S.s.sales > 0,
  ads: S => S.launched && S.s.sales > 0,
  team: S => S.launched,
  work: S => S.s.staff.length > 0 || S.s.campus.mates.length > 0,
  secretary: S => S.s.staff.length > 0,
  finance: S => S.s.fin.met || !!S.finance || S.s.backers.length > 0,
  funding: S => S.allUsers >= S.b.calm.fundingFrom || !!S.s.raise || S.s.rounds.length > 0 || S.s.own < 100,
  office: S => S.day > 2 || S.s.office !== 'garage',
  shop: S => S.day > 2,
  pool: S => S.day > 4 || !!S.s.did.pool,
};

export const rules = {
  /* ---- what you must not miss ---- */
  // Everything that is open right now, the most important first: { id, title, text, act or go, skip }.
  // act: what you do there. go: a button to press instead. skip: a rule for when you say no.
  get musts() {
    const s = this.s,
      out = [],
      e = this.techEvent,
      visitor = s.raise?.leads.find(l => l.state === 'meet');
    if (this.reviewOpen) out.push(this.reviewMust);
    if (!this.whyPitchNight())
      out.push({
        id: 'pitch',
        title: 'Pitch Night begins',
        text: `Three investors at the Founders hub, until ${this.b.pitchNight.untilHour}:00. The next one is in a week.`,
        act: 'pitchnight',
      });
    if (this.classCalls && !this.toEnrol && this.plan?.exam)
      out.push({
        id: 'exam',
        title: `Exam today: ${this.plan.subject.name}`,
        text: `${this.b.semester.examMarks} of your 100 marks. The doors close at ${this.b.school.classUntilHour}:00.`,
        act: 'class',
        skip: 'skipClass',
      });
    if (visitor && !this.whyMeet())
      out.push({
        id: `meet-${visitor.id}`,
        title: 'An investor is at your door',
        text: 'They came to see you before they decide. Know your numbers.',
        go: `vcmeet:${visitor.id}`,
      });
    if (e && s.going.includes(this.day) && !this.whyTechEvent())
      out.push({
        id: 'event',
        title: `${e.name} begins`,
        text: `You wanted to go. Founders hub, until ${e.until}:00.`,
        act: 'techevent',
      });
    return out;
  },
  // The one that the screen asks about now, or nothing. While it is there, the clock waits.
  get mustNow() {
    const s = this.s,
      a = s.queue[0];
    if (s.feesDue || s.bust || (a?.on && HELD.includes(a.id)) || s.queue.some(x => HELD.includes(x.id))) return;
    if (this.isNight || s.pitch || s.visit || s.live || s.raise?.meet || s.review) return;
    return this.musts.find(m => !s.today[`no:${m.id}`]);
  },
  skipMust(id) {
    const m = this.musts.find(m => m.id === id);
    if (!m) return;
    this.s.today[`no:${id}`] = 1;
    if (m.skip) this[m.skip]();
  },
  // What you should keep free in the next days: { day, at, text }.
  get mustsAhead() {
    const out = [],
      N = this.b.pitchNight;
    for (let day = this.day; day < this.day + 7; day++) {
      const p = this.atSchool && this.planOf(day),
        e = this.s.going.includes(day) && this.techEventOn(day),
        add = (at, text) =>
          (day > this.day || at * 60 > this.minuteOfDay) &&
          out.push({ day, at: at * 60, text, when: `${this.dayWord(day)}, ${two(at)}:00` });
      if (p?.exam) add(this.b.school.classFromHour, `Exam: ${p.subject.name}`);
      if (this.reviewDay === day) add(this.b.backers.fromHour, 'Your investors want to see you');
      if ((day - 1) % 7 === 5 && this.launched && this.openRound) add(N.fromHour, 'Pitch Night');
      if (e) add(e.from, e.name);
    }
    return out.sort((a, b) => a.day - b.day || a.at - b.at);
  },
  dayWord(day) {
    return day === this.day ? 'Today' : day === this.day + 1 ? 'Tomorrow' : WEEK[(day - 1) % 7];
  },

  /* ---- your phone grows with you ---- */
  hasApp(id) {
    const { apps } = this.s;
    if (!COMES[id] || apps[id]) return true;
    if (!COMES[id](this)) return false;
    apps[id] = 1;
    return true;
  },
  newApp(id) {
    return this.s.apps[id] === 1;
  },
  sawApp(id) {
    if (this.s.apps[id]) this.s.apps[id] = 2;
  },
  // Somebody who already played for a while knows their phone.
  upgradeApps(isNew) {
    if (!isNew) return;
    for (const id in COMES) if (COMES[id](this)) this.s.apps[id] = 2;
  },
};
