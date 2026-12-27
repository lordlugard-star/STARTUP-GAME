// A reason to go to your office: once a day somebody of your team shows you their work or a problem, and you decide.
// What comes of it, you hear one to three days later. The words are in desk-asks.js, the numbers under deskAsks in balance.json.
import { ASKS, CALLS, LATER, SINCE } from '../desk-asks.js';
import { WEEK, clamp, put } from './common.js';

// desk.call: who waits for you, { day, who }. desk.open: the talk now, { id, who, name, text, picks, step, ... }.
// desk.last: what came of the last one, { day, good }, until somebody mentions it.
export const fields = () => ({ desk: { call: null, open: null, last: null } });

export const rules = {
  // Every step of the clock. Not on the day when your investors come: one thing at a time.
  deskMorning() {
    const { desk, workplace } = this.s,
      { fromHour } = this.b.deskAsks;
    if (!workplace || !this.launched || desk.call?.day === this.day || this.reviewDay === this.day) return;
    if (this.minuteOfDay < fromHour * 60) return;
    const all = this.here.filter(p => this.sits(p)),
      new_ = all.filter(p => p.id !== desk.call?.who);
    if (!all.length) return;
    const p = this.pick(new_.length ? new_ : all);
    desk.call = { day: this.day, who: p.id };
    this.write(p, this.vary('desk.call', CALLS));
  },
  // Who waits for you in the office now, or nothing.
  get deskWaits() {
    const { call, open } = this.s.desk,
      p = !open && call?.day === this.day && !call.done && this.person(call.who);
    return p && this.isHere(p) ? p : null;
  },
  startDeskAsk() {
    const p = this.deskWaits,
      { desk } = this.s;
    if (!p) return;
    const fits = ASKS.map(a => ({ when: () => (!a.role || a.role === p.role) && (!a.when || a.when(this)) })),
      ask = ASKS[this.nextLine('desk.ask', fits)],
      others = this.here.filter(x => x.id !== p.id && !this.isHelper(x)),
      // The same names in the question, in your answers and in what comes later.
      names = { name: p.name, mate: this.pick(others.length ? others : this.s.staff).name, town: this.trueWords.town },
      { last } = desk;
    desk.call.done = 1;
    desk.last = null;
    desk.open = {
      ...{ id: ask.id, who: p.id, name: p.name, role: p.role, step: 'ask', names },
      since: last ? this.vary(`desk.since.${last.good}`, SINCE[last.good], { when: this.deskWhen(last.day) }) : '',
      text: this.vary(`desk.${ask.id}`, ask.say, names),
    };
  },
  deskWhen(day) {
    return day === this.day - 1 ? 'yesterday' : `on ${WEEK[(day - 1) % 7]}`;
  },
  get deskPicks() {
    const { open } = this.s.desk;
    return ASKS.find(a => a.id === open?.id)?.picks || [];
  },
  deskText(text, names) {
    return put(text, { ...this.trueWords, ...names });
  },
  whyDeskPick(i) {
    const { cost = 0 } = this.deskPicks[i];
    return cost > this.s.cash ? 'Not enough cash' : '';
  },
  answerDesk(i) {
    const { desk } = this.s,
      { open } = desk,
      x = this.deskPicks[i],
      p = this.person(open?.who),
      { days, skill } = this.b.deskAsks;
    if (!x || open.step !== 'ask' || this.whyDeskPick(i)) return;
    if (x.cost) this.book(-x.cost, 'desk', open.name);
    if (x.fx) this.give(x.fx);
    if (x.all) for (const q of this.s.staff) this.cheer(q.id, x.all);
    if (p) this.cheer(p.id, x.mood);
    const good = this.rnd() < clamp(x.chance + ((p?.skill ?? 1) - 1) * skill, 0.05, 0.95),
      wait = days[0] + this.rnd() * (days[1] - days[0]);
    this.soon(Math.round(wait * 1440), 'deskNews', {
      id: open.id,
      i,
      good,
      day: this.day,
      who: open.who,
      names: open.names,
    });
    Object.assign(open, { step: 'end', said: this.deskText(x.say, open.names), reply: x.reply, mood: x.mood });
  },
  endDesk() {
    this.s.desk.open = null;
  },
  // What came of it.
  deskNews({ id, i, good, day, who, names }) {
    const x = ASKS.find(a => a.id === id)?.picks[i],
      p = this.person(who);
    if (!x) return;
    const { text, fx, mood = good ? 4 : 0 } = x[good ? 'win' : 'lose'],
      { grow, ...rest } = fx,
      n = Math.round(this.s.users * (grow || 0));
    this.give(rest);
    if (grow > 0) this.crowd(Math.max(2, n));
    else if (grow) this.give({ people: Math.min(-1, n) });
    if (p) this.cheer(p.id, mood);
    this.s.desk.last = { day, good: +good };
    const news = this.deskText(text, names);
    if (p) this.write(p, `${this.vary('desk.later', LATER, { when: this.deskWhen(day) })} ${news}`);
    this.alert({
      kind: 'team',
      title: good ? 'What you decided worked' : 'What you decided went wrong',
      text: `${names.name}, ${this.deskWhen(day)}: ${news}`,
      go: 'app:work',
      need: true,
    });
  },
  // Something in the save that does not exist any more.
  dropDesk() {
    if (this.s.desk.open && !this.deskPicks.length) this.s.desk.open = null;
  },
};
