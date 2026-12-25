// The nights when your AI learns. It goes on by the clock from 20:00 to 7:00: you may stay up with it or sleep. Things go
// wrong, and somebody has to save it. The words are in night.js, the numbers under night in balance.json.
import { TROUBLES, OPENERS } from '../night.js';
import { MADE } from '../world-people.js';
import { clamp, put } from './common.js';

// They are parts of study, see rules/training.js:
// night: the training that goes on, or null. { plan, of, done, base: how good it can get, power, care: how well you looked after it,
//   eve: the evening it began last, at: when things go wrong tonight, trouble, asked: the evening you asked the internet, log, last }
// trouble: { id, t, order: how the fixes are mixed, out: the ones you tried, replies }.
// ready: a trained AI that you did not test yet, { score, today, why }. models: the ones before, [{ score, today, day }].
// mine: how good your best one is. fails: how often it did not work. tricks: problems that you know. helped: { name: how often }.
export const newStudy = () => ({ night: null, ready: null, models: [], mine: 0, fails: 0, tricks: [], helped: {} });

export const fields = () => ({}); // they are in study

export const rules = {
  startNight({ kinds, place, nights }) {
    const S = this.s.study,
      plan = { kinds: kinds.filter(k => S.have[k] > 0), place, nights };
    if (this.whyPlan(plan)) return;
    const { cash, points } = this.trainPrice(plan);
    this.book(-cash, 'training');
    this.s.campus.points -= points;
    S.plan = plan;
    S.night = {
      plan,
      of: nights,
      done: 0,
      base: this.scoreFor(plan, { truth: 1 }),
      why: this.weakSpot(plan),
      power: 0,
      care: 1,
      eve: 0,
      at: [],
      trouble: null,
      asked: 0,
      log: [],
      last: null,
    };
    this.nightTick();
  },
  stopNight() {
    this.s.study.night = null;
  },
  // Which evening this night belongs to, or 0 by day.
  get evening() {
    const { from, until } = this.b.night,
      hour = this.minuteOfDay / 60;
    return hour >= from ? this.day : hour < until ? this.day - 1 : 0;
  },
  get nightPart() {
    const N = this.s.study.night,
      { from, until } = this.b.night,
      long = (24 - from + until) * 60,
      now = this.evening ? (this.minuteOfDay - from * 60 + 1440) % 1440 : 0;
    return N ? Math.min(1, (N.done + (N.eve && N.eve === this.evening ? now / long : 0)) / N.of) : 0;
  },
  // How good it is right now, from 0 to 100. It learns fast in the beginning.
  get nightScore() {
    const N = this.s.study.night;
    return N ? (N.base * N.care * (1 - Math.exp(-3 * this.nightPart))) / (1 - Math.exp(-3)) : 0;
  },
  nightSays(text) {
    const { log } = this.s.study.night;
    log.push({ t: this.s.t, text });
    if (log.length > 6) log.shift();
  },
  // Every step of the clock.
  nightTick() {
    const N = this.s.study.night,
      now = this.s.t;
    if (!N) return;
    const eve = this.evening,
      { troubles, first, last, patience } = this.b.night;
    if (N.eve && N.eve !== eve) return this.nightOver();
    if (eve && !N.eve) {
      N.eve = eve;
      this.nightSays(`Night ${N.done + 1} of ${N.of} begins.`);
      // The first night is the worst one.
      const n = N.done ? (this.rnd() < troubles.later ? 1 : 0) : troubles.first,
        start = Math.max(now, (eve - 1) * 1440 + first * 60),
        room = (eve - 1) * 1440 + last * 60 - start;
      if (room > 0) N.at = Array.from({ length: n }, (_, i) => start + ((i + 0.2 + this.rnd() * 0.6) * room) / n);
    }
    if (N.trouble) {
      if (now > N.trouble.t + patience) this.troubleMissed();
    } else if (N.at[0] <= now) {
      N.at.shift();
      this.nightTrouble();
    }
  },
  nightTrouble(id) {
    const N = this.s.study.night,
      seen = N.seen || (N.seen = []),
      can = Object.keys(TROUBLES).filter(x => !seen.includes(x) && (!TROUBLES[x].needs || TROUBLES[x].needs(this)));
    id ||= can.length && this.pick(can);
    if (!id) return;
    seen.push(id);
    N.trouble = { id, t: this.s.t, order: this.shuffled([0, 1, 2]), out: [], replies: null };
    N.last = null;
    this.alert({
      kind: 'frontier',
      title: 'Your AI is in trouble',
      text: TROUBLES[id].sees,
      go: 'train:plan',
      need: true,
    });
  },
  // You do something about it. i: the place in fixes. Returns if it was right.
  fixNight(i) {
    const S = this.s.study,
      N = S.night,
      T = N?.trouble,
      { good, bad } = this.b.night;
    if (!T || T.out.includes(i)) return;
    const right = i === 0,
      by = T.replies?.find(r => r.fix === i);
    this.nightCare(right ? good : -bad);
    N.last = { id: T.id, fix: i, right };
    if (!right) {
      T.out.push(i);
      return false;
    }
    if (by && !T.out.length) S.helped[by.name] = (S.helped[by.name] || 0) + 1;
    if (!S.tricks.includes(T.id)) S.tricks.push(T.id);
    this.nightSays(TROUBLES[T.id].fixes[0][3]);
    this.troubleEnds();
    return true;
  },
  nightCare(by) {
    const N = this.s.study.night,
      [lo, hi] = this.b.night.care;
    N.care = clamp(N.care + by, lo, hi);
  },
  troubleEnds() {
    this.s.study.night.trouble = null;
    this.sawPage('train:plan');
  },
  // Nobody was there. Your classmates and your staff look at it too, sometimes.
  troubleMissed() {
    const { helper, missed } = this.b.night,
      helpers = this.s.campus.mates.length + this.s.staff.length,
      saved = this.rnd() < helpers * helper;
    if (!saved) this.nightCare(-missed);
    this.nightSays(
      saved ? 'Something broke. One of your people saw it and repaired it.' : 'Something broke, and nobody was there.',
    );
    this.troubleEnds();
  },
  /* ---- help from the internet ---- */
  whyAskNet() {
    const N = this.s.study.night;
    if (this.s.lab.mods.cable) return 'The internet cable is cut';
    return N.asked === N.eve ? 'You asked tonight. They sleep now' : '';
  },
  // Three builders answer. One of them is right at least, and the ones who helped you before are right again.
  askNet() {
    const S = this.s.study,
      N = S.night,
      T = N?.trouble;
    if (!T || T.replies || this.whyAskNet()) return;
    N.asked = N.eve;
    const who = [],
      open = this.shuffled(OPENERS);
    while (who.length < 3)
      who.push(
        this.someone(
          'builder',
          who.map(p => p.id),
        ),
      );
    T.replies = who.map((p, i) => ({
      name: p.name,
      app: MADE[p.app][0],
      says: put(open[i], { app: MADE[p.app][0] }),
      fix: S.helped[p.name] || this.rnd() < this.b.night.right ? 0 : 1 + Math.floor(this.rnd() * 2),
    }));
    if (T.replies.every(r => r.fix)) this.pick(T.replies).fix = 0;
  },

  /* ---- in the morning ---- */
  nightOver() {
    const N = this.s.study.night,
      { place } = N.plan,
      { mods } = this.s.lab,
      lost = place === 'cloud' ? mods.cable : place === 'home' && mods.light && this.rnd() < this.b.machines.cutChance;
    if (N.trouble) this.troubleMissed();
    N.eve = 0;
    N.at = [];
    if (lost)
      return this.nightSays(`No ${place === 'cloud' ? 'internet' : 'light'} all night. This one does not count.`);
    N.done++;
    N.power += this.nightCompute(place);
    if (N.done >= N.of) this.nightsDone();
    else this.nightSays(`Morning. ${N.of - N.done} to go.`);
  },
  nightsDone() {
    const S = this.s.study,
      N = S.night,
      { luck, power } = this.b.training,
      had = Math.min(1, N.power / (this.nightCompute(N.plan.place) * N.of)),
      score = N.base * N.care * Math.pow(had, power) * (1 + (this.rnd() * 2 - 1) * luck);
    S.night = null;
    S.ready = {
      score: Math.round(clamp(score)),
      today: S.today,
      why: N.care < this.b.night.careless ? 'care' : N.why,
      seed: Math.floor(this.rnd() * 1e6),
    };
    this.alert({
      kind: 'frontier',
      title: 'It is ready',
      text: 'Your AI finished learning. Come and hear it.',
      go: 'train:plan',
      need: true,
    });
  },
  // You tested it, and now you know. Returns if it is better than the best AI there is.
  get readyGood() {
    const { ready } = this.s.study;
    return !!ready && ready.score > ready.today;
  },
  testedStudy() {
    const S = this.s.study,
      R = S.ready;
    if (!R) return;
    const good = this.readyGood;
    S.models.push({ score: R.score, today: R.today, day: this.day });
    S.ready = null;
    if (good) S.mine = Math.max(S.mine, R.score);
    else S.fails++;
    this.give(this.b.night[good ? 'wins' : 'learns']);
    return good;
  },

  /* ---- staying up, until you fall asleep ---- */
  whyWatch() {
    const N = this.s.study.night;
    if (!N) return 'Nothing is learning now';
    const { from } = this.b.night,
      hour = this.minuteOfDay / 60;
    return hour >= from || hour < this.b.time.forcedSleepHour - 24 ? '' : `From ${from}:00`;
  },
};
