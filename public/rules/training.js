// Training an AI of your own: what you crack, the examples, and the plan. The words are in training.js, the numbers under
// training in balance.json. How the world stands before that is in rules/frontier.js.
import { SOURCES, PLACES } from '../training.js';
import { TROUBLES } from '../night.js';
import { clamp, money } from './common.js';
import { newStudy } from './night.js';

// on: the crack that you work on. worth: how much each kind of example teaches, different in every game. known: the kinds that
// you tested. testing: the one that is tested now. today: how good the best AI is at it.
// takes: recordings that you did not listen to yet, [{ kind, seed, flaw, n }], n is how many examples it holds.
// have: examples by kind. poor: how many of them are bad. plan: the last plan. The rest is in rules/night.js.
export const fields = () => ({
  study: {
    on: '',
    worth: {},
    known: {},
    testing: '',
    today: 0,
    takes: [],
    have: {},
    poor: {},
    plan: null,
    ...newStudy(),
  },
});

const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

export const rules = {
  get sources() {
    return SOURCES[this.s.study.on] || {};
  },
  whyStudy(crack) {
    if (!this.s.lab.open.includes(crack)) return 'You have no idea for this yet';
    if (!SOURCES[crack]) return 'First crack the rhythm';
    return '';
  },
  startStudy(crack) {
    const S = this.s.study,
      T = this.b.training;
    if (this.whyStudy(crack) || S.on) return;
    const worth = this.shuffled(T.worth);
    S.on = crack;
    S.today = Math.round(this.between(T.today));
    S.worth = Object.fromEntries(Object.keys(SOURCES[crack]).map((k, i) => [k, worth[i]]));
  },

  /* ---- examples ---- */
  whyRecord(kind) {
    const [from, until] = this.b.training.hours,
      hour = this.minuteOfDay / 60;
    if (!this.sources[kind]) return 'You do not need this now';
    if (this.s.study.takes.length >= this.b.training.waiting) return 'Listen to what you have first';
    return hour < from || hour >= until ? `Between ${from}:00 and ${until}:00` : '';
  },
  recorded(kind) {
    this.addTakes(kind, this.b.training.takes);
    this.alert({
      kind: 'frontier',
      title: 'New recordings',
      text: `${this.sources[kind].name}: listen to them on your laptop, and keep the good ones.`,
      go: 'train:listen',
    });
  },
  addTakes(kind, n) {
    const { takes } = this.s.study,
      { holds, bad, flaws, waiting } = this.b.training;
    for (let i = 0; i < n && takes.length < waiting; i++)
      takes.push({
        kind,
        seed: Math.floor(this.rnd() * 1e6),
        flaw: this.rnd() < bad ? this.pick(flaws) : '',
        n: Math.round(this.between(holds)),
      });
  },
  // Your classmates and your staff record something too, on some days.
  helpersRecord() {
    const kinds = Object.keys(this.sources),
      helpers = this.s.campus.mates.length + this.s.staff.length;
    if (kinds.length && this.rnd() < helpers * this.b.training.helper) this.addTakes(this.pick(kinds), 1);
  },
  // You heard the first one, and decide. Returns what it was.
  sortTake(keep) {
    const S = this.s.study,
      t = S.takes.shift();
    if (!t) return;
    if (keep) {
      S.have[t.kind] = (S.have[t.kind] || 0) + t.n;
      if (t.flaw) S.poor[t.kind] = (S.poor[t.kind] || 0) + t.n;
    }
    return { ...t, keep, right: keep === !t.flaw };
  },
  // A small test shows how much one kind teaches.
  whyTest(kind) {
    const S = this.s.study,
      { needs } = this.b.training.test;
    if (S.known[kind]) return 'Tested';
    if (S.testing) return S.testing === kind ? 'Testing' : 'One test at a time';
    return (S.have[kind] || 0) < needs ? `Needs ${needs} examples` : '';
  },
  startTest(kind) {
    if (!this.sources[kind] || this.whyTest(kind)) return;
    this.s.study.testing = kind;
    this.soon(this.testHours * 60, 'testDone', kind);
  },
  get testHours() {
    const { work, most } = this.b.training.test;
    return Math.ceil(clamp(work / this.compute, 1, most));
  },
  testDone(kind) {
    const S = this.s.study;
    if (S.testing !== kind) return;
    S.testing = '';
    S.known[kind] = 1;
    this.alert({
      kind: 'frontier',
      title: 'The test is ready',
      text: `Now you know how much it learns from this: ${this.sources[kind].name.toLowerCase()}.`,
      go: 'train:examples',
    });
  },

  /* ---- the plan: { kinds, place, nights } ---- */
  get examples() {
    return sum(this.s.study.have);
  },
  whyPlace(id) {
    if (id === 'lab' && !this.atSchool) return 'Only for students';
    if (id === 'cloud' && this.s.lab.mods.cable) return 'The internet cable is cut';
    return '';
  },
  // Compute for one night.
  nightCompute(place) {
    return place === 'home' ? this.compute : this.b.training.places[place].compute;
  },
  // What the nights cost: money, or school points in the lab.
  trainPrice({ place, nights }) {
    const { cost = 0, points = 0 } = this.b.training.places[place],
      { mods } = this.s.lab,
      { dear, cheap } = this.b.machines;
    return {
      cash: Math.round((cost * nights * (mods.dear ? dear : 1) * (mods.cheap ? cheap : 1)) / 100) * 100,
      points: points * nights,
    };
  },
  // How good the model gets, from 0 to 100. more: what would change if you had more of something, see adviceFor.
  // Until you test a kind, the plan takes it for an average one. truth: what it really teaches.
  scoreFor({ kinds, place, nights }, more = {}) {
    const T = this.b.training,
      { have, poor, worth, known } = this.s.study,
      used = kinds.filter(k => have[k] > 0),
      all = used.reduce((a, k) => a + have[k], 0);
    if (!all) return 0;
    const useful =
        used.reduce((a, k) => a + have[k] * (known[k] || more.truth ? worth[k] : 1), 0) *
        (1 + T.variety * (used.length - 1 + (more.mix || 0))) *
        (more.examples || 1),
      dirt = more.clean ? 0 : used.reduce((a, k) => a + (poor[k] || 0), 0) / all,
      power = this.nightCompute(place) * nights * (more.compute || 1),
      skill = T.skills.reduce((a, id) => a + this.skillIn(id), 0) / T.skills.length / this.b.campus.skillMax,
      part = Math.min(T.over, Math.sqrt(useful / T.examples) * Math.pow(power / T.compute, T.power));
    return (
      T.top *
      part *
      (1 - T.dirt * dirt) *
      (1 + T.skill * skill) *
      (1 + T.lesson * Math.min(T.lessons, this.s.study.fails))
    );
  },
  // What the plan says: how good it may get (from, to), and the chance to be better than the best AI today.
  forecast(plan) {
    const T = this.b.training,
      { have, known, today } = this.s.study,
      used = plan.kinds.filter(k => have[k] > 0),
      guess = used.length ? used.filter(k => !known[k]).length / used.length : 1,
      mid = this.scoreFor(plan),
      wide = T.luck + T.unknown * guess,
      from = mid * (1 - wide),
      to = Math.min(100, mid * (1 + wide));
    return { from, to, chance: to > from ? clamp((to - today) / (to - from), 0, 1) : 0, ...this.trainPrice(plan) };
  },
  adviceFor(plan) {
    const { known, have } = this.s.study,
      used = plan.kinds.filter(k => have[k] > 0),
      F = this.forecast(plan);
    if (!used.length) return 'examples';
    if (F.chance >= 0.8) return 'ready';
    if (F.chance > 0.3 && used.some(k => !known[k])) return 'test';
    return this.weakSpot(plan);
  },
  // What would have helped the most.
  weakSpot(plan) {
    const used = plan.kinds.filter(k => this.s.study.have[k] > 0),
      gain = {
        examples: this.scoreFor(plan, { examples: 1.5 }),
        compute: this.scoreFor(plan, { compute: 1.5 }),
        clean: this.scoreFor(plan, { clean: 1 }),
        mix: used.length < 2 ? this.scoreFor(plan, { mix: 2 }) : 0,
      };
    return Object.keys(gain).reduce((a, b) => (gain[b] > gain[a] ? b : a));
  },
  whyPlan(plan) {
    const { cash, points } = this.trainPrice(plan);
    if (this.soldFuture) return 'You sold your future works';
    if (this.s.study.night) return 'It is learning already';
    if (!plan.kinds.some(k => this.s.study.have[k] > 0)) return 'Choose examples first';
    if (points > this.s.campus.points) return `You need ${points} school points`;
    return this.whyPlace(plan.place) || (cash > this.s.cash ? `You need ${money(cash)}` : '');
  },
  // Something in the save that does not exist any more.
  dropStudy() {
    const S = Object.assign(this.s.study, { ...newStudy(), ...this.s.study }), // saves from before the nights
      ok = k => this.sources[k];
    if (!SOURCES[S.on]) S.on = '';
    S.takes = S.takes.filter(t => ok(t.kind));
    if (!ok(S.testing)) S.testing = '';
    if (S.plan && !PLACES[S.plan.place]) S.plan = null;
    if (S.night && (!PLACES[S.night.plan.place] || (S.night.trouble && !TROUBLES[S.night.trouble.id]))) S.night = null;
  },
};
