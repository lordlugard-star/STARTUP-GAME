// Where your team works: at first in your own room, later in an office that you rent in town.
// Home and office are two things: s.office is the home you live in (an old name, saves need it), s.workplace the office.
// The words are in workplaces.js, the numbers under workplaces in balance.json.
import { WORKPLACES, MOVED, BACK_HOME, AGENT, SAYS } from '../workplaces.js';
import { money } from './common.js';

// workplace: the floor you rent, or ''. paidUntil: the last day that is paid. bossHere: you are in the office now.
export const fields = () => ({ workplace: '', paidUntil: 0, bossHere: false });

const dayCount = n => `${n} day${n === 1 ? '' : 's'}`;

export const rules = {
  get workplaceInfo() {
    return this.b.workplaces.floors[this.s.workplace] || null;
  },
  // Some work from their phone and need no desk.
  sits(p) {
    return !this.b.staff.roles[p.role].noDesk;
  },
  get seated() {
    return this.s.staff.filter(p => this.sits(p));
  },
  // How many people can sit and work.
  get desks() {
    return this.workplaceInfo?.desks ?? this.b.workplaces.homeDesks;
  },
  // Why nobody more can come. '' when there is a free desk.
  get noDesk() {
    if (this.seated.length < this.desks) return '';
    if (!this.workplaceInfo) return 'Your home is full. Rent an office';
    return this.nextWorkplace ? 'No free desk. A bigger office has more' : 'Every desk is taken';
  },
  get nextWorkplace() {
    return Object.keys(this.b.workplaces.floors).find(id => this.b.workplaces.floors[id].desks > this.desks);
  },
  // How well the place lets them work. With more people than desks, they share.
  get placeSpeed() {
    const crowd = Math.min(1, this.desks / Math.max(1, this.seated.length));
    return crowd * (this.workplaceInfo?.team ?? 1) * (this.s.bossHere ? this.b.workplaces.bossHere : 1);
  },
  // What the days that you already paid are worth when you change to another floor.
  get rentLeft() {
    const w = this.workplaceInfo,
      { days } = this.b.workplaces;
    return w ? Math.round((w.rent * Math.max(0, Math.min(days, this.s.paidUntil - this.day))) / days / 100) * 100 : 0;
  },
  rentPrice(id) {
    return this.b.workplaces.floors[id].rent - this.rentLeft;
  },
  whyRent(id) {
    const s = this.s;
    if (id === s.workplace) return 'You rent this one';
    if (this.seated.length > this.b.workplaces.floors[id].desks) return 'Too small for your team';
    return s.cash < this.rentPrice(id)
      ? `You need ${money(this.rentPrice(id))}`
      : this.whyBackers(this.rentPrice(id), false);
  },
  rentOffice(id) {
    if (this.whyRent(id)) return false;
    this.book(-this.rentPrice(id), 'office', WORKPLACES[id].name);
    this.moveTeam(id, this.day + this.b.workplaces.days);
    this.s.did.office = 1;
    this.teamSays(MOVED);
    return true;
  },
  // You give the key back. The rest of the month is lost.
  leaveOffice() {
    if (!this.s.workplace) return;
    this.moveTeam('', 0);
    this.teamSays(BACK_HOME);
  },
  moveTeam(id, paidUntil) {
    Object.assign(this.s, { workplace: id, paidUntil });
    this.on('workplace');
  },
  // What one of them says when you greet them at their desk.
  atDesk(id, words) {
    const p = this.person(+id),
      lines = !p?.task ? words.none : p.stuck ? words.stuck : words.work;
    return this.pick(lines).replace('{task}', p?.task?.name);
  },
  // Somebody who is there says it in the chat.
  teamSays(lines) {
    const p = this.here.length && this.pick(this.here);
    if (p) this.write(p, this.pick(lines));
  },
  // At midnight. The rent is for a whole month. If you cannot pay, you get some days, and then the key is gone.
  officeNight() {
    const s = this.s,
      w = this.workplaceInfo,
      { days, warn, grace } = this.b.workplaces;
    if (!w) return;
    const left = s.paidUntil - this.day,
      say = (what, need) =>
        this.tell(AGENT, what.replace('{rent}', money(w.rent)).replace('{days}', dayCount(left + grace + 1)), need);
    if (left === warn) return say(SAYS.soon, s.cash < w.rent);
    if (left >= 0) return;
    if (s.cash >= w.rent) {
      this.book(-w.rent, 'office', WORKPLACES[s.workplace].name);
      s.paidUntil = this.day + days - 1;
      return;
    }
    if (left + grace < 0) {
      say(SAYS.lost, true);
      return this.moveTeam('', 0);
    }
    say(SAYS.late, true);
  },
  // Before 0.30.0 the team worked in your home, and a bigger home had more desks. Whoever had more people than fit in a
  // home now gets an office, with the first month paid.
  upgradeWorkplace(isNew) {
    const s = this.s,
      { floors, days, homeDesks } = this.b.workplaces;
    s.bossHere = false;
    if (s.workplace && !floors[s.workplace]) s.workplace = '';
    if (!isNew || s.staff.length <= homeDesks) return;
    s.workplace = Object.keys(floors).find(id => floors[id].desks >= s.staff.length) || Object.keys(floors).at(-1);
    s.paidUntil = this.day + days;
    this.tell(AGENT, SAYS.gift, true);
  },
};
