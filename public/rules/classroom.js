// A class while it goes on: what you do with your time, and the things that pop up. The words are in classroom.js and
// subject-tasks.js. What you take home from a class is in school.js, and the list with the names in register.js.
import { SUBJECTS } from '../lessons.js';
import { QUIZ } from '../moments.js';
import { CLASSMATES } from '../schools.js';
import { ANY, CHATS, SLEEPY, MODES, RIGHT, RIGHT_BUSY, WRONG } from '../classroom.js';
import { TASKS } from '../subject-tasks.js';
import { clamp, put } from './common.js';

// lecture: the class you sit in now. mode: listen, laptop or friends. heard: the minutes you listened.
// beats: the minutes at which something still happens. listAt: when the register comes. card: what is on the screen now.
// seenClass: what popped up before. It comes back only when you have seen everything of its kind.
export const fields = () => ({ lecture: null, seenClass: [] });

const inOrder = a => a.length > 1 && a.every((v, i) => v === i),
  EVENTS = { any: ANY, sleepy: SLEEPY },
  ONE_BY_ONE = Object.fromEntries(
    Object.entries(CHATS).flatMap(([who, list]) => list.map((e, i) => [`${who}.${i}`, { ...e, mate: who }])),
  );

export const rules = {
  startLecture(a) {
    const s = this.s,
      p = this.plan,
      C = this.b.classroom,
      long = this.b.careActions.class.minutes;
    s.lecture = null;
    if (!p || p.exam) return;
    const paper = !!this.paper,
      n = a.sleepy ? 1 : paper ? C.withPaper : C.least + Math.floor(this.rnd() * (C.most - C.least + 1));
    s.lecture = {
      mode: a.sleepy ? 'sleep' : 'listen',
      late: !!a.late, // no chair left: you stand at the door, and hear nothing that helps
      heard: 0,
      beats: Array.from({ length: n }, (_, i) => Math.round(((i + 0.3 + this.rnd() * 0.6) / n) * long)),
      listAt: Math.round((0.1 + this.rnd() * 0.75) * long),
      card: a.sleepy || paper ? null : { kind: 'open' },
      last: '',
    };
    if (a.sleepy) this.listPasses();
  },
  // What is on the screen now, or nothing. Only while you really sit in class.
  get classCard() {
    const a = this.s.queue[0];
    return a?.on && a.id === 'class' ? this.s.lecture?.card || null : null;
  },
  get canSwitch() {
    const a = this.s.queue[0],
      L = this.s.lecture;
    return !!(a?.on && a.id === 'class' && L && L.mode !== 'sleep');
  },
  whyMode(mode) {
    return mode === 'laptop' && !this.s.idea ? 'Choose what to build first' : '';
  },
  classMode(mode) {
    if (!this.canSwitch || !MODES[mode] || this.whyMode(mode)) return;
    this.s.lecture.mode = mode;
    if (this.s.lecture.card?.kind === 'open') this.s.lecture.card = null;
    // What happened while you worked is over.
    this.s.lecture.beats = this.s.lecture.beats.filter(m => m > this.s.queue[0].m);
  },

  // Every step of the clock in class. min: the minutes that just went by.
  lectureTick(a, min) {
    const L = this.s.lecture,
      C = this.b.classroom,
      n = this.s.needs,
      hours = min / 60;
    if (!L) return;
    if (L.mode === 'listen') L.heard += min;
    if (L.mode === 'laptop') this.workInClass(hours);
    if (L.mode === 'friends') for (const [k, v] of Object.entries(C.friendsPerHour)) n[k] = clamp(n[k] + v * hours);
    if (L.card) return;
    if (a.m >= L.listAt && !this.s.list.state) return this.listComes();
    if (L.mode === 'laptop') return; // you work, so nothing in class asks for you
    if (a.m >= L.beats[0]) {
      L.beats.shift();
      L.card = this.nextCard();
    }
  },
  // Slower than at your own desk, because you do it under the table.
  workInClass(hours) {
    const { buildPoints, bugs } = this.b.workActions.build.perHour,
      v = this.workSpeed * hours * this.b.classroom.laptopSpeed;
    if (!this.s.idea) return;
    this.addPoints(buildPoints * v * this.ideaSpeed);
    this.s.bugs += bugs * v * (1 - this.boost('physics'));
  },

  /* ---- what pops up ---- */
  // Everything of one kind that can happen today.
  classPool(kind) {
    const p = this.plan,
      T = TASKS[p.id],
      fits = e => !e.idea || this.s.idea,
      ids = list => Object.keys(list).filter(k => !list[k].choices || fits(list[k]));
    if (EVENTS[kind]) return ids(EVENTS[kind]);
    if (kind === 'chat') return ids(ONE_BY_ONE);
    if (kind === 'subject') return ids(T.events).map(k => `${p.id}.${k}`);
    if (kind !== 'question') return ids(T[kind]).map(k => `${p.id}.${k}`);
    // Questions about the lessons that you had until now, and a few that every lecturer asks.
    const { lessons } = SUBJECTS[p.id],
      now = lessons.indexOf(p.lesson);
    return [
      ...lessons.slice(0, now + 1).flatMap((l, i) => l.quiz.map((_, n) => `${p.id}.${i}.${n}`)),
      ...QUIZ.map((_, i) => `quiz.${i}`),
    ];
  },
  nextCard() {
    const s = this.s,
      L = s.lecture,
      C = this.b.classroom,
      mode = L.late && L.mode === 'listen' ? 'door' : L.mode,
      odds = Object.entries(C.odds[mode]).filter(
        ([k]) => k !== L.last && this.classPool(k).length && !(L.late && (k === 'question' || k === 'subject')),
      );
    let r = this.rnd() * odds.reduce((sum, [, v]) => sum + v, 0);
    const [kind] = odds.find(([, v]) => (r -= v) < 0) || odds.at(-1);
    L.last = kind;
    return this.newCard(kind);
  },
  newCard(kind) {
    const s = this.s,
      all = this.classPool(kind),
      seen = id => s.seenClass.includes(`${kind}:${id}`);
    let left = all.filter(id => !seen(id));
    if (!left.length) {
      s.seenClass = s.seenClass.filter(x => !all.some(id => x === `${kind}:${id}`));
      left = all;
    }
    // The lesson of today comes first.
    const { id: subject, lesson } = this.plan,
      today = `${subject}.${SUBJECTS[subject].lessons.indexOf(lesson)}.`,
      fresh = kind === 'question' ? left.filter(id => id.startsWith(today)) : [],
      id = this.pick(fresh.length ? fresh : left),
      card = { kind, id };
    s.seenClass.push(`${kind}:${id}`);
    if (kind === 'sums') {
      const [q, a] = TASKS[subject].sums[id.split('.')[1]]((a, b) => a + Math.floor(this.rnd() * (b - a + 1)));
      return { ...card, q, a };
    }
    const { list } = this.cardInfo(card);
    if (list) card.mix = this.mixed(list.length);
    return card;
  },
  // The numbers from 0 to n - 1, never in their own order.
  mixed(n) {
    const out = [...Array(n).keys()];
    do {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(this.rnd() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
    } while (inOrder(out));
    return out;
  },
  // The words of a card. An event has choices. A task has a question, and a list with the right answer first.
  cardInfo({ kind, id, q, a } = {}) {
    const [group, one, two] = String(id).split('.'),
      T = TASKS[group];
    if (EVENTS[kind]) return EVENTS[kind][id];
    if (kind === 'chat') return ONE_BY_ONE[id];
    if (kind === 'subject') return T?.events[one];
    if (kind === 'sums') return { q, answer: a };
    if (kind === 'orders' && T?.orders[one]) return { q: T.orders[one][0], list: T.orders[one].slice(1) };
    if (kind === 'spots' && T?.spots[one]) {
      const [q, right, why, ...others] = T.spots[one];
      return { q, why, list: [right, ...others] };
    }
    if (kind === 'question') {
      const quiz = group === 'quiz' ? QUIZ[one] : SUBJECTS[group]?.lessons[one]?.quiz[two];
      return quiz && { q: quiz[0], list: quiz.slice(1) };
    }
    return undefined;
  },
  classWords(text) {
    return put(text, { by: this.plan?.subject.by || 'The lecturer' });
  },
  // Only what can change now. Without a startup, for example, nobody can sign up.
  realFx(fx = {}) {
    const off = { points: !this.s.idea, people: !this.launched, hype: !this.launched, bugs: !this.launched };
    return Object.fromEntries(Object.entries(fx).filter(([k]) => k !== 'mode' && !off[k]));
  },
  whyChoice(c) {
    const cost = -Math.min(0, c.win.fx?.cash || 0, c.lose?.fx?.cash || 0);
    return cost > Math.max(0, this.s.cash) ? 'Not enough cash' : '';
  },

  /* ---- your answer ---- */
  // v: which choice or line, the lines in your order, or a number.
  answerClass(v) {
    const L = this.s.lecture,
      card = this.classCard;
    if (!card || card.result) return;
    if (card.kind === 'list' || card.kind === 'passed') return this.answerList(v);
    const info = this.cardInfo(card);
    if (info?.choices) {
      const c = info.choices[v];
      if (!c || this.whyChoice(c)) return;
      const good = c.p === undefined ? null : this.rnd() < c.p,
        end = good === false ? c.lose : c.win,
        fx = this.realFx(end.fx);
      this.give(fx);
      if (end.fx?.mode) L.mode = end.fx.mode;
      if (CLASSMATES[info.mate]) this.knowBetter(info.mate, this.b.classroom.chatWarm);
      card.result = { text: this.classWords(end.text), good, fx };
      return;
    }
    const { right, answer, why } = this.checkTask(card, info, v),
      fx = right ? { grade: this.b.classroom.rightGrade } : {};
    this.give(fx);
    card.result = {
      text: this.classWords(this.pick(right ? (L.mode === 'listen' ? RIGHT : RIGHT_BUSY) : WRONG)),
      good: right,
      fx,
      why,
      answer: right ? '' : answer,
    };
  },
  checkTask({ kind }, { list, answer, why }, v) {
    if (kind === 'sums') return { right: v === answer, answer: answer.toLocaleString('en') };
    if (kind === 'orders') return { right: list.every((_, i) => v[i] === i), answer: list.join(', then ') };
    return { right: v === 0, answer: list[0], why };
  },
  knowBetter(id, v) {
    const w = this.s.campus.warm;
    w[id] = (w[id] || 0) + v;
  },
  // Close it. You can always do that without an answer. Then nothing happens, but the register goes on without you.
  endCard() {
    const L = this.s.lecture;
    if (!L?.card) return;
    if (L.card.kind === 'list') this.listPasses();
    L.card = null;
  },
  // A card in the save may be about words that are gone.
  dropLecture() {
    const L = this.s.lecture,
      card = L?.card;
    if (card && !['open', 'list', 'passed'].includes(card.kind) && !(this.plan && this.cardInfo(card))) L.card = null;
  },
};
