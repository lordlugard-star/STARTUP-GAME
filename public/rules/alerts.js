// What your phone tells you, and when. Everything goes into one list. Only what is important comes up on the screen,
// one at a time, and it comes back later until you have read it. The rest stays in the list and never disturbs you.
import { SHIFTS, GIGS, SCAMS } from '../jobs.js';
import { HEAD } from '../classroom.js';

export const ALERT_KINDS = {
  family: 'Family',
  school: 'School',
  work: 'Jobs',
  startup: 'My startup',
  team: 'Team',
  social: 'Social',
  people: 'People',
  frontier: 'Frontier',
};
const KIND_OF = { mum: 'family', dad: 'family', school: 'school', teacher: 'school', app: 'startup' },
  FIRMS = new Set([SHIFTS, GIGS, SCAMS].flatMap(Object.values).map(ad => ad.firm)),
  IMPORTANT = ['family', 'school', 'work'];
export const kindOf = who => (who === HEAD.name ? 'school' : KIND_OF[who] || (FIRMS.has(who) ? 'work' : 'people'));

// alerts: { k, t, kind, title, text, go, need, at, read }. go: the button that opens it, as in data-do.
// need: it is important. once: it comes up soon, but only once, and then it waits in the list. A new one about the same
// page takes the place of the old one. at: it does not come up before that time. alertAt: nothing at all comes up before that time.
// quickAt: nothing with once comes up before that time.
export const fields = () => ({ alerts: [], alertAt: 0, quickAt: 0, alertId: 1 });

export const rules = {
  alert({ kind, title, text, go, need = false, once = false }) {
    const page = this.goIn(go);
    if (page !== go) title = this.named(title);
    go = page;
    const s = this.s,
      { keep } = this.b.alerts,
      same = s.alerts.find(a => !a.read && a.go === go && a.title === title && a.text === text && s.t - a.t < 1440);
    if (same) return; // it already waits for you since today
    if (once) s.alerts = s.alerts.filter(a => a.read || !a.once || a.go !== go);
    s.alerts.push({
      k: s.alertId++,
      t: Math.floor(s.t),
      kind,
      title,
      text,
      go,
      need: need || once,
      at: s.t,
      ...(once && { once }),
    });
    // Too many: first the ones that you do not need any more go away.
    while (s.alerts.length > keep) {
      const old = s.alerts.findIndex(a => a.read || !a.need);
      s.alerts.splice(Math.max(0, old), 1);
    }
  },
  alertOfMessage(who, text, need = IMPORTANT.includes(kindOf(who))) {
    this.alert({ kind: kindOf(who), title: this.nameOf(who), text, go: `chat:${who}`, need });
  },
  // Important, and not read yet.
  get openAlerts() {
    return this.s.alerts.filter(a => a.need && !a.read);
  },
  // The one that may come up now, the oldest first. After some days it only waits in the list.
  get nextAlert() {
    const s = this.s,
      fresh = s.t - this.b.alerts.days * 1440;
    return this.openAlerts.find(a => a.at <= s.t && a.t >= fresh && s.t >= (a.once ? s.quickAt : s.alertAt)) || null;
  },
  // It is on the screen now. Then it is quiet for a while.
  alertShown(k) {
    const { gap, again, quick } = this.b.alerts,
      s = this.s,
      a = s.alerts.find(x => x.k === k);
    if (!a) return;
    s.quickAt = s.t + quick;
    if (a.once) {
      a.need = false;
      return;
    }
    a.at = s.t + again;
    s.alertAt = s.t + gap;
  },
  // "Mark as read". A message is then read in its chat too.
  readAlert(k) {
    const a = this.s.alerts.find(x => x.k === k);
    if (a) this.sawPage(a.go);
  },
  readAllAlerts() {
    for (const a of this.s.alerts) if (!a.read) this.sawPage(a.go);
  },
  // You looked at a page, so all that it had to tell you is read. Every button that you tap comes here too, see main.js.
  // It does not matter how you got there: what you saw does not come up again.
  sawPage(go) {
    const s = this.s,
      [name, arg] = go.split(':');
    for (const a of s.alerts) if (a.go === go || a.go === this.goIn(go)) a.read = 1;
    if (name === 'chat') for (const m of s.log) if (m.who === arg) m.read = 1;
    if (go === 'app:work') for (const m of s.chat) m.read = 1;
  },
};
