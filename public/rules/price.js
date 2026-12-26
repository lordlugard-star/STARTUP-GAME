// What you ask for your product: any price a month, what it does to people and money, and the price that we advise.
// Everything here is about the product in front. The numbers are under price in balance.json.
import { money, clamp } from './common.js';

const MONTH = 30;
const OUTGROWN = [
  'It is at level {level}. You ask {price} a month, and people would pay about {advised}.',
  'Your product grew, your price did not. {price} a month now, and about {advised} would be fine.',
  'Level {level}, and still {price} a month? People would pay about {advised}.',
  'You built more, so you may ask for more: about {advised} a month instead of {price}.',
];

// price: what one person pays a month, in FCFA. 0 is free. null: you never chose one, so it follows the usual price.
// payers: from 0.48.0 on, a user brings more, see upgradePrice. bugsTold: the day you heard what the bugs cost you.
export const fields = () => ({ price: null, payers: 2, bugsTold: 0 });

export const rules = {
  // What people expect to pay for a product as good as yours.
  usualPriceAt(level) {
    return (level.incomePerUserPerDay * MONTH) / this.b.price.usualShare;
  },
  get usualPrice() {
    return this.usualPriceAt(this.levelInfo || this.b.product.levels[0]);
  },
  get price() {
    return this.s.price ?? this.usualPrice;
  },
  get priceRatio() {
    return this.price / this.usualPrice;
  },
  // How people take this price: a point on the curve in balance.json.
  get priceInfo() {
    const { curve, free } = this.b.price,
      r = this.priceRatio;
    if (!r) return free;
    const i = curve.findIndex(p => p.at >= r);
    if (i < 0) return curve.at(-1);
    const [a, b] = [curve[Math.max(0, i - 1)], curve[i]],
      part = b === a ? 0 : (r - a.at) / (b.at - a.at),
      between = k => a[k] + (b[k] - a[k]) * part;
    return { share: between('share'), grow: between('grow'), leave: between('leave'), afford: between('afford') };
  },
  // For the investors: they only see if it is free, high or normal.
  get priceKind() {
    return !this.price ? 'free' : this.priceRatio >= 1.5 ? 'high' : 'fair';
  },
  // Above the usual price, weekly bills are paid less often.
  get tooDear() {
    return this.b.customers.highPrice * Math.max(0, (this.priceRatio - 1) / 0.8);
  },

  /* ---- the money of a day ---- */
  // The part of your users who pay, from 0 to 1.
  get payingShare() {
    const C = this.b.customers,
      { share, afford } = this.priceInfo;
    if (!share) return 0;
    const helped = this.easyPayShare + C.featurePays * this.helps('pay') + this.boost('design'),
      bugs = Math.min(C.bugsHideMax, C.bugsHide * this.s.bugs);
    return Math.max(0.05, share + helped - bugs) * afford;
  },
  get paying() {
    return this.launched ? Math.floor(this.s.users * this.payingShare) : 0;
  },
  // What one of them brings a day.
  get payEach() {
    return this.launched ? (this.price / MONTH) * (1 + this.boost('economics')) : 0;
  },
  // What would bring more money a day, the best first: [what, how much more].
  get waysToEarn() {
    const s = this.s,
      C = this.b.customers,
      B = this.b.payButton,
      more = share => s.users * share * this.priceInfo.afford * this.payEach,
      next = this.nextLevel,
      canAdd = s.toShip && this.app.features.some(f => f.help === 'pay' && !s.shipped.includes(f.id));
    return [
      ['code', this.whyPrograms ? 0 : more(Math.max(0, B.share + B.goodLook - this.easyPayShare))],
      ['bugs', more(Math.min(C.bugsHideMax, C.bugsHide * s.bugs))],
      ['feature', canAdd ? more(C.featurePays) : 0],
      ['level', next ? s.users * this.payingShare * this.payEach * (this.usualPriceAt(next) / this.usualPrice - 1) : 0],
      ['users', 100 * this.payingShare * this.payEach],
    ]
      .map(([id, n]) => [id, Math.round(n)])
      .filter(([, n]) => n >= 10)
      .sort((a, b) => b[1] - a[1]);
  },
  // What an app of a beginner brings a day with so many users, before you have one.
  firstMoney(users) {
    const [level] = this.b.product.levels;
    return {
      price: this.usualPriceAt(level),
      share: this.b.price.usualShare,
      daily: users * level.incomePerUserPerDay,
    };
  },

  /* ---- before you change it ---- */
  get highestPrice() {
    return this.usualPrice * this.b.price.most;
  },
  roundPrice(n) {
    const { step } = this.b.price;
    return clamp(Math.round((+n || 0) / step) * step, 0, this.highestPrice);
  },
  withPrice(n, fn) {
    const was = this.s.price;
    this.s.price = n;
    try {
      return fn();
    } finally {
      this.s.price = was;
    }
  },
  // What a price would do, if you change nothing else. users and earned: after so many days.
  priceForecast(n) {
    return this.withPrice(n, () => {
      const s = this.s,
        share = this.payingShare,
        each = this.payEach,
        lost = this.leavingPart;
      let { users, hype } = s,
        earned = 0;
      for (let i = 0; i < this.b.price.days; i++) {
        // the first people are your friends: nobody comes or goes by themselves yet
        if (s.spread) users += this.joining(users * (1 - lost), hype) - users * lost;
        hype *= this.b.product.hypeKeptOvernight;
        earned += users * share * each;
      }
      return {
        ...{ share, paying: this.paying, daily: this.dailyIncome, fee: this.weeklyFee },
        ...{ users: Math.floor(users), earned: Math.round(earned) },
      };
    });
  },
  // The price that brings the most money in the days of the forecast.
  get advisedPrice() {
    const top = this.highestPrice,
      tries = 60;
    let best = 0,
      most = -1;
    for (let i = 1; i <= tries; i++) {
      const n = this.roundPrice((top * i) / tries),
        { earned } = this.priceForecast(n);
      if (earned > most) [best, most] = [n, earned];
    }
    return best;
  },
  // How a price compares with the advice: free, low, fine or high. It is fine when it earns almost as much.
  priceVerdict(n, advised = this.advisedPrice) {
    if (!n) return 'free';
    const earned = x => this.priceForecast(x).earned;
    return earned(n) >= earned(advised) * this.b.price.fine ? 'fine' : n < advised ? 'low' : 'high';
  },
  setPrice(n) {
    this.s.price = this.roundPrice(n);
  },
  // A better product is worth more. A price that you chose stays until you change it, so the game tells you.
  priceOutgrown() {
    const { price } = this.s,
      advised = price ? this.advisedPrice : 0;
    if (!price || this.priceVerdict(price, advised) !== 'low') return;
    this.alert({
      kind: 'startup',
      title: 'You can ask for more now',
      text: this.vary('price.outgrown', OUTGROWN, {
        level: this.s.level,
        price: money(price),
        advised: money(advised),
      }),
      go: 'dash:price',
      once: true,
    });
  },

  // Until 0.46.0 there were four prices to choose from. Until 0.48.0 people paid less for every app: a price that you chose
  // goes up as much as the usual one, so that nobody leaves because of it.
  upgradePrice(oldMoney) {
    const old = { free: 0, low: 0.6, high: 1.8 },
      { levels } = this.b.product,
      { before48, step } = this.b.price;
    for (const x of [this.s, ...this.s.parked]) {
      const i = Math.max(0, (x.level || 0) - 1),
        level = levels[i];
      if (typeof x.price === 'number') {
        if (oldMoney) x.price = Math.round((x.price * level.incomePerUserPerDay) / before48[i] / step) * step;
      } else if (x.price !== null) {
        const part = old[x.price];
        x.price = part === undefined ? null : part * this.usualPriceAt(level);
      }
    }
    if (oldMoney && this.launched && this.app && this.price)
      this.alert({
        kind: 'startup',
        title: 'Your users bring more money now',
        text: `Your price is ${money(this.price)} a month now. Just as many people pay it.`,
        go: 'dash:price',
        once: true,
      });
  },
};
