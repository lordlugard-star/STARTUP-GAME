// Hiring, contracts, and the people who work for you: their mood, their work and the group chat.
import { SMALL_TALK, WELCOME, GOODBYE, ISSUES, SAY } from '../teamwork.js';
import { money, clamp } from './common.js';

const NAMES = [
  'Ada',
  'Tobi',
  'Mina',
  'Kofi',
  'Lena',
  'Ravi',
  'Zuri',
  'Hugo',
  'Ines',
  'Femi',
  'Noor',
  'Theo',
  'Yuki',
  'Chidi',
  'Rosa',
  'Sam',
  'Amara',
  'Olek',
  'Priya',
  'Dayo',
];

export const fields = () => ({ interview: null, chat: [], chatPlan: [], issue: null, seenIssues: [] });

export const rules = {
  startInterview(i) {
    if (this.s.candidates[i]) this.s.interview = { i, last: null };
  },

  ask(q) {
    const v = this.s.interview,
      c = v && this.s.candidates[v.i],
      B = this.b.staff;
    if (!c || c.asked.includes(q) || c.asked.length >= B.questionsPerInterview) return;
    c.asked.push(q);
    v.last = q;
    if (q === 'why' && c.fan) c.pay = Math.round(c.pay * B.fanDiscount);
  },

  answer(c, q) {
    return q === 'work' ? c.skill >= 1 : q === 'trust' ? !c.flaky : !!c.fan;
  },

  newCandidates() {
    const [a, b] = this.b.staff.skillRange,
      used = this.s ? this.s.staff.map(p => p.name) : [];
    const names = NAMES.filter(n => !used.includes(n)).sort(() => this.rnd() - 0.5);
    return Object.keys(this.b.staff.roles)
      .map((role, i) => {
        const skill = +(a + this.rnd() * (b - a)).toFixed(2);
        return {
          name: names[i],
          role,
          skill,
          pay: Math.round(this.b.staff.roles[role].payPerDay * skill),
          seed: Math.floor(this.rnd() * 1e6),
          flaky: this.rnd() < this.b.staff.flakyChance,
          fan: this.rnd() < 0.4,
          asked: [],
        };
      })
      .sort(() => this.rnd() - 0.5);
  },

  /* ---- contracts: a day, a week or a month ---- */
  payFor(c, contract) {
    return Math.round(((c.base || c.pay) * this.b.staff.contracts[contract].pay) / 10) * 10;
  },
  whyHire(contract = 'day') {
    const C = this.b.staff.contracts[contract];
    return this.s.staff.length >= this.officeInfo.maxStaff
      ? 'No free desk. A bigger office has more.'
      : this.s.cash < C.fee
        ? `You need ${money(C.fee)}`
        : '';
  },
  hire(i, contract = 'week') {
    const s = this.s,
      C = this.b.staff.contracts[contract];
    if (!C || this.whyHire(contract) || !s.candidates[i]) return;
    const [c] = s.candidates.splice(i, 1),
      p = {
        ...c,
        id: s.nid++,
        day: this.day,
        base: c.pay,
        pay: this.payFor(c, contract),
        contract,
        until: this.day + C.days,
        mood: this.b.staff.mood.start,
      };
    s.cash -= C.fee;
    s.staff.push(p);
    s.did.hired = 1;
    s.interview = null;
    this.write(p, this.pick(WELCOME));
    this.on('staff');
    return p;
  },
  renew(id, contract) {
    const s = this.s,
      p = this.person(id),
      C = this.b.staff.contracts[contract];
    if (!p || !C || s.cash < C.fee) return;
    s.cash -= C.fee;
    Object.assign(p, { contract, pay: this.payFor(p, contract), until: this.day + C.days, mood: clamp(p.mood + 8) });
    this.write(p, 'I am staying! Thank you.');
  },
  // What it costs to send somebody away before the contract ends.
  endCost(p) {
    return p.pay * Math.min(this.b.staff.contracts[p.contract].endDays, Math.max(0, p.until - this.day));
  },
  fire(id) {
    const p = this.person(id);
    if (!p) return;
    this.s.cash -= this.endCost(p);
    this.write(null, GOODBYE.fired.replace('{a}', p.name));
    for (const x of this.s.staff) if (x !== p) x.mood = clamp(x.mood - 5);
    this.leaves(p);
  },
  leaves(p) {
    const s = this.s;
    s.staff = s.staff.filter(x => x !== p);
    if (s.issue && [s.issue.a, s.issue.b].includes(p.id)) s.issue = null;
    this.on('staff');
  },
  person(id) {
    return this.s.staff.find(p => p.id === id);
  },
  // Older saves have a team without contracts.
  upgradeTeam() {
    for (const p of this.s.staff)
      if (!p.contract)
        Object.assign(p, { base: p.pay, contract: 'month', until: this.day + 30, mood: this.b.staff.mood.start });
  },

  /* ---- their work, every night ---- */
  outputOf(p) {
    const M = this.b.staff.mood;
    return p.skill * (p.flaky ? this.b.staff.flakyOutput : 1) * (M.worst + ((M.best - M.worst) * p.mood) / 100);
  },
  teamWork(today) {
    const s = this.s,
      push = s.today['team:push'] ? this.b.staff.mood.pushOutput : 1;
    for (const p of s.staff) {
      if (p.day >= today || p.off === today) continue;
      const o = this.b.staff.roles[p.role].perDay,
        k = this.outputOf(p) * this.officeInfo.workMultiplier * push;
      if (o.buildPoints) this.addPoints(o.buildPoints * k);
      if (o.bugs) s.bugs = Math.max(0, s.bugs + o.bugs * k);
      if (o.hype) s.hype = clamp(s.hype + o.hype * k);
    }
  },
  teamNight(today) {
    const s = this.s,
      M = this.b.staff.mood;
    if (s.issue) {
      for (const id of [s.issue.a, s.issue.b]) if (this.person(id)) this.cheer(id, M.ignored);
      if (today - s.issue.day >= 2) s.issue = null; // they stop waiting for you
    }
    for (const p of [...s.staff]) {
      this.cheer(p.id, M.perDay + (s.cash < 0 ? M.unpaid : 0));
      const why = today >= p.until ? 'ended' : p.mood <= M.leavesAt ? 'angry' : '';
      if (!why) continue;
      this.write(p, GOODBYE[why]);
      this.leaves(p);
    }
  },
  cheer(id, v) {
    const p = this.person(id);
    if (p) p.mood = clamp(p.mood + v);
  },

  /* ---- the group chat ---- */
  // p is a member of the team, 'me', or null for a note from the chat itself.
  write(p, text) {
    const L = this.s.chat;
    L.push({
      t: Math.floor(this.s.t),
      who: p === 'me' ? 'me' : p?.id || 0,
      name: p?.name || '',
      seed: p?.seed,
      text,
      read: p === 'me' ? 1 : 0,
    });
    if (L.length > 80) L.shift();
    if (p && p !== 'me') this.on('teamchat', { name: p.name, text });
  },
  fillIn(text, issue = this.s.issue) {
    return text
      .replaceAll('{a}', this.person(issue.a)?.name || 'Somebody')
      .replaceAll('{b}', this.person(issue.b)?.name || 'somebody');
  },
  get atWork() {
    return this.s.staff.filter(p => p.day < this.day && p.off !== this.day);
  },
  // Plans what will be written today.
  teamMorning() {
    const s = this.s,
      at = (from, to) => s.t + (from - 7 + this.rnd() * (to - from)) * 60;
    s.chatPlan = [];
    for (const p of s.staff)
      if (p.until === this.day) this.write(p, 'My contract ends today. Do I stay? You can keep me from the Team app.');
    if (!this.atWork.length) return;
    s.chatPlan.push({ t: at(9, 16), kind: 'talk' });
    if (!s.issue && (s.debt || this.rnd() < this.b.staff.issueChance))
      s.chatPlan.push({ t: at(9.5, 15), kind: 'issue' });
    s.chatPlan.sort((a, b) => a.t - b.t);
  },
  teamHour() {
    const s = this.s;
    while (s.chatPlan[0]?.t <= s.t) {
      const { kind } = s.chatPlan.shift(),
        p = this.atWork.length && this.pick(this.atWork);
      if (!p) return;
      if (kind === 'talk') this.write(p, this.pick(SMALL_TALK[p.role]));
      else this.startIssue();
    }
  },
  // Somebody has a problem and waits for your answer.
  startIssue(id) {
    const s = this.s,
      here = [...this.atWork].sort(() => this.rnd() - 0.5),
      pairs = here.length > 1;
    if (!here.length || s.issue) return;
    let ok = ISSUES.filter(
      x =>
        (id ? x.id === id : s.debt ? x.id === 'unpaid' : !x.never && !s.seenIssues.includes(x.id)) &&
        (!x.pair || pairs) &&
        (!x.by || here.some(p => p.role === x.by)),
    );
    if (!ok.length) {
      s.seenIssues = [];
      return;
    }
    if (pairs && !id && ok.some(x => x.pair) && this.rnd() < 0.6) ok = ok.filter(x => x.pair);
    const x = this.pick(ok);
    if (x.by) here.sort((p, q) => (q.role === x.by) - (p.role === x.by));
    s.seenIssues.push(x.id);
    s.issue = { id: x.id, a: here[0].id, b: x.pair ? here[1].id : 0, day: this.day };
    this.write(here[0], this.fillIn(x.text));
    if (x.reply) this.write(here[1], this.fillIn(x.reply));
  },
  get issueInfo() {
    return ISSUES.find(x => x.id === this.s.issue?.id);
  },
  answerIssue(i) {
    const s = this.s,
      c = this.issueInfo?.choices[i],
      issue = s.issue;
    if (!c) return;
    const a = this.person(issue.a),
      b = this.person(issue.b);
    s.issue = null;
    this.write('me', this.fillIn(c.label, issue));
    if (c.raise) a.pay = Math.round((a.pay * (1 + c.raise)) / 10) * 10;
    if (c.raise) a.base = Math.round(a.base * (1 + c.raise));
    if (c.bonus) s.cash -= a.pay * c.bonus;
    if (c.off) a.off = this.day + 1;
    this.give(c.fx);
    this.cheer(a.id, c.a || 0);
    if (b) this.cheer(b.id, c.b || 0);
    if (c.say[0]) this.write(a, c.say[0]);
    if (b && c.say[1]) this.write(b, c.say[1]);
  },
  whySay(kind) {
    const n = this.atWork.length;
    if (!n) return 'Nobody is here';
    if (kind === 'food' && this.s.cash < n * this.b.staff.mood.foodEach) return 'Not enough cash';
    return this.s.today['team:' + kind] ? 'Done today' : '';
  },
  sayToTeam(kind) {
    if (this.whySay(kind)) return;
    const s = this.s,
      x = SAY[kind],
      here = this.atWork;
    s.today['team:' + kind] = 1;
    this.write('me', x.text);
    if (kind === 'food') s.cash -= here.length * this.b.staff.mood.foodEach;
    here.forEach((p, i) => {
      this.cheer(p.id, x.mood);
      if (kind === 'report') this.write(p, this.reportOf(p));
      else if (i < 3) this.write(p, x.answers[(i + this.day) % x.answers.length]);
    });
  },
  // The true answer to "what did you do today?"
  reportOf(p) {
    const o = this.b.staff.roles[p.role].perDay,
      k = this.outputOf(p) * this.officeInfo.workMultiplier,
      done = {
        builder: `About ${Math.round(o.buildPoints * k)} building points by tonight.`,
        tester: `I will close about ${Math.round(-o.bugs * k)} bugs by tonight.`,
        promoter: `About ${Math.round(o.hype * k)} hype by tonight.`,
      }[p.role];
    return done + (p.mood < 40 ? ' It could be more. Ask me why.' : p.mood > 80 ? ' And I am enjoying it.' : '');
  },
};
