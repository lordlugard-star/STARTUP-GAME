// Alone or with a team, and how that grows with the days. The words are in ways.js, the numbers under ways in balance.json.
import { WAYS, ALONE_NOW } from '../ways.js';
import { CLASSMATES } from '../schools.js';

// id: 'solo', 'team', or '' while you did not choose. days: how many nights you went on like that.
export const fields = () => ({ way: { id: '', days: 0 } });

export const rules = {
  // How far you are on your way: 0 at the start, up to 3.
  get wayStep() {
    return this.b.ways.days.filter(d => this.s.way.days >= d).length;
  },
  // Pride is for you, team spirit is for the people who work for you. Both are a part of 1.
  wayBoost(id) {
    return this.s.way.id === id ? this.b.ways.work[this.wayStep] : 0;
  },
  // People believe somebody who does it alone. Points off what you need for a sale.
  get prideSells() {
    return this.s.way.id === 'solo' ? this.b.ways.sells[this.wayStep] : 0;
  },
  whyWay(id) {
    if (this.s.way.id === id) return 'This is you now';
    return id === 'solo' && this.s.staff.length ? 'Let your team go first' : '';
  },
  // Changing starts again from the first day.
  chooseWay(id) {
    if (!WAYS[id] || this.whyWay(id)) return;
    const c = this.s.campus;
    if (id === 'solo') {
      for (const m of c.mates) this.write({ id: m, name: CLASSMATES[m].name }, ALONE_NOW);
      c.left = [...new Set([...(c.left || []), ...c.mates])];
      c.mates = [];
    }
    this.s.way = { id, days: 0 };
  },
  // Somebody joins you: from now on you are a team.
  joinedBy() {
    if (this.s.way.id !== 'team') this.chooseWay('team');
  },
  wayNight() {
    const w = this.s.way,
      people = this.s.staff.length + this.s.campus.mates.length;
    if (!w.id && people) w.id = 'team'; // a save from before you could choose
    if (!w.id || (w.id === 'team' && !people)) return;
    const before = this.wayStep;
    w.days++;
    if (this.wayStep > before) this.tell(...WAYS[w.id].says[before]);
  },
};
