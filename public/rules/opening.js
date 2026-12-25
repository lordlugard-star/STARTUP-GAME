// The start of a game: who you are, and the school fees that Dad sends on the first morning. The words are in opening.js.
import { DAD_ASKS } from '../opening.js';
import { DAD_PAYS, SCHOOLS } from '../schools.js';
import { money, put } from './common.js';

// me: your name. said: what you answered when Dad asked if it is serious. tips: how often you saw each tip.
// feesDue: Dad did not send the money for the fees yet. feesCall: he sent it, and wants to talk about it.
export const fields = () => ({ me: '', said: '', tips: {}, feesDue: false, feesCall: false });

export const rules = {
  // What you told your family in the opening: { me, look, path, school, course, startup, said, log }.
  meetFamily(o) {
    const s = this.s;
    s.me = o.me || '';
    s.name = o.startup || s.name;
    this.choosePath(o.path);
    this.chooseSchool(o.school);
    this.wishCourse(o.course);
    if (DAD_ASKS[o.said]) s.said = o.said;
    (s.met ||= {}).solange = 1; // Kevin gave her your name
    for (const m of o.log || []) s.log.push({ t: Math.floor(s.t), read: 1, ...m });
  },
  // On the first morning, see fresh in sim.js.
  feesCome() {
    const s = this.s;
    if (!s.feesDue) return;
    s.feesDue = false;
    s.feesCall = true;
    this.book(this.b.school.fees, 'family', 'Dad, for the fees');
    this.tell('dad', `I sent you ${money(this.b.school.fees)}. Count it.`, false);
    this.dadRings();
  },
  // He rings until you have a free hand.
  dadRings() {
    if (!this.s.feesCall) return;
    if (this.cannotAnswer) this.soon(60, 'dadRings');
    else this.s.ringing = 'dad';
  },
  // What Dad says about the money, for the kind of school you chose.
  get dadPays() {
    return put(DAD_PAYS[this.uni.kind || 'none'], {
      name: SCHOOLS[this.s.campus.place]?.name,
      dad: money(this.uni.dad || 0),
    });
  },
};
