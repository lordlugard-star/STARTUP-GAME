// Ideas you can build, and the talk in which you sell them.
import { freshPayButton } from './pay-button.js';
import { freshPrograms } from './programs.js';
import { IDEAS, CUSTOMERS, MOODS, WORDS, STEPS } from '../story.js';
import { clamp } from './common.js';

export const fields = () => ({ ideas: ['chat'], idea: null, sold: {}, sales: 0, talk: null });

export const rules = {
  get idea() {
    return IDEAS[this.s.idea];
  },

  get needsSale() {
    return !!this.s.school && !this.s.sales;
  },

  get ideaSpeed() {
    return (
      (this.idea ? this.b.selling.buildSpeedByDifficulty[this.idea.build] : 1) *
      this.path.build *
      (1 + this.boost('software'))
    );
  },

  unlock(action) {
    for (const [id, x] of Object.entries(IDEAS))
      if (x.unlock.includes(action) && !this.s.ideas.includes(id)) {
        this.s.ideas.push(id);
        this.on('idea', x);
      }
  },

  chooseIdea(id) {
    const s = this.s;
    if (!s.ideas.includes(id) || this.builtBy(id)) return;
    if (s.idea) {
      this.stopAds();
      this.stopTraffic();
      s.points = 0;
      s.level = 0;
      s.bugs = 0;
      s.users = 0; // nobody uses what does not exist yet
      s.people = {};
      s.dms = {};
      s.appParts = [];
      s.payButton = freshPayButton();
      s.python = freshPrograms();
      s.sales = 0;
      s.sold = {};
      Object.assign(s, {
        accounts: [],
        shipped: [],
        toShip: 0,
        inbox: [],
        seenAsks: [],
        strict: 0,
        price: null, // the old one was for a better product
        spread: !s.school, // strangers do not know this one yet
        bugsTold: 0,
        project: null,
        projects: [],
      });
      if (this.severalProducts) s.name = IDEAS[id].brand; // it was the name of that product only
    } // starting something else
    s.idea = id;
  },

  customerOf(npc) {
    return Object.keys(CUSTOMERS).find(k => CUSTOMERS[k].npc === npc);
  },

  get sellNeed() {
    const B = this.b.selling,
      t = this.s.talk;
    return (
      B.needBase +
      B.needPerSellDifficulty * this.idea.sell +
      Math.min(B.needPerWinMax, B.needPerWin * (this.s.sold[t?.who] || 0)) +
      (this.badMarks ? B.needBadMarks : 0) -
      100 * this.boost('communication') -
      this.prideSells
    );
  },

  // Nobody wants a study app from somebody who fails at school.
  get badMarks() {
    const c = this.s.school;
    return this.s.idea === 'past' && !!c && (c.out || c.grade < this.b.school.passGrade);
  },

  startTalk(who) {
    const s = this.s,
      B = this.b.selling,
      fit = this.idea.fit[who],
      moods = Object.keys(MOODS);
    (s.met ||= {})[who] = 1;
    s.daily['sell:' + who] = 1;
    s.needs.energy = clamp(s.needs.energy + B.energy, 1);
    s.talk = {
      who,
      fit,
      mood: moods[Math.floor(this.rnd() * moods.length)],
      step: 0,
      warm: clamp(
        B.startByFit[fit] +
          this.path.sell +
          (s.level - 1) * B.perExtraLevel +
          (s.bugs > B.manyBugs ? B.manyBugsPenalty : 0),
      ),
      felt: null,
      result: null,
    };
    this.offer();
  },

  worth(tag) {
    const t = this.s.talk;
    return Math.max(-20, Math.min(20, CUSTOMERS[t.who].taste[tag] + MOODS[t.mood][tag]));
  },

  // Three things to say: always the best one, plus two others.
  offer() {
    const t = this.s.talk,
      W = WORDS[STEPS[t.step]],
      best = Object.keys(W).sort((a, b) => this.worth(b) - this.worth(a));
    const pick = [
      best[0],
      ...best
        .slice(1)
        .sort(() => this.rnd() - 0.5)
        .slice(0, 2),
    ].sort(() => this.rnd() - 0.5);
    t.options = pick.map(tag => [tag, Math.floor(this.rnd() * W[tag].length)]);
  },

  say(i) {
    const s = this.s,
      t = s.talk,
      B = this.b.selling;
    if (!t || t.result || !t.options[i]) return;
    const v = this.worth(t.options[i][0]);
    t.warm = clamp(t.warm + v);
    t.felt = v >= 12 ? 'good' : v >= 0 ? 'ok' : 'bad';
    t.said = t.options[i];
    if (++t.step < STEPS.length) return this.offer();
    this.learnByDoing('communication');
    if (t.warm >= this.sellNeed) {
      t.result = 'yes';
      t.cash = Math.round((this.idea.pays * (1 + this.boost('crypto'))) / 100) * 100;
      s.sales++;
      this.book(t.cash, 'sale', CUSTOMERS[t.who].name);
      this.addBuyer(t.who);
      t.users = this.join(
        CUSTOMERS[t.who].circle,
        B.peopleBase + B.peoplePerFit * t.fit + B.peoplePerLevel * (s.level - 1),
      );
      s.sold[t.who] = (s.sold[t.who] || 0) + 1;
    } else {
      t.result = 'no';
      s.needs.fun = clamp(s.needs.fun + B.failFun, 1);
    }
  },

  endTalk() {
    this.s.talk = null;
  },
};
