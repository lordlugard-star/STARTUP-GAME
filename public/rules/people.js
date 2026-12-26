// The people you know: contacts, messages and your first 100 users.
import { CUSTOMERS, CIRCLES, FIRST_NAMES, CONTACTS, INVESTORS } from '../story.js';

export const fields = () => ({ people: {}, spread: false, hundred: false, log: [] });

export const rules = {
  // A message on the phone. who is a key of CONTACTS, CUSTOMERS or an investor's deal name.
  // need: is it important enough to come up on the screen? Without it, that depends on who writes, see alerts.js.
  tell(who, text, need) {
    if (who === 'app') text = this.named(text);
    this.logLine({ who, text });
    this.alertOfMessage(who, text, need);
  },
  // Too many: the oldest that you read goes away first.
  logLine(m) {
    const L = this.s.log;
    L.push({ t: Math.floor(this.s.t), ...m });
    if (L.length > 60)
      L.splice(
        Math.max(
          0,
          L.slice(0, -1).findIndex(x => x.read),
        ),
        1,
      );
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
    if (id === 'app') return this.severalProducts ? 'Your apps, bills' : `${this.s.name}, bills`;
    return (CONTACTS[id] || CUSTOMERS[id] || INVESTORS[id])?.name || id;
  },

  get joined() {
    return Object.values(this.s.people).reduce((a, b) => a + b, 0);
  },

  // n people from a group start using the product. Returns how many really joined.
  // source: how they came, a name in SOURCES (traffic.js).
  join(circle, n, source = 'known') {
    const s = this.s,
      have = s.people[circle] || 0,
      k = Math.max(0, Math.min(n, CIRCLES[circle].size - have)),
      extra = s.spread ? n - k : 0;
    s.people[circle] = have + k;
    s.users += k + extra;
    this.came(source, k + extra);
    this.addAccounts(circle, k + extra);
    this.milestones();
    return k + extra;
  },

  // 50 people: strangers start to come. 100 people: your family hears about it. Call this whenever people join.
  milestones() {
    const s = this.s;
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
  },

  whyInvite(circle) {
    const s = this.s,
      C = CIRCLES[circle];
    if (!this.launched) return 'Build something first';
    if (!s.idea) return 'Choose an idea first';
    if ((s.people[circle] || 0) >= C.size) return 'All in';
    if (!this.contacts.some(c => c.id === C.lead)) return `Meet ${CUSTOMERS[C.lead].name}`;
    return s.daily['invite:' + circle] ? 'Tomorrow' : '';
  },

  invite(circle) {
    if (this.whyInvite(circle)) return;
    const s = this.s,
      C = CIRCLES[circle],
      fit = this.idea.fit[C.lead],
      n = this.join(circle, Math.floor(this.rnd() * (this.b.circles.inviteMax[fit] + 1)));
    s.daily['invite:' + circle] = 1;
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
};
