// Who you start as, the surprises during the day, morning events and small games.
import { PATHS, MOMENTS } from '../moments.js';
import { money, clamp } from './common.js';

export const fields = () => ({ path: null, moment: null, seenMoments: {}, later: [], nextMoment: 0 });

export const rules = {
  // The choice on the opening screen. Only for a new game.
  choosePath(id) {
    const s = this.s,
      p = PATHS[id];
    if (!p || s.path) return;
    const g = p.start;
    s.path = id;
    s.points += g.points || 0;
    s.cash += g.cash || 0;
    s.book.from = s.cash;
    if (g.grade) s.school.grade = g.grade;
    if (g.trust) s.school.trust = g.trust;
    for (const c of g.met || []) (s.met ||= {})[c] = 1;
    s.nextMoment = s.t + 7 * 60; // the first surprise comes on the first afternoon
  },

  get path() {
    return PATHS[this.s.path] || { build: 1, sell: 0, study: 1 };
  },

  // Things that can change in one go: money, needs, marks, trust, product, people.
  // why and name: how money from it stands on the list, see book.js.
  give(f = {}, why = 'event', name = '') {
    const s = this.s;
    for (const [k, v] of Object.entries(f)) {
      if (k in s.needs) s.needs[k] = clamp(s.needs[k] + v, 1);
      else if (k === 'cash') this.book(v, why, name);
      else if (k === 'trust') this.addTrust(v);
      else if (k === 'grade') this.addGrade(v);
      else if (k === 'hype') s.hype = clamp(s.hype + v);
      else if (k === 'school') this.addSchoolPoints(v);
      else if (k === 'friends') this.warmUp(v);
      else if (k === 'bugs') s.bugs = Math.max(0, s.bugs + v);
      else if (k === 'fans') s.fans = Math.max(0, s.fans + v);
      else if (k === 'points') {
        if (s.idea) this.addPoints(v);
      } else if (k === 'own') s.own = Math.max(1, s.own + v);
      else if (k === 'people') {
        s.users = Math.max(0, s.users + (this.launched ? v : 0));
        if (this.launched) this.came('events', v);
        this.milestones();
      } else if (k === 'users') {
        if (this.launched && s.idea) this.join(v[0], v[1], 'events');
      }
    }
  },

  startMoment(id) {
    const s = this.s,
      d = this.day,
      B = this.b.moments;
    s.nextMoment = 0;
    id ||= this.ideaDue || this.sceneNow?.id || this.frontierScene();
    if (this.sceneOf(id)) {
      s.moment = { id, result: null };
      return;
    }
    const ok = MOMENTS.filter(m =>
      id
        ? m.id === id
        : !(m.old && s.school) &&
          (!m.school || s.school) &&
          (!m.launched || this.launched) &&
          d >= (m.minDay || 1) &&
          !(d - s.seenMoments[m.id] < B.noRepeatWithinDays),
    );
    if (!ok.length) return;
    const m = this.pick(ok);
    s.seenMoments[m.id] = d;
    s.moment = { id: m.id, result: null };
  },

  get moment() {
    const id = this.s.moment?.id;
    return MOMENTS.find(m => m.id === id) || this.sceneOf(id);
  },

  whyMoment(i) {
    const c = this.moment.choices[i];
    return c.need && this.s.cash < c.need ? `You need ${money(c.need)}` : '';
  },

  chooseMoment(i) {
    const s = this.s,
      m = this.moment,
      c = m?.choices[i];
    if (!c || s.moment.result || this.whyMoment(i)) return;
    this.give(c.fx, 'event', m.who);
    let text = c.text || '',
      good = null,
      fx = c.fx || {},
      end = null;
    if (c.risk) {
      const won = this.rnd() < c.risk.p,
        r = won ? c.risk.win : c.risk.lose;
      if (c.risk.later)
        s.later.push({
          day: this.day + 1,
          who: m.customer || (m.look === 'dad' ? 'dad' : m.who),
          text: r.text,
          fx: r.fx,
        });
      else {
        text = r.text;
        good = won;
        end = r;
        fx = { ...fx, ...r.fx };
        this.give(r.fx, 'event', m.who);
      }
    }
    s.moment.result = { label: c.label, text, good, fx, later: !!c.risk?.later, remember: this.remember(m, c, end) };
  },

  endMoment() {
    const { id, result } = this.s.moment || {};
    this.s.moment = null;
    this.sceneDone(id);
    this.frontierSceneDone(id, result?.label);
  },

  canPlay(kind) {
    return !this.s.today['game:' + kind];
  },

  playedGame(kind, score) {
    const s = this.s,
      G = this.b.games;
    if (!this.canPlay(kind)) return 0;
    s.today['game:' + kind] = 1;
    score = Math.max(0, Math.min(5, score));
    if (kind === 'site') this.book(score * G.siteCashPerPoint, 'site');
    if (kind === 'build') this.addPoints(score * G.buildPointsPerPoint);
    return score;
  },

  choose(i) {
    const s = this.s,
      e = this.b.events.list.find(e => e.id === s.pendingEvent);
    s.pendingEvent = null;
    const f = e?.choices[i].effect || {};
    for (const k in f) {
      if (k in s.needs) s.needs[k] = clamp(s.needs[k] + f[k], 1);
      else if (k === 'cash') this.book(f[k], 'event');
      else if (k === 'bugs') s.bugs = Math.max(0, s.bugs + f[k]);
      else if (k === 'hype') s.hype = clamp(s.hype + f[k]);
      else if (k === 'buildPoints') this.addPoints(f[k]);
      else if (k === 'usersPercent') s.users *= 1 + f[k] / 100;
    }
  },
};
