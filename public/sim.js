// The rules of the game. No drawing here, so it can be tested on its own.
// All numbers come from balance.json.
import { OPENING, HOME_CALLS, NEWS, IDEAS, CUSTOMERS, CIRCLES, FIRST_NAMES, CONTACTS, INVESTORS, NOTICES, NOTICE_REPLIES, TEACHER_LINES, SOCIAL, QUESTIONS, MOODS, WORDS, STEPS } from './story.js';
import { PATHS, MOMENTS } from './moments.js';
export const DAY = 1440;
export const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; // day 1 is a Monday
export const money = n => (Math.round(n) < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('en') + ' FCFA';
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const NAMES = ['Ada', 'Tobi', 'Mina', 'Kofi', 'Lena', 'Ravi', 'Zuri', 'Hugo', 'Ines', 'Femi', 'Noor', 'Theo', 'Yuki', 'Chidi', 'Rosa', 'Sam', 'Amara', 'Olek', 'Priya', 'Dayo'];

export const ACTIONS = {
  idea: { label: 'Choose what to build', verb: 'Thinking', at: 'desk', panel: 'ideas' },
  build: { label: 'Build the product', verb: 'Building', at: 'desk', work: true },
  fix: { label: 'Fix bugs', verb: 'Fixing bugs', at: 'desk', work: true },
  promote: { label: 'Promote', verb: 'Promoting', at: 'desk', work: true },
  freelance: { label: 'Freelance for cash', verb: 'Freelancing', at: 'desk', work: true },
  study: { label: 'Study', verb: 'Studying', at: 'desk' },
  sleep: { label: 'Sleep', verb: 'Sleeping', at: 'bed' },
  meal: { label: 'Cook a meal', verb: 'Cooking and eating', at: 'kitchen' },
  snack: { label: 'Grab a snack', verb: 'Snacking', at: 'fridge' },
  coffee: { label: 'Drink coffee', verb: 'Drinking coffee', at: 'coffee' },
  play: { label: 'Play a game', verb: 'Playing', at: 'arcade' },
  call: { label: 'Call a friend', verb: 'On the phone', at: 'phone' },
  home: { label: 'Call home', verb: 'Talking to your parents', at: 'phone' },
  pitch: { label: 'Pitch an investor', verb: 'Pitching', at: 'phone' },
  lunch: { label: 'Have lunch', verb: 'Having lunch', at: 'cafe' },
  latte: { label: 'Coffee with a stranger', verb: 'Having coffee', at: 'cafe' },
  relax: { label: 'Sit on the bench', verb: 'Relaxing', at: 'park' },
  network: { label: 'Go to the meetup', verb: 'Networking', at: 'hub' },
  meet: { label: 'Pitch in person', verb: 'Pitching', at: 'bank' },
  gear: { label: 'Look around', verb: 'Shopping', at: 'gear', panel: 'shop' },
  chat: { label: 'Say hello', verb: 'Chatting', at: 'npc' },
  sell: { label: 'Sell to them', verb: 'Selling', at: 'npc', panel: 'talk' },
  class: { label: 'Go to class', verb: 'In class', at: 'school' },
  lesson: { label: 'Ask the teacher for help', verb: 'Learning', at: 'school' },
  fees: { label: 'Pay the school fees', verb: 'Paying', at: 'school', panel: 'none' },
  site: { label: 'Work for the day', verb: 'Carrying blocks', at: 'chantier' },
  enter: { label: 'Go inside', verb: 'Going in', at: 'place', panel: 'none' },
  outside: { label: 'Go outside', verb: 'Going out', at: 'door', panel: 'none' },
  hire: { label: 'Hire someone', verb: 'Hiring', at: 'phone', panel: 'team' },
  move: { label: 'Move office', verb: 'Looking at offices', at: 'agent', panel: 'office' },
};

const s0 = n => `${n} idea${n === 1 ? '' : 's'}`;
export class Sim {
  constructor(balance, saved, rnd = Math.random) {
    this.b = balance; this.rnd = rnd; this.on = () => {};
    this.s = saved ? this.upgrade(saved) : this.fresh(); this.s.today ||= {};
    for (const p of [...this.s.staff, ...this.s.candidates]) p.pay = Math.round(balance.staff.roles[p.role].payPerDay * p.skill); // old saves get today's prices
  }
  // Saves from before the student story: money was in dollars, and there was no school. They keep playing, without school.
  upgrade(s) {
    if (s.v === 1) {
      s.v = 2; s.cash *= 100;
      if (s.report) for (const k of ['income', 'rent', 'pay', 'servers', 'total', 'profit', 'cash']) s.report[k] *= 100;
      for (const h of s.history || []) h[0] *= 100;
    }
    const older = !s.log, out = Object.assign(s, { ...this.storyFields(), school: null, scene: null, ...s });
    if (older) { // from before the phone: their users came from strangers already, or fill the first circles
      s.spread = !s.school || s.users >= this.b.circles.spreadAt; let left = Math.floor(s.users);
      if (!s.spread) for (const [id, c] of Object.entries(CIRCLES)) { const k = Math.min(left, c.size); s.people[id] = k; left -= k; }
    }
    for (const c of s.candidates) c.asked ||= [];
    return out;
  }
  storyFields() {
    const S = this.b.school;
    return { school: { grade: S.startGrade, trust: S.startTrust, paid: false, late: false, cut: false }, scene: 0, ideas: ['chat'], idea: null, sold: {}, sales: 0, talk: null, news: [], people: {}, spread: false, hundred: false, log: [], feed: [], fans: 0, lastPost: '', interview: null, path: null, moment: null, seenMoments: {}, later: [], nextMoment: 0 };
  }
  fresh() {
    const { start, time } = this.b;
    return {
      v: 2, ...this.storyFields(), t: time.dayStartHour * 60, name: 'My startup', look: {}, cash: start.cash + this.b.school.fees, needs: { ...start.needs },
      points: start.buildPoints, level: start.productLevel, bugs: start.bugs, hype: start.hype, users: start.users,
      own: start.ownership, office: start.office, staff: [], shop: [], deals: [], queue: [],
      coffees: 0, pitched: false, debt: 0, candidates: this.newCandidates(), report: null, reportSeen: true,
      eventDays: {}, pendingEvent: null, won: false, bust: false, did: {}, nid: 1, history: [],
    };
  }
  // The choice on the opening screen. Only for a new game.
  choosePath(id) {
    const s = this.s, p = PATHS[id]; if (!p || s.path) return; const g = p.start; s.path = id;
    s.points += g.points || 0; s.cash += g.cash || 0; if (g.grade) s.school.grade = g.grade; if (g.trust) s.school.trust = g.trust; for (const c of g.met || []) (s.met ||= {})[c] = 1;
    s.nextMoment = s.t + 7 * 60; // the first surprise comes on the first afternoon
  }
  get path() { return PATHS[this.s.path] || { build: 1, sell: 0, study: 1 }; }
  get weekday() { return (this.day - 1) % 7; }
  get feesNow() { return this.b.school.fees + (this.s.school?.late ? this.b.school.lateFine : 0); }
  get dadPaysRent() { return !!this.s.school && !this.s.school.cut && this.s.office === 'garage'; }
  get idea() { return IDEAS[this.s.idea]; }
  get spreadLeft() { return this.s.spread ? 0 : Math.max(0, Math.ceil(this.b.circles.spreadAt - this.s.users)); }
  get needsSale() { return !!this.s.school && !this.s.sales; } // a new product has no users until you sell it to someone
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
    const rent = this.dadPaysRent ? 0 : this.officeInfo.rentPerDay, pay = this.s.staff.reduce((a, p) => a + p.pay, 0);
    const servers = Math.floor(this.s.users) * this.b.product.serverCostPerUserPerDay;
    return { rent, pay, servers, total: rent + pay + servers };
  }
  get dailyIncome() { return this.launched ? Math.floor(this.s.users) * this.levelInfo.incomePerUserPerDay : 0; }

  /* ---- what the founder can do ---- */
  // Returns '' when allowed, otherwise the reason in plain words.
  why(id, target) {
    const s = this.s, c = this.b.careActions[id], w = this.b.workActions[id];
    const S = this.b.school, hour = this.minuteOfDay / 60;
    if (id === 'class' || id === 'study' || id === 'fees') {
      if (!s.school) return 'This save is from before school was added';
      if (id === 'fees') return s.school.paid ? 'Already paid' : s.cash < this.feesNow ? `You need ${money(this.feesNow)}` : '';
      if (id === 'class' && s.school.late) return 'Pay your fees first';
      if (id === 'class' && this.weekday > 4) return 'No class at the weekend';
      if (id === 'class' && (hour < S.classFromHour || hour >= S.classUntilHour)) return `Class starts before ${S.classUntilHour}:00, Monday to Friday`;
    }
    if (id === 'lesson') { if (!s.school) return 'This save is from before school was added'; if (this.weekday > 4 || hour < 7 || hour >= 16) return 'Mr Ndi is there Monday to Friday, 7:00 to 16:00'; }
    if (id === 'site' && this.weekday === 6) return 'No work on Sunday';
    if (id === 'site' && (hour < S.siteFromHour || hour >= S.siteUntilHour)) return `Come between ${S.siteFromHour}:00 and ${S.siteUntilHour}:00`;
    if (id === 'site' && s.needs.energy < 25) return 'Too tired to carry blocks';
    if (id === 'build' && s.school && !s.idea) return 'Choose what to build first';
    if (id === 'sell') {
      const who = this.customerOf(target); if (!who) return 'Not looking to buy';
      if (!this.launched) return 'Build something first'; if (!s.idea) return 'Choose what you are building, at your desk';
      if (s.today['sell:' + who]) return 'You talked today. Try tomorrow';
    }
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
    const S = this.b.school;
    if (id === 'idea') return this.idea ? 'Now: ' + this.idea.name : `${s0(this.s.ideas.length)} so far`;
    if (id === 'sell') return 'Read them, then choose your words';
    if (id === 'class') return `3 hours. Grade +${S.classGrade}${this.s.needs.energy < S.sleepyBelowEnergy ? ', but you may fall asleep' : ''}`;
    if (id === 'lesson') return `45 minutes. Grade +${S.lessonGrade}`;
    if (id === 'enter') return 'See who is there';
    if (id === 'study') return `Grade +${S.studyGrade}`;
    if (id === 'fees') return money(this.feesNow);
    if (id === 'site') return `5 hours. +${money(c.pays)}, very tiring`;
    if (id === 'home') return `Company +${c.company}, ${money(c.cost)}`;
    if (id === 'build') return `+${(this.rate('build') * this.ideaSpeed).toFixed(0)} build points an hour`;
    if (id === 'fix') return `${this.s.bugs.toFixed(0)} bugs to squash`;
    if (id === 'promote') return 'Brings new users';
    if (id === 'freelance') return `+${money(this.rate('freelance'))} an hour`;
    if (id === 'sleep') return this.isNight ? 'Until 7:00' : 'One hour nap';
    if (id === 'coffee') return `Energy +${this.has('coffeeMachine') ? 16 : c.energy}, ${this.has('coffeeMachine') ? 'free' : money(c.cost)}`;
    if (id === 'meal' || id === 'snack') return `Food +${c.food}, ${money(c.cost)}`;
    if (id === 'play') return `Fun +${this.has('bigArcade') ? 65 : c.fun}`;
    if (id === 'call') return `Company +${c.company}`;
    if (id === 'outside') return 'Walk around town';
    if (id === 'meet') return `${Math.round(this.chanceOf('meet') * 100)}% chance, better than by phone`;
    if (['lunch', 'latte', 'relax', 'network', 'chat'].includes(id)) return [...['food', 'energy', 'fun', 'company', 'hype'].filter(k => c[k]).map(k => `${k[0].toUpperCase() + k.slice(1)} +${c[k]}`), c.cost ? money(c.cost) : 'free'].join(', ');
    if (id === 'pitch') return `${Math.round(this.pitchChance * 100)}% chance`;
    if (id === 'hire') return `${this.s.staff.length} of ${this.officeInfo.maxStaff} desks taken`;
    return '';
  }
  get pitchChance() { const c = this.b.investors.successChance; return Math.min(c.max, c.base + c.perMoodPoint * this.mood); }
  chanceOf(id) { const c = this.b.investors; return Math.min(.95, this.pitchChance + (id === 'meet' ? c.inPersonBonus : 0)); }
  get ideaSpeed() { return (this.idea ? this.b.selling.buildSpeedByDifficulty[this.idea.build] : 1) * this.path.build; }
  rate(id) { return Math.abs(Object.values(this.b.workActions[id].perHour)[0]) * this.workSpeed; }

  // Adds an action to the founder's list. A running work session gives way to it.
  enqueue(id, target) {
    const q = this.s.queue;
    if (q.length >= 4) return 'Four things at once is plenty';
    const w = this.why(id, target); if (w) return w;
    if (q.length === 1 && q[0].on && ACTIONS[q[0].id]?.work) { if (q[0].id === id) return ''; q.shift(); this.on('stop'); }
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
    const w = a.id === 'collapse' ? '' : this.why(a.id, a.target);
    if (w) { this.on('toast', w); return this.finish(); }
    const c = this.b.careActions[a.id];
    if (ACTIONS[a.id]?.panel) {
      this.s.did[a.id] = 1; if (a.id === 'fees') this.payFees(); if (a.id === 'sell') this.startTalk(this.customerOf(a.target)); this.unlock(a.id);
      this.on('panel', ACTIONS[a.id].panel); return this.finish(); }
    if (c?.cost && !(a.id === 'coffee' && this.has('coffeeMachine'))) this.s.cash -= c.cost;
    if (a.id === 'class') a.sleepy = this.s.needs.energy < this.b.school.sleepyBelowEnergy;
    if (a.id === 'coffee') this.s.coffees++;
    if (a.id === 'pitch' || a.id === 'meet') this.s.pitched = true;
    if (c?.perDay) this.s.today[a.id] = (this.s.today[a.id] || 0) + 1;
    if (a.id === 'sleep') { a.night = this.isNight; a.until = this.s.t + (a.night ? (this.b.time.sleepAlwaysEndsAtHour * 60 - this.minuteOfDay + DAY) % DAY : this.b.time.napHours * 60); }
    a.on = true; this.s.did[a.id] = 1; if (a.id === 'freelance') this.unlock(a.id);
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
    if (s.nextMoment && s.t >= s.nextMoment && !s.moment && (!doing || working) && !this.isNight) this.startMoment();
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
      if (p.buildPoints) this.addPoints(p.buildPoints * v * this.ideaSpeed);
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
      this.done(a);
      if (c?.newUsers && this.launched && !this.needsSale) { const n = 1 + Math.floor(this.rnd() * c.newUsers); s.users += n; this.on('toast', n > 1 ? `They signed up and told friends: +${n} users` : 'They signed up: +1 user'); }
      this.finish();
    }
  }
  // What school, home and the hustles give you when they are finished.
  done(a) {
    const s = this.s, S = this.b.school;
    if (a.id === 'class') { this.addGrade(S.classGrade * (a.sleepy ? .5 : 1)); this.on('toast', a.sleepy ? 'You slept through half the class.' : 'You followed the whole class.'); }
    if (a.id === 'study') this.addGrade(S.studyGrade);
    if (a.id === 'lesson') { this.addGrade(S.lessonGrade); this.tell('teacher', this.pick(TEACHER_LINES)); }
    if (a.id === 'chat') this.on('hello', a.target);
    if (a.id === 'site') { const p = this.b.careActions.site.pays; s.cash += p; this.on('toast', `Chef Talla counts ${money(p)} into your hand.`); }
    if (a.id === 'home') {
      const t = s.school ? s.school.trust : 60, list = HOME_CALLS[t < 35 ? 'low' : t < 70 ? 'mid' : 'high'];
      this.addTrust(S.trustCallHome); this.tell(...this.spoken(this.pick(list)));
    }
    this.unlock(a.id);
  }
  addGrade(v) { const c = this.s.school; if (v > 0) v *= this.path.study; if (c) c.grade = clamp(c.grade + v, 0, 20); }
  addTrust(v) {
    const c = this.s.school; if (!c) return; if (v < 0 && this.s.path === 'scholar') v *= 2; c.trust = clamp(c.trust + v);
    if (c.trust <= 0 && !c.cut) { c.cut = true; this.news({ id: 'cutOff' }); }
    if (c.trust >= 20 && c.cut) { c.cut = false; this.tell('dad', 'All right. I will pay the room again. Do not make me regret it.'); }
  }
  payFees() { const s = this.s; s.cash -= this.feesNow; s.school.paid = true; s.school.late = false; this.addTrust(this.b.school.trustFeesPaid); this.tell('school', 'Fees received. Thank you.'); this.tell('dad', 'The school confirmed the payment. Good.'); this.on('paid'); }
  /* ---- the phone ---- */
  pick(list) { return list[Math.floor(this.rnd() * list.length)]; }
  // A message on the phone. who is a key of CONTACTS, CUSTOMERS or an investor's deal name.
  tell(who, text) { const L = this.s.log; L.push({ t: Math.floor(this.s.t), who, text }); if (L.length > 60) L.shift(); this.on('message', { who, text }); }
  spoken(line) { const m = line.match(/^(Mum|Dad): "(.*)"$/); return m ? [m[1].toLowerCase(), m[2]] : ['mum', line]; }
  // A window that stops the game. It is also kept on the phone.
  news(n) { this.s.news.push(n); const text = NEWS[n.id].title; this.s.log.push({ t: Math.floor(this.s.t), who: n.id === 'feesLate' ? 'school' : 'dad', text: text + (n.grade ? `: ${n.grade} out of 20` : '') }); }
  // Everyone you can reach. Customers appear once you have met them, investors once they said yes.
  get contacts() {
    const s = this.s, out = Object.entries(CONTACTS).filter(([id]) => s.school || id === 'mum' || id === 'dad').map(([id, c]) => ({ id, ...c }));
    for (const [id, c] of Object.entries(CUSTOMERS)) if (['kevin', 'grace', 'rose'].includes(id) || s.sold[id] || s.met?.[id]) out.push({ id, name: c.name, job: c.job, circle: c.circle });
    for (const d of s.deals) if (INVESTORS[d]) out.push({ id: d, ...INVESTORS[d] });
    return out;
  }
  nameOf(id) { return (CONTACTS[id] || CUSTOMERS[id] || INVESTORS[id])?.name || id; }

  /* ---- your first 100 people ---- */
  get joined() { return Object.values(this.s.people).reduce((a, b) => a + b, 0); }
  // n people from a group start using the product. Returns how many really joined.
  join(circle, n) {
    const s = this.s, have = s.people[circle] || 0, k = Math.max(0, Math.min(n, CIRCLES[circle].size - have)), extra = s.spread ? n - k : 0;
    s.people[circle] = have + k; s.users += k + extra;
    if (!s.spread && s.users >= this.b.circles.spreadAt) { s.spread = true; this.tell('kevin', 'Fifty people! Strangers are asking me about it now.'); }
    if (!s.hundred && s.school && s.users >= 100) { s.hundred = true; this.tell('mum', 'Tantine Rose says a hundred people use your thing. A hundred! Is it true?'); this.addTrust(10); this.on('hundred'); }
    return k + extra;
  }
  whyInvite(circle) {
    const s = this.s, C = CIRCLES[circle];
    if (!this.launched) return 'Build something first'; if (!s.idea) return 'Choose an idea first';
    if ((s.people[circle] || 0) >= C.size) return 'All in'; if (!this.contacts.some(c => c.id === C.lead)) return `Meet ${CUSTOMERS[C.lead].name}`;
    return s.today['invite:' + circle] ? 'Tomorrow' : '';
  }
  invite(circle) {
    if (this.whyInvite(circle)) return; const s = this.s, C = CIRCLES[circle], fit = this.idea.fit[C.lead], n = this.join(circle, Math.floor(this.rnd() * (this.b.circles.inviteMax[fit] + 1)));
    s.today['invite:' + circle] = 1; const a = this.pick(FIRST_NAMES);
    this.tell(C.lead, n === 0 ? 'I sent it to them. Nobody answered yet.' : n === 1 ? `${a} is trying it.` : `${a} and ${n - 1} other${n > 2 ? 's' : ''} are trying it.`); return n;
  }

  /* ---- the social app: one post a day ---- */
  whyPost(kind) { return this.s.today.post ? 'You posted today' : kind === 'advert' && !this.launched ? 'Build something first' : ''; }
  post(kind) {
    if (this.whyPost(kind)) return; const s = this.s, B = this.b.social, k = B.kinds[kind], f = s.lastPost === kind ? B.sameAgain : 1, [lo, hi] = B.fansPerPost;
    const text = this.pick(SOCIAL.kinds[kind][1]).replace('{day}', this.day).replace('{it}', this.idea?.short || 'what I built'), fans = Math.round((lo + this.rnd() * (hi - lo)) * f);
    s.today.post = 1; s.lastPost = kind; s.fans += fans; s.hype = clamp(s.hype + k.hype * f); if (k.fun) s.needs.fun = clamp(s.needs.fun + k.fun * f);
    this.feed({ who: 'me', text, likes: Math.round((s.fans * .4 + this.rnd() * 12) * f) });
    if (this.launched && s.idea) { const n = Math.floor(this.rnd() * (k.join * f + 1)); if (n) this.tell('junior', `I saw your post. ${this.join('class', n) ? 'We are trying it.' : 'Nice one.'}`); }
  }
  feed(p) { const F = this.s.feed; F.push({ t: Math.floor(this.s.t), ...p }); if (F.length > 20) F.shift(); }

  /* ---- surprises ---- */
  // Things that can change in one go: money, needs, marks, trust, product, people.
  give(f = {}) {
    const s = this.s;
    for (const [k, v] of Object.entries(f)) {
      if (k in s.needs) s.needs[k] = clamp(s.needs[k] + v, 1);
      else if (k === 'cash') s.cash += v; else if (k === 'trust') this.addTrust(v); else if (k === 'grade') this.addGrade(v);
      else if (k === 'hype') s.hype = clamp(s.hype + v); else if (k === 'bugs') s.bugs = Math.max(0, s.bugs + v); else if (k === 'points') { if (s.idea) this.addPoints(v); }
      else if (k === 'own') s.own = Math.max(1, s.own + v); else if (k === 'users') { if (this.launched && s.idea) this.join(v[0], v[1]); }
    }
  }
  startMoment(id) {
    const s = this.s, d = this.day, B = this.b.moments; s.nextMoment = 0;
    const ok = MOMENTS.filter(m => id ? m.id === id : (!m.school || s.school) && (!m.launched || this.launched) && d >= (m.minDay || 1) && !(d - s.seenMoments[m.id] < B.noRepeatWithinDays));
    if (!ok.length) return; const m = this.pick(ok); s.seenMoments[m.id] = d; s.moment = { id: m.id, result: null };
  }
  get moment() { return MOMENTS.find(m => m.id === this.s.moment?.id); }
  whyMoment(i) { const c = this.moment.choices[i]; return c.need && this.s.cash < c.need ? `You need ${money(c.need)}` : ''; }
  chooseMoment(i) {
    const s = this.s, m = this.moment, c = m?.choices[i]; if (!c || s.moment.result || this.whyMoment(i)) return;
    this.give(c.fx); let text = c.text || '', good = null, fx = c.fx || {};
    if (c.risk) {
      const won = this.rnd() < c.risk.p, r = won ? c.risk.win : c.risk.lose;
      if (c.risk.later) s.later.push({ day: this.day + 1, who: m.customer || (m.look === 'dad' ? 'dad' : m.who), text: r.text, fx: r.fx });
      else { text = r.text; good = won; fx = { ...fx, ...r.fx }; this.give(r.fx); }
    }
    s.moment.result = { text, good, fx, later: !!c.risk?.later };
  }
  endMoment() { this.s.moment = null; }

  /* ---- small games: score is 0 to 5, once a day each ---- */
  canPlay(kind) { return !this.s.today['game:' + kind]; }
  playedGame(kind, score) {
    const s = this.s, G = this.b.games; if (!this.canPlay(kind)) return 0; s.today['game:' + kind] = 1; score = Math.max(0, Math.min(5, score));
    if (kind === 'site') s.cash += score * G.siteCashPerPoint; if (kind === 'class') this.addGrade(score * G.classGradePerPoint); if (kind === 'build') this.addPoints(score * G.buildPointsPerPoint);
    return score;
  }

  /* ---- interviews ---- */
  startInterview(i) { if (this.s.candidates[i]) this.s.interview = { i, last: null }; }
  ask(q) {
    const v = this.s.interview, c = v && this.s.candidates[v.i], B = this.b.staff; if (!c || c.asked.includes(q) || c.asked.length >= B.questionsPerInterview) return;
    c.asked.push(q); v.last = q; if (q === 'why' && c.fan) c.pay = Math.round(c.pay * B.fanDiscount);
  }
  answer(c, q) { return q === 'work' ? c.skill >= 1 : q === 'trust' ? !c.flaky : !!c.fan; }

  // The opening scene with Dad. i is the chosen answer, if there was one.
  sceneStep(i) {
    const s = this.s, o = OPENING[s.scene]?.choices?.[i]; if (o) { this.addTrust(o.trust); s.answer = i; }
    s.scene = s.scene >= OPENING.length ? null : s.scene + 1;
  }

  /* ---- ideas: you see a problem in town, then you can build for it ---- */
  unlock(action) { for (const [id, x] of Object.entries(IDEAS)) if (x.unlock.includes(action) && !this.s.ideas.includes(id)) { this.s.ideas.push(id); this.on('idea', x); } }
  chooseIdea(id) {
    const s = this.s; if (!s.ideas.includes(id) || s.idea === id) return;
    if (s.idea) { s.points = 0; s.level = 0; s.bugs = 0; s.users = Math.floor(s.users / 2); s.sales = 0; s.sold = {}; for (const k in s.people) s.people[k] = Math.floor(s.people[k] / 2); } // starting something else
    s.idea = id;
  }

  /* ---- selling: three steps, one answer each ---- */
  customerOf(npc) { return Object.keys(CUSTOMERS).find(k => CUSTOMERS[k].npc === npc); }
  get sellNeed() { const B = this.b.selling, t = this.s.talk; return B.needBase + B.needPerSellDifficulty * this.idea.sell + Math.min(B.needPerWinMax, B.needPerWin * (this.s.sold[t?.who] || 0)); }
  startTalk(who) {
    const s = this.s, B = this.b.selling, fit = this.idea.fit[who], moods = Object.keys(MOODS);
    (s.met ||= {})[who] = 1; s.today['sell:' + who] = 1; s.needs.energy = clamp(s.needs.energy + B.energy, 1);
    s.talk = { who, fit, mood: moods[Math.floor(this.rnd() * moods.length)], step: 0, warm: clamp(B.startByFit[fit] + this.path.sell + (s.level - 1) * B.perExtraLevel + (s.bugs > B.manyBugs ? B.manyBugsPenalty : 0)), felt: null, result: null };
    this.offer();
  }
  worth(tag) { const t = this.s.talk; return Math.max(-20, Math.min(20, CUSTOMERS[t.who].taste[tag] + MOODS[t.mood][tag])); }
  // Three things to say: always the best one, plus two others.
  offer() {
    const t = this.s.talk, W = WORDS[STEPS[t.step]], best = Object.keys(W).sort((a, b) => this.worth(b) - this.worth(a));
    const pick = [best[0], ...best.slice(1).sort(() => this.rnd() - .5).slice(0, 2)].sort(() => this.rnd() - .5);
    t.options = pick.map(tag => [tag, Math.floor(this.rnd() * W[tag].length)]);
  }
  say(i) {
    const s = this.s, t = s.talk, B = this.b.selling; if (!t || t.result || !t.options[i]) return;
    const v = this.worth(t.options[i][0]); t.warm = clamp(t.warm + v); t.felt = v >= 12 ? 'good' : v >= 0 ? 'ok' : 'bad'; t.said = t.options[i];
    if (++t.step < STEPS.length) return this.offer();
    if (t.warm >= this.sellNeed) {
      t.result = 'yes'; t.cash = this.idea.pays; s.sales++; s.cash += t.cash;
      t.users = this.join(CUSTOMERS[t.who].circle, B.peopleBase + B.peoplePerFit * t.fit + B.peoplePerLevel * (s.level - 1)); s.sold[t.who] = (s.sold[t.who] || 0) + 1;
    } else { t.result = 'no'; s.needs.fun = clamp(s.needs.fun + B.failFun, 1); }
  }
  endTalk() { this.s.talk = null; }

  pitchResult(id) {
    const s = this.s, d = this.b.investors.deals.find(d => !s.deals.includes(d.name));
    if (this.rnd() < this.chanceOf(id)) { s.deals.push(d.name); s.cash += d.cash; s.own -= d.ownershipGiven; this.on('deal', d); if (INVESTORS[d.name]) this.tell(d.name, INVESTORS[d.name].hello); }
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
      const o = this.b.staff.roles[p.role].perDay, k = p.skill * this.officeInfo.workMultiplier * (p.flaky ? this.b.staff.flakyOutput : 1);
      if (o.buildPoints) this.addPoints(o.buildPoints * k);
      if (o.bugs) s.bugs = Math.max(0, s.bugs + o.bugs * k);
      if (o.hype) s.hype = clamp(s.hype + o.hype * k);
    }
    if (s.spread) s.users -= s.users * Math.min(P.maxLostPerDay, P.baseUsersLostPerDay + P.extraLostPerBug * s.bugs);
    // Growth slows as you run out of people to reach (only matters long after the win).
    if (this.launched && s.spread) s.users += Math.max(0, 1 - s.users / 2e6) * (this.idea?.growth ?? 1) * (this.levelInfo.baseNewUsers + s.users * this.levelInfo.wordOfMouth + s.hype * s.level * P.newUsersPerHypePerLevel);
    const income = this.dailyIncome, costs = this.dailyCosts;
    s.cash += income - costs.total; s.hype *= P.hypeKeptOvernight;
    this.schoolNight(); s.interview = null;
    s.coffees = 0; s.today = {}; s.pitched = false; s.candidates = this.newCandidates();
    const users = Math.floor(s.users), profit = income - costs.total;
    s.report = { day: today, income, ...costs, profit, users, gained: users - before, cash: s.cash }; s.reportSeen = false;
    s.history.push([Math.round(s.cash), users]); if (s.history.length > 60) s.history.shift();
    s.debt = s.cash < 0 ? s.debt + 1 : 0;
    const E = this.b.end;
    if (!s.won && users >= E.winUsers && profit > 0) { s.won = true; s.winDay = today; this.on('win'); }
    if (s.debt >= E.bustAfterDaysInDebt) { s.bust = true; this.on('bust'); }
  }
  // Midnight at school. The day that just ended is this.day - 1.
  schoolNight() {
    const s = this.s, c = s.school, S = this.b.school, day = this.day - 1, wd = (day - 1) % 7; if (!c) return;
    if (wd < 5) {
      if (!s.today.class) this.addGrade(S.missedClass);
      c.missed = s.today.class ? 0 : (c.missed || 0) + 1; c.noStudy = s.today.study || s.today.lesson ? 0 : (c.noStudy || 0) + 1;
      const why = c.missed >= S.noticeAfterMissed ? 'missed' : c.noStudy >= S.noticeAfterNoStudy ? 'noStudy' : '';
      if (why && c.grade < S.passGrade) { // the school writes to your parents
        const fill = t => t.replace('{n}', c.missed).replace('{grade}', c.grade.toFixed(1)).replace('{pass}', S.passGrade), [who, text] = NOTICE_REPLIES[(c.notices = (c.notices || 0) + 1) % NOTICE_REPLIES.length];
        s.news.push({ id: 'notice', text: fill(NOTICES[why]), who, reply: fill(text) }); this.tell('school', fill(NOTICES[why])); this.tell(who, fill(text));
        c.missed = c.noStudy = 0; this.addTrust(S.noticeTrust);
      }
    }
    if (!c.paid && !c.late && day >= S.feesDueDay) { c.late = true; this.news({ id: 'feesLate' }); this.addTrust(S.trustFeesLate); }
    if (wd === 5) { // Sunday morning: the family looks at the week
      const ok = c.grade >= S.passGrade, m = ok ? S.pocketMoney : 0;
      s.cash += m; this.news({ id: ok ? 'goodWeek' : 'badWeek', grade: +c.grade.toFixed(1), money: m }); this.addTrust(ok ? S.trustGoodWeek : S.trustBadWeek);
    }
  }
  morning() {
    const M = this.b.moments; if (this.s.path && !this.s.nextMoment && this.rnd() < M.chancePerDay) this.s.nextMoment = this.s.t + (M.fromHour - 7 + this.rnd() * (M.toHour - M.fromHour)) * 60;
    for (const l of this.s.later.filter(l => l.day <= this.day)) { this.give(l.fx); this.tell(l.who, l.text); }
    this.s.later = this.s.later.filter(l => l.day > this.day);
    for (const [who, text] of [this.pick(SOCIAL.others)]) this.feed({ who, text, likes: Math.floor(this.rnd() * 30) });
    if (this.s.sales && this.rnd() < .5) this.feed({ who: this.pick(SOCIAL.fans), text: this.pick(SOCIAL.praise).replace('{it}', this.idea?.short || 'the app').replace('{me}', this.s.name), likes: Math.floor(this.rnd() * 40) });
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
      return { name: names[i], role, skill, pay: Math.round(this.b.staff.roles[role].payPerDay * skill), seed: Math.floor(this.rnd() * 1e6), flaky: this.rnd() < this.b.staff.flakyChance, fan: this.rnd() < .4, asked: [] };
    }).sort(() => this.rnd() - .5);
  }
  whyHire() { const s = this.s; return s.staff.length >= this.officeInfo.maxStaff ? 'No free desk. A bigger office has more.' : s.cash < this.b.staff.hireFee ? `Costs ${money(this.b.staff.hireFee)}` : ''; }
  hire(i) {
    if (this.whyHire() || !this.s.candidates[i]) return; const s = this.s, [c] = s.candidates.splice(i, 1);
    s.cash -= this.b.staff.hireFee; s.staff.push({ ...c, id: s.nid++, day: this.day }); s.did.hired = 1; s.interview = null; this.on('staff');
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
