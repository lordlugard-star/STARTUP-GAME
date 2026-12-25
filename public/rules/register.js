// The register: the class head passes the list around, you sign, and in the evening it goes to the school.
// Until then she or a friend can still write your name on it, if they want to. The words are in classroom.js.
import { REGISTER as SAYS, HEAD } from '../classroom.js';
import { CLASSMATES } from '../schools.js';
import { money, put } from './common.js';

// list: the one of today. state: '' (your name is not on it), signed (by you), asked (somebody wrote it, see by),
// missed (it passed you) or out (crossed out). lines: what was said on the phone today. wants: she asks for money.
// signs: for how long people remember. warm: how well the class head knows you. asks: how often you asked this semester.
// owed: how often you signed for a friend. burnt: the semester in which a friend got into trouble for you.
const newList = () => ({ state: '', by: '', asked: {}, lines: [], wants: false, closed: false });
export const fields = () => ({ list: newList(), signs: { warm: 0, asks: 0, term: 1, owed: {}, burnt: {} } });

export const SIGNERS = { ...CLASSMATES, junior: { name: 'Junior' } };

export const rules = {
  /* ---- in class ---- */
  // The list reaches your table. If your head is somewhere else, it can pass you.
  // On your laptop nobody asks you anything: you sign without looking up, or you find out later that you did not.
  listComes() {
    const R = this.b.register,
      { list, lecture } = this.s,
      passed = lecture.mode !== 'listen' && this.rnd() < R.passesYou;
    if (passed) list.state = 'missed';
    if (lecture.mode === 'laptop') {
      if (passed) return this.tell(HEAD.name, SAYS.unseen);
      list.state = 'signed';
      this.s.signs.warm++;
      return;
    }
    lecture.card = passed ? { kind: 'passed' } : this.listCard();
  },
  listCard() {
    const R = this.b.register;
    return { kind: 'list', friend: this.rnd() < R.friendAsks ? this.pick(['junior', 'steve']) : '' };
  },
  // You slept.
  listPasses() {
    if (!this.s.list.state) this.s.list.state = 'missed';
  },
  // v: 0 is your own name, or running after her. 1 is also the name of your friend, or letting it go.
  answerList(v) {
    const { list, signs, lecture } = this.s,
      { card } = lecture,
      R = this.b.register,
      name = SIGNERS[card.friend]?.name || '',
      end = (text, good = null, fx = {}) => {
        this.give(fx);
        card.result = { text: put(text, { head: HEAD.name, friend: name }), good, fx };
      };
    if (card.kind === 'passed') {
      if (v !== 0) return end(SAYS.left);
      const ok = this.rnd() < R.runAfter;
      if (ok) list.state = 'signed';
      return end(ok ? SAYS.afterYes : SAYS.afterNo, ok);
    }
    list.state = 'signed';
    signs.warm++;
    if (!card.friend) return end(SAYS.signed);
    if (v !== 1) return end(SAYS.refused);
    if (this.rnd() < R.seenSigning) {
      list.state = 'out';
      return end(SAYS.caughtBoth, false);
    }
    signs.owed[card.friend] = (signs.owed[card.friend] || 0) + 1;
    end(SAYS.signedBoth, true, { friends: 0.5 });
  },

  /* ---- on the phone ---- */
  // Why nobody can write your name now. '' when you can ask.
  whyMark() {
    const s = this.s,
      p = this.atSchool && this.plan;
    if (!p || p.exam || this.onLeave) return 'No register today';
    if (s.school.late) return 'Pay your fees first';
    if (this.minuteOfDay < this.b.school.classFromHour * 60) return 'Class did not start yet';
    if (s.list.closed) return 'The school has the list now';
    if (s.list.state === 'signed' || s.list.state === 'asked') return 'Your name is on it';
    if (s.list.state === 'out') return 'You were crossed out';
    return s.queue[0]?.on && s.queue[0].id === 'class' ? 'You are in class' : '';
  },
  whyAskHead() {
    return this.whyMark() || (this.s.list.asked.head ? 'She said no today' : '');
  },
  whyAskFriend(id) {
    return this.whyMark() || (this.s.today.class ? 'Ask the class head' : this.s.list.asked[id] ? 'Asked today' : '');
  },
  // Everybody forgets a little when a new semester starts.
  freshSigns() {
    const { signs } = this.s;
    if (signs.term !== this.term.n) Object.assign(signs, { term: this.term.n, asks: 0, burnt: {} });
    return signs;
  },
  askHead() {
    const R = this.b.register,
      { list } = this.s;
    if (this.whyAskHead() || list.wants) return;
    const signs = this.freshSigns(),
      there = !!this.s.today.class,
      yes = there ? R.headThere : R.head + R.headPerWarm * signs.warm - R.headPerAsk * signs.asks,
      r = this.rnd();
    list.lines.push(['me', there ? SAYS.askThere : SAYS.ask]);
    if (!there) signs.asks++;
    if (r < yes) this.headSigns(this.pick(there ? SAYS.yesThere : SAYS.yes));
    else if (r < yes + R.headWants) {
      list.wants = true;
      this.listSays('head', SAYS.wants);
    } else {
      list.asked.head = 1;
      this.listSays('head', this.pick(SAYS.no));
    }
  },
  payHead(pay) {
    const { list, signs } = this.s,
      cost = this.b.register.headCost;
    if (!list.wants || this.whyMark() || (pay && this.s.cash < cost)) return;
    list.wants = false;
    list.asked.head = 1;
    if (!pay) return;
    this.book(-cost, 'school', 'the class head');
    signs.warm++;
    this.headSigns(SAYS.paid);
  },
  // If you really were in class it is only the truth, and nobody can cross it out.
  headSigns(text) {
    const { list } = this.s;
    list.state = this.s.today.class ? 'signed' : 'asked';
    list.by = 'head';
    this.markDay();
    this.listSays('head', text);
  },
  askFriend(id) {
    const R = this.b.register,
      { list } = this.s;
    if (!SIGNERS[id] || this.whyAskFriend(id)) return;
    const signs = this.freshSigns(),
      warm = this.s.campus.warm[id] || 0,
      yes = R.friend + R.friendPerOwed * (signs.owed[id] || 0) + R.friendPerWarm * warm - R.friendPerAsk * signs.asks;
    list.asked[id] = 1;
    list.lines.push(['me', `${SIGNERS[id].name}, ${SAYS.ask}`.replace('Hey, m', 'm')]);
    if (signs.burnt[id]) return this.listSays(id, SAYS.friendBurnt);
    if (this.rnd() >= yes) return this.listSays(id, this.pick(SAYS.friendNo));
    signs.asks++;
    if (signs.owed[id]) signs.owed[id]--;
    list.state = 'asked';
    list.by = id;
    this.listSays(id, this.pick(SAYS.friendYes));
  },
  listSays(id, text) {
    const who = id === 'head' ? HEAD.name : SIGNERS[id].name;
    this.s.list.lines.push(['they', put(text, { cost: money(this.b.register.headCost) }), who]);
  },

  /* ---- the evening ---- */
  // What the register says about today, for your marks.
  markDay() {
    const { state } = this.s.list,
      c = this.s.school;
    if (state === 'asked') c.days[this.plan.day] = 'signed';
    else if (this.s.today.class) c.days[this.plan.day] = state === 'signed' ? 'here' : 'missed';
  },
  // The list goes to the school. The lecturer may read the names out loud before that.
  closeList() {
    const { list, signs } = this.s,
      p = this.atSchool && this.plan,
      R = this.b.register;
    if (list.closed) return;
    list.closed = true;
    if (!p || p.exam || this.onLeave || this.s.school.late) return;
    const words = { by: p.subject.by, friend: SIGNERS[list.by]?.name, subject: p.subject.name };
    if (list.state === 'asked') {
      const head = list.by === 'head';
      if (this.rnd() < (head ? R.headCaught : R.friendCaught) + R.caughtPerAsk * (signs.asks - 1)) {
        list.state = 'out';
        this.s.school.days[p.day] = 'missed';
        if (head) signs.warm = Math.max(0, signs.warm - 3);
        else {
          signs.burnt[list.by] = 1;
          this.knowBetter(list.by, -Math.min(2, this.s.campus.warm[list.by] || 0));
        }
        return this.tell(HEAD.name, put(head ? SAYS.headCaught : SAYS.called, words));
      }
    }
    this.markDay();
    const on = list.state === 'signed' || list.state === 'asked';
    if (list.state || !this.s.today.skip) this.tell('school', put(on ? SAYS.kept : SAYS.empty, words), !on);
  },
  newList() {
    this.s.list = newList();
  },
  registerMorning() {
    if (this.plan && !this.plan.exam)
      this.soon((this.b.register.closesAt - this.b.time.dayStartHour) * 60, 'closeList');
  },
};
