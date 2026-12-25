// Where people come from: every rule that brings somebody says so here. Also what your comments and posts bring by
// themselves, and the day when many come at once. The words are in traffic.js.
import { FLOODS, FLOOD_TEXT, SOURCES } from '../traffic.js';
import { clamp, put } from './common.js';

// days: { day, from: { source: people } }. hours: { h, n }, the last day by the hour. hosts: whose posts you wrote under.
// quiet: days without a flood. seeds: what you did that can start one. flood: the one of now, or the last one.
export const fields = () => ({
  traffic: { days: [], hours: [], hosts: [], quiet: 0, seeds: 0, floods: 0, flood: null, names: {} },
});

export const rules = {
  // n people came. day: when it was, for the night.
  came(source, n, day = this.day) {
    const T = this.s.traffic;
    if (!(n > 0)) return;
    let d = T.days.find(x => x.day === day);
    if (!d) {
      T.days.push((d = { day, from: {} }));
      T.days = T.days.slice(-this.b.traffic.days);
    }
    d.from[source] = (d.from[source] || 0) + n;
    if (source === 'alone') return; // they are counted all together at midnight
    const h = Math.floor(this.s.t / 60),
      last = T.hours.at(-1);
    if (last?.h === h) last.n += n;
    else T.hours.push({ h, n });
    T.hours = T.hours.filter(x => x.h > h - 24);
  },
  // Strangers who start to use it. They do not belong to the groups that you know.
  arrive(n, source) {
    if (!this.launched || !this.idea || !(n > 0)) return 0;
    this.s.users += n;
    this.came(source, n);
    this.addAccounts('', n);
    this.milestones();
    return n;
  },
  // From where, over some days, the most first: [name, people, id].
  cameFrom(days = 7) {
    const sum = {};
    for (const x of this.s.traffic.days)
      if (x.day > this.day - days) for (const [k, n] of Object.entries(x.from)) sum[k] = (sum[k] || 0) + n;
    return Object.entries(sum)
      .map(([k, n]) => [this.sourceName(k), Math.round(n), k])
      .filter(([, n]) => n)
      .sort((a, b) => b[1] - a[1]);
  },
  sourceName(k) {
    return this.s.traffic.names[k] || SOURCES[k] || SOURCES.flood;
  },
  // A whole number of people, when about n are normal. Often it is nobody, and now and then it is a crowd.
  aboutN(n) {
    const C = this.b.traffic.crowd,
      roll = this.rnd(),
      x = roll < C.none ? 0 : n * this.between(roll > 1 - C.many ? C.lots : C.normal);
    return Math.floor(x + this.rnd());
  },
  // How much people like it when they see it: bugs and a high price send them away.
  get firstLook() {
    return (
      Math.max(0.35, 1 - 0.02 * this.s.bugs) * (0.85 + 0.08 * this.s.level) * this.priceInfo.grow * this.idea.growth
    );
  },

  /* ---- what you write ---- */
  // Your app under somebody else's post: the people who read that post see it too.
  mentionWorks(p) {
    const T = this.b.traffic,
      { traffic, today } = this.s,
      times = (today.mentions = (today.mentions || 0) + 1),
      normal = Math.min(T.mentionMost, T.mention + T.mentionLikes * Math.sqrt(p.likes));
    traffic.seeds++;
    if (!p.ai && !p.by) {
      traffic.hosts = [...traffic.hosts.filter(x => x.who !== p.who), { who: p.who, job: p.job, person: p.person }];
      traffic.hosts = traffic.hosts.slice(-8);
    }
    const n = this.aboutN((normal * this.firstLook) / (1 + T.again * (times - 1)));
    if (n) this.soon(this.between(T.within), 'mentionBrings', { id: p.id, n });
  },
  mentionBrings({ id, n }) {
    if (!this.arrive(n, 'mentions')) return;
    const p = this.postOf(id),
      loud = n >= this.b.traffic.mentionLoud;
    if (!p) return;
    p.brought = (p.brought || 0) + n;
    this.alert({
      kind: 'startup',
      title: n === 1 ? 'Somebody came from your comment' : `${n} people came from your comment`,
      text: `The one under the post of ${p.who}.`,
      go: `social:${id}`,
      once: loud,
    });
  },
  // Your own post.
  postWorks(p, f) {
    if (!this.launched || !this.idea) return;
    const T = this.b.traffic,
      n = this.aboutN((T.post + this.s.fans * T.postFans) * (p.kind === 'advert' ? T.advert : 1) * f * this.firstLook);
    this.s.traffic.seeds++;
    if (n) this.soon(this.between(T.within), 'postBrings', { id: p.id, n });
  },
  postBrings({ id, n }) {
    if (!this.arrive(n, 'posts')) return;
    const p = this.postOf(id);
    if (p) p.brought = (p.brought || 0) + n;
  },
  // Before strangers come in numbers, hype already brings one or two.
  hypeNight() {
    if (!this.launched || !this.idea || this.needsSale || this.s.spread) return;
    this.arrive(this.aboutN(this.s.hype * this.b.traffic.night * this.idea.growth), 'alone');
  },

  /* ---- many at once ---- */
  trafficMorning() {
    const T = this.s.traffic,
      F = this.b.flood;
    if (!this.launched || !this.idea || this.needsSale || (T.flood && !T.flood.over)) return;
    const late = ++T.quiet - F.quiet[T.floods ? 1 : 0];
    if (late <= 0 || this.rnd() > late * F.chance + T.seeds * F.seed) return;
    this.soon(60 * (1 + this.rnd() * 12), 'floodStarts');
  },
  floodStarts() {
    const s = this.s,
      T = s.traffic,
      F = this.b.flood;
    if (!this.launched || !this.idea || (T.flood && !T.flood.over)) return;
    const can = Object.keys(FLOODS).filter(
        id => T.last !== id && (!FLOODS[id].host || T.hosts.length) && (!FLOODS[id].ad || s.ads.list.some(a => a.seen)),
      ),
      id = this.pickBy(can, x => FLOODS[x].weight),
      x = FLOODS[id],
      from = x.host ? this.pick(T.hosts) : { job: x.by[0], who: x.by[1] };
    Object.assign(T, { quiet: 0, seeds: 0, last: id, floods: T.floods + 1 });
    T.flood = {
      id,
      k: `flood${T.floods}`,
      from,
      start: s.t,
      long: this.between(F.hours) * 60,
      n: Math.min(F.most, this.between(F.people) + s.users * this.between(F.part)) * (x.stay || 1),
      part: 0,
      came: 0,
      lost: 0,
      server: false,
      said: [],
      known: false,
      told: false,
      over: false,
    };
  },
  // The part of the people that you lose now, because the server is full or something does not work.
  get floodKeeps() {
    const F = this.b.flood;
    return (this.s.traffic.flood.server ? 1 : F.full) * Math.max(0.4, 1 - F.bug * this.s.bugs);
  },
  get serverPrice() {
    const F = this.b.flood;
    return Math.round((F.server + F.serverEach * this.s.traffic.flood.n) / 500) * 500;
  },
  // Every step of the clock. It begins small, gets big and goes away again.
  floodTick(min) {
    const s = this.s,
      f = s.traffic.flood,
      F = this.b.flood;
    if (!f || f.over) return;
    const at = (s.t - f.start) / f.long,
      n = (f.n * 6 * clamp(at, 0, 1) * (1 - clamp(at, 0, 1)) * min) / f.long,
      keeps = this.floodKeeps;
    f.part += n * keeps;
    f.lost += n * (1 - keeps);
    const now = Math.floor(f.part);
    if (now) {
      f.part -= now;
      f.came += this.arrive(now, f.k);
    }
    if (!f.told && f.came >= F.show) {
      f.told = true;
      this.give({ hype: F.hype });
      const hour = s.traffic.hours.at(-1)?.n || f.came;
      this.alert({
        kind: 'startup',
        title: put(FLOOD_TEXT.first[0], { n: Math.max(hour, f.came) }),
        text: FLOOD_TEXT.first[1],
        go: 'app:traffic',
        once: true,
      });
    }
    if (at < 1) return;
    f.over = true;
    this.soon(this.between(F.after) * 60, 'floodKnown', f.k);
  },
  whyServer() {
    const f = this.s.traffic.flood;
    return !f || f.over ? 'It is over' : f.server ? 'It runs' : this.s.cash < this.serverPrice ? 'Not enough cash' : '';
  },
  moreServer() {
    if (this.whyServer()) return;
    this.book(-this.serverPrice, 'crowd');
    this.s.traffic.flood.server = true;
  },
  // You ask the new people. Somebody answers after a while.
  whyAskNew() {
    const f = this.s.traffic.flood;
    return !f || f.known || f.said.length >= FLOODS[f.id].clues.length
      ? 'You know it'
      : f.asked
        ? 'You asked. Wait a little'
        : '';
  },
  askNew() {
    if (this.whyAskNew()) return;
    const f = this.s.traffic.flood;
    f.asked = true;
    this.soon(this.between(this.b.flood.ask), 'newOneSays', f.k);
  },
  floodText(text) {
    const f = this.s.traffic.flood;
    return put(text, { who: f.from.who, it: this.idea?.short || 'this app' });
  },
  newOneSays(k) {
    const f = this.s.traffic.flood;
    if (f?.k !== k || f.known || !f.asked) return;
    f.asked = false;
    const text = this.floodText(FLOODS[f.id].clues[f.said.length]),
      who = this.someone('worker').name;
    f.said.push({ who, text });
    this.alert({ kind: 'startup', title: `${who}, new in your app`, text, go: 'app:traffic', once: true });
  },
  // The post that started it. Now you see it too.
  floodKnown(k) {
    const T = this.s.traffic,
      f = T.flood;
    if (f?.k !== k || f.known) return;
    const x = FLOODS[f.id];
    f.known = true;
    T.names[k] = this.floodText(x.name);
    f.post = this.feed({
      ...f.from,
      text: this.floodText(x.post),
      likes: Math.round(f.n * (4 + this.rnd() * 6)),
      comments: this.backTalk('think'),
    }).id;
    this.give({ fans: Math.round(f.came / 8) });
    this.alert({
      kind: 'startup',
      title: FLOOD_TEXT.known[0],
      text: put(FLOOD_TEXT.known[1], { name: T.names[k] }),
      go: `social:${f.post}`,
      once: true,
    });
  },
  // A new idea: whoever comes now would find nothing.
  stopTraffic() {
    const T = this.s.traffic;
    Object.assign(T, { flood: null, quiet: 0, seeds: 0, hours: [] });
  },
  // A flood from the save that does not exist any more.
  dropTraffic() {
    const T = this.s.traffic;
    if (T.flood && !FLOODS[T.flood.id]) T.flood = null;
  },
  // How many came in each of the last n hours, the oldest first.
  lastHours(n = 24) {
    const h = Math.floor(this.s.t / 60);
    return Array.from({ length: n }, (_, i) => this.s.traffic.hours.find(x => x.h === h - n + 1 + i)?.n || 0);
  },
  get cameToday() {
    return Object.values(this.s.traffic.days.find(x => x.day === this.day)?.from || {}).reduce((a, n) => a + n, 0);
  },
};
