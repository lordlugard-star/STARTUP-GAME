// The Frontier app: AI in the news, and the list of what it cannot do yet. And the first night, when it begins.
// The rules are in rules/frontier.js and the words in frontier.js.
import * as THREE from 'three';
import { CRACKS, LABS, PRESS, NIGHT } from '../frontier.js';
import { put } from '../rules/common.js';
import { OFFICES } from '../world.js';
import { g } from './state.js';
import { esc, num, when } from './parts.js';
import { power, sing } from './audio.js';
import { tweet } from './social.js';

const best = () => g.sim.modelOf(g.sim.s.lab.best); // the model you ask

/* ---- the first night ---- */
let step = 0, // 0: the phone. 1: the quiet. 2: what you said
  said = null;
export const roomLines = (list, from = 0, gap = 1.9) =>
  list.map((t, i) => `<p style="animation-delay:${from + i * gap}s">${esc(t)}</p>`).join('');
const night = () =>
  step === 0
    ? `<div class="handset still feed app-social"><div class="status"><b>${when(g.sim, g.sim.s.t)}</b><span>31%</span></div><div class="screen">${NIGHT.feed
        .map(([time, ai, text]) =>
          tweet(
            { ai, who: (LABS[ai] || PRESS).lab || PRESS.name, text: LABS[ai] ? put(text, g.sim.labWords(ai)) : text },
            time,
          ),
        )
        .join('')}</div><button class="go" data-do="phonedown">${NIGHT.down}</button></div>`
    : step === 1
      ? `<div class="quiet-room">${roomLines(NIGHT.quiet, 1.2)}<div class="asks" style="animation-delay:9.5s"><b>${esc(NIGHT.ask)}</b>${NIGHT.says.map(([id, say]) => `<button class="choice" data-do="nightsay:${id}">${esc(say)}</button>`).join('')}</div></div>`
      : `<div class="quiet-room">${roomLines([said[2], NIGHT.after], 0.3, 2.2)}<div class="asks" style="animation-delay:4s"><button class="go" data-do="nightend">Go on</button></div></div>`;
export const frontierWindows = { night };

// You stand in your room. First with the light of the phone in your face, then only you and the room.
export function roomLook(quiet) {
  const W = g.world,
    o = OFFICES[g.sim.s.office],
    me = W.people.get('founder'),
    f = me.g.position,
    tall = innerWidth < innerHeight || innerWidth < 760,
    yaw = 0.55,
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    all = o.view || [o.w / 2, 0.5, o.d / 2, Math.hypot(o.w, o.d)];
  me.turn = yaw;
  W.setFrame(
    quiet
      ? {
          at: V(...all.slice(0, 3)),
          reach: all[3] * (tall ? 2.6 : 1.9),
          yaw: 0.72,
          pitch: 0.6,
          up: tall ? -0.25 : -0.1,
        }
      : { at: V(f.x, 1.05, f.z), reach: 5.4, yaw, pitch: 0.12, ...(tall ? { up: 0 } : { side: -0.42 }) },
  );
  W.shine({
    from: V(f.x + Math.sin(yaw) * 1.3, quiet ? 3 : 1.15, f.z + Math.cos(yaw) * 1.3),
    to: V(f.x, quiet ? 0.4 : 1.35, f.z),
    color: 0xa9ccff,
    power: quiet ? 5 : 4,
    angle: quiet ? 0.4 : 0.75,
  });
}
export function firstNight() {
  const W = g.world,
    me = W.people.get('founder');
  for (const a of [...g.sim.s.queue]) g.sim.cancel(a.k);
  W.stand(me);
  Object.assign(me, { path: [], then: null, pose: 'idle' });
  step = 0;
  g.open('night');
}

/* ---- the app ---- */
let taps = [], // when you tapped, in seconds
  heard = false, // the AI has answered
  timer = 0,
  asked = 0; // how many questions you asked on this page

const crackRow = (sim, id) =>
  `<button class="thread" data-do="frontier:${id}"><span class="spark"></span><span><b>${esc(CRACKS[id].name)}</b><small>${esc(CRACKS[id].can)}</small></span></button>`;
const dots = () =>
  `<div class="taps" aria-hidden="true">${taps.map(t => `<i style="left:${4 + ((t - taps[0]) / Math.max(1.5, taps.at(-1) - taps[0])) * 90}%"></i>`).join('')}</div>`;
// You tap a rhythm, and the best AI there is counts it.
const tapper = () => {
  const n = taps.length;
  return `<p>Tap any rhythm that you know. ${esc(best())} listens.</p>${dots()}<button class="pad" data-tap>${heard ? 'Again' : n ? 'Go on, then stop' : 'Tap here'}</button>${
    heard
      ? `<div class="chat"><p>I heard ${n} knocking sound${n === 1 ? '' : 's'}. ${n < 4 ? 'Somebody may be at the door.' : 'Is somebody repairing something near you?'}</p></div><button class="quiet" data-do="hearagain">Play what you tapped</button>`
      : ''
  }`;
};
const talk = id => {
  const { asks } = CRACKS[id],
    next = asks[asked];
  return `<div class="chat">${asks
    .slice(0, asked)
    .map(([me, ai]) => `<p class="me">${esc(me)}</p><p>${esc(ai)}</p>`)
    .join(
      '',
    )}</div>${next ? `<button class="choice" data-do="askai">${esc(next[0])}<small>${asked ? 'Go on' : `Try it on ${esc(best())}`}</small></button>` : ''}`;
};
export function frontierPage(sim, id) {
  const L = sim.s.lab;
  sim.sawPage(`frontier:${id}`);
  if (CRACKS[id] && L.open.includes(id)) {
    const C = CRACKS[id],
      how = L.how[id],
      from = sim.sceneOf(how.id);
    return {
      title: C.name,
      back: 'frontier:',
      body: `<div class="crack"><p class="cannot">${esc(C.can)}</p><h3>Your idea</h3><p class="says">${esc(C.idea)}</p>
        <p class="from">${from ? `It began with ${esc(from.who)}.` : ''} ${how.choice ? `You: ${esc(how.choice)}` : ''}</p>
        <h3>Try the best AI there is</h3>${C.asks.length ? talk(id) : tapper()}
        ${L.asked[id] ? `<p class="verdict">${esc(C.no)}</p><h3>Teach it yourself</h3><p>You need good examples and compute. You have ${num(sim.compute)} compute.</p>${teach(sim, id)}` : ''}</div>`,
    };
  }
  const left = Object.keys(CRACKS).length - L.open.length,
    why = NIGHT.says.find(x => x[0] === L.why);
  return {
    title: 'Frontier',
    body: `${why ? `<p class="vow">${esc(why[1])}<small>You, that night</small></p>` : ''}<h3>What AI cannot do</h3>
      ${L.open.map(k => crackRow(sim, k)).join('')}<p class="none">${L.open.length ? `${left ? `There ${left === 1 ? 'is' : 'are'} ${left} more. You have not noticed ${left === 1 ? 'it' : 'them'} yet.` : 'You found them all.'}` : 'It looks like it can do everything. Live your life, and keep your eyes and ears open.'}</p>
      ${sim.s.offers.shown ? '<button class="choice" data-do="offers:">Letters<small>From the labs, about your AI</small></button>' : ''}<button class="choice" data-do="social:ai">AI news<small>On Social. The best AI now is ${esc(best())}</small></button>`,
  };
}
const teach = (sim, id) => {
  const { on } = sim.s.study,
    why = sim.whyStudy(id);
  if (on === id || !why)
    return `<button class="go" data-do="${on === id ? 'train:examples' : `study:${id}`}">${on === id ? 'Go on with it' : 'Start'}</button>`;
  return `<p>${esc(why)}.</p><button class="go" data-do="machines:">Your machines</button>`;
};
const redraw = () => g.modalOpen === 'phone' && g.ui.app === 'frontier' && g.samePlace('phone');
// The pad must sound at the moment you touch it, so it does not wait for a click.
document.getElementById('modal').addEventListener('pointerdown', e => e.target.closest('[data-tap]') && tap());
document.getElementById('modal').addEventListener('keydown', e => {
  if (e.target.closest('[data-tap]') && [' ', 'Enter'].includes(e.key) && !e.repeat) tap();
});
function tap() {
  if (heard) taps = [];
  heard = false;
  taps.push(performance.now() / 1000);
  sing(0, true);
  clearTimeout(timer);
  timer = setTimeout(() => {
    heard = true;
    g.sim.askedAi('rhythm');
    redraw();
    g.save();
  }, 1600);
  const pad = document.querySelector('[data-tap]');
  pad.textContent = 'Go on, then stop';
  document.querySelector('.taps').outerHTML = dots();
}
export const frontierClicks = {
  frontier(id) {
    clearTimeout(timer);
    taps = [];
    heard = false;
    asked = 0;
    g.ui = { app: 'frontier', person: id };
    g.open('phone');
  },
  askai() {
    const id = g.ui.person;
    if (++asked >= CRACKS[id].asks.length) g.sim.askedAi(id);
    g.samePlace('phone');
    const page = document.querySelector('#modal .screen');
    page.scrollTop = page.scrollHeight;
    g.save();
  },
  hearagain() {
    for (const t of taps) setTimeout(() => sing(0, true), (t - taps[0]) * 1000);
  },
  phonedown() {
    step = 1;
    g.dark = true; // and the music stops
    g.world.setPower(false, true);
    power('off', g.settings.sound);
    g.tune();
    g.open('night');
  },
  nightsay(id) {
    said = NIGHT.says.find(x => x[0] === id);
    step = 2;
    g.open('night');
  },
  nightend() {
    g.sim.firstNight(said[0]);
    g.dark = false;
    g.world.setPower(true, true);
    g.world.shine(null);
    g.world.setFrame(null);
    g.close();
    g.tune();
    g.save();
  },
};
export const frontierStarts = { night: () => roomLook(step > 0) };
