// Ads that you pay for. You choose who sees it, what it says and how much a day. It spends your money by the hour, and you
// see what comes back. Which words work for whom is mixed in every game. The words are in ads.js, the numbers under ads in
// balance.json.
import { AUDIENCES, ANGLES, LINES, COLORS, AD_NEWS } from '../ads.js';
import { IDEAS } from '../story.js';
import { DAY } from './common.js';

// list: { id, aud, angle, text, color, perDay, days, state, from, until, spent, seen, taps, came, part, post }.
// state: check (they look at it first), on, done, stopped, refused, broke. taste: { audience: { angle: factor } }.
// tired: how much money each audience has seen already. luck: how today goes. told: you know that ads can bring somebody.
export const fields = () => ({ ads: { list: [], taste: null, tired: {}, luck: { day: 0, x: 1 }, told: false } });

export const rules = {
  adOfId(id) {
    return this.s.ads.list.find(a => a.id === +id);
  },
  get adsOn() {
    return this.s.ads.list.filter(a => a.state === 'on' || a.state === 'check');
  },
  // The ready words, and one of them that you did not see yet.
  adLines(angle) {
    return LINES[this.s.idea]?.[angle] || [];
  },
  adWords(angle) {
    return this.vary(`ad.${this.s.idea}.${angle}`, this.adLines(angle));
  },
  adNews(key, more) {
    return this.vary(`ad.${key}`, AD_NEWS[key], more);
  },
  get adTaste() {
    const A = this.s.ads;
    return (A.taste ||= Object.fromEntries(
      Object.keys(AUDIENCES).map(id => {
        const words = this.shuffled(this.b.ads.words);
        return [id, Object.fromEntries(Object.keys(ANGLES).map((k, i) => [k, words[i]]))];
      }),
    ));
  },
  // How many of the people who tapped stay, by how much this group needs what you build.
  adJoin(aud) {
    const { join } = this.b.ads,
      { leads } = AUDIENCES[aud];
    return leads.reduce((a, who) => a + join[IDEAS[this.s.idea].fit[who]], 0) / leads.length;
  },
  // The part of those who tapped that stays. How well an idea spreads by itself does not matter for an ad.
  adStay(aud) {
    return (this.adJoin(aud) * this.firstLook) / this.idea.growth;
  },
  // How well these words work for this group, compared with normal ones. null: you did not try them yet.
  adKnown(aud, angle) {
    const A = this.b.ads,
      mine = this.s.ads.list.filter(a => a.aud === aud && a.angle === angle),
      seen = mine.reduce((n, a) => n + a.seen, 0);
    return seen < A.tried ? null : mine.reduce((n, a) => n + a.taps, 0) / seen / A.tap;
  },
  // What you can expect before you pay: people (from, to), and the money that they bring in the next days. It uses only what you can know.
  adForecast({ aud, angle, perDay, days }) {
    const A = this.b.ads,
      X = AUDIENCES[aud],
      known = this.adKnown(aud, angle),
      [low, high] = known === null ? A.guess.new : A.guess.known;
    let old = this.s.ads.tired[aud] || 0,
      n = 0;
    for (let i = 0; i < days; i++) {
      n += (perDay * A.seen * X.reach * A.tap * (known ?? 1) * this.adStay(aud)) / (1 + (old + perDay / 2) / X.size);
      old = (old + perDay) * A.tired;
    }
    const keep = 1 - this.leavingPart,
      each = this.payingShare * this.payEach * ((1 - keep ** A.forecastDays) / (1 - keep)),
      cost = perDay * days;
    return {
      from: Math.floor(n * low),
      to: Math.ceil(n * high),
      money: Math.round(n * each),
      cost,
      known: known !== null,
    };
  },
  // The ad that we would run now: the people who need it most, words that worked or that you did not try, and an amount
  // that you can lose. It is null when no ad would bring its money back.
  get advisedAd() {
    const A = this.b.ads,
      days = A.days[1],
      can = A.budgets.filter(n => n * days <= this.s.cash * A.part),
      win = d => {
        const f = this.adForecast(d);
        return f.money - f.cost;
      },
      best = Object.keys(AUDIENCES)
        .flatMap(aud => {
          // Words that work well stay. Otherwise the next ones that you did not try, but never a promise that you cannot keep.
          const all = Object.keys(ANGLES).filter(k => k !== 'big'),
            tried = all.filter(k => this.adKnown(aud, k) !== null),
            good = tried.sort((a, b) => this.adKnown(aud, b) - this.adKnown(aud, a))[0],
            angle = good && this.adKnown(aud, good) >= 1.2 ? good : all.find(k => !tried.includes(k)) || good;
          return (can.length ? can : A.budgets.slice(0, 1)).map(perDay => ({ aud, angle, perDay, days }));
        })
        .sort((a, b) => win(b) - win(a))[0];
    return win(best) > 0 ? best : null;
  },
  whyAd(perDay = 0) {
    return !this.launched || !this.idea
      ? 'Build something first'
      : this.adsOn.length >= this.b.ads.most
        ? `${this.b.ads.most} ads at once is the most`
        : this.s.cash < perDay
          ? 'Not enough cash'
          : '';
  },
  startAd({ aud, angle, text, color, perDay, days }) {
    const A = this.b.ads,
      words = String(text || '')
        .trim()
        .slice(0, A.letters);
    if (!AUDIENCES[aud] || !ANGLES[angle] || !A.budgets.includes(perDay) || !A.days.includes(days)) return;
    if (!words || this.whyAd(perDay)) return;
    const ad = {
        id: this.s.nid++,
        aud,
        angle,
        text: words,
        color: COLORS.includes(color) ? color : COLORS[0],
        perDay,
        days,
        state: 'check',
        t: this.s.t,
        spent: 0,
        seen: 0,
        taps: 0,
        came: 0,
        part: 0,
      },
      { list } = this.s.ads;
    list.push(ad);
    if (list.length > A.keep)
      list.splice(
        list.findIndex(a => !this.adsOn.includes(a)),
        1,
      );
    this.soon(this.between(A.review), 'adChecked', ad.id);
    return ad;
  },
  adChecked(id) {
    const a = this.adOfId(id),
      A = this.b.ads;
    if (a?.state !== 'check') return;
    if (a.angle === 'big' && this.adLines('big').includes(a.text) && this.rnd() < A.refuse) {
      a.state = 'refused';
      return this.alert({
        kind: 'startup',
        title: 'Your ad',
        text: this.adNews('refused'),
        go: `ad:${id}`,
        once: true,
      });
    }
    Object.assign(a, { state: 'on', from: this.s.t, until: this.s.t + a.days * DAY });
    this.s.traffic.seeds++;
    a.post = this.feed({ who: 'me', kind: 'advert', ad: id, color: a.color, text: a.text, likes: 0 }).id;
    const n = Math.round(this.between(A.comments));
    for (let i = 0; i < n; i++) this.soon(60 + this.rnd() * Math.min(2, a.days) * 1000, 'commentComes', a.post);
  },
  // How many people look at their phone in this hour, compared with a normal one.
  get phoneHour() {
    const { hours } = this.b.ads,
      h = this.minuteOfDay / 60,
      day = hours.reduce((a, [from, x], i) => a + x * ((hours[i + 1]?.[0] ?? 24) - from), 0) / 24;
    return hours.findLast(([from]) => h >= from)[1] / day;
  },
  get adLuck() {
    const L = this.s.ads.luck;
    if (L.day !== this.day) {
      let roll = this.rnd();
      const day = this.b.ads.luck.find(([p]) => (roll -= p) < 0) || this.b.ads.luck[1];
      Object.assign(L, { day: this.day, x: day[1] });
    }
    return L.x;
  },
  // Every step of the clock.
  adTick(min) {
    const s = this.s,
      A = this.b.ads;
    for (const a of s.ads.list) {
      if (a.state !== 'on') continue;
      const X = AUDIENCES[a.aud],
        cost = Math.min((a.perDay / DAY) * this.phoneHour * min, a.perDay * a.days - a.spent);
      if (s.cash < cost) {
        a.state = 'broke';
        this.alert({ kind: 'startup', title: 'Your ad', text: this.adNews('broke'), go: `ad:${a.id}`, once: true });
        continue;
      }
      this.book(-cost, 'ads');
      a.spent += cost;
      const seen = cost * A.seen * X.reach,
        old = (s.ads.tired[a.aud] || 0) / X.size,
        taps = (seen * A.tap * this.adTaste[a.aud][a.angle] * this.adLuck * (0.4 + 1.2 * this.rnd())) / (1 + old);
      s.ads.tired[a.aud] = (s.ads.tired[a.aud] || 0) + cost;
      a.seen += seen;
      a.taps += taps;
      a.part += taps * this.adStay(a.aud);
      const n = Math.floor(a.part);
      if (n) {
        a.part -= n;
        a.came += this.arrive(n, 'ads');
        if (!s.ads.told) {
          s.ads.told = true;
          this.alert({
            kind: 'startup',
            title: 'Somebody came from your ad',
            text: this.adNews('first'),
            go: `ad:${a.id}`,
            once: true,
          });
        }
      }
      const p = this.postOf(a.post);
      if (p) p.likes = Math.round(a.taps * 0.4);
      if (s.t >= a.until || a.spent >= a.perDay * a.days - 1e-6) this.endAd(a.id, 'done');
    }
  },
  endAd(id, state = 'stopped') {
    const a = this.adOfId(id);
    if (!a || !this.adsOn.includes(a)) return;
    a.state = state;
    if (state === 'done')
      this.alert({
        kind: 'startup',
        title: 'Your ad is finished',
        text: a.came
          ? this.adNews('some', { people: a.came === 1 ? '1 person' : `${a.came} people` })
          : this.adNews('nobody'),
        go: `ad:${id}`,
      });
  },
  stopAds() {
    for (const a of this.adsOn) this.endAd(a.id);
  },
  adsNight() {
    const { tired } = this.s.ads;
    for (const k in tired) tired[k] *= this.b.ads.tired;
  },
  // What one new person cost.
  costOf(a) {
    return a.came ? a.spent / a.came : 0;
  },
  // Groups and words that do not exist any more.
  dropAds() {
    const A = this.s.ads;
    A.list = A.list.filter(a => AUDIENCES[a.aud] && ANGLES[a.angle]);
    if (A.taste && Object.keys(AUDIENCES).some(id => Object.keys(ANGLES).some(k => !A.taste[id]?.[k]))) A.taste = null;
  },
};
