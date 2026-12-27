// Pitch Night: three investors, questions about your real startup, a score out of 100 and an offer.
import { JUDGES, STARTS, PITCH_QUESTIONS, NUMBER_SAYS, IDEA_SAYS, FREEZE, NIGHT } from '../pitch.js';
import { IDEAS } from '../story.js';
import { money } from './common.js';
import { judgeBacker } from './backers.js';

const SATURDAY = 5;
// pitch: the pitch you are in, with its questions already written out, so that a reload cannot change them.
// raised: the rounds you got money for. askedBefore: the questions of your last pitch.
export const fields = () => ({ pitch: null, raised: [], askedBefore: [] });

export const rules = {
  /* ---- when and who ---- */
  get isPitchNight() {
    const N = this.b.pitchNight,
      h = this.minuteOfDay / 60;
    return this.weekday === SATURDAY && h >= N.fromHour && h < N.untilHour;
  },
  get daysToPitch() {
    const over = this.weekday === SATURDAY && this.minuteOfDay / 60 >= this.b.pitchNight.untilHour;
    return over ? 7 : (SATURDAY - this.weekday + 7) % 7;
  },
  // The biggest round you have enough users for. You can not go back to a smaller one.
  get openRound() {
    const s = this.s;
    return this.b.pitchNight.rounds.findLast((r, i) => s.users >= r.minUsers && s.raised.every(x => x.round < i));
  },
  whyPitchNight() {
    const s = this.s,
      N = this.b.pitchNight;
    if (!this.launched || !s.idea) return 'Build something first';
    if (this.whyNewMoney()) return this.whyNewMoney();
    if (!this.openRound) {
      const last = Math.max(-1, ...s.raised.map(r => r.round)),
        next = N.rounds[last + 1];
      if (!next) return 'You already got every round';
      return s.raised.length
        ? `They invested. Come back with ${next.minUsers} users`
        : `Come with ${next.minUsers} users`;
    }
    if (!this.isPitchNight) return `Every Saturday, ${N.fromHour}:00 to ${N.untilHour}:00`;
    return s.today.pitchnight ? 'You pitched tonight. Next Saturday' : '';
  },

  /* ---- the facts they ask about ---- */
  pitchFacts() {
    const s = this.s,
      c = s.school,
      { rounds, goodPayingShare } = this.b.pitchNight,
      // investors on Social also read your message when no round is open
      last = this.periods('month').findLast(p => !p.now), // the last month that is over
      round = this.openRound || rounds.findLast(r => s.users >= r.minUsers) || rounds[0];
    return {
      idea: s.idea,
      users: Math.floor(s.users),
      paying: this.paying,
      goodPaying: Math.ceil(round.goodUsers * goodPayingShare),
      income: this.dailyIncome,
      costs: Math.round(this.dailyCosts.total),
      month: Math.round(last?.revenue || 0),
      yours: last ? Math.round(((last.spent.you || 0) / Math.max(1, last.costs + (last.spent.you || 0))) * 100) : 0,
      owed: this.owed,
      own: s.own,
      bugs: Math.round(s.bugs),
      price: this.priceKind,
      sales: s.sales,
      staff: s.staff.length,
      cash: s.cash,
      school: this.atSchool,
      out: !!c?.out,
      grade: c ? +c.grade.toFixed(1) : 0,
      trust: c ? c.trust : 100,
      lies: s.lies,
      pool: s.poolGames,
      home: s.office,
    };
  },
  // What they saw before you say a word: [what, points, the most you can get].
  startupPoints(f) {
    const P = this.b.pitchNight.startup,
      part = (v, max) => Math.round(Math.max(0, Math.min(1, v)) * max);
    return [
      ['Users', part(f.users / this.openRound.goodUsers, P.users), P.users],
      ['People who pay', part(f.paying / f.goodPaying, P.paying), P.paying],
      ['Few bugs', part(1 - f.bugs / P.bugsZeroAt, P.bugs), P.bugs],
      ['How you feel', part(this.mood / P.moodFullAt, P.mood), P.mood],
    ];
  },

  /* ---- writing the questions ---- */
  // Two wrong numbers next to the right one, sometimes smaller and sometimes bigger.
  numberAnswers(q, f) {
    const right = q.number(f),
      show = n => (q.cash ? money(n) : q.percent ? `${n}%` : n.toLocaleString('en')),
      tries = [0.35, 0.6, 1.5, 1.9, 2.6].sort(() => this.rnd() - 0.5).map(k => Math.round(right * k)),
      wrong = [...new Set([...tries, right + 1, right + 2])].filter(
        n => n > 0 && n !== right && !(q.percent && n > 100),
      );
    return [right, ...wrong.slice(0, 2)].map(n => ({
      say: show(n),
      worth: n === right ? 2 : n > right ? -1 : 0,
      back: this.numberSays(n === right ? 'right' : n > right ? 'high' : 'low'),
    }));
  },
  numberSays(how) {
    return this.vary(`pitch.${how}`, NUMBER_SAYS[how]);
  },
  ideaAnswers(q, f) {
    const others = Object.keys(IDEAS)
      .filter(id => id !== f.idea && id !== 'chat')
      .sort(() => this.rnd() - 0.5);
    return [f.idea, ...others.slice(0, 2)].map((id, i) => ({
      say: IDEAS[id][q.fromIdea],
      worth: i ? 0 : 2,
      back: IDEA_SAYS[i ? 1 : 0],
    }));
  },
  writeQuestion(q, f) {
    const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => f[k].toLocaleString('en')),
      answers = q.number
        ? this.numberAnswers(q, f)
        : q.fromIdea
          ? this.ideaAnswers(q, f)
          : q.answers.map(([say, worth, back]) => ({ say: fill(say), worth, back: fill(back) }));
    const ask = Array.isArray(q.ask) ? q.ask[this.nextLine(`ask.${q.id}`, q.ask)] : q.ask;
    return { id: q.id, by: q.by, ask: fill(ask), answers: answers.sort(() => this.rnd() - 0.5) };
  },
  // Some about your numbers, some about what is true for you now, and the rest for everybody.
  drawQuestions(f) {
    const N = this.b.pitchNight,
      before = this.s.askedBefore,
      from = (test, n) =>
        PITCH_QUESTIONS.filter(q => test(q) && (!q.when || q.when(f)))
          .sort(() => this.rnd() - 0.5)
          .sort((a, b) => before.includes(a.id) - before.includes(b.id)) // the ones from last time come last
          .slice(0, n);
    const list = [...from(q => q.number, N.askNumbers), ...from(q => !q.number && q.when, N.askAboutYou)];
    list.push(...from(q => !q.number && !q.when, N.questions - list.length));
    return list.sort(() => this.rnd() - 0.5);
  },

  /* ---- the pitch ---- */
  // step: start (how you begin), ask, heard (what they think of it), offer, end.
  startPitch() {
    const s = this.s,
      f = this.pitchFacts(),
      list = this.drawQuestions(f),
      startup = this.startupPoints(f);
    s.today.pitchnight = 1;
    s.askedBefore = list.map(q => q.id);
    s.pitch = {
      step: 'start',
      round: this.b.pitchNight.rounds.indexOf(this.openRound),
      startup,
      score: startup.reduce((a, p) => a + p[1], 0),
      starts: STARTS.map(x => x.worth(f)),
      questions: list.map(q => this.writeQuestion(q, f)),
      at: -1,
      heard: [], // one for the start and one for each answer: { points, back, said, by }
    };
  },
  hear(points, more) {
    const p = this.s.pitch;
    p.score = Math.max(0, Math.min(100, p.score + points));
    p.heard.push({ points, ...more });
    p.step = 'heard';
  },
  beginPitch(i) {
    const p = this.s.pitch,
      w = p?.starts[i];
    if (p?.step !== 'start' || w === undefined) return;
    this.hear(this.b.pitchNight.startPoints[w], { said: STARTS[i].label, back: STARTS[i].back[w] });
  },
  // i: the answer you chose, or -1 if you said nothing in time.
  answerPitch(i) {
    const p = this.s.pitch,
      q = p?.questions[p.at],
      a = q?.answers[i];
    if (p?.step !== 'ask' || (!a && i !== -1)) return;
    const P = this.b.pitchNight.answerPoints;
    this.hear(a ? (a.worth < 0 ? P.tooBig : P.worth[a.worth]) : 0, {
      by: a && q.by,
      said: a?.say,
      back: a ? a.back : FREEZE,
      right: q.answers.find(x => x.worth === 2).say,
    });
  },
  nextPitch() {
    const p = this.s.pitch;
    if (p?.step !== 'heard') return;
    if (++p.at < p.questions.length) p.step = 'ask';
    else this.judgePitch();
  },

  // The name of the investor who talks now.
  get pitchSpeaker() {
    const p = this.s.pitch,
      by = { ask: p?.questions[p.at]?.by, heard: p?.heard.at(-1)?.by, offer: p?.offer?.by }[p?.step];
    return JUDGES[by]?.name;
  },

  /* ---- the offer ---- */
  judgePitch() {
    const p = this.s.pitch,
      N = this.b.pitchNight,
      r = N.rounds[p.round],
      band = N.bands.findLast(b => p.score >= b.from);
    if (!band) {
      p.step = 'end';
      p.result = 'no';
      return;
    }
    // The investor who liked your answers best makes the offer.
    const liked = id => p.heard.reduce((a, h) => a + (h.by === id ? h.points : 0), 0),
      by = Object.keys(JUDGES).sort((a, b) => liked(b) - liked(a))[0];
    p.step = 'offer';
    p.offer = { by, cash: Math.round((r.cash * band.part) / 1000) * 1000, own: r.own, say: this.pick(NIGHT.offer) };
  },
  get haggleChance() {
    const N = this.b.pitchNight.haggle;
    return Math.max(0, Math.min(1, (this.s.pitch.score - N.zeroAt) / (N.sureAt - N.zeroAt)));
  },
  // Ask to give away less of the company. If they say no, the money gets less instead.
  haggle() {
    const p = this.s.pitch,
      o = p?.offer,
      N = this.b.pitchNight.haggle;
    if (p?.step !== 'offer' || o.asked) return;
    o.asked = true;
    if (this.rnd() < this.haggleChance) {
      o.own = Math.round(o.own * N.ownPart);
      o.say = NIGHT.haggleYes;
    } else {
      o.cash = Math.round((o.cash * N.cashPart) / 1000) * 1000;
      o.say = NIGHT.haggleNo;
    }
  },
  takeOffer() {
    const s = this.s,
      p = s.pitch,
      o = p?.offer;
    if (p?.step !== 'offer') return;
    this.book(o.cash, 'investor', JUDGES[o.by].name);
    s.own = Math.max(1, s.own - o.own);
    this.newBacker(judgeBacker(o));
    s.raised.push({ round: p.round, by: o.by, cash: o.cash, own: o.own, day: this.day });
    p.step = 'end';
    p.result = 'yes';
  },
  refuseOffer() {
    const p = this.s.pitch;
    if (p?.step !== 'offer') return;
    p.step = 'end';
    p.result = 'refused';
  },
  // Leaving the hub: the evening is over, and people heard about you.
  endPitch() {
    const s = this.s,
      p = s.pitch,
      N = this.b.pitchNight;
    if (p?.step !== 'end') return;
    s.pitch = null;
    this.give(N.after.all);
    this.give(N.after[p.result]);
    if (p.result === 'yes') {
      this.tell(JUDGES[p.offer.by].chat, NIGHT.signed);
      if (s.school) this.soon(N.mumHearsAfter, 'mumHearsOfMoney');
    }
    this.step(N.minutes);
  },
  mumHearsOfMoney() {
    this.tell('mum', NIGHT.mum);
  },
  pitchMorning() {
    if (this.weekday === SATURDAY && !this.whyNewMoney() && this.launched && this.s.idea && this.openRound)
      this.tell(NIGHT.host, NIGHT.invite, true);
  },
};
