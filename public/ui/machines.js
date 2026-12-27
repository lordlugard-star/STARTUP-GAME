// The machine room: your compute in 3D, which you can open and repair with your hands, and every product of the Shop app
// from close by. The rules are in rules/machines.js, the words in machines.js, the shapes in machine-models.js and the
// room in machine-room.js.
import * as THREE from 'three';
import { money } from '../sim.js';
import { SHELVES, MACHINES, DESK_LINES, MODES, FAULTS } from '../machines.js';
import { Machines } from '../machine-models.js';
import { machineRoom } from '../machine-room.js';
import { makeSetup } from '../setup.js';
import { g, balance } from './state.js';
import { SHARES } from '../computers.js';
import { esc, num } from './parts.js';
import { sing, boot, knock } from './audio.js';

let shelf = '', // which shelf of the shop you look at, or '' for your own machines
  at = 0, // which thing on it
  room = null, // the 3D side, see openRoom
  picked = null, // the card you took out: { id, i }
  near = null, // the machine you stand in front of: { id, n }
  out = null; // the disk you pulled out of it

export const isDesk = id => !!DESK_LINES[id],
  nameOf = id => (isDesk(id) ? balance.shop[id].name : MACHINES[id].name);
const items = () => SHELVES.find(x => x.id === shelf)?.items || [],
  shown = () => items()[at];

/* ---- the words over it ---- */
const spec = (name, value, part, cls = '') =>
  `<div class="${cls}"><small>${name}</small><b>${value}</b><div class="bar"><i style="width:${Math.max(3, Math.min(100, part * 100))}%"></i></div></div>`;
// From the old laptop to a whole rack is a long way, so the bar grows in steps.
const strong = c => Math.log(1 + c) / Math.log(201);

function shopWords(sim) {
  const id = shown(),
    desk = isDesk(id),
    x = desk ? balance.shop[id] : balance.machines.items[id],
    mine = desk && sim.has(id),
    used = mine && sim.deskSetup.computer === id,
    why = desk ? sim.whyBuy(id) : sim.whyMachine(id),
    price = desk ? x.cost : sim.machinePrice(id),
    old = desk && !mine && sim.deskSetup.computer,
    n = desk ? 0 : sim.machineCount(id),
    { mods } = sim.s.lab;
  return `<div class="mr-text"><small>${desk ? 'Computer for your desk' : `Vidya, ${esc(MACHINES[id].kind)}`}</small><h2>${esc(nameOf(id))}</h2><p>${esc(desk ? DESK_LINES[id] : MACHINES[id].line)}</p>
      <div class="specs">${spec('Compute', x.compute, strong(x.compute))}${desk ? spec('You notice', SHARES[id], 1, 'feel') : spec('Electricity', `${num(x.watts)} W`, x.watts / 5500) + spec('Sockets it takes', x.room, x.room / 6)}</div></div>
    <button class="turn l" data-do="shelfturn:-1" aria-label="The one before">‹</button><button class="turn r" data-do="shelfturn:1" aria-label="The next one">›</button>
    <div class="mr-foot"><div><b>${money(price)}</b><small>${!desk && mods.dear ? 'Dearer because of the news' : !desk && mods.cheap ? 'Cheaper because of the news' : old ? `Your ${esc(nameOf(old))} goes into storage` : n ? `You have ${n}` : `You have ${money(sim.s.cash)}`}</small></div>${
      mine && !used
        ? `<button class="go" data-do="deskcomputer:${id}">Put it on my desk</button>`
        : `<button class="go" data-do="buymachine:${id}" ${why ? 'disabled' : ''}>${esc(used ? 'On your desk' : why || 'Buy')}</button>`
    }</div>`;
}
const text = (small, title, body) =>
  `<div class="mr-text"><small>${esc(small)}</small><h2>${esc(title)}</h2>${body}</div>`;
const button = (what, label, note = '', cls = 'quiet') =>
  `<button class="${cls}" data-do="${what}">${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`;

// One card in your hand.
function cardWords(sim) {
  const { id, n } = picked,
    m = MACHINES[id],
    f = sim.faultOf(id, n);
  return f
    ? `${text(m.kind, m.name, `<p class="alarm">${FAULTS[f.kind].line}</p>`)}<div class="mr-foot">${button('fixmachine', 'Push it in until it clicks', '', 'go')}</div>`
    : `${text(m.kind, m.name, `<p>${esc(m.line)}</p>`)}<div class="mr-foot">${button('putback', 'Put it back')}${button(`sellmachine:${id}`, 'Sell it', `${money(sim.secondHand(id))}, second hand`)}</div>`;
}
// One machine from close by.
function nearWords(sim) {
  const { id, n } = near,
    m = MACHINES[id],
    f = sim.faultOf(id, n),
    dead = f?.kind === 'disk' && out === f.at;
  if (out !== null)
    return dead
      ? `${text(`Disk ${out + 1} of 8`, 'This one is dead', '<p>It clicks and does not turn. The other seven still have everything, so nothing is lost.</p>')}<div class="mr-foot">${button('fixmachine', 'Put a new disk in', money(balance.machines.diskCost), 'go')}${button('diskback', 'Put it back')}</div>`
      : `${text(`Disk ${out + 1} of 8`, 'This one is fine', '<p>The server beeps, because it misses a disk. It can live without one, not without two.</p>')}<div class="mr-foot">${button('diskback', 'Push it back in', '', 'go')}</div>`;
  return `${text(
    m.kind,
    m.name,
    f
      ? `<p class="alarm">${FAULTS[f.kind].line}</p><p><b>${FAULTS[f.kind].todo}.</b></p>`
      : `<p>${id === 'halo' && !sim.cardsIn ? 'It is empty.' : 'It runs well.'} ${id === 'halo' ? 'Tap a card to take it out.' : 'Tap a disk to pull it out, or a fan to wipe it.'}</p>`,
  )}<div class="mr-foot">${button('stepback', 'Step back')}${sim.whySellMachine(id) ? '' : button(`sellmachine:${id}`, 'Sell it', `${money(sim.secondHand(id))}, second hand`)}</div>`;
}
function myWords(sim) {
  const M = sim.s.machines,
    { last } = M,
    night = sim.machineNight,
    owned = Object.keys(M.own).filter(id => M.own[id]),
    boxed = owned.reduce((a, id) => a + M.own[id], 0) - sim.plugged.length,
    heat = sim.machineHeat,
    limit = balance.machines.heat.limit;
  if (!owned.length)
    return `${text('Your compute', num(sim.compute), '<p>That is the computer on your desk, and it is all you have. The big labs have millions of these.</p>')}<div class="mr-foot"><div><b>Nothing here yet</b><small>An open rig and one card is a start</small></div><button class="go" data-do="app:shop">Go to the shop</button></div>`;
  if (picked) return cardWords(sim);
  if (near) return nearWords(sim);
  const tonight = sim.s.run
    ? 'They train your AI, so nobody rents them tonight.'
    : last
      ? last.note
        ? esc(last.note)
        : `Last night other people rented it: +${money(last.earned)}, and ${money(last.light)} for the light.`
      : M.on && sim.machineCompute
        ? `Tonight: about +${money(night.earned)} from renting it out, and ${money(night.light)} for the light.`
        : '';
  return `${text(
    'Your compute',
    num(sim.compute),
    `<p>${num(sim.deskCompute)} on your desk, ${num(sim.machineCompute)} here. ${sim.sumOf('room')} of ${sim.machineRoom} sockets used.${boxed > 0 ? ` ${boxed} still in the box: no socket.` : ''}</p>
     <div class="specs">${spec('Heat', `${heat} °C`, heat / limit, heat > limit - 12 ? 'hot-bar' : '')}${spec('Dust', `${Math.round(M.dust)}%`, M.dust / 100)}</div>
     ${M.faults.length ? '' : `<p>${tonight}</p>`}
     ${M.faults.map(f => `<button class="fault" data-do="lookat:${f.id},${f.n}">${FAULTS[f.kind].alert.title}<small>Open it</small></button>`).join('')}
     ${M.dust > 25 && !M.faults.some(f => f.kind === 'hot') ? '<button class="fault mild" data-do="wipedust">Wipe the dust off<small>Clean machines stay cool</small></button>' : ''}`,
  )}
    <div class="mr-foot"><button class="switch${M.on ? ' on' : ''}" data-do="machineswitch" aria-pressed="${M.on}">${M.on ? 'On' : 'Off'}</button>
      <div class="modes" role="group" aria-label="How hard they work">${Object.entries(MODES)
        .map(
          ([id, [name, line]]) =>
            `<button data-do="machinemode:${id}" aria-pressed="${M.mode === id}" title="${esc(line)}">${name}</button>`,
        )
        .join('')}</div></div>`;
}
const words = () => {
  const { sim } = g;
  return `<header class="mr-top"><button data-do="app:shop">‹ Shop</button><button data-do="${shelf ? 'machines:' : 'laptop:'}">${shelf ? 'Your machines' : 'Your laptop'}</button><button class="mr-close" data-do="close" aria-label="Close">✕</button></header>${shelf ? shopWords(sim) : myWords(sim)}`;
};
export const machinesWindow = () => `<div id="machine-room" class="hud mr">${words()}</div>`;
const redraw = () => {
  const el = document.getElementById('machine-room');
  if (el) el.innerHTML = words();
};

/* ---- pictures for the shop ---- */
const pictures = {};
const deskOnly = (computer, low = true) =>
  makeSetup(
    { computer, glow: 'violet', show: 'code' },
    { w: 0.42, d: 0.5, y: 0.5 },
    { seat: [0, 0, 1], wall: 0.25, side: 1, low },
  );
const throwAway = o =>
  o.group.traverse(m => {
    m.geometry?.dispose();
    m.material?.map?.dispose();
  });
// A photo of one product, taken with the renderer of the game the first time that somebody needs it.
export function pictureOf(id) {
  if (pictures[id]) return pictures[id];
  const { renderer, canvas } = g.world,
    scene = new THREE.Scene(),
    desk = isDesk(id),
    o = desk
      ? deskOnly(id)
      : new Machines(
          id === 'halo' ? ['halo', 'nova', 'nova', 'ember', 'ember'] : [id],
          [
            [0, 0],
            [0, 0],
          ],
          true,
        ),
    [y, far] = desk
      ? [['gamingPc', 'proPc'].includes(id) ? 0.7 : 0.6, 1.35]
      : { halo: [0.5, 1.9], ember: [0.51, 1.35], nova: [0.54, 1.5], slate: [0.61, 2.3], monolith: [1, 3.5] }[id],
    key = new THREE.DirectionalLight(0xffffff, 2.6),
    out = document.createElement('canvas'),
    side = Math.min(canvas.width, canvas.height),
    cam = new THREE.PerspectiveCamera(38, canvas.width / canvas.height, 0.05, 40);
  if (canvas.width < canvas.height)
    cam.fov = 2 * Math.atan(Math.tan((19 * Math.PI) / 180) / cam.aspect) * (180 / Math.PI);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color(0xeceff3);
  key.position.set(2, 4, 5);
  scene.add(o.group, key, new THREE.HemisphereLight(0xffffff, 0x9aa3b0, 2));
  cam.position.set(far * 0.38, y + far * 0.17, far * 0.92);
  cam.lookAt(0, y, 0);
  for (let i = 0; i < 30; i++)
    desk ? o.tick(0.1, 0.4, { name: '', users: 0, days: [] }) : o.tick(0.1, { on: true, mode: 'normal' });
  renderer.render(scene, cam);
  out.width = out.height = 300;
  out
    .getContext('2d')
    .drawImage(canvas, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 0, 300, 300);
  throwAway(o);
  if (!desk) o.dispose();
  return (pictures[id] = out.toDataURL('image/jpeg', 0.88));
}

/* ---- the 3D side ---- */
// Servers stand in a half circle behind the rig.
const places = (n, rig) => [
  [0, n ? 0.55 : 0],
  ...Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) * 0.86;
    return [x, (rig ? -0.85 : 0) + Math.abs(x) * 0.16, -x * 0.12];
  }),
];
const PUFFS = 70;
function openRoom() {
  const el = document.getElementById('machine-room'),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(38, 1, 0.05, 40),
    leave = machineRoom(scene, g.world.renderer, { low: g.settings.low, shop: !!shelf }),
    // Smoke, and the dust that you wipe off.
    puffs = Array.from({ length: PUFFS }, () => ({ life: 0, v: new THREE.Vector3() })),
    cloud = new THREE.Points(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(PUFFS * 3).fill(-9), 3),
      ),
      new THREE.PointsMaterial({ color: 0xb8a98f, size: 0.05, transparent: true, opacity: 0.45, depthWrite: false }),
    );
  cloud.frustumCulled = false;
  scene.add(cloud);

  let set = null, // the machines that stand here now
    computer = null, // or a computer for the desk
    drop = null, // the new one, on its way down
    turn = 0.3, // where you turned it to
    yaw = turn, // and it sways a little around that
    pitch = 0.14,
    reach = 3.4,
    far = 3,
    high = 0.6,
    time = 0,
    nextPuff = 0,
    held = null;
  const clear = () => {
    set?.dispose();
    if (computer) throwAway(computer);
    for (const x of [set, computer]) x && scene.remove(x.group);
    set = computer = drop = null;
  };
  const machineAt = () => near && set?.all.find(o => o.userData.id === near.id && o.userData.n === near.n);
  function puff(p, n) {
    const pos = cloud.geometry.attributes.position;
    for (let i = 0; i < PUFFS && n; i++) {
      if (puffs[i].life > 0) continue;
      n--;
      puffs[i].life = 1;
      puffs[i].v.set((Math.random() - 0.5) * 0.3, 0.12 + Math.random() * 0.25, Math.random() * 0.25);
      pos.setXYZ(i, p.x + (Math.random() - 0.5) * 0.1, p.y + (Math.random() - 0.5) * 0.1, p.z + 0.04);
    }
  }
  // Puts the right things on the floor. fresh: the id of what you just bought.
  function fill(fresh) {
    clear();
    const id = shown();
    if (id ? isDesk(id) : !g.sim.plugged.length) {
      computer = deskOnly(id || g.sim.deskSetup.computer || 'fastLaptop');
      far = 1.7;
      high = 0.66;
    } else {
      const list = id ? [id] : g.sim.plugged,
        servers = list.filter(x => x === 'slate' || x === 'monolith'),
        rig = list.includes('halo');
      set = new Machines(
        list,
        id
          ? [
              [0, 0],
              [0, 0],
            ]
          : places(servers.length, rig),
        true,
      );
      high = id === 'monolith' || servers.includes('monolith') ? 0.95 : 0.55;
      far = id
        ? { monolith: 3.9, slate: 2.7, halo: 2.2 }[id] || 2.1
        : Math.max(2.4, 1.7 + servers.length * 0.6) + (servers.includes('monolith') ? 1 : 0);
      if (fresh) {
        const o = [...set.cards, ...set.all].filter(x => x.userData.id === fresh).at(-1);
        if (o) drop = { o, y: o.position.y, t: 0 };
      }
    }
    scene.add((set || computer).group);
    reach = Math.min(reach, far + 2);
  }
  fill();

  // You wipe one fan. When all of them are clean, the machine can run again.
  function wipe(o, at) {
    const mine = [];
    o.traverse(m => m.name === 'grime' && mine.push(m));
    for (const m of mine) if (!at || at.getObjectById(m.id)) m.visible = false;
    if (mine.some(m => m.visible)) return;
    const { sim } = g,
      { id, n } = o.userData;
    if (sim.faultOf(id, n)?.kind === 'hot') clicks.fixmachine();
    else {
      sim.cleanMachines();
      set.setFaults(sim.s.machines.faults, 0);
      redraw();
      g.save();
    }
  }
  const ray = new THREE.Raycaster();
  function touch(e) {
    if (!set) return;
    const r = el.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    const hits = ray
        .intersectObjects(
          set.group.children.filter(o => o.visible),
          true,
        )
        .filter(h => h.object.userData.part),
      // The bars in front of a fan are thin: you mean the fan.
      hit =
        hits.find(h => ['fan', 'disk'].includes(h.object.userData.part.kind) && h.distance < hits[0].distance + 0.07) ||
        hits[0],
      part = hit?.object.userData.part;
    if (!part) return picked ? clicks.putback() : near && out === null && clicks.stepback();
    if (picked) return part.kind === 'card' && part.i === picked.i ? 0 : clicks.putback();
    const o = part.kind === 'card' ? set.halo : part.id === 'halo' ? set.halo : set.servers[part.at];
    set.touch(o || set.single, hit.point.y / (o?.userData.tall || 1));
    sing(
      part.kind === 'card' ? part.i + 3 : Math.floor((hit.point.y / (o?.userData.tall || 1)) * 8),
      part.kind !== 'card',
    );
    if (shelf) return;
    const hot = o.userData.fault?.kind === 'hot',
      here = near && near.id === o.userData.id && near.n === o.userData.n;
    if (part.kind === 'card' && !hot) {
      const c = set.cards[part.i];
      picked = { id: part.id, i: part.i, n: c.userData.n };
      return redraw();
    }
    if (!here) return clicks.lookat(`${o.userData.id},${o.userData.n}`);
    if (part.kind === 'card' || part.kind === 'fan') {
      puff(hit.point, 14);
      knock('rail');
      wipe(o, part.kind === 'card' ? set.cards[part.i] : o.userData.parts.fans[part.i]);
    } else if (part.kind === 'disk') {
      out = out === part.i ? null : part.i;
      knock('dart');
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
    if (!shelf || !['ember', 'nova'].includes(shown())) turn = Math.max(-1.1, Math.min(1.1, turn)); // they have their face in front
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
      ease = Math.min(1, dt * 5),
      o = machineAt(),
      calm = near || picked;
    yaw = turn * (near ? 0.6 : 1) + Math.sin(time * 0.5) * (calm ? 0.05 : shelf ? 0.5 : 0.2);
    // On a phone the words are below, so the machines stand higher.
    cam.aspect = W / H;
    cam.setViewOffset(W, H, tall ? 0 : -W * 0.14, tall ? H * 0.14 : 0, W, H);
    let want = far;
    to.set(0, high, 0);
    if (set?.halo && !shelf) to.z = 0.2;
    if (o) {
      const { tall: h, fault, parts } = o.userData;
      to.set(
        o.position.x,
        parts && (fault?.kind === 'disk' || out !== null)
          ? parts.shelf
          : fault && parts
            ? parts.fans[0].position.y + 0.08
            : h * 0.52,
        o.position.z,
      );
      want = parts && (fault || out !== null) ? 1.25 : h * 1.25 + 0.5;
    }
    if (picked) {
      to.set(set.halo.position.x, 0.58, set.halo.position.z + 0.5);
      want = 1;
    }
    reach += (want * (tall ? 1.4 : 1) - reach) * ease;
    look.lerp(to, ease);
    cam.position.set(
      look.x + Math.sin(yaw) * Math.cos(pitch) * reach,
      look.y + Math.sin(pitch) * reach,
      look.z + Math.cos(yaw) * Math.cos(pitch) * reach,
    );
    cam.lookAt(look);
    computer?.tick(dt, 0.4, { name: g.sim.s.name, users: g.sim.s.users, days: [] });
    if (set) {
      if (set.halo) set.halo.visible = !near || near.id === 'halo'; // it stands in front of the others
      set.tick(dt, shelf ? { on: true, mode: 'normal' } : machines);
      set.cards.forEach((c, i) => {
        const mine = picked?.i === i,
          { home } = c.userData;
        to.copy(home);
        if (mine) to.set(0, 0.52, 0.5);
        if (drop?.o !== c) c.position.lerp(to, ease);
        c.rotation.y += ((mine ? Math.sin(time * 0.9) * 0.7 : 0) - c.rotation.y) * ease;
      });
      for (const s of set.servers)
        s.userData.parts.disks.forEach((x, i) => {
          const z = x.userData.home.z + (s === o && out === i ? 0.19 : 0);
          x.position.z += (z - x.position.z) * Math.min(1, dt * 8);
        });
      if (time > nextPuff) {
        nextPuff = time + 0.16;
        for (const s of set.all)
          if (!shelf && s.userData.fault?.kind === 'hot') puff(to.set(s.position.x, s.userData.tall, s.position.z), 1);
      }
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
    const p = cloud.geometry.attributes.position;
    puffs.forEach((x, i) => {
      if (x.life <= 0) return;
      x.life -= dt * 0.6;
      if (x.life <= 0) return p.setY(i, -9);
      p.setXYZ(i, p.getX(i) + x.v.x * dt, p.getY(i) + x.v.y * dt, p.getZ(i) + x.v.z * dt);
    });
    p.needsUpdate = true;
  }
  return {
    scene,
    cam,
    tick,
    fill,
    touchAll: () => set?.beat(),
    shop: !!shelf,
    end() {
      clear();
      leave();
      cloud.geometry.dispose();
      cloud.material.dispose();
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
const forget = () => (picked = near = out = null);
// go: '' for your own machines, a shelf of the shop, or a product.
function goTo(go) {
  const on = SHELVES.find(s => s.id === go || s.items.includes(go));
  shelf = on?.id || '';
  at = Math.max(0, on?.items.indexOf(go) ?? 0);
  forget();
  if (g.modalOpen === 'machines' && room?.shop === !!shelf) redraw();
  else {
    g.world.setShow(null); // another room
    g.open('machines');
  }
  room.fill();
}
const clicks = {
  machines: goTo,
  shelfturn(by) {
    const all = SHELVES.flatMap(s => s.items),
      id = all[(all.indexOf(shown()) + +by + all.length) % all.length];
    shelf = SHELVES.find(s => s.items.includes(id)).id;
    at = items().indexOf(id);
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
      goTo('');
      room.fill(id);
    }
    boot(true);
    g.save();
  },
  deskcomputer(id) {
    g.sim.setUp('computer', id);
    g.sim.on('setup', 'computer');
    redraw();
    g.save();
  },
  putback() {
    picked = null;
    redraw();
  },
  lookat(arg) {
    const [id, n] = arg.split(',');
    forget();
    // A card is part of the rig, so you take it out at once.
    if (balance.machines.items[id].card) {
      const i = g.sim.plugged
        .filter(x => balance.machines.items[x].card)
        .findIndex((x, i, all) => x === id && all.slice(0, i).filter(y => y === id).length === +n);
      picked = { id, i, n: +n };
    } else near = { id, n: +n };
    redraw();
  },
  stepback() {
    forget();
    redraw();
  },
  diskback() {
    out = null;
    boot(true);
    redraw();
  },
  // The last step of a repair.
  fixmachine() {
    const { id, n } = picked || near,
      why = g.sim.repair(id, n);
    if (why) return g.toast(why);
    picked = out = null;
    room.touchAll();
    boot(true);
    g.cheer();
    g.toast(
      id === 'halo' || near
        ? 'It runs again. You did that with your own hands.'
        : 'The light is back. It only needed a push.',
    );
    redraw();
    g.save();
  },
  wipedust() {
    g.sim.cleanMachines();
    g.sim.s.machines.faults = [...g.sim.s.machines.faults];
    knock('rail');
    redraw();
    g.save();
  },
  sellmachine(id) {
    g.sim.sellMachine(id);
    forget();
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
