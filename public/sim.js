// The rules of the game. No drawing here, so it can be tested on its own.
// All numbers come from balance.json. Each subject has its own file in rules/, and they are all joined into Sim below.
import { INVESTORS, NEWS } from './story.js';
import { DAY, WEEK, money, clamp, join } from './rules/common.js';
import { adOf } from './rules/jobs.js';
import * as opening from './rules/opening.js';
import * as school from './rules/school.js';
import * as courses from './rules/courses.js';
import * as classroom from './rules/classroom.js';
import * as register from './rules/register.js';
import * as way from './rules/way.js';
import * as family from './rules/family.js';
import * as campus from './rules/campus.js';
import * as alerts from './rules/alerts.js';
import * as calm from './rules/calm.js';
import * as deskAsks from './rules/desk-asks.js';
import * as people from './rules/people.js';
import * as selling from './rules/selling.js';
import * as surprises from './rules/surprises.js';
import * as team from './rules/team.js';
import * as teamLife from './rules/team-life.js';
import * as customers from './rules/customers.js';
import * as price from './rules/price.js';
import * as social from './rules/social.js';
import * as calls from './rules/calls.js';
import * as jobs from './rules/jobs.js';
import * as soon from './rules/soon.js';
import * as homes from './rules/homes.js';
import { WORKPLACES } from './workplaces.js';
import * as workplace from './rules/workplace.js';
import * as book from './rules/book.js';
import * as reports from './rules/reports.js';
import * as play from './rules/play.js';
import * as pitch from './rules/pitch.js';
import * as raising from './rules/raising.js';
import * as backers from './rules/backers.js';
import * as calendar from './rules/calendar.js';
import * as network from './rules/network.js';
import * as story from './rules/story.js';
import * as tech from './rules/tech.js';
import * as frontier from './rules/frontier.js';
import * as machines from './rules/machines.js';
import * as world from './rules/world.js';
import * as laptop from './rules/laptop.js';
import * as payButton from './rules/pay-button.js';
import * as programs from './rules/programs.js';
import * as training from './rules/training.js';
import * as night from './rules/night.js';
import * as progress from './rules/progress.js';
import * as offers from './rules/offers.js';
import * as live from './rules/live.js';
import * as traffic from './rules/traffic.js';
import * as ads from './rules/ads.js';
import * as manager from './rules/manager.js';
import * as orders from './rules/orders.js';
import * as finance from './rules/finance.js';
import * as secretary from './rules/secretary.js';
import * as products from './rules/products.js';
import * as words from './rules/words.js';
import { SOURCES } from './training.js';
import { EATEN } from './money-book.js';
import { BANDS } from './live.js';
export { DAY, WEEK, money };

// The subject that work at the desk teaches you, see BY_DOING in lessons.js.
const TEACHES = { build: 'software', fix: 'ai', promote: 'marketing', freelance: 'maths', project: 'computing' };
// To add a subject, write a file with "fields" (what it saves) and "rules" (what it can do), and add it here.
export const SUBJECTS = [
  opening,
  school,
  courses,
  classroom,
  register,
  campus,
  family,
  alerts,
  calm,
  people,
  selling,
  surprises,
  team,
  teamLife,
  way,
  customers,
  price,
  social,
  progress,
  calls,
  jobs,
  soon,
  homes,
  workplace,
  deskAsks,
  book,
  reports,
  play,
  pitch,
  raising,
  backers,
  calendar,
  network,
  story,
  tech,
  frontier,
  machines,
  laptop,
  payButton,
  programs,
  training,
  night,
  offers,
  live,
  world,
  traffic,
  ads,
  manager,
  orders,
  secretary,
  finance,
  products,
  words,
];

export const ACTIONS = {
  idea: { label: 'Choose what to build', verb: 'Thinking', at: 'desk', panel: 'ideas' },
  build: { label: 'Build the product', verb: 'Building', at: 'desk', work: true },
  fix: { label: 'Fix bugs', verb: 'Fixing bugs', at: 'desk', work: true },
  promote: { label: 'Promote', verb: 'Promoting', at: 'desk', work: true },
  freelance: { label: 'Freelance for cash', verb: 'Freelancing', at: 'desk', work: true },
  gig: { label: 'Do the job for your client', verb: 'Working for a client', at: 'desk', work: true },
  project: { label: 'Work on your big project', verb: 'Working on something big', at: 'desk', work: true },
  watch: { label: 'Stay up with your AI', verb: 'Watching it learn', at: 'desk' },
  homework: { label: 'Do your homework', verb: 'Doing homework', at: 'desk' },
  shift: { label: 'Go to work', verb: 'On your shift', at: 'work' },
  laptop: { label: 'Open your laptop', verb: 'On the laptop', at: 'desk', panel: 'laptop' },
  dash: { label: 'Open your dashboard', verb: 'Looking at the numbers', at: 'desk', panel: 'dash' },
  study: { label: 'Study', verb: 'Studying', at: 'desk' },
  sleep: { label: 'Sleep', verb: 'Sleeping', at: 'bed' },
  meal: { label: 'Cook a meal', verb: 'Cooking and eating', at: 'kitchen' },
  snack: { label: 'Grab a snack', verb: 'Snacking', at: 'fridge' },
  coffee: { label: 'Drink coffee', verb: 'Drinking coffee', at: 'coffee' },
  play: { label: 'Play a game', verb: 'Playing', at: 'arcade' },
  call: { label: 'Call a friend', verb: 'On the phone', at: 'phone' },
  home: { label: 'Call home', verb: 'Calling home', at: 'phone', panel: 'none' },
  pitch: { label: 'Pitch an investor', verb: 'Pitching', at: 'phone' },
  lunch: { label: 'Have lunch', verb: 'Having lunch', at: 'cafe' },
  latte: { label: 'Coffee with a stranger', verb: 'Having coffee', at: 'cafe' },
  relax: { label: 'Sit on the bench', verb: 'Relaxing', at: 'park' },
  record: { label: 'Record', verb: 'Recording' }, // where depends on what, see SOURCES in training.js
  review: { label: 'Sit down with your investors', verb: 'In the meeting', at: 'desk', panel: 'review' },
  network: { label: 'Go to the meetup', verb: 'Networking', at: 'hub' },
  meet: { label: 'Pitch in person', verb: 'Pitching', at: 'bank' },
  pitchnight: { label: 'Go on stage: Pitch Night', verb: 'Pitching', at: 'hub', panel: 'pitchnight' },
  techevent: { label: 'Go to the event', verb: 'At the event', at: 'hub', panel: 'techevent' },
  machines: { label: 'Look at your machines', verb: 'Looking at the machines', at: 'machines', panel: 'machines' },
  gear: { label: 'Look around', verb: 'Shopping', at: 'gear', panel: 'shop' },
  chat: { label: 'Say hello', verb: 'Chatting', at: 'npc' },
  check: { label: 'See how the work goes', verb: 'Looking', at: 'npc', panel: 'none' }, // for your team, opens their page
  sell: { label: 'Sell to them', verb: 'Selling', at: 'npc', panel: 'talk' },
  class: { label: 'Go to class', verb: 'In class', at: 'school' },
  lesson: { label: 'Ask the lecturer for help', verb: 'Learning', at: 'school' },
  fees: { label: 'Pay the school fees', verb: 'Paying', at: 'school', panel: 'none' },
  site: { label: 'Work for the day', verb: 'Carrying blocks', at: 'chantier' },
  enter: { label: 'Go inside', verb: 'Going in', at: 'place', panel: 'none' },
  outside: { label: 'Go outside', verb: 'Going out', at: 'door', panel: 'none' },
  pool: { label: 'Play pool', verb: 'Playing pool', at: 'gamehouse', panel: 'pool' },
  darts: { label: 'Throw darts', verb: 'Throwing darts', at: 'gamehouse', panel: 'darts' },
  rush: { label: 'Play Okada Rush', verb: 'Playing', at: 'gamehouse', panel: 'rush' },
  hire: { label: 'Hire someone', verb: 'Hiring', at: 'phone', panel: 'team' },
  offices: { label: 'See the offices for rent', verb: 'Looking at offices', at: 'office', panel: 'workplace' },
  move: { label: 'See the homes', verb: 'Looking at homes', at: 'agent', panel: 'office' },
};

// The place in town where an action happens.
export const placeFor = (id, target) =>
  id === 'record' ? Object.values(SOURCES).find(x => x[target])?.[target].at : ACTIONS[id]?.at;

const s0 = n => `${n} idea${n === 1 ? '' : 's'}`;
export class Sim {
  constructor(balance, saved, rnd = Math.random) {
    this.b = balance;
    this.rnd = rnd;
    this.on = () => {};
    this.s = saved ? this.upgrade(saved) : this.fresh();
    this.s.today ||= {};
    if (!this.s.board.length) this.jobsMorning(); // the first ads, for a new game or an older save
    this.firstPosts();
    this.startWorld();
  }
  // Saves from before the student story: money was in dollars, and there was no school. They keep playing, without school.
  upgrade(s) {
    if (s.v === 1) {
      s.v = 2;
      s.cash *= 100;
      if (s.report) for (const k of ['income', 'rent', 'pay', 'servers', 'total', 'profit', 'cash']) s.report[k] *= 100;
      for (const h of s.history || []) h[0] *= 100;
    }
    const older = !s.log,
      noBook = !s.book,
      noReports = !s.reports,
      noOffice = !('workplace' in s),
      noChapters = !s.story,
      oneProduct = !s.sid,
      oldMoney = !s.payers,
      noApps = !s.apps,
      noBackers = !s.backers,
      out = Object.assign(s, { ...this.storyFields(), school: null, ...s });
    delete s.scene; // from when Dad brought the fees to your room
    if (older) {
      // from before the phone: their users came from strangers already, or fill the first circles
      s.spread = !s.school || s.users >= this.b.circles.spreadAt;
      this.s = s;
      this.fillCircles();
    }
    for (const c of s.candidates) c.asked ||= [];
    this.s = out;
    this.upgradePrice(oldMoney);
    this.upgradeTeam();
    this.upgradeTeamLife();
    this.upgradeWorkplace(noOffice);
    this.upgradeSchool();
    this.upgradeSocial();
    this.upgradeStory(noChapters);
    this.upgradeBook(noBook);
    // An idea that is not built yet has no users. Until 0.27.0 half of them came along.
    if (noBook && s.school && s.idea && !s.level) Object.assign(s, { users: 0, people: {} });
    this.nameUsers();
    this.dropGone();
    this.upgradeProducts(oneProduct);
    this.upgradeReports(noReports);
    this.upgradeBackers(noBackers);
    this.upgradeApps(noApps);
    s.sec.did ||= {}; // since 0.58.0 she counts what she did
    s.own = Math.max(1, s.own); // until 0.53.0 it could go below zero
    return out;
  }
  // Something in the save may not exist any more, because its name was changed or taken out of the words files.
  dropGone() {
    const s = this.s;
    this.dropCourses();
    this.dropMates();
    this.dropLecture();
    this.dropMachines();
    this.dropRun();
    this.dropDesk();
    this.dropStudy();
    this.dropLive();
    this.dropTales();
    this.dropProgress();
    this.dropTraffic();
    this.dropAds();
    this.dropPrograms();
    this.upgradePayButton();
    this.dropRaise();
    this.upgradeFrontier();
    s.queue = s.queue.filter(a => a.id === 'collapse' || ACTIONS[a.id]);
    s.board = s.board.filter(x => adOf(x.id));
    s.news = s.news.filter(n => NEWS[n.id]);
    if (!this.idea) s.idea = s.talk = null;
    if (!this.job) s.job = null;
    if (!this.gig) s.gig = null;
    if (!this.project) s.project = null;
    if (!this.moment) s.moment = null;
    if (!this.issueInfo) s.issue = null;
    if (!this.visitCard) s.visit = null;
    if (!this.b.events.list.some(e => e.id === s.pendingEvent)) s.pendingEvent = null;
  }
  // What every subject saves, for a new game. Old saves get these for anything they do not have yet.
  storyFields() {
    return Object.assign({}, ...SUBJECTS.map(x => x.fields(this.b)));
  }
  fresh() {
    const { start, time } = this.b;
    return {
      v: 2,
      ...this.storyFields(),
      t: time.dayStartHour * 60,
      name: 'My startup',
      look: {},
      cash: start.cash,
      feesDue: true,
      soon: [
        { t: time.dayStartHour * 60 + this.b.school.feesComeAfter, rule: 'feesCome' },
        { t: this.b.register.closesAt * 60, rule: 'closeList' },
      ],
      needs: { ...start.needs },
      points: start.buildPoints,
      level: start.productLevel,
      bugs: start.bugs,
      hype: start.hype,
      users: start.users,
      own: start.ownership,
      office: start.office,
      staff: [],
      shop: [],
      deals: [],
      queue: [],
      coffees: 0,
      pitched: false,
      debt: 0,
      candidates: this.newCandidates(),
      report: null,
      reportSeen: true,
      eventDays: {},
      pendingEvent: null,
      won: false,
      bust: false,
      did: {},
      nid: 1,
      history: [],
    };
  }
  get day() {
    return Math.floor(this.s.t / DAY) + 1;
  }
  get minuteOfDay() {
    return this.s.t % DAY;
  }
  get isNight() {
    const h = this.minuteOfDay / 60,
      T = this.b.time;
    return h >= T.sleepCountsAsNightFromHour || h < T.sleepAlwaysEndsAtHour;
  }
  get mood() {
    const n = this.s.needs;
    return (n.energy + n.food + n.fun + n.company) / 4;
  }
  get officeInfo() {
    return this.b.offices[this.s.office];
  }
  get launched() {
    return this.s.level > 0;
  }
  get levelInfo() {
    return this.b.product.levels[this.s.level - 1];
  }
  get nextLevel() {
    return this.b.product.levels[this.s.level];
  }
  has(id) {
    return this.s.shop.includes(id);
  }
  get workSpeed() {
    const w = this.b.workSpeed,
      n = this.s.needs;
    let v = w.atMood0 + ((w.atMood100 - w.atMood0) * this.mood) / 100;
    if (Math.min(n.energy, n.food, n.fun, n.company) < this.b.needs.critical) v *= w.criticalNeedMultiplier;
    return (
      v *
      this.officeInfo.workMultiplier *
      (this.has('goodDesk') ? 1.15 : 1) *
      this.techSpeed *
      (this.rawDay ? 1 + this.b.semester.rawWork : 1) *
      (1 + this.wayBoost('solo'))
    );
  }
  get dailyCosts() {
    const rent = this.rentNow,
      pay = this.s.staff.reduce((a, p) => a + p.pay, 0);
    const servers = this.total(() => this.serverCost);
    return { rent, pay, servers, total: rent + pay + servers };
  }
  get serverCost() {
    return Math.floor(this.s.users) * this.b.product.serverCostPerUserPerDay * (1 - this.boost('networks'));
  }
  // Of the product in front. The costs above are for the whole startup.
  get dailyIncome() {
    return Math.round(this.paying * this.payEach);
  }

  /* ---- what the founder can do ---- */
  // Returns '' when allowed, otherwise the reason in plain words.
  why(id, target) {
    const s = this.s,
      c = this.b.careActions[id],
      w = this.b.workActions[id];
    const S = this.b.school,
      hour = this.minuteOfDay / 60;
    if (id === 'class') {
      const w = this.whyClass();
      if (w) return w;
    }
    if (id === 'enter' && target === 'school' && !this.schoolOpen)
      return `Closed. Open Monday to Friday, ${S.classFromHour}:00 to ${S.closesAt}:00`;
    if (id === 'enter' && target === 'office' && !s.workplace) return 'Rent it first';
    if (id === 'fees') return this.whyFees();
    if (id === 'homework') return this.whyHomework();
    if (id === 'watch') return this.whyWatch();
    if (id === 'record') {
      const why = this.whyRecord(target);
      if (why) return why;
    }
    if (id === 'shift') return this.whyShift();
    if (id === 'gig' && !s.gig) return 'No client is waiting for you';
    if (id === 'project' && !this.project) return 'Choose a big project on your dashboard first';
    if (id === 'pool' || id === 'darts' || id === 'rush') return this.whyPlay(id);
    if (id === 'pitchnight') return this.whyPitchNight();
    if (id === 'techevent') return this.whyTechEvent();
    if (id === 'review') return this.whyReview();
    if (id === 'home') return this.whyCall(target === 'dad' ? 'dad' : 'mum');
    if (id === 'study' && !this.atSchool)
      return s.school ? 'You lost your place' : 'This save is from before school was added';
    if (id === 'lesson') {
      if (!this.atSchool) return s.school ? 'You lost your place' : 'This save is from before school was added';
      if (this.weekday > 4 || hour < 7 || hour >= 16) return 'The lecturers are there Monday to Friday, 7:00 to 16:00';
    }
    if (id === 'site' && this.weekday === 6) return 'No work on Sunday';
    if (id === 'site' && (hour < S.siteFromHour || hour >= S.siteUntilHour))
      return `Come between ${S.siteFromHour}:00 and ${S.siteUntilHour}:00`;
    if (id === 'site' && s.needs.energy < 25) return 'Too tired to carry blocks';
    if (id === 'build' && s.school && !s.idea) return 'Choose what to build first';
    if (id === 'sell') {
      const who = this.customerOf(target);
      if (!who) return 'Not looking to buy';
      if (!this.launched) return 'Build something first';
      if (!s.idea) return 'Choose what you are building, at your desk';
      if (s.daily['sell:' + who]) return 'You talked today. Try tomorrow';
    }
    if (w?.needsLaunch && !this.launched) return 'Launch your product first';
    if (id === 'fix' && s.bugs < 0.5) return 'No bugs right now';
    if (id === 'promote' && s.hype >= this.b.product.hypeMax) return 'Hype is already full';
    if (id === 'coffee' && s.coffees >= c.maxPerDay) return `That's enough coffee for today`;
    if (id === 'sleep' && !this.isNight && s.needs.energy > 90) return 'Not tired';
    if (c?.perDay && (s.today[id] || 0) >= c.perDay) return 'Enough for today';
    if (id === 'pitch' || id === 'meet') {
      if (s.pitched) return 'One pitch a day';
      if (this.whyNewMoney()) return this.whyNewMoney();
      const d = this.b.investors.deals.find(d => !s.deals.includes(d.name));
      if (!d) return 'No investors left to ask';
      if (s.level < d.minLevel || s.users < d.minUsers)
        return `Needs product level ${d.minLevel} and ${d.minUsers} users`;
    }
    return '';
  }
  note(id) {
    const c = this.b.careActions[id];
    const S = this.b.school;
    if (id === 'dash')
      return this.launched ? `${this.paying} pay, ${money(this.owed)} owed` : 'Customers, price and features';
    if (id === 'idea') return this.idea ? 'Now: ' + this.idea.name : `${s0(this.s.ideas.length)} so far`;
    if (id === 'sell') return 'Read them, then choose your words';
    if (id === 'class' && this.plan) {
      const p = this.plan;
      if (p.exam) return `Exam: ${p.subject.name}, ${this.b.semester.examMarks} marks`;
      if (this.noSeat) return `${p.subject.name}. The chairs are gone, you will hear nothing`;
      return `${p.subject.name}, 3 hours${this.s.needs.energy < S.sleepyBelowEnergy ? '. You may fall asleep' : ''}`;
    }
    if (id === 'lesson') return `45 minutes. Grade +${S.lessonGrade}`;
    if (id === 'enter') return 'See who is there';
    if (id === 'study') {
      const gap = this.gaps.find(g => g.notes);
      return gap ? `Catch up on ${gap.title}` : `Grade +${S.studyGrade}`;
    }
    if (id === 'watch') return 'Until 1:00, when you fall asleep';
    if (id === 'homework') return `1 hour. Grade +${S.homeworkGrade}`;
    if (id === 'gig')
      return `${Math.ceil(this.s.gig.left / this.workSpeed / (1 + this.boost('maths')))} hours left, by ${this.dueText(this.s.gig.due)}`;
    if (id === 'project') return `${this.project.name}, ${Math.floor(this.projectPart * 100)}% ready`;
    if (id === 'shift') return this.job ? `${this.job.name}, until ${this.job.to}:00` : '';
    if (id === 'fees') return money(this.feesNow);
    if (id === 'site') return `5 hours. +${money(c.pays)}, very tiring`;
    if (id === 'home') return 'Mum. She always answers';
    if (id === 'pool') return `${money(this.b.play.cost.pool)} a game`;
    if (id === 'darts' || id === 'rush') return `${money(this.b.play.cost[id])}. Best: ${this.s.best[id]}`;
    if (id === 'build') return this.named(`+${(this.rate('build') * this.ideaSpeed).toFixed(0)} build points an hour`);
    if (id === 'fix') return this.named(`${this.s.bugs.toFixed(0)} bugs to squash`);
    if (id === 'promote') return this.named('Brings new users');
    if (id === 'freelance') return `+${money(this.rate('freelance'))} an hour`;
    if (id === 'sleep') return this.isNight ? 'Until 7:00' : 'One hour nap';
    if (id === 'coffee')
      return `Energy +${this.has('coffeeMachine') ? 16 : c.energy}, ${this.has('coffeeMachine') ? 'free' : money(c.cost)}`;
    if (id === 'meal' || id === 'snack') return `Food +${c.food}, ${money(c.cost)}`;
    if (id === 'play') return `Fun +${this.has('bigArcade') ? 65 : c.fun}`;
    if (id === 'call') return `Company +${c.company}`;
    if (id === 'pitchnight') return 'Three investors, and questions you do not know';
    if (id === 'techevent') return `${this.techEvent.name}, about ${Math.round(this.techEvent.minutes / 60)} hours`;
    if (id === 'check') return 'Opens their page';
    if (id === 'review') return 'They want to know how it goes';
    if (id === 'offices')
      return this.workplaceInfo ? `You have ${WORKPLACES[this.s.workplace].name.toLowerCase()}` : 'For your team';
    if (id === 'outside') return 'Walk around town';
    if (id === 'meet') return `${Math.round(this.chanceOf('meet') * 100)}% chance, better than by phone`;
    if (['lunch', 'latte', 'relax', 'network', 'chat'].includes(id))
      return [
        ...['food', 'energy', 'fun', 'company', 'hype']
          .filter(k => c[k])
          .map(k => `${k[0].toUpperCase() + k.slice(1)} +${c[k]}`),
        c.cost ? money(c.cost) : 'free',
      ].join(', ');
    if (id === 'pitch') return `${Math.round(this.pitchChance * 100)}% chance`;
    if (id === 'hire') return `${this.seated.length} of ${this.desks} desks taken`;
    return '';
  }
  get pitchChance() {
    const c = this.b.investors.successChance;
    return Math.min(c.max, c.base + c.perMoodPoint * this.mood + (this.officeInfo.pitch || 0));
  }
  chanceOf(id) {
    const c = this.b.investors;
    return Math.min(0.95, this.pitchChance + (id === 'meet' ? c.inPersonBonus : 0));
  }
  rate(id) {
    return Math.abs(Object.values(this.b.workActions[id].perHour)[0]) * this.workSpeed;
  }

  // Adds an action to the founder's list. A running work session gives way to it.
  enqueue(id, target) {
    const q = this.s.queue;
    if (q.length >= 4) return 'Four things at once is plenty';
    const w = this.why(id, target);
    if (w) return w;
    if (q.length === 1 && q[0].on && ACTIONS[q[0].id]?.work) {
      if (q[0].id === id) return '';
      q.shift();
      this.on('stop');
    }
    q.push({ id, target, on: false, m: 0, k: this.s.nid++ });
    return '';
  }
  cancel(k) {
    const i = this.s.queue.findIndex(a => a.k === k),
      a = this.s.queue[i];
    if (!a || a.id === 'collapse') return;
    this.s.queue.splice(i, 1);
    if (i === 0) this.on('stop');
  }
  // The founder has reached the object: start doing it.
  begin() {
    const a = this.s.queue[0];
    if (!a || a.on) return;
    const w = a.id === 'collapse' ? '' : this.why(a.id, a.target);
    if (w) {
      this.on('toast', w);
      return this.finish();
    }
    const c = this.b.careActions[a.id];
    if (ACTIONS[a.id]?.panel) {
      this.s.did[a.id] = 1;
      if (a.id === 'fees') this.payFees();
      if (a.id === 'darts' || a.id === 'rush') this.payGame(a.id);
      if (a.id === 'home') this.startCall(a.target === 'dad' ? 'dad' : 'mum');
      if (a.id === 'sell') this.startTalk(this.customerOf(a.target));
      if (a.id === 'pitchnight') this.startPitch();
      if (a.id === 'techevent') this.startTechEvent();
      if (a.id === 'review') this.startReview();
      this.unlock(a.id);
      this.on('panel', ACTIONS[a.id].panel);
      return this.finish();
    }
    // They are there, and you stand in front of them, see ui/live.js.
    if (a.id === 'record' && BANDS[a.target]) {
      this.startLive(a.target);
      return this.finish();
    }
    if (c?.cost && !(a.id === 'coffee' && this.has('coffeeMachine')))
      this.book(-c.cost, EATEN[a.id] ? 'food' : 'meetup', EATEN[a.id]);
    if (a.id === 'class') {
      a.sleepy = this.s.needs.energy < this.b.school.sleepyBelowEnergy;
      a.late = this.noSeat;
    }
    if (a.id === 'coffee') this.s.coffees++;
    if (a.id === 'pitch' || a.id === 'meet') this.s.pitched = true;
    if (c?.perDay) this.s.today[a.id] = (this.s.today[a.id] || 0) + 1;
    if (a.id === 'sleep') {
      a.night = this.isNight;
      a.until =
        this.s.t +
        (a.night ? (this.b.time.sleepAlwaysEndsAtHour * 60 - this.minuteOfDay + DAY) % DAY : this.b.time.napHours * 60);
    }
    if (a.id === 'shift') this.shiftStarts(a);
    if (a.id === 'class') this.startLecture(a);
    a.on = true;
    this.s.did[a.id] = 1;
    if (a.id === 'freelance') this.unlock(a.id);
  }
  finish() {
    this.s.queue.shift();
    this.on('stop');
  }

  /* ---- time ---- */
  step(min) {
    while (min > 1e-6 && !this.s.bust) {
      const d = Math.min(min, 5);
      this.tick(d);
      min -= d;
    }
  }
  tick(min) {
    const s = this.s,
      B = this.b,
      a = s.queue[0],
      h = min / 60,
      n = s.needs,
      doing = a?.on ? a.id : null;
    const asleep = doing === 'sleep',
      out = doing === 'collapse',
      working = !!ACTIONS[doing]?.work;
    if (!out)
      for (const k in n) {
        n[k] = clamp(
          n[k] -
            h *
              (asleep
                ? B.needs.lossPerHourAsleep[k]
                : (B.needs.lossPerHourAwake[k] + (working ? B.needs.extraLossPerHourWorking[k] : 0)) * this.comfort(k)),
        );
      }
    if (doing) this.act(a, min, h);
    if (s.nextMoment && s.t >= s.nextMoment && !s.moment && (!doing || working) && !this.isNight) this.startMoment();
    this.teamHour();
    this.teamWork(min);
    this.jobsTick();
    this.trainTick(min);
    this.nightTick();
    this.each(() => {
      this.payTick(min);
      this.programsTick();
      this.adTick(min);
      this.floodTick(min);
    });
    this.managerTick();
    this.secTick();
    this.secAhead();
    this.finTick();
    this.progressTick();
    this.runSoon();
    this.deskMorning();
    const before = Math.floor(s.t / DAY),
      m0 = this.minuteOfDay;
    s.t += min;
    if (Math.floor(s.t / DAY) > before) this.midnight();
    if (s.bust) return;
    const m1 = m0 + min,
      wake = B.time.dayStartHour * 60;
    if (m0 < wake && m1 >= wake) this.morning();
    // Too late at night: off to bed.
    const now = this.minuteOfDay,
      forced = (B.time.forcedSleepHour - 24) * 60;
    if (now >= forced && now < wake && s.queue[0]?.id !== 'sleep' && s.queue[0]?.id !== 'collapse') {
      s.queue = [{ id: 'sleep', on: false, m: 0, k: s.nid++ }];
      this.on('stop');
      this.on('toast', 'So tired. Off to bed.');
    }
    if (!out && !s.queue.some(q => q.id === 'collapse') && (n.energy <= 0 || n.food <= 0)) this.collapse();
  }
  act(a, min, h) {
    const s = this.s,
      B = this.b,
      n = s.needs,
      c = B.careActions[a.id],
      w = B.workActions[a.id];
    a.m += min;
    if (a.id === 'collapse') {
      if (a.m >= B.needs.collapse.hoursLost * 60) {
        n.energy = B.needs.collapse.energyAfter;
        n.food = B.needs.collapse.foodAfter;
        this.finish();
      }
      return;
    }
    if (a.id === 'sleep') {
      n.energy = clamp(n.energy + h * (this.has('goodBed') ? 16 : c.energyPerHour));
      if (s.t + min >= a.until - 1e-6) this.finish();
      return;
    }
    if (w) {
      const v = this.workSpeed * h,
        p = w.perHour;
      if (TEACHES[a.id]) this.learnByDoing(TEACHES[a.id], h);
      if (p.buildPoints) this.addPoints(p.buildPoints * v * this.ideaSpeed);
      if (p.bugs)
        s.bugs = Math.max(0, s.bugs + p.bugs * v * (p.bugs > 0 ? 1 - this.boost('physics') : 1 + this.boost('ai')));
      if (p.hype) s.hype = clamp(s.hype + p.hype * v * (1 + this.boost('marketing')));
      if (p.cash) this.book(p.cash * v, 'freelance');
      if (p.gig) {
        this.gigWork(p.gig * v * (1 + this.boost('maths')));
        if (!s.gig) return;
      }
      if (p.project) {
        this.projectWork(p.project * v * (1 + this.boost('computing')));
        if (!s.project) return;
      }
      const low = ['energy', 'food'].find(k => n[k] < B.needs.critical);
      if (low && a.m > 60) {
        this.on(
          'toast',
          low === 'food' ? 'Too hungry to go on. Eat something.' : 'Too tired to go on. Get some sleep.',
        );
        return this.finish();
      }
      if (a.id === 'fix' && s.bugs <= 0) {
        this.on('toast', 'All bugs squashed.');
        return this.finish();
      }
      if (a.id === 'promote' && s.hype >= 100) {
        this.on('toast', 'Everyone is talking about you.');
        return this.finish();
      }
      if (s.queue.length > 1 && a.m >= 120) this.finish();
      return;
    }
    if (a.id === 'shift') {
      const part = Math.min(min, a.length) / ((this.job.to - this.job.from) * 60);
      for (const [k, v] of Object.entries(this.job.gives)) if (k in n) n[k] = clamp(n[k] + v * part);
      if (s.t + min >= a.until - 1e-6) {
        this.give({ hype: this.job.gives.hype || 0 });
        this.shiftDone();
        this.finish();
      }
      return;
    }
    const total = a.id === 'pitch' || a.id === 'meet' ? B.investors.minutes : c.minutes,
      f = Math.min(min, total - (a.m - min)) / total;
    if (c)
      for (const k of ['energy', 'food', 'fun', 'company']) {
        let v = c[k];
        if (!v) continue;
        if (a.id === 'coffee' && this.has('coffeeMachine')) v = 16;
        if (a.id === 'play' && this.has('bigArcade')) v = 65;
        n[k] = clamp(n[k] + v * f);
      }
    if (c?.hype) s.hype = clamp(s.hype + c.hype * f);
    if (a.id === 'class') this.lectureTick(a, min);
    if (a.m >= total - 1e-6) {
      if (a.id === 'pitch' || a.id === 'meet') this.pitchResult(a.id);
      this.done(a);
      if (c?.newUsers && this.launched && !this.needsSale && !this.person(a.target)) {
        const n = 1 + Math.floor(this.rnd() * c.newUsers);
        s.users += n;
        this.came('known', n);
        this.milestones();
        this.on('toast', n > 1 ? `They signed up and told friends: +${n} users` : 'They signed up: +1 user');
      }
      this.finish();
    }
  }
  // What school, home and the hustles give you when they are finished.
  done(a) {
    if (a.id === 'class') {
      this.classDone(a.sleepy, a.late);
      this.on('classOver');
    }
    if (a.id === 'study') this.studyDone();
    if (a.id === 'lesson') this.lessonDone();
    if (a.id === 'homework') this.homeworkDone();
    if (a.id === 'record') this.recorded(a.target);
    if (a.id === 'chat') this.on('hello', a.target);
    if (a.id === 'site') {
      const p = this.b.careActions.site.pays;
      this.book(p, 'site');
      this.on('toast', `Chef Talla counts ${money(p)} into your hand.`);
    }
    this.unlock(a.id);
  }
  pick(list) {
    return list[Math.floor(this.rnd() * list.length)];
  }

  pitchResult(id) {
    const s = this.s,
      d = this.b.investors.deals.find(d => !s.deals.includes(d.name));
    if (this.rnd() < this.chanceOf(id)) {
      s.deals.push(d.name);
      this.book(d.cash, 'investor', d.name);
      s.own = Math.max(1, s.own - d.ownershipGiven);
      this.newBacker({ name: INVESTORS[d.name]?.name || d.name, likes: 'money', cash: d.cash, own: d.ownershipGiven });
      this.on('deal', d);
      if (INVESTORS[d.name]) this.tell(d.name, INVESTORS[d.name].hello);
    } else this.on('toast', 'They said no. Try again tomorrow in a better mood.');
  }
  addPoints(p) {
    const s = this.s;
    s.points = Math.max(0, s.points + p);
    while (this.nextLevel && s.points >= this.nextLevel.pointsToReach) {
      s.level++;
      s.toShip++;
      this.on('level', this.levelInfo);
      this.priceOutgrown();
    }
  }
  collapse() {
    const s = this.s;
    this.book(-this.b.needs.collapse.cost, 'collapse');
    s.queue = [{ id: 'collapse', on: true, m: 0, k: s.nid++ }];
    this.on('collapse');
  }
  // The part of your users who leave in one night, with so many bugs. Bugs alone never take more than a part of them.
  leavingWith(bugs) {
    const P = this.b.product,
      more = Math.min(P.extraLostByBugsMax, P.extraLostPerBug * bugs) * (1 - this.boost('databases'));
    return Math.min(P.maxLostPerDay, (P.baseUsersLostPerDay + more) * this.lossBoost);
  }
  get leavingPart() {
    return this.leavingWith(this.s.bugs);
  }
  // How many come by themselves in one night. It slows as you run out of people to reach (only matters long after the win).
  joining(users, hype) {
    const P = this.b.product,
      L = this.levelInfo;
    return (
      Math.max(0, 1 - users / 2e6) *
      (this.idea?.growth ?? 1) *
      this.growthBoost *
      (L.baseNewUsers +
        users * L.wordOfMouth +
        hype * this.s.level * P.newUsersPerHypePerLevel * clamp(users / P.hypeFullAt, 0.1, 1)) // few people can only tell a few
    );
  }
  // Now and then you hear how many people leave because of the bugs. Without that it looks as if your work brings nothing.
  bugsNight() {
    const s = this.s,
      { bugNews } = this.b.product,
      lost = Math.floor(s.users * (this.leavingPart - this.leavingWith(0)));
    if (lost < bugNews.from || this.day - (s.bugsTold || -99) < bugNews.days) return;
    s.bugsTold = this.day;
    this.alert({
      kind: 'startup',
      title: `Bugs sent ${lost} people away last night`,
      text: `There are ${Math.round(s.bugs)} bugs. Fix them at your desk, or hire a tester. Then more people stay and pay.`,
      go: 'dash:price',
      once: true,
    });
  }
  // What one product brings and costs at midnight.
  productNight(today) {
    const s = this.s,
      P = this.b.product,
      before = Math.floor(s.users);
    this.hypeNight();
    if (s.spread) {
      this.bugsNight();
      const lost = s.users * this.leavingPart;
      s.users -= lost;
      this.programsNight(lost);
    }
    if (this.launched && s.spread) {
      const n = this.joining(s.users, s.hype);
      s.users += n;
      this.came('alone', n, today);
    }
    const income = Math.round(this.dailyIncome * this.payPart),
      servers = this.serverCost,
      name = s.name;
    this.book(income, 'users', this.severalProducts ? name : '');
    this.book(-servers, 'servers');
    this.payNight();
    this.customersNight();
    this.adsNight();
    s.hype *= P.hypeKeptOvernight;
    s.daily = {};
    const users = Math.floor(s.users);
    return { name, income, servers, users, gained: users - before };
  }
  midnight() {
    const s = this.s,
      today = this.day - 1,
      nights = this.each(() => this.productNight(today)),
      sum = k => nights.reduce((a, x) => a + x[k], 0),
      income = sum('income'),
      users = sum('users'),
      { rent } = this.dailyCosts,
      costs = { rent, pay: this.teamPay, servers: sum('servers') }, // people who came late or had a day off cost less
      team = this.closeDay();
    costs.total = costs.rent + costs.pay + costs.servers;
    this.book(-costs.rent, 'rent');
    for (const p of team) this.book(-p.pay, 'team', p.name);
    this.officeNight();
    this.teamNight(today);
    this.wayNight();
    this.schoolNight();
    this.familyNight(today);
    this.machinesNight();
    s.interview = null;
    s.coffees = 0;
    s.today = {};
    s.pitched = false;
    s.candidates = this.newCandidates();
    const profit = income - costs.total,
      products = nights.length > 1 ? { products: nights } : {};
    s.report = { day: today, income, ...costs, profit, users, gained: sum('gained'), cash: s.cash, team, ...products };
    s.reportSeen = false;
    this.each(() => {
      s.history.push([Math.round(s.cash), Math.floor(s.users)]);
      if (s.history.length > 60) s.history.shift();
    });
    s.debt = s.cash < 0 ? s.debt + 1 : 0;
    const E = this.b.end;
    if (!s.won && users >= E.winUsers && profit > 0) {
      s.won = true;
      s.winDay = today;
      this.on('win');
    }
    if (s.debt >= E.bustAfterDaysInDebt) {
      s.bust = true;
      this.on('bust');
    }
  }
  morning() {
    const M = this.b.moments;
    this.storyMorning();
    this.frontierMorning();
    this.helpersRecord();
    if (!this.s.nextMoment && (this.sceneNow || this.ideaDue || (this.s.path && this.rnd() < M.chancePerDay)))
      this.s.nextMoment = this.s.t + (M.fromHour - 7 + this.rnd() * (M.toHour - M.fromHour)) * 60;
    for (const l of this.s.later.filter(l => l.day <= this.day)) {
      this.give(l.fx, 'event', this.nameOf(l.who));
      this.tell(l.who, l.text);
    }
    this.s.later = this.s.later.filter(l => l.day > this.day);
    this.othersPost();
    this.techEventMorning();
    this.schoolMorning();
    this.familyMorning();
    this.callsMorning();
    this.jobsMorning();
    const s = this.s,
      E = this.b.events,
      d = this.day;
    if (d >= E.firstDay && this.rnd() < E.chancePerMorning) {
      const ok = E.list.filter(
        e => (!e.needsLaunch || this.launched) && !(d - s.eventDays[e.id] < E.noRepeatWithinDays),
      );
      if (ok.length) {
        const e = ok[Math.floor(this.rnd() * ok.length)];
        s.eventDays[e.id] = d;
        s.pendingEvent = e.id;
      }
    }
    this.each(() => {
      this.customersMorning();
      this.payMorning();
      this.programsMorning();
    });
    this.teamMorning();
    this.pitchMorning();
    this.raisingMorning();
    this.each(() => this.trafficMorning());
    this.backersMorning();
    this.financeMorning();
    this.reportsMorning();
    this.bookMorning();
    this.on('morning');
  }

  /* ---- company ---- */
  whyBuy(id) {
    if (this.has(id)) return 'Yours';
    return this.s.cash < this.b.shop[id].cost ? 'Not enough cash' : this.whyBackers(this.b.shop[id].cost);
  }
  buy(id) {
    if (this.whyBuy(id)) return;
    this.book(-this.b.shop[id].cost, 'bought', this.b.shop[id].name);
    this.s.shop.push(id);
    this.s.did.bought = 1;
    this.placeTech(id);
    this.on('shop', id);
  }
  get score() {
    return Math.round(this.s.own * 100 - (this.s.winDay || this.day) * 50);
  }
}

join(Sim, SUBJECTS);
