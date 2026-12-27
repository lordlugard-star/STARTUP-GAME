// Colette, your secretary. She is part of the team (role "secretary" in rules/team.js). You write to her at any time, and
// she comes to you with one question at a time. Her words are in secretary.js, the numbers in balance.json.
import { SECRETARY, DUTIES, DID, MODES, ORDERS, YES, NO, SAYS, ASIDES, ADVICE, roleIn } from '../secretary.js';
import { STUCK_SAY } from '../team-life.js';
import { WORKPLACES } from '../workplaces.js';
import { DAY, WEEK, money, plain, put } from './common.js';

// chat: { t, me, text, loud }, loud comes up on the screen. new: how many you did not read. q: her open question,
// { kind, t, in: the product, ... }, see KINDS. looks: who she searches for, { role, at, how, n, from, tries }. duty: how she does each of
// the DUTIES. next: when she looks around again. day: what she asked today. met: she wrote to you once. did: how
// often she did what for you, by the names in DID.
export const fields = () => ({
  sec: {
    ...{ chat: [], new: 0, q: null, looks: [], next: 0, day: { day: 0 }, met: false, did: {} },
    duty: { hire: 'ask', contracts: 'ask', team: 'ask', customers: 'ask', food: 'ask', day: 'do' },
  },
});

const ROLES = { builder: 'developer', tester: 'tester', promoter: 'promoter' };
const two = n => String(Math.floor(n)).padStart(2, '0');
const say = (label, act, hint = '', why = '') => ({ label, act, hint, why });

// Everything that she can ask you. duty: which of the DUTIES it is. find: is there something to ask now? still: does the
// question still make sense? text and choices: what you see. act gives her answer. pick: what she takes when she may
// decide, or -1 when it is really yours.
const KINDS = {
  issue: {
    duty: 'team',
    find: S =>
      S.issueInfo &&
      !(S.issueInfo.hands && S.s.sec.duty.hire !== 'off' && !S.s.sec.day.nobody) && {
        id: S.s.issue.id,
        key: `${S.s.issue.id}${S.s.issue.day}`,
      },
    still: (S, q) => S.s.issue?.id === q.id,
    text: S => S.colette('issue', { a: S.person(S.s.issue.a).name, text: S.issueText }),
    choices: S =>
      S.issueInfo.choices.map((c, i) =>
        say(S.fillIn(c.label), () => (S.answerIssue(i), S.colette('told')), S.fillIn(c.hint || ''), c.hire && S.noDesk),
      ),
    pick: S => {
      const worth = c =>
          c.raise || c.bonus || c.hire || c.seek || c.fx?.cash < 0 || c.fx?.own < 0 || c.fx?.energy < 0
            ? -99
            : (c.a || 0) + (c.b || 0) + (c.fx?.points || 0) / 3,
        all = S.issueInfo.choices.map(worth),
        best = Math.max(...all);
      return best > 0 ? all.indexOf(best) : -1;
    },
  },
  stuck: {
    duty: 'team',
    find: S => S.stuckOne && !S.helpComes(S.stuckOne) && { id: S.stuckOne.id, key: S.stuckOne.stuck.t },
    still: (S, q) => S.stuckOne?.id === q.id,
    text: (S, q) =>
      S.colette('stuck', { a: S.person(q.id).name, text: S.fill(S.problemOf(S.person(q.id)).text, S.person(q.id)) }),
    choices: S =>
      Object.entries(STUCK_SAY)
        .filter(([how]) => how !== 'ask')
        .map(([how, x]) =>
          say(
            x.label,
            () => (S.answerStuck(how), how === 'look' ? S.colette('looked') : S.colette('told')),
            x.hint,
            S.whyStuckSay(how),
          ),
        ),
    pick: () => -1,
  },
  renew: {
    duty: 'contracts',
    find: S => {
      const p = S.s.staff.find(p => p.until <= S.day && !S.s.sec.day[`renew${p.id}`]);
      return p && { id: p.id, key: p.id };
    },
    still: (S, q) => S.person(q.id)?.until <= S.day,
    text: (S, q) => {
      const p = S.person(q.id);
      return p === S.secretary
        ? S.colette('myContract')
        : S.colette('contract', {
            a: p.name,
            feels: S.colette(p.mood >= 50 ? 'likes' : 'unhappy'),
            speed: Math.round(S.outputOf(p) * 100),
          });
    },
    choices: (S, q) => {
      const p = S.person(q.id),
        keep = id => {
          const C = S.b.staff.contracts[id];
          return say(
            `Yes, ${C.name.toLowerCase()} more`,
            () => (S.renew(p.id, id), p === S.secretary ? S.colette('myChair') : S.colette('signed', { a: p.name })),
            `${money(S.payFor(p, id))} a day, ${money(C.fee)} to sign`,
            S.s.cash < C.fee ? `You need ${money(C.fee)}` : '',
          );
        };
      return [keep('week'), keep('month'), say('No, let it end', () => S.colette('no'))];
    },
    pick: (S, q) =>
      S.person(q.id) !== S.secretary && S.person(q.id).mood >= 45 && S.canSpend(S.b.staff.contracts.week.fee) ? 0 : -1,
  },
  customer: {
    duty: 'customers',
    find: S => {
      const m = S.openAsks.find(
        m => !(S.managerDoes('messages') && S.bestReply(m) >= 0) && !S.s.sec.day[`customer${m.k}`],
      );
      return m && S.app && { k: m.k, key: m.k, in: S.s.sid };
    },
    still: (S, q) => !!S.app && S.openAsks.some(m => m.k === q.k),
    text: (S, q) => {
      const m = S.openAsks.find(m => m.k === q.k);
      return S.colette('customer', { a: m.who, text: S.app.asks[m.n].text });
    },
    choices: (S, q) =>
      S.app.asks[S.openAsks.find(m => m.k === q.k).n].choices.map((c, i) =>
        say(
          c.label,
          () => (S.answerAsk(q.k, i), S.colette('answered')),
          c.hint || (c.fx?.cash < 0 ? money(-c.fx.cash) : ''),
          c.need && S.s.cash < c.need ? `You need ${money(c.need)}` : '',
        ),
      ),
    pick: (S, q) => S.bestReply(S.openAsks.find(m => m.k === q.k)),
  },
  food: {
    duty: 'food',
    find: S =>
      S.s.needs.food < S.b.secretary.hungryAt &&
      !S.whyFood() &&
      !S.foodComes &&
      !['meal', 'snack', 'lunch', 'sleep', 'collapse'].includes(S.s.queue[0]?.id) && { key: Math.floor(S.s.t / 240) },
    still: S => S.s.needs.food < 50 && !S.whyFood() && !S.foodComes,
    text: S => S.colette('foodAsk'),
    choices: S => [
      say('Yes, please', () => S.sendFood(), money(S.b.secretary.food.cost)),
      say('Not now', () => S.colette('no')),
    ],
    pick: S => (S.canSpend(S.b.secretary.food.cost) ? 0 : -1),
  },
  // The people she found. from: the problem in the team chat that this answers.
  hire: {
    duty: 'hire',
    still: (S, q) => q.names.some(n => S.candidate(n, q.role)),
    text: (S, q) => {
      const [a, b] = q.names.map(n => S.candidate(n, q.role)).filter(Boolean),
        what = c =>
          [
            c.skill >= 1.4 ? 'very strong' : c.skill >= 1 ? 'good work' : 'still learning',
            c.flaky ? 'does not always finish' : 'reliable',
            c.fan && 'believes in us',
            S.severalProducts && S.knowsIt(c) && 'built this kind of app before',
          ]
            .filter(Boolean)
            .join(', ');
      return `${q.why ? `${q.why} ` : ''}I talked to ${q.of === 1 ? `one ${ROLES[q.role]}` : `${q.of} ${ROLES[q.role]}s`}. I would take ${a.name}: ${what(a)}.${b ? ` Or ${b.name}: ${what(b)}.` : ''}`;
    },
    choices: (S, q) => [
      ...q.names
        .map(n => S.candidate(n, q.role))
        .filter(Boolean)
        .map(c => {
          const contract = S.contractFor(c);
          return say(
            `Hire ${c.name}`,
            () => S.takesCandidate(c, contract, q),
            `${S.b.staff.contracts[contract].name}, ${money(S.payFor(c, contract))} a day`,
            S.whyHire(contract),
          );
        }),
      say('Nobody today', () => {
        const no = S.s.issue?.id === q.from && S.issueInfo?.hands ? S.issueInfo.choices.length - 1 : -1;
        if (no >= 0) S.answerIssue(no);
        return S.colette('no');
      }),
    ],
    pick: (S, q) => {
      const c = S.candidate(q.names[0], q.role);
      return c && S.canSpend(S.b.staff.contracts[S.contractFor(c)].fee + c.pay) ? 0 : -1;
    },
  },
  role: {
    still: () => true,
    text: S => S.colette('who'),
    choices: S => Object.entries(ROLES).map(([id, name]) => say(`A ${name}`, () => S.searchFor(id))),
  },
  desk: {
    still: S => !!S.noDesk && !!S.nextWorkplace,
    text: S =>
      S.colette('desk', {
        full: S.workplaceInfo ? 'Every desk is taken' : 'Your home is full',
        place: WORKPLACES[S.nextWorkplace].name,
        n: S.b.workplaces.floors[S.nextWorkplace].desks,
      }),
    choices: (S, q) => {
      const id = S.nextWorkplace;
      return [
        say(
          'Yes, rent it',
          () => {
            S.rentOffice(id);
            return `Signed. The key is on my desk. ${q.role ? S.searchFor(q.role, q) : ''}`.trim();
          },
          `${money(S.rentPrice(id))} for a month`,
          S.whyRent(id),
        ),
        say('Not now', () => S.colette('no')),
      ];
    },
  },
  naya: {
    still: S => !S.manager,
    text: S => S.colette('callNaya'),
    choices: S => [
      say(
        'Hire Naya',
        () => (S.hireManager('week'), 'She said yes before I finished. You find her in Social.'),
        `One week, ${money(S.payFor(S.managerCard, 'week'))} a day`,
        S.whyManager('week'),
      ),
      say('Not now', () => S.colette('no')),
    ],
  },
  fire: {
    still: (S, q) => !!S.person(q.id),
    text: (S, q) =>
      S.person(q.id) === S.secretary ? S.colette('fireMe') : S.colette('fire', { a: S.person(q.id).name }),
    choices: (S, q) => {
      const p = S.person(q.id);
      return [
        say(
          `Yes, let ${p.name} go`,
          () => (S.fire(p.id), S.colette('fired', { a: p.name })),
          `Costs ${money(S.endCost(p))}`,
        ),
        say(`No, ${p.name} stays`, () => S.colette('stays', { a: p.name })),
      ];
    },
  },
};
const LOOKS = ['issue', 'stuck', 'renew', 'customer', 'food']; // what she looks for by herself, in this order

export const rules = {
  get secretary() {
    return this.s.staff.find(p => p.role === 'secretary') || null;
  },
  // She works today, and this is hers. Then it does not come up on your screen by itself.
  secHandles(duty) {
    const p = this.secretary;
    return !!p && this.s.sec.duty[duty] !== 'off' && !this.restDay() && p.off !== this.day;
  },
  setDuty(duty, mode) {
    if (DUTIES[duty] && MODES[mode]) this.s.sec.duty[duty] = mode;
  },
  whySecretary(contract = 'day') {
    const { fee } = this.b.staff.contracts[contract];
    return this.secretary ? 'She works for you' : this.s.cash < fee ? `You need ${money(fee)}` : '';
  },
  get secretaryCard() {
    const { skill, seed } = this.b.secretary;
    return {
      ...{ name: SECRETARY.name, role: 'secretary', tier: 'high', skill, seed, flaky: false, fan: false, asked: [] },
      pay: this.b.staff.roles.secretary.payPerDay,
    };
  },
  hireSecretary(contract) {
    if (!this.b.staff.contracts[contract] || this.whySecretary(contract)) return;
    const p = this.takeOn(this.secretaryCard, contract);
    Object.assign(this.s.sec, { met: true, next: 0, q: null, looks: [] });
    this.secSays(SAYS.first);
    return p;
  },

  /* ---- the chat ---- */
  // One of her lines, see SAYS.
  colette(key, more) {
    return this.vary(`sec.${key}`, SAYS[key], more);
  },
  // Now and then she adds something that is true now.
  withAside(text) {
    const more = this.rnd() < this.b.secretary.aside ? this.addMore('sec.aside', ASIDES, { own: this.s.own }) : '';
    return more ? `${text} ${more}` : text;
  },
  secSays(text, loud = false) {
    this.secLine({ text, ...(loud && { loud: 1 }) });
    this.s.sec.new++;
  },
  secLine(m) {
    const { chat } = this.s.sec;
    chat.push({ t: Math.floor(this.s.t), ...m });
    if (chat.length > this.b.secretary.keep) chat.shift();
  },
  // The choices under her open question, or [].
  get secChoices() {
    const { q } = this.s.sec;
    return this.inside(q?.in, () => (q && KINDS[q.kind].still(this, q) ? KINDS[q.kind].choices(this, q) : []));
  },
  secAnswer(i) {
    const c = this.secChoices[i];
    if (!c || c.why || !this.secretary) return;
    this.secLine({ me: 1, text: c.label });
    this.inside(this.s.sec.q.in, () => this.secDoes(c));
  },
  secDoes(c, kind = this.s.sec.q?.kind) {
    const S = this.s.sec,
      p = this.secretary;
    this.secDid(kind);
    S.q = null;
    const text = c.act();
    S.next = Math.max(S.next, this.s.t + this.b.secretary.gap);
    if (p) this.dayWork(p).arranged = (p.done.arranged || 0) + 1;
    if (text) this.secSays(text);
  },
  // Puts a question to you, or answers it herself when she may. order: you asked for it just now.
  secAsks(q, order = false) {
    this.inside(q.in, () => this.secAsksNow(q, order));
  },
  secAsksNow(q, order) {
    const K = KINDS[q.kind],
      S = this.s.sec,
      i = !order && K.duty && S.duty[K.duty] === 'do' ? K.pick(this, q) : -1,
      c = i >= 0 && K.choices(this, q)[i],
      text = q.in ? this.named(K.text(this, q)) : K.text(this, q);
    if (c && !c.why) {
      this.secSays(`${text} I said: “${c.label}”.`);
      return this.secDoes(c, q.kind);
    }
    S.q = { ...q, t: this.s.t };
    this.secSays(text, true);
  },

  /* ---- her day ---- */
  // Every step of the clock.
  secTick() {
    const s = this.s,
      S = s.sec,
      p = this.secretary;
    if (!p) return this.secMeets();
    if (S.day.day !== this.day) S.day = { day: this.day };
    if (S.q && !this.inside(S.q.in, () => KINDS[S.q.kind].still(this, S.q))) S.q = null;
    if (S.q || s.t < S.next || !this.isHere(p)) return;
    S.next = s.t + this.b.secretary.every;
    if (S.duty.day !== 'off' && !S.day.brief) {
      S.day.brief = 1;
      return this.secSays(this.briefOf(this.day), true);
    }
    const look = S.looks.find(x => x.at <= s.t);
    if (look) return this.inside(look.in, () => this.searchEnds(look));
    if (this.handsJob) return this.inside(this.s.issue.in, () => this.handsWanted());
    // A teammate who can help costs nothing, so she never asks for that.
    if (S.duty.team !== 'off' && this.stuckOne && !S.day[`help${this.stuckOne.stuck.t}`]) {
      const one = this.stuckOne,
        by = this.helperFor(one);
      S.day[`help${one.stuck.t}`] = 1;
      if (by) {
        this.answerStuck('ask', p);
        this.dayWork(p).arranged = (p.done.arranged || 0) + 1;
        this.secDid('stuck');
        return this.secSays(this.colette('helped', { a: one.name, b: by.name }));
      }
    }
    for (const kind of LOOKS) {
      const K = KINDS[kind];
      if (S.duty[K.duty] === 'off') continue;
      // The first product where something waits.
      const q = kind === 'customer' ? this.each(() => K.find(this)).find(Boolean) : K.find(this);
      if (!q || S.day[kind + q.key]) continue;
      if (kind === 'stuck' && this.helperFor(this.stuckOne)) continue;
      S.day[kind + q.key] = 1;
      return this.secAsks({ kind, ...q });
    }
  },
  // What you must not miss: she says it the evening before, and an hour before. She does that by herself, also on a Sunday.
  // When she goes home, she tells you what she did.
  secAhead() {
    const S = this.s.sec,
      { eveningAt, before } = this.b.secretary,
      p = this.secretary,
      now = this.minuteOfDay;
    if (!p || S.duty.day === 'off' || S.day.day !== this.day) return;
    const say = (key, x) => {
      this.secDid('remind');
      this.secSays(this.colette(key, { x: x.text, hour: `${two(x.at / 60)}:00` }), true);
    };
    for (const x of this.mustsAhead) {
      const left = (x.day - this.day) * DAY + x.at - now;
      if (x.day === this.day && left <= before && !S.day[`hour${x.text}`]) {
        S.day[`hour${x.text}`] = 1;
        return say('hour', x);
      }
      if (x.day === this.day + 1 && now >= eveningAt * 60 && !S.day[`eve${x.text}`]) {
        S.day[`eve${x.text}`] = 1;
        return say('eve', x);
      }
    }
    if (now >= this.b.staff.toHour * 60 && !S.day.evening && S.day.brief) {
      S.day.evening = 1;
      if (this.didToday) this.secSays(this.colette('evening', { list: this.didToday }));
    }
  },
  secDid(kind) {
    const S = this.s.sec;
    if (!DID[kind]) return;
    S.did[kind] = (S.did[kind] || 0) + 1;
    S.day[`did-${kind}`] = (S.day[`did-${kind}`] || 0) + 1;
  },
  get didToday() {
    const { day } = this.s.sec,
      list = Object.keys(DID)
        .filter(k => day[`did-${k}`])
        .map(k => put(DID[k][day[`did-${k}`] > 1 ? 2 : 1], { n: day[`did-${k}`] }));
    return list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0] || '';
  },
  // A teammate is on the way to somebody who is stuck.
  helpComes(p) {
    return this.s.soon.some(
      x => ['mateHelps', 'solved'].includes(x.rule) && x.data.who === p.id && x.data.t === p.stuck.t,
    );
  },
  // Once, when you have a team and somebody waits for you.
  secMeets() {
    const s = this.s;
    if (s.sec.met || this.seated.length < this.b.secretary.meetFrom || !s.issue) return;
    s.sec.met = true;
    const [title, text] = SAYS.meet;
    this.alert({ kind: 'team', title, text, go: 'secpage:', need: true });
  },
  // The team asks for one more person, and that is hers.
  get handsJob() {
    const i = this.issueInfo;
    return (this.s.sec.duty.hire !== 'off' && i?.hands && !this.s.sec.day[`hands${i.id}`] && i) || null;
  },
  handsWanted() {
    const i = this.handsJob,
      who = this.person(this.s.issue.a).name,
      why = {
        tester: `${who} says it is too much: ${Math.round(this.s.bugs)} bugs, and we need a tester.`,
        builder: `${who} says we need a new developer: ${this.daysToLevel} more days to the next level like this.`,
        promoter: `${who} says nobody outside knows our name. We need a promoter.`,
      }[i.hands];
    this.s.sec.day[`hands${i.id}`] = 1;
    this.secSays(this.searchFor(i.hands, { from: i.id, why }));
  },

  /* ---- new people ---- */
  candidate(name, role) {
    return this.s.candidates.find(c => c.name === name && c.role === role) || null;
  },
  contractFor(c) {
    return this.s.cash >= this.b.staff.contracts.week.fee + c.pay * 2 ? 'week' : 'day';
  },
  // Enough is left for some days.
  canSpend(n) {
    return this.s.cash - n >= Math.max(0, this.dailyCosts.total - this.allIncome) * this.b.secretary.daysLeft;
  },
  // "today", "tomorrow" or "on Monday": when she can call people again.
  get nextWorkday() {
    return this.restDay(this.day + 1) ? 'on Monday' : 'tomorrow';
  },
  // Starts to look for somebody. Returns what she says. how: 'cheap', 'best' or nothing.
  searchFor(role, { how = '', n = 1, from = '', why = '' } = {}) {
    const S = this.s.sec,
      B = this.b.secretary,
      { fromHour } = this.b.staff,
      name = { role: ROLES[role] };
    if (this.s.way.id === 'solo') return this.colette('solo');
    if (this.noDesk) {
      if (!this.nextWorkplace)
        return 'Every desk is taken, and there is no bigger office in town. Somebody has to go first.';
      this.secAsks({ kind: 'desk', role, how, n, from, why, in: this.s.sid }, true);
      return '';
    }
    if (S.looks.some(x => x.role === role && (!x.in || x.in === this.s.sid))) return this.colette('already', name);
    const here = this.isHere(this.secretary),
      today = !this.restDay() && this.minuteOfDay < fromHour * 60,
      at = here ? this.s.t + B.search : (this.day - (today ? 1 : 0)) * DAY + fromHour * 60;
    S.looks.push({ role, at, how, n, from, why, tries: 0, in: this.s.sid });
    return `${why ? `${why} ` : ''}${here ? this.colette('searching', name) : this.colette('later', { when: today ? 'at nine' : this.nextWorkday })}`;
  },
  // She talked to all of them, and knows more than you can ask in an interview.
  searchEnds(look) {
    const S = this.s.sec,
      list = this.s.candidates.filter(c => c.role === look.role && !this.whyCandidate(c)),
      name = { role: ROLES[look.role], when: this.nextWorkday };
    S.looks = S.looks.filter(x => x !== look);
    if (look.from && this.s.issue?.id !== look.from) look = { ...look, from: '' };
    if (!list.length) {
      S.day.nobody = 1; // then the team gets another answer, see issue in KINDS
      if (++look.tries >= this.b.secretary.tries) return this.secSays(this.colette('stops', name), true);
      S.looks.push({ ...look, at: this.day * DAY + this.b.staff.fromHour * 60 });
      return this.secSays(this.colette('nobodyGood', name), !look.tries);
    }
    for (const c of list) for (const q of ['work', 'trust', 'why']) this.asksCandidate(c, q);
    const real = c =>
        c.skill *
        (c.flaky ? this.b.staff.flakyOutput : 1) *
        (this.severalProducts && this.knowsIt(c) ? this.b.products.knows : 1),
      worth = { cheap: c => -c.pay, best: real, '': c => real(c) / Math.sqrt(c.pay) }[look.how],
      best = [...list].sort((a, b) => worth(b) - worth(a)),
      other = best.slice(1).sort((a, b) => (best[0].pay > a.pay ? a.pay - b.pay : real(b) - real(a)))[0];
    this.secAsks({
      ...{ kind: 'hire', in: this.s.sid, role: look.role, how: look.how, n: look.n, from: look.from, why: look.why },
      names: [best[0], other].filter(Boolean).map(c => c.name),
      of: list.length,
    });
  },
  takesCandidate(c, contract, q) {
    // The team hears first that you said yes, so the new one is what they waited for.
    if (q.from && this.s.issue?.id === q.from) this.answerIssue(0);
    const p = this.hire(this.s.candidates.indexOf(c), contract);
    if (!p) return 'It did not work. Look in the Team app, please.';
    const more = q.n > 1 ? ` ${this.searchFor(q.role, { how: q.how, n: q.n - 1 })}` : '',
      now = this.minuteOfDay < this.b.staff.toHour * 60 && !this.restDay();
    return `${p.name} signed. They start ${now ? 'right away' : this.nextWorkday}.${more}`;
  },

  /* ---- food ---- */
  whyFood() {
    const F = this.b.secretary.food;
    if ((this.s.today.secfood || 0) >= F.perDay) return this.colette('foodNo', { n: F.perDay });
    return this.s.cash < F.cost ? `Food is ${money(F.cost)}, and you do not have it. Call your mother.` : '';
  },
  get foodComes() {
    return this.s.soon.some(x => x.rule === 'secFood');
  },
  sendFood() {
    const F = this.b.secretary.food,
      why = this.foodComes ? 'It is on the way already.' : this.whyFood();
    if (why) return why;
    this.s.today.secfood = (this.s.today.secfood || 0) + 1;
    this.book(-F.cost, 'food', 'food that Colette ordered');
    this.soon(F.minutes, 'secFood');
    return this.colette('foodComes', { min: F.minutes });
  },
  secFood() {
    this.give({ food: this.b.secretary.food.food });
    this.s.did.meal = 1;
    if (this.secretary) this.secSays(this.colette('foodHere'), true);
  },
  secReminds({ text }) {
    if (this.secretary) this.secSays(this.colette('reminds', { x: text }), true);
  },

  /* ---- what she knows ---- */
  briefOf(day) {
    const today = day === this.day,
      list = this.agenda(day).map(x => `${x.text}${x.note ? `, ${x.note[0].toLowerCase()}${x.note.slice(1)}` : ''}`),
      ends = this.s.staff.filter(p => p.until === day && p !== this.secretary).map(p => p.name),
      waits = this.total(() => this.openAsks.length),
      out = [
        `${today ? 'Today' : 'Tomorrow'} is ${WEEK[(day - 1) % 7]}. ${list.length ? '' : this.colette('dayFree')}`.trim(),
        ...list.map(x => `• ${x}`),
      ];
    if (ends.length) out.push(`• Last day of ${ends.join(' and ')}`);
    if (today && waits) out.push(`• ${waits} customer${waits > 1 ? 's wait' : ' waits'} for an answer`);
    if (today && !this.canSpend(0)) out.push(this.colette('tight'));
    return this.withAside(out.join('\n'));
  },
  moneyNow() {
    const { total } = this.dailyCosts,
      income = this.allIncome,
      left = income - total,
      n = Math.floor(this.s.cash / -left);
    return `You have ${money(this.s.cash)}. A day brings about ${money(income)} and costs ${money(total)}. ${left >= 0 ? this.colette('grows') : this.colette('shrinks', { n: n < 1 ? 'less than a day' : `about ${n} day${n > 1 ? 's' : ''}` })}`;
  },
  // about: only the product in front.
  numbersNow(about = false) {
    if (!about && this.severalProducts)
      return `${this.each(() => `• ${this.named(this.productNow())}`).join('\n')}\n${this.moneyNow()}`;
    return `${this.productNow()} ${this.moneyNow()}`;
  },
  productNow() {
    const s = this.s,
      next = this.nextLevel;
    if (!this.launched)
      return `Nothing is out yet, boss. ${next ? `${Math.ceil(next.pointsToReach - s.points)} building points to go.` : ''}`.trim();
    return `${Math.floor(s.users).toLocaleString('en')} users${s.report ? `, ${s.report.gained >= 0 ? `${s.report.gained} more` : `${-s.report.gained} fewer`} than the day before` : ''}. ${this.paying} of them pay. ${Math.round(s.bugs)} bugs.${next ? ` ${Math.ceil(next.pointsToReach - s.points)} building points to the next level.` : ''} `.trim();
  },
  teamNow() {
    const list = this.s.staff.filter(p => p.role !== 'secretary');
    if (!list.length) return this.colette('noTeam');
    return list
      .map(p => {
        const doing = p.task ? `${p.task.name}, ${Math.floor(this.taskPart(p) * 100)}%` : 'nothing yet';
        return `• ${p.name}: ${this.isHere(p) ? (p.stuck ? `stuck on ${p.task.name}` : doing) : `not here now${p.task ? `, was on ${doing}` : ''}`}`;
      })
      .join('\n');
  },
  // The one thing that matters most now.
  adviceNow() {
    const s = this.s,
      { needs } = s,
      hands = this.handsNeeded,
      next = this.nextLevel,
      what =
        needs.food < 30
          ? 'food'
          : needs.energy < 20
            ? 'sleep'
            : s.school && !s.school.paid && this.atSchool
              ? 'fees'
              : !s.idea
                ? 'idea'
                : !this.launched
                  ? 'build'
                  : this.needsSale
                    ? 'sale'
                    : hands && !this.noDesk
                      ? 'hands'
                      : s.bugs > 12
                        ? 'bugs'
                        : needs.fun < 30
                          ? 'fun'
                          : s.hype < 20
                            ? 'hype'
                            : next
                              ? 'calm'
                              : 'top';
    return this.vary(`sec.do.${what}`, ADVICE[what], {
      role: ROLES[hands],
      fees: what === 'fees' && money(this.feesNow),
      gap: next && Math.max(1, Math.ceil(next.pointsToReach - s.points)),
    });
  },

  /* ---- what you tell her ---- */
  secOrder(typed) {
    const text = String(typed).trim().slice(0, 200),
      S = this.s.sec;
    if (!text || !this.secretary) return;
    this.secLine({ me: 1, text });
    const t = plain(text),
      choices = this.secChoices,
      // "Yes", "no", "hire Ada" or the words of a button answer her question.
      i = !choices.length
        ? -1
        : choices.findIndex(c => plain(c.label) === t) >= 0
          ? choices.findIndex(c => plain(c.label) === t)
          : NO.test(t)
            ? choices.length - 1
            : YES.test(t) && ['hire', 'renew', 'food', 'desk', 'naya', 'fire'].includes(S.q.kind)
              ? 0
              : S.q.kind === 'hire'
                ? S.q.names.filter(n => this.candidate(n, S.q.role)).findIndex(n => t.split(/\W+/).includes(plain(n)))
                : -1;
    if (i >= 0) return choices[i].why ? this.secSays(`I cannot. ${choices[i].why}.`) : this.secDoes(choices[i]);
    if (YES.test(t) || (NO.test(t) && t.length < 14)) return this.secSays(this.colette('nothing'));
    const kind = ORDERS.find(([, x]) => x.test(t))?.[0] || (roleIn(t) ? 'hire' : ''),
      about = this.productIn(t),
      answer = kind ? this.inside(about, () => this[`order_${kind}`](t, text, about)) : this.colette('lost');
    if (answer) this.secSays(answer);
  },
  // The product whose name is in the text, or 0: then it is about the one in front.
  productIn(t) {
    return (this.severalProducts && this.productList.find(x => t.includes(plain(x.name)))?.id) || 0;
  },
  // A member of the team whose name is in the text.
  personIn(t) {
    const words = t.split(/\W+/);
    return this.s.staff.find(p => words.includes(plain(p.name))) || null;
  },
  order_remind(t, text) {
    const now = this.minuteOfDay,
      inn = t.match(/\bin (an?|\d+|half an) ?(minutes?|mins?|hours?|h)\b/),
      at = t.match(/\b(?:at|a) (\d{1,2})(?::(\d\d)| ?h ?(\d\d)?)? ?(am|pm)?\b/),
      about = text
        .replace(/^(please )?(can you )?(remind me|rappelle[- ]moi|wake me( up)?)/i, '')
        .replace(
          /\b(in (an?|\d+|half an) ?(minutes?|mins?|hours?|h)|at \d{1,2}(:\d\d)? ?(am|pm)?|tomorrow|today)\b/gi,
          '',
        )
        .replace(/^\W*(to|that|about|of)\b/i, '')
        .replace(/\s+/g, ' ')
        .trim();
    let min = 0;
    if (inn) min = (inn[1] === 'half an' ? 0.5 : +inn[1] || 1) * (inn[2].startsWith('h') ? 60 : 1);
    else if (at && +at[1] < 25) {
      let h = +at[1] % 24;
      if (at[4] === 'pm' && h < 12) h += 12;
      if (at[4] === 'am' && h === 12) h = 0;
      const m = h * 60 + +(at[2] || at[3] || 0);
      // "At 3" when it is 10 in the morning means the afternoon.
      min = m - now + (/tomorrow/.test(t) ? DAY : 0);
      if (min <= 0) min += !at[4] && h < 12 && m + 720 > now ? 720 : DAY;
    } else if (/tomorrow/.test(t)) min = DAY - now + 8 * 60;
    else {
      const [day, minute] = this.timeOf(t) || [];
      if (!day) return SAYS.when;
      min = (day - this.day) * DAY + minute - now;
      if (min <= 0) return 'That is already on, boss. Go!';
    }
    this.soon(min, 'secReminds', { text: about || 'it is time' });
    const then = this.s.t + min,
      day = Math.floor(then / DAY) + 1;
    return `${this.colette('planned')} ${this.dayName(day)} at ${two((then % DAY) / 60)}:${two(then % 60)}${about ? `: ${about}` : ''}.`;
  },
  // Something in your calendar, half an hour before it begins: [day, minute].
  timeOf(t) {
    const B = this.b;
    for (let day = this.day; day < this.day + 8; day++) {
      const p = this.atSchool && this.planOf(day),
        e = this.techEventOn(day);
      let from;
      if (/pitch/.test(t) && (day - 1) % 7 === 5) from = B.pitchNight.fromHour;
      else if (/event|hackathon|hub/.test(t) && e) from = e.from;
      else if (/exam/.test(t) ? p?.exam : /class|school|lesson/.test(t) && p) from = B.school.classFromHour;
      if (from && (day > this.day || from * 60 - 30 > this.minuteOfDay)) return [day, from * 60 - 30];
    }
    return null;
  },
  order_ahead() {
    const list = this.mustsAhead;
    return list.length ? list.map(x => `• ${x.when}: ${x.text}`).join('\n') : this.colette('quiet');
  },
  order_did() {
    return this.didToday ? `Today I ${this.didToday}.` : this.colette('didNothing');
  },
  order_mode(t) {
    const duty =
        [
          ['hire', /hir|people|recruit/],
          ['contracts', /contract|renew/],
          ['food', /food|eat|order/],
          ['customers', /customer/],
          ['team', /team|problem/],
        ].find(([, x]) => x.test(t))?.[0] || KINDS[this.s.sec.q?.kind]?.duty,
      mode = /stop|no more/.test(t) ? 'off' : /ask me/.test(t) ? 'ask' : 'do';
    if (!duty) return 'For what? Hiring, contracts, the team, customers or food? You can also set it on my page.';
    this.setDuty(duty, mode);
    return `${DUTIES[duty][0]}: ${{ off: 'I leave it to you', ask: 'I ask you first', do: 'I decide' }[mode]}. Written down.`;
  },
  order_hire(t) {
    const role = roleIn(t),
      how = /cheap|less money|not expensive/.test(t)
        ? 'cheap'
        : /best|great|strong|senior|expert|skilled/.test(t)
          ? 'best'
          : '',
      n = /\b(two|2|couple)\b/.test(t) ? 2 : /\b(three|3)\b/.test(t) ? 3 : 1;
    if (role === 'social') return this.manager ? this.colette('social') : this.secAsks({ kind: 'naya' }, true);
    if (role) return this.searchFor(role, { how, n });
    if (this.s.way.id === 'solo') return this.colette('solo');
    this.secAsks({ kind: 'role', in: this.s.sid }, true);
  },
  order_fire(t) {
    const p = this.personIn(t);
    if (!p) return this.seated.length ? 'Who? Tell me the name.' : this.colette('noTeam');
    this.secAsks({ kind: 'fire', id: p.id }, true);
  },
  order_renew(t) {
    const p = this.personIn(t);
    if (!p) return 'Whose contract? Tell me the name.';
    const C = this.b.staff.contracts,
      contract = /month/.test(t) ? 'month' : 'week';
    if (this.s.cash < C[contract].fee) return `To sign, you need ${money(C[contract].fee)}.`;
    this.renew(p.id, contract);
    return `${p.name} stays, ${C[contract].name.toLowerCase()} from today. ${money(p.pay)} a day.`;
  },
  // One of the things that you can say to the team, see SAY in teamwork.js.
  secTells(kind, done) {
    if (!this.seated.length) return this.colette('noTeam');
    const why = this.whySay(kind);
    if (why)
      return why === 'Nobody is here'
        ? 'They are at home now. Ask me when they are here.'
        : `Not now: ${why.toLowerCase()}.`;
    this.sayToTeam(kind);
    return done;
  },
  order_teamfood() {
    return this.secTells('food', this.colette('ate', { n: this.here.length }));
  },
  order_thankteam() {
    return this.secTells('thanks', this.colette('told'));
  },
  order_push() {
    return this.secTells('push', this.colette('pushed'));
  },
  order_praise(t) {
    const p = this.personIn(t);
    if (!p) return this.order_thankteam();
    if (p === this.secretary) return this.colette('thanks');
    const why = this.whyTalk(p, 'praise');
    if (why) return `${p.name}: ${why.toLowerCase()}.`;
    this.praise(p.id);
    return this.colette('praised', { a: p.name });
  },
  order_tell(t, text) {
    const words = text
      .replace(
        /^(please )?(tell|say to|write to|inform)\s+(the team|my team|everybody|everyone|them|the others|\S+)\s*/i,
        '',
      )
      .replace(/^(that|to|:|,)\s*/i, '');
    if (!this.seated.length) return this.colette('noTeam');
    if (!words) return 'Tell them what?';
    const p = this.personIn(t),
      say = `${p && p !== this.secretary ? `${p.name}, ` : ''}the boss says: ${words}`;
    this.write(this.secretary, say[0].toUpperCase() + say.slice(1));
    const by = p && this.isHere(p) && p.role !== 'secretary' ? p : this.here.find(x => x.role !== 'secretary');
    if (!by) return this.colette('home');
    this.sayLater(by, this.colette('heard'));
    return this.colette('told');
  },
  order_food() {
    return this.sendFood();
  },
  order_team() {
    return this.teamNow();
  },
  order_desk() {
    if (!this.nextWorkplace) return 'We have the biggest one in town.';
    if (!this.noDesk)
      return `${this.desks - this.seated.length} of ${this.desks} desks are free. We need no other office now.`;
    this.secAsks({ kind: 'desk' }, true);
  },
  order_tomorrow() {
    return this.briefOf(this.day + 1);
  },
  order_day() {
    return this.briefOf(this.day);
  },
  order_money() {
    return this.moneyNow();
  },
  order_next() {
    return this.withAside(this.adviceNow());
  },
  order_report(t, text, about) {
    return this.withAside(this.numbersNow(!!about));
  },
  // "Tell Naya to find investors"
  order_naya(t, text) {
    if (!this.manager) return this.secAsks({ kind: 'naya' }, true);
    const words = text.replace(/^.*?\bnaya\b[\s,:]*((to|that|she should)\b)?\s*/i, '');
    if (!words) return 'Tell her what?';
    this.nayaOrder(words);
    return this.colette('naya');
  },
  order_social() {
    return this.manager ? this.colette('social') : this.secAsks({ kind: 'naya' }, true);
  },
  order_call() {
    return this.colette('call');
  },
  order_can: () => SAYS.can,
  order_howareyou() {
    return this.colette('howareyou');
  },
  order_thanks() {
    return this.colette('thanks');
  },
  order_hello() {
    return this.withAside(this.colette('hello'));
  },
};
