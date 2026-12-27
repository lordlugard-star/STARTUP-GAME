// Hiring, contracts, and the people who work for you: their mood, their work and the group chat.
import { SMALL_TALK, WELCOME, GOODBYE, ISSUES, SAY } from '../teamwork.js';
import { CIRCLES } from '../story.js';
import { LEVELS } from '../builders.js';
import { PROMOTER_DAY } from '../traffic.js';
import { money, clamp } from './common.js';
import { GIVEN_NAMES } from '../world-people.js';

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
      c = v && this.s.candidates[v.i];
    if (!c || c.asked.includes(q) || c.asked.length >= this.b.staff.questionsPerInterview) return;
    this.asksCandidate(c, q);
    v.last = q;
  },
  asksCandidate(c, q) {
    if (c.asked.includes(q)) return;
    c.asked.push(q);
    if (q === 'why' && c.fan) c.pay = Math.round(c.pay * this.b.staff.fanDiscount);
  },

  answer(c, q) {
    return q === 'work' ? c.skill >= 1 : q === 'trust' ? !c.flaky : !!c.fan;
  },

  // Every morning, for each kind of work: somebody on a low level, an amateur and somebody highly skilled.
  newCandidates() {
    const { roles, tiers } = this.b.staff,
      used = this.s ? this.s.staff.map(p => p.name) : [],
      names = NAMES.filter(n => !used.includes(n)).sort(() => this.rnd() - 0.5),
      more = GIVEN_NAMES.filter(n => !used.includes(n) && !NAMES.includes(n)); // for a big team
    return Object.entries(tiers).flatMap(([tier, T]) =>
      Object.keys(roles)
        .filter(role => !roles[role].byName)
        .map(role => {
          const [a, b] = T.skill,
            skill = +(a + this.rnd() * (b - a)).toFixed(2);
          return {
            name: names.pop() || more.pop(),
            role,
            tier,
            skill,
            pay: Math.round(roles[role].payPerDay * skill * T.pay),
            seed: Math.floor(this.rnd() * 1e6),
            flaky: this.rnd() < T.flaky,
            fan: this.rnd() < 0.4,
            asked: [],
          };
        }),
    );
  },
  // Good people choose who they work for.
  whyCandidate(c) {
    const { level } = this.tierOf(c);
    return level <= this.founderLevel ? '' : `Works for a ${LEVELS[level].name.toLowerCase()}`;
  },

  /* ---- contracts: a day, a week or a month ---- */
  payFor(c, contract) {
    return Math.round(((c.base || c.pay) * this.b.staff.contracts[contract].pay) / 10) * 10;
  },
  whyHire(contract = 'day') {
    const C = this.b.staff.contracts[contract];
    return this.s.way.id === 'solo'
      ? 'You build alone'
      : this.noDesk
        ? `${this.noDesk}.`
        : this.s.cash < C.fee
          ? `You need ${money(C.fee)}`
          : '';
  },
  hire(i, contract = 'week') {
    const { candidates } = this.s;
    if (
      !this.b.staff.contracts[contract] ||
      !candidates[i] ||
      this.whyHire(contract) ||
      this.whyCandidate(candidates[i])
    )
      return;
    return this.takeOn(candidates.splice(i, 1)[0], contract);
  },
  // c starts to work for you.
  takeOn(c, contract) {
    const s = this.s,
      C = this.b.staff.contracts[contract],
      fullDay = this.minuteOfDay <= this.b.staff.fromHour * 60 && !this.restDay(); // then today is the first day of the contract
    if (!C) return;
    const p = {
      ...c,
      id: s.nid++,
      day: this.day,
      base: c.pay,
      pay: this.payFor(c, contract),
      contract,
      until: this.lastDay(this.day + C.days - (fullDay ? 1 : 0)),
      mood: this.b.staff.mood.start,
      comes: { day: this.day, at: Math.floor(this.minuteOfDay) },
      on: [s.sid], // the product they work on, see products.js
    };
    this.book(-C.fee, 'hire', p.name);
    s.staff.push(p);
    if (this.sits(p)) this.joinedBy();
    s.did.hired = 1;
    s.interview = null;
    this.write(p, this.unused('welcome', WELCOME));
    this.newFace(p);
    this.on('staff');
    return p;
  },
  renew(id, contract) {
    const s = this.s,
      p = this.person(id),
      C = this.b.staff.contracts[contract];
    if (!p || !C || s.cash < C.fee) return;
    this.book(-C.fee, 'hire', p.name);
    Object.assign(p, {
      contract,
      pay: this.payFor(p, contract),
      until: this.lastDay(this.day + C.days),
      mood: clamp(p.mood + 8),
    });
    this.write(p, 'I am staying! Thank you.');
  },
  // What it costs to send somebody away before the contract ends, with today's work.
  endCost(p) {
    const days = Math.min(this.b.staff.contracts[p.contract].endDays, Math.max(0, p.until - this.day));
    return p.pay * days + this.payToday(p);
  },
  fire(id) {
    const p = this.person(id);
    if (!p) return;
    this.s.way.days = Math.max(0, this.s.way.days - this.b.ways.lostByFiring);
    this.book(-this.endCost(p), 'fired', p.name);
    this.write(null, GOODBYE.fired.replace('{a}', p.name));
    for (const x of this.s.staff) if (x !== p) x.mood = clamp(x.mood - 5);
    this.leaves(p);
  },
  leaves(p) {
    const s = this.s;
    s.staff = s.staff.filter(x => x !== p);
    if (s.issue && [s.issue.a, s.issue.b].includes(p.id)) s.issue = null;
    this.goneFace(p);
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

  /* ---- their work, from 9:00 to 17:00 ---- */
  outputOf(p) {
    const M = this.b.staff.mood;
    return (
      p.skill *
      (p.flaky ? this.b.staff.flakyOutput : 1) *
      (this.severalProducts && this.knowsIt(p) ? this.b.products.knows : 1) *
      (M.worst + ((M.best - M.worst) * p.mood) / 100)
    );
  },
  // A little of the day's work, many times between 9:00 and 17:00. min is how many minutes pass now.
  teamWork(min) {
    const B = this.b.staff,
      from = B.fromHour * 60,
      to = B.toHour * 60,
      m = this.minuteOfDay;
    if (this.restDay() || m + min <= from || m >= to) return;
    for (const p of this.here) {
      const part = (Math.min(m + min, to) - Math.max(m, this.startsAt(p))) / (to - from);
      if (part > 0) this.worksFor(p, part);
    }
    if (m + min >= to - 1e-6) this.teamEvening();
  },
  // People from older saves have no level. They were amateurs, and nobody asked how far you are.
  tierOf(p) {
    const { tiers } = this.b.staff;
    return tiers[p.tier] || { ...tiers.amateur, level: 0 };
  },
  // What somebody did today. handled: things that Naya did, see rules/manager.js. arranged: things that Colette did.
  dayWork(p) {
    return (p.done ||= { part: 0, points: 0, bugs: 0, hype: 0, users: 0, handled: 0, arranged: 0 });
  },
  // On two products they do more than one day of work, but each product gets less than from somebody who does only that.
  worksFor(p, part) {
    const on = this.worksTwice(p) ? this.worksOn(p) : [this.productOf(p)];
    for (const id of on)
      this.inside(id, () =>
        this.workOf(p, part / on.length, on.length > 1 ? on.length * this.b.products.both.part : 1),
      );
  },
  // part is the part of a full working day, and more is how much faster than normal they work. What really changed is kept
  // in p.done, so that you can see it.
  workOf(p, part, more = 1) {
    const s = this.s,
      o = this.b.staff.roles[p.role].perDay,
      d = this.dayWork(p),
      k =
        part *
        more *
        this.outputOf(p) *
        this.speedOf(p) *
        this.placeSpeed *
        (1 + this.boost('management')) *
        (1 + this.wayBoost('team')) *
        (s.today['team:push'] ? this.b.staff.mood.pushOutput : 1);
    d.part += part;
    let points = this.nextLevel ? o.buildPoints * k || 0 : 0,
      bugs = o.bugs * k * (o.bugs > 0 ? (1 - this.boost('hacking')) * this.tierOf(p).bugs : 1) || 0;
    if (o.buildPoints && !this.nextLevel) bugs = 0; // nothing left to build
    if (-bugs > s.bugs) {
      // no bugs left: a tester helps to build
      if (this.nextLevel) points += o.spareBuildPoints * k * (1 + s.bugs / bugs);
      bugs = -s.bugs;
    }
    if (points) this.addPoints(points);
    d.points += points;
    s.bugs += bugs;
    d.bugs += bugs;
    if (o.hype) {
      const was = s.hype;
      s.hype = clamp(s.hype + o.hype * k);
      d.hype += s.hype - was;
    }
    if (o.people && this.canBring) {
      p.reach = (p.reach || 0) + o.people * k * this.luckOf(p);
      for (; p.reach >= 1; p.reach--)
        d.users += this.openCircles.length ? this.join(this.pick(this.openCircles), 1, 'team') : this.arrive(1, 'team');
    }
    if (this.productOf(p) === s.sid) this.taskWork(p, part * more * this.speedOf(p));
  },
  // How the day of a promoter goes: nobody, a few, or a crowd. It is rolled once a day.
  luckOf(p) {
    if (p.luck?.day !== this.day) {
      const { days } = this.b.staff.roles[p.role];
      let roll = this.rnd();
      const [, from, to] = days.find(([part]) => (roll -= part) < 0) || days[1];
      p.luck = { day: this.day, x: this.between([from, to]) };
    }
    return p.luck.x;
  },
  // A promoter brings people when somebody has bought it: first from the groups you know, then strangers.
  get canBring() {
    return this.launched && !!this.idea && !this.needsSale;
  },
  get openCircles() {
    return Object.keys(CIRCLES).filter(c => (this.s.people[c] || 0) < CIRCLES[c].size);
  },
  // Five o'clock: they go home, and you hear what they did.
  teamEvening() {
    const s = this.s,
      worked = s.staff.filter(p => p.done);
    if (s.today['team:home'] || !worked.length) return;
    s.today['team:home'] = 1;
    this.learnByDoing('management');
    const counts = worked.filter(p => Object.entries(p.done).some(([k, n]) => k !== 'part' && Math.round(n)));
    if (counts.length)
      this.write(null, 'Done today. ' + counts.map(p => `${p.name}: ${this.doneText(p.done)}`).join('. ') + '.');
    for (const p of worked) if (p.role === 'promoter' && this.forTask(p, () => this.canBring)) this.tellsOfDay(p);
    const sum = { points: 0, bugs: 0, hype: 0, users: 0, handled: 0, arranged: 0 };
    for (const p of worked) for (const k in sum) sum[k] += p.done[k] || 0;
    this.alert({ kind: 'team', title: 'Your team finished for today', text: this.doneText(sum), go: 'app:team' });
  },
  tellsOfDay(p) {
    const n = p.done.users,
      kind = !n && p.luck?.x === 0 ? 'none' : n >= this.b.staff.life.crowdFrom ? 'lots' : '';
    if (kind) this.write(p, this.unused(`day:${kind}`, PROMOTER_DAY[kind]).replace('{n}', n));
  },
  doneText(d) {
    const say = (n, one, many = one) => {
      const r = Math.round(n);
      return r ? `${r > 0 ? '+' : ''}${r} ${Math.abs(r) === 1 ? one : many}` : '';
    };
    return (
      [
        say(d.points, 'building point', 'building points'),
        say(d.bugs, 'bug', 'bugs'),
        say(d.hype, 'hype'),
        say(d.users, 'person', 'people'),
        d.handled && `${d.handled} thing${d.handled > 1 ? 's' : ''} done on Social`,
        d.arranged && `${d.arranged} thing${d.arranged > 1 ? 's' : ''} arranged for you`,
      ]
        .filter(Boolean)
        .join(', ') || 'nothing you can count yet'
    );
  },
  // Why somebody's work is slow or does not help now, in plain words. '' when all is well.
  workNote(p) {
    return this.forTask(p, () => this.noteOf(p));
  },
  noteOf(p) {
    const speed = Math.round(this.outputOf(p) * 100),
      why = [
        p.mood < 50 && 'not happy',
        p.flaky && (p.done || p.day < this.day) && 'often does not finish',
        p.skill < 0.9 && 'still learning',
      ].filter(Boolean),
      slow = speed < 85 && why.length ? `Works at ${speed}% speed: ${why.join(', ')}.` : '';
    let now = '';
    if (this.restDay()) now = 'It is Sunday, so nobody works and nobody is paid.';
    else if (p.off === this.day) now = 'Has the day off, without pay.';
    else if (p.role === 'builder' && !this.nextLevel)
      now = 'Your product is at the top level, so there is nothing left to build.';
    else if (p.role === 'tester' && this.s.bugs < 0.5)
      now = this.nextLevel ? 'No bugs now, so they help to build.' : 'No bugs now, so there is nothing to do.';
    else if (p.role === 'social') now = 'Handles Social and your messages.';
    else if (p.role === 'finance') now = 'Watches your money. Ask him any time.';
    else if (p.role === 'secretary') now = 'Looks after you and the team. Write to her any time.';
    else if (p.role === 'promoter' && !this.launched) now = 'Cannot help much until your product is ready.';
    else if (p.role === 'promoter' && this.needsSale) now = 'Make your first sale. Then they can bring people.';
    else if (p.role === 'promoter' && this.canBring)
      now = 'Brings people and hype. Some days nobody, some days a crowd.';
    return [now, slow].filter(Boolean).join(' ');
  },
  // They are paid for the part of the day they worked.
  payToday(p) {
    return Math.round(p.pay * Math.min(1, p.done?.part || 0));
  },
  get teamPay() {
    return this.s.staff.reduce((a, p) => a + this.payToday(p), 0);
  },
  // At midnight: what everybody did goes into the report, and a new day starts.
  closeDay() {
    return this.s.staff.map(p => {
      const x = {
        name: p.name,
        role: p.role,
        pay: this.payToday(p),
        did: p.done ? this.doneText(p.done) : 'did not work',
      };
      delete p.done;
      delete p.signed;
      return x;
    });
  },
  teamNight(today) {
    const s = this.s,
      M = this.b.staff.mood;
    if (s.issue) {
      for (const id of [s.issue.a, s.issue.b]) if (this.person(id)) this.cheer(id, M.ignored);
      if (today - s.issue.day >= 2) s.issue = null; // they stop waiting for you
    }
    for (const p of [...s.staff]) {
      this.cheer(p.id, (this.restDay(today) ? M.rested : M.perDay + this.twiceNight(p)) + (s.cash < 0 ? M.unpaid : 0));
      const why = today >= p.until ? 'ended' : p.mood <= M.leavesAt ? 'angry' : '';
      if (!why) continue;
      this.write(p, GOODBYE[why]);
      this.leaves(p);
    }
  },
  // Two products are hard, also for somebody who gets more pay for it.
  twiceNight(p) {
    const { night, nightPaid } = this.b.products.both;
    return this.worksTwice(p) ? (p.twice?.paid ? nightPaid : night) : 0;
  },
  cheer(id, v) {
    const p = this.person(id);
    if (p) p.mood = clamp(p.mood + v);
  },

  /* ---- the group chat ---- */
  // p is a member of the team, 'me', or null for a note from the chat itself.
  // need: they wait for your answer. Only then is there a notification, the rest is a number on the app.
  // as: 'sign' when somebody writes their name in the morning.
  write(p, text, need, as) {
    const L = this.s.chat;
    L.push({
      t: Math.floor(this.s.t),
      who: p === 'me' ? 'me' : p?.id || 0,
      name: p?.name || '',
      seed: p?.seed,
      text,
      read: p === 'me' ? 1 : 0,
      ...(as && { as }),
    });
    if (L.length > 100) L.shift();
    if (p && p !== 'me' && need)
      this.alert({ kind: 'team', title: `${p.name}, in the team chat`, text, go: 'app:work', need });
  },
  fillIn(text, issue = this.s.issue) {
    return this.inside(issue.in, () => this.fillsIn(text, issue));
  },
  fillsIn(text, issue) {
    return text
      .replaceAll('{it}', this.s.name)
      .replaceAll('{other}', this.otherName)
      .replaceAll('{a}', this.person(issue.a)?.name || 'Somebody')
      .replaceAll('{b}', this.person(issue.b)?.name || 'somebody')
      .replaceAll('{bugs}', Math.round(this.s.bugs))
      .replaceAll('{days}', this.daysToLevel);
  },
  get atWork() {
    return this.restDay() ? [] : this.s.staff.filter(p => p.off !== this.day);
  },
  // Plans what will be written today.
  teamMorning() {
    const s = this.s,
      L = this.b.staff.life,
      at = (from, to) => s.t + (from - 7 + this.rnd() * (to - from)) * 60;
    s.chatPlan = [];
    this.planArrivals();
    for (const p of s.staff)
      if (p.until === this.day)
        this.write(
          p,
          'My contract ends today. Do I stay? You can keep me from the Team app.',
          !this.secHandles('contracts'),
        );
    if (!this.atWork.length) return;
    this.wishMorning();
    s.chatPlan.push({ t: at(9.5, 16.5), kind: 'talk' });
    if (this.atWork.length > 2) s.chatPlan.push({ t: at(13, 16.5), kind: 'talk' });
    for (const p of this.atWork)
      if (this.rnd() < L.stuck[p.tier || 'amateur']) s.chatPlan.push({ t: at(9.7, 15), kind: 'stuck', who: p.id });
    const hands =
        !s.wish &&
        this.day - s.askedHands >= L.askDays &&
        this.productIds.find(id => this.inside(id, () => this.handsNeeded)),
      twice = this.overworked;
    if (!s.issue && twice) s.chatPlan.push({ t: at(9.7, 13), kind: 'twice', who: twice.id });
    else if (!s.issue && !s.debt && hands) {
      s.askedHands = this.day;
      s.chatPlan.push({ t: at(9.5, 13), kind: 'hands', in: hands });
    } else if (!s.issue && (s.debt || this.rnd() < this.b.staff.issueChance))
      s.chatPlan.push({ t: at(9.5, 15), kind: 'issue' });
    s.chatPlan.sort((a, b) => a.t - b.t);
  },
  teamHour() {
    const s = this.s;
    this.signIns();
    while (s.chatPlan[0]?.t <= s.t) {
      const { kind, who, in: product } = s.chatPlan.shift(),
        p = this.here.length && this.pick(this.here);
      if (!p) return;
      if (kind === 'talk') this.teamTalk(p, SMALL_TALK[p.role]);
      else if (kind === 'stuck') this.getStuck(this.person(who));
      else if (kind === 'twice') this.asksForMore(this.person(who));
      else if (kind !== 'hands') this.startIssue();
      else this.inside(product, () => this.handsNeeded && this.startIssue('hands-' + this.handsNeeded));
    }
  },
  // Two jobs, one salary.
  asksForMore(p) {
    if (!p || !this.isHere(p) || !this.worksTwice(p) || this.s.issue) return;
    p.twice.asked = this.day;
    this.startIssue('twice', p);
  },
  // Somebody has a problem and waits for your answer. who: the one who has to bring it.
  startIssue(id, who) {
    const s = this.s,
      here = [...(this.here.length ? this.here : this.atWork)]
        .filter(p => !['secretary', 'finance'].includes(p.role)) // they never bring you their own problems
        .sort(() => this.rnd() - 0.5),
      pairs = here.length > 1;
    if (!here.length || s.issue) return;
    let ok = ISSUES.filter(
      x =>
        (id ? x.id === id : s.debt ? x.id === 'unpaid' : !x.never && !x.hands && !s.seenIssues.includes(x.id)) &&
        (!x.pair || pairs) &&
        (!x.by || here.some(p => p.role === x.by)) &&
        (!x.when || id || x.when(this)) &&
        (!x.late || id || here.some(p => this.wasLate(p))),
    );
    if (!ok.length) {
      s.seenIssues = [];
      return;
    }
    if (pairs && !id && ok.some(x => x.pair) && this.rnd() < 0.6) ok = ok.filter(x => x.pair);
    const x = this.pick(ok);
    if (x.by) here.sort((p, q) => (q.role === x.by) - (p.role === x.by));
    if (x.late) {
      const late = here.find(p => this.wasLate(p)) || here[1];
      here.splice(
        0,
        here.length,
        here.find(p => p !== late),
        late,
      );
    }
    // Who works on the product that it is about can tell you more.
    if (x.hands) who ||= here.find(p => this.crew.includes(p));
    if (x.id === 'another') who = here.find(p => !this.isHelper(p));
    if (who) here.sort((p, q) => (q === who) - (p === who));
    if (!x.hands) s.seenIssues.push(x.id);
    s.issue = { id: x.id, a: here[0].id, b: x.pair ? here[1].id : 0, day: this.day };
    if (Array.isArray(x.text)) s.issue.n = this.nextLine(`issue.${x.id}`, x.text);
    s.issue.in = x.hands || x.id === 'another' ? s.sid : this.productOf(here[0]);
    this.write(here[0], this.issueText, !this.secHandles(x.hands ? 'hire' : 'team'));
    if (x.reply) this.write(here[1], this.fillIn(x.reply));
  },
  get issueInfo() {
    return ISSUES.find(x => x.id === this.s.issue?.id);
  },
  // What they wrote. When they ask for more people, it says for which product.
  get issueText() {
    const { hands, text } = this.issueInfo,
      says = this.fillIn(Array.isArray(text) ? text[this.s.issue.n] || text[0] : text);
    return hands ? this.inside(this.s.issue.in, () => this.named(says)) : says;
  },
  answerIssue(i) {
    this.inside(this.s.issue?.in, () => this.answersIssue(i));
  },
  answersIssue(i) {
    const s = this.s,
      info = this.issueInfo,
      c = info?.choices[i],
      issue = s.issue;
    if (!c) return;
    const a = this.person(issue.a),
      b = this.person(issue.b);
    s.issue = null;
    this.write('me', this.fillIn(c.label, issue));
    if (c.raise) a.pay = Math.round((a.pay * (1 + c.raise)) / 10) * 10;
    if (c.raise) a.base = Math.round(a.base * (1 + c.raise));
    if (c.bonus) this.book(-a.pay * c.bonus, 'treat', a.name);
    if (c.off) a.off = this.lastDay(this.day + 1);
    if (c.hire || c.seek) this.wishFor(info.hands || 'builder', a.id);
    if (c.paid && a.twice) a.twice.paid = true;
    if (c.one) this.setWork(a.id, [s.sid], true);
    if (c.both) for (const p of s.staff) this.setWork(p.id, this.productIds, true);
    this.give(c.fx, 'event', a.name);
    this.cheer(a.id, c.a || 0);
    if (b) this.cheer(b.id, c.b || 0);
    const [first, second] = c.say.map((x, n) => (Array.isArray(x) ? x[this.nextLine(`${info.id}.${i}.${n}`, x)] : x));
    if (first) this.sayLater(a, this.fillIn(first, issue), 4);
    if (b && second) this.sayLater(b, this.fillIn(second, issue), 9);
  },
  whySay(kind) {
    const n = this.here.length;
    if (!n) return 'Nobody is here';
    if (kind === 'food' && this.s.cash < n * this.b.staff.mood.foodEach) return 'Not enough cash';
    return this.s.today['team:' + kind] ? 'Done today' : '';
  },
  sayToTeam(kind) {
    if (this.whySay(kind)) return;
    const s = this.s,
      x = SAY[kind],
      { here } = this,
      hour = this.minuteOfDay / 60;
    s.today['team:' + kind] = 1;
    this.write('me', x.text.replace('{meal}', hour < 11 ? 'Breakfast' : hour < 15 ? 'Lunch' : 'Something to eat'));
    if (kind === 'food') {
      this.book(-here.length * this.b.staff.mood.foodEach, 'treat');
      this.soon(70, 'afterFood');
    }
    here.forEach((p, i) => {
      this.cheer(p.id, x.mood);
      if (i < 4) this.sayLater(p, this.replyTo(kind, p), 3 + i * 4 + this.rnd() * 3);
    });
  },
};
