// The machine room: your compute in 3D, which you can touch, and the shop of Obsidia. The rules are in rules/machines.js,
// the words in machines.js and the shapes in machine-models.js.
import * as THREE from 'three';
import { money } from '../sim.js';
import { COMPANY, SHELVES, MACHINES, DESK_LINES, MODES } from '../machines.js';
import { Machines, LIGHTS } from '../machine-models.js';
import { makeSetup } from '../setup.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';
import { sing, boot } from './audio.js';

let shelf = '', // which shelf of the shop you look at, or '' for your own machines
  lastShelf = 'cards', // the one you looked at last
  at = 0, // which thing on it
  room = null, // the 3D side, see openRoom
  picked = null; // the card you took out: { id, i }

const isDesk = id => !!DESK_LINES[id],
  nameOf = id => (isDesk(id) ? balance.shop[id].name : MACHINES[id].name),
  items = () => SHELVES.find(x => x.id === shelf)?.items || [],
  shown = () => items()[at];

/* ---- the words over it ---- */
const spec = (name, value, part) =>
  `<div><small>${name}</small><b>${value}</b><div class="bar"><i style="width:${Math.max(3, part * 100)}%"></i></div></div>`;
// From the old laptop to the Monolith is a long way, so the bar grows in steps.
const strong = c => Math.log(1 + c) / Math.log(201);

function shopWords(sim) {
  const id = shown(),
    desk = isDesk(id),
    x = desk ? balance.shop[id] : balance.machines.items[id],
    why = desk ? sim.whyBuy(id) : sim.whyMachine(id),
    price = desk ? x.cost : sim.machinePrice(id),
    old = desk && !sim.has(id) && sim.deskSetup.computer,
    n = desk ? 0 : sim.machineCount(id),
    { mods } = sim.s.lab;
  return `<nav class="shelves">${SHELVES.map(s => `<button data-do="machines:${s.id}" aria-pressed="${s.id === shelf}">${s.name}</button>`).join('')}</nav>
    <div class="mr-text"><small>${desk ? COMPANY.name : `${COMPANY.name}, ${MACHINES[id].kind.toLowerCase()}`}</small><h2>${esc(nameOf(id))}</h2><p>${esc(desk ? DESK_LINES[id] : MACHINES[id].line)}</p>
      <div class="specs">${spec('Compute', x.compute, strong(x.compute))}${desk ? spec('You work faster', `${Math.round((x.work - 1) * 100)}%`, (x.work - 1) * 5) : spec('Electricity', `${num(x.watts)} W`, x.watts / 5500) + spec('Sockets it takes', x.room, x.room / 6)}</div></div>
    <button class="turn l" data-do="shelfturn:-1" aria-label="The one before">‹</button><button class="turn r" data-do="shelfturn:1" aria-label="The next one">›</button>
    <div class="mr-foot"><div><b>${money(price)}</b><small>${!desk && mods.dear ? 'Dearer because of the news' : !desk && mods.cheap ? 'Cheaper because of the news' : old ? `${esc(nameOf(old) || '')} goes into storage` : n ? `You have ${n}` : `You have ${money(sim.s.cash)}`}</small></div><button class="go" data-do="buymachine:${id}" ${why ? 'disabled' : ''}>${esc(why || 'Buy')}</button></div>`;
}
function myWords(sim) {
  const M = sim.s.machines,
    { last } = M,
    night = sim.machineNight,
    owned = Object.keys(M.own).filter(id => M.own[id]),
    boxed = owned.reduce((a, id) => a + M.own[id], 0) - sim.plugged.length,
    head = `<div class="mr-text"><small>Your compute</small><h2>${num(sim.compute)}</h2>`;
  if (!owned.length)
    return `${head}<p>That is the computer on your desk, and it is all you have. The big labs have millions of these.</p></div><div class="mr-foot"><div><b>Nothing here yet</b><small>A Halo and one card is a start</small></div><button class="go" data-do="machines:cards">Go to ${COMPANY.name}</button></div>`;
  if (picked)
    return `<div class="mr-text"><small>${esc(MACHINES[picked.id].kind)}</small><h2>${esc(MACHINES[picked.id].name)}</h2><p>${esc(MACHINES[picked.id].line)}</p></div>
      <div class="mr-foot"><button class="quiet" data-do="putback">Put it back</button><button class="quiet" data-do="sellmachine:${picked.id}">Sell it<small>${money(sim.secondHand(picked.id))}, second hand</small></button></div>`;
  return `${head}<p>${num(sim.deskCompute)} on your desk, ${num(sim.machineCompute)} here. ${sim.sumOf('room')} of ${sim.machineRoom} sockets used.${boxed > 0 ? ` ${boxed} still in the box: no socket.` : ''}</p>
      <p>${last ? (last.note ? esc(last.note) : `Last night other people rented it: +${money(last.earned)}, and ${money(last.light)} for the light.`) : M.on && sim.sumOf('compute') ? `Tonight: about +${money(night.earned)} from renting it out, and ${money(night.light)} for the light.` : ''}</p></div>
    <div class="mr-foot"><button class="switch${M.on ? ' on' : ''}" data-do="machineswitch" aria-pressed="${M.on}">${M.on ? 'On' : 'Off'}</button>
      <div class="modes" role="group" aria-label="How hard they work">${Object.entries(MODES)
        .map(
          ([id, [name, line]]) =>
            `<button data-do="machinemode:${id}" aria-pressed="${M.mode === id}" title="${esc(line)}">${name}</button>`,
        )
        .join('')}</div></div>${owned
        .filter(id => !balance.machines.items[id].card && !sim.whySellMachine(id))
        .map(
          id =>
            `<button class="quiet sells" data-do="sellmachine:${id}">Sell a ${esc(MACHINES[id].name)}, ${money(sim.secondHand(id))}</button>`,
        )
        .join('')}`;
}
const words = () => {
  const { sim } = g;
  return `<header class="mr-top"><button data-do="machines:" aria-pressed="${!shelf}">Your machines</button><button data-do="machines:${shelf || lastShelf}" aria-pressed="${!!shelf}">${COMPANY.name}</button><button class="mr-close" data-do="close" aria-label="Close">✕</button></header>${shelf ? shopWords(sim) : myWords(sim)}`;
};
export const machinesWindow = () => `<div id="machine-room" class="hud mr">${words()}</div>`;
const redraw = () => {
  const el = document.getElementById('machine-room');
  if (el) el.innerHTML = words();
};

/* ---- the 3D side ---- */
// Servers stand in a half circle behind the Halo.
const places = n => [
  [0, 0.35],
  ...Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) * 0.98;
    return [x, -1.1 + Math.abs(x) * 0.22, -x * 0.16];
  }),
];
function openRoom() {
  const el = document.getElementById('machine-room'),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(38, 1, 0.05, 40),
    key = new THREE.DirectionalLight(0xdfe8ff, 1.5),
    warm = new THREE.PointLight(0xffffff, 9, 9, 1.4),
    cold = new THREE.PointLight(0xffffff, 9, 9, 1.4),
    dust = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.5, depthWrite: false }),
    ),
    N = g.settings.low ? 60 : 160,
    motes = Float32Array.from({ length: N * 3 }, (_, i) =>
      i % 3 === 1 ? Math.random() * 2.6 : (Math.random() - 0.5) * 5,
    );
  scene.background = new THREE.Color(0x07080d);
  scene.fog = new THREE.Fog(0x07080d, 6, 14);
  key.position.set(-3, 5, 4);
  warm.position.set(1.8, 1.7, 1.6);
  cold.position.set(-2, 1, -0.6);
  dust.geometry.setAttribute('position', new THREE.BufferAttribute(motes, 3));
  const grid = new THREE.GridHelper(24, 48, 0x2a3044, 0x151926);
  scene.add(new THREE.HemisphereLight(0x8fa6d8, 0x0b0d14, 0.7), key, warm, cold, dust, grid);

  let set = null, // the machines that stand here now
    computer = null, // or a computer for the desk
    drop = null, // the new one, on its way down
    turn = 0.3, // where you turned it to
    yaw = turn, // and it sways a little around that
    pitch = 0.2,
    reach = 3,
    far = 3,
    high = 0.6,
    time = 0,
    held = null;
  const clear = () => {
    set?.dispose();
    computer?.group.traverse(m => {
      m.geometry?.dispose();
      m.material?.map?.dispose();
    });
    for (const x of [set, computer]) x && scene.remove(x.group);
    set = computer = drop = null;
  };
  // Puts the right things on the floor. fresh: the id of what you just bought.
  function fill(fresh) {
    clear();
    const id = shown();
    if (id ? isDesk(id) : !g.sim.plugged.length) {
      computer = makeSetup(
        { computer: id || g.sim.deskSetup.computer || 'fastLaptop', glow: 'violet', show: 'code' },
        { w: 0.42, d: 0.5, y: 0.5 },
        { seat: [0, 0, 1], wall: 0.25, side: 1, low: true },
      );
      far = 1.7;
      high = 0.66;
      warm.color.setHex(0x9a4bff);
      cold.color.setHex(0x46e6ff);
    } else {
      const list = id ? [id] : g.sim.plugged,
        servers = list.filter(x => x === 'slate' || x === 'monolith'),
        spots = id
          ? [
              [0, 0],
              [0, 0],
            ]
          : places(servers.length);
      set = new Machines(list, spots);
      const main = id || list[0] || 'halo';
      warm.color.setHex(LIGHTS[main][0]);
      cold.color.setHex(LIGHTS[main][1]);
      high = id === 'monolith' || servers.includes('monolith') ? 1 : servers.length || id === 'slate' ? 0.7 : 0.55;
      far = id
        ? { monolith: 4.6, slate: 3.2 }[id] || 2.5
        : 2.9 + servers.length * 0.55 + (servers.includes('monolith') ? 1 : 0);
      if (fresh) {
        const o = [...set.cards, ...set.all].filter(x => x.userData.id === fresh).at(-1);
        if (o) drop = { o, y: o.position.y, t: 0 };
      }
    }
    scene.add((set || computer).group);
    reach = Math.min(reach, far + 2);
  }
  fill();

  const ray = new THREE.Raycaster();
  function touch(e) {
    if (!set) return;
    const r = el.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    const hit = ray.intersectObject(set.group, true).find(h => h.object.userData.part),
      part = hit?.object.userData.part;
    if (!part) return picked && clicks.putback();
    if (part.kind === 'lamps') {
      set.touch(hit.object, hit.uv);
      sing(Math.floor(hit.uv.y * 8), true);
    } else if (part.kind === 'core') {
      set.beat();
      set.cards.forEach((c, i) => setTimeout(() => sing(i + 2), 90 * i));
      sing(0, true);
    } else {
      sing(part.i + 3);
      if (shelf) return;
      picked = picked?.i === part.i ? null : { id: part.id, i: part.i };
      redraw();
    }
  }
  el.onpointerdown = e => {
    if (e.target.closest('button')) return;
    held = { x: e.clientX, y: e.clientY, far: 0 };
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = e => {
    if (!held) return;
    const dx = e.clientX - held.x,
      dy = e.clientY - held.y;
    held = { x: e.clientX, y: e.clientY, far: held.far + Math.abs(dx) + Math.abs(dy) };
    turn -= dx * 0.008;
    if (!shelf) turn = Math.max(-1.1, Math.min(1.1, turn)); // the servers have their face in front
    pitch = Math.max(0.02, Math.min(1.1, pitch + dy * 0.006));
  };
  el.onpointerup = e => {
    if (held && held.far < 8) touch(e);
    held = null;
  };
  el.onpointercancel = () => (held = null);

  const to = new THREE.Vector3(),
    look = new THREE.Vector3(0, 0.6, 0);
  function tick(dt) {
    time += dt;
    const { machines } = g.sim.s,
      W = el.clientWidth,
      H = el.clientHeight || 1,
      tall = W < H,
      ease = Math.min(1, dt * 5);
    yaw = turn + Math.sin(time * 0.5) * (shelf ? 0.6 : 0.25);
    // On a phone the words are below, so the machines stand higher.
    cam.aspect = W / H;
    cam.setViewOffset(W, H, tall ? 0 : -W * 0.14, tall ? H * 0.12 : 0, W, H);
    reach += ((picked ? 1.7 : far) * (tall ? 1.45 : 1) - reach) * ease;
    look.lerp(to.set(0, picked ? 0.62 : high, !shelf && set?.halo ? 0.2 : 0), ease);
    cam.position.set(
      look.x + Math.sin(yaw) * Math.cos(pitch) * reach,
      look.y + Math.sin(pitch) * reach,
      look.z + Math.cos(yaw) * Math.cos(pitch) * reach,
    );
    cam.lookAt(look);
    computer?.tick(dt, 0.8, { name: g.sim.s.name, users: g.sim.s.users, days: [] });
    if (set) {
      set.tick(dt, shelf ? { on: true, mode: 'normal' } : machines);
      set.cards.forEach((c, i) => {
        const out = !shelf && picked?.i === i,
          { home, at } = c.userData;
        to.copy(home);
        if (out) to.set(Math.sin(yaw) * 0.42, home.y + 0.1, Math.cos(yaw) * 0.42);
        if (drop?.o !== c) c.position.lerp(to, ease);
        c.rotation.y += ((out ? yaw - Math.PI / 2 + Math.sin(time * 1.4) * 0.5 : at.a) - c.rotation.y) * ease;
      });
    }
    if (drop) {
      drop.t = Math.min(1, drop.t + dt * 1.1);
      drop.o.position.y = drop.y + 1.6 * (1 - drop.t) ** 3;
      if (drop.t === 1) {
        drop = null;
        set.beat();
        sing(5, true);
      }
    }
    const p = dust.geometry.attributes.position;
    for (let i = 0; i < N; i++) p.setY(i, (p.getY(i) + dt * (0.03 + (i % 5) * 0.012)) % 2.6);
    p.needsUpdate = true;
  }
  return {
    scene,
    cam,
    tick,
    fill,
    end() {
      clear();
      dust.geometry.dispose();
      grid.geometry.dispose();
      room = null;
    },
  };
}
export const machinesStarts = {
  machines() {
    if (room) return;
    room = openRoom();
    g.world.setShow(room);
    if (!shelf && g.sim.plugged.length && g.sim.s.machines.on) boot(true);
  },
};
// go: '' for your own machines, or a shelf of the shop.
function goTo(go) {
  shelf = go;
  lastShelf = go || lastShelf;
  at = 0;
  picked = null;
  if (g.modalOpen !== 'machines') return g.open('machines');
  room.fill();
  redraw();
}
const clicks = {
  machines: go => goTo(SHELVES.some(s => s.id === go) ? go : ''),
  shelfturn(by) {
    at = (at + +by + items().length) % items().length;
    room.fill();
    redraw();
    sing(at + 2);
  },
  buymachine(id) {
    if (isDesk(id)) {
      if (g.sim.whyBuy(id)) return;
      g.sim.buy(id);
      redraw();
      g.toast(`${nameOf(id)} is on your desk`);
    } else {
      if (g.sim.whyMachine(id)) return;
      g.sim.buyMachine(id);
      g.sim.s.machines.on = true;
      shelf = '';
      picked = null;
      room.fill(id);
      redraw();
    }
    boot(true);
    g.save();
  },
  putback() {
    picked = null;
    redraw();
  },
  sellmachine(id) {
    g.sim.sellMachine(id);
    picked = null;
    room.fill();
    redraw();
    g.save();
  },
  machineswitch() {
    g.sim.switchMachines();
    boot(g.sim.s.machines.on);
    redraw();
    g.save();
  },
  machinemode(id) {
    g.sim.setMachineMode(id);
    sing({ quiet: 0, normal: 2, turbo: 4 }[id], true);
    redraw();
    g.save();
  },
};
export const machinesClicks = clicks;
