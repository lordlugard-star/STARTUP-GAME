// The calendar: what happens on a day, and the tech events at the Founders hub. The words are in tech-events.js.
import { TECH_EVENTS, EVENT_DAYS } from '../tech-events.js';
import { DAY, WEEK, money } from './common.js';

const CYCLE = 28, // days until the events start again
  FRIDAY = 5;
// visit: the event you are at now. cards: the numbers of its cards. at: which one. result: what came of it.
// going: the days on which you said that you will come. prizes: how often you were in the first three.
export const fields = () => ({ visit: null, going: [], prizes: 0 });

export const rules = {
  // The tech event of a day, or null.
  techEventOn(day) {
    const id = EVENT_DAYS[((day - 1) % CYCLE) + 1];
    return id ? { id, day, ...TECH_EVENTS[id], ...this.b.techEvents[id] } : null;
  },
  get techEvent() {
    return this.techEventOn(this.day);
  },
  nextTechEvent(after = this.day) {
    let day = after + 1;
    while (!this.techEventOn(day)) day++;
    return this.techEventOn(day);
  },
  // "Thursday", or "Thursday next week" when there is another one before it.
  dayName(day) {
    const d = day - this.day,
      name = WEEK[(day - 1) % 7];
    return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d < 7 ? name : `${name}, in ${d} days`;
  },
  whyTechEvent() {
    const e = this.techEvent,
      hour = this.minuteOfDay / 60;
    if (!e) {
      const next = this.nextTechEvent();
      return `Next: ${next.name}, ${this.dayName(next.day)}`;
    }
    if (this.s.today.techevent) return 'You were there today';
    if (e.needs === 'launched' && !this.launched) return 'Build something first';
    if (hour < e.from) return `${e.name}, from ${e.from}:00`;
    if (hour >= e.until) return 'Too late, it began without you';
    return this.s.needs.energy < (e.energy || 0) ? 'Too tired for a whole day' : '';
  },
  goingTo(day) {
    const s = this.s;
    s.going = s.going.includes(day) ? s.going.filter(d => d !== day) : [...s.going, day];
  },

  /* ---- at the event ---- */
  startTechEvent() {
    const e = this.techEvent,
      all = e.cards.map((_, i) => i),
      parts = [...new Set(e.cards.map(c => c.part))];
    this.s.today.techevent = 1;
    // A hackathon has one card for each part. Anywhere else, one thing happens.
    this.s.visit = {
      id: e.id,
      at: 0,
      score: 0,
      cards: parts.map(p => this.pick(all.filter(i => e.cards[i].part === p))),
      result: null,
      end: null,
    };
  },
  get visitCard() {
    const v = this.s.visit;
    return v && TECH_EVENTS[v.id].cards[v.cards[v.at]];
  },
  // With what you learned, more goes well.
  visitChance({ p, helps = [] }) {
    const T = this.b.techEvents,
      best = Math.max(0, ...helps.map(id => this.skillIn(id)));
    return p === undefined ? 1 : Math.min(T.chanceMax, p + best * T.perSkill);
  },
  answerVisit(i) {
    const v = this.s.visit,
      c = this.visitCard?.choices[i],
      T = this.b.techEvents;
    if (!c || v.result || v.end) return;
    const good = this.rnd() < this.visitChance(c),
      [text, all] = good ? c.win : c.lose,
      fx = this.realFx(all);
    this.give(fx);
    if (good) v.score += c.big ? T.big : T.good;
    v.result = { text, fx, good: c.p === undefined ? null : good };
  },
  nextVisit() {
    const v = this.s.visit;
    if (!v?.result) return;
    v.result = null;
    if (++v.at < v.cards.length) return;
    v.at--;
    this.visitEnds();
  },
  visitEnds() {
    const s = this.s,
      v = s.visit,
      T = this.b.techEvents,
      { teaches } = this.visitCard;
    v.end = { fx: this.realFx(T.all[v.id]) };
    if (teaches) {
      this.practise(teaches, T.teaches);
      v.end.teaches = teaches;
    }
    // Somebody who already built something was there too, and now knows your face.
    const met = this.pick(this.openBuilders);
    this.netWarm(met, T.net);
    v.end.met = met;
    if (v.id === 'hackathon') {
      if (s.campus.mates.length || s.staff.length) v.score += T.team;
      const place = T.places.findIndex(min => v.score >= min);
      v.end.place = place;
      if (place >= 0) {
        s.prizes++;
        const prize = { cash: T.prize[place], hype: T.prizeHype[place] };
        v.end.fx = { ...v.end.fx, ...prize };
      }
    }
    v.end.fx = this.realFx(v.end.fx);
    this.give(v.end.fx, 'prize');
  },
  leaveTechEvent() {
    const v = this.s.visit;
    if (!v?.end) return;
    this.s.visit = null;
    this.step(this.b.techEvents[v.id].minutes);
  },
  // In the morning: only the one that you wanted to go to comes up on the screen.
  techEventMorning() {
    const s = this.s,
      e = this.techEvent;
    s.going = s.going.filter(d => d >= this.day);
    if (!e) return;
    this.alert({
      kind: 'startup',
      title: `${e.name}, today from ${e.from}:00`,
      text: e.what,
      go: `calendar:${this.day}`,
      need: s.going.includes(this.day),
    });
  },

  /* ---- the calendar ---- */
  // Everything that you know about a day: { kind, text, note }. A surprise CA is a surprise, so it is not here.
  agenda(day) {
    const s = this.s,
      out = [],
      p = this.atSchool && this.planOf(day),
      e = this.techEventOn(day),
      N = this.b.pitchNight,
      wd = (day - 1) % 7,
      { job } = this;
    if (p) {
      const hours = `${this.b.school.classFromHour}:00 to ${this.b.school.classUntilHour}:00`;
      out.push({
        kind: p.exam ? 'exam' : 'school',
        text: `${p.exam ? 'Exam: ' : ''}${p.subject.name}`,
        note: `Come in from ${hours}`,
      });
    }
    if (this.atSchool && !s.school.paid && day === this.day - this.weekday + FRIDAY - 1)
      out.push({ kind: 'exam', text: 'Last day for the school fees', note: '' });
    if (job && day >= s.job.since && job.days.includes(wd))
      out.push({ kind: 'work', text: job.name, note: `${job.firm}, ${job.from}:00 to ${job.to}:00` });
    if (s.gig && Math.floor(s.gig.due / DAY) + 1 === day)
      out.push({ kind: 'work', text: 'Work for your client', note: `Ready by ${this.dueText(s.gig.due)}` });
    if (s.workplace && day === s.paidUntil + 1)
      out.push({ kind: 'work', text: 'Rent of the office', note: money(this.workplaceInfo.rent) });
    if (this.reviewDay === day)
      out.push({
        kind: 'work',
        text: 'Your investors come',
        note: `${this.b.backers.fromHour}:00. You promised something`,
      });
    if (e) out.push({ kind: 'tech', text: e.name, note: `Founders hub, from ${e.from}:00`, event: e });
    if (wd === FRIDAY)
      out.push({ kind: 'tech', text: 'Pitch Night', note: `Founders hub, ${N.fromHour}:00 to ${N.untilHour}:00` });
    return out;
  },
};
