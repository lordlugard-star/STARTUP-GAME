// More than one product in your startup. The one that you work on is spread over s, where every other rule finds it. The
// others wait in s.parked with the same fields, and inside() puts one of them in front for a moment. So every rule works
// for each of them and does not have to know that there are more. The team, the chat, the office, the money and your part
// of the company are shared. The numbers are under products in balance.json.
import { IDEAS, CIRCLES } from '../story.js';
import { STEPS } from '../pay-button.js';
import { SWITCH } from '../team-life.js';
import { DAY, clamp } from './common.js';

// What belongs to one product. Everything else is yours or belongs to the whole startup.
export const OWN = [
  ...['sid', 'name', 'since', 'idea', 'points', 'level', 'bugs', 'hype', 'users', 'history', 'people', 'spread'],
  ...['sales', 'sold', 'accounts', 'price', 'shipped', 'toShip', 'inbox', 'seenAsks', 'askedBy', 'strict', 'bugsTold'],
  ...['project', 'projects', 'appParts', 'payButton', 'dms', 'ads', 'traffic', 'daily'],
];
// Rules that run later (see soon.js) and are about one product. The others are about you or the team.
const LATER = new Set([
  ...['mentionBrings', 'postBrings', 'floodStarts', 'floodKnown', 'newOneSays', 'adChecked', 'reachAnswer'],
  ...['linkAnswer', 'payBites', 'teamHears', 'orderAnswer'],
]);
// Pages that show one product. A notification about them has to say which one.
const PAGES = /^(dash|ad|laptop|app:(traffic|ads|first))(:|$)/;
const LOST_FROM = 5, // fewer users than this are not a product that you miss
  LOST_PART = 0.4; // so few of them were left the next day

// sid: the number of the product in front, sids: the last number given. since: the day it began. daily: what was done
// today in it, as s.today is for you. lost: a product that an older version of the game threw away, { users, from, ideas }.
// On each person: on (the products they work on), twice { since, asked, paid } while they work on more than one.
export const fields = () => ({ sid: 1, sids: 1, since: 1, daily: {}, parked: [], lost: null });

export const rules = {
  get productIds() {
    return [this.s.sid, ...this.s.parked.map(x => x.sid)].sort((a, b) => a - b);
  },
  get severalProducts() {
    return this.s.parked.length > 0;
  },
  isProduct(id) {
    return this.productIds.includes(+id);
  },
  // Puts another product in front.
  swapTo(id) {
    const s = this.s,
      i = s.parked.findIndex(x => x.sid === +id);
    if (i < 0) return;
    const next = s.parked[i];
    s.parked[i] = Object.fromEntries(OWN.map(k => [k, s[k]]));
    Object.assign(s, next);
  },
  // Runs fn as if you worked on that product. Without an id, or when it is closed: the one in front.
  inside(id, fn) {
    const back = this.s.sid;
    if (!id || +id === back || !this.isProduct(id)) return fn();
    const { on, front } = this;
    if (!front) {
      this.front = back; // the one that you really look at
      this.on = (kind, value) => this.heardAway(kind, value, on);
    }
    this.swapTo(id);
    try {
      return fn();
    } finally {
      this.swapTo(back);
      Object.assign(this, { on, front });
    }
  },
  // Runs fn for each product, the one in front first. Returns all the results.
  each(fn) {
    return [this.s.sid, ...this.s.parked.map(x => x.sid)].map(id => this.inside(id, fn));
  },
  total(fn) {
    return this.each(fn).reduce((a, n) => a + n, 0);
  },
  // Something happened in a product that you do not look at now. A new level is a notification there, not a party.
  heardAway(kind, value, on) {
    if (kind !== 'level' || this.s.sid === this.front) return on(kind, value);
    this.alert({
      kind: 'startup',
      title: this.s.level === 1 ? 'It is ready for its first customers' : 'New level',
      text: `It is at level ${this.s.level} now: ${value.name.toLowerCase()}. You can add a feature.`,
      go: 'dash:product',
      once: true,
    });
  },
  get allUsers() {
    return this.total(() => this.s.users);
  },
  get allIncome() {
    return this.total(() => this.dailyIncome);
  },
  // The numbers of all of them, for the buttons to change from one to the other.
  get productList() {
    const now = this.front || this.s.sid;
    return this.productIds.map(id =>
      this.inside(id, () => ({
        id,
        name: this.s.name,
        users: Math.floor(this.s.users),
        income: this.dailyIncome,
        launched: this.launched,
        points: this.s.points,
        now: id === now,
      })),
    );
  },
  productName(id) {
    return this.inside(id, () => this.s.name);
  },
  // Says which product it is about, when there is more than one.
  named(text) {
    return this.severalProducts ? `${this.s.name}: ${text}` : text;
  },

  /* ---- who works on what ---- */
  // Naya and Colette work for you, so for all products.
  isHelper(p) {
    return !!this.b.staff.roles[p.role].byName;
  },
  worksOn(p) {
    const ids = this.productIds;
    if (this.isHelper(p)) return ids;
    const on = ids.filter(id => p.on?.includes(id));
    return on.length ? on : ids.slice(0, 1);
  },
  worksTwice(p) {
    return !this.isHelper(p) && this.worksOn(p).length > 1;
  },
  // Who works on the product in front.
  get crew() {
    return this.s.staff.filter(p => this.worksOn(p).includes(this.s.sid));
  },
  // The product that somebody's work of now is for.
  productOf(p) {
    const on = this.worksOn(p);
    return on.includes(p.task?.in) ? p.task.in : on[0];
  },
  forTask(p, fn) {
    return this.inside(this.productOf(p), fn);
  },
  // You decide who works on what. on: one or more products. quiet: they already said something about it.
  setWork(id, on, quiet) {
    const p = this.person(id),
      was = p && this.worksOn(p),
      next = this.productIds.filter(x => on.includes(x));
    if (!p || this.isHelper(p) || !next.length || next.join() === was.join()) return;
    const more = next.length > 1,
      relief = p.twice && p.twice.since < this.day;
    p.on = next;
    p.twice = more ? { since: this.day, asked: 0, paid: false } : null;
    if (!next.includes(p.task?.in ?? was[0])) {
      p.task = p.stuck = null;
      if (p.signed) this.nextTask(p);
    }
    const { less, relieved } = this.b.products.both;
    this.cheer(p.id, more ? less : relief ? relieved : 0);
    if (!quiet) this.sayLater(p, this.line(more ? 'both' : 'one', SWITCH, p, { it: this.productName(next[0]) }));
  },
  // Somebody has worked on two for some days, and wants to talk about it.
  get overworked() {
    const { asksAfter, asksAgain } = this.b.products.both;
    return this.atWork.find(
      p =>
        this.worksTwice(p) &&
        p.twice &&
        !p.twice.paid &&
        this.day - p.twice.since >= asksAfter &&
        this.day - p.twice.asked >= asksAgain,
    );
  },
  // The team hears about the new product. They wait until you are not busy with another question.
  teamHears() {
    if (!this.s.staff.some(p => !this.isHelper(p))) return;
    if (this.s.issue || !this.here.some(p => !this.isHelper(p))) return this.soon(120, 'teamHears');
    this.startIssue('another');
  },

  /* ---- a new one, and the end of one ---- */
  whyNewProduct() {
    const { most } = this.b.products;
    return !this.s.idea
      ? 'Choose your first idea first'
      : this.productIds.length >= most
        ? `You run ${most} already. That is the most`
        : '';
  },
  // The product that already builds this idea.
  builtBy(idea) {
    return this.productIds.find(id => this.inside(id, () => this.s.idea === idea)) || 0;
  },
  blankProduct() {
    const all = this.fresh(),
      { ads, history, sids } = this.s;
    this.s.sids = sids + 1;
    return {
      ...Object.fromEntries(OWN.map(k => [k, all[k]])),
      sid: this.s.sids,
      since: this.day,
      history: history.map(([cash]) => [cash, 0]), // your money over the days is on the same list
      ads: { ...all.ads, taste: ads.taste, told: ads.told }, // what you learned about ads stays true
    };
  },
  nameFor(text, idea) {
    return (
      String(text || '')
        .trim()
        .slice(0, 24) || IDEAS[idea].brand
    );
  },
  // What was said until now is about the product that you had.
  tagFirst() {
    const { s } = this;
    if (this.severalProducts) return;
    for (const a of s.alerts) if (PAGES.test(a.go)) a.go = `in:${s.sid},${a.go}`;
    for (const x of s.soon) if (LATER.has(x.rule)) x.in = s.sid;
    for (const p of s.feed) if (p.who === 'me') p.in = s.sid;
    for (const p of s.staff) p.on = [s.sid];
    if (s.issue) s.issue.in = s.sid;
  },
  // Another product next to the others. Nobody works on it yet, and you are in front of it from now on.
  openProduct(idea, name) {
    if (this.whyNewProduct() || this.whyWorkOn() || !this.s.ideas.includes(idea) || this.builtBy(idea)) return false;
    this.tagFirst();
    const x = this.blankProduct();
    this.s.parked.push({ ...x, idea, name: this.nameFor(name, idea) });
    this.workOn(x.sid);
    this.poolFor(idea);
    this.soon(15, 'teamHears');
    return true;
  },
  whyWorkOn() {
    const s = this.s;
    return s.talk || s.pitch || s.visit || s.interview ? 'Finish what you do now first' : '';
  },
  // From now on you build, sell and promote for this one.
  workOn(id) {
    if (this.s.sid === +id) return true;
    if (this.whyWorkOn() || !this.isProduct(id)) return false;
    this.swapTo(id);
    // Work that this one may not have, such as a big project.
    for (const a of this.s.queue.filter(a => ['project', 'sell', 'pitch', 'meet'].includes(a.id))) this.cancel(a.k);
    this.on('product');
    return true;
  },
  // For good: its users and its customers are gone. The team stays, and works on what is left.
  closeProduct(id) {
    const s = this.s,
      other = this.productIds.find(x => x !== +id);
    if (!other || !this.isProduct(id) || this.whyWorkOn()) return false;
    if (s.sid === +id) this.workOn(other);
    s.parked = s.parked.filter(x => x.sid !== +id);
    s.soon = s.soon.filter(x => x.in !== +id);
    s.chatPlan = s.chatPlan.filter(x => x.in !== +id);
    s.alerts = s.alerts.filter(a => !a.go.startsWith(`in:${id},`));
    if (s.issue?.in === +id) s.issue = null;
    if (s.sec.q?.in === +id) s.sec.q = null;
    s.sec.looks = s.sec.looks.filter(x => x.in !== +id);
    for (const p of s.staff) {
      if (p.task?.in === +id) p.task = p.stuck = null;
      if (!this.worksTwice(p)) p.twice = null;
      if (p.signed && !p.task) this.nextTask(p);
    }
    return true;
  },
  renameProduct(name) {
    this.s.name = this.nameFor(name, this.s.idea);
  },

  /* ---- people for this idea ---- */
  // Which kind of app somebody has built before. It comes from the number that is theirs, so nothing has to be saved.
  knowledgeOf(p) {
    const all = Object.keys(IDEAS);
    return p.knows || (p.seed && !this.isHelper(p) ? all[p.seed % all.length] : '');
  },
  knowsIt(p) {
    return !!this.s.idea && this.knowledgeOf(p) === this.s.idea;
  },
  // Today, somebody who already built this kind of app looks for work, in every job.
  poolFor(idea) {
    this.s.candidates = this.newCandidates();
    for (const role of new Set(this.s.candidates.map(c => c.role))) {
      const list = this.s.candidates.filter(c => c.role === role && !this.whyCandidate(c));
      if (list.length && !list.some(c => this.knowledgeOf(c) === idea)) this.pick(list).knows = idea;
    }
  },

  /* ---- which one is meant ---- */
  // Rules for later remember for which product they are, see soon.js.
  tagLater(rule) {
    return this.severalProducts && LATER.has(rule) ? { in: this.s.sid } : {};
  },
  // The button of a page that shows one product.
  goIn(go) {
    return this.severalProducts && PAGES.test(go) ? `in:${this.s.sid},${go}` : go;
  },

  /* ---- a product that is gone ---- */
  // Until 0.45.0 a new idea threw the old product away. The users of every day are still in the save, so we can see it.
  findLost() {
    const s = this.s,
      days = [...s.history.map(h => h[1]), Math.floor(s.users)],
      i = days.findLastIndex((n, i) => n >= LOST_FROM && days[i + 1] < n * LOST_PART);
    if (i < 0 || !s.idea) return null;
    const said = [...s.feed.filter(p => p.who === 'me'), ...s.ads.list].map(p => p.text || '').join('\n'),
      ideas = s.ideas.filter(id => id !== s.idea),
      sure = id => +said.includes(IDEAS[id].short);
    return ideas.length
      ? { users: days[i], from: this.day - (days.length - 1 - i), ideas: ideas.sort((a, b) => sure(b) - sure(a)) }
      : null;
  },
  // It comes back with the users that it had, and with the people who worked on it. The rest has to be guessed.
  bringBack(idea, name) {
    const s = this.s,
      { lost } = s,
      B = this.b.products.back;
    if (!lost?.ideas.includes(idea) || this.whyNewProduct() || this.builtBy(idea)) return false;
    this.tagFirst();
    const { levels } = this.b.product,
      x = this.blankProduct(),
      level = B.levels.filter(n => lost.users >= n).length,
      old = this.day - 1 - lost.from; // so many of the last days were without it
    Object.assign(x, {
      ...{ idea, level, users: lost.users, since: 1, sales: 1, toShip: level, bugs: B.bugs, hype: B.hype },
      name: this.nameFor(name, idea),
      points: levels[level - 1].pointsToReach,
      spread: lost.users >= this.b.circles.spreadAt,
      history: s.history.map(([cash, users], i, all) => [cash, i < all.length - old ? users : lost.users]),
    });
    if (s.progress.seen?.includes('paybutton'))
      Object.assign(x.payButton, {
        stage: 'live',
        order: Object.keys(STEPS),
        since: Math.max(1, s.t - DAY),
        told: true,
      });
    Object.assign(s, { since: Math.max(s.since, lost.from), lost: null });
    s.parked.push(x);
    this.inside(x.sid, () => {
      this.fillCircles();
      this.nameUsers();
    });
    for (const p of s.staff) if (p.day <= lost.from) p.on = [x.sid];
    for (const p of s.staff)
      if (p.task && this.productOf(p) === x.sid) {
        p.task = p.stuck = null;
        if (p.signed) this.nextTask(p);
      }
    this.poolFor(s.idea);
    return true;
  },
  forgetLost() {
    this.s.lost = null;
  },
  // Users whose groups are not known fill the first ones.
  fillCircles() {
    const s = this.s;
    let left = Math.floor(s.users);
    if (s.spread) return;
    for (const [id, c] of Object.entries(CIRCLES)) {
      s.people[id] = clamp(left, 0, c.size);
      left -= s.people[id];
    }
  },
  // Older saves: every product gets the fields that it does not have yet, and forgets what is no longer in the game.
  upgradeProducts(isNew) {
    const s = this.s;
    if (isNew && (s.lost = this.findLost()))
      this.alert({
        kind: 'startup',
        title: 'Your old product can come back',
        text: `It had ${s.lost.users} users. Now one startup can have more than one product.`,
        go: 'lost:',
        need: true,
      });
    if (!s.parked.length) return;
    const all = this.fresh();
    s.parked = s.parked
      .filter(x => IDEAS[x.idea])
      .map(x => ({ ...Object.fromEntries(OWN.map(k => [k, structuredClone(all[k])])), ...x }));
    for (const x of s.parked)
      this.inside(x.sid, () => {
        this.dropTraffic();
        this.dropAds();
        this.dropParts();
        if (!this.project) s.project = null;
      });
  },
};
