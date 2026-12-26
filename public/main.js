// Joins the rules (sim.js) to the 3D world (world.js), and runs the panels and buttons.
import * as THREE from 'three';
import { Sim, ACTIONS, placeFor, WEEK, money as usd } from './sim.js';
import { IDEAS, CUSTOMERS } from './story.js';
import { SCHOOLS } from './schools.js';
import { INTERIORS } from './interiors.js';
import { AT_DESK } from './workplaces.js';
import { World, OFFICES, LABELS } from './world.js';
import { PLACES, PEOPLE } from './town.js';
import { g, balance, store, load, setAside, takeBack, KEY, SET } from './ui/state.js';
import { esc, num, gainOf, hex, pickBy, SHIRTS, SKINS, HAIRS, HAIRSTYLES, ROLE } from './ui/parts.js';
import { WINDOWS } from './ui/windows.js';
import { productClicks, productBar } from './ui/products.js';
import { GAMES, play, stopGame } from './ui/games.js';
import { OUTSIDE } from './ui/phone.js';
import { socialClicks } from './ui/social.js';
import { schoolClicks } from './ui/school.js';
import { enrol, enrolClicks } from './ui/enrol.js';
import { EVENING, openingClicks, openingStarts, meetTheFamily, stage } from './ui/opening.js';
import { tips, tipWaits, newTips } from './ui/tips.js';
import { classroomClicks, classroomStarts, drawLecture } from './ui/classroom.js';
import { drawTodo, newTodo } from './ui/todo.js';
import { alertClicks, drawAlert, newAlerts } from './ui/alerts.js';
import { calendarClicks, hubBoard } from './ui/calendar.js';
import { networkClicks } from './ui/network.js';
import { jobsClicks } from './ui/jobs.js';
import { callClicks } from './ui/call.js';
import { dashboardClicks } from './ui/dashboard.js';
import { priceClicks, priceRow } from './ui/price.js';
import { reportsClicks, revenueRow } from './ui/reports.js';
import { teamChatClicks } from './ui/teamchat.js';
import { inLivePage, livePageTick } from './ui/livepage.js';
import { adsClicks } from './ui/ads.js';
import { MANAGER } from './manager.js';
import { managerClicks } from './ui/manager.js';
import { SECRETARY } from './secretary.js';
import { drawSecretary, secretaryClicks } from './ui/secretary.js';
import { gameClicks, gameStarts } from './ui/gamehouse.js';
import { poolAppClicks } from './ui/pool-app.js';
import { homesClicks } from './ui/homes.js';
import { techClicks, lookAtSetup, drawSetup } from './ui/tech.js';
import { customizeClicks } from './ui/customize.js';
import { raisingClicks } from './ui/raising.js';
import { FUNDS } from './raising.js';
import { pitchClicks, pitchStarts } from './ui/pitch.js';
import { beep as sfx, music, nowPlaying, setCalm, setSilent, wake } from './ui/audio.js';
import { onlineClicks, onlineStarts, startOnline, sync } from './ui/online.js';
import { musicClicks } from './ui/music.js';
import { frontierClicks, frontierStarts, firstNight } from './ui/frontier.js';
import { offerClicks, offerStarts, lastEvening } from './ui/offers.js';
import { machinesClicks, machinesStarts } from './ui/machines.js';
import { laptopClicks, laptopStarts } from './ui/laptop.js';
import { trainClicks, listening } from './ui/training.js';
import { nightClicks, nightHolds } from './ui/night.js';
import { liveTick, liveSpot, liveStarts, liveClicks } from './ui/live.js';
import { guide, guideClicks } from './ui/guide.js';
import { BANDS } from './live.js';
import { sceneOf, songPicker } from './tracks.js';

const $ = id => document.getElementById(id);

const NEEDS = {
  energy: ['Energy', 'bed'],
  food: ['Food', 'kitchen'],
  fun: ['Fun', 'arcade'],
  company: ['Company', 'phone'],
};

const POSE = {
  meal: 'eat',
  snack: 'eat',
  coffee: 'drink',
  play: 'game',
  call: 'talk',
  pitch: 'talk',
  sleep: 'sleep',
  lunch: 'eat',
  latte: 'drink',
  relax: 'sit',
  record: 'talk',
  network: 'talk',
  techevent: 'talk',
  meet: 'talk',
  chat: 'talk',
  study: 'type',
  homework: 'type',
  watch: 'type',
  shift: 'talk',
  home: 'talk',
  class: 'type',
  lesson: 'talk',
  site: 'game',
};
const DAD = {
  shirt: 0x2f8f6b,
  trousers: 0x2a2f3a,
  skin: 0x5c3a24,
  hair: 0x9a9a9a,
  hairStyle: 'fade',
  beard: true,
  top: 'shirt',
  build: 'broad',
};
const INTRO = ['title', 'family', 'selfie', 'torch', 'night', 'after']; // only you and your room, see ui/opening.js and ui/frontier.js
const TALKS = ['talk', 'interview', 'moment', 'game', 'lecture', 'pitchnight', 'techevent', 'live', 'vcmeet']; // windows that leave the people visible above them
const WINDOW_STARTS = {
  ...gameStarts,
  ...pitchStarts,
  ...openingStarts,
  ...classroomStarts,
  ...frontierStarts,
  ...offerStarts,
  ...machinesStarts,
  ...laptopStarts,
  ...liveStarts,
  ...onlineStarts,
  tech: lookAtSetup,
}; // what runs once a window is on the screen
const COVERED = ['phone', 'dash', 'team', 'town', 'help', 'ideas', 'report']; // nothing moves behind these windows, see frame
const SHOWS = ['table', 'ride', 'machines']; // windows that lie over their own 3D scene, see setShow in world.js
const labelOf = type => LABELS[type] || PLACES[type]?.label || '';

let speed = 1,
  lastSpeed = 1,
  partyUntil = 0;

/* ---- sound ---- */
const beep = (...n) => g.settings.sound && sfx(...n);
const pickSong = songPicker();
const atHome = () => {
  const o = OFFICES[g.sim.s.office],
    p = g.world.people.get('founder')?.g.position;
  return !p || (p.x > 0 && p.x < o.w && p.z < o.d + 0.3);
};
const sceneNow = () => {
  const { sim, world } = g,
    a = sim.s.queue[0];
  return sceneOf({
    playing: g.started,
    pitch: !!sim.s.pitch || (world.inside === 'hub' && sim.isPitchNight),
    night: sim.isNight,
    inside: world.inside,
    atHome: atHome(),
    working: !!a?.on && !world.inside && itemOf(a) === world.items.desk,
  });
};
const tune = () => {
  setSilent(!g.settings.sound);
  setCalm(g.sim.isNight || g.world.inside === 'school');
  const song = pickSong(performance.now(), sceneNow(), g.settings.track);
  music(g.settings.music && !g.dark && !listening() && !g.sim.s.live && !document.hidden ? song : '');
};
g.tune = tune;
g.keepGoing = () => !speed && setSpeed(lastSpeed || 1);
addEventListener('pointerdown', () => {
  wake();
  setTimeout(tune, 50);
});
addEventListener('keydown', wake);

/* ---- world ---- */
function makeWorld() {
  const old = g.world,
    at = old?.people.get('founder')?.g.position.clone(); // keep place and view when graphics change
  if (g.world) {
    g.world.dispose();
    const c = g.world.canvas.cloneNode();
    g.world.canvas.replaceWith(c);
  }
  g.world = new World($('view'), !!g.settings.low);
  g.world.show = old?.show || null;
  g.world.onclick = clicked;
  g.world.onhover = tip;
  g.world.onmove = closeMenu;
  rebuild();
  if (old?.inside && !g.world.inside) goInside(old.inside); // you stay in the building
  if (old) {
    for (const k of ['yaw', 'pitch', 'zoom', 'out', 'view', 'back']) g.world[k] = old[k];
    g.world.setPower(!g.dark, true);
    g.world.closeUp = old.closeUp;
    if (at && !g.sim.s.queue[0]?.on) {
      const p = g.world.people.get('founder').g.position;
      p.x = at.x;
      p.z = at.z;
    }
  }
  stage();
}
function rebuild() {
  for (const id of [...g.world.people.keys()]) g.world.removePerson(id);
  const s = g.sim.s;
  g.world.setCampus(campusLook());
  g.world.build(s.office, s.shop, g.sim.deskSetup, g.sim.plugged);
  const o = OFFICES[s.office];
  g.world.addPerson('founder', s.look, { x: o.w * 0.5, z: o.d * 0.72 });
  g.world.addNeighbours();
  g.world.focus = null;
  g.world.near = null;
  if (s.pitch && g.started) onStage(); // the graphics can change in the middle of a pitch
  if (s.visit && g.started) {
    goInside('hub');
    faceMe();
  }
  const a = s.queue[0];
  if (a?.on && a.id !== 'collapse') {
    const p = placeOf(a);
    if (p) goInside(p);
    settle(a);
  }
}
// The name and colours of your university, for its building.
const campusLook = () => {
  const x = SCHOOLS[g.sim.s.campus.place];
  return x ? { name: x.name, ...x.look } : undefined;
};
const goInside = id => {
  const plan = id === 'school' && g.sim.atSchool ? g.sim.plan : null;
  const night = g.sim.isPitchNight || !!g.sim.s.pitch,
    board =
      id === 'hub'
        ? night
          ? 'PITCH NIGHT|3 investors|1 stage'
          : hubBoard(g.sim) || 'WEEK 6|users 41|sales 3'
        : plan
          ? plan.exam
            ? `EXAM|${plan.subject.name}|No phones`
            : `${plan.subject.name}|${plan.lesson.title}`
          : id === 'office'
            ? g.sim.s.name
            : '';
  // Your classmates went home after class.
  const after = id === 'school' && g.sim.s.today.class && g.sim.s.queue[0]?.id !== 'class' ? 14 : 0;
  g.world.enter(
    id,
    Math.max(after, g.sim.minuteOfDay / 60),
    g.sim.weekday > 4,
    board,
    night,
    plan?.subject,
    g.sim.s.workplace,
  );
  if (id === 'office') syncStaff(true);
  fade();
};
const fade = () => $('stage').animate([{ opacity: 0.15 }, { opacity: 1 }], 350);
// Things you do on your phone, wherever you are.
const onPhone = a => ['me', 'mum', 'dad'].includes(a.target);
const isPublic = id => id === 'office' || !!INTERIORS[id];
// Which building an action happens in, or null for outside and your own room.
function placeOf(a) {
  if (onPhone(a)) return g.world.inside;
  if (a.id === 'enter') return a.target;
  if (g.world.people.get(a.target)?.mate) return g.world.inside; // somebody of your team, right here
  if (String(a.target).startsWith('in:')) return a.target.split(':')[1];
  const at = ACTIONS[a.id]?.at;
  if (at === 'office') return null; // you look at the building
  // In your office you have a desk and coffee too. Only what is not there makes you go home.
  if (g.world.inside === 'office' && g.world.items[at]) return 'office';
  return isPublic(at) ? at : null;
}
function walkOut(then) {
  g.world.walk('founder', g.world.exit, () => {
    Object.assign(g.world.home, { 2: g.sim.deskSetup, 3: g.sim.plugged }); // you may have bought something in town
    g.world.leave();
    fade();
    then?.();
  });
}
let block = null, // what you carry at the chantier
  lap = null; // your laptop in class
const face = (a, b) => {
  a.turn = Math.atan2(b.g.position.x - a.g.position.x, b.g.position.z - a.g.position.z);
};
// The person behind a surprise. If they are already in the street, they come over from there.
function momentComes() {
  const m = g.sim.moment,
    c = m.customer && CUSTOMERS[m.customer];
  if (m.phone || g.world.people.has('guest')) {
    if (m.phone) faceMe();
    return;
  }
  if (c) {
    const e = g.world.people.get(c.npc);
    if (e) {
      e.g.visible = false;
      e.path = [];
      e.then = null;
    }
  }
  visitor('guest', c ? PEOPLE.find(p => p.name === c.name) : m.look === 'dad' ? DAD : m.look);
}
function guestLeaves() {
  const c = CUSTOMERS[g.sim.moment?.customer],
    e = c && g.world.people.get(c.npc);
  if (e && !g.world.inside) e.g.visible = true;
  g.world.near = null;
  if (g.world.people.has('guest')) g.world.removePerson('guest');
  const a = g.sim.s.queue[0];
  if (a?.on && a.id !== 'collapse') settle(a, true);
}
const faceMe = () => {
  const p = g.world.people.get('founder').g.position;
  g.world.near = { x: p.x, z: p.z };
};
// Somebody comes to stand in front of you and talk.
function visitor(id, look) {
  if (g.world.people.has(id)) return;
  const f = g.world.people.get('founder');
  g.world.stand(f);
  g.world.comeDown(f);
  f.path = [];
  f.then = null;
  const p = f.g.position,
    d = g.world.addPerson(id, look, { x: p.x - 1.25, z: p.z + 0.5 });
  if (look.size) d.g.scale.setScalar(look.size); // a child
  f.pose = 'idle';
  d.pose = 'talk';
  face(d, f);
  face(f, d);
  g.world.near = { x: p.x - 0.6, z: p.z + 0.2 };
}
function candidateLeaves() {
  g.world.near = null;
  if (g.world.people.has('cand')) g.world.removePerson('cand');
}
// Founder and customer stand face to face while you choose your words.
function faceCustomer() {
  const id = CUSTOMERS[g.sim.s.talk.who].npc,
    it = g.world.besideOf(id);
  if (!it) return;
  g.world.hold(id);
  g.world.use('founder', it, 'talk');
  g.world.faceEach(id);
  g.world.near = { x: (it.x + it.spot.x) / 2, z: (it.z + it.spot.z) / 2 };
}
// You on the stage, the three investors in front of you.
function onStage() {
  if (g.world.inside !== 'hub' || !g.world.night) goInside('hub');
  const f = g.world.people.get('founder'),
    { x, z } = g.world.items['hub:pitchnight'];
  g.world.stand(f);
  f.path = [];
  f.then = null;
  f.pose = 'talk';
  f.g.position.set(x, 0.2, 1.3); // the stage is 20 cm high
  f.turn = 0;
  g.world.near = { x, z: (z + 1.3) / 2 };
}
function offStage() {
  const f = g.world.people.get('founder');
  f.g.position.set(g.world.items['hub:pitchnight'].spot.x, 0, g.world.items['hub:pitchnight'].spot.z);
  f.pose = 'idle';
  g.world.near = null;
}
// The investor who speaks moves, the others listen.
function investorSpeaks() {
  const by = g.sim.pitchSpeaker;
  for (const e of g.world.people.values())
    if (e.staff?.night === 'only') g.world.seatedPose(e, e.name === by ? 'talk' : 'sit');
}
const toPerson = a => ACTIONS[a.id]?.at === 'npc';
function itemOf(a) {
  const p = g.world.people.get('founder').g.position;
  if (onPhone(a) || a.id === 'enter') return { x: p.x, z: p.z + 1, top: 1.8, spot: p.clone() }; // right here, on your phone
  if (a.id === 'record' && BANDS[a.target]) return liveSpot(a.target);
  const at = a.id === 'shift' ? a.target.replace('in:', '') : placeFor(a.id, a.target);
  return toPerson(a) ? g.world.besideOf(a.target) : g.world.items[at + ':' + a.id] || g.world.items[at];
}
// The small game that comes with an action, once a day. In class that is a CA or an exam.
function startMini(id) {
  if (g.modalOpen === 'laptop') return; // you are clicking there already
  const s = g.sim,
    paper = id === 'class' && s.paper;
  if (paper) g.mini = { kind: 'test', ...paper };
  else if (GAMES[id] && s.canPlay(id)) g.mini = { kind: id };
}
// How you sit in class: you write, you type on your laptop, or you talk.
function sitInClass() {
  const f = g.world.people.get('founder'),
    L = g.sim.s.lecture;
  if (!g.sim.canSwitch || g.world.inside !== 'school') return;
  g.world.near = null;
  g.world.seatedPose(f, L.mode === 'friends' ? 'talk' : 'type');
  if (L.mode === 'laptop') f.g.add((lap ||= g.world.lap()));
  else lap?.removeFromParent();
}
// Shows what changed on your desk. slot: the thing that jumps out, if there is one.
const newSetup = slot => {
  if (g.world.inside) return; // your desk is ready when you come home, see walkOut
  g.world.equip(g.sim.deskSetup);
  if (slot) g.world.setup.pop(slot);
};
// While you sit at a desk with a setup, the camera is there with you. The button on the screen turns this off and on.
const atSetup = () => {
  const a = g.sim.s.queue[0],
    own = g.world.setup?.own;
  return !!(a?.on && !g.world.inside && own && (own.computer || own.screen) && itemOf(a) === g.world.items.desk);
};
function goToDesk() {
  if (g.settings.deskView !== false && atSetup()) g.world.showDesk({ live: true });
  else if (g.sim.s.queue[0]?.on) g.world.endCloseUp(); // busy somewhere else
}
function settle(a, again) {
  if (!again && a.m < 1) startMini(a.id);
  const it = itemOf(a);
  if (!it) return;
  if (a.id === 'chat') {
    g.world.hold(a.target);
    g.world.faceEach(a.target);
  }
  goToDesk();
  g.world.use('founder', it, ACTIONS[a.id].work || a.target === 'desk' ? 'type' : POSE[a.id] || 'idle');
  const f = g.world.people.get('founder'),
    k = a.k;
  if (a.id === 'site') f.g.add((block ||= g.world.block()));
  if (a.id === 'class') sitInClass();
  if ((a.id === 'lunch' || a.id === 'latte') && g.world.inside) {
    g.world.seatedPose(f, 'idle');
    g.world.serve(a.id === 'lunch' ? 'pizza' : 'mug', () => {
      if (g.sim.s.queue[0]?.k === k && f.seat) g.world.seatedPose(f, POSE[a.id]);
    });
  }
}
function wire() {
  g.sim.on = (k, v) => {
    const f = g.world.people.get('founder');
    if (k === 'stop') {
      g.world.endCloseUp();
      block?.removeFromParent();
      lap?.removeFromParent();
      g.world.stand(f);
      f.path = [];
      f.then = null;
      f.pose = 'idle';
      g.world.hold(null);
    }
    if (k === 'toast') toast(v);
    if (k === 'collected') {
      beep(659, 880, 1047);
      toast(`${v.name} paid ${usd(v.money)}`);
    }
    if (k === 'ship') {
      confetti();
      beep(523, 659, 784);
      toast(`New in your product: ${v.name}`);
    }
    if (k === 'project') {
      partyUntil = performance.now() + 2500;
      confetti();
      beep(523, 659, 784, 1047, 1319);
      g.ready = v;
    }
    if (k === 'hello') {
      const e = g.world.people.get(v);
      if (e?.mate) toast(`${e.name}: ${g.sim.atDesk(e.id, AT_DESK)}`, 7000);
      else if (e?.staff) {
        toast(`${e.name}: ${e.staff.say[Math.floor(Math.random() * e.staff.say.length)]}`, 7000);
        g.sim.greet(e.name);
      }
    }
    if (k === 'hundred') {
      confetti();
      beep(523, 659, 784, 1047);
      toast('Your first 100 people!', 6000);
    }
    if (k === 'idea') {
      beep(587, 784, 988);
      toast(`You noticed a problem. New idea: ${v.name}`, 6000);
    }
    if (k === 'paid') beep(659, 880);
    if (k === 'panel' && !['none', 'talk', 'pitchnight', 'techevent'].includes(v)) open(v);
    if (k === 'level') {
      partyUntil = performance.now() + 2500;
      confetti();
      beep(523, 659, 784, 1047);
      toast(
        g.sim.s.level === 1
          ? 'Your product is live!'
          : `Your app is ${v.name.toLowerCase()} now. ${gainOf(g.sim, true)}`,
        7000,
      );
      if (g.sim.s.level === 1) launchNews = true;
    }
    if (k === 'collapse') {
      g.world.stand(f);
      f.path = [];
      f.pose = 'sleep';
      f.g.position.y += 0.05;
      beep(220, 165);
      toast(`You collapsed. 8 hours and ${usd(balance.needs.collapse.cost)} lost.`, 5000);
    }
    if (k === 'deal') {
      confetti();
      beep(523, 784, 1047);
      toast(`${v.name} said yes: ${usd(v.cash)} for ${v.ownershipGiven}% of the company`, 6000);
    }
    if (k === 'staff') syncStaff();
    if (k === 'product') seen = null; // other numbers, but nobody came or left
    if (k === 'shop' || k === 'office') {
      if (k === 'office') g.world.endCloseUp(); // the desk of the old home
      const slot = k === 'shop' && balance.shop[v].slot;
      if (slot) newSetup(slot);
      else if (k === 'office' || !g.world.inside) rebuild();
      beep(659, 880);
    }
    if (k === 'workplace') newWorkplace();
    if (k === 'machines' && !g.world.inside) rebuild();
    // Another one of the things you own, or another colour. v: what changed, if it should jump out.
    if (k === 'setup') newSetup(v);
    if (k === 'morning') morning = true;
    if (k === 'classOver') classOver = true;
    if (k === 'chapter') chapterNews = true;
    if (k === 'win') ending = 'win';
    if (k === 'bust') {
      store.del(KEY);
      ending = 'bust';
    }
  };
}
let morning = false,
  chapterNews = false,
  launchNews = false,
  classOver = false,
  ending = null;

/* ---- going out and coming home ---- */
// After class the others pack their things and leave, and so do you if you have nothing else to do there.
// In the evening the school closes, for everybody.
function schoolEnds() {
  const { sim, world } = g,
    over = classOver;
  classOver = false;
  if (world.inside !== 'school') return;
  const closed = !sim.schoolOpen,
    a = sim.s.queue[0],
    me = world.people.get('founder');
  if (over) world.sendOut(e => !!e.staff.seat);
  if ((a && placeOf(a) === 'school') || !(over || closed)) return;
  if (closed && world.sendOut()) toast('The school is closing. Everybody goes home.', 5000);
  if (!a && (over || !me.path.length)) walkOut();
}
let homeward = false; // you are on your way
function goHome() {
  const { sim, world } = g,
    walk = () => {
      const o = OFFICES[sim.s.office];
      world.walk('founder', { x: o.w * 0.5, z: o.d * 0.72 });
    };
  closeMenu();
  for (const a of [...sim.s.queue]) sim.cancel(a.k);
  homeward = true;
  if (!speed) setSpeed(lastSpeed || 1);
  world.inside ? walkOut(walk) : walk();
  drawPanels();
}
$('go-home').onclick = goHome;
// It does not show while you are paid, in class or on a stage. Stop that first, with a tap on it.
function drawGoHome() {
  const { sim, world } = g,
    a = sim.s.queue[0];
  if (!world.people.get('founder').path.length) homeward = false;
  $('go-home').hidden =
    !g.started ||
    homeward ||
    !!sim.s.live ||
    (!world.inside && atHome()) ||
    !!(a?.on && ['class', 'shift', 'site', 'collapse'].includes(a.id));
}

const LOOK_OF = { social: MANAGER.look, secretary: SECRETARY.look }; // the people with a name of their own
// Your team comes in the morning and leaves in the evening: to your room, or to the office when you have one.
// now: they are already at their desks, because you just came in.
function syncStaff(now = false) {
  const { sim, world } = g,
    { s } = sim,
    away = s.workplace ? world.inside !== 'office' : !!world.inside;
  if (world.inside && !s.workplace) return;
  for (const [id, e] of [...world.people]) if (e.mate && (away || !sim.person(id))) world.removePerson(id);
  if (away) return;
  const door = world.inside ? world.exit : { x: -5, z: 11.8 };
  const seated = sim.seated;
  s.staff.forEach((p, i) => {
    const e = world.people.get(p.id),
      desk = sim.sits(p) ? world.deskFor(seated.indexOf(p)) : null,
      working = sim.isHere(p),
      sit = () => desk && world.use(p.id, desk, 'type'),
      // Without a desk they stand in the middle, with their laptop in their hand.
      go = () => (desk ? world.walk(p.id, desk.spot, sit) : world.walk(p.id, world.standing(i)));
    if (working && !e) {
      const n = world.addPerson(p.id, LOOK_OF[p.role] || lookOf(p.seed), now && !desk ? world.standing(i) : door);
      Object.assign(n, { mate: true, name: p.name, job: ROLE[p.role][0] });
      now && desk ? sit() : now || go();
    } else if (working && e.leaving) {
      e.leaving = false;
      go();
    } else if (!working && e && !e.leaving) {
      e.leaving = true;
      world.walk(p.id, door, () => world.removePerson(p.id));
    }
  });
}
// You rent another office, or none any more. If you are in it, you see the new one at once.
function newWorkplace() {
  const { sim, world } = g;
  if (world.inside !== 'office') return syncStaff();
  world.leave();
  sim.s.workplace ? goInside('office') : fade();
}
const lookOf = n => ({
  shirt: pickBy(SHIRTS, n),
  skin: pickBy(SKINS, n >> 3),
  hair: pickBy(HAIRS, n >> 5),
  hairStyle: pickBy(HAIRSTYLES.slice(0, 7), n >> 2),
  top: pickBy(['tee', 'hoodie', 'shirt', 'jumper'], n >> 4),
  glasses: n % 3 ? undefined : 0x22303a,
  trousers: pickBy([0x34405c, 0x4b3b32, 0x5b6b74], n >> 7),
});

/* ---- clicking ---- */
function tip(type, x, y, npc) {
  const t = $('tip');
  t.hidden = !type || !$('menu').hidden;
  if (type) {
    t.textContent = npc ? titleOf(npc) : labelOf(type);
    t.style.transform = `translate(${Math.min(x + 14, innerWidth - 110)}px,${y + 14}px)`;
  }
}
function clicked(hit, x, y) {
  if (!$('menu').hidden) {
    closeMenu();
    if (!hit.type) return;
  }
  if (hit.type) return openMenu(hit, x, y);
  if (hit.floor && !g.sim.s.queue.length) {
    g.world.walk('founder', hit.floor);
    beep(440);
  }
}
const titleOf = id => {
  const e = g.world.people.get(id),
    c = CUSTOMERS[g.sim.customerOf(id)],
    job = e?.job || c?.job;
  return (e?.name || c?.name || '') + (job ? ', ' + job[0].toLowerCase() + job.slice(1) : '');
};
function closeMenu() {
  $('menu').hidden = true;
  if (!g.sim.s.talk && !g.sim.s.queue.some(toPerson)) g.world.hold(null);
}
function openMenu(hit, x, y) {
  const m = $('menu'),
    sch = g.sim.s.school,
    hide = {
      study: !sch,
      lesson: !sch,
      fees: !sch || sch.paid,
      sell: !g.sim.customerOf(hit.npc),
      gig: !g.sim.s.gig,
      project: !g.sim.project,
      homework: g.sim.whyHomework(),
      check: !g.world.people.get(hit.npc)?.mate,
    },
    ids = Object.keys(ACTIONS).filter(a => ACTIONS[a].at === hit.type && !hide[a]);
  const work = g.sim.job && g.sim.shiftTarget;
  if (work && work.replace('in:', '') === hit.type) ids.unshift('shift');
  const src = !g.world.inside && Object.keys(g.sim.sources).find(k => g.sim.sources[k].at === hit.type);
  if (src) ids.unshift('record');
  if (isPublic(hit.type) && g.world.inside !== hit.type) ids.push('enter');
  $('tip').hidden = true;
  m.innerHTML =
    `<h3>${hit.npc ? esc(titleOf(hit.npc)) : g.world.inside && hit.type === 'door' ? 'Way out' : labelOf(hit.type)}</h3>` +
    ids
      .map(id => {
        const w = g.sim.why(id, id === 'record' ? src : hit.npc);
        return `<button data-act="${id}" data-target="${hit.npc || (id === 'enter' ? hit.type : id === 'shift' ? work : id === 'record' ? src : '')}" ${w ? 'disabled' : ''}>${ACTIONS[id].label}${id === 'record' ? `: ${g.sim.sources[src].name.toLowerCase()}` : ''}<small>${w || g.sim.note(id)}</small></button>`;
      })
      .join('');
  m.hidden = false;
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x + 10)) + 'px';
  m.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, y - 20)) + 'px';
  const foot = hit.foot || g.world.targets.find(t => t.userData.type === hit.type)?.userData.foot;
  if (foot) g.world.showGlow(foot);
  if (hit.npc && !g.sim.s.queue.length) g.world.hold(hit.npc);
  beep(587);
}
$('menu').onclick = e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, target } = b.dataset;
  doAct(act, g.world.people.get(+target)?.mate ? +target : target); // the people of your team have a number
};
function doAct(id, target) {
  closeMenu();
  if (id === 'check') return g.follow(`teampage:${target}`);
  if (id === 'outside' && g.world.inside) {
    g.sim.s.did.outside = 1;
    for (const a of [...g.sim.s.queue]) g.sim.cancel(a.k);
    return walkOut();
  }
  if (id === 'class' && g.sim.toEnrol && !g.sim.why('class')) return enrol(true);
  const w = g.sim.enqueue(id, target);
  if (w) toast(w);
  else {
    beep(523, 659);
    if (!speed) setSpeed(lastSpeed || 1);
  }
  drawQueue();
}
$('queue').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (b) {
    g.sim.cancel(+b.dataset.k);
    drawQueue();
  }
};
$('needs').innerHTML = Object.entries(NEEDS)
  .map(
    ([k, [l, at]]) =>
      `<div class="need" id="n-${k}"><button data-at="${at}" aria-label="${l}: show me how to refill it">${l}<div class="bar"><i></i></div></button></div>`,
  )
  .join('');
$('needs').onclick = e => {
  const b = e.target.closest('[data-at]');
  if (b) {
    showMenu(b.dataset.at);
  }
};
// The menu of a thing at home, next to it.
function showMenu(at) {
  const it = g.world.items[at],
    [x, y] = it ? g.world.screen(new THREE.Vector3(it.x, it.top, it.z)) : [innerWidth / 2 - 125, innerHeight / 3];
  openMenu({ type: at }, x, y);
}

/* ---- speed ---- */
function setSpeed(v) {
  if (v) lastSpeed = v;
  speed = v;
  document.querySelectorAll('[data-speed]').forEach(b => {
    b.classList.toggle('on', +b.dataset.speed === v);
    b.setAttribute('aria-pressed', +b.dataset.speed === v);
  });
}
document.querySelector('.speeds').onclick = e => {
  const b = e.target.closest('[data-speed]');
  if (b) setSpeed(+b.dataset.speed);
};
$('dock').onclick = e => {
  const b = e.target.closest('[data-open]');
  if (b) open(b.dataset.open);
};
addEventListener('keydown', e => {
  if (e.target.matches?.('input, textarea')) return;
  if (e.key === 'Escape') {
    closeMenu();
    if (
      [
        'shop',
        'tech',
        'team',
        'office',
        'help',
        'town',
        'ideas',
        'phone',
        'dash',
        'machines',
        'laptop',
        'workplace',
      ].includes(g.modalOpen)
    )
      close();
  }
  if (g.modalOpen || (e.target.matches?.('button') && e.key === ' ')) return;
  if (e.key === ' ') {
    e.preventDefault();
    setSpeed(speed ? 0 : lastSpeed);
  }
  if (e.key === '1') setSpeed(1);
  if (e.key === '2') setSpeed(3);
  if (e.key === '3') setSpeed(8);
});

/* ---- messages ---- */
// What you just did, in a few words. Only one at a time.
function toast(t, ms = 3200) {
  const d = document.createElement('div');
  d.textContent = t;
  $('toasts').replaceChildren(d);
  setTimeout(() => d.remove(), ms);
}
// Big words for a new day.
function banner(big, small) {
  const b = $('banner');
  b.innerHTML = `<b>${esc(big)}</b><span>${esc(small)}</span>`;
  b.hidden = false;
  b.style.animation = 'none';
  void b.offsetWidth;
  b.style.animation = '';
  clearTimeout(banner.t);
  banner.t = setTimeout(() => (b.hidden = true), 3200);
}
// Small numbers that rise from your head when something changes, together and not one by one.
let seen = null,
  floatAt = 0;
function floats() {
  if (seen && performance.now() < floatAt) return;
  const s = g.sim.s,
    now = { cash: s.cash, users: Math.floor(s.users), grade: s.school?.grade || 0, trust: s.school?.trust || 0 },
    was = seen;
  seen = now;
  if (!was || !g.started) return;
  const say = [],
    d = k => now[k] - was[k];
  if (Math.abs(d('cash')) >= 400)
    say.push([`${d('cash') > 0 ? '+' : '-'}${num(Math.abs(d('cash')))} FCFA`, d('cash') > 0]);
  if (d('users') >= 1) say.push([`+${d('users')} ${d('users') > 1 ? 'people' : 'person'}`, true]);
  if (Math.abs(d('grade')) >= 0.1)
    say.push([`Grade ${d('grade') > 0 ? '+' : ''}${d('grade').toFixed(1)}`, d('grade') > 0]);
  if (Math.abs(d('trust')) >= 2)
    say.push([`Trust ${d('trust') > 0 ? '+' : ''}${Math.round(d('trust'))}`, d('trust') > 0]);
  if (!say.length) return;
  floatAt = performance.now() + 5000;
  const p = g.world.people.get('founder').g.position,
    [x, y] = g.world.screen(new THREE.Vector3(p.x, 2.2, p.z));
  say.forEach(([t, up], i) => {
    const e = document.createElement('div');
    e.className = 'float ' + (up ? 'up' : 'down');
    e.textContent = t;
    e.style.left = Math.max(70, Math.min(innerWidth - 70, x)) + 'px';
    e.style.top = Math.max(150, Math.min(innerHeight - 150, y)) - i * 30 + 'px';
    document.body.append(e);
    setTimeout(() => e.remove(), 1900);
  });
  if (Math.abs(d('cash')) >= 400) {
    const c = $('cash');
    c.classList.remove('pop');
    void c.offsetWidth;
    c.classList.add('pop');
  }
}
function confetti() {
  for (let i = 0; i < 40; i++) {
    const b = document.createElement('i');
    b.className = 'bit';
    b.style.cssText = `left:${Math.random() * 100}vw;background:${hex(SHIRTS[i % 5])};animation-delay:${Math.random() * 0.7}s`;
    document.body.append(b);
    setTimeout(() => b.remove(), 3500);
  }
}

/* ---- windows ---- */

$('phone').onclick = () => {
  if (g.modalOpen || !g.started) return;
  g.ui = { app: '', person: '' };
  open('phone');
};
// The pages of the phone that you came from, so that Back takes you one step back, to the same place on the page.
let page = null, // the one on the screen
  goingBack = false,
  fromPhone = null; // where the phone was when it opened another window, such as My startup
const samePage = (a, b) => a.app === b.app && a.person === b.person;
const pageNow = () => ({ ...page, y: document.querySelector('#modal .screen')?.scrollTop || 0 });
function turnPage(again) {
  fromPhone = null;
  if (!again && !goingBack) g.trail = [];
  else if (!goingBack && !samePage(page, g.ui)) {
    g.trail.push(pageNow());
    const before = g.trail.findIndex(p => samePage(p, g.ui)); // you were here already
    if (before >= 0) g.trail.length = before;
  }
  page = { ...g.ui };
}
function showPage({ y, ...ui }) {
  g.ui = ui;
  goingBack = true;
  open('phone');
  goingBack = false;
  const e = document.querySelector('#modal .screen');
  if (e) e.scrollTop = y;
}
function open(v) {
  const again = v === 'phone' && g.modalOpen === 'phone';
  if (v === 'phone') turnPage(again);
  else if (g.modalOpen === 'phone' && v !== 'help') fromPhone = { page: pageNow(), trail: g.trail };
  g.play = null;
  if (!SHOWS.includes(v)) g.world.setShow(null);
  g.modalOpen = v;
  if (v !== 'tech' && !g.world.closeUp?.live) g.world.endCloseUp();
  if (v === 'phone') $('toasts').innerHTML = '';
  if (v === 'interview') {
    const c = g.sim.s.candidates[g.sim.s.interview.i];
    visitor('cand', lookOf(c.seed));
  }
  if (v === 'vcmeet') visitor('cand', FUNDS[g.sim.s.raise.meet.id].look);
  if (TALKS.includes(v) || SHOWS.includes(v)) $('toasts').innerHTML = '';
  if (v === 'moment') momentComes();
  if (v === 'techevent' && g.world.inside !== 'hub') goInside('hub'); // after a reload you stand in your room
  if (v === 'game' || v === 'lecture' || v === 'techevent') faceMe();
  if (v === 'pitchnight') {
    onStage();
    investorSpeaks();
  }
  $('veil').className = TALKS.includes(v)
    ? 'low'
    : INTRO.includes(v)
      ? 'open ' + v
      : v === 'phone'
        ? 'hand'
        : v === 'dash'
          ? 'desk'
          : ['office', 'workplace', 'tech', 'shop'].includes(v)
            ? 'homes'
            : SHOWS.includes(v)
              ? 'show'
              : v === 'offers'
                ? 'letters'
                : v === 'laptop'
                  ? 'lap'
                  : '';
  document.body.classList.toggle('intro', INTRO.includes(v));
  stage(v);
  document.body.classList.toggle('talking', TALKS.includes(v));
  document.body.classList.toggle('showing', SHOWS.includes(v));
  document.body.classList.toggle('pitching', v === 'pitchnight' || v === 'vcmeet');
  closeMenu();
  // A window that breaks must not leave you with a game that does not answer.
  try {
    $('modal').innerHTML = WINDOWS[v]();
  } catch (e) {
    console.error(e);
    close();
    return toast('This could not open. Try it again. If it happens twice, reload the page.', 8000);
  }
  if (again) $('modal').firstElementChild.classList.add('still');
  $('veil').hidden = false;
  $('modal').scrollTop = 0;
  $('modal').focus({ preventScroll: true });
  const end = document.querySelector('#modal .screen[data-end]');
  if (end) end.scrollTop = end.scrollHeight;
  if (v === 'game' && g.mini.result === undefined) play(g.mini.kind, $('arena'), beep, endMini, g.mini);
  WINDOW_STARTS[v]?.();
}
// Redraw a window without jumping back to its top.
function samePlace(v) {
  const y = document.querySelector('#modal .screen')?.scrollTop || 0;
  open(v);
  const e = document.querySelector('#modal .screen');
  if (e) e.scrollTop = y;
}
let fresh = false;
function endMini(n) {
  if (g.mini.kind === 'test') {
    g.mini.result = n;
    g.mini.mark = g.sim.markPaper(n);
    beep(...(g.mini.mark >= g.mini.max / 2 ? [523, 659, 784] : [294, 220]));
    if (g.mini.mark === g.mini.max) confetti();
    open('game');
    return save();
  }
  const k = g.mini.kind,
    score = g.sim.playedGame(k, n),
    G = balance.games;
  g.mini.result = score;
  g.mini.reward =
    k === 'site' ? `+${usd(score * G.siteCashPerPoint)}` : `+${score * G.buildPointsPerPoint} building points`;
  if (score > 2) beep(523, 659, 784);
  if (score === 5) confetti();
  open('game');
}
function close() {
  if (g.modalOpen === 'tech') g.world.endCloseUp();
  g.modalOpen = null;
  fromPhone = null;
  g.play = null;
  g.world.setShow(null);
  stopGame();
  document.body.classList.remove('intro');
  document.body.classList.remove('talking', 'showing', 'pitching');
  $('veil').hidden = true;
  goToDesk();
}
$('modal').addEventListener('submit', e => e.preventDefault());
$('modal').onclick = e => {
  const L = e.target.closest('[data-look]');
  if (L) {
    const [k, c] = L.dataset.look.split(':');
    g.sim.s.look[k] = isNaN(c) ? c : +c;
    const y = $('modal').scrollTop;
    rebuild();
    open('selfie');
    $('modal').scrollTop = y;
    return;
  }
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const [name, ...rest] = b.dataset.do.split(':'),
    arg = rest.length ? rest.join(':') : undefined;
  beep(523);
  CLICKS[name](arg);
  g.sim.sawPage(b.dataset.do); // you saw it now, so its notification does not come back
};
// What each button in a window does. A button says which one it is with data-do="name" or data-do="name:something".
const CLICKS = {
  close() {
    const back = fromPhone;
    close();
    if (!back) return;
    showPage(back.page);
    g.trail = back.trail;
  },
  // other: where to go when you did not come from another page, for example from a notification.
  goback(...other) {
    const last = g.trail.pop(),
      [name, arg] = other.join(':') ? other.join(':').split(':') : ['home'];
    if (last) return showPage(last);
    goingBack = true;
    CLICKS[name](arg);
    goingBack = false;
  },
  title() {
    open('title');
  },
  newgame() {
    if (load() && !fresh) newGame();
    fresh = true;
    meetTheFamily();
  },
  app(arg) {
    if (OUTSIDE[arg]) return open(OUTSIDE[arg]);
    g.ui = { app: arg, person: '' };
    open('phone');
  },
  home() {
    g.ui = { app: '', person: '' };
    open('phone');
  },
  person(arg) {
    g.ui = { app: 'contacts', person: arg };
    open('phone');
  },
  chat(arg) {
    g.ui = { app: 'messages', person: arg };
    open('phone');
  },
  moment(arg) {
    g.sim.chooseMoment(+arg);
    const r = g.sim.s.moment.result;
    if (r.good === null) {
      open('moment');
      save();
    } else {
      g.waiting = true;
      open('moment');
      setTimeout(() => {
        g.waiting = false;
        if (g.modalOpen !== 'moment') return;
        open('moment');
        save();
        if (r.good) {
          confetti();
          beep(523, 659, 784, 1047);
        } else {
          beep(196, 165, 131);
          $('modal').classList.add('shake');
          setTimeout(() => $('modal').classList.remove('shake'), 500);
        }
      }, 1100);
    }
  },
  endmoment() {
    guestLeaves();
    g.sim.endMoment();
    close();
    save();
  },
  skipgame() {
    stopGame();
    g.sim.playedGame(g.mini.kind, 0);
    g.mini = null;
    g.world.near = null;
    close();
  },
  endgame() {
    g.mini = null;
    g.world.near = null;
    close();
    save();
  },
  dial(arg) {
    close();
    doAct(...arg.split(','));
  },
  // Start something from the phone: study, homework, the job for a client, or your shift.
  act(arg) {
    close();
    doAct(arg, arg === 'shift' ? g.sim.shiftTarget : '');
  },
  invite(arg) {
    g.sim.invite(arg);
    samePlace('phone');
    save();
  },
  interview(arg) {
    g.sim.startInterview(+arg);
    open('interview');
  },
  ask(arg) {
    g.sim.ask(arg);
    open('interview');
    save();
  },
  endinterview() {
    g.sim.s.candidates.splice(g.sim.s.interview.i, 1);
    g.sim.s.interview = null;
    candidateLeaves();
    open('team');
  },
  news() {
    g.sim.s.news.shift();
    close();
  },
  pivot(arg) {
    g.pivotTo = arg;
    open('pivot');
  },
  pick(arg) {
    g.sim.chooseIdea(arg);
    close();
    toast(`Next: build ${IDEAS[arg].short}`);
  },
  say(arg) {
    g.sim.say(+arg);
    const t = g.sim.s.talk;
    if (t.result === 'yes') {
      confetti();
      beep(523, 659, 784, 1047);
    } else if (t.felt === 'bad' || t.result) beep(294, 220);
    open('talk');
    save();
  },
  endtalk() {
    g.sim.endTalk();
    g.world.near = null;
    g.world.hold(null);
    g.world.stand(g.world.people.get('founder'));
    close();
    save();
  },
  find(arg) {
    close();
    openMenu({ type: 'npc', npc: CUSTOMERS[arg].npc }, innerWidth / 2 - 125, innerHeight / 3);
  },
  back() {
    newGame(load());
  },
  goto(arg) {
    close();
    goto(arg);
  },
  hire(arg) {
    const [i, contract] = arg.split(','),
      p = g.sim.hire(+i, contract);
    candidateLeaves();
    open('team');
    const { fromHour, toHour } = balance.staff,
      hour = g.sim.minuteOfDay / 60;
    if (p)
      toast(
        hour >= toHour
          ? `${p.name} starts tomorrow at ${fromHour}:00`
          : hour < fromHour
            ? `${p.name} starts today at ${fromHour}:00`
            : `${p.name} starts right now`,
      );
  },
  renew(arg) {
    const [id, contract] = arg.split(',');
    g.sim.renew(+id, contract);
    open('team');
  },
  way(id) {
    g.sim.chooseWay(id);
    g.open('team');
    g.save();
  },
  fire(arg) {
    g.sim.fire(+arg);
    open('team');
  },
  choose(arg) {
    g.sim.choose(+arg);
    close();
  },
  music() {
    g.settings.music = !g.settings.music;
    store.set(SET, g.settings);
    tune();
    open('help');
  },
  sound() {
    g.settings.sound = !g.settings.sound;
    store.set(SET, g.settings);
    open('help');
  },
  tips() {
    g.settings.tips = g.settings.tips === false;
    store.set(SET, g.settings);
    open('help');
  },
  low() {
    g.settings.low = !g.settings.low;
    store.set(SET, g.settings);
    makeWorld();
    open('help');
  },
  restart() {
    open('restart');
  },
  new() {
    g.started = false;
    newGame();
    fresh = true;
    meetTheFamily();
  },
  town: () => open('town'),
  ideas: () => open('ideas'),
  here() {
    newGame(load());
    this.continue();
  },
  continue() {
    const s = load();
    if (s && s.savedAt !== g.sim.s.savedAt) newGame(s);
    fresh = false;
    if (load()) resume();
  },
};

// The apps bring their own buttons. Two buttons may not have the same name.
for (const clicks of [
  dashboardClicks,
  priceClicks,
  reportsClicks,
  teamChatClicks,
  managerClicks,
  secretaryClicks,
  adsClicks,
  socialClicks,
  schoolClicks,
  classroomClicks,
  enrolClicks,
  alertClicks,
  calendarClicks,
  networkClicks,
  jobsClicks,
  callClicks,
  gameClicks,
  poolAppClicks,
  homesClicks,
  techClicks,
  customizeClicks,
  pitchClicks,
  raisingClicks,
  musicClicks,
  openingClicks,
  frontierClicks,
  offerClicks,
  machinesClicks,
  laptopClicks,
  trainClicks,
  nightClicks,
  liveClicks,
  guideClicks,
  productClicks,
  onlineClicks,
])
  for (const name in clicks) {
    if (CLICKS[name]) throw new Error(`Two buttons are called "${name}"`);
    CLICKS[name] = clicks[name];
  }

/* ---- goals ---- */
const GOALS = [
  ['Good morning', 'Tap anything in your room. Your phone will ring soon.', s => !s.feesDue],
  [
    'Pay the late school fees',
    'You are out of class until you do. The chantier pays the same day.',
    s => !s.school?.late || s.school.out,
    s => s.cash / (balance.school.fees + balance.school.lateFine),
  ],
  ['Go to class', 'Be there before 14:00. Or skip it and build: both can work.', s => !s.school || s.did.class],
  ['Choose what to build', 'Tap your desk. Do more in town to notice better ideas.', s => !s.school || s.idea],
  ['Start your product', 'Tap your desk, then Build the product.', s => s.did.build || s.level > 0],
  ['Eat something', 'Tap the kitchen and cook a meal.', s => s.did.meal || s.did.snack],
  [
    'Explore the town',
    'Tap the front door, or a place outside.',
    s =>
      ['outside', 'class', 'site', 'sell', 'lunch', 'latte', 'relax', 'network', 'chat', 'gear', 'move'].some(
        k => s.did[k],
      ),
  ],
  ['Get a night of sleep', 'Tap the bed once it is past 20:00.', s => s.did.sleep],
  ['Launch your product', 'Keep building until you reach 60 points.', s => s.level > 0, s => s.points / 60],
  ['Make your first sale', 'Tap Map and find someone who has the problem.', s => !s.school || s.sales],
  [
    'Get 50 people to use it',
    'Sell in person, then open your phone and ask people to spread it.',
    s => !s.school || s.spread,
    s => s.users / 50,
  ],
  [
    'Pay the school fees',
    `${usd(balance.school.fees)}, by Friday at midnight. Tap School.`,
    s => !s.school || s.school.paid || s.school.out,
    s => s.cash / balance.school.fees,
  ],
  [
    'Reach your first 100',
    'Friends, class, neighbours, market, chantier and family.',
    s => !s.school || s.hundred,
    s => s.users / 100,
  ],
  [
    'Reach 10 out of 20',
    'Go to class every day and study at your desk.',
    s => !s.school || s.school.out || s.school.grade >= balance.school.passGrade,
    s => s.school.grade / 10,
  ],
  ['Tell the world', 'Tap your desk, then Promote.', s => s.did.promote || s.level < 1],
  ['Squash some bugs', 'Tap your desk, then Fix bugs.', s => s.did.fix || s.level > 1],
  ['Reach level 2', 'Build up to 400 points.', s => s.level > 1, s => s.points / 400],
  [
    'Get 200 users',
    'Hype brings them in. Bugs send them away.',
    s => s.users >= 200 || s.office !== 'garage',
    s => s.users / 200,
  ],
  [
    'Build alone, or hire somebody',
    'Open Team on your phone and choose how you want to build.',
    s => s.did.hired || s.way.id === 'solo',
  ],
  [
    'Win over an investor',
    'Pitch Night is every Saturday from 16:00 at the Founders hub. Know your numbers.',
    s => s.deals.length || s.raised.length || s.rounds.length,
  ],
  [
    'Move to a better home',
    `Open Homes on your phone. It costs ${usd(balance.offices.flat.moveCost)}.`,
    s => s.office !== 'garage',
  ],
  [
    'Get your first real compute',
    'Vidya sells it, in the Shop app on your phone. An open rig and one card is a start.',
    s => !s.lab.open.length || Object.values(s.machines.own).some(Boolean),
    s => s.cash / (balance.machines.items.halo.cost + balance.machines.items.ember.cost),
  ],
  [
    'Win a game of pool',
    'The Game house is at the end of the street. Bobo is the easy one.',
    s => !s.beaten || Object.keys(s.beaten).length || s.office !== 'garage',
  ],
  ['Reach level 3', 'Build up to 900 points.', s => s.level > 2, s => s.points / 900],
  [
    `Reach ${num(balance.end.winUsers)} users`,
    'And make a profit that day. That is the win.',
    s => s.won,
    s => s.users / balance.end.winUsers,
  ],
  [
    'Move to the GRA',
    'Open Homes on your phone. Rent the villa, or buy it.',
    s => balance.offices[s.office].area === 'gra' || s.office === 'penthouse',
    s => s.users / balance.offices.villa.minUsers,
  ],
  ['Keep growing', 'You already won. See how big it can get.', () => false],
];

/* ---- panels ---- */
let queueKey = '';
function drawQueue() {
  const q = g.sim.s.queue,
    key = q.map(a => a.k + '' + a.on).join();
  if (key === queueKey && key) return;
  queueKey = key;
  $('queue').innerHTML = q.length
    ? q
        .map(a =>
          a.id === 'collapse'
            ? '<span>Recovering…</span>'
            : `<button data-k="${a.k}" class="${a.on ? 'on' : ''}" title="Cancel">${ACTIONS[a.id][a.on ? 'verb' : 'label']}</button>`,
        )
        .join('')
    : 'Nothing to do. Tap an object, or a place in town.';
}
const MOUTH = v => `M12 ${27 - (v - 50) * 0.03} Q20 ${27 + (v - 50) * 0.16} 28 ${27 - (v - 50) * 0.03}`;
function drawPanels() {
  const s = g.sim.s,
    m = g.sim.minuteOfDay,
    set = (id, t) => {
      const e = $(id);
      if (e.textContent !== t) e.textContent = t;
    };
  set('company', s.name);
  set(
    'time',
    `Day ${g.sim.day}, ${WEEK[g.sim.weekday].slice(0, 3)} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor((m % 60) / 10) * 10).padStart(2, '0')}`,
  );
  set('cash', num(Math.round(s.cash)));
  $('cash').classList.toggle('neg', s.cash < 0);
  set('users', num(s.users));
  const un = g.sim.openAlerts.length;
  $('badge').hidden = !un;
  set('badge', un);
  for (const k in s.needs) {
    const v = s.needs[k],
      e = $('n-' + k);
    e.className = 'need' + (v < 15 ? ' crit' : v < 25 ? ' low' : '');
    e.querySelector('i').style.width = v + '%';
  }
  $('mouth').setAttribute('d', MOUTH(g.sim.mood));
  const bar = productBar(g.sim);
  if ($('products').dataset.now !== bar) {
    $('products').dataset.now = bar;
    $('products').innerHTML = bar;
  }
  const price = priceRow(g.sim) + revenueRow(g.sim);
  if ($('price').dataset.now !== price) {
    $('price').dataset.now = price;
    $('price').innerHTML = price;
  }
  const nx = g.sim.nextLevel,
    base = g.sim.launched ? g.sim.levelInfo.pointsToReach : 0;
  set('level', g.sim.launched ? `Level ${s.level}` : 'Not launched');
  set('pts', nx ? `${num(s.points)}/${num(nx.pointsToReach)}` : 'Max');
  $('ptsBar').style.width = (nx ? Math.max(0, ((s.points - base) / (nx.pointsToReach - base)) * 100) : 100) + '%';
  set('hype', num(s.hype));
  $('hypeBar').style.width = s.hype + '%';
  set('bugs', s.payButton.down ? 'Nobody can pay' : num(s.bugs));
  $('bugs').classList.toggle('neg', s.bugs > 15 || !!s.payButton.down);
  $('biz').classList.toggle('new', !g.sim.launched);
  // A new game starts with a quiet screen. The panels come when there is something in them.
  document.body.classList.toggle('first-hour', s.feesDue || s.feesCall);
  document.body.classList.toggle('no-startup', !!s.school && !s.idea && !g.sim.launched);
  const busy = g.sim.here.length;
  $('teamRow').hidden = !s.staff.length;
  set('teamNow', busy ? `${busy} working` : 'at home');
  floats();
  const sc = s.school;
  $('school').hidden = !sc;
  if (sc) {
    set('grade', sc.out ? 'No school' : `${sc.grade.toFixed(1)}/20`);
    const shift = g.sim.shiftToday && !s.today.shift;
    $('jobRow').hidden = !shift;
    if (shift) set('work', `${g.sim.job.from}:00`);
    $('grade').classList.toggle('neg', sc.grade < balance.school.passGrade);
    set('trust', `${Math.round(sc.trust)}%`);
    $('trust').classList.toggle('neg', sc.trust < 25);
    $('feesRow').hidden = sc.paid || sc.out;
    set('fees', sc.late ? 'late!' : 'by Friday');
  }
  $('runway').hidden = s.cash >= 0;
  if (s.cash < 0) set('runway', 'You are in debt. Find quick cash.');
  const goal = GOALS.find(x => !x[2](s));
  const C = s.story.begun && g.sim.chapter;
  set('goalOf', C ? `Chapter ${s.story.chapter + 1}: ${C.title}` : 'Next goal');
  set('goalT', goal[0]);
  set('goalH', goal[1]);
  $('goalBar').hidden = !goal[3];
  if (goal[3]) $('goalBar').firstElementChild.style.width = Math.min(1, goal[3](s)) * 100 + '%';
  drawQueue();
  drawClassCall(set);
  drawJobCall(set);
  drawLecture(set);
  drawGoHome();
}
$('products').onclick = e => {
  const b = e.target.closest('[data-do]');
  if (b) CLICKS.workon(b.dataset.do.split(':')[1]);
  drawPanels();
};
$('price').onclick = e => (e.target.closest('[data-reports]') ? CLICKS.reports() : CLICKS.dash('price'));
// Every school day, from the first hour until the doors close: go to class, or not.
function drawClassCall(set) {
  const box = $('classCall'),
    show = g.sim.classCalls && !g.sim.shiftCalls && !g.sim.s.feesDue && !g.sim.s.ringing && !g.modalOpen;
  if (show && box.hidden && calledOn !== g.sim.day) {
    calledOn = g.sim.day;
    beep(784, 659);
  }
  box.hidden = !show;
  if (!show) return;
  const { subject, exam } = g.sim.plan;
  set('classT', g.sim.toEnrol ? 'Your first class' : `${exam ? 'Exam: ' : ''}${subject.name}`);
  set(
    'classH',
    `${g.sim.toEnrol ? 'Choose your subjects first' : subject.by}. Come before ${balance.school.classUntilHour}:00`,
  );
}
let calledOn = 0; // the day of the last bell
$('classCall').onclick = e => {
  const b = e.target.closest('[data-class]');
  if (!b) return;
  if (b.dataset.class === 'skip') g.sim.skipClass();
  else {
    // Leave what you are doing, but not work that somebody pays you for.
    if (!g.sim.s.queue.some(a => ['shift', 'site', 'pitchnight', 'techevent'].includes(a.id)))
      for (const a of [...g.sim.s.queue]) g.sim.cancel(a.k);
    doAct('class');
  }
  drawPanels();
};
// The hour of your shift has come. The clock waits until you say if you go, see advance.
function drawJobCall(set) {
  const box = $('jobCall'),
    { sim } = g,
    show = g.started && sim.shiftCalls && !sim.s.ringing && !g.modalOpen;
  if (show && box.hidden) beep(880, 1175, 880);
  box.hidden = !show;
  if (!show) return;
  const { name, firm, from, to, pay } = sim.job,
    a = sim.s.queue[0],
    late = sim.minuteOfDay >= from * 60;
  set('jobT', `Time for work: ${name}`);
  set(
    'jobH',
    `${firm}, ${from}:00 to ${to}:00, ${usd(pay)}. ${late ? `They are waiting. Be there before ${from + 1}:00.` : ''}${a?.on && ACTIONS[a.id] ? ` You stop ${ACTIONS[a.id].verb.toLowerCase()}.` : ''}`,
  );
}
$('jobCall').onclick = e => {
  const b = e.target.closest('[data-job]');
  if (!b) return;
  if (b.dataset.job === 'skip') g.sim.skipShift();
  else {
    for (const a of [...g.sim.s.queue]) g.sim.cancel(a.k);
    doAct('shift', g.sim.shiftTarget);
  }
  drawPanels();
};
// The button that takes you to your desk and back to the room.
function drawView() {
  const live = !!g.world.closeUp?.live,
    b = $('view-desk');
  document.body.classList.toggle('at-desk', live && !g.modalOpen);
  b.hidden = !(live || atSetup()) || !!g.modalOpen;
  const a = g.sim.s.queue[0];
  $('view-lap').hidden =
    !(a?.on && ACTIONS[a.id]?.at === 'desk' && (!g.world.inside || g.world.inside === 'office')) || !!g.modalOpen;
  if (b.dataset.live !== String(live)) {
    b.dataset.live = live;
    b.textContent = live ? 'See the whole room' : 'Back to my desk';
  }
}
$('view-lap').onclick = () => g.follow(`laptop:${g.sim.laptopWork === 'fix' ? 'bugs' : 'code'}`);
$('view-desk').onclick = () => {
  const live = !!g.world.closeUp?.live;
  if (atSetup()) {
    g.settings.deskView = !live;
    store.set(SET, g.settings);
  }
  if (live) g.world.endCloseUp();
  else goToDesk();
};
function drawBubble() {
  const a = g.sim.s.queue[0],
    b = $('bubble'),
    e = g.world.people.get('founder');
  if (!a?.on || g.modalOpen || g.world.closeUp) {
    b.hidden = true;
    return;
  }
  b.hidden = false;
  b.firstElementChild.textContent = a.id === 'collapse' ? 'Out cold' : ACTIONS[a.id].verb;
  const w = ACTIONS[a.id]?.work,
    tot =
      a.id === 'collapse'
        ? 480
        : a.id === 'pitch' || a.id === 'meet'
          ? balance.investors.minutes
          : a.length || balance.careActions[a.id]?.minutes;
  b.lastElementChild.hidden = w || a.id === 'sleep';
  if (tot) b.lastElementChild.firstElementChild.style.width = Math.min(100, (a.m / tot) * 100) + '%';
  const [x, y] = g.world.screen(
    new THREE.Vector3(e.g.position.x, a.id === 'sleep' || a.id === 'collapse' ? 1.2 : w ? 1.75 : 2.05, e.g.position.z),
  );
  b.style.transform = `translate(calc(${x}px - 50%),calc(${y}px - 100%))`;
}

// Name tags over the places in town. Clicking one opens its menu.
$('labels').innerHTML =
  Object.entries(PLACES)
    .map(([id, p]) => `<button data-place="${id}" hidden>${p.label}</button>`)
    .join('') +
  Object.values(CUSTOMERS)
    .map(c => `<button class="person" data-npc="${c.npc}" hidden>${c.name}</button>`)
    .join('');
$('labels').onclick = e => {
  const b = e.target.closest('button'),
    r = b?.getBoundingClientRect();
  if (b?.dataset.npc) openMenu({ type: 'npc', npc: b.dataset.npc }, r.right, r.top);
  else if (b) goto(b.dataset.place);
};
function goto(id) {
  const b = document.querySelector(`#labels [data-place="${id}"]`).getBoundingClientRect(),
    on = b.width && b.left > 0 && b.right < innerWidth;
  openMenu({ type: id }, on ? b.right : innerWidth / 2 - 125, on ? b.top : innerHeight / 3);
}
function drawLabels() {
  const v = new THREE.Vector3();
  for (const b of $('labels').children) {
    const n = b.dataset.npc,
      p = n ? g.world.people.get(n)?.g.position : g.world.items[b.dataset.place];
    if (!p || g.world.inside || g.world.high) {
      b.hidden = true;
      continue;
    }
    v.set(p.x, n ? 2 : p.top + 0.5, p.z);
    const [x, y] = g.world.screen(v);
    const off =
      g.modalOpen ||
      g.world.closeUp ||
      g.world.inside ||
      x < 20 ||
      y < 60 ||
      x > innerWidth - 20 ||
      y > innerHeight - 20;
    b.hidden = !!off;
    if (!off) b.style.transform = `translate(calc(${x}px - 50%),calc(${y}px - 100%))`;
  }
}
const keys = new Set(),
  MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (MOVE.includes(k) && !e.target.matches?.('input, textarea') && !e.ctrlKey && !e.metaKey) {
    keys.add(k);
    closeMenu();
  }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

/* ---- the loop ---- */
let last = performance.now(),
  panelT = 0,
  saveT = 0,
  frames = 0,
  skipped = 0,
  slowT = 0;
// Things that come by themselves (a surprise, a call, news, a notification) leave you time to play in between.
// They also wait while you are in class, at work or asleep.
const BREATH = 15; // seconds of play
let rest = BREATH;
const calm = () => {
  const a = g.sim.s.queue[0];
  return rest >= BREATH && !(a?.on && ['class', 'shift', 'sleep', 'collapse'].includes(a.id));
};
function comes(v) {
  rest = 0;
  open(v);
}
function advance(dt) {
  if (ending && !g.modalOpen) {
    const e = ending;
    ending = null;
    drawPanels();
    if (e === 'win') {
      confetti();
      beep(523, 659, 784, 1047, 1319);
    }
    return open(e);
  }
  const s = g.sim.s,
    watching = inLivePage(),
    atLaptop = g.modalOpen === 'laptop' || watching, // the clock goes on, and everything else waits until you close it
    running = g.started && (!g.modalOpen || atLaptop) && speed > 0 && !s.bust;
  if (running && !atLaptop) {
    rest += dt;
    if (morning) {
      morning = false;
      if (s.report && !s.reportSeen) {
        s.reportSeen = true;
        drawPanels();
        if (s.report.book) return open('report');
      }
    }
    if (s.story.show) {
      s.story.show = false;
      confetti();
      return open('epilogue');
    }
    if (chapterNews && $('banner').hidden && g.sim.chapter && !s.feesDue && !s.ringing && !s.call) {
      chapterNews = false;
      beep(392, 523, 659);
      banner(`Chapter ${s.story.chapter + 1}: ${g.sim.chapter.title}`, g.sim.chapter.line);
    }
    if (g.sim.firstNightNow && calm() && !g.world.inside && atHome()) {
      rest = 0;
      return firstNight();
    }
    if (s.study.night?.trouble && s.queue[0]?.on && s.queue[0].id === 'watch') return g.follow('train:plan');
    if (s.offers.after) {
      if (g.world.inside) g.world.leave();
      rest = 0;
      return lastEvening();
    }
    if (s.moment && calm()) return comes('moment');
    if (g.mini) return open('game');
    if (g.sim.classCard) return open('lecture');
    if (s.call || (s.ringing && calm())) {
      g.ui = { app: s.call ? 'call' : 'ring', person: '' };
      if (!s.call) beep(880, 0, 880);
      return comes('phone');
    }
    if (s.pitch) return open('pitchnight');
    if (s.visit) return open('techevent');
    if (s.live && !g.world.inside) return open('live');
    if (s.raise?.meet) return open('vcmeet');
    if (s.interview) return open('interview');
    if (s.talk) {
      faceCustomer();
      return open('talk');
    }
    if (s.raiser.party && calm()) return comes('raised');
    if (s.news.length && calm()) return comes('news');
    if (s.pendingEvent && $('banner').hidden && calm()) return comes('event');
    if (g.ready) return open('ready');
    schoolEnds();
    if (launchNews) {
      launchNews = false;
      return open('launch');
    }
  }
  if (running) {
    const a = s.queue[0],
      e = g.world.people.get('founder');
    if (a && !a.on && !e.then) {
      const want = placeOf(a);
      if (g.world.inside && g.world.inside !== want) walkOut();
      else if (want && !g.world.inside) {
        g.world.expect(want, g.sim.minuteOfDay / 60, g.sim.weekday > 4, s.workplace);
        g.world.walk('founder', g.world.items[want].spot, () => goInside(want));
      } else {
        const it = itemOf(a);
        if (!it) return g.sim.finish();
        if (toPerson(a)) g.world.hold(a.target);
        g.world.walk('founder', it.spot, () => {
          const q = s.queue[0];
          if (!q) return;
          g.sim.begin();
          if (s.queue[0]?.on) settle(s.queue[0]);
        });
      }
    }
    const fast = a?.on && (a.id === 'sleep' || a.id === 'collapse');
    if (!tipWaits() && !g.sim.shiftCalls && !nightHolds())
      g.sim.step(
        dt *
          balance.time.gameMinutesPerRealSecond *
          (watching ? 1 : fast ? Math.max(speed, 14) : a?.on ? speed * balance.time.busySpeedUp : speed),
      );
    // e.then: they arrive in this very moment. Changing the pose now would stop them for good.
    if (!s.queue.length && !e.path.length && !e.then) {
      e.pose = performance.now() < partyUntil ? 'cheer' : g.sim.mood < 25 ? 'sad' : 'idle';
    }
    e.p && g.world.ring.material.color.set(g.sim.mood > 55 ? 0x49c46b : g.sim.mood > 30 ? 0xffc83d : 0xe5533d);
    syncStaff();
  }
  g.world.moveAll(
    dt,
    running ? Math.min(speed, 4) : INTRO.includes(g.modalOpen) || TALKS.includes(g.modalOpen) ? 1 : 0,
  );
}
function frame(now) {
  requestAnimationFrame(frame);
  if (g.settings.low && now - last < 30) return; // about 30 pictures a second is enough on a small laptop
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  g.play?.(dt); // a small game in a window, such as darts
  if (g.world.show) {
    // A game that breaks, such as pool, closes. It must never stop the rest.
    try {
      g.world.show.tick(dt);
    } catch (e) {
      console.error(e);
      close();
      g.sim.poolBroke();
      toast('Something went wrong in this game, so it closed. You have your money back.', 8000);
    }
    if (g.modalOpen === 'table' && g.started) {
      g.sim.playTick(dt, balance.play.minutes[g.sim.s.match ? 'pool' : 'phonePool']);
      if ((panelT += dt) > 0.2) {
        drawSecretary(panelT);
        panelT = 0;
      }
    }
    return g.world.render();
  }
  advance(dt);
  liveTick();
  guide();
  if (keys.size && !g.modalOpen)
    g.world.slide(
      ((keys.has('a') || keys.has('arrowleft')) - (keys.has('d') || keys.has('arrowright'))) * 14,
      ((keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown'))) * 14,
    );
  // Behind the phone and other windows nothing moves. A small laptop has more power for the window this way.
  const draw = !COVERED.includes(g.modalOpen) || ++skipped % 4 === 0;
  g.world.aim(Math.min(1, dt * 5));
  g.world.setHour(INTRO.includes(g.modalOpen) ? EVENING : g.sim.minuteOfDay / 60);
  g.world.live(dt, onScreens(), g.sim.s.machines);
  if (draw) g.world.render();
  drawSetup();
  drawView();
  drawBubble();
  drawLabels();
  if ((panelT += dt) > 0.2) {
    drawPanels();
    const free = g.started && !g.modalOpen && speed > 0 && $('menu').hidden && $('banner').hidden;
    drawAlert(panelT, free && calm() && $('hint').hidden);
    tips(panelT, free && $('alert').hidden);
    drawSecretary(panelT);
    drawTodo(canChoose());
    livePageTick();
    const { shell, town } = g.world,
      wait = shell?.userData.wait?.() || (town.group.visible && town.wait()) || '';
    $('wait').textContent = wait;
    $('wait').hidden = !wait;
    g.sim.s.bossHere = g.world.inside === 'office';
    panelT = 0;
    tune();
  }
  if ((saveT += dt) > 5) {
    saveT = 0;
    save();
  }
  // First visit on a slow machine: drop to low graphics without being asked.
  if (g.settings.low === null && !document.hidden) {
    frames++;
    slowT += dt;
    if (slowT > 4) {
      g.settings.low = frames / slowT < 28;
      store.set(SET, g.settings);
      if (g.settings.low) {
        makeWorld();
        toast('Switched to low graphics to keep things smooth');
      }
    }
  }
}
// Nothing is asked of you, and you are not busy with something long.
const canChoose = () => {
  const { feesDue, feesCall, queue } = g.sim.s,
    a = queue[0];
  return (
    g.started &&
    !g.modalOpen &&
    !feesDue &&
    !feesCall &&
    !g.sim.shiftCalls &&
    (innerWidth > 760 || ($('classCall').hidden && $('hint').hidden)) && // on a phone they share one place
    queue.length < 4 &&
    !(a?.on && ['class', 'shift', 'sleep', 'collapse'].includes(a.id))
  );
};
// What the screens on your desk can show.
const onScreens = () => {
  const s = g.sim.s,
    p = s.queue[0]?.on && s.queue[0].id === 'project' && g.sim.project;
  return {
    name: s.name,
    users: s.users,
    days: s.history.slice(-14).map(h => h[1]),
    project: p ? { name: p.on, part: g.sim.projectPart } : null,
  };
};
function save() {
  if (!g.started || g.sim.s.bust) return;
  g.sim.s.savedAt = Date.now();
  const ok = store.set(KEY, g.sim.s),
    el = $('saved');
  if (g.saveOk && !ok)
    toast('This browser is not letting the game save. Your progress will be lost when you close it.', 9000);
  g.saveOk = ok;
  el.textContent = ok ? 'Saved' : 'Not saving';
  el.classList.toggle('neg', !ok);
  if (ok) sync();
}
document.addEventListener('visibilitychange', () => {
  document.hidden && save();
  tune();
});
addEventListener('pagehide', save);
// Two open tabs would overwrite each other, so the one that started playing last wins.
addEventListener('storage', e => {
  if (e.key === KEY && e.newValue && g.started) {
    g.started = false;
    open('elsewhere');
  }
});
function newGame(saved) {
  try {
    g.sim = new Sim(balance, saved);
  } catch (e) {
    if (!saved) throw e;
    console.error(e);
    setAside();
    return newGame();
  }
  if (!saved)
    g.sim.s.look = {
      shirt: SHIRTS[0],
      skin: SKINS[2],
      hair: HAIRS[0],
      trousers: 0x34405c,
      hairStyle: 'short',
      top: 'hoodie',
    };
  morning = launchNews = classOver = false;
  g.ready = null;
  ending = null;
  queueKey = 'x';
  wire();
  g.world ? rebuild() : makeWorld();
  setSpeed(1);
  drawPanels();
  g.started = false;
  $('saved').textContent = '';
  seen = null;
  g.ui = { app: '', person: '' };
  g.mini = null;
  open('title');
}
function resume() {
  g.started = true;
  g.dark = false;
  g.world.setPower(true, true);
  g.world.shine(null);
  g.world.setFrame(null);
  g.world.stand(g.world.people.get('founder'));
  newTips();
  newAlerts();
  newTodo();
  close();
  g.sim.s.playing = 0;
  if (g.sim.s.match) {
    g.sim.s.match = null;
    toast('You left the pool table in the middle of a game. The money stayed there.', 6000);
  }
  save();
}
// The opening is over, and the first morning starts. you: what you told your family.
function beginGame(you) {
  g.sim.meetFamily(you);
  g.world.setCampus(campusLook());
  fresh = false;
  seen = null;
  chapterNews = true;
  resume();
  fade();
  banner(WEEK[0], 'Day 1. The sun is up, and so are you.');
}
const cheer = () => {
  confetti();
  beep(523, 659, 784, 1047);
};
Object.assign(g, {
  open,
  close,
  save,
  newGame,
  toast,
  samePlace,
  cheer,
  confetti,
  beep,
  offStage,
  visitorLeaves: candidateLeaves,
  act: doAct,
  sitInClass,
  beginGame,
  goto,
  showMenu,
  showApp: id => CLICKS.app(id),
  follow(go) {
    const [name, ...rest] = go.split(':');
    CLICKS[name](rest.length ? rest.join(':') : undefined);
    g.sim.sawPage(go);
  },
}); // for the windows that have their own file
// If something breaks while you play, say so. Without this the game would just stand still.
let told = false;
addEventListener('error', e => {
  if (told || !g.started || !e.filename?.startsWith(location.origin)) return;
  told = true;
  toast('Something went wrong. If the game stands still, reload the page. Your last save is kept.', 12000);
});
function start() {
  takeBack();
  const s = load();
  if (!s && store.raw(KEY) !== null) setAside();
  newGame(s);
  $('loading').remove();
  requestAnimationFrame(frame);
  startOnline();
}
start();
window.game = {
  get sim() {
    return g.sim;
  },
  get world() {
    return g.world;
  },
  get modalOpen() {
    return g.modalOpen;
  },
  offices: OFFICES,
  advance,
  drawPanels,
  open,
  close,
  setSpeed,
  nowPlaying,
  follow: go => g.follow(go),
}; // for testing
