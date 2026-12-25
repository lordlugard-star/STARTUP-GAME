// The last piece of the AI story: you show your AI to the world, the big labs write to you, and you choose a road.
// The words are in offers.js, the numbers under offers in balance.json, the windows in ui/offers.js.
import * as W from '../offers.js';
import { CLASSMATES } from '../schools.js';
import { GIVEN_NAMES } from '../world-people.js';
import { LABS, NIGHT } from '../frontier.js';
import { money, clamp, put } from './common.js';

// shown: the day of your video, or 0. beat: what you tapped in it, in seconds. post: its number on Social.
// letters: { id, lab, price, until, nerve: how much you may still ask, red: the line they never take out, out: lines they took out,
//   more: you got more money, longer: they moved the date, extra: a line only this lab wants, state: open, gone, off or signed, said }
// wave: how many times the labs wrote. known: you know how far they can go. tip: the line that Dad found. dad: '', asks, sent, told.
// kid: null, '' while you did not answer, or a name in KID.says. poach: { name, lab, state: asks, or how it ended }.
// copy: { lab, post, day, heard, did }. end: how it ended, see endingOf. after: the last evening waits for you.
export const fields = () => ({
  offers: {
    shown: 0,
    beat: [],
    post: 0,
    letters: [],
    wave: 0,
    known: false,
    tip: '',
    dad: '',
    kid: null,
    kidName: '',
    poach: null,
    copy: null,
    end: null,
    after: false,
  },
});

const HOUR = 60;

export const rules = {
  /* ---- you show it ---- */
  whyFilm() {
    const { study, offers } = this.s;
    return !study.mine ? 'It must work first' : offers.shown ? 'The world saw it' : '';
  },
  // taps: what you tapped in the video, in seconds, the first one is 0.
  showWorld(taps, text) {
    const O = this.s.offers,
      B = this.b.offers;
    if (this.whyFilm() || taps.length < 3) return;
    O.shown = this.day;
    O.beat = taps.slice(0, 16);
    const p = this.feed({
      who: 'me',
      kind: 'story',
      big: 'video',
      day: this.day,
      beat: O.beat,
      text: text.trim().slice(0, this.b.progress.letters) || W.VIDEO,
      likes: 40,
    });
    O.post = p.id;
    this.give(B.shown);
    this.soon(20, 'goesWild', 0);
    this.soon(5 * HOUR, 'labLooks');
    this.soon(this.between(B.first) * HOUR, 'offerComes');
    return p;
  },
  goesWild(i) {
    const { offers: O } = this.s,
      X = W.WILD[i],
      p = this.postOf(O.post),
      me = { me: this.s.name };
    if (!p) return;
    p.likes = Math.round(X.likes * (0.85 + this.rnd() * 0.3));
    for (const text of X.said) this.commentOn(p, { text });
    if (X.lab) this.commentOn(p, { who: LABS[this.pick(Object.keys(LABS))].lab, text: X.lab, lab: 1 });
    if (X.press) {
      this.labPost('', { title: W.PRESS_SHOWN.title, text: put(W.PRESS_SHOWN.text, me) });
      if (this.s.school) this.tell('mum', W.MUM_SAW);
      this.happened('shown');
    }
    this.give(this.b.offers.wild);
    this.alert({
      kind: 'social',
      title: 'Your video',
      text: `${p.likes.toLocaleString('en')} people like it.`,
      go: `social:${p.id}`,
      need: !!X.press || i === W.WILD.length - 1,
    });
    if (W.WILD[i + 1]) this.soon(this.between(this.b.offers.wildEvery), 'goesWild', i + 1);
  },
  labLooks(n = 0) {
    const O = this.s.offers;
    O.firstLab ||= this.pick(Object.keys(LABS));
    this.tell(`${LABS[O.firstLab].lab}, jobs`, W.INTERN[n], true);
    if (!n) this.soon(9 * HOUR, 'labLooks', 1);
  },

  /* ---- the letters ---- */
  get openLetters() {
    return this.s.offers.letters.filter(l => l.state === 'open');
  },
  letterOf(id) {
    return this.s.offers.letters.find(l => l.id === +id);
  },
  // Everybody who works on it with you, by name.
  get myPeople() {
    const { marks } = this.s.story,
      kevin = ['partner', 'back'].includes(marks.kevin) ? ['Kevin'] : [];
    return [...this.s.staff.map(p => p.name), ...this.s.campus.mates.map(id => CLASSMATES[id].name), ...kevin];
  },
  offerComes() {
    const O = this.s.offers,
      B = this.b.offers;
    if (O.end) return;
    if (this.isNight) return this.soon(HOUR, 'offerComes');
    const wave = ++O.wave,
      late = wave > B.waves.length,
      busy = this.openLetters.map(l => l.lab),
      free = Object.keys(LABS).filter(id => !busy.includes(id) && (late || !O.letters.some(l => l.lab === id))),
      quiet = O.copy?.did === 'quiet' && !O.copy.wrote && !busy.includes(O.copy.lab),
      lab =
        wave === 1
          ? O.firstLab || this.pick(free)
          : quiet
            ? O.copy.lab
            : this.pick(free.length ? free : Object.keys(LABS));
    if (quiet) O.copy.wrote = 1;
    const { study } = this.s,
      factor =
        (late ? this.between(B.late) : B.waves[wave - 1]) *
        (1 + (study.mine - study.today) / 60) *
        (O.copy?.did ? B.copied[quiet ? 'quiet' : O.copy.did === 'quiet' ? 'none' : O.copy.did] : 1),
      l = {
        id: this.s.nid++,
        lab,
        price: Math.round((B.price * factor) / 5e6) * 5e6,
        until: this.s.t + this.between(B.lasts) * HOUR,
        nerve: B.nerve,
        red: this.pick(Object.keys(W.CLAUSES)),
        out: [],
        read: [],
        greet: Math.min(wave, W.GREET.length) - 1,
        state: 'open',
        ...(quiet && { extra: 'talk' }),
      };
    // By the evening, at a full hour.
    l.until = Math.floor(l.until / 1440) * 1440 + 18 * HOUR;
    O.letters.push(l);
    this.soon(l.until - this.s.t, 'offerEnds', l.id);
    this.alert({
      kind: 'startup',
      title: `A letter from ${LABS[lab].lab}`,
      text: `${W.PAPERS.sell.ask} ${money(l.price)}.`,
      go: `offers:${l.id}`,
      need: true,
    });
    if (wave === 1) {
      this.soon(4 * HOUR, 'kidWrites');
      if (this.s.school) this.soon(2 * HOUR, 'dadHears');
    }
    if (wave === 2) {
      this.soon(6 * HOUR, 'poachComes');
      this.soon(this.between(B.copyIn) * HOUR, 'copyComes');
    }
    this.soon(this.between(late ? B.lateEvery : B.every) * HOUR, 'offerComes');
  },
  // The date passed. Sometimes it was not so serious.
  offerEnds(id) {
    const l = this.letterOf(id);
    if (this.s.offers.end || l?.state !== 'open') return;
    if (!l.longer && this.rnd() < this.b.offers.bluff) {
      l.longer = true;
      l.until += 1440;
      l.said = W.TALK.longer;
      this.soon(1440, 'offerEnds', id);
      return this.alert({
        kind: 'startup',
        title: `${LABS[l.lab].lab} waits one more day`,
        text: l.said,
        go: `offers:${id}`,
        need: true,
      });
    }
    this.closeLetter(l, 'gone', W.TALK.gone);
    this.alert({ kind: 'startup', title: `${LABS[l.lab].lab} is gone`, text: l.said, go: 'offers:' });
  },
  closeLetter(l, state, said) {
    l.state = state;
    l.said = said;
    this.sawPage(`offers:${l.id}`);
    const O = this.s.offers;
    if (O.wave < this.b.offers.waves.length || this.openLetters.length || O.quiet) return;
    O.quiet = true;
    this.alert({ kind: 'startup', title: 'No new letters', text: W.QUIET, go: 'offers:', need: true });
  },
  refuseLetter(id) {
    const l = this.letterOf(id);
    if (l?.state === 'open') this.closeLetter(l, 'off', 'You said no.');
  },

  /* ---- one letter: three papers with small print ---- */
  // The lines of a paper. id: left in by them, or taken out for you.
  linesOf(l, road) {
    return [...W.ON_PAPER[road], ...(l.extra ? [l.extra] : [])].filter(id => id !== 'team' || this.myPeople.length);
  },
  leftIn(l, road) {
    return this.linesOf(l, road).filter(id => !l.out.includes(id));
  },
  // price: what stands on top. now: what you get today. weekly: what comes every week after that.
  moneyOf(l, road) {
    const B = this.b.offers[road],
      left = this.leftIn(l, road),
      price = l.price * B.part,
      now = price * (left.includes('vest') ? B.vest : 1) * (l.out.includes('team') && B.team ? B.team : 1),
      round = n => Math.round(n / 1e5) * 1e5;
    return { price: round(price), now: round(now), weekly: left.includes('once') ? 0 : round(price * (B.weekly || 0)) };
  },
  clauseText(l, road, id, part) {
    const names = this.myPeople,
      M = this.moneyOf({ ...l, out: part === 'out' ? [...l.out, id] : l.out }, road);
    return put(W.CLAUSES[id][part], {
      now: money(M.now),
      weekly: money(M.weekly || M.price * (this.b.offers[road].weekly || 0)),
      people: names.length > 2 ? `${names[0]}, ${names[1]} and others` : names.join(' and '),
    });
  },
  rivalOf(l) {
    return this.openLetters.find(x => x !== l);
  },
  // You ask them to take a line out. Every question makes them a little tired of you. Another open letter helps.
  askOut(id, clause) {
    const l = this.letterOf(id),
      O = this.s.offers;
    if (l?.state !== 'open' || l.out.includes(clause)) return;
    const tip = O.tip === clause,
      rival = this.rivalOf(l),
      no = !tip && !rival && l.red === clause;
    if (!tip) l.nerve--;
    if (l.nerve < 0) return this.closeLetter(l, 'off', W.TALK.bye);
    const step = W.TALK.yes.length - 1 - Math.min(W.TALK.yes.length - 1, l.nerve);
    if (!no) l.out.push(clause);
    l.said =
      rival && !tip
        ? put(W.TALK.rival, { lab: LABS[rival.lab].lab }).replace(' More.', '')
        : W.TALK[no ? 'no' : 'yes'][step];
    return !no;
  },
  askMore(id) {
    const l = this.letterOf(id),
      O = this.s.offers,
      B = this.b.offers.more;
    if (l?.state !== 'open') return;
    l.nerve--;
    if (l.nerve < 0) return this.closeLetter(l, 'off', W.TALK.bye);
    if (l.more) {
      l.said = W.TALK.noMore;
      return false;
    }
    const rival = this.rivalOf(l);
    l.more = true;
    l.price = Math.round((l.price * (O.known ? B.known : rival ? B.rival : B.alone)) / 1e6) * 1e6;
    l.said = O.known ? W.TALK.found : rival ? put(W.TALK.rival, { lab: LABS[rival.lab].lab }) : this.pick(W.TALK.more);
    return true;
  },

  /* ---- what happens around the letters ---- */
  dadHears() {
    const O = this.s.offers;
    if (O.end || O.dad) return;
    O.dad = 'asks';
    this.tell('dad', W.DAD_HEARS, true);
  },
  sendDad(id, road) {
    const O = this.s.offers,
      l = this.letterOf(id);
    if (O.dad !== 'asks' || !l) return;
    O.dad = 'sent';
    this.sawPage('chat:dad');
    this.s.log.push({
      t: Math.floor(this.s.t),
      who: 'dad',
      me: 1,
      read: 1,
      text: 'Here is the paper, Dad. All the pages.',
    });
    this.addTrust(5);
    this.soon(this.b.offers.dadReads * HOUR, 'dadFound', { road });
  },
  dadFound({ road }) {
    const O = this.s.offers,
      left = this.linesOf({ out: [] }, road).filter(
        id => !this.openLetters.length || this.openLetters.some(l => !l.out.includes(id)),
      );
    if (O.end) return;
    O.dad = 'told';
    // Your name first. Then the money.
    O.tip = ['name', 'place', 'vest', 'only'].find(id => left.includes(id)) || left[0] || 'name';
    this.tell('dad', put(W.DAD_FOUND, { line: W.CLAUSES[O.tip].dad }), true);
  },
  kidWrites() {
    const O = this.s.offers;
    if (O.kid !== null) return;
    O.kid = '';
    O.kidName = this.pick(GIVEN_NAMES);
    this.alert({
      kind: 'people',
      title: `A letter from ${O.kidName}`,
      text: 'There is no money in this one.',
      go: 'offers:kid',
      need: true,
    });
  },
  answerKid(say) {
    const O = this.s.offers;
    if (O.kid !== '' || !W.KID.says[say]) return;
    O.kid = say;
    this.sawPage('offers:kid');
    this.give(this.b.offers.kid);
    this.soon(this.between(this.b.offers.kidBack) * HOUR, 'kidBack');
  },
  kidBack() {
    const { kid, kidName } = this.s.offers;
    this.tell(kidName, W.KID.says[kid][1], true);
  },
  // A lab writes to one of your people. Who was treated well comes to you first.
  poachComes() {
    const s = this.s,
      O = s.offers,
      lab = LABS[this.pick(Object.keys(LABS))].lab,
      staff = s.staff.map(p => ({ id: p.id, name: p.name, good: p.mood >= this.b.offers.goodMood })),
      mates = s.campus.mates.map(id => ({
        mate: id,
        name: CLASSMATES[id].name,
        good: s.story.marks.class !== 'waiting',
      })),
      [helper] = Object.keys(s.study.helped),
      who = [...staff, ...mates].length ? this.pick([...staff, ...mates]) : null;
    if (O.end || O.poach) return;
    if (!who) return helper && this.tell(helper, put(W.POACH.helper, { lab }));
    O.poach = { ...who, lab, state: 'asks' };
    if (!who.good) return this.poachLeaves(W.POACH.gone);
    const pay = money(this.b.offers.poachPay);
    this.tell(who.name, put(W.POACH.asks, { lab, pay }), false);
    this.alert({
      kind: 'team',
      title: `${who.name} got a letter too`,
      text: put(W.POACH.asks, { lab, pay }),
      go: 'offers:poach',
      need: true,
    });
    this.soon(72 * HOUR, 'poachWaits');
  },
  poachWaits() {
    if (!this.s.offers.end && this.s.offers.poach.state === 'asks') this.poachLeaves(W.POACH.waited);
  },
  poachLeaves(text, state = 'gone') {
    const s = this.s,
      P = s.offers.poach,
      p = this.person(P.id);
    P.state = state;
    this.sawPage('offers:poach');
    this.tell(P.name, put(text, { lab: P.lab }), true);
    if (p) this.leaves(p);
    if (P.mate) s.campus.mates = s.campus.mates.filter(id => id !== P.mate);
  },
  answerPoach(say) {
    const O = this.s.offers,
      P = O.poach,
      B = this.b.offers;
    if (P?.state !== 'asks' || !W.POACH.says[say]) return;
    const text = W.POACH.says[say][1];
    if (say === 'go') return this.poachLeaves(text, 'go');
    P.state = say;
    this.sawPage('offers:poach');
    if (say === 'stay') this.give({ own: -B.part });
    if (say === 'letter') O.known = true;
    const p = this.person(P.id);
    if (p) p.mood = clamp(p.mood + 20);
    this.tell(P.name, put(text, { top: money(Math.round((B.price * B.top) / 1e7) * 1e7) }), true);
  },
  // Another lab shows the same thing. Its demo is your own rhythm: whoever listens to both will hear it.
  copyComes() {
    const O = this.s.offers;
    if (O.end || O.copy) return;
    const taken = O.letters.map(l => l.lab),
      free = Object.keys(LABS).filter(id => !taken.includes(id)),
      lab = this.pick(free.length ? free : Object.keys(LABS)),
      words = this.labWords(lab),
      p = this.labPost(lab, {
        title: put(W.COPY.title, words),
        text: put(W.COPY.text, words),
        beat: O.beat,
        copy: 1,
        big: 'copy', // never dropped when the feed is full
        day: this.day,
        likes: 1900000,
      });
    O.copy = { lab, post: p.id, day: this.day, heard: false, did: '' };
    this.alert({
      kind: 'frontier',
      title: p.title,
      text: `${words.lab} has something very similar.`,
      go: `social:${p.id}`,
      need: true,
    });
    this.soon(14 * HOUR, 'copyTold');
    this.soon(80 * HOUR, 'copyLate');
  },
  copyTold() {
    const { copy, end } = this.s.offers,
      p = this.postOf(copy.post);
    if (end || copy.did) return;
    if (p) this.commentOn(p, { text: W.COPY.under });
    copy.heard = true;
    this.tell(this.s.school ? 'kevin' : 'grace', W.COPY.told, true);
  },
  copyLate() {
    if (!this.s.offers.copy.did) this.answerCopy('silent');
  },
  answerCopy(did) {
    const { offers: O, name } = this.s,
      C = O.copy,
      p = this.postOf(C?.post);
    if (!C || C.did || !W.COPY.does[did] || O.end) return;
    C.did = did;
    if (did === 'loud') {
      this.feed({
        who: 'me',
        kind: 'story',
        big: 'proof',
        day: this.day,
        beat: O.beat,
        text: this.copyText('loud'),
        likes: 3100000,
      });
      this.give(this.b.offers.loud);
      this.soon(5 * HOUR, 'copySorry');
      this.happened('caught');
    }
    if (p) {
      p.chose = put(W.COPY.does[did][0], { me: name });
      p.after = this.copyText(did);
    }
  },
  copyText(did) {
    const { offers: O } = this.s;
    return put(W.COPY.does[did][1], { day: O.shown, lab: LABS[O.copy.lab].lab });
  },
  copySorry() {
    const { offers: O, name } = this.s,
      words = { ...this.labWords(O.copy.lab), n: O.beat.length, me: name },
      p = this.labPost('', { title: put(W.COPY.sorry.title, words), text: put(W.COPY.sorry.text, words) });
    this.alert({ kind: 'frontier', title: p.title, text: p.text, go: `social:${p.id}`, need: true });
  },

  /* ---- the road that you choose ---- */
  whyRoad(road) {
    const { shown, end, letters } = this.s.offers,
      { refuse } = this.b.offers;
    if (!shown || end) return end ? 'You chose already' : 'Show it to the world first';
    const no = letters.filter(l => l.state !== 'open').length;
    return road === 'own' && no < refuse
      ? `First let ${refuse - no} more letter${refuse - no === 1 ? '' : 's'} go`
      : '';
  },
  // road: sell, license or join with a letter, free or own without one. sign: your signature, lines of [x, y] from 0 to 1.
  chooseRoad(road, letterId, sign = []) {
    const s = this.s,
      O = s.offers,
      B = this.b.offers,
      l = W.PAPERS[road] && this.letterOf(letterId);
    if (this.whyRoad(road) || (W.PAPERS[road] ? l?.state !== 'open' : !['free', 'own'].includes(road))) return;
    const left = l ? this.leftIn(l, road) : [],
      M = l && this.moneyOf(l, road),
      stays = left.includes('team') ? -B.sad : B.glad,
      words = l && this.labWords(l.lab),
      vow = NIGHT.says.find(x => x[0] === s.lab.why)?.[1] || '',
      x = {
        road,
        ...words,
        price: M ? money(M.price) : '',
        left: Object.assign(id => left.includes(id), { all: left }),
        m: s.story.marks,
        f: this.storyFacts(),
        parents: !!s.school,
        school: this.atSchool,
        people: this.myPeople.filter(n => n !== 'Kevin'),
        poach: O.poach?.state === 'asks' ? { ...O.poach, state: 'stay' } : O.poach,
        kid: O.kid,
      },
      fill = {
        ...words,
        me: s.me || s.name,
        price: x.price,
        count: money(this.b.school.fees),
        chairs: this.myPeople.length + 5,
        one: this.myPeople[0],
        day: O.shown,
      },
      text = t => put(t, { ...fill, chairs: NUMBERS[fill.chairs] || fill.chairs }),
      cap = t => t.replace(/(^|[.!?] "?|^")([a-z])/g, (_, a, b) => a + b.toUpperCase()),
      old = s.feed.find(p => p.who === 'me' && p.big && p.id !== O.post && p.day < O.shown);
    O.poach &&= x.poach;
    O.end = {
      ...W.endingOf(x, t => cap(text(t))),
      road,
      day: this.day,
      left,
      sign,
      vow,
      lab: l?.lab || '',
      feed: [
        ...W.FEED[road](x).map(([who, t]) => ({
          who: who === x.lab ? l.lab : who === null ? 'me' : who,
          text: cap(text(t)),
        })),
        ...(old ? [{ who: s.name, text: put(W.OLD_POST, { day: old.day }), old: old.text }] : []),
      ],
      turn: text(
        W.NIGHT_AFTER.turn[left.includes('name') ? 'name' : road === 'join' && !left.includes('place') ? 'home' : road],
      ),
    };
    O.after = true;
    for (const x of this.openLetters) x.state = x === l ? 'signed' : 'gone';
    for (const a of s.alerts) if (a.go.startsWith('offers')) a.read = 1;
    if (M) this.book(M.now, 'labs', LABS[l.lab].lab);
    this.give(B.gives[road]);
    if (left.includes('team') || l?.out.includes('team')) for (const p of s.staff) p.mood = clamp(p.mood + stays);
    if (M?.weekly) this.soon(7 * 1440, 'offerPays', { lab: l.lab, each: M.weekly });
    this.soon(20 * HOUR, 'afterNews', 0);
  },
  offerPays({ lab, each }) {
    this.book(each, 'labs', LABS[lab].lab);
    this.tell(LABS[lab].lab, `${money(each)} for this week.`);
    this.soon(7 * 1440, 'offerPays', { lab, each });
  },
  // What the world does with it, for some weeks.
  afterNews(i) {
    const { offers: O, name } = this.s,
      { road, lab, left } = O.end;
    if (!i && W.AFTER[road]) {
      const words = { ...this.labWords(lab), me: name },
        x = W.AFTER[road]({ left: id => left.includes(id) });
      this.releaseModel(lab);
      const p = this.labPost(lab, {
        title: put(x.title, { ...words, ...this.labWords(lab) }),
        text: put(x.text, words),
      });
      this.alert({ kind: 'frontier', title: p.title, text: p.text, go: `social:${p.id}`, need: true });
    } else if (!left.includes('name') && !left.includes('only'))
      this.ownPost(this.someone('builder'), this.rarely('built', W.BUILT), { me: name });
    if (i < this.b.offers.afterPosts) this.soon(this.between(this.b.offers.afterEvery) * HOUR, 'afterNews', i + 1);
  },
  // You sold what you have not thought of yet.
  get soldFuture() {
    const { end } = this.s.offers;
    return !!end?.left.includes('all');
  },
};
const NUMBERS = [, , , , , 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
