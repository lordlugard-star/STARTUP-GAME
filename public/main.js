// Joins the rules (sim.js) to the 3D world (world.js), and runs the panels and buttons.
import * as THREE from 'three';
import { Sim, ACTIONS, WEEK, money as usd } from './sim.js';
import { OPENING, AFTER_OPENING, NEWS, IDEAS, CUSTOMERS, CIRCLES, INVESTORS, SOCIAL, QUESTIONS, WORDS, STEPS } from './story.js';
import { INTERIORS } from './interiors.js';
import { World, OFFICES, LABELS } from './world.js';
import { PLACES } from './town.js';

const $ = id => document.getElementById(id), KEY = 'garage-to-glory-save', SET = 'garage-to-glory-settings-2';
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Math.floor(n).toLocaleString('en');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
const SHIRTS = [0xe8492f, 0x13807b, 0xffc83d, 0x3b62c4, 0x8a4fbf, 0x2a2f3a], SKINS = [0x5c3a24, 0x8a5a34, 0xb97f50, 0xdba877, 0xf3cfab], HAIRS = [0x1d1512, 0x4a2c1a, 0xa8642a, 0xe0b95a, 0x9a9a9a];
const HAIRSTYLES = ['short', 'afro', 'locs', 'bun', 'bob', 'fade', 'hijab', 'none'];
const hex = c => '#' + c.toString(16).padStart(6, '0');
const NEEDS = { energy: ['Energy', 'bed'], food: ['Food', 'kitchen'], fun: ['Fun', 'arcade'], company: ['Company', 'phone'] };
const ROLE = { builder: ['Builder', 'builds the product'], tester: ['Tester', 'removes bugs'], promoter: ['Promoter', 'adds hype'] };
const POSE = { meal: 'eat', snack: 'eat', coffee: 'drink', play: 'game', call: 'talk', pitch: 'talk', sleep: 'sleep', lunch: 'eat', latte: 'drink', relax: 'sit', network: 'talk', meet: 'talk', chat: 'talk', study: 'type', home: 'talk', class: 'type', lesson: 'talk', site: 'game' };
const DAD = { shirt: 0x2f8f6b, trousers: 0x2a2f3a, skin: 0x5c3a24, hair: 0x9a9a9a, hairStyle: 'fade', beard: true, top: 'shirt', build: 'broad' };
const TALKS = ['scene', 'talk', 'interview']; // windows that leave the people visible above them
const nameOf = type => LABELS[type] || PLACES[type]?.label || '';

const balance = await (await fetch('balance.json')).json();
let settings = { low: null, sound: true, ...store.get(SET) }, sim, world, speed = 1, lastSpeed = 1, modalOpen = null, started = false, idle = 0, partyUntil = 0;

/* ---- sound: simple beeps ---- */
let ac; function beep(...notes) { if (!settings.sound || !ac) return; notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .17); }); }
addEventListener('pointerdown', () => { try { ac ||= new AudioContext(); } catch { } }, { once: true });

/* ---- world ---- */
function makeWorld() {
  const old = world, at = old?.people.get('founder')?.g.position.clone(); // keep place and view when graphics change
  if (world) { world.renderer.dispose(); const c = world.canvas.cloneNode(); world.canvas.replaceWith(c); }
  world = new World($('view'), !!settings.low);
  world.onclick = clicked; world.onhover = tip; world.onmove = closeMenu;
  rebuild();
  if (old) { world.yaw = old.yaw; world.pitch = old.pitch; world.zoom = old.zoom; if (at && !sim.s.queue[0]?.on) { const p = world.people.get('founder').g.position; p.x = at.x; p.z = at.z; } }
}
function rebuild() {
  for (const id of [...world.people.keys()]) world.removePerson(id);
  const s = sim.s; world.build(s.office, s.shop);
  const o = OFFICES[s.office]; world.addPerson('founder', s.look, { x: o.w * .5, z: o.d * .72 }); world.addNeighbours(); world.focus = null;
  world.near = null; if (s.scene != null && started) dadComes();
  const a = s.queue[0]; if (a?.on && a.id !== 'collapse') { const p = placeOf(a); if (p) goInside(p); settle(a); }
}
const goInside = id => { world.enter(id, sim.minuteOfDay / 60, sim.weekday > 4); fade(); };
const fade = () => $('stage').animate([{ opacity: .15 }, { opacity: 1 }], 350);
// Which building an action happens in, or null for outside and your own room.
function placeOf(a) {
  if (a.target === 'me') return world.inside; if (a.id === 'enter') return a.target;
  if (String(a.target).startsWith('in:')) return a.target.split(':')[1];
  const at = ACTIONS[a.id]?.at; return INTERIORS[at] ? at : null;
}
function walkOut(then) { world.walk('founder', world.exit, () => { world.leave(); fade(); then?.(); }); }
let block = null; // what you carry at the chantier
const face = (a, b) => { a.turn = Math.atan2(b.g.position.x - a.g.position.x, b.g.position.z - a.g.position.z); };
function dadComes() { visitor('dad', DAD); }
// Somebody comes to stand in front of you and talk.
function visitor(id, look) {
  if (world.people.has(id)) return;
  const f = world.people.get('founder'); world.stand(f); f.path = []; f.then = null; const p = f.g.position, d = world.addPerson(id, look, { x: p.x - 1.25, z: p.z + .5 }); f.pose = 'idle';
  d.pose = 'talk'; face(d, f); face(f, d); world.near = { x: p.x - .6, z: p.z + .2 };
}
function candidateLeaves() { world.near = null; if (world.people.has('cand')) world.removePerson('cand'); }
function dadLeaves() { world.near = null; if (world.people.has('dad')) world.walk('dad', { x: 5, z: 11.7 }, () => world.removePerson('dad')); }
// Founder and customer stand face to face while you choose your words.
function faceCustomer() {
  const id = CUSTOMERS[sim.s.talk.who].npc, it = world.besideOf(id); if (!it) return;
  world.hold(id); world.use('founder', it, 'talk'); world.faceEach(id); world.near = { x: (it.x + it.spot.x) / 2, z: (it.z + it.spot.z) / 2 };
}
const toPerson = a => ACTIONS[a.id]?.at === 'npc';
function itemOf(a) {
  const p = world.people.get('founder').g.position;
  if (a.target === 'me' || a.id === 'enter') return { x: p.x, z: p.z + 1, top: 1.8, spot: p.clone() }; // right here, on your phone
  const at = ACTIONS[a.id].at; return toPerson(a) ? world.besideOf(a.target) : world.items[at + ':' + a.id] || world.items[at];
}
function settle(a) {
  const it = itemOf(a); if (!it) return; if (a.id === 'chat') { world.hold(a.target); world.faceEach(a.target); } world.use('founder', it, ACTIONS[a.id].work ? 'type' : POSE[a.id] || 'idle'); 
  const f = world.people.get('founder'), k = a.k; if (a.id === 'site') f.g.add(block ||= world.block());
  if ((a.id === 'lunch' || a.id === 'latte') && world.inside) { world.seatedPose(f, 'idle'); world.serve(a.id === 'lunch' ? 'pizza' : 'mug', () => { if (sim.s.queue[0]?.k === k && f.seat) world.seatedPose(f, POSE[a.id]); }); }
}
function wire() {
  sim.on = (k, v) => {
    const f = world.people.get('founder');
    if (k === 'stop') { block?.removeFromParent(); world.stand(f); f.path = []; f.then = null; f.pose = 'idle'; world.hold(null); }
    if (k === 'toast') toast(v);
    if (k === 'message') { beep(880, 1175); toast(`${sim.nameOf(v.who)}: ${v.text}`, 7000); }
    if (k === 'hello') { const e = world.people.get(v); if (e?.staff) toast(`${e.name}: ${e.staff.say[Math.floor(Math.random() * e.staff.say.length)]}`, 7000); }
    if (k === 'hundred') { confetti(); beep(523, 659, 784, 1047); toast('Your first 100 people!', 6000); }
    if (k === 'idea') { beep(587, 784, 988); toast(`You noticed a problem. New idea: ${v.name}`, 6000); }
    if (k === 'paid') beep(659, 880);
    if (k === 'panel' && !['none', 'talk'].includes(v)) open(v);
    if (k === 'level') { partyUntil = performance.now() + 2500; confetti(); beep(523, 659, 784, 1047); toast(sim.s.level === 1 ? 'Your product is live!' : `Product level ${v.level}: ${v.name}`); if (sim.s.level === 1) launchNews = true; }
    if (k === 'collapse') { world.stand(f); f.path = []; f.pose = 'sleep'; f.g.position.y = .05; beep(220, 165); toast(`You collapsed. 8 hours and ${usd(balance.needs.collapse.cost)} lost.`, 5000); }
    if (k === 'deal') { confetti(); beep(523, 784, 1047); toast(`${v.name} said yes: ${usd(v.cash)} for ${v.ownershipGiven}% of the company`, 6000); }
    if (k === 'staff') syncStaff(true);
    if (k === 'shop' || k === 'office') { if (k === 'office' || !world.inside) rebuild(); beep(659, 880); }
    if (k === 'morning') morning = true;
    if (k === 'win') ending = 'win';
    if (k === 'bust') { store.del(KEY); ending = 'bust'; }
  };
}
let morning = false, launchNews = false, ending = null;

function syncStaff() {
  if (world.inside) return;
  const s = sim.s, h = sim.minuteOfDay / 60, working = h >= 9 && h < 17, door = { x: -5, z: 11.8 };
  for (const id of [...world.people.keys()]) if (!['founder', 'dad', 'cand'].includes(id) && !world.people.get(id).npc && !world.people.get(id).staff && !s.staff.some(p => p.id === id)) world.removePerson(id);
  s.staff.forEach((p, i) => {
    const e = world.people.get(p.id), desk = world.staffDesks[i];
    if (working && !e) { const n = world.addPerson(p.id, lookOf(p.seed), door); world.walk(p.id, desk.spot, () => world.use(p.id, desk, 'type')); n.leaving = false; }
    else if (working && e.leaving) { e.leaving = false; world.walk(p.id, desk.spot, () => world.use(p.id, desk, 'type')); }
    else if (!working && e && !e.leaving) { e.leaving = true; world.walk(p.id, door, () => world.removePerson(p.id)); }
  });
}
const pickBy = (a, n) => a[n % a.length];
const lookOf = n => ({ shirt: pickBy(SHIRTS, n), skin: pickBy(SKINS, n >> 3), hair: pickBy(HAIRS, n >> 5), hairStyle: pickBy(HAIRSTYLES.slice(0, 7), n >> 2), top: pickBy(['tee', 'hoodie', 'shirt', 'jumper'], n >> 4), glasses: n % 3 ? undefined : 0x22303a, trousers: pickBy([0x34405c, 0x4b3b32, 0x5b6b74], n >> 7) });

/* ---- clicking ---- */
function tip(type, x, y, npc) { const t = $('tip'); t.hidden = !type || !$('menu').hidden; if (type) { t.textContent = npc ? titleOf(npc) : nameOf(type); t.style.transform = `translate(${Math.min(x + 14, innerWidth - 110)}px,${y + 14}px)`; } }
function clicked(hit, x, y) {
  if (!$('menu').hidden) { closeMenu(); if (!hit.type) return; }
  if (hit.type) return openMenu(hit, x, y);
  if (hit.floor && !sim.s.queue.length) { world.walk('founder', hit.floor); beep(440); }
}
const titleOf = id => { const e = world.people.get(id), c = CUSTOMERS[sim.customerOf(id)], job = e?.job || c?.job; return (e?.name || c?.name || '') + (job ? ', ' + job[0].toLowerCase() + job.slice(1) : ''); };
function closeMenu() { $('menu').hidden = true; if (!sim.s.talk && !sim.s.queue.some(toPerson)) world.hold(null); }
function openMenu(hit, x, y) {
  const m = $('menu'), sch = sim.s.school, hide = { study: !sch, lesson: !sch, fees: !sch || sch.paid, sell: !sim.customerOf(hit.npc) }, ids = Object.keys(ACTIONS).filter(a => ACTIONS[a].at === hit.type && !hide[a]);
  if (INTERIORS[hit.type] && world.inside !== hit.type) ids.push('enter'); $('tip').hidden = true;
  m.innerHTML = `<h3>${hit.npc ? esc(titleOf(hit.npc)) : world.inside && hit.type === 'door' ? 'Way out' : nameOf(hit.type)}</h3>` + ids.map(id => { const w = sim.why(id, hit.npc); return `<button data-act="${id}" data-target="${hit.npc || (id === 'enter' ? hit.type : '')}" ${w ? 'disabled' : ''}>${ACTIONS[id].label}<small>${w || sim.note(id)}</small></button>`; }).join('');
  m.hidden = false; const r = m.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x + 10)) + 'px'; m.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, y - 20)) + 'px';
  const foot = hit.foot || world.targets.find(t => t.userData.type === hit.type)?.userData.foot; if (foot) world.showGlow(foot); if (hit.npc && !sim.s.queue.length) world.hold(hit.npc); beep(587);
}
$('menu').onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; doAct(b.dataset.act, b.dataset.target); };
function doAct(id, target) {
  closeMenu(); if (id === 'outside' && world.inside) { sim.s.did.outside = 1; for (const a of [...sim.s.queue]) sim.cancel(a.k); return walkOut(); }
  const w = sim.enqueue(id, target); if (w) toast(w); else { beep(523, 659); if (!speed) setSpeed(lastSpeed || 1); } drawQueue(); }
$('queue').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { sim.cancel(+b.dataset.k); drawQueue(); } };
$('needs').innerHTML = Object.entries(NEEDS).map(([k, [l, at]]) => `<div class="need" id="n-${k}"><button data-at="${at}" aria-label="${l}: show me how to refill it">${l}<div class="bar"><i></i></div></button></div>`).join('');
$('needs').onclick = e => { const b = e.target.closest('[data-at]'); if (b) { const at = b.dataset.at, it = world.items[at], [x, y] = it ? world.screen(new THREE.Vector3(it.x, it.top, it.z)) : [innerWidth / 2 - 125, innerHeight / 3]; openMenu({ type: at }, x, y); } };

/* ---- speed ---- */
function setSpeed(v) { if (v) lastSpeed = v; speed = v; document.querySelectorAll('[data-speed]').forEach(b => { b.classList.toggle('on', +b.dataset.speed === v); b.setAttribute('aria-pressed', +b.dataset.speed === v); }); }
document.querySelector('.speeds').onclick = e => { const b = e.target.closest('[data-speed]'); if (b) setSpeed(+b.dataset.speed); };
document.querySelector('.menu').onclick = e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); };
addEventListener('keydown', e => {
  if (e.target.matches?.('input')) return;
  if (e.key === 'Escape') { closeMenu(); if (['shop', 'team', 'office', 'help', 'town', 'ideas', 'phone'].includes(modalOpen)) close(); }
  if (modalOpen || e.target.matches?.('button') && e.key === ' ') return;
  if (e.key === ' ') { e.preventDefault(); setSpeed(speed ? 0 : lastSpeed); }
  if (e.key === '1') setSpeed(1); if (e.key === '2') setSpeed(3); if (e.key === '3') setSpeed(8);
});

/* ---- messages ---- */
function toast(t, ms = 3200) { const d = document.createElement('div'); d.textContent = t; $('toasts').append(d); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), ms); }
function confetti() { for (let i = 0; i < 40; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${Math.random() * 100}vw;background:${hex(SHIRTS[i % 5])};animation-delay:${Math.random() * .7}s`; document.body.append(b); setTimeout(() => b.remove(), 3500); } }

/* ---- windows ---- */
const effectText = f => { const L = { cash: 'cash', bugs: 'bugs', hype: 'hype', buildPoints: 'build points', usersPercent: '% users', energy: 'Energy', food: 'Food', fun: 'Fun', company: 'Company' }; return Object.entries(f).map(([k, v]) => k === 'cash' ? (v > 0 ? '+' : '') + usd(v) : k === 'usersPercent' ? `${v}% users` : `${v > 0 ? '+' : ''}${v} ${L[k]}`).join(', ') || 'Nothing changes'; };
const row = (title, sub, act, label, why, cls = 'go') => `<div class="item"><div><b>${title}</b><small>${sub}</small></div><button class="${cls}" data-do="${act}" ${why ? 'disabled' : ''}>${why || label}</button></div>`;
const SHOP_TEXT = { goodBed: 'You rest faster', goodDesk: 'You work 15% faster', coffeeMachine: 'Coffee is free and stronger', bigArcade: 'Playing gives more Fun' };
const swatches = (k, list) => `<div class="sw" role="group">${list.map(c => `<button type="button" data-look="${k}:${c}" style="background:${hex(c)}" aria-label="${k} colour" aria-pressed="${sim.s.look[k] === c}"></button>`).join('')}</div>`;
const ago = t => { const m = Math.floor((Date.now() - t) / 60000), say = (n, w) => `${n} ${w}${n > 1 ? 's' : ''} ago`; return !t ? 'earlier' : m < 1 ? 'just now' : m < 60 ? say(m, 'minute') : m < 1440 ? say(Math.floor(m / 60), 'hour') : say(Math.floor(m / 1440), 'day'); };
const VIEWS = {
  welcome: () => { const s = sim.s; return `<h2>Welcome back!</h2><p>${esc(s.name)} is waiting for you. Last saved ${ago(s.savedAt)}.</p>
    <div class="big"><div><small>Day</small><b>${sim.day}</b></div><div><small>Cash, FCFA</small><b class="${s.cash < 0 ? 'neg' : ''}">${num(s.cash)}</b></div><div><small>Users</small><b>${num(s.users)}</b></div></div><div class="foot"><button class="quiet" data-do="restart">New game</button><button class="go" data-do="continue">Continue</button></div>`; },
  elsewhere: () => `<h2>Playing in another tab</h2><p>This game is open somewhere else in this browser, so this one stopped to protect your progress.</p><div class="foot"><button class="go" data-do="here">Play here instead</button></div>`,
  start: () => `<h2>Issa Startup</h2><p>You are a student. Your marks are low, your parents are worried, and you want to build a startup from your small room. Building is easy. Sales is hard.</p>
    <h3><label for="nm">Name your startup</label></h3><input type="text" id="nm" maxlength="24" autocomplete="off" placeholder="My startup" value="${esc(sim.s.name === 'My startup' ? '' : sim.s.name)}">
    <h3>Shirt</h3>${swatches('shirt', SHIRTS)}<h3>Skin</h3>${swatches('skin', SKINS)}<h3>Hair</h3>${swatches('hair', HAIRS)}
    <div class="styles">${HAIRSTYLES.map(h => `<button type="button" data-look="hairStyle:${h}" aria-pressed="${sim.s.look.hairStyle === h}">${h === 'none' ? 'Bald' : h[0].toUpperCase() + h.slice(1)}</button>`).join('')}</div>
    <div class="foot">${load() ? '<button class="quiet" data-do="back">Back to my saved game</button>' : ''}<button class="go" data-do="begin">Start playing</button></div>`,
  scene: () => { const s = sim.s, o = OPENING[s.scene];
    if (!o) return `<h2>Dad</h2><p class="says">${esc(OPENING.at(-1).choices[s.answer || 0].reply)}</p><p>${esc(AFTER_OPENING)}</p><div class="foot"><button class="go" data-do="scene">Start my day</button></div>`;
    return `<h2>${esc(o.who)}</h2><p class="says">${esc(o.text)}</p>${o.choices ? o.choices.map((c, i) => `<button class="choice" data-do="scene:${i}">${esc(c.label)}</button>`).join('') : `<div class="foot"><button class="go" data-do="scene">${esc(o.next)}</button></div>`}`; },
  phone: () => phoneView(),
  interview: () => { const v = sim.s.interview, c = sim.s.candidates[v.i], left = balance.staff.questionsPerInterview - c.asked.length, last = v.last && QUESTIONS[v.last], ok = last && sim.answer(c, v.last), full = sim.whyHire();
    return `<div class="who"><h2>${esc(c.name)}</h2><small>Wants to be your ${ROLE[c.role][0].toLowerCase()}. ${usd(c.pay)} a day.</small></div>
    ${last ? `<p class="mine">You: ${esc(last.ask)}</p><p class="says">${esc(ok ? last.good : last.bad)}</p>` : '<p class="says">Good day. Thank you for seeing me.</p>'}
    ${c.asked.length ? `<p class="notes">${c.asked.map(q => `<b class="${sim.answer(c, q) ? 'yes' : 'nope'}">${esc(QUESTIONS[q].learn[sim.answer(c, q) ? 0 : 1])}</b>`).join('')}</p>` : ''}
    ${left > 0 ? `<p>You have time for ${left} question${left > 1 ? 's' : ''}.</p>` + Object.entries(QUESTIONS).filter(([q]) => !c.asked.includes(q)).map(([q, x]) => `<button class="choice" data-do="ask:${q}">${esc(x.ask)}</button>`).join('') : ''}
    <div class="foot"><button class="quiet" data-do="endinterview">Say no</button><button class="go" data-do="hire:${v.i}" ${full ? 'disabled' : ''}>${full || 'Hire for ' + usd(c.pay) + ' a day'}</button></div>`; },
  news: () => { const n = sim.s.news[0], x = NEWS[n.id], S = balance.school, fill = { grade: n.grade, pass: S.passGrade, money: usd(n.money || 0), fine: usd(S.lateFine), rent: usd(balance.offices.garage.rentPerDay) };
    if (n.id === 'notice') return `<h2>${esc(x.title)}</h2><p>School office: “${esc(n.text)}”</p><p class="says">${esc(sim.nameOf(n.who))}: ${esc(n.reply)}</p><p>They trust you less now. Go to class, study at your desk or ask Mr Ndi for help.</p><div class="foot"><button class="go" data-do="news">Okay</button></div>`;
    return `<h2>${esc(x.title)}</h2><p>${esc(x.text.replace(/\{(\w+)\}/g, (_, k) => fill[k]))}</p><div class="foot"><button class="go" data-do="news">Okay</button></div>`; },
  ideas: () => { const s = sim.s, hard = ['', 'easy', 'medium', 'hard'];
    return `<h2>What will you build?</h2><p>Good ideas come from problems you have seen yourself.</p>${s.ideas.map(id => { const x = IDEAS[id]; return row(x.name, `${esc(x.problem)}<br>Pays: ${esc(x.buyers)}. ${usd(x.pays)} a sale. Build: ${hard[x.build]}. Sell: ${hard[x.sell]}.`, (s.idea && s.points > 0 ? 'pivot:' : 'pick:') + id, 'Build this', s.idea === id ? 'Building' : ''); }).join('')}
    ${Object.entries(IDEAS).filter(([id]) => !s.ideas.includes(id)).map(([, x]) => `<div class="item locked"><div><b>Not found yet</b><small>${esc(x.how)}</small></div></div>`).join('')}<div class="foot"><button class="quiet" data-do="close">Not now</button></div>`; },
  pivot: () => `<h2>Change your idea?</h2><p>You start building again from zero, lose your customers, and keep half of your users.</p><div class="foot"><button class="quiet" data-do="ideas">Keep ${esc(sim.idea.short)}</button><button class="go" data-do="pick:${pivotTo}">Yes, change to ${esc(IDEAS[pivotTo].short)}</button></div>`,
  talk: () => { const s = sim.s, t = s.talk, c = CUSTOMERS[t.who], say = ([tag, n], step) => esc(WORDS[STEPS[step]][tag][n].replace('{it}', sim.idea.short));
    const lines = [t.step ? `${pickBy(c[t.felt], t.step)}` : c.hello, t.result ? c[t.result] : t.step === 1 ? c.doubt[t.fit] : ''].filter(Boolean).join(' ');
    return `<div class="who"><h2>${esc(c.name)}</h2><small>${esc(c.job)}. ${esc(c.about)}</small></div><div class="row"><small>Interest</small><small>${t.result ? '' : 'Needs to reach the mark'}</small></div><div class="bar warm"><i style="width:${t.warm}%"></i><u style="left:${sim.sellNeed}%"></u></div>
    ${t.said ? `<p class="mine">You: ${say(t.said, t.step - 1)}</p>` : `<p class="cue">${esc(c.cue[t.mood])}</p>`}<p class="says">${esc(lines)}</p>
    ${t.result ? `<p>${t.result === 'yes' ? `<b>Sold!</b> +${usd(t.cash)}. ${t.users ? `${t.users} ${CIRCLES[c.circle].name.toLowerCase()} start using it.` : 'Everyone in this group already uses it.'}` : t.fit ? 'No sale today. Look at how they stand before you speak, and try again tomorrow.' : 'No sale. This person does not have the problem you are solving. Who does?'}</p><div class="foot"><button class="go" data-do="endtalk">${t.result === 'yes' ? 'Yes!' : 'Okay'}</button></div>`
      : t.options.map((o, i) => `<button class="choice" data-do="say:${i}">${say(o, t.step)}</button>`).join('')}`; },
  town: () => `<h2>Around town</h2><p>Your founder walks there by themselves. The clock keeps running, so plan your trips.</p>${[['school', 'Class, and where you pay the fees'], ['chantier', 'Hard work, cash the same day'], ['cafe', 'Lunch, and company while you eat'], ['park', 'Free fun and a rest'], ['hub', 'Meet founders, build hype'], ['bank', 'Pitch in person for better odds'], ['gear', 'Upgrades for your office'], ['agent', 'Move to a bigger office']].map(([id, t]) => row(PLACES[id].label, t, 'goto:' + id, 'Choose')).join('')}<h3>People you can sell to</h3>${Object.entries(CUSTOMERS).map(([id, c]) => row(c.name, `${c.job}. ${c.about}`, 'find:' + id, 'Find')).join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`,
  help: () => `<h2>How to play</h2><ul><li>Tap or click an object in the room, then pick what to do. You can line up four things.</li><li>Go to class from Monday to Friday, or your grade drops. You need 10 out of 20.</li><li>Do things around town to notice problems. Each problem is an idea you can build at your desk.</li><li>Your phone keeps your messages, contacts and the social app. Your first 100 users are people you know.</li><li>Building is quick. Then go out and sell. Look at how the person feels before you choose your words.</li><li>Keep Energy, Food, Fun and Company up. A happy founder works faster.</li><li>Rent, pay and server costs come out every midnight.</li><li>Three midnights in a row below zero and the startup is over.</li><li>Short of cash? Work at the chantier, or freelance at your desk.</li></ul>
    <h3>Looking around</h3><ul><li>Drag to turn. Scroll, or pinch with two fingers, to zoom. Two fingers, right-drag or W, A, S, D slides the view.</li><li>Tap the front door or open Town to go out. Click people to say hello.</li><li>Space pauses. Keys 1, 2 and 3 change the speed.</li></ul>
    <h3>Your progress</h3><p>${saveOk ? 'The game saves by itself every few seconds, on this device and in this browser. Clearing your browsing data erases it, and private windows do not keep it.' : 'This browser is not letting the game save. Try a normal window instead of a private one.'}</p>
    <h3>Settings</h3><div class="foot"><button class="quiet" data-do="low">Graphics: ${settings.low ? 'low (fastest)' : 'high'}</button><button class="quiet" data-do="sound">Sound: ${settings.sound ? 'on' : 'off'}</button><button class="quiet" data-do="restart">Start over</button></div><div class="foot"><button class="go" data-do="close">Back to the game</button></div>`,
  restart: () => `<h2>Start over?</h2><p>Starting a new startup replaces ${esc(sim.s.name)} for good.</p><div class="foot"><button class="quiet" data-do="${started ? 'close' : 'back'}">Keep ${esc(sim.s.name)}</button><button class="go" data-do="new">Yes, start over</button></div>`,
  shop: () => `<h2>Shop</h2><p>You have ${usd(sim.s.cash)}.</p>${Object.entries(balance.shop).map(([id, i]) => row(i.name, SHOP_TEXT[id] || esc(i.effect), 'buy:' + id, 'Buy for ' + usd(i.cost), sim.whyBuy(id))).join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`,
  office: () => `<h2>Office</h2><p>A bigger place fits more people and speeds up work. Check the rent first.</p>${Object.entries(balance.offices).map(([id, o]) => row(o.name, `${usd(o.rentPerDay)} rent a day, ${o.maxStaff} staff desk${o.maxStaff > 1 ? 's' : ''}, work speed ${o.workMultiplier}x`, 'move:' + id, 'Move for ' + usd(o.moveCost), sim.whyMove(id))).join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`,
  team: () => { const s = sim.s, w = sim.whyHire(); return `<h2>Team</h2><p>${s.staff.length} of ${sim.officeInfo.maxStaff} desks taken. Hiring costs ${usd(balance.staff.hireFee)}, then daily pay. New people start work tomorrow.</p>
    ${s.staff.length ? '<h3>Your people</h3>' + s.staff.map(p => row(`${p.name}, ${ROLE[p.role][0].toLowerCase()}`, `${usd(p.pay)} a day, skill ${p.skill}`, 'fire:' + p.id, 'Let go', '', 'quiet')).join('') : ''}
    <h3>Looking for work today</h3>${s.candidates.map((c, i) => row(`${c.name}, ${ROLE[c.role][0].toLowerCase()}`, `${ROLE[c.role][1]}, ${usd(c.pay)} a day`, 'interview:' + i, 'Interview', w)).join('') || '<p>Nobody left. Three new people tomorrow.</p>'}<div class="foot"><button class="go" data-do="close">Done</button></div>`; },
  report: () => { const r = sim.s.report, up = r.profit >= 0; return `<h2>Morning, day ${sim.day}</h2><p>${sim.s.debt ? `You owe money. ${balance.end.bustAfterDaysInDebt - sim.s.debt} more midnight${balance.end.bustAfterDaysInDebt - sim.s.debt > 1 ? 's' : ''} like this and it is over. Work at the chantier or freelance to get back above zero.` : sim.launched && sim.needsSale ? 'Your product is ready, but nobody is using it. Go out and sell it to someone.' : sim.launched ? (up ? 'The startup made money yesterday.' : 'The startup lost money yesterday. More users will fix that.') : 'No product yet, so no income yet.'}</p>
    <div class="big"><div><small>Cash, FCFA</small><b class="${r.cash < 0 ? 'neg' : ''}">${num(r.cash)}</b></div><div><small>Users</small><b>${num(r.users)}</b><small>${r.gained >= 0 ? '+' : ''}${num(r.gained)}</small></div><div><small>${up ? 'Profit' : 'Loss'}, FCFA</small><b class="${up ? '' : 'neg'}">${num(Math.abs(r.profit))}</b></div></div>
    <p><small>Income ${usd(r.income)}. Rent ${usd(r.rent)}, pay ${usd(r.pay)}, servers ${usd(r.servers)}.</small></p><div class="foot"><button class="go" data-do="close">Start the day</button></div>`; },
  event: () => { const e = balance.events.list.find(e => e.id === sim.s.pendingEvent); return `<h2>${esc(e.text)}</h2><p>What do you do?</p>${e.choices.map((c, i) => `<button class="choice" data-do="choose:${i}">${esc(c.label)}<small>${effectText(c.effect)}</small></button>`).join('')}`; },
  launch: () => sim.needsSale ? `<h2>It works!</h2><p>You built ${esc(sim.idea?.short || 'it')}. That was the easy part. Right now, nobody knows it exists.</p><ul><li>Go out and find someone who has this problem.</li><li>Look at how they feel, then choose your words.</li><li>After your first sale, people start telling each other.</li></ul><div class="foot"><button class="go" data-do="town">Who can I sell to?</button></div>` : `<h2>${esc(sim.s.name)} is live!</h2><p>New users now arrive every midnight, and each one pays a little every day.</p><ul><li>Promote at your desk to build hype. Hype brings users.</li><li>Fix bugs, because bugs drive users away.</li><li>Keep building. Better levels earn more from every user.</li></ul><div class="foot"><button class="go" data-do="close">Let's grow</button></div>`,
  win: () => { const s = sim.s; return `<h2>You made it, ${esc(s.name)}!</h2><p>From a small room to ${num(s.users)} users in ${s.winDay} days, and making money.</p><div class="big"><div><small>Score</small><b>${num(sim.score)}</b></div><div><small>Cash, FCFA</small><b>${num(s.cash)}</b></div><div><small>You own</small><b>${s.own}%</b></div></div><div class="foot"><button class="quiet" data-do="new">New startup</button><button class="go" data-do="close">Keep going</button></div>`; },
  bust: () => { const s = sim.s; return `<h2>Out of money</h2><p>${esc(s.name)} lasted ${sim.day - 1} days. Most first startups end here, so take another run at it.</p><div class="big"><div><small>Users</small><b>${num(s.users)}</b></div><div><small>Cash, FCFA</small><b class="neg">${num(s.cash)}</b></div><div><small>Product level</small><b>${s.level}</b></div></div><p>Tip: freelance early if cash dips under ${usd(10000)}, and move office only when income covers the rent.</p><div class="foot"><button class="go" data-do="new">Try again</button></div>`; },
};
/* ---- the phone in your pocket ---- */
let pivotTo = '', tab = 'messages', person = '';
const clockOf = t => `${WEEK[Math.floor(t / 1440) % 7].slice(0, 3)} ${String(Math.floor(t % 1440 / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const unread = () => sim.s.log.filter(m => !m.read).length;
function phoneView() {
  const s = sim.s, TABS = { messages: 'Messages', contacts: 'Contacts', social: SOCIAL.name, first: 'First 100' };
  const bubble = m => `<div class="msg"><b>${esc(sim.nameOf(m.who))}</b><small>${clockOf(m.t)}</small><p>${esc(m.text)}</p></div>`;
  const body = {
    messages: () => { const h = [...s.log].reverse().map(m => bubble(m).replace('class="msg"', `class="msg${m.read ? '' : ' new'}"`)).join('') || '<p>No messages yet. Messages from home, school and customers arrive here.</p>'; s.log.forEach(m => m.read = 1); return h; },
    contacts: () => {
      const all = sim.contacts, c = all.find(c => c.id === person);
      if (!c) return all.map(c => row(esc(c.name), esc(c.job), 'person:' + c.id, 'Open', '', 'quiet')).join('');
      const call = c.id === 'mum' || c.id === 'dad' ? 'home' : INVESTORS[c.id] || c.id === 'school' || c.id === 'teacher' ? '' : 'call', w = call && sim.why(call, 'me'), iw = c.circle && sim.whyInvite(c.circle);
      return `<button class="quiet" data-do="person:">All contacts</button><h3>${esc(c.name)}</h3><p>${esc(CUSTOMERS[c.id]?.about || c.job)}</p>${call ? row('Call', sim.note(call), 'dial:' + call, 'Call', w && 'Tomorrow') : ''}
      ${c.circle ? row('Ask for help', `Ask ${esc(c.name)} to show it to your ${CIRCLES[c.circle].name.toLowerCase()}`, 'invite:' + c.circle, 'Ask', iw) : ''}${s.log.filter(m => m.who === c.id).reverse().slice(0, 8).map(bubble).join('')}`; },
    social: () => { const why = sim.whyPost('story'); return `<p>${num(s.fans)} followers. One post a day. Changing what you post works better.</p>${Object.entries(SOCIAL.kinds).map(([k, [label]]) => `<button class="choice" data-do="post:${k}" ${sim.whyPost(k) ? 'disabled' : ''}>${label}<small>${sim.whyPost(k) || (s.lastPost === k ? 'Same as last time, so fewer people look' : 'Brings followers and hype')}</small></button>`).join('')}
      ${[...s.feed].reverse().map(p => `<div class="msg${p.who === 'me' ? ' own' : ''}"><b>${esc(p.who === 'me' ? s.name : p.who)}</b><small>${clockOf(p.t)}</small><p>${esc(p.text)}</p><small>${num(p.likes)} likes</small></div>`).join('')}`; },
    first: () => `<p>${s.hundred ? 'You did it. Your first 100 people know you by name.' : s.spread ? 'Strangers are coming now too. Bring everyone you know to reach 100.' : `Start with people you know. At ${balance.circles.spreadAt}, strangers start to come by themselves.`}</p><div class="bar warm"><i style="width:${Math.min(100, s.users)}%"></i><u style="left:${balance.circles.spreadAt}%"></u></div><p><b>${num(Math.min(100, s.users))} of 100 people</b></p>
      ${Object.entries(CIRCLES).map(([id, c]) => row(`${c.name}: ${s.people[id] || 0} of ${c.size}`, `Through ${esc(CUSTOMERS[c.lead].name)}. Selling in person brings the most.`, 'invite:' + id, 'Ask', sim.whyInvite(id))).join('')}`,
  }[tab]();
  return `<nav class="tabs">${Object.entries(TABS).map(([k, l]) => `<button data-do="tab:${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</nav><div class="screen">${body}</div><div class="foot"><button class="go" data-do="close">Put the phone away</button></div>`;
}
$('phone').onclick = () => { if (modalOpen || !started) return; tab = unread() ? 'messages' : tab; person = ''; open('phone'); };
function open(v) { modalOpen = v; if (v === 'scene') dadComes(); if (v === 'interview') { const c = sim.s.candidates[sim.s.interview.i]; visitor('cand', lookOf(c.seed)); } if (TALKS.includes(v)) $('toasts').innerHTML = ''; $('veil').className = TALKS.includes(v) ? 'low' : ''; $('modal').classList.toggle('phone', v === 'phone'); document.body.classList.toggle('talking', TALKS.includes(v)); closeMenu(); $('modal').innerHTML = VIEWS[v](); $('veil').hidden = false; $('modal').scrollTop = 0; $('modal').focus({ preventScroll: true }); }
function close() { modalOpen = null; document.body.classList.remove('talking'); $('veil').hidden = true; }
$('modal').onclick = e => {
  const L = e.target.closest('[data-look]');
  if (L) { const [k, c] = L.dataset.look.split(':'); sim.s.name = $('nm').value.trim() || 'My startup'; sim.s.look[k] = isNaN(c) ? c : +c; const y = $('modal').scrollTop; rebuild(); open('start'); $('modal').scrollTop = y; return; }
  const b = e.target.closest('[data-do]'); if (!b) return; const [d, arg] = b.dataset.do.split(':'); beep(523);
  if (d === 'close') close();
  if (d === 'tab') { tab = arg; person = ''; open('phone'); }
  if (d === 'person') { person = arg; open('phone'); }
  if (d === 'dial') { close(); doAct(arg, 'me'); }
  if (d === 'invite') { sim.invite(arg); const y = $('modal').scrollTop; open('phone'); $('modal').scrollTop = y; save(); }
  if (d === 'post') { sim.post(arg); open('phone'); save(); }
  if (d === 'interview') { sim.startInterview(+arg); open('interview'); }
  if (d === 'ask') { sim.ask(arg); open('interview'); save(); }
  if (d === 'endinterview') { sim.s.candidates.splice(sim.s.interview.i, 1); sim.s.interview = null; candidateLeaves(); open('team'); }
  if (d === 'town' || d === 'ideas') open(d);
  if (d === 'scene') { sim.sceneStep(arg); if (sim.s.scene == null) { dadLeaves(); close(); save(); } else open('scene'); }
  if (d === 'news') { sim.s.news.shift(); close(); }
  if (d === 'pivot') { pivotTo = arg; open('pivot'); }
  if (d === 'pick') { sim.chooseIdea(arg); close(); toast(`Next: build ${IDEAS[arg].short}`); }
  if (d === 'say') { sim.say(+arg); const t = sim.s.talk; if (t.result === 'yes') { confetti(); beep(523, 659, 784, 1047); } else if (t.felt === 'bad' || t.result) beep(294, 220); open('talk'); save(); }
  if (d === 'endtalk') { sim.endTalk(); world.near = null; world.hold(null); world.stand(world.people.get('founder')); close(); save(); }
  if (d === 'find') { close(); openMenu({ type: 'npc', npc: CUSTOMERS[arg].npc }, innerWidth / 2 - 125, innerHeight / 3); }
  if (d === 'begin') { sim.s.name = $('nm').value.trim() || 'My startup'; resume(); }
  if (d === 'continue' || d === 'here') { const s = load(); if (d === 'here' || s && s.savedAt !== sim.s.savedAt) newGame(s); if (modalOpen !== 'start') resume(); }
  if (d === 'back') newGame(load());
  if (d === 'goto') { close(); goto(arg); }
  if (d === 'buy') { sim.buy(arg); open('shop'); }
  if (d === 'move') { sim.move(arg); close(); toast(`Welcome to the ${balance.offices[arg].name.toLowerCase()}`); }
  if (d === 'hire') { const n = sim.s.candidates[arg].name; sim.hire(+arg); candidateLeaves(); open('team'); toast(`${n} starts tomorrow`); }
  if (d === 'fire') { sim.fire(+arg); open('team'); }
  if (d === 'choose') { sim.choose(+arg); close(); }
  if (d === 'sound') { settings.sound = !settings.sound; store.set(SET, settings); open('help'); }
  if (d === 'low') { settings.low = !settings.low; store.set(SET, settings); makeWorld(); open('help'); }
  if (d === 'restart') open('restart');
  if (d === 'new') { started = false; newGame(); } // the old save stays until Start playing
};

/* ---- goals ---- */
const GOALS = [
  ['Pay the late school fees', 'You are out of class until you do. The chantier pays the same day.', s => !s.school?.late, s => s.cash / (balance.school.fees + balance.school.lateFine)],
  ['Go to class', 'Tap School. Class is Monday to Friday, before 14:00.', s => !s.school || s.did.class],
  ['Choose what to build', 'Tap your desk. Do more in town to notice better ideas.', s => !s.school || s.idea],
  ['Start your product', 'Tap your desk, then Build the product.', s => s.did.build || s.level > 0],
  ['Eat something', 'Tap the kitchen and cook a meal.', s => s.did.meal || s.did.snack],
  ['Explore the town', 'Tap the front door, or a place outside.', s => ['outside', 'class', 'site', 'sell', 'lunch', 'latte', 'relax', 'network', 'chat', 'gear', 'move'].some(k => s.did[k])],
  ['Get a night of sleep', 'Tap the bed once it is past 20:00.', s => s.did.sleep],
  ['Launch your product', 'Keep building until you reach 60 points.', s => s.level > 0, s => s.points / 60],
  ['Make your first sale', 'Open Town and find someone who has the problem.', s => !s.school || s.sales],
  ['Get 50 people to use it', 'Sell in person, then open your phone and ask people to spread it.', s => !s.school || s.spread, s => s.users / 50],
  ['Pay the school fees', `${usd(balance.school.fees)}, by Friday at midnight. Tap School.`, s => !s.school || s.school.paid, s => s.cash / balance.school.fees],
  ['Reach your first 100', 'Friends, class, neighbours, market, chantier and family.', s => !s.school || s.hundred, s => s.users / 100],
  ['Reach 10 out of 20', 'Go to class every day and study at your desk.', s => !s.school || s.school.grade >= balance.school.passGrade, s => s.school.grade / 10],
  ['Tell the world', 'Tap your desk, then Promote.', s => s.did.promote || s.level < 1],
  ['Squash some bugs', 'Tap your desk, then Fix bugs.', s => s.did.fix || s.level > 1],
  ['Reach level 2', 'Build up to 400 points.', s => s.level > 1, s => s.points / 400],
  ['Get 200 users', 'Hype brings them in. Bugs send them away.', s => s.users >= 200 || s.office !== 'garage', s => s.users / 200],
  ['Hire your first person', 'Open Team. Make sure you can afford the pay.', s => s.did.hired],
  ['Win over an investor', 'From 300 users, pitch by phone or at Investor house.', s => s.deals.length, s => s.users / 300],
  ['Move to the studio', `Open Office. It costs ${usd(balance.offices.studio.moveCost)}.`, s => s.office !== 'garage'],
  ['Reach level 3', 'Build up to 900 points.', s => s.level > 2, s => s.points / 900],
  [`Reach ${num(balance.end.winUsers)} users`, 'And make a profit that day. That is the win.', s => s.won, s => s.users / balance.end.winUsers],
  ['Keep growing', 'You already won. See how big it can get.', () => false],
];

/* ---- panels ---- */
let queueKey = '';
function drawQueue() {
  const q = sim.s.queue, key = q.map(a => a.k + '' + a.on).join(); if (key === queueKey && key) return; queueKey = key;
  $('queue').innerHTML = q.length ? q.map(a => a.id === 'collapse' ? '<span>Recovering…</span>' : `<button data-k="${a.k}" class="${a.on ? 'on' : ''}" title="Cancel">${ACTIONS[a.id][a.on ? 'verb' : 'label']}</button>`).join('') : 'Nothing to do. Tap an object, or a place in town.';
}
const MOUTH = v => `M12 ${27 - (v - 50) * .03} Q20 ${27 + (v - 50) * .16} 28 ${27 - (v - 50) * .03}`;
function drawPanels() {
  const s = sim.s, m = sim.minuteOfDay, set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
  set('company', s.name); set('time', `Day ${sim.day}, ${WEEK[sim.weekday].slice(0, 3)} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')}`);
  set('cash', num(Math.round(s.cash))); $('cash').classList.toggle('neg', s.cash < 0); set('users', num(s.users)); const un = unread(); $('badge').hidden = !un; set('badge', un);
  for (const k in s.needs) { const v = s.needs[k], e = $('n-' + k); e.className = 'need' + (v < 15 ? ' crit' : v < 25 ? ' low' : ''); e.querySelector('i').style.width = v + '%'; }
  $('mouth').setAttribute('d', MOUTH(sim.mood));
  const nx = sim.nextLevel, base = sim.launched ? sim.levelInfo.pointsToReach : 0;
  set('level', sim.launched ? `Level ${s.level}` : 'Not launched'); set('pts', nx ? `${num(s.points)}/${num(nx.pointsToReach)}` : 'Max');
  $('ptsBar').style.width = (nx ? Math.max(0, (s.points - base) / (nx.pointsToReach - base) * 100) : 100) + '%';
  set('hype', num(s.hype)); $('hypeBar').style.width = s.hype + '%'; set('bugs', num(s.bugs)); $('bugs').classList.toggle('neg', s.bugs > 15);
  const inc = sim.dailyIncome, c = sim.dailyCosts.total; set('income', num(inc)); set('costs', num(c));
  $('biz').classList.toggle('new', !sim.launched);
  const sc = s.school; $('school').hidden = !sc;
  if (sc) { set('grade', `${sc.grade.toFixed(1)}/20`); $('grade').classList.toggle('neg', sc.grade < balance.school.passGrade); set('trust', `${Math.round(sc.trust)}%`); $('trust').classList.toggle('neg', sc.trust < 25); $('feesRow').hidden = sc.paid; set('fees', sc.late ? 'late!' : 'by Friday'); }
  set('runway', !inc && !c ? 'No costs. Dad pays for your room.' : inc >= c ? 'Making money' : s.cash < 0 ? 'In debt. Find quick cash.' : `Cash lasts about ${Math.floor(s.cash / (c - inc))} more days`);
  const g = GOALS.find(g => !g[2](s)); set('goalT', g[0]); set('goalH', g[1]); $('goalBar').hidden = !g[3]; if (g[3]) $('goalBar').firstChild.style.width = Math.min(1, g[3](s)) * 100 + '%';
  drawQueue();
}
function drawBubble() {
  const a = sim.s.queue[0], b = $('bubble'), e = world.people.get('founder'); if (!a?.on || modalOpen) { b.hidden = true; return; }
  b.hidden = false; b.firstChild.textContent = a.id === 'collapse' ? 'Out cold' : ACTIONS[a.id].verb;
  const w = ACTIONS[a.id]?.work, tot = a.id === 'collapse' ? 480 : a.id === 'pitch' || a.id === 'meet' ? balance.investors.minutes : balance.careActions[a.id]?.minutes;
  b.lastChild.hidden = w || a.id === 'sleep'; if (tot) b.lastChild.firstChild.style.width = Math.min(100, a.m / tot * 100) + '%';
  const [x, y] = world.screen(new THREE.Vector3(e.g.position.x, a.id === 'sleep' || a.id === 'collapse' ? 1.2 : w ? 1.75 : 2.05, e.g.position.z));
  b.style.transform = `translate(calc(${x}px - 50%),calc(${y}px - 100%))`;
}

// Name tags over the places in town. Clicking one opens its menu.
$('labels').innerHTML = Object.entries(PLACES).map(([id, p]) => `<button data-place="${id}" hidden>${p.label}</button>`).join('') + Object.values(CUSTOMERS).map(c => `<button class="person" data-npc="${c.npc}" hidden>${c.name}</button>`).join('');
$('labels').onclick = e => { const b = e.target.closest('button'), r = b?.getBoundingClientRect(); if (b?.dataset.npc) openMenu({ type: 'npc', npc: b.dataset.npc }, r.right, r.top); else if (b) goto(b.dataset.place); };
function goto(id) { const b = document.querySelector(`#labels [data-place="${id}"]`).getBoundingClientRect(), on = b.width && b.left > 0 && b.right < innerWidth; openMenu({ type: id }, on ? b.right : innerWidth / 2 - 125, on ? b.top : innerHeight / 3); }
function drawLabels() {
  const v = new THREE.Vector3();
  for (const b of $('labels').children) { const n = b.dataset.npc, p = n ? world.people.get(n)?.g.position : world.items[b.dataset.place]; if (!p || world.inside) { b.hidden = true; continue; } v.set(p.x, n ? 2 : p.top + .5, p.z); const [x, y] = world.screen(v); const off = modalOpen || world.inside || x < 20 || y < 60 || x > innerWidth - 20 || y > innerHeight - 20; b.hidden = !!off; if (!off) b.style.transform = `translate(calc(${x}px - 50%),calc(${y}px - 100%))`; }
}
const keys = new Set(), MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (MOVE.includes(k) && !e.target.matches?.('input') && !e.ctrlKey && !e.metaKey) { keys.add(k); closeMenu(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());

/* ---- the loop ---- */
let last = performance.now(), panelT = 0, saveT = 0, frames = 0, slowT = 0;
function advance(dt) {
  if (ending && !modalOpen) { const e = ending; ending = null; drawPanels(); if (e === 'win') { confetti(); beep(523, 659, 784, 1047, 1319); } return open(e); }
  const s = sim.s, running = started && !modalOpen && speed > 0 && !s.bust;
  if (running) {
    if (morning) { morning = false; if (s.report && !s.reportSeen) { s.reportSeen = true; drawPanels(); open('report'); return; } }
    if (s.scene != null) return open('scene');
    if (s.interview) return open('interview');
    if (s.talk) { faceCustomer(); return open('talk'); }
    if (s.news.length) return open('news');
    if (s.pendingEvent) return open('event');
    if (launchNews) { launchNews = false; return open('launch'); }
    const a = s.queue[0], e = world.people.get('founder');
    if (a && !a.on && !e.then) {
      const want = placeOf(a);
      if (world.inside && world.inside !== want) walkOut();
      else if (want && !world.inside) world.walk('founder', world.items[want].spot, () => goInside(want));
      else {
      const it = itemOf(a); if (!it) return sim.finish(); if (toPerson(a)) world.hold(a.target);
      world.walk('founder', it.spot, () => { const q = s.queue[0]; if (!q) return; sim.begin(); if (s.queue[0]?.on) settle(s.queue[0]); });
      }
    }
    const fast = a?.on && (a.id === 'sleep' || a.id === 'collapse');
    sim.step(dt * balance.time.gameMinutesPerRealSecond * (fast ? Math.max(speed, 14) : speed));
    if (!s.queue.length && !e.path.length) { e.pose = performance.now() < partyUntil ? 'cheer' : sim.mood < 25 ? 'sad' : 'idle'; }
    e.p && world.ring.material.color.set(sim.mood > 55 ? 0x49c46b : sim.mood > 30 ? 0xffc83d : 0xe5533d);
    syncStaff();
  }
  world.moveAll(dt, running ? Math.min(speed, 4) : modalOpen === 'start' || TALKS.includes(modalOpen) ? 1 : 0);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (settings.low && now - last < 30) return; // about 30 pictures a second is enough on a small laptop
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  advance(dt); if (keys.size && !modalOpen) world.slide(((keys.has('a') || keys.has('arrowleft')) - (keys.has('d') || keys.has('arrowright'))) * 14, ((keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown'))) * 14);
  world.aim(Math.min(1, dt * 5)); world.setHour(sim.minuteOfDay / 60); world.render(); drawBubble(); drawLabels();
  if ((panelT += dt) > .2) { panelT = 0; drawPanels(); }
  if ((saveT += dt) > 5) { saveT = 0; save(); }
  // First visit on a slow machine: drop to low graphics without being asked.
  if (settings.low === null && !document.hidden) { frames++; slowT += dt; if (slowT > 4) { settings.low = frames / slowT < 28; store.set(SET, settings); if (settings.low) { makeWorld(); toast('Switched to low graphics to keep things smooth'); } } }
}
let saveOk = true;
function save() {
  if (!started || sim.s.bust) return;
  sim.s.savedAt = Date.now(); const ok = store.set(KEY, sim.s), el = $('saved');
  if (saveOk && !ok) toast('This browser is not letting the game save. Your progress will be lost when you close it.', 9000);
  saveOk = ok; el.textContent = ok ? 'Saved' : 'Not saving'; el.classList.toggle('neg', !ok);
}
document.addEventListener('visibilitychange', () => document.hidden && save());
addEventListener('pagehide', save);
// Two open tabs would overwrite each other, so the one that started playing last wins.
addEventListener('storage', e => { if (e.key === KEY && e.newValue && started) { started = false; open('elsewhere'); } });
function newGame(saved) {
  sim = new Sim(balance, saved); if (!saved) sim.s.look = { shirt: SHIRTS[0], skin: SKINS[2], hair: HAIRS[0], trousers: 0x34405c, hairStyle: 'short', top: 'hoodie' };
  morning = launchNews = false; ending = null; queueKey = 'x'; wire(); world ? rebuild() : makeWorld(); setSpeed(1); drawPanels();
  started = false; $('saved').textContent = ''; open(saved ? 'welcome' : 'start');
}
function resume() { started = true; close(); save(); }
const good = s => (s?.v === 1 || s?.v === 2) && s.needs && Array.isArray(s.queue) && balance.offices[s.office];
function load() { const s = store.get(KEY); return good(s) ? s : null; }
function start() { newGame(load()); $('loading').remove(); requestAnimationFrame(frame); }
start();
window.game = { get sim() { return sim; }, get world() { return world; }, advance, drawPanels, open, close, setSpeed }; // for testing
