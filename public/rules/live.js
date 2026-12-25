// You stand in front of people and record them: listen, say hello, go closer, and choose the good moment. The words are in
// live.js, the numbers under live in balance.json, the scene in ui/live.js. What a recording is worth: rules/training.js.
import { BANDS } from '../live.js';

// live: while you are there. { kind, seed, bars, sign, met, close, tip, taken, take }
// sign: what goes wrong next. met: you said hello. tip: you gave them something. take: what you recorded and did not judge yet.
// bands: the ones who know you, { kind: { tip } }.
export const fields = () => ({ live: null, bands: {} });

export const rules = {
  startLive(kind) {
    const s = this.s,
      known = s.bands[kind];
    s.today.record = (s.today.record || 0) + 1;
    s.did.record = 1;
    s.live = {
      kind,
      seed: Math.floor(this.rnd() * 1e6),
      bars: 0,
      sign: '',
      met: !!known,
      close: !!known,
      tip: !!known?.tip,
      taken: 0,
      take: null,
    };
  },
  // The next few seconds of music. Trouble always shows itself one bar before.
  nextBar() {
    const L = this.s.live,
      B = this.b.live,
      flaw = L.sign;
    L.bars++;
    if (L.bars % B.song === 0) L.seed = Math.floor(this.rnd() * 1e6);
    const quiet = flaw || L.bars <= B.start;
    L.sign = !quiet && this.rnd() < (L.tip ? B.calm : B.trouble) ? this.pick(this.b.training.flaws) : '';
    return { kind: L.kind, seed: L.seed, flaw, sign: L.sign };
  },
  whyCloser() {
    return this.s.live.met ? '' : 'Say hello first';
  },
  goCloser() {
    if (!this.whyCloser()) this.s.live.close = true;
  },
  // tip: you give them a little money, and they play for you.
  sayHello(tip) {
    const { live: L, bands } = this.s,
      { cost } = this.b.live;
    if (L.met || (tip && this.s.cash < cost)) return;
    if (tip) this.book(-cost, 'street');
    L.met = true;
    L.tip = !!tip;
    bands[L.kind] = { tip: L.tip };
  },
  whyRecordNow() {
    return this.s.live.taken >= this.b.training.takes ? 'They need a rest now' : '';
  },
  // How many examples so many seconds hold. From far away you hear the park more than the music.
  liveExamples(secs) {
    const B = this.b.live;
    return Math.round(Math.min(secs, B.most) * B.each * (this.s.live.close ? 1 : B.far));
  },
  // You stop recording. flaw: what went wrong while it ran.
  liveTake(secs, flaw) {
    const L = this.s.live;
    if (this.whyRecordNow() || L.take || secs < this.b.live.least) return;
    L.taken++;
    L.take = { kind: L.kind, seed: L.seed, flaw, n: this.liveExamples(secs) };
  },
  // Returns what it was, like sortTake.
  judgeLive(keep) {
    const L = this.s.live;
    if (!L.take) return;
    this.s.study.takes.unshift(L.take);
    L.take = null;
    return this.sortTake(keep);
  },
  leaveLive() {
    const { energy, fun, company, minutes } = this.b.careActions.record;
    this.s.live = null;
    this.give({ energy, fun, company });
    this.step(minutes);
  },
  // Something in the save that does not exist any more.
  dropLive() {
    if (!BANDS[this.s.live?.kind] || !this.sources[this.s.live.kind]) this.s.live = null;
  },
};
