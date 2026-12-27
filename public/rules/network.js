// The builders and investors on Social, and how far you are as a founder. The words are in builders.js.
import { LEVELS, BUILDERS, INVESTORS_ONLINE, OPENING, ANSWERS } from '../builders.js';
import { STARTS } from '../pitch.js';
import { clamp } from './common.js';
import { onlineBacker } from './backers.js';

// net: how well a builder or an investor knows you. asked: the day of their last advice. shown: the day you last showed your product.
// letters: your message to an investor, { state, day, offer }. state: wait, no, offer, in or refused.
export const fields = () => ({ net: { warm: {}, asked: {}, shown: {}, letters: {} } });

export const rules = {
  // 0, 1 or 2, see LEVELS.
  get founderLevel() {
    const s = this.s,
      [, known, respected] = this.b.network.levels,
      investor =
        s.raised.length +
          s.rounds.length +
          s.deals.length +
          (s.orders.angel?.n || 0) +
          Object.values(s.net.letters).filter(l => l.state === 'in').length >
        0;
    const users = this.allUsers;
    if (users >= respected || (investor && s.prizes)) return 2;
    return users >= known || s.prizes ? 1 : 0;
  },
  get founderName() {
    return LEVELS[this.founderLevel].name;
  },
  // What the next level needs, or ''.
  get nextFounderLevel() {
    const n = this.founderLevel + 1;
    return LEVELS[n]
      ? `${LEVELS[n].how.replace('{users}', this.b.network.levels[n])} to become: ${LEVELS[n].name}.`
      : '';
  },
  netWarm(id, v) {
    const { warm } = this.s.net;
    warm[id] = (warm[id] || 0) + v;
  },

  /* ---- builders ---- */
  get openBuilders() {
    return Object.keys(BUILDERS).filter(id => BUILDERS[id].level <= this.founderLevel);
  },
  daysAgain(since, days) {
    const left = since === undefined ? 0 : since + days - this.day;
    return left > 0 ? `Again in ${left} day${left > 1 ? 's' : ''}` : '';
  },
  whyAdvice(id) {
    if (!this.openBuilders.includes(id)) return `Answers a ${LEVELS[BUILDERS[id].level].name.toLowerCase()}`;
    return this.daysAgain(this.s.net.asked[id], this.b.network.adviceDays);
  },
  // Returns what they say and what it did.
  askAdvice(id) {
    if (this.whyAdvice(id)) return;
    const { advice, teaches } = BUILDERS[id],
      N = this.s.net,
      [text, all] = this.pick(advice),
      fx = this.realFx(all);
    N.asked[id] = this.day;
    this.netWarm(id, 1);
    this.give(fx);
    this.practise(teaches, this.b.network.teaches);
    return { text, fx };
  },
  whyShow(id) {
    if (!this.launched || !this.s.idea) return 'Build something first';
    if (!this.openBuilders.includes(id)) return `Answers a ${LEVELS[BUILDERS[id].level].name.toLowerCase()}`;
    return this.daysAgain(this.s.net.shown[id], this.b.network.shareDays);
  },
  showChance(id) {
    const S = this.b.network.share;
    return clamp(S.base + S.perNet * (this.s.net.warm[id] || 0) - S.perBug * this.s.bugs, S.min, S.max);
  },
  showBuilder(id) {
    if (this.whyShow(id)) return;
    const x = BUILDERS[id],
      good = this.rnd() < this.showChance(id),
      fx = good ? this.b.network.shared : { points: 4 };
    this.s.net.shown[id] = this.day;
    this.netWarm(id, 1);
    this.give(fx);
    return { text: good ? `They wrote to everybody: "${x.shared}"` : x.honest, fx, good };
  },

  /* ---- investors ---- */
  // hers: Naya writes on your order. Then it is not your one message of today.
  whyWrite(id, hers) {
    const I = this.b.network.investors[id],
      l = this.s.net.letters[id];
    if (!this.launched || !this.s.idea) return 'Build something first';
    if (l?.state === 'in') return 'Invested in you';
    if (l?.state === 'wait') return 'Waiting for an answer';
    if (l?.state === 'offer') return 'Made you an offer';
    if (this.whyNewMoney()) return this.whyNewMoney();
    if (this.s.users < I.needs) return `Reads messages from ${I.needs} users`;
    if (this.s.today.letter && !hers) return 'One message a day';
    return this.daysAgain(l?.day, this.b.network.waitDays);
  },
  // 0, 1 or 2: how strong this start is for your startup today.
  openingWorth(how) {
    return STARTS.find(x => x.id === how).worth(this.pitchFacts());
  },
  writeInvestor(id, how, hers) {
    if (this.whyWrite(id, hers) || !OPENING[how]) return;
    const N = this.b.network,
      [from, to] = N.answer,
      worth = this.openingWorth(how),
      p =
        N.worth[worth] +
        (worth && INVESTORS_ONLINE[id].likes === how ? N.likes : 0) +
        N.perNet * (this.s.net.warm[id] || 0);
    if (!hers) this.s.today.letter = 1;
    // It is decided now, so that waiting or a reload does not change it.
    this.s.net.letters[id] = { state: 'wait', day: this.day, how, worth, yes: this.rnd() < p, ...(hers && { hers }) };
    this.soon(from + this.rnd() * (to - from), 'investorAnswers', id);
  },
  investorAnswers(id) {
    const l = this.s.net.letters[id],
      { cash, own } = this.b.network.investors[id];
    if (l?.state !== 'wait') return;
    this.netWarm(id, 1);
    l.state = l.yes ? 'offer' : 'no';
    if (l.yes) l.offer = { cash, own };
    l.text = ANSWERS[l.yes ? 'offer' : l.worth ? 'no' : 'weak'];
    this.nayaHears(id, l);
    this.alert({
      kind: 'startup',
      title: `${INVESTORS_ONLINE[id].name}, investor`,
      text: l.text,
      go: `social:b,${id}`,
      need: l.yes || !this.managerDoes('network'),
    });
  },
  answerInvestor(id, yes) {
    const s = this.s,
      l = s.net.letters[id];
    if (l?.state !== 'offer') return;
    l.state = yes ? 'in' : 'refused';
    l.day = this.day;
    l.text = ANSWERS[yes ? 'deal' : 'refused'];
    if (!yes) return;
    this.book(l.offer.cash, 'investor', INVESTORS_ONLINE[id].name);
    s.own = Math.max(1, s.own - l.offer.own);
    this.newBacker(onlineBacker(id, l.offer));
    this.feed({
      who: INVESTORS_ONLINE[id].name,
      by: id,
      text: `New in my family: ${s.name}. Remember the name.`,
      raised: { cash: l.offer.cash, from: INVESTORS_ONLINE[id].name, for: s.name },
      likes: 400 + Math.round(this.rnd() * 900),
    });
  },
};
