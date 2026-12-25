// Phone calls with your parents: what they talk about, what you answer, and the lies that come out later.
import { CALLS } from '../calls.js';
import { DAD_ASKS } from '../opening.js';
import { money } from './common.js';

// lies: how many you told. caught: your parents know. called: the last day you spoke with each of them.
export const fields = () => ({ call: null, lies: 0, caught: false, called: {}, asked: {}, ringing: null });

export const rules = {
  // The facts that decide what your parents talk about.
  facts() {
    const s = this.s,
      c = s.school;
    return {
      school: this.atSchool,
      out: !!c?.out,
      grade: c ? +c.grade.toFixed(1) : 0,
      paid: !!c?.paid,
      missed: this.atSchool ? this.missedNow : 0,
      caught: s.caught,
      energy: s.needs.energy,
      food: s.needs.food,
      job: this.job?.firm,
      users: Math.floor(s.users),
      cash: s.cash,
      newFees: s.feesCall,
      me: s.me || 'My child',
      fees: this.dadPays,
      remembers: DAD_ASKS[s.said]?.remembers || '',
    };
  },
  sayFacts(text) {
    const f = this.facts();
    return text.replace(/\{(\w+)\}/g, (_, k) => f[k]);
  },
  whyCall(who) {
    return this.s.called[who] === this.day
      ? 'You talked today'
      : this.s.cash < this.b.careActions.home.cost
        ? 'No credit'
        : '';
  },
  startCall(who = 'mum') {
    const s = this.s,
      f = this.facts(),
      list = CALLS[who].topics,
      now = list.filter(t => t.when?.(f)),
      any = list.filter(t => !t.when && t.id !== s.lastTopic).sort(() => this.rnd() - 0.5),
      picks = (now[0]?.only ? [now[0]] : [...now, ...any].slice(0, 2)).map(t => t.id);
    s.lastTopic = any[0]?.id;
    s.called[who] = this.day;
    s.ringing = null;
    if (who === 'dad') s.feesCall = false;
    s.did.home = 1;
    this.unlock('home');
    // lines: what was said so far, [who, text]. at: which subject we are at; after the last one you may ask for something.
    s.call = { who, picks, at: 0, lines: [], fx: [] };
    const t = s.school ? s.school.trust : 60;
    this.they(this.topic.hello || CALLS[who].hello[t < 35 ? 'low' : t < 70 ? 'mid' : 'high']);
    this.they(this.topic.text);
  },
  they(text) {
    this.s.call.lines.push(['they', this.sayFacts(text)]);
  },
  get topic() {
    const c = this.s.call;
    return c && CALLS[c.who].topics.find(t => t.id === c.picks[c.at]);
  },
  answerCall(i) {
    const s = this.s,
      c = s.call,
      t = this.topic,
      x = t?.choices[i];
    if (!x) return;
    c.lines.push(['me', this.sayFacts(x.say)]);
    this.they(x.back);
    this.give(x.fx);
    c.fx = x.fx;
    if (x.lie) s.lies++;
    if (t.id === 'caught') Object.assign(s, { caught: false, lies: 0 });
    if (x.later) s.later.push({ day: this.day + 1, who: c.who, ...x.later });
    c.at++;
    if (this.topic) this.they(this.topic.text);
  },
  whyAskFor(id) {
    const c = this.s.call,
      a = CALLS[c.who].asks[id],
      last = this.s.asked[`${c.who}:${id}`];
    if (a.app && !this.launched) return 'Build something first';
    return a.days && this.day - last < a.days ? 'You asked not long ago' : '';
  },
  askFor(id) {
    const s = this.s,
      c = s.call,
      a = CALLS[c?.who]?.asks[id];
    if (!a || c.done || this.topic || this.whyAskFor(id)) return;
    const ok = !s.school || s.school.trust >= (a.trust || 0);
    s.asked[`${c.who}:${id}`] = this.day;
    c.lines.push(['me', a.label]);
    this.they((ok ? a.back : a.no).replace('{money}', money(a.fx?.cash || 0)));
    c.fx = (ok ? a.fx : a.noFx) || {};
    this.give(c.fx, 'family');
    this.they(CALLS[c.who].bye);
    c.done = true;
  },
  hangUp() {
    const s = this.s,
      c = this.b.careActions.home;
    if (!s.call) return;
    s.needs.company = Math.min(100, s.needs.company + c.company);
    this.book(-c.cost, 'phone');
    s.call = null;
  },
  // Mum rings by herself when you have been silent for some days.
  callsMorning() {
    if (this.day - (this.s.called.mum || 1) >= this.b.calls.mumCallsAfter)
      this.soon((17 + this.rnd() * 3 - 7) * 60, 'mumRings');
  },
  // You are somewhere without your phone, or asleep.
  get cannotAnswer() {
    const a = this.s.queue[0];
    return !!a?.on && ['class', 'shift', 'sleep', 'collapse'].includes(a.id);
  },
  mumRings() {
    const s = this.s;
    if (this.day - (s.called.mum || 1) < this.b.calls.mumCallsAfter) return;
    if (this.cannotAnswer) this.tell('mum', 'I called you. You did not answer. Call me.');
    else s.ringing = 'mum';
  },
  declineCall() {
    const s = this.s,
      who = s.ringing;
    s.ringing = null;
    s.called[who] = this.day - 1;
    this.addTrust(this.b.calls.declineTrust);
    this.tell(who, CALLS[who].missed);
  },
  // The school talked to your parents, so what you hid is known now.
  liesComeOut() {
    const s = this.s;
    if (!s.lies || s.caught) return;
    s.caught = true;
    this.addTrust(-this.b.calls.lieCosts * s.lies);
    this.tell('mum', 'So it was not true, what you told me on the phone. Call me.');
  },
};
