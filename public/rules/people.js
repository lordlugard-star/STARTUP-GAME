// The people you know: contacts, messages, your first 100 users and the social app.
import { CUSTOMERS, CIRCLES, FIRST_NAMES, CONTACTS, INVESTORS, SOCIAL } from '../story.js';
import { clamp } from './common.js';

export const fields = () => ({ people: {}, spread: false, hundred: false, log: [], feed: [], fans: 0, lastPost: '' });

export const rules = {
  get spreadLeft() {
    return this.s.spread ? 0 : Math.max(0, Math.ceil(this.b.circles.spreadAt - this.s.users));
  },

  // A message on the phone. who is a key of CONTACTS, CUSTOMERS or an investor's deal name.
  tell(who, text) {
    const L = this.s.log;
    L.push({ t: Math.floor(this.s.t), who, text });
    if (L.length > 60) L.shift();
    this.on('message', { who, text });
  },

  spoken(line) {
    const m = line.match(/^(Mum|Dad): "(.*)"$/);
    return m ? [m[1].toLowerCase(), m[2]] : ['mum', line];
  },

  // Everyone you can reach. Customers appear once you have met them, investors once they said yes.
  get contacts() {
    const s = this.s,
      out = Object.entries(CONTACTS)
        .filter(([id]) => s.school || id === 'mum' || id === 'dad')
        .map(([id, c]) => ({ id, ...c }));
    for (const [id, c] of Object.entries(CUSTOMERS))
      if (['kevin', 'grace', 'rose'].includes(id) || s.sold[id] || s.met?.[id])
        out.push({ id, name: c.name, job: c.job, circle: c.circle });
    for (const d of s.deals) if (INVESTORS[d]) out.push({ id: d, ...INVESTORS[d] });
    return out;
  },

  nameOf(id) {
    if (id === 'app') return `${this.s.name}, bills`;
    return (CONTACTS[id] || CUSTOMERS[id] || INVESTORS[id])?.name || id;
  },

  get joined() {
    return Object.values(this.s.people).reduce((a, b) => a + b, 0);
  },

  // n people from a group start using the product. Returns how many really joined.
  join(circle, n) {
    const s = this.s,
      have = s.people[circle] || 0,
      k = Math.max(0, Math.min(n, CIRCLES[circle].size - have)),
      extra = s.spread ? n - k : 0;
    s.people[circle] = have + k;
    s.users += k + extra;
    this.addAccounts(circle, k + extra);
    if (!s.spread && s.users >= this.b.circles.spreadAt) {
      s.spread = true;
      this.tell('kevin', 'Fifty people! Strangers are asking me about it now.');
    }
    if (!s.hundred && s.school && s.users >= 100) {
      s.hundred = true;
      this.tell('mum', 'Tantine Rose says a hundred people use your thing. A hundred! Is it true?');
      this.addTrust(10);
      this.on('hundred');
    }
    return k + extra;
  },

  whyInvite(circle) {
    const s = this.s,
      C = CIRCLES[circle];
    if (!this.launched) return 'Build something first';
    if (!s.idea) return 'Choose an idea first';
    if ((s.people[circle] || 0) >= C.size) return 'All in';
    if (!this.contacts.some(c => c.id === C.lead)) return `Meet ${CUSTOMERS[C.lead].name}`;
    return s.today['invite:' + circle] ? 'Tomorrow' : '';
  },

  invite(circle) {
    if (this.whyInvite(circle)) return;
    const s = this.s,
      C = CIRCLES[circle],
      fit = this.idea.fit[C.lead],
      n = this.join(circle, Math.floor(this.rnd() * (this.b.circles.inviteMax[fit] + 1)));
    s.today['invite:' + circle] = 1;
    const a = this.pick(FIRST_NAMES);
    this.tell(
      C.lead,
      n === 0
        ? 'I sent it to them. Nobody answered yet.'
        : n === 1
          ? `${a} is trying it.`
          : `${a} and ${n - 1} other${n > 2 ? 's' : ''} are trying it.`,
    );
    return n;
  },

  whyPost(kind) {
    return this.s.today.post ? 'You posted today' : kind === 'advert' && !this.launched ? 'Build something first' : '';
  },

  post(kind) {
    if (this.whyPost(kind)) return;
    const s = this.s,
      B = this.b.social,
      k = B.kinds[kind],
      f = s.lastPost === kind ? B.sameAgain : 1,
      [lo, hi] = B.fansPerPost;
    const text = this.pick(SOCIAL.kinds[kind][1])
        .replace('{day}', this.day)
        .replace('{it}', this.idea?.short || 'what I built'),
      fans = Math.round((lo + this.rnd() * (hi - lo)) * f);
    s.today.post = 1;
    s.lastPost = kind;
    s.fans += fans;
    s.hype = clamp(s.hype + k.hype * f);
    if (k.fun) s.needs.fun = clamp(s.needs.fun + k.fun * f);
    this.feed({ who: 'me', text, likes: Math.round((s.fans * 0.4 + this.rnd() * 12) * f) });
    if (this.launched && s.idea) {
      const n = Math.floor(this.rnd() * (k.join * f + 1));
      if (n) this.tell('junior', `I saw your post. ${this.join('class', n) ? 'We are trying it.' : 'Nice one.'}`);
    }
  },

  feed(p) {
    const F = this.s.feed;
    F.push({ t: Math.floor(this.s.t), ...p });
    if (F.length > 20) F.shift();
  },
};
