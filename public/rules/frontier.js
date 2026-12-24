// The frontier: AI in the news, and the list of what it cannot do yet. The words are in frontier.js, the numbers under
// frontier in balance.json. Every game rolls its own world: when it starts, what gives you each idea, and in which order.
import { CRACKS, SPARKS, SCENES, NEWS, LABS, PRESS, RELEASES, CHATTER, REPLIES } from '../frontier.js';
import { FIRST_NAMES } from '../story.js';
import { put } from './common.js';

// world: what this game rolled, see rollFrontier. began: the first night is over. why: what you said to yourself that night.
// open: the cracks that you have an idea for. how: what you did when you got the idea. asked: you tried it on the best AI.
// models: the number of the newest model of each lab. best: the lab that is ahead now. released: the day of the last new model. mods: what the news changes, { id: last day }. seen: scenes and news that you had. next: the day of the next idea.
export const fields = () => ({
  lab: {
    world: null,
    began: false,
    why: '',
    open: [],
    how: {},
    asked: {},
    models: Object.fromEntries(Object.entries(LABS).map(([id, x]) => [id, x.from])),
    best: 'openaye',
    released: 0,
    mods: {},
    seen: [],
    next: 0,
    last: 0,
  },
});

export const rules = {
  between([lo, hi]) {
    return lo + this.rnd() * (hi - lo);
  },
  shuffled(list) {
    const from = [...list],
      out = [];
    while (from.length) out.push(...from.splice(Math.floor(this.rnd() * from.length), 1));
    return out;
  },
  rollFrontier() {
    const ids = Object.keys(CRACKS),
      last = ids.at(-1);
    this.s.lab.world = {
      night: this.day + Math.floor(this.between(this.b.frontier.nightIn)),
      // The rhythm comes first and the hardest one last. What lies between is different in every game.
      order: ['rhythm', ...this.shuffled(ids.filter(id => id !== 'rhythm' && id !== last)), last],
      spark: Object.fromEntries(ids.map(id => [id, this.pick(SPARKS[id].filter(x => !x.school || this.atSchool)).id])),
    };
  },

  /* ---- the first night ---- */
  get firstNightNow() {
    const L = this.s.lab;
    return !!L.world && !L.began && this.day >= L.world.night && this.minuteOfDay / 60 >= this.b.frontier.nightHour;
  },
  firstNight(why) {
    const L = this.s.lab;
    if (L.began) return;
    Object.assign(L, { began: true, why, last: this.day, next: this.day + 1 });
  },

  /* ---- the news ---- */
  frontierMorning() {
    const L = this.s.lab;
    if (!L.world) this.rollFrontier();
    for (const id in L.mods) if (L.mods[id] < this.day) delete L.mods[id];
    if (!L.began) return;
    const F = this.b.frontier;
    if (this.day - L.released >= F.releaseAfter && this.rnd() < F.releaseChance) this.releaseModel();
    else if (this.rnd() < F.newsChance) this.frontierNews();
    else {
      const id = this.pick(Object.keys(LABS));
      this.labPost(id, { text: put(this.pick(CHATTER), this.labWords(id)) });
    }
  },
  // Saves from before the labs had their own models.
  upgradeFrontier() {
    const L = this.s.lab;
    for (const [id, x] of Object.entries(LABS)) (L.models ||= {})[id] ??= x.from;
    if (!LABS[L.best]) L.best = 'openaye';
    L.released ??= 0;
  },
  labWords(id) {
    return { lab: LABS[id].lab, model: this.modelOf(id) };
  },
  modelOf(id) {
    return `${LABS[id].model}${id === 'deepseeker' ? '' : ' '}${this.s.lab.models[id]}`;
  },
  // Something about AI on Social. id: a lab, or nothing for the press.
  labPost(id, post) {
    const F = this.b.frontier.likes,
      names = this.shuffled(FIRST_NAMES),
      said = this.shuffled(REPLIES).slice(0, 2 + Math.floor(this.rnd() * 2));
    return this.feed({
      who: id ? LABS[id].lab : PRESS.name,
      ai: id || 'press',
      likes: Math.round(this.between(F)),
      comments: said.map((text, i) => ({ who: names[i], text })),
      ...post,
    });
  },
  // A lab is ahead of the others, until the next one.
  releaseModel(id = this.pick(Object.keys(LABS).filter(x => x !== this.s.lab.best))) {
    const L = this.s.lab;
    L.models[id]++;
    L.best = id;
    L.released = this.day;
    const rest = this.shuffled(Object.keys(LABS).filter(x => x !== id)).slice(0, 3),
      top = 80 + Math.min(18, Math.round(this.day / 4)),
      n = 4 + Math.floor(this.rnd() * 20),
      post = this.labPost(id, {
        text: put(this.pick(RELEASES), { ...this.labWords(id), n }),
        chart: [
          [this.modelOf(id), top],
          ...rest.map((x, i) => [this.modelOf(x), top - 3 - i * 4 - Math.floor(this.rnd() * 3)]),
        ],
      });
    this.alert({
      kind: 'frontier',
      title: `${LABS[id].lab} shows ${this.modelOf(id)}`,
      text: post.text,
      go: `social:${post.id}`,
    });
    this.happened('release');
  },
  // id: only for testing.
  frontierNews(id) {
    const L = this.s.lab,
      left = NEWS.filter(n => (id ? n.id === id : !L.seen.includes(n.id)));
    if (!left.length) return;
    const n = this.pick(left),
      fill = this.labWords(this.pick(Object.keys(LABS)));
    L.seen.push(n.id);
    if (n.mod) L.mods[n.mod] = this.day + n.days - 1;
    const title = put(n.title, fill),
      text = put(n.text, fill),
      post = this.labPost('', { title, text, mod: n.mod });
    this.alert({ kind: 'frontier', title, text, go: `social:${post.id}`, need: !!n.mod });
    if (n.mod) this.happened({ cable: 'cut', light: 'dark' }[n.mod] || n.mod);
  },

  /* ---- ideas and other scenes. They come as surprises, see rules/surprises.js, one a day ---- */
  // The scene that gives you the next idea, on the day it is time for one.
  get ideaDue() {
    const L = this.s.lab;
    if (!L.began || L.last === this.day || this.day < L.next) return;
    const crack = L.world.order.find(id => !L.open.includes(id));
    if (!crack) return;
    const x = SPARKS[crack].find(x => x.id === L.world.spark[crack]);
    // You may have left school since the game rolled it.
    return x && (!x.school || this.atSchool) ? x.id : SPARKS[crack].find(x => !x.school).id;
  },
  // Another scene, on some days without an idea.
  frontierScene() {
    const L = this.s.lab;
    if (!L.open.length || L.last === this.day || this.rnd() >= this.b.frontier.sceneChance) return;
    const left = SCENES.filter(
      x => !L.seen.includes(x.id) && (!x.when || x.when(this.s.story.marks, this.storyFacts(), this.s.machines)),
    );
    return left.length ? this.pick(left).id : undefined;
  },
  // The window of a scene is closed. Whatever you answered, now you have the idea, and your answer stays with it.
  frontierSceneDone(id, choice) {
    const L = this.s.lab,
      crack = Object.keys(SPARKS).find(k => SPARKS[k].some(x => x.id === id));
    if (!crack && !SCENES.some(x => x.id === id)) return;
    L.last = this.day;
    L.seen.push(id);
    if (!crack || L.open.includes(crack)) return;
    L.open.push(crack);
    L.how[crack] = { id, choice };
    L.next = this.day + Math.round(this.between(this.b.frontier.ideaEvery));
    this.alert({
      kind: 'frontier',
      title: 'You have an idea',
      text: CRACKS[crack].idea,
      go: `frontier:${crack}`,
      need: true,
    });
  },
  // You tried it on the best AI there is.
  askedAi(crack) {
    this.s.lab.asked[crack] = 1;
  },
};
