// The opening screens: the title, the family chat, the photo and the torch. The words are in opening.js.
import * as THREE from 'three';
import { FAMILY, CHAT, ME, DAD_ASKS, PRIVATE, TORCH, CHEERS } from '../opening.js';
import { PATHS } from '../moments.js';
import { COURSES } from '../lessons.js';
import { SCHOOLS } from '../schools.js';
import { put } from '../rules/common.js';
import { OFFICES } from '../world.js';
import { g, balance, load } from './state.js';
import { esc, ago, face, swatches, SHIRTS, SKINS, HAIRS, HAIRSTYLES } from './parts.js';
import { power } from './audio.js';

export const EVENING = 21.2; // the hour on the opening screens
const NONAME = 'My startup',
  WARM = 0xffe2b0,
  COLD = 0xa9ccff;

// you: what you told your family. chat: what the phone shows. run: which conversation is going on, so that an old one stops.
let you = {},
  chat = null,
  run = 0,
  at = 0, // which thing the torch shows
  back = false, // the light has come back
  timer = 0;

/* ---- the windows ---- */
const title = () => {
  const s = load();
  return `<div class="${s || g.dark ? '' : 'after-dark'}"><p class="logo">Issa<br>Startup</p><p class="tag">One student. One idea. ${s ? 'A whole town that needs convincing.' : 'And the light is gone again.'}</p>${g.lostSave ? '<p class="warn">Your saved game could not be opened. A copy of it is kept in this browser.</p>' : ''}
    <div class="foot col">${s ? `<button class="go" data-do="continue">Continue<small>${esc(s.name)}, day ${Math.floor(s.t / 1440) + 1}. Last saved ${ago(s.savedAt)}</small></button>` : ''}<button class="${s ? 'quiet' : 'go'}" data-do="newgame">New game</button><button class="quiet" data-do="saves">Your saves</button></div></div>`;
};
const bubble = ({ who, text, photo }) =>
  who === 'me'
    ? `<p class="me">${photo ? `<img src="${photo}" alt="Your photo">` : ''}${esc(text)}</p>`
    : `<p>${chat.group ? `<b class="by-${who}">${esc(FAMILY[who])}</b>` : ''}${esc(text)}</p>`;
const answers = () => {
  const a = chat.ask;
  if (!a) return chat.typing ? '<button class="hurry" data-do="hurry">Tap here to go faster</button>' : '';
  if (a.input)
    return `<form><label for="nm">${a.input}</label><input type="text" id="nm" maxlength="${a.max}" autocomplete="off" placeholder="${a.hint}"><button class="go" data-do="sendtext">Send</button></form>${a.skip ? `<button class="choice" data-do="chatsay:">${esc(a.skip)}</button>` : ''}`;
  return a.options
    .map(
      ([id, label, note]) =>
        `<button class="choice" data-do="chatsay:${id}">${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`,
    )
    .join('');
};
const family = () =>
  `<div class="handset still family"><div class="status"><b>21:12</b><span>12%<u class="bat"><i style="width:12%"></i></u></span></div>
    <header>${face(chat.title)}<div><b>${esc(chat.title)}</b><small>${esc(chat.about)}</small></div></header>
    <div class="screen" data-end><div class="chat" aria-live="polite">${chat.lines.map(bubble).join('')}${chat.typing ? `<p class="writes">${chat.group ? `<b class="by-${chat.typing}">${esc(FAMILY[chat.typing])}</b>` : ''}<i></i><i></i><i></i></p>` : ''}</div></div>
    <div class="answer">${answers()}</div></div>`;
const selfie = () =>
  `<h2>Your photo</h2><h3>Skin</h3>${swatches('skin', SKINS)}<h3>Hair</h3>${swatches('hair', HAIRS)}
    <div class="styles">${HAIRSTYLES.map(h => `<button type="button" data-look="hairStyle:${h}" aria-pressed="${g.sim.s.look.hairStyle === h}">${h === 'none' ? 'Bald' : h[0].toUpperCase() + h.slice(1)}</button>`).join('')}</div>
    <h3>Shirt</h3>${swatches('shirt', SHIRTS)}<div class="foot"><button class="go" data-do="sendphoto">Send this photo</button></div>`;
const torch = () => {
  const x = TORCH[at];
  return back
    ? `<div class="cheers" role="status">${CHEERS.map(t => `<b>${esc(t)}</b>`).join('')}</div>`
    : `<button class="spot" data-do="torchnext" aria-label="${esc(x.name)}: go on"></button><h2>${esc(x.name)}</h2><p>${esc(x.text)}</p><div class="foot"><small>${at + 1} of ${TORCH.length}</small><button class="go" data-do="torchnext">Go on</button></div>`;
};
export const openingWindows = { title, family, selfie, torch };

/* ---- what the camera and the light do behind them ---- */
const tall = () => innerWidth < innerHeight || innerWidth < 760;
export function stage(v = g.modalOpen) {
  if (!openingWindows[v]) return;
  const W = g.world,
    o = OFFICES[W.home[0]],
    me = W.people.get('founder'),
    view = o.view || [o.w / 2, 0.5, o.d / 2, Math.hypot(o.w, o.d)],
    V = (x, y, z) => new THREE.Vector3(x, y, z);
  W.near = null;
  if (v === 'title') {
    // You at your desk. When the light is gone, only the screen of your laptop is left.
    W.use('founder', W.items.desk, 'type');
    const d = W.items.desk;
    W.setFrame({
      at: V(...view),
      reach: view[3] * (tall() ? 2.7 : 1.62) + 1,
      yaw: 0.72,
      pitch: 0.55,
      ...(tall() ? { up: 0.36 } : { side: 0.36 }),
    });
    W.shine(
      g.dark && { from: V(d.x, 1.25, d.z - 0.1), to: V(d.x, 0.95, d.z + 1.2), color: COLD, power: 9, angle: 1.1 },
    );
    return;
  }
  const f = me.g.position;
  if (me.seat) {
    W.stand(me);
    f.set(o.w * 0.5, 0, o.d * 0.72);
  }
  me.pose = 'idle';
  if (v === 'torch') {
    const it = W.items[TORCH[at].at];
    me.turn = Math.atan2(it.x - f.x, it.z - f.z);
    W.setFrame({
      at: V(it.x + (o.w / 2 - it.x) * 0.3, 0.7, it.z + (o.d / 2 - it.z) * 0.3),
      reach: back ? view[3] * 2 : tall() ? 13 : 9.5,
      yaw: 0.72,
      pitch: 0.55,
      up: 0.2,
    });
    W.shine(!back && { from: V(f.x, 1.5, f.z), to: V(it.x, 0.6, it.z), color: WARM, power: 42, angle: 0.42 });
    return;
  }
  // The family chat and the photo: you stand there with the phone in front of your face.
  const yaw = 0.55,
    photo = v === 'selfie';
  me.turn = yaw;
  W.setFrame({
    at: V(f.x, photo ? 1.15 : 1.05, f.z),
    reach: photo ? (tall() ? 6 : 4.6) : 5.4,
    yaw,
    pitch: 0.12,
    ...(tall() ? { up: photo ? 0.42 : 0 } : { side: -0.42 }),
  });
  W.shine({
    from: V(f.x + Math.sin(yaw) * 1.3, photo ? 1.9 : 1.15, f.z + Math.cos(yaw) * 1.3),
    to: V(f.x, 1.35, f.z),
    color: photo ? 0xffffff : COLD,
    power: photo ? 9 : 4,
    angle: 0.75,
  });
}
function light(on) {
  g.dark = !on;
  g.world.setPower(on);
  power(on ? 'on' : 'off', g.settings.sound);
  g.tune();
}

/* ---- the conversation ---- */
const draw = () => g.modalOpen === 'family' && g.open('family');
let hurry = null,
  answer = null;
const wait = ms =>
  new Promise(ok => {
    const t = setTimeout(ok, ms);
    hurry = () => (clearTimeout(t), ok());
  });
const known = () => ({
  me: you.me,
  startup: you.startup === NONAME ? 'thing on your laptop' : you.startup,
  school: SCHOOLS[you.school]?.name,
  path: PATHS[you.path]?.dad,
});
// They write, one after the other. Nothing happens after "New game" was pressed again.
async function says(lines, me = run) {
  for (const [who, words] of lines) {
    const text = put(words, known());
    chat.typing = who;
    draw();
    await wait(Math.min(1900, 550 + text.length * 17));
    if (me !== run) return new Promise(() => {});
    chat.typing = '';
    chat.lines.push({ who, text });
    g.beep(chat.group ? 660 : 880);
    draw();
    await wait(260);
    if (me !== run) return new Promise(() => {});
  }
}
// You answer. options: [what it means, what you say, a small line]. Or input: a question with a text field.
async function ask(what) {
  chat.ask = what;
  draw();
  const got = await new Promise(ok => (answer = ok));
  chat.ask = answer = null;
  return got;
}
const mine = (text, photo) => {
  chat.lines.push({ who: 'me', text, photo });
  draw();
};
// One question with answers to choose from. Your words are what the button said.
async function choose(options) {
  const id = await ask({ options });
  mine(options.find(x => x[0] === id)[1]);
  return id;
}
const newChat = (title, about, group) => {
  chat = { title, about, group, lines: [], typing: '', ask: null };
};
const list = (all, words) => Object.keys(all).map(id => [id, ...words(all[id], id)]);

async function talk() {
  you.me = (await ask({ input: 'Your name', hint: 'Your name', max: 16 })) || 'Me';
  mine(put(ME.name, known()));
  await says(CHAT.name);
  if (
    await ask({
      options: [
        ['1', ME.photo],
        ['', ME.noPhoto],
      ],
    })
  ) {
    g.open('selfie');
    mine(ME.photoSay, await new Promise(ok => (answer = ok)));
    await says(CHAT.photo);
  } else {
    mine(ME.noPhotoSay);
    await says(CHAT.noPhoto);
  }
  await says(CHAT.child);
  you.path = await choose(list(ME.path, (say, id) => [say, `${PATHS[id].good}. ${PATHS[id].bad}`]));
  await says(CHAT.path[you.path]);

  await says(CHAT.kind);
  const kind = await choose([...list(ME.kinds, x => x), ['any', ...ME.spin]]),
    schools = Object.keys(SCHOOLS).filter(id => kind === 'any' || balance.schools[id].kind === kind);
  if (kind === 'any') you.school = schools[Math.floor(Math.random() * schools.length)];
  else {
    await says(CHAT.which);
    you.school = await choose(schools.map(id => [id, SCHOOLS[id].name, `${SCHOOLS[id].good}. ${SCHOOLS[id].bad}`]));
  }
  await says(CHAT.school);

  const faculties = [...new Set(Object.values(COURSES).map(x => x.faculty))],
    faculty = await choose(faculties.map(x => [x, x])),
    courses = Object.keys(COURSES).filter(id => COURSES[id].faculty === faculty);
  if (courses.length === 1) you.course = courses[0];
  else {
    await says(CHAT.faculty);
    you.course = await choose(courses.map(id => [id, COURSES[id].name, COURSES[id].line]));
  }
  await says(CHAT.course);

  you.startup =
    (await ask({ input: 'Name of your startup', hint: 'You can invent one', max: 24, skip: ME.noStartup })) || NONAME;
  mine(you.startup === NONAME ? ME.noStartup : you.startup);
  await says(you.startup === NONAME ? CHAT.startup.slice(1) : CHAT.startup);
  you.said = await choose(list(DAD_ASKS, x => [x.say]));
  await says([['dad', DAD_ASKS[you.said].back], ...CHAT.end]);
  await wait(1500);

  // Two private messages. They stay on your phone.
  const keep = (who, texts, me) => you.log.push(...texts.map(text => ({ who, text })), { who, text: me, me: 1 });
  newChat('Kevin', 'Your best friend', false);
  await says(PRIVATE.kevin.map(x => ['kevin', x]));
  mine((await ask({ options: [['1', PRIVATE.kevinMe]] })) && PRIVATE.kevinMe);
  keep('kevin', PRIVATE.kevin, PRIVATE.kevinMe);
  await wait(900);
  newChat('Dad', 'Only you and him', false);
  await says(PRIVATE.dad.map(x => ['dad', x]));
  const [say, reply] = PRIVATE.dadMe[await ask({ options: PRIVATE.dadMe.map(([x], i) => [String(i), x]) })];
  mine(say);
  keep('dad', PRIVATE.dad, say);
  await says([['dad', reply]]);
  you.log.push({ who: 'dad', text: reply });
  await ask({ options: [['1', 'Turn on your torch', 'Your battery is low, so look around quickly']] });
  g.open('torch');
}

// Your face, cut out of the 3D picture. The picture must be read right after it was drawn.
function shoot() {
  const W = g.world,
    p = W.people.get('founder').g.position,
    small = document.createElement('canvas');
  W.render();
  const [x, top] = W.screen(new THREE.Vector3(p.x, 1.95, p.z)),
    [, low] = W.screen(new THREE.Vector3(p.x, 0.95, p.z)),
    k = W.canvas.width / W.vw,
    size = (low - top) * k;
  small.width = small.height = 260;
  small.getContext('2d').drawImage(W.canvas, x * k - size / 2, top * k, size, size, 0, 0, 260, 260);
  return small.toDataURL('image/jpeg', 0.85);
}

/* ---- what starts when a window opens ---- */
export const openingStarts = {
  title() {
    run++;
    clearTimeout(timer);
    if (load() || g.dark) return;
    // A first visit: the light goes while you look.
    timer = setTimeout(() => {
      light(false);
      stage();
    }, 2400);
  },
  torch() {
    const spot = document.querySelector('.spot'),
      it = g.world.items[TORCH[at].at];
    if (!spot) return;
    g.play = () => {
      const [x, y] = g.world.screen(new THREE.Vector3(it.x, Math.min(1, it.top * 0.6), it.z));
      spot.style.transform = `translate(calc(${x}px - 50%),calc(${y}px - 50%))`;
    };
  },
};
// The family starts to write. The light goes first, if it is still there.
export function meetTheFamily() {
  clearTimeout(timer);
  const me = ++run,
    late = g.dark ? 300 : 1500;
  you = { log: [] };
  at = 0;
  back = false;
  if (!g.dark) light(false);
  newChat('Family', Object.values(FAMILY).join(', '), true);
  g.open('family');
  document.querySelector('.family').classList.remove('still');
  setTimeout(() => {
    if (me === run) says(CHAT.hello).then(talk);
  }, late);
}
export const openingClicks = {
  hurry: () => hurry?.(),
  chatsay: id => answer?.(id),
  sendtext() {
    const text = document.getElementById('nm').value.trim();
    if (text) answer?.(text);
    else document.getElementById('nm').focus();
  },
  sendphoto() {
    const photo = shoot(),
      send = answer;
    g.open('family');
    send?.(photo);
  },
  torchnext() {
    if (++at < TORCH.length) return g.open('torch');
    at = TORCH.length - 1;
    back = true;
    light(true);
    g.open('torch');
    timer = setTimeout(() => {
      g.world.shine(null);
      g.world.setFrame(null);
      g.beginGame({ ...you, look: g.sim.s.look });
    }, 3600);
  },
};
