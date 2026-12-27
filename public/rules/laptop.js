// The screen of your laptop: what your clicks do while you work, and the small models that you train.
// The words are in laptop.js and the numbers under laptop in balance.json.
import { TINY, CHOICES } from '../laptop.js';
import { FIRST_START, HANGS, HIT_IT, NOTICED } from '../computers.js';

// laptopNext: from when the next click counts. run: the model that learns now, { id, done } in hours of compute.
// pc: how your computer feels. left: clicks until the old laptop hangs, until: when it works again, line: what you see,
// hit: you hit it already. fresh: a computer that you bought and did not switch on yet.
// runs: the models that are ready. appParts: what your app can do, by the names in CHOICES.
export const fields = () => ({
  laptopNext: 0,
  run: null,
  runs: [],
  appParts: [],
  pc: { left: 5, until: 0, line: '', hit: 0, fresh: '' },
});

export const rules = {
  // 'build' or 'fix' while you do that at your desk.
  get laptopWork() {
    const a = this.s.queue[0];
    return a?.on && ['build', 'fix'].includes(a.id) ? a.id : '';
  },
  get laptopReady() {
    return !!this.laptopWork && !this.hangs && this.s.t >= this.s.laptopNext;
  },
  // You wrote something, or hit a bug. part: what your app can do now, a name in CHOICES.
  // Returns what it did, as a short text, or '' when it was too early.
  laptopClick(good, part) {
    if (!this.laptopReady) return '';
    const { points, bugs, part: more } = this.b.laptop,
      s = this.s;
    s.laptopNext = s.t + this.laptopGap;
    this.mayHang();
    if (this.laptopWork === 'fix') {
      s.bugs = Math.max(0, s.bugs - bugs);
      return 'One bug less';
    }
    if (!good) {
      s.bugs += 1;
      return '+1 bug';
    }
    const first = part && !s.appParts.includes(part),
      n = points + (first ? more : 0);
    if (first) s.appParts.push(part);
    this.addPoints(n);
    return `+${n} building points`;
  },

  /* ---- how it feels ---- */
  // Minutes until your next click counts. A better computer does not make you wait.
  get laptopGap() {
    const { gap, gapBy } = this.b.laptop;
    return Math.round(gap * (gapBy[this.power] ?? 1));
  },
  // The old laptop stops, and you with it.
  get hangs() {
    return this.power < 2 && this.s.t < this.s.pc.until;
  },
  mayHang() {
    const { after, minutes, fromDay } = this.b.laptop.hangs,
      { pc } = this.s;
    if (this.power > 1 || this.day < fromDay || --pc.left > 0) return;
    pc.left = after[0] + Math.floor(this.rnd() * (after[1] - after[0] + 1));
    Object.assign(pc, { until: this.s.t + minutes, line: this.vary('pc.hang', HANGS), hit: 0 });
  },
  hitLaptop() {
    const { pc } = this.s;
    if (!this.hangs || pc.hit) return;
    const good = this.rnd() < this.b.laptop.hangs.hit;
    pc.hit = 1;
    pc.line = this.vary(`pc.${good ? 'yes' : 'no'}`, HIT_IT[good ? 'yes' : 'no']);
    if (good) pc.until = this.s.t;
    return good;
  },
  // A computer that you bought. It waits until you switch it on.
  newComputer(id) {
    if (FIRST_START[id] && this.power <= this.b.shop[id].power) this.s.pc.fresh = id;
  },
  switchOn() {
    const { pc } = this.s,
      name = this.b.shop[pc.fresh]?.name.toLowerCase(),
      p = this.here.length && this.pick(this.here);
    if (!name) return;
    pc.fresh = '';
    this.give({ fun: this.b.laptop.newFun });
    if (p) this.sayLater(p, this.vary('pc.noticed', NOTICED, { pc: name }), 20);
  },

  /* ---- small models ---- */
  get runPart() {
    return this.s.run ? Math.min(1, this.s.run.done / this.b.laptop.models[this.s.run.id]) : 0;
  },
  startRun(id) {
    if (TINY[id] && !this.s.run) this.s.run = { id, done: 0 };
  },
  stopRun() {
    this.s.run = null;
  },
  trainTick(min) {
    const s = this.s;
    if (!s.run) return;
    s.run.done += (this.compute * min) / 60;
    if (this.runPart < 1) return;
    const { id } = s.run,
      first = !s.runs.includes(id);
    s.run = null;
    if (first) {
      s.runs.push(id);
      this.give(this.b.laptop.learned);
    }
    this.alert({
      kind: 'frontier',
      title: `${TINY[id].name} is ready`,
      text: `It says: "${TINY[id].says.at(-1)}"`,
      go: 'laptop:ai',
      need: first,
    });
  },
  // Something in the save that does not exist any more.
  dropParts() {
    this.s.appParts = this.s.appParts.filter(id => CHOICES[id]);
  },
  dropRun() {
    this.dropParts();
    if (!TINY[this.s.run?.id]) this.s.run = null;
  },
};
