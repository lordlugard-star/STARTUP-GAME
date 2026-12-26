// The game house: pool with or without money, darts, and the okada game. Also okada work, which is the same ride for real.
import { RIVALS, FIRST_WIN, CAUGHT } from '../play.js';
import { money } from './common.js';

// match: the pool game you are in. If you close the game in the middle, the money is gone. beaten: rivals you won against.
// playing: minutes that already went by at the pool table, see playTick.
export const fields = () => ({ playing: 0, match: null, beaten: {}, poolGames: 0, best: { darts: 0, rush: 0 } });

export const rules = {
  // A steady hand needs sleep. Practice helps you to see further. Both are 0 to 1.
  get steady() {
    return Math.min(1, this.s.needs.energy / 35);
  },
  get practice() {
    return Math.min(1, this.s.poolGames / 12);
  },
  whyPlay(game) {
    const P = this.b.play;
    if (this.s.cash < P.cost[game]) return `You need ${money(P.cost[game])}`;
    return this.s.needs.energy < 8 ? 'Too tired to stand' : '';
  },
  whyStake(rival, stake) {
    return this.s.cash < stake + this.b.play.cost.pool ? 'Not enough cash' : '';
  },
  // While you play pool, your secretary can reach you, so the time of the game goes by bit by bit and not only at the
  // end. seconds: real ones. all: how long a game takes.
  playTick(seconds, all) {
    if (!this.secretary) return;
    const min = Math.min(seconds * this.b.play.minutesPerSecond, all - this.s.playing);
    if (min <= 0) return;
    this.s.playing += min;
    this.step(min);
  },
  // What is left of the time when the game is over.
  playRest(all) {
    const left = Math.max(0, all - this.s.playing);
    this.s.playing = 0;
    return left;
  },
  startPool(rival, stake) {
    if (!RIVALS[rival].stakes.includes(stake) || this.whyStake(rival, stake)) return false;
    this.book(-this.b.play.cost.pool - stake, 'games');
    this.s.match = { rival, stake };
    return true;
  },
  // Returns what you got, for the last screen.
  endPool(won) {
    const s = this.s,
      m = s.match;
    if (!m) return null;
    s.match = null;
    s.poolGames++;
    this.book(won ? m.stake * 2 : 0, 'games');
    const first = won && !s.beaten[m.rival] ? FIRST_WIN[m.rival] : null;
    if (won) s.beaten[m.rival] = (s.beaten[m.rival] || 0) + 1;
    if (first) this.give(first.fx);
    this.give(won ? { fun: 35, company: 20 } : { fun: m.stake ? 5 : 20, company: 20 });
    this.leaveGames(this.playRest(this.b.play.minutes.pool));
    return { cash: won ? m.stake * 2 : 0, lost: won ? 0 : m.stake, first: first?.text };
  },
  // The table closed by a mistake of ours: you get everything back.
  poolBroke() {
    const m = this.s.match;
    this.s.match = null;
    this.s.playing = 0;
    if (m) this.book(this.b.play.cost.pool + m.stake, 'games');
  },
  // Pool on your phone: no money, and nobody sees you.
  whyPhonePool() {
    const a = this.s.queue[0];
    if (a?.on && ['class', 'shift', 'sleep', 'collapse'].includes(a.id)) return 'Not now. You are busy.';
    return this.s.needs.energy < 8 ? 'You are too tired to see the balls.' : '';
  },
  phonePoolDone(alone) {
    const P = this.b.play;
    if (!alone) this.s.poolGames++;
    this.give({ fun: P.phonePoolFun });
    this.step(this.playRest(P.minutes.phonePool));
  },
  payGame(game) {
    this.book(-this.b.play.cost[game], 'games');
  },
  // points: 0 to 150.
  dartsDone(points) {
    const P = this.b.play,
      s = this.s,
      record = points > s.best.darts,
      prize = points >= P.dartsPrizeFrom ? P.dartsPrize : 0;
    if (record) s.best.darts = points;
    this.book(prize, 'games');
    this.give({ fun: 18, company: 8 });
    this.leaveGames(P.minutes.darts);
    return { record, prize };
  },
  rushDone(metres) {
    const record = metres > this.s.best.rush;
    if (record) this.s.best.rush = metres;
    this.give({ fun: 25 });
    this.leaveGames(this.b.play.minutes.rush);
    return { record, prize: 0 };
  },
  // Time passes while you play. In class time, somebody may tell your parents.
  leaveGames(minutes) {
    const hour = Math.floor(this.minuteOfDay / 60),
      hiding = this.atSchool && this.weekday < 5 && hour >= 7 && hour < 14 && !this.s.today.class && !this.onLeave;
    if (hiding && this.rnd() < this.b.play.seenChance) {
      this.addTrust(this.b.play.seenTrust);
      this.tell('dad', CAUGHT.replace('{hour}', `${hour}:00`));
    }
    this.step(minutes);
  },

  /* ---- okada work ---- */
  whyOkada() {
    if (this.s.today.okada) return 'Done for today';
    return this.s.needs.energy < 25 ? 'Too tired to ride' : '';
  },
  startOkada() {
    this.s.today.okada = 1;
  },
  okadaDone(metres) {
    const P = this.b.play,
      own = this.has('bike'),
      pay = Math.round((Math.min(P.okadaMax, metres * P.okadaPerMetre) * (own ? P.okadaOwnBike : 1)) / 100) * 100,
      repair = metres < P.okadaCrashUnder ? P.okadaRepair : 0;
    this.book(pay - repair, 'okada');
    this.give({ energy: -12, food: -5, fun: 5, company: 8 });
    this.step(P.minutes.okada);
    return { pay, repair };
  },
};
