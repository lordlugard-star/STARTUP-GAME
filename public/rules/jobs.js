// Jobs: shifts at fixed hours, and small jobs for clients that you do at your desk.
import { SHIFTS, GIGS, SCAMS, JOB_SAYS as SAYS } from '../jobs.js';
import { DAY, WEEK, money, clamp, put } from './common.js';

// board: the ads you see. job: your fixed job. gig: the small job you are doing. stars: what clients think of you, 0 to 5.
export const fields = () => ({ board: [], job: null, gig: null, stars: 3, jobsDone: 0 });

export const adOf = id => SHIFTS[id] || GIGS[id] || SCAMS[id];
export const daysText = days =>
  days.length > 2 && days.every((d, i) => !i || d === days[i - 1] + 1)
    ? `${WEEK[days[0]]} to ${WEEK[days.at(-1)]}`
    : days.map(d => WEEK[d]).join(' and ');

export const rules = {
  get job() {
    return SHIFTS[this.s.job?.id];
  },
  get gig() {
    return GIGS[this.s.gig?.id];
  },
  // Does this shift leave time for class? Class needs three hours and must start before 14:00.
  clash(ad) {
    const S = this.b.school,
      long = this.b.careActions.class.minutes / 60,
      days = ad.days.filter(d => d < 5);
    if (!this.atSchool || !days.length || ad.from >= S.classUntilHour + long) return null;
    if (ad.from >= S.classFromHour + long)
      return { hard: false, text: `Go to class before ${ad.from - long}:00 on those days` };
    if (ad.to < S.classUntilHour) return { hard: false, text: `You can only start class at ${ad.to}:00` };
    return { hard: true, text: `You miss class on ${daysText(days)}` };
  },
  // Free hours for your startup on a school day with this job: awake from 7:00 to midnight.
  hoursLeft(ad) {
    return 17 - (ad.to - ad.from) - (this.atSchool && !this.clash(ad)?.hard && ad.days.some(d => d < 5) ? 3 : 0);
  },
  dueText(t) {
    return `${WEEK[Math.floor(t / DAY) % 7]} ${String(Math.floor((t % DAY) / 60)).padStart(2, '0')}:00`;
  },

  /* ---- finding work ---- */
  jobsMorning() {
    const s = this.s,
      J = this.b.jobs;
    s.board = s.board.filter(x => x.until > this.day && x.state !== 'no');
    const have = id => s.board.some(x => x.id === id) || s.job?.id === id || s.gig?.id === id;
    const fill = (list, max, chance = 1) => {
      const free = Object.keys(list).filter(id => !have(id));
      let n = s.board.filter(x => list[x.id]).length;
      while (n++ < max && free.length && this.rnd() < chance) {
        const [id] = free.splice(Math.floor(this.rnd() * free.length), 1);
        s.board.push({ id, until: this.day + 2 + Math.floor(this.rnd() * 4), state: '' });
      }
    };
    fill(SHIFTS, J.shifts);
    fill(GIGS, J.gigs);
    fill(SCAMS, 1, J.scamChance);
  },
  whyApply(id) {
    const s = this.s,
      ad = adOf(id),
      x = s.board.find(x => x.id === id);
    if (!x) return 'The ad is gone';
    if (x.state === 'wait') return 'Waiting for an answer';
    if (x.state === 'no') return 'They said no';
    if (ad.asks) return s.cash < ad.asks ? `You need ${money(ad.asks)}` : '';
    if (SHIFTS[id] && s.job) return 'Leave your other job first';
    if (GIGS[id] && s.gig) return 'Finish your other job first';
    if (ad.grade && !(s.school?.grade >= ad.grade)) return `Needs ${ad.grade} out of 20 at school`;
    return s.stars < (ad.stars || 0) ? `Needs ${ad.stars} stars` : '';
  },
  applyChance() {
    const J = this.b.jobs;
    return Math.min(0.95, J.chance + (this.s.stars - 3) * J.chancePerStar);
  },
  apply(id) {
    if (this.whyApply(id)) return;
    const ad = adOf(id);
    this.s.board.find(x => x.id === id).state = 'wait';
    this.book(-(ad.asks || 0), 'apply', ad.firm);
    this.soon(this.b.jobs.answerMinutes * (0.5 + this.rnd()), 'jobAnswer', id);
  },
  jobAnswer(id) {
    const s = this.s,
      ad = adOf(id),
      x = s.board.find(x => x.id === id);
    if (ad.asks) {
      if (x) x.state = 'no';
      s.needs.fun = clamp(s.needs.fun - 10, 1);
      return this.tell(ad.firm, SAYS.scam);
    }
    const busy = SHIFTS[id] ? s.job : s.gig;
    if (busy || this.rnd() > this.applyChance()) {
      if (x) x.state = 'no';
      return this.tell(ad.firm, this.pick(SAYS.no));
    }
    s.board = s.board.filter(y => y !== x);
    if (GIGS[id]) {
      const due = Math.floor(s.t / DAY + ad.days) * DAY + 20 * 60;
      s.gig = { id, left: ad.hours, due };
      return this.tell(ad.firm, put(SAYS.gigYes, { due: this.dueText(due) }));
    }
    let first = this.day + 1;
    while (!ad.days.includes((first - 1) % 7)) first++;
    s.job = { id, since: first, missed: 0 };
    this.tell(
      ad.firm,
      put(SAYS.yes, { days: daysText(ad.days), from: ad.from, to: ad.to, first: WEEK[(first - 1) % 7] }),
    );
  },
  addStars(v) {
    this.s.stars = clamp(+(this.s.stars + v).toFixed(1), 0, 5);
  },

  /* ---- shifts ---- */
  get shiftToday() {
    return !!this.job && this.day >= this.s.job.since && this.job.days.includes(this.weekday);
  },
  get shiftTarget() {
    return this.job.at === 'desk' ? 'desk' : 'in:' + this.job.at;
  },
  whyShift() {
    const j = this.job,
      hour = this.minuteOfDay / 60;
    if (!j) return 'You have no fixed job';
    if (!this.shiftToday) return `You work ${daysText(j.days)}`;
    if (this.s.today.shift) return this.s.today.shift === 'done' ? 'Done for today' : 'You are too late today';
    if (hour < j.from - 1) return `Starts at ${j.from}:00`;
    return hour >= j.from + 1 ? 'You are too late today' : '';
  },
  // It is time, and you did not say yet if you go. The screen asks, and the clock waits.
  get shiftCalls() {
    const s = this.s;
    return !!this.job && !this.whyShift() && !s.today.noShift && !s.queue.some(a => a.id === 'shift');
  },
  // "Not today": you miss it, and they count that.
  skipShift() {
    if (!this.shiftCalls) return;
    this.s.today.noShift = 1;
    const left = this.b.jobs.missesAllowed - this.s.job.missed - 1;
    this.on(
      'toast',
      left ? 'They will notice. Miss it again and you lose the job.' : 'Without you, they will look for somebody else.',
    );
  },
  shiftStarts(a) {
    const s = this.s,
      left = this.job.to * 60 - this.minuteOfDay;
    s.today.shift = 'started';
    a.until = s.t + left;
    a.length = left;
  },
  shiftDone() {
    const s = this.s,
      j = this.job;
    s.today.shift = 'done';
    this.book(j.pay, 'shift', j.firm);
    s.jobsDone++;
    this.addStars(0.1);
    this.tell(j.firm, put(SAYS.paid, { pay: money(j.pay) }), false);
  },
  missShift() {
    const s = this.s,
      { firm } = this.job;
    s.today.shift = 'missed';
    if (++s.job.missed < this.b.jobs.missesAllowed) return this.tell(firm, SAYS.late);
    this.addStars(-0.6);
    s.job = null;
    this.tell(firm, SAYS.fired);
  },
  quitJob() {
    this.s.job = null;
    if (this.s.queue[0]?.id === 'shift') this.finish();
  },

  /* ---- small jobs ---- */
  gigWork(hours) {
    const s = this.s,
      ad = this.gig;
    s.gig.left -= hours;
    if (s.gig.left > 0) return;
    s.gig = null;
    s.jobsDone++;
    this.addStars(0.3);
    this.finish();
    const pay = money(ad.pay);
    if (ad.slow) {
      this.tell(ad.firm, SAYS.gigSlow);
      this.soon((1 + Math.floor(this.rnd() * 3)) * DAY, 'gigPaid', { firm: ad.firm, pay: ad.pay });
    } else {
      this.book(ad.pay, 'gig', ad.firm);
      this.tell(ad.firm, put(this.pick(SAYS.gigDone), { pay }), false);
    }
  },
  gigPaid({ firm, pay }) {
    this.book(pay, 'gig', firm);
    this.tell(firm, put(SAYS.gigPaid, { pay: money(pay) }), false);
  },

  // Every step of the clock.
  jobsTick() {
    const s = this.s,
      hour = this.minuteOfDay / 60;
    if (s.gig && s.t > s.gig.due) {
      const { firm } = this.gig;
      s.gig = null;
      this.addStars(-0.7);
      this.tell(firm, SAYS.gigLate);
      if (s.queue[0]?.id === 'gig') this.finish();
    }
    if (!this.shiftToday) return;
    const j = this.job,
      going = s.queue.some(a => a.id === 'shift');
    if (!s.today.shiftSoon && hour >= j.from - 1 && hour < j.from) {
      s.today.shiftSoon = 1;
      this.tell(j.firm, put(SAYS.soon, { from: j.from }));
    }
    if ((!s.today.shift && hour >= j.from + 1 && !going) || (s.today.shift === 'started' && !going)) this.missShift();
  },
};
