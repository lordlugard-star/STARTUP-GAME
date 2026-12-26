// The screen of your laptop: what your clicks do while you work, and the small models that you train.
// The words are in laptop.js and the numbers under laptop in balance.json.
import { TINY, CHOICES } from '../laptop.js';

// laptopNext: from when the next click counts. run: the model that learns now, { id, done } in hours of compute.
// runs: the models that are ready. appParts: what your app can do, by the names in CHOICES.
export const fields = () => ({ laptopNext: 0, run: null, runs: [], appParts: [] });

export const rules = {
  // 'build' or 'fix' while you do that at your desk.
  get laptopWork() {
    const a = this.s.queue[0];
    return a?.on && ['build', 'fix'].includes(a.id) ? a.id : '';
  },
  get laptopReady() {
    return !!this.laptopWork && this.s.t >= this.s.laptopNext;
  },
  // You wrote something, or hit a bug. part: what your app can do now, a name in CHOICES.
  // Returns what it did, as a short text, or '' when it was too early.
  laptopClick(good, part) {
    if (!this.laptopReady) return '';
    const { gap, points, bugs, part: more } = this.b.laptop,
      s = this.s;
    s.laptopNext = s.t + gap;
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
