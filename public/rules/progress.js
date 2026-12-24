// When something big happens, you can tell people about it on Social. The words are in progress.js.
import { PROGRESS, TONES } from '../progress.js';
import { put } from './common.js';

// progress: { seen: what already happened, or null before the first look, wait: what you did not tell yet }.
// Your posts about it have big: the name of what happened. They stay on your page for the whole game.
export const fields = () => ({ progress: { seen: null, wait: [] } });

export const rules = {
  // Every step of the clock. What happened before the game had this is not news any more.
  progressTick() {
    const P = this.s.progress,
      first = !P.seen;
    P.seen ||= [];
    for (const [id, x] of Object.entries(PROGRESS)) {
      if (P.seen.includes(id) || !x.when(this)) continue;
      P.seen.push(id);
      if (first) continue;
      P.wait.push(id);
      this.alert({ kind: 'social', title: 'Tell people?', text: `${x.what}.`, go: `social:tell,${id}`, need: true });
    }
  },
  progressText(id, tone) {
    return put(PROGRESS[id].say[tone], { app: this.s.name, best: this.modelOf(this.s.lab.best) });
  },
  // tone: a name in TONES, or 'own' with your own text. People answer to what happened, the game does not read your words.
  tellProgress(id, tone, text = '') {
    const { wait } = this.s.progress,
      B = this.b.progress,
      own = tone === 'own',
      words = own ? text.trim().slice(0, B.letters) : TONES[tone] && this.progressText(id, tone);
    if (!wait.includes(id) || !words) return;
    const fx = B.gives[PROGRESS[id].bad && tone === 'proud' ? 'boast' : tone];
    this.skipProgress(id);
    this.give(fx);
    const p = this.feed({
      who: 'me',
      kind: 'story',
      big: id,
      day: this.day,
      fx,
      text: words,
      likes: Math.round(this.s.fans * 0.6 + this.rnd() * 20),
    });
    for (const x of this.shuffled(PROGRESS[id].said))
      this.soon(5 + this.rnd() * B.answersWithin, 'progressAnswer', { id: p.id, text: x });
    this.soon(B.answersWithin + this.rnd() * 60, 'commentComes', p.id); // and one that you can answer
    return p;
  },
  skipProgress(id) {
    const P = this.s.progress;
    P.wait = P.wait.filter(x => x !== id);
    this.sawPage(`social:tell,${id}`);
  },
  progressAnswer({ id, text }) {
    const p = this.postOf(id);
    if (p) this.commentOn(p, { text });
  },
  // Something that does not exist any more.
  dropProgress() {
    const P = this.s.progress;
    P.wait = P.wait.filter(id => PROGRESS[id]);
  },
};
