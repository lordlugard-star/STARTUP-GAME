// How easy it is to pay in your app, and the days when a bug stops the payments. The numbers are under payButton in
// balance.json. Until 0.53.0 you built the Pay button by hand: who has one in an old save keeps what it brings.
import { PAY_POSTS, SORRY } from '../programs.js';
import { FIRST_NAMES } from '../story.js';
import { money, clamp } from './common.js';

// since: when an old button went live. y, label: how it looked. down: { by, t, lost, post, bugs } while nobody can pay.
// off: the minutes without payments today. calm: no new trouble before this time.
export const freshPayButton = () => ({ since: 0, y: 24, label: 'Pay', down: null, off: 0, calm: 0 });
export const fields = () => ({ payButton: freshPayButton() });

export const rules = {
  // The part of your users who pay more because it is easy, or because your code asks them. See payingShare.
  get easyPayShare() {
    const { share, goodLook, thumbFrom } = this.b.payButton,
      { since, y, label } = this.s.payButton,
      good = y >= thumbFrom && String(label).startsWith('Pay');
    return Math.max(since ? share + (good ? goodLook : 0) : 0, (share + goodLook) * this.s.python.pays);
  },
  // The part of today in which people could pay, from 0 to 1.
  get payPart() {
    return 1 - Math.min(1, this.s.payButton.off / 1440);
  },
  // Many bugs, and one of them stops the payments.
  payMorning() {
    const s = this.s,
      w = s.payButton,
      B = this.b.payButton;
    if (!this.launched || !this.weeklyFee || w.down || s.t < w.calm || !(w.since || s.python.list.paid?.on)) return;
    if (this.rnd() < clamp((s.bugs - B.safeBugs) * B.chancePerBug, 0, B.chanceMax))
      this.soon(this.between(B.breaksAfter) * 60, 'payBites');
  },
  payBites() {
    const s = this.s,
      w = s.payButton,
      B = this.b.payButton;
    if (w.down || !this.launched || !this.weeklyFee || s.bugs <= B.safeBugs) return;
    if (this.isNight) return this.soon(12 * 60, 'payBites'); // people pay during the day
    w.calm = s.t + B.calmDays * 1440;
    const who = this.pick(s.accounts)?.name || this.pick(FIRST_NAMES),
      text = this.vary('pay.post', PAY_POSTS, { app: s.name }),
      post = this.feed({ who, text, likes: Math.round(20 + this.rnd() * 60) });
    w.down = { by: who, t: s.t, lost: 0, post: post.id, bugs: s.bugs };
    this.give(B.angry);
    this.alert({
      kind: 'startup',
      title: 'Nobody can pay you',
      text: `A bug got into the payments. ${who}: "${text}" Remove ${B.repairBugs} bugs to repair it.`,
      go: 'laptop:bugs',
      need: true,
    });
  },
  payTick(min) {
    const s = this.s,
      w = s.payButton,
      { testerHours, repairBugs } = this.b.payButton;
    if (!w.down) return;
    w.off += min;
    w.down.lost += (this.dailyIncome * min) / 1440;
    if (s.bugs <= Math.max(0.5, w.down.bugs - repairBugs)) return this.payWorksAgain('You fixed it');
    const tester = this.atWork.find(p => p.role === 'tester' && this.crew.includes(p)),
      hour = this.minuteOfDay / 60,
      { fromHour, toHour } = this.b.staff;
    if (tester && hour >= fromHour && hour < toHour && s.t - w.down.t > testerHours * 60)
      this.payWorksAgain(tester.name);
  },
  payWorksAgain(by) {
    const w = this.s.payButton,
      p = this.postOf(w.down.post),
      lost = Math.round(w.down.lost);
    if (p) this.commentOn(p, { who: w.down.by, text: this.vary('pay.sorry', SORRY) });
    w.down = null;
    this.alert({
      kind: 'startup',
      title: by,
      text: `People can pay again. It cost you ${money(lost)}.`,
      go: 'laptop:bugs',
      once: true,
    });
  },
  payNight() {
    const w = this.s.payButton;
    if (w.down) this.give({ people: -Math.ceil(this.s.users * this.b.payButton.leave) });
    w.off = 0;
  },
  // Saves from when you built the button: a broken one works again, one that was not finished is gone.
  upgradePayButton() {
    for (const x of [this.s, ...this.s.parked]) {
      const w = x.payButton;
      if (!w || !('stage' in w)) continue;
      const { since, y, label, off, calm } = w;
      x.payButton = since ? { since, y, label, down: null, off, calm } : freshPayButton();
    }
  },
};
