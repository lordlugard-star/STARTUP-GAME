// Building the Pay button by hand, and what happens later when something in it is wrong.
// The words are in pay-button.js and the numbers under payButton in balance.json.
import {
  PAINTS,
  LABELS,
  LINES,
  STEPS,
  WRONG_ORDER,
  FAULTS,
  CHECKS,
  GOOD_TAP,
  FIRST_WORDS,
  SORRY,
} from '../pay-button.js';
import { FIRST_NAMES } from '../story.js';
import { money, clamp, put } from './common.js';

const FIRST_FAULTS = Object.keys(FAULTS).filter(id => !FAULTS[id].check);

// stage: new, look, steps, try, hunt, ready or live. x, y, color, label: how it looks. order: names in STEPS.
// bug: the fault that you look for now. flaw: one that you do not know about yet. checks: the tests that you did.
// since: when it went live. taken: the money that came through it. down: { by, t, lost, post } while payments are stopped.
// off: the minutes without payments today. calm: no new trouble before this time. told: you know that you can build it.
export const freshPayButton = () => ({
  stage: 'new',
  x: 50,
  y: 24,
  color: 'orange',
  label: 'Pay',
  order: [],
  bug: '',
  flaw: '',
  checks: [],
  since: 0,
  taken: 0,
  down: null,
  off: 0,
  calm: 0,
  told: false,
});
export const fields = () => ({ payButton: freshPayButton() });

export const rules = {
  // Why you cannot start with it yet, or ''.
  get whyPayButton() {
    if (!this.launched || !this.app) return 'Launch your product first';
    if (this.s.users < 1) return 'Find your first customer, then there is somebody to pay';
    return this.weeklyFee ? '' : 'Your product is free. Choose a price first';
  },
  get payOpen() {
    return !this.s.payButton.since && !this.whyPayButton;
  },
  // What a person pays when they tap it.
  get payPrice() {
    return this.weeklyFee || 1000;
  },
  payWords(text) {
    const { x, y, color, label } = this.s.payButton,
      price = this.payPrice.toLocaleString('en');
    return put(text, { x, y, color, price, app: this.s.name, label: label.replace('{price}', price) });
  },
  // The code as it is now, line by line. With a fault, that line says something else.
  get payCode() {
    const w = this.s.payButton,
      wrong = {};
    for (const id of [w.flaw, w.bug]) if (id) wrong[FAULTS[id].line] = FAULTS[id];
    const ids = ['name', 'look', 'place'];
    if (w.since || ['try', 'hunt', 'ready'].includes(w.stage))
      ids.push('tap', 'once', 'net', 'poor', ...w.order, 'end');
    else if (w.stage === 'steps') ids.push('tap', ...w.order);
    return ids.map(id => {
      const [code, means] = wrong[id] ? [wrong[id].code, wrong[id].means] : LINES[id];
      return { id, code: this.payWords(code), means: this.payWords(means) };
    });
  },
  // Easy to reach with the thumb, and words that everybody understands.
  get payLook() {
    const { y, label } = this.s.payButton;
    return y < this.b.payButton.thumbFrom ? 'high' : LABELS[label].clear ? 'good' : 'unclear';
  },
  // The part of your users who pay more because it is easy now. See payingShare.
  get payButtonShare() {
    const { share, goodLook } = this.b.payButton;
    return this.s.payButton.since ? share + (this.payLook === 'good' ? goodLook : 0) : 0;
  },
  // The part of today in which people could pay, from 0 to 1.
  get payPart() {
    return 1 - Math.min(1, this.s.payButton.off / 1440);
  },
  get payHunts() {
    const w = this.s.payButton;
    return !!w.bug && (w.stage === 'hunt' || !!w.down);
  },

  /* ---- building it ---- */
  startPayButton() {
    const w = this.s.payButton;
    if (w.stage === 'new' && this.payOpen) w.stage = 'look';
    else if (w.stage === 'live' && !w.down) w.stage = 'look'; // you want to change how it looks
  },
  shapePay({ x, y, color, label }) {
    const w = this.s.payButton;
    if (w.stage !== 'look') return;
    if (x !== undefined) w.x = Math.round(clamp(x, 18, 82));
    if (y !== undefined) w.y = Math.round(clamp(y, 8, 92));
    if (PAINTS[color]) w.color = color;
    if (LABELS[label]) w.label = label;
  },
  payLooksGood() {
    const w = this.s.payButton;
    if (w.stage !== 'look') return 0;
    w.stage = w.since ? 'live' : 'steps';
    return w.since ? 0 : this.payPoints('look');
  },
  payPoints(what) {
    const n = this.b.payButton.points[what];
    this.addPoints(n);
    return n;
  },
  addPayStep(id) {
    const w = this.s.payButton;
    if (w.stage !== 'steps' || !STEPS[id] || w.order.includes(id)) return 0;
    w.order.push(id);
    if (w.order.length < 3) return 0;
    w.stage = 'try';
    // Something is wrong in every first version. And one more thing, which only a test shows.
    w.bug ||= this.pick(FIRST_FAULTS);
    w.flaw ||= this.pick(Object.keys(CHECKS).filter(id => FAULTS[id].line !== FAULTS[w.bug].line));
    return this.payPoints('steps');
  },
  clearPaySteps() {
    const w = this.s.payButton;
    if (!['steps', 'try'].includes(w.stage)) return;
    w.order = [];
    w.stage = 'steps';
  },
  // You tap it yourself. Returns what you see: { sees, log, what, good, order }. order: the steps are in a wrong order.
  tryPay() {
    const w = this.s.payButton,
      show = (x, more) => ({ sees: x.sees, log: x.log.map(l => this.payWords(l)), what: x.what || '', ...more });
    if (this.payHunts) return show(FAULTS[w.bug]);
    if (w.stage !== 'try') return show(GOOD_TAP, { good: true });
    const early = w.order[0];
    if (early !== 'take') {
      const [sees, what] = WRONG_ORDER[early];
      return show(
        { sees, what, log: ['tap on "{label}"', `${early === 'open' ? 'opened' : 'closed the page'}`, 'took 0 FCFA'] },
        { order: true },
      );
    }
    w.stage = 'hunt';
    return show(FAULTS[w.bug]);
  },
  // Is this the wrong line?
  payLineIsWrong(id) {
    const w = this.s.payButton;
    return this.payHunts && FAULTS[w.bug].line === id;
  },
  // You see a wrong line by yourself, before a test or a customer finds it.
  spotPay(id) {
    const w = this.s.payButton;
    if (!w.flaw || FAULTS[w.flaw].line !== id || !['ready', 'live'].includes(w.stage)) return false;
    w.bug = w.flaw;
    w.flaw = '';
    w.stage = 'hunt';
    return true;
  },
  // You change the wrong line. Returns { text, points, lost }, or the text of what comes of the other change.
  fixPay(i) {
    const w = this.s.payButton,
      why = this.payHunts && FAULTS[w.bug].fixes[i]?.[1];
    if (!this.payHunts || why) return { text: why || '' };
    w.bug = '';
    const lost = w.down ? this.payWorksAgain() : null;
    if (w.stage === 'hunt') w.stage = w.since ? 'live' : 'ready';
    return { good: true, lost, points: this.payPoints('fix') };
  },
  // A test before you ship. It takes some time.
  checkPay(id) {
    const w = this.s.payButton;
    if (w.stage !== 'ready' || !CHECKS[id] || w.checks.includes(id)) return null;
    w.checks.push(id);
    this.step(this.b.payButton.checkMinutes);
    if (w.flaw === id) {
      w.bug = id;
      w.flaw = '';
      w.stage = 'hunt';
      return this.tryPay();
    }
    const { sees, log } = CHECKS[id];
    return { sees, log: log.map(l => this.payWords(l)), good: true, points: this.payPoints('check') };
  },
  // It goes out, and the first customer uses it. Returns what changed.
  shipPay() {
    const s = this.s,
      w = s.payButton,
      B = this.b.payButton;
    if (w.stage !== 'ready' || w.since) return null;
    const before = { paying: this.paying, daily: this.dailyIncome },
      named = s.accounts.find(a => a.owes) || s.accounts[0],
      who = named?.name || this.pick(FIRST_NAMES),
      paid = this.payPrice;
    w.stage = 'live';
    w.since = s.t;
    w.calm = s.t + B.calmDays * 1440;
    s.bugs += B.bugsPerSkipped * (Object.keys(CHECKS).length - w.checks.length);
    if (named?.owes) this.settleAccount(named);
    else this.book(paid, 'bills', who);
    w.taken += paid;
    if (w.flaw) this.soon(this.between(B.biteAfter) * 60, 'payBites', { since: w.since, flaw: w.flaw });
    const points = this.payPoints('ship');
    return {
      who,
      paid,
      before,
      after: { paying: this.paying, daily: this.dailyIncome },
      points,
      words: this.payWords(FIRST_WORDS[this.payLook]),
      skipped: Object.keys(CHECKS).length - w.checks.length,
    };
  },

  /* ---- when it breaks ---- */
  // since: which button it was about, you may have changed your idea in between. flaw: what you did not test.
  payBites({ since, flaw }) {
    const s = this.s,
      w = s.payButton;
    if (!w.since || w.since !== since || w.down) return;
    if (flaw && w.flaw !== flaw && w.bug !== flaw) return; // you found it in time
    if (!flaw && w.bug) return;
    if (this.isNight) return this.soon(12 * 60, 'payBites', { since, flaw }); // people pay during the day
    w.bug = flaw || this.pick(Object.keys(CHECKS));
    w.flaw = '';
    w.calm = s.t + this.b.payButton.calmDays * 1440;
    const who = this.pick(s.accounts)?.name || this.pick(FIRST_NAMES),
      text = this.payWords(FAULTS[w.bug].post),
      post = this.feed({ who, text, shot: w.bug, likes: Math.round(20 + this.rnd() * 60) });
    w.down = { by: who, t: s.t, lost: 0, post: post.id, skipped: !!flaw };
    this.give(this.b.payButton.angry);
    this.alert({
      kind: 'startup',
      title: 'Nobody can pay you',
      text: `${who}: "${text}"`,
      go: 'laptop:pay',
      need: true,
    });
  },
  // Many bugs, and one of them gets into your Pay button.
  payMorning() {
    const s = this.s,
      w = s.payButton,
      B = this.b.payButton;
    if (!w.since || w.down || s.t < w.calm) return;
    if (this.rnd() < clamp((s.bugs - B.safeBugs) * B.chancePerBug, 0, B.chanceMax))
      this.soon(this.between(B.breaksAfter) * 60, 'payBites', { since: w.since });
  },
  payTick(min) {
    const s = this.s,
      w = s.payButton;
    if (!w.told && this.payOpen) {
      w.told = true;
      this.alert({
        kind: 'startup',
        title: 'People ask how to pay',
        text: 'Your app has no Pay button. Build one with your own hands, on your laptop.',
        go: 'laptop:pay',
        need: true,
      });
    }
    if (!w.down) return;
    w.off += min;
    w.down.lost += (this.dailyIncome * min) / 1440;
    const tester = this.atWork.find(p => p.role === 'tester' && this.crew.includes(p)),
      hour = this.minuteOfDay / 60,
      { fromHour, toHour } = this.b.staff;
    if (tester && hour >= fromHour && hour < toHour && s.t - w.down.t > this.b.payButton.testerHours * 60) {
      w.bug = '';
      const lost = this.payWorksAgain();
      this.alert({
        kind: 'team',
        title: tester.name,
        text: `I found the line that stopped the payments, and fixed it. We lost ${money(lost)}.`,
        go: 'laptop:pay',
        need: true,
      });
    }
  },
  payWorksAgain() {
    const w = this.s.payButton,
      { by, post, lost } = w.down,
      p = this.postOf(post);
    if (p) this.commentOn(p, { who: by, text: SORRY });
    w.down = null;
    return Math.round(lost);
  },
  // income: what came in today.
  payNight(income) {
    const w = this.s.payButton;
    if (w.since) w.taken += income;
    if (w.down) this.give({ people: -Math.ceil(this.s.users * this.b.payButton.leave) });
    w.off = 0;
  },
};
