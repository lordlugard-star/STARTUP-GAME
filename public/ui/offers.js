// The letters of the big labs, the small print, your signature, and the last evening. It looks like paper: black on white.
// The rules are in rules/offers.js and every word in offers.js.
import * as W from '../offers.js';
import { LABS, PRESS } from '../frontier.js';
import { money } from '../sim.js';
import { OFFICES } from '../world.js';
import { g } from './state.js';
import { esc, clock } from './parts.js';
import { playTake, power } from './audio.js';
import { tweet } from './social.js';
import { roomLook, roomLines } from './frontier.js';
import { signature } from './story.js';

const O = () => g.sim.s.offers,
  DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
let at = '', // the page: '' for the list, the number of a letter, kid, poach, free or own
  road = 'sell', // the paper that you read
  open = '', // the line that you tapped
  signing = false,
  strokes = [], // your signature, lines of [x, y] from 0 to 1
  sure = false;
const until = t => `${DAYS[Math.floor(t / 1440) % 7]}, ${clock(t % 1440)}`;
const letter = () => g.sim.letterOf(at);

/* ---- the list ---- */
const row = (go, title, line, on) =>
  `<button class="of-row" data-do="offers:${go}" ${on ? '' : 'disabled'}><b>${esc(title)}</b><small>${esc(line)}</small></button>`;
function list(sim) {
  const { letters, kid, kidName, poach, copy } = O(),
    asks = poach?.state === 'asks';
  return `<h2>Letters</h2>${asks ? row('poach', poach.name, `Got a letter from ${poach.lab}, and asks you what to do.`, 1) : ''}${kid === '' ? row('kid', kidName, 'There is no money in this one.', 1) : ''}${[
    ...letters,
  ]
    .reverse()
    .map(l =>
      l.state === 'open'
        ? row(l.id, LABS[l.lab].lab, `${money(l.price)}. Until ${until(l.until)}.`, 1)
        : row(l.id, LABS[l.lab].lab, `${money(l.price)}. ${l.said}`, 0),
    )
    .join('')}${letters.length ? '' : '<p>Nobody wrote yet. Go on with your life.</p>'}
    ${copy && !copy.did ? `<button class="of-row" data-do="social:${copy.post}"><b>${esc(LABS[copy.lab].lab)}</b><small>Shows something very similar. See it on Social.</small></button>` : ''}
    <h3>Without a letter</h3><div class="of-roads">${[
      ['free', 'Give it to everybody', 'No money. Anyone can use it, and nobody can ever take it back.'],
      ['own', 'Build your own lab', 'No to all of them. From this room.'],
    ]
      .map(([id, name, line]) => {
        const why = sim.whyRoad(id);
        return `<button class="of-row" data-do="offers:${id}" ${why ? 'disabled' : ''}><b>${name}</b><small>${esc(why || line)}</small></button>`;
      })
      .join('')}</div><div class="of-do"><button data-do="close">Close</button></div>`;
}

/* ---- one letter ---- */
function line(sim, l, id, i) {
  const out = l.out.includes(id),
    text = part => esc(sim.clauseText(l, road, id, part));
  return `<li class="${out ? 'of-out' : ''} ${O().tip === id && !out ? 'of-dad' : ''}"><button data-do="ofline:${id}" aria-expanded="${open === id}"><span>${i + 1}.</span><span>${out ? `<s>${text('line')}</s> <ins>${text('out')}</ins>` : text('line')}</span></button>${
    open === id && !out
      ? `<div><p>${text('means')}</p><button data-do="ofask:${id}">Ask them to take it out</button></div>`
      : ''
  }</li>`;
}
function paper(sim, l) {
  const lab = LABS[l.lab],
    M = sim.moneyOf(l, road),
    X = W.PAPERS[road];
  if (l.state !== 'open')
    return `<p class="of-from">${esc(lab.lab)}</p><h2>${esc(l.said)}</h2><div class="of-do"><button data-do="offers:">All letters</button></div>`;
  return `<p class="of-from"><b style="color:${lab.color}">${esc(lab.lab)}</b><span>Until ${until(l.until)}</span></p><p>${esc(W.GREET[l.greet])}</p>
    <div class="of-tabs" role="group">${Object.entries(W.PAPERS)
      .map(([id, x]) => `<button data-do="ofroad:${id}" aria-pressed="${id === road}">${esc(x.tab)}</button>`)
      .join('')}</div>
    <p class="of-price">${money(M.price)}</p><p>${esc(X.ask)}</p>
    <ol class="of-lines">${sim
      .linesOf(l, road)
      .map((id, i) => line(sim, l, id, i))
      .join('')}</ol>
    ${l.said ? `<p class="of-said"><b>${esc(lab.lab)}:</b> ${esc(l.said)}</p>` : ''}
    ${
      signing
        ? `<div class="of-sign"><canvas aria-label="Sign here with your finger or your mouse"></canvas><p>${sure ? 'You did not read every line. Sign again if you are sure.' : 'Sign here.'} <button class="of-link" data-do="ofwrite">Write my name for me</button></p></div><div class="of-do"><button class="of-main" data-do="ofsign" ${strokes.length ? '' : 'disabled'}>Done</button><button data-do="ofstop">Put the pen down</button></div>`
        : `<div class="of-do"><button class="of-main" data-do="ofpen">${esc(X.sign)}</button><button data-do="ofmore">Ask for more money</button>${O().dad === 'asks' ? '<button data-do="ofdad">Send it to Dad</button>' : ''}<button data-do="ofno">Say no</button><button data-do="offers:">Not now</button></div>`
    }`;
}
const talk = (who, text, says, click) =>
  `<p class="of-from"><b>${esc(who)}</b></p><p class="of-big">${esc(text)}</p><div class="of-says">${Object.entries(
    says,
  )
    .map(([id, [label]]) => `<button data-do="${click}:${id}">${esc(label)}</button>`)
    .join('')}</div><div class="of-do"><button data-do="offers:">Not now</button></div>`;
const BIG = {
  free: [
    'Give it to everybody',
    'You put it online, with everything in it. A lab can take it, and so can a child. You cannot take it back.',
    'Put it online',
  ],
  own: [
    'Build your own lab',
    'No more letters. You hire people, you buy machines, and the next one who shows something in a small room has to look at you.',
    'Tell them all no',
  ],
};
const offers = () => {
  const { sim } = g,
    { kid, kidName, poach } = O(),
    l = letter();
  sim.sawPage(`offers:${at}`);
  const page = l
    ? paper(sim, l)
    : at === 'kid' && kid === ''
      ? talk(kidName, W.KID.text, W.KID.says, 'ofkid')
      : at === 'poach' && poach?.state === 'asks'
        ? talk(
            poach.name,
            W.POACH.asks.replace('{lab}', poach.lab).replace('{pay}', money(sim.b.offers.poachPay)),
            W.POACH.says,
            'ofpoach',
          )
        : BIG[at] && !sim.whyRoad(at)
          ? `<h2>${BIG[at][0]}</h2><p class="of-big">${BIG[at][1]}</p><div class="of-do"><button class="of-main" data-do="ofbig">${sure ? 'Yes, I am sure' : BIG[at][2]}</button><button data-do="offers:">Not now</button></div>`
          : list(sim);
  return `<div class="paper">${page}</div>`;
};

/* ---- your signature ---- */
function pen() {
  const c = document.querySelector('.of-sign canvas');
  if (!c) return;
  const box = c.getBoundingClientRect(),
    r = Math.min(2, devicePixelRatio || 1),
    x = c.getContext('2d');
  c.width = box.width * r;
  c.height = box.height * r;
  Object.assign(x, { lineWidth: 2.6 * r, lineCap: 'round', lineJoin: 'round', strokeStyle: '#12307a' });
  const draw = () => {
      x.clearRect(0, 0, c.width, c.height);
      for (const s of strokes) {
        x.beginPath();
        for (const [px, py] of s) x.lineTo(px * c.width, py * c.height);
        x.stroke();
      }
    },
    point = e => {
      const b = c.getBoundingClientRect(),
        fit = v => +Math.max(0, Math.min(1, v)).toFixed(3);
      return [fit((e.clientX - b.left) / b.width), fit((e.clientY - b.top) / b.height)];
    };
  draw();
  let now = null;
  c.onpointerdown = e => {
    c.setPointerCapture(e.pointerId);
    if (strokes.length < 12) strokes.push((now = [point(e)]));
  };
  c.onpointermove = e => {
    if (!now || now.length > 80) return;
    const p = point(e),
      q = now.at(-1);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.012) return;
    now.push(p);
    draw();
  };
  c.onpointerup = c.onpointercancel = () => {
    if (now?.length < 2) strokes.pop(); // only a dot
    now = null;
    draw();
    document.querySelector('[data-do="ofsign"]').disabled = !strokes.length;
  };
  document.querySelector('.of-do').scrollIntoView({ block: 'nearest' });
}

/* ---- the last evening ---- */
let step = 0, // 0: the phone. 1: the quiet, and what you hear. 2: how it ended
  sound = null,
  timers = [];
const wall = () => {
  // Your own rhythm, through a wall. And then a child claps it.
  const { beat } = O(),
    hits = beat.map(t => ({ t, row: 0, how: 'drum', f: 150, v: 0.8 })),
    long = beat.at(-1) + 0.9;
  sound = playTake(hits, long, '', { loud: 0.35 });
  timers.push(
    setTimeout(
      () =>
        (sound = playTake(
          beat.map(t => ({ t, row: 1, how: 'clap', v: 0.9 })),
          long,
          '',
          { loud: 0.45 },
        )),
      long * 1000 + 700,
    ),
  );
};
const lastNight = () => {
  const { end: E, beat } = O(),
    N = W.NIGHT_AFTER,
    HEAR = 1.2 + N.quiet.length * 1.9, // seconds until you hear it
    CLAP = HEAR + 1.6 + beat.at(-1) + 1.6,
    late = (t, text, cls = '') => `<p class="${cls}" style="animation-delay:${t}s">${text}</p>`;
  if (step === 0)
    return `<div class="handset still feed app-social"><div class="status"><b>23:40</b><span>31%</span></div><div class="screen"><p class="of-when">${esc(N.when)}</p>${E.feed
      .map((p, i) => {
        const lab = LABS[p.who] || (p.who === 'press' && PRESS);
        return tweet(
          {
            ...(lab && { ai: p.who }),
            who: lab ? lab.lab || lab.name : p.who === 'me' ? g.sim.s.name : p.who,
            text: p.text,
            ...(p.old && { quote: { who: g.sim.s.name, text: p.old } }),
          },
          `${i * 9 + 2}m`,
        );
      })
      .join('')}</div><button class="go" data-do="ofdown">${esc(N.down)}</button></div>`;
  if (step === 1)
    return `<div class="quiet-room">${roomLines(N.quiet, 1.2)}${late(HEAR, esc(N.hear))}<p class="of-beat" style="animation-delay:${HEAR + 1.4}s">${beat.map(t => `<i style="left:${(t / (beat.at(-1) || 1)) * 94}%;animation-delay:${HEAR + 1.6 + t}s"></i>`).join('')}</p>${late(CLAP, esc(N.child))}${late(CLAP + 3, esc(E.turn))}${late(CLAP + 6.5, esc(N.last))}<div class="asks" style="animation-delay:${CLAP + 8.5}s"><b>${esc(E.vow ? N.before : N.none)}${E.vow ? ` ${esc(E.vow)}` : ''}</b><button class="go" data-do="ofend">Go on</button></div></div>`;
  return `<div class="paper"><h2>${esc(E.title)}</h2><p>${esc(E.last)}</p>${E.lines.map(([who, text]) => `<p class="ends"><b>${esc(who)}</b> ${esc(text)}</p>`).join('')}${signature(E.sign)}<div class="of-do"><button class="of-main" data-do="ofover">Keep playing</button></div></div>`;
};
export function lastEvening() {
  // You stand in your room again.
  const W3 = g.world,
    me = W3.people.get('founder'),
    { w, d } = OFFICES[g.sim.s.office];
  for (const a of [...g.sim.s.queue]) g.sim.cancel(a.k);
  W3.stand(me);
  Object.assign(me, { path: [], then: null, pose: 'idle' });
  me.g.position.set(w * 0.5, 0, d * 0.72);
  step = 0;
  g.open('after');
}
export const offerWindows = { offers, after: lastNight };
export const offerStarts = { offers: pen, after: () => step < 2 && roomLook(step === 1) };

const show = () => {
  const y = document.getElementById('modal').scrollTop;
  g.open('offers');
  document.getElementById('modal').scrollTop = y;
};
function done(which, id) {
  g.sim.chooseRoad(which, id, strokes);
  signing = sure = false;
  strokes = [];
  g.beep(262, 392, 523);
  g.close();
  g.save();
}
export const offerClicks = {
  offers(page) {
    at = page;
    signing = sure = false;
    strokes = [];
    open = '';
    if (letter() && !letter().seen) road = 'sell';
    if (letter()) letter().seen = 1;
    g.open('offers');
  },
  ofroad(id) {
    road = id;
    open = '';
    signing = false;
    show();
  },
  ofline(id) {
    open = open === id ? '' : id;
    const { read } = letter();
    if (!read.includes(id)) read.push(id);
    show();
  },
  ofask(id) {
    const yes = g.sim.askOut(at, id);
    g.beep(...(yes ? [523, 784] : [220]));
    show();
    g.save();
  },
  ofmore() {
    const yes = g.sim.askMore(at);
    g.beep(...(yes ? [523, 784] : [220]));
    show();
    g.save();
  },
  ofdad() {
    g.sim.sendDad(at, road);
    g.toast('Sent. He reads slowly, and with a pen.');
    show();
    g.save();
  },
  ofno() {
    g.sim.refuseLetter(at);
    offerClicks.offers('');
    g.save();
  },
  ofpen() {
    signing = true;
    show();
  },
  ofstop() {
    signing = sure = false;
    strokes = [];
    show();
  },
  // For who has no mouse or finger free: a line that looks like a name.
  ofwrite() {
    const name = g.sim.s.me || g.sim.s.name;
    strokes = [
      Array.from({ length: 70 }, (_, i) => {
        const p = i / 69,
          k = name.charCodeAt(Math.floor(p * (name.length - 1))) || 97;
        return [
          +(0.12 + p * 0.7 + Math.sin(i * 0.9) * 0.02).toFixed(3),
          +(0.55 - Math.sin(i * 0.9 + k) * (0.12 + (k % 7) * 0.025)).toFixed(3),
        ];
      }),
    ];
    show();
  },
  ofsign() {
    const l = letter();
    if (!sure && g.sim.leftIn(l, road).some(id => !l.read.includes(id))) {
      sure = true;
      return show();
    }
    done(road, at);
  },
  ofbig() {
    if (sure) return done(at);
    sure = true;
    show();
  },
  ofkid(say) {
    g.sim.answerKid(say);
    offerClicks.offers('');
    g.save();
  },
  ofpoach(say) {
    const { name } = O().poach;
    g.sim.answerPoach(say);
    g.follow(`chat:${name}`);
    g.save();
  },
  /* the last evening */
  ofdown() {
    step = 1;
    g.dark = true; // and the music stops
    g.world.setPower(false, true);
    power('off', g.settings.sound);
    g.tune();
    g.open('after');
    timers.push(setTimeout(wall, (1.2 + W.NIGHT_AFTER.quiet.length * 1.9 + 1.6) * 1000));
  },
  ofend() {
    timers.forEach(clearTimeout);
    timers = [];
    sound?.();
    step = 2;
    g.open('after');
  },
  ofover() {
    O().after = false;
    g.dark = false;
    g.world.setPower(true, true);
    g.world.shine(null);
    g.world.setFrame(null);
    g.close();
    g.tune();
    g.save();
  },
};
