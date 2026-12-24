// The story in chapters: which scene comes next, and what people remember. The words are in chapters.js.
import { CHAPTERS, ending } from '../chapters.js';
import { SPARKS, SCENES } from '../frontier.js';

// chapter: where you are. begun: the chapter has started. day: when it started. last: the day of the last scene.
// marks: what people remember. log: what you chose, for the Story app. end: how it ended.
export const fields = () => ({
  story: { chapter: 0, begun: true, day: 1, last: 0, seen: [], marks: {}, log: [], end: null, show: false },
});

// Every scene there is: the chapters, and those around the frontier.
const ALL = [...CHAPTERS.flatMap(C => C.scenes), ...Object.values(SPARKS).flat(), ...SCENES];
const NAMES = {
  kevin: 'Kevin',
  rose: 'Tantine Rose',
  dad: 'Dad',
  jordan: 'Jordan',
  grace: 'Grace',
  ndi: 'Mr Ndi',
  kotto: 'Madame Kotto',
  group: 'Nadine',
  class: 'Your classmates',
};

export const rules = {
  // Saves from before school was added have no parents and no teacher, so they have no chapters.
  get storyOn() {
    return !!this.s.school && !this.s.story.end;
  },
  get chapter() {
    return this.storyOn ? CHAPTERS[this.s.story.chapter] : undefined;
  },
  storyFacts() {
    const s = this.s;
    return { ...this.facts(), launched: this.launched, sales: s.sales };
  },
  // Words, numbers and conditions may depend on what people remember.
  ofStory(x) {
    return typeof x === 'function' ? x(this.s.story.marks, this.storyFacts()) : x;
  },
  // The scene that can come today, or nothing.
  get sceneNow() {
    const t = this.s.story,
      C = this.chapter;
    if (!C || !t.begun || t.last === this.day) return;
    return C.scenes.find(x => !t.seen.includes(x.id) && this.day - t.day >= x.day && (!x.when || this.ofStory(x.when)));
  },
  // A scene in the shape of a surprise, with every text and number worked out.
  sceneOf(id) {
    const x = ALL.find(x => x.id === id);
    if (!x) return;
    const end = r => r && { ...r, text: this.ofStory(r.text), fx: this.ofStory(r.fx) || {} };
    return {
      ...x,
      text: this.ofStory(x.text),
      choices: x.choices
        .filter(c => !c.when || this.ofStory(c.when))
        .map(c => ({
          ...end(c),
          hint: this.ofStory(c.hint),
          risk: c.risk && { ...c.risk, p: this.ofStory(c.risk.p), win: end(c.risk.win), lose: end(c.risk.lose) },
        })),
    };
  },
  // What a choice leaves behind. Returns the names of the people who will remember it.
  remember(scene, c, r) {
    const t = this.s.story,
      marks = { ...c.mark, ...r?.mark };
    Object.assign(t.marks, marks);
    if (c.echo) this.s.later.push({ day: this.day + c.echo.days, who: c.echo.who, text: c.echo.text, fx: c.echo.fx });
    if (!scene.id || !this.sceneOf(scene.id)) return [];
    t.log.push({ chapter: t.chapter, who: scene.who, label: c.label });
    return Object.keys(marks)
      .map(k => NAMES[k])
      .filter(Boolean);
  },
  // The window of a scene is closed.
  sceneDone(id) {
    const t = this.s.story,
      x = this.sceneOf(id);
    if (!x || t.seen.includes(id)) return;
    t.seen.push(id);
    t.last = this.day;
    if (!x.end) return;
    t.chapter++;
    t.begun = false;
    if (CHAPTERS[t.chapter]) return;
    t.end = ending(t.marks, this.storyFacts());
    t.show = true;
  },
  // What must happen before the next chapter starts. '' when it can start.
  get chapterWaits() {
    const C = this.chapter;
    return !C || this.s.story.begun || !C.needs || C.needs.ok(this.storyFacts()) ? '' : C.needs.text;
  },
  storyMorning() {
    const t = this.s.story;
    if (!this.chapter || t.begun || this.chapterWaits) return;
    t.begun = true;
    t.day = this.day;
    this.on('chapter');
  },
  // A save from before the chapters starts with the first one today.
  upgradeStory(older) {
    if (older) this.s.story.day = this.day;
  },
};
