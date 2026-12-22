// The setup on your desk, and the big projects that a stronger computer opens.
import { PROJECTS } from '../projects.js';
import { CIRCLES } from '../story.js';

// setup: which computer and screen stand on the desk, the colour of the light, and what the screens show.
// project: the big project you work on. projects: the ones that are ready.
export const fields = () => ({
  setup: { computer: '', screen: '', glow: 'blue', show: 'code' },
  project: null,
  projects: [],
});

export const rules = {
  // Everything of one kind that you own, the best one last.
  ownedTech(slot) {
    return Object.keys(this.b.shop).filter(id => this.b.shop[id].slot === slot && this.has(id));
  },
  // What stands on the desk, for the 3D side.
  get deskSetup() {
    const { glow, show } = this.s.setup,
      on = slot => (this.has(this.s.setup[slot]) ? this.s.setup[slot] : this.ownedTech(slot).at(-1) || '');
    return { computer: on('computer'), screen: on('screen'), lights: on('lights'), keys: on('keys'), glow, show };
  },
  // How strong your best computer is. The old laptop is 1.
  get power() {
    return Math.max(1, ...this.ownedTech('computer').map(id => this.b.shop[id].power));
  },
  // Only the best computer and the best screen count.
  get techSpeed() {
    const best = slot => Math.max(1, ...this.ownedTech(slot).map(id => this.b.shop[id].work));
    return best('computer') * best('screen');
  },
  setUp(what, value) {
    this.s.setup[what] = value;
  },
  // Something new goes on the desk at once.
  placeTech(id) {
    const { slot } = this.b.shop[id];
    if (slot in this.s.setup) this.setUp(slot, id);
    if (id === 'tradeScreens') this.setUp('show', 'charts');
  },

  /* ---- big projects ---- */
  get bigProjects() {
    return PROJECTS[this.s.idea] || [];
  },
  get project() {
    return this.bigProjects.find(p => p.id === this.s.project?.id);
  },
  computerFor(power) {
    return Object.values(this.b.shop).find(x => x.power === power).name;
  },
  whyProject(id) {
    const s = this.s,
      p = this.bigProjects.find(p => p.id === id);
    if (s.projects.includes(id)) return 'Ready';
    if (s.project?.id === id) return 'You work on it';
    if (this.power < p.power) return `Needs: ${this.computerFor(p.power)}`;
    if (p.screen && !this.ownedTech('screen').length) return 'Needs a better screen';
    const { level } = this.b.projects[p.power];
    if (s.level < level) return `Needs product level ${level}`;
    return s.project ? 'Finish the other one first' : '';
  },
  startProject(id) {
    if (this.whyProject(id)) return;
    this.s.project = { id, done: 0 };
  },
  // From 0 to 1.
  get projectPart() {
    return this.project ? Math.min(1, this.s.project.done / this.b.projects[this.project.power].hours) : 0;
  },
  // Many people at once. Before strangers know you, they can only be people you know, see CIRCLES. Returns how many came.
  crowd(n) {
    const before = Math.floor(this.s.users);
    if (this.s.spread) this.give({ people: n });
    else for (const circle of Object.keys(CIRCLES)) n -= this.join(circle, n);
    return Math.floor(this.s.users) - before;
  },
  projectWork(hours) {
    const s = this.s,
      p = this.project;
    if (!p) return this.finish(); // you changed your idea in the meantime
    s.project.done += hours;
    if (this.projectPart < 1) return;
    const B = this.b.projects[p.power];
    s.project = null;
    s.projects.push(p.id);
    this.give({ hype: B.hype });
    const people = this.crowd(Math.max(B.minPeople, Math.round(s.users * B.people)));
    this.finish();
    this.on('project', { ...p, people });
  },
};
