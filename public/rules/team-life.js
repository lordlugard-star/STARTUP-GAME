// The day of your team: they sign in, work on something, get stuck, help each other and ask for more hands.
// The words are in team-life.js, the numbers under staff.life in balance.json. The chat itself is in rules/team.js.
import * as W from '../team-life.js';
import { CIRCLES } from '../story.js';
import { cap } from './common.js';

const STUCK_AT = ['build', 'test', 'bring', 'hype', 'social']; // the kinds of work that can go wrong

// teamSaid: which lines were used, so that nobody repeats them. wish: you said that you would hire somebody.
// On each person: comes (when they arrive today), signed (when they did), task { kind, name, size, done },
// last (what they finished), week (the last days: in, late or off), stuck { n, t, tried }.
export const fields = () => ({ teamSaid: {}, teamSaidOn: {}, wish: null, askedHands: 0 });

export const rules = {
  /* ---- when they are there ---- */
  restDay(day = this.day) {
    return this.b.staff.restDays.includes((day - 1) % 7);
  },
  // A contract does not end on a day when nobody works.
  lastDay(day) {
    while (this.restDay(day)) day++;
    return day;
  },
  // The minute of the day at which somebody starts. Whoever is not late starts at nine.
  startsAt(p) {
    const from = this.b.staff.fromHour * 60;
    return p.comes?.day === this.day ? Math.max(from, p.comes.at) : from;
  },
  isHere(p) {
    return !!p.signed && !this.restDay() && p.off !== this.day && this.minuteOfDay < this.b.staff.toHour * 60;
  },
  get here() {
    return this.s.staff.filter(p => this.isHere(p));
  },
  // Why nobody can answer you now. '' when somebody is there.
  get whyQuiet() {
    const B = this.b.staff,
      day = this.day,
      next = this.restDay(day + 1) ? 'on Monday' : 'tomorrow';
    if (this.here.length || !this.s.staff.length) return '';
    if (this.restDay()) return `It is Sunday. Everybody is at home until tomorrow, ${B.fromHour}:00.`;
    if (this.minuteOfDay >= B.toHour * 60) return `They went home. They are back ${next} at ${B.fromHour}:00.`;
    return this.atWork.length ? `Nobody is here yet. They start at ${B.fromHour}:00.` : 'Everybody has the day off.';
  },
  planArrivals() {
    const L = this.b.staff.life;
    for (const p of this.s.staff) {
      const late = this.rnd() < (p.flaky ? L.lateFlaky : p.mood < L.lowMood ? L.lateSad : 0),
        [a, b] = late ? L.late : L.early;
      p.comes = { day: this.day, at: this.b.staff.fromHour * 60 + a + Math.floor(this.rnd() * (b - a)) };
      if (this.restDay() || p.off === this.day) this.mark(p, 'off');
    }
  },
  mark(p, how) {
    p.week = [...(p.week || []).filter(x => x.day !== this.day), { day: this.day, how }].slice(-7);
  },
  wasLate(p) {
    return !!p.week?.some(x => x.how === 'late');
  },
  // Every step of the clock: whoever comes in writes their name and what they work on.
  signIns() {
    const from = this.b.staff.fromHour * 60,
      m = this.minuteOfDay;
    if (this.restDay() || m < from + this.b.staff.life.early[0] || m >= this.b.staff.toHour * 60) return;
    for (const p of this.atWork) {
      const at = p.comes?.day === this.day ? p.comes.at : from + this.b.staff.life.early[0];
      if (p.signed || m < at) continue;
      const late = at > from && p.day !== this.day,
        slept = p.stuck;
      p.signed = Math.floor(this.s.t);
      p.stuck = null;
      if (!p.task || p.task.kind !== this.forTask(p, () => this.workKind(p))) this.nextTask(p);
      this.mark(p, late ? 'late' : 'in');
      this.write(p, this.line(late ? 'late' : p.task.done > 0 ? 'again' : 'start', W.SIGN_IN, p), false, 'sign');
      if (slept) this.sayLater(p, this.line('SLEPT', W, p), 12);
    }
  },

  /* ---- what they work on ---- */
  // What there is to do now for this person's job.
  workKind(p) {
    if (p.role === 'social') return 'social';
    if (p.role === 'secretary') return 'desk';
    if (p.role === 'finance') return 'books';
    if (p.role === 'builder') return this.nextLevel ? 'build' : 'idle';
    if (p.role === 'tester') return this.s.bugs >= 1 ? 'test' : this.nextLevel ? 'help' : 'idle';
    return !this.launched || this.needsSale ? 'wait' : this.canBring && this.openCircles.length ? 'bring' : 'hype';
  },
  // On two products it is one after the other, but nobody waits at one while there is work at the other.
  nextTask(p) {
    const on = this.worksOn(p),
      next = [...on, ...on].slice(on.indexOf(p.task?.in) + 1).slice(0, on.length),
      busy = id => !['idle', 'wait'].includes(this.inside(id, () => this.workKind(p)));
    const id = (on.length > 1 && next.find(busy)) || next[0];
    this.inside(id, () => this.takesTask(p));
  },
  takesTask(p) {
    const kind = this.workKind(p),
      [a, b] = this.b.staff.life.taskDays,
      busy = [p.last?.name, ...this.s.staff.map(x => x.task?.name)],
      list = kind === 'build' ? W.TASKS.build[this.s.idea] || W.TASKS.build.none : W.TASKS[kind],
      free = list.filter(name => !busy.some(x => x?.startsWith(name))),
      name = this.unused('task:' + kind, free.length ? free : list),
      circle = kind === 'bring' ? CIRCLES[this.pick(this.openCircles)].name.toLowerCase() : '';
    p.task = { kind, name: name.replace('{circle}', circle), size: +(a + this.rnd() * (b - a)).toFixed(2), done: 0 };
    p.task.in = this.s.sid;
    if (this.severalProducts && STUCK_AT.includes(kind) && !this.isHelper(p)) p.task.name += ` (${this.s.name})`;
  },
  // part is the part of a full day. It is the same work that gives you points, so a better person is done sooner.
  taskWork(p, part) {
    const T = p.task;
    if (!T) return;
    T.done += part * this.outputOf(p);
    if (T.done < T.size || p.stuck) return;
    p.last = { name: T.name, day: this.day };
    this.nextTask(p);
    this.write(p, this.line('DONE', W, p));
  },
  taskPart(p) {
    return p.task ? Math.min(0.99, p.task.done / p.task.size) : 0;
  },
  // A problem slows them down until somebody helps.
  speedOf(p) {
    return p.stuck ? this.b.staff.life.stuckSpeed : 1;
  },

  /* ---- stuck, and helped ---- */
  problemOf(p) {
    return p.stuck && W.PROBLEMS[p.role][p.stuck.n];
  },
  get stuckOne() {
    return this.here.find(p => p.stuck) || null;
  },
  // Who can help: first somebody with the same job, then the one who knows most.
  helperFor(p) {
    const same = x => (x.role === p.role ? 1 : 0);
    return (
      this.here
        .filter(
          x => x !== p && !['secretary', 'finance'].includes(x.role) && !x.stuck && !p.stuck?.tried.includes(x.id),
        )
        .sort((x, y) => same(y) - same(x) || y.skill - x.skill)[0] || null
    );
  },
  getStuck(p) {
    if (!p || !this.isHere(p) || this.stuckOne || !STUCK_AT.includes(p.task?.kind)) return;
    const all = W.PROBLEMS[p.role],
      x = this.unused('stuck:' + p.role, all),
      helper = this.helperFor(p),
      L = this.b.staff.life;
    p.stuck = { n: all.indexOf(x), t: this.s.t, tried: [] };
    this.write(p, this.fill(x.text, p), !helper && !this.secHandles('team')); // only when nobody else can help do you have to know
    if (helper) this.helpSoon(p, helper);
    this.soon(L.aloneMinutes, 'findsOut', { who: p.id, t: p.stuck.t });
  },
  helpSoon(p, helper, wait) {
    const [a, b] = this.b.staff.life.helpMinutes;
    this.soon(wait ?? a + this.rnd() * (b - a), 'mateHelps', { who: p.id, by: helper.id, t: p.stuck.t });
  },
  // x says which problem it was, because it can be solved in the meantime.
  stillStuck({ who, t }) {
    const p = this.person(who);
    return p?.stuck?.t === t && this.isHere(p) ? p : null;
  },
  mateHelps(x) {
    const p = this.stillStuck(x);
    let by = this.person(x.by);
    if (!p || p.stuck.tried.includes(x.by)) return;
    if (!by || !this.isHere(by) || by.stuck) by = this.helperFor(p);
    if (!by) return;
    const L = this.b.staff.life;
    p.stuck.tried.push(by.id);
    if (by.skill < L.wrongUnder && this.rnd() < L.wrongChance) {
      this.write(by, this.unused('WRONG', W.WRONG));
      this.sayLater(p, this.line('WORSE', W, p, { b: by.name }), 9);
      this.forTask(p, () => (this.s.bugs += L.wrongBugs));
      const other = this.helperFor(p);
      if (other) return this.helpSoon(p, other);
      const text = 'Still stuck, and nobody else knows it. Can you look?';
      return this.alert({ kind: 'team', title: `${p.name}, in the team chat`, text, go: 'app:work', need: true });
    }
    this.write(by, this.fill(this.problemOf(p).help, p));
    this.cheer(by.id, L.helpMood);
    this.soon(8, 'solved', { ...x, by: by.id });
  },
  solved(x) {
    const p = this.stillStuck(x);
    if (!p) return;
    this.write(p, this.fill(this.problemOf(p).thanks, p));
    p.stuck = null;
    this.cheer(p.id, this.b.staff.life.helpMood);
  },
  findsOut(x) {
    const p = this.stillStuck(x);
    if (!p) return;
    p.stuck = null;
    this.write(p, this.line('ALONE', W, p));
  },
  whyStuckSay(how) {
    const p = this.stuckOne;
    if (!p) return 'Solved';
    if (how === 'look') return this.s.needs.energy < 15 ? 'You are too tired' : '';
    return how === 'ask' && !this.helperFor(p) ? 'Nobody else is free' : '';
  },
  // by: who writes it in the chat, you or your secretary.
  answerStuck(how, by = 'me') {
    if (!W.STUCK_SAY[how] || this.whyStuckSay(how)) return;
    const p = this.stuckOne,
      L = this.b.staff.life,
      x = { who: p.id, t: p.stuck.t },
      { text } = W.STUCK_SAY[how];
    if (how === 'look') {
      this.write('me', this.fill(this.problemOf(p).help, p));
      this.give({ energy: -L.lookEnergy });
      this.cheer(p.id, L.lookMood);
      p.stuck.tried = this.s.staff.map(q => q.id); // nobody else answers any more
      return this.soon(6, 'solved', x);
    }
    const helper = this.helperFor(p);
    this.write(by, this.fill(text, p, { b: helper?.name }));
    if (how === 'ask') return this.helpSoon(p, helper, 5);
    p.stuck = null;
    this.nextTask(p);
    this.sayLater(p, this.line('DROPPED', W, p));
  },

  /* ---- too much work ---- */
  // Days until the next level at the speed of the builders you have.
  get daysToLevel() {
    const B = this.b.staff,
      a = this.crew.filter(p => p.role === 'builder').reduce((n, p) => n + this.outputOf(p), 0);
    return this.nextLevel
      ? Math.ceil(
          (this.nextLevel.pointsToReach - this.s.points) / (Math.max(a, 0.5) * B.roles.builder.perDay.buildPoints),
        )
      : 0;
  },
  // The job that is missing in your team, by the real numbers, or ''.
  get handsNeeded() {
    const L = this.b.staff.life,
      { s, crew } = this,
      has = role => crew.filter(p => p.role === role).length;
    if (!this.launched || !crew.length) return '';
    if (s.bugs >= L.bugsEach * (has('tester') + 1)) return 'tester';
    if (!has('promoter') && !this.needsSale && s.hype < L.quietHype && crew.length > 1) return 'promoter';
    return this.nextLevel && this.daysToLevel > L.levelDays && has('builder') < 3 ? 'builder' : '';
  },
  wishFor(role, by) {
    this.s.wish = { role, by, day: this.day };
  },
  // Somebody new sits down.
  newFace(p) {
    const w = this.s.wish,
      by = w?.role === p.role && this.person(w.by),
      other = by || this.here.find(x => x !== p);
    if (w?.role === p.role) this.s.wish = null;
    if (by) for (const x of this.s.staff) if (x !== p) this.cheer(x.id, this.b.staff.life.wishKept);
    if (other)
      this.sayLater(
        other,
        by ? W.WISH.kept.replace('{name}', p.name) : this.line('GREET_NEW', W, other, { name: p.name }),
        7,
      );
  },
  goneFace(p) {
    const other = this.s.staff.find(x => x !== p);
    if (other) this.soon(60 * 11, 'teamMisses', { name: p.name });
  },
  teamMisses({ name }) {
    const p = this.here[0];
    if (p) this.write(p, this.line('MISS', W, p, { name }));
  },
  // You promised to hire, and nobody came.
  wishMorning() {
    const w = this.s.wish,
      L = this.b.staff.life;
    if (!w || this.day - w.day < L.wishDays) return;
    this.s.wish = null;
    const p = this.person(w.by) || this.atWork[0];
    if (!p) return;
    for (const x of this.s.staff) this.cheer(x.id, L.wishBroken);
    this.sayLater(p, W.WISH.broken, 180);
  },

  /* ---- words ---- */
  // Takes a line that was not used yet. When all are used, it starts again, but never with the last one.
  unused(key, list) {
    const said = (this.s.teamSaid[key] ||= []);
    let free = list.filter(x => !said.includes(x));
    if (!free.length) {
      const last = said.at(-1);
      this.s.teamSaid[key] = [];
      free = list.length > 1 ? list.filter(x => x !== last) : list;
    }
    const x = this.pick(free);
    this.s.teamSaid[key].push(x);
    return x;
  },
  line(key, from, p, more) {
    return this.fill(this.unused(key, from[key]), p, more);
  },
  fill(text, p, more) {
    return p ? this.forTask(p, () => this.fills(text, p, more)) : this.fills(text, p, more);
  },
  // The name of the product that has the most users, or that is not in front.
  get bestName() {
    return [...this.productList].sort((a, b) => b.users - a.users)[0].name;
  },
  get otherName() {
    const { s } = this;
    return s.parked[0]?.name || s.name;
  },
  fills(text, p, more = {}) {
    const s = this.s,
      words = {
        a: p?.name,
        b: this.here.find(x => x !== p)?.name || 'boss',
        it: s.name,
        other: this.otherName,
        best: this.bestName,
        task: p?.task?.name || 'my work',
        last: p?.last?.name || 'my work',
        part: Math.floor(this.taskPart(p || {}) * 100),
        bugs: Math.round(s.bugs),
        users: Math.floor(s.users).toLocaleString('en'),
        gap: this.nextLevel ? Math.max(1, Math.ceil(this.nextLevel.pointsToReach - s.points)) : 0,
        days: this.daysToLevel,
        dish: W.DISHES[(p?.seed || 0) % W.DISHES.length],
        ...Object.fromEntries(Object.entries(more).filter(([, v]) => v !== undefined)),
      };
    return cap(text.replace(/\{(\w+)\}/g, (_, k) => words[k]));
  },
  // They need a moment to write. minutes is time in the game.
  sayLater(p, text, minutes = 3 + this.rnd() * 6) {
    this.soon(minutes, 'saysNow', { who: p.id, text });
  },
  saysNow({ who, text }) {
    const p = this.person(who);
    if (p) this.write(p, text);
  },
  // Who writes right now, for the three dots.
  get writing() {
    const x = this.s.soon.find(x => x.rule === 'saysNow' && x.t - this.s.t < this.b.staff.life.dots);
    return (x && this.person(x.data.who)?.name) || '';
  },
  // One person says something about what is really happening, and sometimes another one answers.
  teamTalk(p, small) {
    const s = this.s,
      L = this.b.staff.life,
      ok = W.LIVE_TALK.filter(
        x =>
          (!x.by || x.by === p.role) &&
          this.day - (s.teamSaidOn[x.id] ?? -99) >= L.talkDays &&
          this.forTask(p, () => x.when(this, p)),
      );
    if (!ok.length || this.rnd() > L.liveTalk) return this.write(p, this.unused('small:' + p.role, small));
    const x = this.pick(ok),
      other = this.here.find(q => q !== p);
    s.teamSaidOn[x.id] = this.day;
    this.write(p, this.fill(x.text, p));
    if (x.reply && other) this.sayLater(other, this.fill(x.reply, other));
  },

  /* ---- talking with one of them ---- */
  whyTalk(p, kind) {
    if (!this.isHere(p)) return 'Not here now';
    if (kind === 'praise' && !(p.last && this.day - p.last.day < 2)) return 'When something is finished';
    return this.s.today[`${kind}:${p.id}`] ? 'Done today' : '';
  },
  askHow(id) {
    const p = this.person(id);
    if (!p || this.whyTalk(p, 'how')) return;
    this.s.today[`how:${id}`] = 1;
    this.write('me', `${p.name}, how is it going?`);
    this.sayLater(p, this.howIsIt(p));
  },
  // The true answer.
  howIsIt(p) {
    const n = this.forTask(p, () => W.HOW.findIndex(x => x.when(this, { ...p, part: this.taskPart(p) })));
    return this.fill(this.unused('how:' + n, W.HOW[n].text), p);
  },
  praise(id) {
    const p = this.person(id);
    if (!p || this.whyTalk(p, 'praise')) return;
    this.s.today[`praise:${id}`] = 1;
    this.write('me', `${p.name}, good work: ${p.last.name}.`);
    this.cheer(id, this.b.staff.life.praise);
    this.sayLater(p, this.line('PRAISED', W, p));
  },
  // What one person answers to one of your four buttons.
  replyTo(kind, p) {
    if (kind === 'report') return this.howIsIt(p);
    if (kind === 'food') return this.line('food', W.REPLIES, p);
    if (kind === 'push' && p.stuck) return W.REPLIES.stuckPush;
    const feels = p.mood >= 75 ? 'happy' : p.mood >= 45 ? 'ok' : 'low';
    return this.fill(this.unused(kind + feels, W.REPLIES[kind][feels]), p);
  },
  afterFood() {
    const p = this.here.length && this.pick(this.here);
    if (p) this.write(p, this.line('after', W.REPLIES, p));
  },
  // The people in the chat of an older save, and problems that do not exist any more.
  upgradeTeamLife() {
    for (const p of this.s.staff) if (p.stuck && !W.PROBLEMS[p.role]?.[p.stuck.n]) p.stuck = null;
  },
};
