// The social app: your posts, the comments under them, and private messages that can bring you users.
import { SOCIAL, COMMENTS, REMARKS, OPENERS, DM_BACK } from '../social.js';
import { CUSTOMERS, CIRCLES, FIRST_NAMES } from '../story.js';
import { POSTS, SAID } from '../founder-posts.js';
import { BUILDERS, INVESTORS_ONLINE } from '../builders.js';
import { clamp } from './common.js';

export const WAITS = 'Waiting for an answer';
// dms: people you wrote to, by name: wait (no answer yet), yes or no.
export const fields = () => ({ feed: [], fans: 0, lastPost: '', dms: {} });

export const rules = {
  // Posts from older saves have no number and no comments.
  upgradeSocial() {
    for (const p of this.s.feed) {
      p.id ??= this.s.nid++;
      p.comments ??= [];
    }
  },
  // Somebody who builds, or who gives money, writes something. early: that many minutes ago, for the first day.
  founderPost(early = 0) {
    const latest = this.s.feed.filter(p => p.by || p.job).slice(-20),
      free = POSTS.filter(p => !latest.some(x => x.text === p.text)),
      { by, who, ...p } = this.pick(free),
      names = this.shuffled(FIRST_NAMES),
      said = this.shuffled(SAID).slice(0, 1 + Math.floor(this.rnd() * 3));
    this.feed({
      who: by ? (BUILDERS[by] || INVESTORS_ONLINE[by]).name : who,
      ...(by && { by }),
      ...p,
      likes: Math.round(20 + this.rnd() ** 2 * (p.raised ? 4000 : 900)),
      comments: said.map((text, i) => ({ who: names[i], text })),
      ...(early && { t: Math.max(0, Math.floor(this.s.t - early)), seen: 1 }),
    });
  },
  // Nobody opens an empty app on the first day.
  firstPosts() {
    if (this.s.feed.some(p => p.app || p.by)) return;
    for (let i = 5; i; i--) this.founderPost(i * 55);
  },
  feed(p) {
    const F = this.s.feed,
      post = { t: Math.floor(this.s.t), id: this.s.nid++, comments: [], ...p };
    if (p.who === 'me' && this.severalProducts) post.in ??= this.s.sid; // whose users it brings
    F.push(post);
    // Too many: the oldest goes away, but never what you told about your own progress.
    if (F.length > this.b.world.feed)
      F.splice(
        F.findIndex(x => !x.big),
        1,
      );
    return post;
  },
  postOf(id) {
    return this.s.feed.find(p => p.id === +id);
  },
  whyPost(kind) {
    return this.s.today.post ? 'You posted today' : kind === 'advert' && !this.launched ? 'Build something first' : '';
  },
  // hers: what your social media manager wrote, { text, via }.
  post(kind, hers) {
    if (this.whyPost(kind)) return;
    const s = this.s,
      B = this.b.social,
      k = B.kinds[kind],
      f = s.lastPost === kind ? B.sameAgain : 1,
      [lo, hi] = B.fansPerPost;
    s.today.post = 1;
    s.lastPost = kind;
    s.fans += Math.round((lo + this.rnd() * (hi - lo)) * f);
    s.hype = clamp(s.hype + k.hype * f);
    if (k.fun && !hers) s.needs.fun = clamp(s.needs.fun + k.fun * f);
    const p = this.feed({
      who: 'me',
      kind,
      text: this.pick(SOCIAL.kinds[kind][1])
        .replace('{day}', this.day)
        .replace('{it}', this.idea?.short || 'what I built'),
      likes: Math.round((s.fans * 0.4 + this.rnd() * 12) * f),
      ...hers,
    });
    const n = Math.round((B.comments[0] + this.rnd() * (B.comments[1] - B.comments[0])) * f);
    for (let i = 0; i < n; i++) this.soon(10 + this.rnd() * B.commentsWithin, 'commentComes', p.id);
    this.postWorks(p, f);
    return p;
  },
  othersPost() {
    if (this.rnd() < 0.4) {
      const [who, text] = this.rarely('others', SOCIAL.others);
      this.feed({ who, text, likes: Math.floor(this.rnd() * 30) });
    }
    this.soon((1 + this.rnd() * 11) * 60, 'founderPost');
    if (this.s.sales && this.rnd() < 0.2)
      this.feed({
        who: this.pick(SOCIAL.fans),
        text: this.pick(SOCIAL.praise)
          .replace('{it}', this.idea?.short || 'the app')
          .replace('{me}', this.s.name),
        likes: Math.floor(this.rnd() * 40),
      });
  },

  /* ---- comments under your posts ---- */
  commentComes(id) {
    const p = this.postOf(id);
    if (!p) return;
    const kind = this.pick(Object.keys(COMMENTS).filter(k => COMMENTS[k].on.includes(p.kind)));
    this.commentOn(p, { kind, text: this.vary(`comment.${kind}`, COMMENTS[kind].text) });
  },
  // Somebody writes under your post.
  commentOn(p, c) {
    const who = c.who || this.pick(FIRST_NAMES.filter(n => !p.comments.some(x => x.who === n)));
    p.comments.push({ who, ...c, t: Math.floor(this.s.t), fresh: 1 });
    // Several of them are one notification, with the newest words.
    const n = p.comments.filter(x => x.fresh).length;
    this.alert({
      kind: 'social',
      title: n > 1 ? `${n} new comments on your post` : `${who} commented on your post`,
      text: n > 1 ? `${who}: ${c.text}` : c.text,
      go: `social:${p.id}`,
      once: !this.managerDoes('comments'),
    });
  },
  // hers: your social media manager answers for you.
  answerComment(id, n, i, hers) {
    this.inside(this.postOf(id)?.in, () => this.answersComment(id, n, i, hers));
  },
  answersComment(id, n, i, hers) {
    const p = this.postOf(id),
      c = p?.comments[n],
      a = COMMENTS[c?.kind]?.answers[i];
    if (!a || c.answer != null) return;
    c.answer = i;
    if (hers) c.via = this.manager.name;
    this.give(hers ? this.herFx(a.fx) : a.fx);
    const yes = this.launched && !!this.idea && this.rnd() < a.p + (hers ? this.b.manager.words : 0);
    c.back = this.vary(`back.${c.kind}.${i}.${yes ? 'yes' : 'no'}`, [yes ? a.yes : a.no].flat());
    if (yes) c.joined = this.signUp(c.who, 1);
  },
  // What you write under somebody else's post.
  remark(id, kind, hers) {
    const p = this.postOf(id),
      R = REMARKS[kind];
    if (!p || p.who === 'me' || p.mine) return;
    p.mine = kind;
    if (p.by) this.netWarm(p.by, 0.5); // they begin to know your name
    const yes = kind === 'plug' && this.rnd() < this.b.social.plugChance;
    p.comments.push({
      who: 'me',
      text: this.pick(R.text).replace('{it}', this.idea?.short || 'an app'),
      ...(hers && { via: this.manager.name }),
    });
    const back = p.ai ? this.pick(FIRST_NAMES) : p.who; // a lab does not answer you, somebody else does
    p.comments.push({ who: back, text: kind === 'plug' ? R.back[yes ? 0 : 1] : this.pick(R.back) });
    if (kind === 'kind') this.give(hers ? { fans: 1 } : { company: 6, fans: 1 });
    if (kind === 'joke') this.give({ fun: 6, fans: 2 });
    if (kind === 'plug') yes ? this.signUp(back, 1, 'mentions') : this.give({ fans: -3 });
    if (kind === 'plug') this.mentionWorks(p);
  },

  /* ---- private messages ---- */
  // Which of your groups this person belongs to. For a stranger, any group that still has room.
  groupOf(name) {
    const s = this.s,
      known = Object.values(CUSTOMERS).find(c => c.name === name)?.circle,
      room = Object.keys(CIRCLES).filter(c => (s.people[c] || 0) < CIRCLES[c].size);
    return room.includes(known) ? known : this.pick(room.length ? room : Object.keys(CIRCLES));
  },
  signUp(name, n, source = 'talks') {
    return this.join(this.groupOf(name), n, source);
  },
  whyReach(name) {
    if (!this.launched || !this.idea) return 'Build something first';
    const d = this.s.dms[name];
    return d === 'wait' ? WAITS : d === 'yes' ? 'Uses your product' : d === 'no' ? 'Said no' : '';
  },
  reach(name, how) {
    if (this.whyReach(name)) return;
    const o = OPENERS[how],
      s = this.s;
    s.dms[name] = 'wait';
    this.book(-(o.cost || 0), 'customers', name);
    s.log.push({
      t: Math.floor(s.t),
      who: name,
      me: 1,
      read: 1,
      text: o.say.replace('{name}', name).replace('{it}', this.idea.short),
    });
    this.soon(15 + this.rnd() * 60, 'reachAnswer', { name, how });
  },
  reachAnswer({ name, how }) {
    if (this.s.dms[name] !== 'wait') return; // you changed your idea in the meantime
    const yes = this.launched && !!this.idea && this.rnd() < OPENERS[how].p - (this.s.bugs > 10 ? 0.15 : 0);
    this.s.dms[name] = yes ? 'yes' : 'no';
    if (yes) this.signUp(name, 1 + Math.floor(this.rnd() * 3));
    this.tell(name, this.pick(DM_BACK[yes ? 'yes' : 'no']));
  },
};
