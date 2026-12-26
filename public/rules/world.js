// The world on Social: people with their own lives, in stories that go on by the clock, meet each other, and answer to what
// you do. The words are in world-stories.js and world-people.js, the numbers under world in balance.json.
import { TALES, ECHO, SMALL, MIX, AI_MIX } from '../world-stories.js';
import { GIVEN_NAMES, LAST_NAMES, TOWNS, MADE, WORK, BACK } from '../world-people.js';
import { LABS, PRESS } from '../frontier.js';
import { put } from './common.js';

// people: { id, name, job, app: a place in MADE }. tales: the stories that run now, { k, id, cast, words, step, turn, last }.
// turn counts the jumps, so that a step which was planned before a jump does not come any more. last: who wrote last, and what.
// seen: { story: the day it began }. used: the texts that came last, by their place. was: what WATCH counted last time.
export const fields = () => ({ world: { people: [], tales: [], seen: {}, used: [], was: null, k: 1 } });

// What others notice about you. When a number goes up, it happened. See "after" in world-stories.js.
const WATCH = {
  launch: sim => sim.total(() => +sim.launched),
  users: sim => {
    const users = sim.allUsers;
    return [15, 40, 100, 200, 400, 800, 1500, 3000].filter(n => users >= n).length;
  },
  raised: ({ s }) =>
    s.raised.length +
    s.rounds.length +
    s.deals.length +
    Object.values(s.net.letters).filter(l => l.state === 'in').length,
  broken: ({ s }) => s.machines.faults.length,
  missed: sim => (sim.atSchool ? sim.missedNow : 0),
  crack: ({ s }) => s.lab.open.length,
  trained: ({ s }) => s.runs.length + s.study.models.length,
  staff: ({ s }) => s.staff.length,
  prize: ({ s }) => s.prizes || 0,
};
const FEW = 240; // how many texts it remembers, so that they do not come back soon

export const rules = {
  // The clock of the world. It runs in every game, also in saves from before.
  startWorld() {
    if (!this.s.soon.some(x => x.rule === 'worldTurns')) this.soon(30, 'worldTurns');
  },
  worldTurns() {
    const W = this.s.world,
      { every, live, small } = this.b.world;
    this.soon(this.between(every), 'worldTurns');
    this.watchYou();
    if (W.tales.length < live) this.newTale();
    if (this.rnd() < small) this.smallPost();
  },
  get worldFacts() {
    const { lab } = this.s;
    return {
      school: this.atSchool,
      mods: lab.mods,
      sinceRelease: this.day - lab.released,
      crack: id => lab.open.includes(id),
    };
  },
  watchYou() {
    const W = this.s.world,
      now = Object.fromEntries(Object.entries(WATCH).map(([id, count]) => [id, count(this)])),
      was = W.was;
    W.was = now;
    if (was) for (const id in now) if (now[id] > (was[id] ?? 0)) this.happened(id);
  },

  /* ---- people ---- */
  // kind: builder, student, worker or investor. Often somebody that you saw before.
  someone(kind, not = []) {
    const W = this.s.world,
      busy = new Set(W.tales.flatMap(t => Object.values(t.cast))),
      free = W.people.filter(p => p.kind === kind && !not.includes(p.id) && !busy.has(p.id));
    if (free.length > 2 && this.rnd() < this.b.world.known) return this.pick(free);
    const given = this.pick(GIVEN_NAMES),
      name = `${given} ${this.pick(LAST_NAMES.filter(x => !W.people.some(p => p.name === `${given} ${x}`)))}`,
      p = { id: W.k++, kind, name };
    if (kind === 'builder') {
      const taken = W.people.map(x => x.app),
        left = MADE.map((_, i) => i).filter(i => !taken.includes(i));
      p.app = this.pick(left.length ? left : MADE.map((_, i) => i));
      p.job = `Building ${MADE[p.app][0]}`;
    } else p.job = this.pick(WORK[kind]);
    W.people.push(p);
    // The town is not endless: somebody who is in no story now moves away.
    if (W.people.length > this.b.world.people) {
      const i = W.people.findIndex(x => x !== p && !busy.has(x.id) && !not.includes(x.id));
      if (i >= 0) W.people.splice(i, 1);
    }
    return p;
  },
  personOf(id) {
    return this.s.world.people.find(p => p.id === +id);
  },

  /* ---- stories ---- */
  taleFits(id, why) {
    const T = TALES[id],
      { seen, tales } = this.s.world;
    return (
      !tales.some(t => t.id === id) &&
      (seen[id] === undefined || this.day - seen[id] >= (T.again ?? this.b.world.again)) &&
      (!T.ai || this.s.lab.began) &&
      (why ? !!T.after?.includes(why) : !T.after) &&
      (!T.when || T.when(this.worldFacts))
    );
  },
  newTale() {
    const { seen } = this.s.world,
      can = Object.keys(TALES).filter(id => this.taleFits(id)),
      // What you did not see for a long time comes first.
      worth = id => (TALES[id].weight || 1) * (seen[id] === undefined ? 3 : 1);
    if (can.length) this.startTale(this.pickBy(can, worth));
  },
  pickBy(list, worth) {
    let n = this.rnd() * list.reduce((a, x) => a + worth(x), 0);
    return list.find(x => (n -= worth(x)) < 0) ?? list.at(-1);
  },
  // from: the story that it comes out of. The same people go on.
  startTale(id, from) {
    const T = TALES[id],
      W = this.s.world,
      cast = {};
    for (const [role, kind] of Object.entries(T.cast || {})) {
      const old = this.personOf(from?.cast[role]);
      cast[role] = (
        old && (kind !== 'builder' || old.app !== undefined) ? old : this.someone(kind, Object.values(cast))
      ).id;
    }
    const [lab, lab2] = this.shuffled(Object.keys(LABS)),
      t = {
        k: W.k++,
        id,
        cast,
        words: {
          lab: from?.words.lab || lab,
          lab2: from?.words.lab2 || lab2,
          place: this.pick(TOWNS),
          n: 3 + Math.floor(this.rnd() * 17),
          many: 200 + Math.floor(this.rnd() * 700),
          k: 2 + Math.floor(this.rnd() * 58),
        },
        turn: 0,
      };
    W.seen[id] = this.day;
    W.tales.push(t);
    this.planStep(t, 'start');
    return t;
  },
  planStep(t, step, wait) {
    wait ||= TALES[t.id][step].wait || this.b.world.wait;
    t.turn++;
    this.soon(this.between(wait) * 60, 'taleStep', { k: t.k, turn: t.turn, step });
  },
  // Every {word} of a story. who: the person that writes.
  taleWords(t, who) {
    const { lab, lab2, ...rest } = t.words,
      a = this.labWords(lab),
      b = this.labWords(lab2),
      app = p => (p?.app === undefined ? null : MADE[p.app]),
      cast = Object.fromEntries(Object.entries(t.cast).map(([role, id]) => [role, this.personOf(id)?.name])),
      own = app(this.personOf(t.cast.hero)) || app(this.personOf(t.cast.app)) || app(who) || MADE[0],
      other = app(this.personOf(t.cast.rival)) || app(this.personOf(t.cast.partner));
    return {
      ...rest,
      ...cast,
      lab: a.lab,
      model: a.model,
      lab2: b.lab,
      model2: b.model,
      app: own[0],
      line: own[1],
      users: own[4],
      app2: other?.[0],
      me: this.s.name,
      it: this.idea?.short || 'something new',
    };
  },
  // The one of these texts that you did not read for the longest time. key: where they are.
  rarely(key, texts) {
    const { used } = this.s.world,
      age = i => used.lastIndexOf(`${key}.${i}`),
      old = Math.min(...texts.map((_, i) => age(i))),
      i = this.pick(texts.map((_, i) => i).filter(i => age(i) === old));
    used.push(`${key}.${i}`);
    if (used.length > FEW) used.shift();
    return texts[i];
  },
  taleStep({ k, turn, step }) {
    const W = this.s.world,
      t = W.tales.find(t => t.k === k),
      T = t && TALES[t.id],
      x = T?.[step];
    if (!x || t.turn !== turn) return;
    t.step = step;
    if (x.rule) this[x.rule](t);
    if (x.text) this.talePost(t, x, step);
    if (x.mod) this.s.lab.mods[x.mod[0]] = this.day + x.mod[1] - 1;
    if (x.fx) this.give(x.fx);
    if (x.tell) this.tell(this.personOf(t.cast[x.by] || t.cast.hero).name, put(this.pick(x.tell), this.taleWords(t)));
    if (x.says) this.happened(x.says, t);
    if (x.then && !W.tales.some(y => y.id === x.then)) this.startTale(x.then, t);
    const next = Object.keys(x.next || {});
    if (next.length)
      this.planStep(
        t,
        this.pickBy(next, id => x.next[id]),
      );
    // Something that others can still answer to stays a while.
    else if (!T.on) W.tales = W.tales.filter(y => y !== t);
    else this.soon(this.b.world.stays * 1440, 'endTale', t.k);
  },
  endTale(k) {
    this.s.world.tales = this.s.world.tales.filter(t => t.k !== k);
  },
  talePost(t, x, step) {
    const { by } = x,
      lab = { lab: t.words.lab, lab2: t.words.lab2, press: '' }[by],
      who = lab === undefined && (this.personOf(t.cast[by]) || this.someone('worker', Object.values(t.cast))),
      words = this.taleWords(t, who),
      key = `${t.id}.${step}`,
      hero = this.personOf(t.cast.hero),
      app = MADE[hero?.app],
      name = who ? who.name : lab ? words[by] : PRESS.name,
      B = this.b.world,
      about = {
        text: put(this.rarely(key, x.text), words),
        ...(x.title && { title: put(this.pick(x.title), words) }),
        ...(x.mod && { mod: x.mod[0] }),
        ...(x.app && { app: { name: app[0], line: app[1], look: app[2], color: app[3] } }),
        ...(x.raised && {
          raised: { cash: Math.round(this.between(B.raised)) * 1e6, from: words.investor, for: app[0] },
        }),
        // Shows what it answers to.
        ...(t.last && t.last.who !== name && { quote: t.last }),
        ...(x.choices && { tale: { k: t.k, id: t.id, step } }),
        comments: this.backTalk(x.back || (lab === undefined ? 'think' : 'ai')),
      },
      post = who
        ? this.feed({
            who: name,
            job: who.job,
            person: who.id,
            likes: Math.round(12 + this.rnd() ** 2 * B.likes),
            ...about,
          })
        : this.labPost(lab, about);
    t.last = { who: name, text: post.title || post.text };
    if (x.mod)
      this.alert({ kind: 'frontier', title: post.title, text: post.text, go: `social:${post.id}`, need: true });
    else if (x.fx || TALES[t.id].you)
      this.alert({ kind: 'social', title: `${name} writes about you`, text: post.text, go: `social:${post.id}` });
  },
  // A few comments. kind: a list in BACK.
  backTalk(kind) {
    const names = this.shuffled(GIVEN_NAMES);
    return Array.from({ length: 1 + Math.floor(this.rnd() * 3) }, (_, i) => ({
      who: names[i],
      text: this.rarely(`back.${kind}`, BACK[kind]),
    }));
  },
  // Something happened: in a story, in the news, or in your life. The others hear about it.
  happened(what, from) {
    const W = this.s.world;
    for (const t of W.tales) {
      const step = t !== from && TALES[t.id].on?.[what];
      if (step && t.step !== step) this.planStep(t, step);
    }
    for (const id of Object.keys(TALES)) if (this.taleFits(id, what)) this.startTale(id);
    const list = ECHO[what];
    if (!list) return;
    const n = 1 + Math.floor(this.rnd() * Math.min(2, list.length)),
      hero = this.personOf(from?.cast.hero);
    for (let i = 0; i < n; i++)
      this.soon(this.between(this.b.world.echo) * 60, 'echo', {
        what,
        star: MADE[hero?.app]?.[0],
        lab: from?.words.lab || this.s.lab.best,
        not: hero?.id,
      });
  },
  echo({ what, star, lab, not }) {
    const texts = ECHO[what].map(x => (x.includes('{star}') && !star ? '' : x)),
      who = this.someone('builder', [not]);
    if (texts.every(x => !x)) return;
    const text = this.rarely(`echo.${what}`, texts.filter(Boolean));
    this.ownPost(who, text, { star, ...this.labWords(lab), me: this.s.name });
  },
  // A post that is not part of a story. words: more than what the person knows.
  ownPost(who, text, words = {}) {
    const app = MADE[who.app];
    this.feed({
      who: who.name,
      job: who.job,
      person: who.id,
      text: put(text, {
        app: app[0],
        users: app[4],
        place: this.pick(TOWNS),
        n: 3 + Math.floor(this.rnd() * 17),
        many: 200 + Math.floor(this.rnd() * 700),
        ...words,
      }),
      likes: Math.round(5 + this.rnd() ** 2 * this.b.world.likes * 0.5),
      comments: this.backTalk(this.rnd() < 0.5 ? 'good' : 'think'),
    });
  },
  smallPost() {
    const mix = (key, parts) => parts.map((x, i) => this.rarely(`${key}${i}`, x)).join(' '),
      roll = this.rnd(),
      [id, id2] = this.shuffled(Object.keys(LABS));
    if (this.s.lab.began && roll < 0.3) {
      const { place, n } = { place: this.pick(TOWNS), n: 3 + Math.floor(this.rnd() * 17) };
      this.labPost('', {
        text: put(mix('ai', AI_MIX), { ...this.labWords(id), lab2: LABS[id2].lab, place, n }),
        comments: this.backTalk('ai'),
      });
    } else if (roll < 0.5) this.ownPost(this.someone('builder'), this.rarely('small', SMALL));
    else this.ownPost(this.someone('builder'), mix('mix', MIX));
  },
  // A new model, as a step of a story.
  releaseNow(t) {
    this.releaseModel(t.words.lab);
  },

  /* ---- what you do in a story ---- */
  // The choices under a post, while the story still waits for them.
  taleChoices(p) {
    const t = p.tale && p.chose === undefined && this.s.world.tales.find(t => t.k === p.tale.k);
    return t && t.step === p.tale.step
      ? TALES[t.id][t.step].choices.map(([label]) => put(label, this.taleWords(t)))
      : [];
  },
  chooseTale(postId, i) {
    const p = this.postOf(postId);
    if (!p || !this.taleChoices(p)[i]) return;
    const t = this.s.world.tales.find(t => t.k === p.tale.k),
      [label, step, after, fx] = TALES[t.id][t.step].choices[i],
      words = this.taleWords(t);
    p.chose = put(label, words);
    p.after = put(after, words);
    p.fx = this.realFx(fx);
    this.give(p.fx);
    this.planStep(t, step);
  },
  // Stories and people in the save that do not exist any more.
  dropTales() {
    const W = this.s.world;
    W.people = W.people.filter(p => p.app === undefined || MADE[p.app]);
    W.tales = W.tales.filter(t => TALES[t.id] && Object.values(t.cast).every(id => this.personOf(id)));
    for (const id in W.seen) if (!TALES[id]) delete W.seen[id];
  },
};
