// The screen of your laptop: what your clicks do while you work, and the small models that you train.
// The words are in laptop.js and the numbers under laptop in balance.json.
import { TINY } from '../laptop.js';

// laptopNext: from when the next click counts. run: the model that learns now, { id, done } in hours of compute.
// runs: the models that are ready.
export const fields = () => ({ laptopNext: 0, run: null, runs: [] });

export const rules = {
  // 'build' or 'fix' while you do that at your desk.
  get laptopWork() {
    const a = this.s.queue[0];
    return a?.on && ['build', 'fix'].includes(a.id) ? a.id : '';
  },
  get laptopReady() {
    return !!this.laptopWork && this.s.t >= this.s.laptopNext;
  },
  // You filled a gap in the code, or hit a bug. Returns what it did, as a short text, or '' when it was too early.
  laptopClick(good) {
    if (!this.laptopReady) return '';
    const { gap, points, bugs } = this.b.laptop,
      s = this.s;
    s.laptopNext = s.t + gap;
    if (this.laptopWork === 'fix') {
      s.bugs = Math.max(0, s.bugs - bugs);
      return 'One bug less';
    }
    if (good) this.addPoints(points);
    else s.bugs += 1;
    return good ? `+${points} building points` : '+1 bug';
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
  // A model in the save that does not exist any more.
  dropRun() {
    if (!TINY[this.s.run?.id]) this.s.run = null;
  },
};
