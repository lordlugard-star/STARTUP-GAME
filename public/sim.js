// The rules of the game. No drawing here, so it can be tested on its own.
// All numbers come from balance.json.
export const DAY = 1440;
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const NAMES = ['Ada', 'Tobi', 'Mina', 'Kofi', 'Lena', 'Ravi', 'Zuri', 'Hugo', 'Ines', 'Femi', 'Noor', 'Theo', 'Yuki', 'Chidi', 'Rosa', 'Sam', 'Amara', 'Olek', 'Priya', 'Dayo'];

export const ACTIONS = {
  build: { label: 'Build the product', verb: 'Building', at: 'desk', work: true },
  fix: { label: 'Fix bugs', verb: 'Fixing bugs', at: 'desk', work: true },
  promote: { label: 'Promote', verb: 'Promoting', at: 'desk', work: true },
  freelance: { label: 'Freelance for cash', verb: 'Freelancing', at: 'desk', work: true },
  sleep: { label: 'Sleep', verb: 'Sleeping', at: 'bed' },
  meal: { label: 'Cook a meal', verb: 'Cooking and eating', at: 'kitchen' },
  snack: { label: 'Grab a snack', verb: 'Snacking', at: 'fridge' },
  coffee: { label: 'Drink coffee', verb: 'Drinking coffee', at: 'coffee' },
  play: { label: 'Play a game', verb: 'Playing', at: 'arcade' },
  call: { label: 'Call a friend', verb: 'On the phone', at: 'phone' },
  pitch: { label: 'Pitch an investor', verb: 'Pitching', at: 'phone' },
  lunch: { label: 'Have lunch', verb: 'Having lunch', at: 'cafe' },
  latte: { label: 'Coffee with a stranger', verb: 'Having coffee', at: 'cafe' },
  relax: { label: 'Sit on the bench', verb: 'Relaxing', at: 'park' },
  network: { label: 'Go to the meetup', verb: 'Networking', at: 'hub' },
  meet: { label: 'Pitch in person', verb: 'Pitching', at: 'bank' },
  gear: { label: 'Look around', verb: 'Shopping', at: 'gear', panel: 'shop' },
  chat: { label: 'Say hello', verb: 'Chatting', at: 'npc' },
  outside: { label: 'Go outside', verb: 'Going out', at: 'door', panel: 'none' },
  hire: { label: 'Hire someone', verb: 'Hiring', at: 'phone', panel: 'team' },
  move: { label: 'Move office', verb: 'Looking at offices', at: 'agent', panel: 'office' },
};

export class Sim {
  constructor(balance, saved, rnd = Math.random) {
    this.b = balance; this.rnd = rnd; this.on = () => {};
    this.s = saved || this.fresh(); this.s.today ||= {};
    for (const p of [...this.s.staff, ...this.s.candidates]) p.pay = Math.round(balance.staff.roles[p.role].payPerDay * p.skill); // old saves get today's prices
  }
  fresh() {
    const { start, time } = this.b;
    return {
      v: 1, t: time.dayStartHour * 60, name: 'My startup', look: {}, cash: start.cash, needs: { ...start.needs },
      points: start.buildPoints, level: start.productLevel, bugs: start.bugs, hype: start.hype, users: start.users,
      own: start.ownership, office: start.office, staff: [], shop: [], deals: [], queue: [],
      coffees: 0, pitched: false, debt: 0, candidates: this.newCandidates(), report: null, reportSeen: true,
      eventDays: {}, pendingEvent: null, won: false, bust: false, did: {}, nid: 1, history: [],
    };
  }
  get day() { return Math.floor(this.s.t / DAY) + 1; }
  get minuteOfDay() { return this.s.t % DAY; }
  get isNight() { const h = this.minuteOfDay / 60, T = this.b.time; return h >= T.sleepCountsAsNightFromHour || h < T.sleepAlwaysEndsAtHour; }
  get mood() { const n = this.s.needs; return (n.energy + n.food + n.fun + n.company) / 4; }
  get officeInfo() { return this.b.offices[this.s.office]; }
  get launched() { return this.s.level > 0; }
  get levelInfo() { return this.b.product.levels[this.s.level - 1]; }
  get nextLevel() { return this.b.product.levels[this.s.level]; }
  has(id) { return this.s.shop.includes(id); }
  get workSpeed() {
    const w = this.b.workSpeed, n = this.s.needs;
    let v = w.atMood0 + (w.atMood100 - w.atMood0) * this.mood / 100;
    if (Math.min(n.energy, n.food, n.fun, n.company) < this.b.needs.critical) v *= w.criticalNeedMultiplier;
    return v * this.officeInfo.workMultiplier * (this.has('goodDesk') ? 1.15 : 1);
  }
  get dailyCosts() {
    const rent = this.officeInfo.rentPerDay, pay = this.s.staff.reduce((a, p) => a + p.pay, 0);
    const servers = Math.floor(this.s.users) * this.b.product.serverCostPerUserPerDay;
    return { rent, pay, servers, total: rent + pay + servers };
  }
  get dailyIncome() { return this.launched ? Math.floor(this.s.users) * this.levelInfo.incomePerUserPerDay : 0; }

  /* ---- what the founder can do ---- */
  // Returns '' when allowed, otherwise the reason in plain words.
  why(id) {
    const s = this.s, c = this.b.careActions[id], w = this.b.workActions[id];
    if (w?.needsLaunch && !this.launched) return 'Launch your product first';
    if (id === 'fix' && s.bugs < 0.5) return 'No bugs right now';
    if (id === 'promote' && s.hype >= this.b.product.hypeMax) return 'Hype is already full';
    if (id === 'coffee' && s.coffees >= c.maxPerDay) return `That's enough coffee for today`;
    if (id === 'sleep' && !this.isNight && s.needs.energy > 90) return 'Not tired';
    if (c?.perDay && (s.today[id] || 0) >= c.perDay) return 'Enough for today';
    if (id === 'pitch' || id === 'meet') {
      if (s.pitched) return 'One pitch a day';
      const d = this.b.investors.deals.find(d => !s.deals.includes(d.name));
      if (!d) return 'No investors left to ask';
      if (s.level < d.minLevel || s.users < d.minUsers) return `Needs product level ${d.minLevel} and ${d.minUsers} users`;
    }
    return '';
  }
  note(id) {
    const c = this.b.careActions[id];
    if (id === 'build') return `+${this.rate('build').toFixed(0)} build points an hour`;
    if (id === 'fix') return `${this.s.bugs.toFixed(0)} bugs to squash`;
    if (id === 'promote') return 'Brings new users';
    if (id === 'freelance') return `+$${this.rate('freelance').toFixed(0)} an hour`;
    if (id === 'sleep') return this.isNight ? 'Until 7:00' : 'One hour nap';
    if (id === 'coffee') return `Energy +${this.has('coffeeMachine') ? 16 : c.energy}, ${this.has('coffeeMachine') ? 'free' : '$' + c.cost}`;
    if (id === 'meal' || id === 'snack') return `Food +${c.food}, $${c.cost}`;
    if (id === 'play') return `Fun +${this.has('bigArcade') ? 65 : c.fun}`;
    if (id === 'call') return `Company +${c.company}`;
    if (id === 'outside') return 'Walk around town';
    if (id === 'meet') return `${Math.round(this.chanceOf('meet') * 100)}% chance, better than by phone`;
    if (['lunch', 'latte', 'relax', 'network', 'chat'].includes(id)) return [...['food', 'energy', 'fun', 'company', 'hype'].filter(k => c[k]).map(k => `${k[0].toUpperCase() + k.slice(1)} +${c[k]}`), c.cost ? `$${c.cost}` : 'free'].join(', ');
    if (id === 'pitch') return `${Math.round(this.pitchChance * 100)}% chance`;
    if (id === 'hire') return `${this.s.staff.length} of ${this.officeInfo.maxStaff} desks taken`;
    return '';
  }
  get pitchChance() { const c = this.b.investors.successChance; return Math.min(c.max, c.base + c.perMoodPoint * this.mood); }
  chanceOf(id) { const c = this.b.investors; return Math.min(.95, this.pitchChance + (id === 'meet' ? c.inPersonBonus : 0)); }
  rate(id) { return Math.abs(Object.values(this.b.workActions[id].perHour)[0]) * this.workSpeed; }

  // Adds an action to the founder's list. A running work session gives way to it.
  enqueue(id, target) {
    const q = this.s.queue;
    if (q.length >= 4) return 'Four things at once is plenty';
    const w = this.why(id); if (w) return w;
    if (q.length === 1 && q[0].on && ACTIONS[q[0].id].work) { if (q[0].id === id) return ''; q.shift(); this.on('stop'); }
    q.push({ id, target, on: false, m: 0, k: this.s.nid++ });
    return '';
  }
  cancel(k) {
    const i = this.s.queue.findIndex(a => a.k === k), a = this.s.queue[i];
    if (!a || a.id === 'collapse') return;
    this.s.queue.splice(i, 1); if (i === 0) this.on('stop');
  }
  // The founder has reached the object: start doing it.
  begin() {
    const a = this.s.queue[0]; if (!a || a.on) return;
    const w = a.id === 'collapse' ? '' : this.why(a.id);
    if (w) { this.on('toast', w); return this.finish(); }
    const c = this.b.careActions[a.id];
    if (ACTIONS[a.id]?.panel) { this.s.did[a.id] = 1; this.on('panel', ACTIONS[a.id].panel); return this.finish(); }
    if (c?.cost && !(a.id === 'coffee' && this.has('coffeeMachine'))) this.s.cash -= c.cost;
    if (a.id === 'coffee') this.s.coffees++;
    if (a.id === 'pitch' || a.id === 'meet') this.s.pitched = true;
    if (c?.perDay) this.s.today[a.id] = (this.s.today[a.id] || 0) + 1;
    if (a.id === 'sleep') { a.night = this.isNight; a.until = this.s.t + (a.night ? (this.b.time.sleepAlwaysEndsAtHour * 60 - this.minuteOfDay + DAY) % DAY : this.b.time.napHours * 60); }
    a.on = true; this.s.did[a.id] = 1;
  }
  finish() { this.s.queue.shift(); this.on('stop'); }

  /* ---- time ---- */
  step(min) { while (min > 1e-6 && !this.s.bust) { const d = Math.min(min, 5); this.tick(d); min -= d; } }
  tick(min) {
    const s = this.s, B = this.b, a = s.queue[0], h = min / 60, n = s.needs, doing = a?.on ? a.id : null;
    const asleep = doing === 'sleep', out = doing === 'collapse', working = !!ACTIONS[doing]?.work;
    if (!out) for (const k in n) {
      n[k] = clamp(n[k] - h * (asleep ? B.needs.lossPerHourAsleep[k] : B.needs.lossPerHourAwake[k] + (working ? B.needs.extraLossPerHourWorking[k] : 0)));
    }
    if (doing) this.act(a, min, h);
    const before = Math.floor(s.t / DAY), m0 = this.minuteOfDay;
    s.t += min;
    if (Math.floor(s.t / DAY) > before) this.midnight();
    if (s.bust) return;
    const m1 = m0 + min, wake = B.time.dayStartHour * 60;
    if (m0 < wake && m1 >= wake) this.morning();
    // Too late at night: off to bed.
    const now = this.minuteOfDay, forced = (B.time.forcedSleepHour - 24) * 60;
    if (now >= forced && now < wake && s.queue[0]?.id !== 'sleep' && s.queue[0]?.id !== 'collapse') {
      s.queue = [{ id: 'sleep', on: false, m: 0, k: s.nid++ }]; this.on('stop'); this.on('toast', 'So tired. Off to bed.');
    }
    if (!out && !s.queue.some(q => q.id === 'collapse') && (n.energy <= 0 || n.food <= 0)) this.collapse();
  }
  act(a, min, h) {
    const s = this.s, B = this.b, n = s.needs, c = B.careActions[a.id], w = B.workActions[a.id];
    a.m += min;
    if (a.id === 'collapse') { if (a.m >= B.needs.collapse.hoursLost * 60) { n.energy = B.needs.collapse.energyAfter; n.food = B.needs.collapse.foodAfter; this.finish(); } return; }
    if (a.id === 'sleep') {
      n.energy = clamp(n.energy + h * (this.has('goodBed') ? 16 : c.energyPerHour));
      if (s.t + min >= a.until - 1e-6) this.finish();
      return;
    }
    if (w) {
      const v = this.workSpeed * h, p = w.perHour;
      if (p.buildPoints) this.addPoints(p.buildPoints * v);
      if (p.bugs) s.bugs = Math.max(0, s.bugs + p.bugs * v);
      if (p.hype) s.hype = clamp(s.hype + p.hype * v);
      if (p.cash) s.cash += p.cash * v;
      const low = ['energy', 'food'].find(k => n[k] < B.needs.critical);
      if (low && a.m > 60) { this.on('toast', low === 'food' ? 'Too hungry to go on. Eat something.' : 'Too tired to go on. Get some sleep.'); return this.finish(); }
      if (a.id === 'fix' && s.bugs <= 0) { this.on('toast', 'All bugs squashed.'); return this.finish(); }
      if (a.id === 'promote' && s.hype >= 100) { this.on('toast', 'Everyone is talking about you.'); return this.finish(); }
      if (s.queue.length > 1 && a.m >= 120) this.finish();
      return;
    }
    const total = a.id === 'pitch' || a.id === 'meet' ? B.investors.minutes : c.minutes, f = Math.min(min, total - (a.m - min)) / total;
    if (c) for (const k of ['energy', 'food', 'fun', 'company']) {
      let v = c[k]; if (!v) continue;
      if (a.id === 'coffee' && this.has('coffeeMachine')) v = 16;
      if (a.id === 'play' && this.has('bigArcade')) v = 65;
      n[k] = clamp(n[k] + v * f);
    }
    if (c?.hype) s.hype = clamp(s.hype + c.hype * f);
    if (a.m >= total - 1e-6) {
      if (a.id === 'pitch' || a.id === 'meet') this.pitchResult(a.id);
      if (c?.newUsers && this.launched) { const n = 1 + Math.floor(this.rnd() * c.newUsers); s.users += n; this.on('toast', n > 1 ? `They signed up and told friends: +${n} users` : 'They signed up: +1 user'); }
      this.finish();
    }
  }
  pitchResult(id) {
    const s = this.s, d = this.b.investors.deals.find(d => !s.deals.includes(d.name));
    if (this.rnd() < this.chanceOf(id)) { s.deals.push(d.name); s.cash += d.cash; s.own -= d.ownershipGiven; this.on('deal', d); }
    else this.on('toast', 'They said no. Try again tomorrow in a better mood.');
  }
  addPoints(p) {
    const s = this.s; s.points = Math.max(0, s.points + p);
    while (this.nextLevel && s.points >= this.nextLevel.pointsToReach) { s.level++; this.on('level', this.levelInfo); }
  }
  collapse() {
    const s = this.s; s.cash -= this.b.needs.collapse.cost;
    s.queue = [{ id: 'collapse', on: true, m: 0, k: s.nid++ }]; this.on('collapse');
  }
  midnight() {
    const s = this.s, P = this.b.product, before = Math.floor(s.users), cash0 = s.cash, today = this.day - 1;
    for (const p of s.staff) if (p.day < today) {
      const o = this.b.staff.roles[p.role].perDay, k = p.skill * this.officeInfo.workMultiplier;
      if (o.buildPoints) this.addPoints(o.buildPoints * k);
      if (o.bugs) s.bugs = Math.max(0, s.bugs + o.bugs * k);
      if (o.hype) s.hype = clamp(s.hype + o.hype * k);
    }
    s.users -= s.users * Math.min(P.maxLostPerDay, P.baseUsersLostPerDay + P.extraLostPerBug * s.bugs);
    // Growth slows as you run out of people to reach (only matters long after the win).
    if (this.launched) s.users += Math.max(0, 1 - s.users / 2e6) * (this.levelInfo.baseNewUsers + s.users * this.levelInfo.wordOfMouth + s.hype * s.level * P.newUsersPerHypePerLevel);
    const income = this.dailyIncome, costs = this.dailyCosts;
    s.cash += income - costs.total; s.hype *= P.hypeKeptOvernight;
    s.coffees = 0; s.today = {}; s.pitched = false; s.candidates = this.newCandidates();
    const users = Math.floor(s.users), profit = income - costs.total;
    s.report = { day: today, income, ...costs, profit, users, gained: users - before, cash: s.cash }; s.reportSeen = false;
    s.history.push([Math.round(s.cash), users]); if (s.history.length > 60) s.history.shift();
    s.debt = s.cash < 0 ? s.debt + 1 : 0;
    const E = this.b.end;
    if (!s.won && users >= E.winUsers && profit > 0) { s.won = true; s.winDay = today; this.on('win'); }
    if (s.debt >= E.bustAfterDaysInDebt) { s.bust = true; this.on('bust'); }
  }
  morning() {
    const s = this.s, E = this.b.events, d = this.day;
    if (d >= E.firstDay && this.rnd() < E.chancePerMorning) {
      const ok = E.list.filter(e => (!e.needsLaunch || this.launched) && !(d - s.eventDays[e.id] < E.noRepeatWithinDays));
      if (ok.length) { const e = ok[Math.floor(this.rnd() * ok.length)]; s.eventDays[e.id] = d; s.pendingEvent = e.id; }
    }
    this.on('morning');
  }
  choose(i) {
    const s = this.s, e = this.b.events.list.find(e => e.id === s.pendingEvent); s.pendingEvent = null;
    const f = e?.choices[i].effect || {};
    for (const k in f) {
      if (k in s.needs) s.needs[k] = clamp(s.needs[k] + f[k], 1);
      else if (k === 'cash') s.cash += f[k];
      else if (k === 'bugs') s.bugs = Math.max(0, s.bugs + f[k]);
      else if (k === 'hype') s.hype = clamp(s.hype + f[k]);
      else if (k === 'buildPoints') this.addPoints(f[k]);
      else if (k === 'usersPercent') s.users *= 1 + f[k] / 100;
    }
  }

  /* ---- company ---- */
  newCandidates() {
    const [a, b] = this.b.staff.skillRange, used = this.s ? this.s.staff.map(p => p.name) : [];
    const names = NAMES.filter(n => !used.includes(n)).sort(() => this.rnd() - .5);
    return Object.keys(this.b.staff.roles).map((role, i) => {
      const skill = +(a + this.rnd() * (b - a)).toFixed(2);
      return { name: names[i], role, skill, pay: Math.round(this.b.staff.roles[role].payPerDay * skill), seed: Math.floor(this.rnd() * 1e6) };
    }).sort(() => this.rnd() - .5);
  }
  whyHire() { const s = this.s; return s.staff.length >= this.officeInfo.maxStaff ? 'No free desk. A bigger office has more.' : s.cash < this.b.staff.hireFee ? `Costs $${this.b.staff.hireFee}` : ''; }
  hire(i) {
    if (this.whyHire() || !this.s.candidates[i]) return; const s = this.s, [c] = s.candidates.splice(i, 1);
    s.cash -= this.b.staff.hireFee; s.staff.push({ ...c, id: s.nid++, day: this.day }); s.did.hired = 1; this.on('staff');
  }
  fire(id) { this.s.staff = this.s.staff.filter(p => p.id !== id); this.on('staff'); }
  whyBuy(id) { return this.has(id) ? 'Yours' : this.s.cash < this.b.shop[id].cost ? 'Not enough cash' : ''; }
  buy(id) { if (this.whyBuy(id)) return; this.s.cash -= this.b.shop[id].cost; this.s.shop.push(id); this.s.did.bought = 1; this.on('shop', id); }
  whyMove(id) {
    const o = this.b.offices[id], s = this.s;
    if (id === s.office) return 'You are here';
    if (s.users < o.minUsers) return `Needs ${o.minUsers.toLocaleString('en')} users`;
    if (s.staff.length > o.maxStaff) return 'Too small for your team';
    return s.cash < o.moveCost ? 'Not enough cash' : '';
  }
  move(id) { if (this.whyMove(id)) return; const s = this.s; s.cash -= this.b.offices[id].moveCost; s.office = id; s.queue = []; this.on('office'); }
  get score() { return Math.round(this.s.own * 100 - (this.s.winDay || this.day) * 50); }
}
