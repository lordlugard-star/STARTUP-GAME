// People that you record live: they play in front of you, you hear them, and you choose the good moment. The words are in
// live.js, the rules in rules/live.js. The town goes on behind the window, see TALKS in main.js.
import * as THREE from 'three';
import { BANDS, LOUD, TROUBLE } from '../live.js';
import { hitsOf, FLAWS, LOOP } from '../training.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc } from './parts.js';
import { playTake } from './audio.js';
import { drawSounds } from './training.js';
import { helpButton } from './guide.js';

const $ = s => document.querySelector(`#modal ${s}`),
  clock = () => performance.now() / 1000,
  one = list => list[Math.floor(Math.random() * list.length)];
let bar = null, // what they play now: { kind, seed, flaw, sign, hits, secs, from, stop }
  seed = 0, // while you are still on your way, they play this
  rec = null, // while you record: { from, flaw }
  talk = '', // 'hello' while you talk to them, then what they answer
  judged = null, // what the last recording was
  shout = '';

// Who is in the street now: on your way to them, or in front of them.
const kindNow = () => {
  const { live, queue } = g.sim.s,
    a = queue[0];
  if (!g.started || g.world.inside) return '';
  return live?.kind || (a?.id === 'record' && BANDS[a.target] ? a.target : '');
};
export const liveSpot = kind => {
  const { at, far } = BANDS[kind],
    spot = new THREE.Vector3(at.x + far.x, 0, at.z + far.z);
  return { x: at.x, z: at.z, top: 2, spot };
};

/* ---- the people ---- */
const wood = new THREE.MeshLambertMaterial({ vertexColors: true });
// One shape with a skin on top, so that a drum costs the graphics almost nothing.
function drum({ r, color }) {
  const points = [
      [r * 0.62, 0],
      [r * 0.5, 0.26],
      [r, 0.6],
      [r, 0.78],
      [r * 0.94, 0.79],
      [0, 0.79],
    ].map(p => new THREE.Vector2(...p)),
    shape = new THREE.LatheGeometry(points, 12).toNonIndexed(),
    y = shape.attributes.position,
    c = new THREE.Color(),
    colors = [];
  for (let i = 0; i < y.count; i++) {
    c.set(y.getY(i) > 0.775 ? 0xf3e3c3 : y.getY(i) > 0.7 ? 0x2a2f3a : color);
    colors.push(c.r, c.g, c.b);
  }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  const m = new THREE.Mesh(shape, wood);
  m.position.z = 0.36;
  m.castShadow = true;
  return m;
}
const looks = (e, at) => {
  e.turn = Math.atan2(at.x - e.g.position.x, at.z - e.g.position.z);
};
function arrive(kind) {
  const { at, people } = BANDS[kind];
  people.forEach((p, i) => {
    const a = (p.turn * Math.PI) / 180,
      e = g.world.addPerson('band' + i, p.look, { x: at.x + Math.sin(a) * 1.15, z: at.z + Math.cos(a) * 1.15 });
    looks(e, at);
    e.g.rotation.y = e.turn;
    e.pose = 'drum';
    e.p.person.object.add(drum(p.drum));
  });
  seed = Math.floor(Math.random() * 1e6);
}
const leaves = id => g.world.people.has(id) && g.world.removePerson(id);
function gone() {
  bar?.stop();
  bar = rec = judged = null;
  talk = '';
  for (let i = 0; i < 3; i++) leaves('band' + i);
  leaves('loud');
}
// Their hands come down when you hear them.
function hands(kind, now) {
  BANDS[kind].people.forEach(({ row }, i) => {
    const e = g.world.people.get('band' + i),
      o = e.p.person.opts,
      mine = bar.hits.filter(h => h.row === row),
      resting = bar.flaw === 'cut' && now > bar.secs * 0.42;
    e.pose = resting ? 'talk' : 'drum';
    if (resting) return;
    o.l = o.r = 0;
    mine.forEach((h, n) => {
      const down = Math.max(0, 1 - Math.abs(now - h.t) / 0.1);
      if (n % 2) o.l = Math.max(o.l, down);
      else o.r = Math.max(o.r, down);
    });
  });
}
function nextBar(kind) {
  const L = g.sim.s.live,
    b = L ? g.sim.nextBar() : { kind, seed, flaw: '', sign: '' },
    from = bar && clock() - bar.from - LOOP < 0.5 ? bar.from + LOOP : clock() + 0.1,
    f = g.world.people.get('founder').g.position,
    { at } = BANDS[kind],
    loud = L ? (L.close ? 1 : 0.45) : Math.max(0, 0.4 - Math.hypot(f.x - at.x, f.z - at.z) / 60);
  bar = { ...b, ...hitsOf(b), from };
  bar.stop = playTake(bar.hits, bar.secs, bar.flaw, { wait: from - clock(), loud });
  // Somebody comes over, shouts, and goes away again.
  if (bar.sign === 'talk') {
    const e = g.world.addPerson('loud', LOUD.look, { x: at.x + 7, z: at.z - 3.4 });
    shout = one(LOUD.says);
    g.world.walk('loud', { x: at.x + 1.7, z: at.z - 1.9 }, () => {
      e.pose = 'talk';
      looks(e, at);
    });
  } else if (bar.flaw !== 'talk' && g.world.people.has('loud') && g.world.people.get('loud').pose !== 'walk')
    g.world.walk('loud', { x: at.x + 8, z: at.z - 3.4 }, () => leaves('loud'));
}

/* ---- every picture ---- */
export function liveTick() {
  const kind = kindNow();
  if (!kind) {
    if (bar) gone();
    return;
  }
  if (g.modalOpen && g.modalOpen !== 'live') {
    bar?.stop();
    return;
  }
  if (!g.world.people.has('band0')) arrive(kind);
  if (!bar || clock() > bar.from + LOOP - 0.1) nextBar(kind);
  const now = clock() - bar.from;
  hands(kind, now);
  if (g.modalOpen !== 'live') return;
  if (!g.world.frame) stand(true); // the graphics changed while you were there
  strip(now);
}
// Something is wrong from this second of a bar on.
const wrongFrom = { talk: 0.8, noise: 0.3, lost: 0.6, cut: 1.7 };
function strip(now) {
  const B = balance.live;
  if (rec) {
    if (bar.flaw && now > wrongFrom[bar.flaw]) rec.flaw ||= bar.flaw;
    const secs = clock() - rec.from;
    if (secs >= B.most) return liveClicks.livestop();
    $('[data-n=rec]').textContent = `${secs.toFixed(0)} s, ${g.sim.liveExamples(secs)} examples`;
    $('[data-do=livestop]').disabled = secs < B.least;
  }
  const lane = $('.tr-lane'),
    says = $('[data-n=cue]');
  if (lane) drawSounds(lane, { ...bar, secs: LOOP, color: g.sim.sources[bar.kind].color }, Math.max(0, now));
  if (!says) return;
  const wrong = bar.flaw && now > wrongFrom[bar.flaw],
    text = wrong
      ? bar.flaw === 'talk'
        ? `“${shout}”`
        : TROUBLE[bar.flaw].now
      : bar.sign && now > 0.8
        ? TROUBLE[bar.sign].sign
        : rec
          ? 'Stay quiet. It sounds good.'
          : g.sim.s.live.close
            ? 'They play well. Record when you like.'
            : 'You hear them, and the whole park too.';
  if (says.textContent !== text) says.textContent = text;
  says.className = wrong ? 'wrong' : bar.sign && now > 0.8 ? 'soon' : '';
}

/* ---- the window ---- */
export function liveWindow() {
  const { sim } = g,
    L = sim.s.live,
    X = BANDS[L.kind],
    { cost } = balance.live,
    { takes } = balance.training,
    top = right =>
      `<div class="live-top"><h2>${esc(sim.sources[L.kind].name)}</h2><b data-n="rec">${right}</b>${helpButton}</div>`,
    count = `Recording ${Math.min(L.taken + 1, takes)} of ${takes}`;
  if (talk === 'hello')
    return `<div class="who"><h2>${esc(X.who)}</h2></div><p class="says">${esc(X.hello[L.seed % X.hello.length])}</p><div class="foot"><button class="go" data-do="livetip:1" ${sim.s.cash < cost ? 'disabled' : ''}>Give ${money(cost)} and tell them why</button><button class="quiet" data-do="livetip:">I only want to listen</button></div>`;
  if (talk)
    return `<div class="who"><h2>${esc(X.who)}</h2></div><p class="says">${esc(talk)}</p><div class="foot"><button class="go" data-do="${talk === X.bye ? 'livehome' : 'livego'}">${talk === X.bye ? 'Go' : 'Good'}</button></div>`;
  if (judged) {
    const { keep, right, flaw, n } = judged;
    return `${top(`${sim.examples} examples`)}<p><b>${right ? 'Good ear.' : keep ? 'That one was bad.' : 'That one was good.'}</b> ${esc(FLAWS[flaw] || 'A clean recording.')} ${keep ? `${n} examples more.` : 'You threw it away.'}</p><div class="foot"><button class="go" data-do="livego">${L.taken < takes ? 'Go on' : 'That was the last one'}</button></div>`;
  }
  if (L.take)
    return `${top(`${L.take.n} examples`)}<p>You have it on your phone. Was it clean?</p><div class="foot"><button class="quiet" data-do="livejudge:">Throw it away</button><button class="go" data-do="livejudge:keep">Keep it</button></div>`;
  const why = sim.whyRecordNow();
  return `${top(rec ? '' : count)}<canvas class="tr-lane" role="img" aria-label="What they play now"></canvas><p data-n="cue" aria-live="polite"></p><div class="foot">${
    rec
      ? '<button class="go rec" data-do="livestop" disabled>Stop</button>'
      : `<button class="go" data-do="liverecord" ${why ? 'disabled' : ''}>${esc(why || 'Record')}</button>${L.met ? (L.close ? '' : '<button class="quiet" data-do="livecloser">Go closer</button>') : '<button class="quiet" data-do="livehello">Say hello</button>'}<button class="quiet" data-do="livebye">Go home</button>`
  }</div>`;
}
const redraw = () => {
  document.getElementById('modal').innerHTML = liveWindow();
};
// Where you stand, and what you see. On a phone the picture is narrow, so it is taken from further away.
function stand(jump) {
  const L = g.sim.s.live,
    { at, far, close } = BANDS[L.kind],
    d = L.close ? close : far,
    to = { x: at.x + d.x, z: at.z + d.z },
    narrow = innerWidth < innerHeight,
    f = g.world.people.get('founder'),
    reach = (L.close ? 6.2 : 8.4) * (narrow ? 1.42 : 1),
    face = () => {
      f.pose = 'idle';
      looks(f, at);
    };
  g.world.setFrame({
    at: { x: at.x + d.x * (narrow ? 0.08 : 0.3), y: 0.95, z: at.z },
    reach,
    yaw: 0.35,
    pitch: 0.3,
    up: narrow ? 0.25 : 0.38,
  });
  if (!jump) return g.world.walk('founder', to, face);
  g.world.stand(f);
  f.path = [];
  f.then = null;
  Object.assign(f.g.position, to);
  face();
}
export const liveStarts = {
  live() {
    rec = judged = null;
    talk = g.sim.s.live.met && !g.sim.s.live.bars ? one(BANDS[g.sim.s.live.kind].again) : '';
    stand(true);
    if (talk) redraw();
  },
};
const home = () => {
  g.world.setFrame(null);
  gone();
  g.sim.leaveLive();
  g.close();
  g.save();
};
export const liveClicks = {
  livehello() {
    talk = 'hello';
    redraw();
  },
  livetip(tip) {
    const X = BANDS[g.sim.s.live.kind];
    g.sim.sayHello(!!tip);
    talk = tip ? X.paid : X.free;
    redraw();
    g.save();
  },
  livecloser() {
    g.sim.goCloser();
    stand();
    redraw();
  },
  liverecord() {
    if (g.sim.whyRecordNow()) return;
    rec = { from: clock(), flaw: '' };
    redraw();
  },
  livestop() {
    if (!rec) return;
    const { from, flaw } = rec;
    rec = null;
    g.sim.liveTake(clock() - from, flaw);
    redraw();
    g.save();
  },
  livejudge(keep) {
    judged = g.sim.judgeLive(!!keep);
    g.beep(...(judged.right ? [523, 784] : [220]));
    redraw();
    g.save();
  },
  livego() {
    talk = '';
    judged = null;
    redraw();
  },
  livebye() {
    const L = g.sim.s.live;
    if (!L.met) return home();
    talk = BANDS[L.kind].bye;
    redraw();
  },
  livehome: home,
};
