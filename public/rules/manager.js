// Naya, your social media manager. She is part of the team (role "social" in rules/team.js), and while she works she does
// one thing after another on Social and in your messages. The words are in manager.js, the numbers in balance.json.
import { MANAGER, SKILLS, HELLO, HER_POSTS, SLIPS, REPLIES } from '../manager.js';
import { COMMENTS } from '../social.js';
import { NAYA_SAYS } from '../orders.js';
import { CUSTOMERS, FIRST_NAMES } from '../story.js';
import { BUILDERS, INVESTORS_ONLINE, OPENING } from '../builders.js';
import { money, put } from './common.js';

// off: the skills that you switched off. next: when she does the next thing. log: what she did, { t, skill, text, go, n }.
// last: the product that she did it for. read: how many posts she read on which day. day: how often she did something today. met: she wrote to you once.
export const fields = () => ({
  manager: { off: [], next: 0, last: 0, log: [], read: { day: 0, n: 0 }, day: { day: 0 }, met: false },
});

const KNOWN = new Set(Object.values({ ...BUILDERS, ...INVESTORS_ONLINE }).map(x => x.name)); // they get more than a link
const HERS = new Set(Object.keys(CUSTOMERS)); // who she may answer: the people you sell to
const only = (fx, keys) => Object.fromEntries(Object.entries(fx || {}).filter(([k]) => keys.includes(k)));

export const rules = {
  get manager() {
    return this.s.staff.find(p => p.role === 'social') || null;
  },
  // She works for you, and this is one of her jobs. Then it does not disturb you, also at night: she does it in the morning.
  managerDoes(skill) {
    return !!this.manager && !this.s.manager.off.includes(skill);
  },
  switchSkill(skill) {
    const { off } = this.s.manager;
    if (!SKILLS[skill]) return;
    this.s.manager.off = off.includes(skill) ? off.filter(x => x !== skill) : [...off, skill];
  },
  whyManager(contract = 'day') {
    const { fee } = this.b.staff.contracts[contract];
    return this.manager ? 'She works for you' : this.s.cash < fee ? `You need ${money(fee)}` : '';
  },
  get managerCard() {
    const { skill, seed } = this.b.manager;
    return {
      ...{ name: MANAGER.name, role: 'social', tier: 'high', skill, seed, flaky: false, fan: false, asked: [] },
      pay: this.b.staff.roles.social.payPerDay,
    };
  },
  hireManager(contract) {
    if (!this.b.staff.contracts[contract] || this.whyManager(contract)) return;
    this.s.manager.next = 0;
    Object.assign(this.s.orders, { jobs: [], daily: [], offers: [] });
    return this.takeOn(this.managerCard, contract);
  },

  // The true numbers behind her attributes.
  get managerFacts() {
    const B = this.b.manager,
      p = this.manager;
    return {
      speed: Math.round((B.every[0] + B.every[1]) / 2 / (p ? this.outputOf(p) : B.skill)),
      words: Math.round(B.words * 100),
      link: Math.round(B.link * 100),
      network: B.perDay.network,
      slip: B.slip,
    };
  },

  /* ---- what is new for you ---- */
  // A post that waits for something only you can decide.
  needsYou(p) {
    return this.taleChoices(p).length > 0;
  },
  // Is this new for you, or does she look at it?
  newForYou(p) {
    if (p.who === 'me') return this.managerDoes('comments') ? 0 : p.comments.filter(c => c.fresh).length;
    if (p.seen) return 0;
    return this.managerDoes('others') && !this.needsYou(p) ? 0 : 1;
  },
  // The people whose messages she may read: customers, bills, and strangers from Social.
  isHers(who) {
    return (
      HERS.has(who) ||
      who === 'app' ||
      who in this.s.dms ||
      this.s.world.people.some(p => p.name === who) ||
      this.s.parked.some(x => who in x.dms)
    );
  },
  get unreadForYou() {
    const hers = this.managerDoes('messages');
    return this.s.log.filter(m => !m.read && !(hers && this.isHers(m.who))).length;
  },
  // What she leaves for you, the most important first: [text, button].
  get leftForYou() {
    const s = this.s,
      out = [];
    for (const [id, l] of Object.entries(s.net.letters))
      if (l.state === 'offer')
        out.push([`${INVESTORS_ONLINE[id].name} offers you money. Only you can sign`, `social:b,${id}`]);
    for (const o of s.orders.offers) out.push([`${o.name} offers you ${money(o.cash)}. Only you can sign`, 'nayachat']);
    this.each(() => {
      const asks = this.openAsks.filter(m => !this.managerDoes('messages') || this.bestReply(m) < 0),
        text =
          asks.length === 1
            ? `${asks[0].who}, a customer, needs a decision`
            : `${asks.length} customers need a decision`;
      if (asks.length) out.push([this.named(text), this.goIn('dash:inbox')]);
    });
    for (const p of s.feed.filter(p => this.needsYou(p)).slice(-3))
      out.push([`${p.who} wrote something. What do you do?`, `social:${p.id}`]);
    for (const id of s.progress.wait.slice(0, 1))
      out.push(['Something big happened. Tell people yourself', `social:tell,${id}`]);
    const n = this.unreadForYou;
    if (n)
      out.push([n === 1 ? 'One message only you should read' : `${n} messages only you should read`, 'app:messages']);
    return out;
  },

  /* ---- her day ---- */
  // Every step of the clock.
  managerTick() {
    const s = this.s,
      M = s.manager,
      p = this.manager;
    if (!p) return this.managerSaysHello();
    if (!s.orders.chat.length) this.nayaSays(NAYA_SAYS.first, { loud: true });
    if (!this.isHere(p)) return;
    if (this.managerDoes('others')) this.readsFeed();
    if (this.ordersTick(p) || s.t < M.next) return; // your orders come first
    M.next = s.t + this.between(this.b.manager.every) / (this.outputOf(p) * this.speedOf(p));
    if (M.day.day !== this.day) M.day = { day: this.day };
    // With several products, the one that had her last comes last.
    const ids = this.productIds.sort((a, b) => (a === M.last) - (b === M.last));
    for (const id of ids)
      if (this.inside(id, () => this.managerDoesOne(p))) {
        M.last = id;
        return;
      }
  },
  managerDoesOne(p) {
    for (const skill in SKILLS)
      if (this.managerDoes(skill) && this[`does_${skill}`](p)) {
        this.dayWork(p).handled++;
        return true;
      }
    return false;
  },
  // Once, when there is too much to read.
  managerSaysHello() {
    const s = this.s,
      hour = this.minuteOfDay / 60;
    if (s.manager.met || hour < 8 || hour > 20) return;
    const n = this.unreadForYou + s.feed.reduce((a, p) => a + this.newForYou(p), 0);
    if (n < this.b.manager.helloFrom) return;
    s.manager.met = true;
    this.alert({ kind: 'social', title: HELLO[0].replace('{n}', n), text: HELLO[1], go: 'social:manager', need: true });
  },
  // Notes what she did, so that you can read it. n: people who came because of it.
  managerNotes(skill, text, go = '', n = 0) {
    const { log } = this.s.manager,
      x = { t: Math.floor(this.s.t), skill, text, go: this.goIn(go), n };
    // Under other posts and in private messages she talks about one of your products.
    if (this.severalProducts && ['messages', 'links', 'others', 'posts'].includes(skill)) x.of = this.s.name;
    log.push(x);
    if (log.length > this.b.manager.keep) log.shift();
    return x;
  },
  // How often she still may do this today.
  mayStill(what) {
    return (this.s.manager.day[what] || 0) < this.b.manager.perDay[what];
  },
  countIt(what) {
    const { day } = this.s.manager;
    day[what] = (day[what] || 0) + 1;
  },
  readsFeed() {
    const { read } = this.s.manager;
    if (read.day !== this.day) Object.assign(read, { day: this.day, n: 0 });
    for (const p of this.s.feed) {
      if (p.who === 'me' || p.seen || this.needsYou(p)) continue;
      p.seen = 1;
      read.n++;
      this.sawPage(`social:${p.id}`);
    }
  },

  // One answer under your posts.
  does_comments() {
    for (const p of this.s.feed) {
      if (p.who !== 'me') continue;
      const n = p.comments.findIndex(c => COMMENTS[c.kind] && c.answer == null);
      if (n < 0) {
        // The others need no answer. She read them.
        if (p.comments.some(c => c.fresh)) {
          for (const c of p.comments) delete c.fresh;
          this.sawPage(`social:${p.id}`);
        }
        continue;
      }
      const c = p.comments[n],
        // Never what costs your money or your followers.
        can = COMMENTS[c.kind].answers
          .map((a, i) => ({ a, i }))
          .filter(({ a }) => !(a.fx?.cash < 0) && !(a.fx?.fans < 0)),
        { i } = can.sort((x, y) => y.a.p - x.a.p)[0];
      this.answerComment(p.id, n, i, true);
      delete c.fresh;
      this.managerNotes('comments', `Answered ${c.who}: “${c.text}”`, `social:${p.id}`, c.joined || 0);
      return true;
    }
  },

  // Everything that one person wrote to you, or one question from a customer.
  does_messages() {
    const s = this.s,
      m = s.log.find(m => !m.read && !m.me && this.isHers(m.who));
    if (m) {
      const last = s.log.filter(x => x.who === m.who && !x.me).at(-1).text,
        name = this.nameOf(m.who);
      this.sawPage(`chat:${m.who}`);
      if (m.who === 'app') this.managerNotes('messages', `Bills: ${last}`, 'dash:people');
      else {
        this.logLine({ who: m.who, me: 1, read: 1, text: put(this.pick(REPLIES), { me: s.name }) });
        this.managerNotes('messages', `Read and answered ${name}: “${last}”`, `chat:${m.who}`);
      }
      return true;
    }
    for (const ask of this.openAsks) {
      const i = this.bestReply(ask);
      if (i < 0) continue;
      this.answerAsk(ask.k, i);
      this.managerNotes(
        'messages',
        `Answered ${ask.who}, a customer: “${this.app.asks[ask.n].choices[i].label}”`,
        'dash:inbox',
      );
      return true;
    }
  },
  // The answer to a customer that helps and costs you nothing. -1: that is for you to decide.
  bestReply(ask) {
    const list = this.app?.asks[ask.n]?.choices || [],
      worth = ({ need, fx = {} }) =>
        need || fx.cash < 0 || fx.energy < 0 || fx.own < 0
          ? 0
          : (fx.people || 0) * 2 + (fx.points || 0) / 2 + (fx.hype || 0) / 2 - (fx.bugs || 0) * 2,
      best = Math.max(0, ...list.map(worth));
    return best > 0 ? list.findIndex(c => worth(c) === best) : -1;
  },

  does_links() {
    if (!this.launched || !this.idea || !this.mayStill('links')) return;
    if (!this.sendsLink()) return;
    this.countIt('links');
    return true;
  },
  // Your link, to somebody who wrote on Social. job: your order, see orders.js. Then she also finds people who did not write.
  sendsLink(job, only) {
    for (const p of this.s.feed.slice(-this.b.manager.looksAt).reverse()) {
      const writer = p.who === 'me' || p.by || p.ai || p.person || p.app || p.raised || p.job ? [] : [p.who],
        name = [...writer, ...p.comments.filter(c => c.who !== 'me' && !c.lab).map(c => c.who)].find(
          x => !KNOWN.has(x) && !this.whyReach(x) && (!only || x === only),
        );
      if (name) return this.sendsLinkTo(name, `social:${p.id}`, job);
    }
    const free = job ? FIRST_NAMES.filter(x => !this.whyReach(x) && (!only || x === only)) : [];
    return free.length > 0 && this.sendsLinkTo(this.pick(free), 'social:manager', job);
  },
  sendsLinkTo(name, go, job) {
    this.s.dms[name] = 'wait';
    const { t } = this.managerNotes('links', `Sent ${name} your link. No answer yet`, go);
    if (job) {
      job.who.push(name);
      job.waits++;
    }
    this.soon(15 + this.rnd() * 60, 'linkAnswer', { name, t, k: job?.k });
    return true;
  },
  linkAnswer({ name, t, k }) {
    if (this.s.dms[name] !== 'wait') return; // you changed your idea in the meantime
    const yes = this.launched && !!this.idea && this.rnd() < this.b.manager.link - (this.s.bugs > 10 ? 0.15 : 0),
      n = yes ? this.signUp(name, 1 + Math.floor(this.rnd() * 2)) : 0,
      note = this.s.manager.log.find(x => x.t === t && x.skill === 'links' && x.text.includes(` ${name} `));
    this.s.dms[name] = yes ? 'yes' : 'no';
    if (note)
      Object.assign(note, {
        text: yes ? `Sent ${name} your link. They said yes` : `Sent ${name} your link. They said no`,
        n,
      });
    if (k) this.jobHears(k, name, yes, n);
  },

  // The pages of builders and investors.
  does_network() {
    if (!this.mayStill('network')) return;
    const investor = Object.keys(INVESTORS_ONLINE).find(id => !this.whyWrite(id));
    if (investor) {
      const how = Object.keys(OPENING).sort((a, b) => this.openingWorth(b) - this.openingWorth(a))[0];
      // With nothing good to say, she waits for a better day.
      if (this.openingWorth(how)) {
        this.countIt('network');
        this.writeInvestor(investor, how);
        this.managerNotes(
          'network',
          `Wrote to ${INVESTORS_ONLINE[investor].name}, an investor, about you`,
          `social:b,${investor}`,
        );
        return true;
      }
    }
    const show = this.openBuilders.find(id => !this.whyShow(id) && this.showChance(id) >= this.b.manager.showFrom);
    if (show) {
      this.countIt('network');
      const { good, text } = this.showBuilder(show);
      this.managerNotes(
        'network',
        good
          ? `Showed your app to ${BUILDERS[show].name}. ${text}`
          : `Showed your app to ${BUILDERS[show].name}. They said: ${text}`,
        `social:b,${show}`,
      );
      return true;
    }
    const ask = this.openBuilders.find(id => !this.whyAdvice(id));
    if (!ask) return;
    this.countIt('network');
    this.managerNotes(
      'network',
      `Asked ${BUILDERS[ask].name} for advice: ${this.askAdvice(ask).text}`,
      `social:b,${ask}`,
    );
    return true;
  },

  // Under the posts of other people: your app where many read it, a kind word everywhere else.
  does_others() {
    const plug = this.mayStill('mentions');
    if (!this.mayStill('others') || !this.commentsUnder(plug)) return;
    this.countIt('others');
    if (plug && this.launched && this.idea) this.countIt('mentions');
    return true;
  },
  commentsUnder(mention) {
    const list = this.s.feed
        .filter(p => p.who !== 'me' && !p.mine && !p.copy && !p.ad && !this.needsYou(p))
        .slice(-this.b.manager.looksAt),
      plug = mention && this.launched && !!this.idea,
      p = plug ? list.filter(p => !p.by).sort((a, b) => b.likes - a.likes)[0] : list.find(p => p.by) || list.at(-1);
    if (!p) return;
    this.remark(p.id, plug ? 'plug' : 'kind', true);
    this.managerNotes(
      'others',
      plug ? `Mentioned your app under the post of ${p.who}` : `Wrote something kind to ${p.who}`,
      `social:${p.id}`,
    );
    return true;
  },

  // One post a day, and only when you did not post.
  does_posts() {
    return this.minuteOfDay >= this.b.manager.postFrom * 60 && !!this.herPost();
  },
  herPost() {
    const s = this.s,
      B = this.b.manager,
      kinds = Object.keys(HER_POSTS).filter(k => !this.whyPost(k) && k !== s.lastPost && (k !== 'advert' || this.idea));
    if (!kinds.length) return;
    const kind = this.pick(kinds),
      slip = this.rnd() < 1 / B.slip,
      text = put(this.rarely(slip ? 'nayaSlip' : `naya.${kind}`, slip ? SLIPS : HER_POSTS[kind]), {
        day: this.day,
        me: s.name,
        it: this.idea?.short || 'what we built',
      }),
      p = this.post(kind, { text, via: MANAGER.name });
    if (slip) {
      this.give(B.slipped);
      p.fx = B.slipped;
      this.managerNotes(
        'posts',
        'My post went a bit too far. Some people left, but everybody talks about it',
        `social:${p.id}`,
      );
    } else this.managerNotes('posts', `Posted for you: “${text}”`, `social:${p.id}`);
    return p;
  },
  // Only what others think of you. Her jokes do not cheer you up.
  herFx(fx) {
    return only(fx, ['fans', 'hype']);
  },
};
