// The pool table you play on: draws the game from pool.js in 3D and lets you hold the stick.
// Drag anywhere to turn your aim, tap to aim at a place, pull the stick on the right and let go to shoot.
import * as THREE from 'three';
import { LONG, WIDE, R, POCKETS, newGame, left, target, moving, shoot, run, settle, look, think } from '../pool.js';
import { RIVALS } from '../play.js';
import { makePerson } from '../props.js';
import { INTERIORS } from '../interiors.js';
import { knock } from './audio.js';
import { g } from './state.js';

const INK = { white: 0xfffdf5, red: 0xe5402a, yellow: 0xffc21f, black: 0x1d2327 };
const FELT = 0x1f9a72,
  WOODS = 0x7a4326;
const pick = a => a[Math.floor(Math.random() * a.length)];
const mat = color => new THREE.MeshLambertMaterial({ color });

// A ball with two light spots, so that you can see it roll.
function ballSkin(c) {
  const cv = document.createElement('canvas'),
    x = cv.getContext('2d');
  cv.width = 64;
  cv.height = 32;
  x.fillStyle = '#' + INK[c].toString(16).padStart(6, '0');
  x.fillRect(0, 0, 64, 32);
  x.fillStyle = c === 'white' ? '#e5402a' : '#fffdf5';
  for (const [px, r] of [
    [16, c === 'white' ? 2 : 5],
    [48, c === 'white' ? 2 : 5],
  ]) {
    x.beginPath();
    x.arc(px, 16, r, 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshPhongMaterial({ map: t, shininess: 90, specular: 0x666666 });
}
function table(scene) {
  const box = (w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z);
    m.receiveShadow = m.castShadow = true;
    scene.add(m);
    return m;
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), mat(0x3a2d5e));
  floor.position.y = -7;
  scene.add(floor);
  box(2 * LONG + 0.6, 0.6, 2 * WIDE + 0.6, FELT, 0, -0.3, 0).castShadow = false;
  // the wooden rim and the soft cushions between the pockets
  for (const s of [-1, 1]) {
    box(2 * LONG + 3.2, 1.2, 1.1, WOODS, 0, -0.1, s * (WIDE + 1.05));
    box(1.1, 1.2, 2 * WIDE + 3.2, WOODS, s * (LONG + 1.05), -0.1, 0);
    for (const t of [-1, 1]) box(LONG - 1.5, 0.5, 0.5, 0x17805d, t * (LONG / 2), 0.2, s * (WIDE + 0.25));
    box(0.5, 0.5, 2 * WIDE - 1.5, 0x17805d, s * (LONG + 0.25), 0.2, 0);
    for (let i = -3; i < 4; i++)
      if (i) box(0.16, 0.02, 0.16, 0xffe9b0, i * 2.5, 0.51, s * (WIDE + 1.05)).castShadow = false;
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) box(1.3, 7, 1.3, 0x54301c, x * (LONG - 0.6), -3.9, z * (WIDE - 0.4));
  for (const [x, z, r] of POCKETS) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.16, r + 0.16, 0.06, 24), mat(0xd9a441)),
      hole = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.08, 24),
        new THREE.MeshBasicMaterial({ color: 0x0c0f11 }),
      );
    ring.position.set(x, 0.5, z);
    hole.position.set(x, 0.51, z);
    const felt = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), hole.material);
    felt.position.set(x, 0.012, z);
    scene.add(ring, hole, felt);
  }
}
const strip = (color, opacity, w) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, w).rotateX(-Math.PI / 2).translate(0.5, 0, 0),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  );
  m.position.y = 0.03;
  return m;
};
const lay = (m, x, z, angle, length) => {
  m.position.x = x;
  m.position.z = z;
  m.rotation.y = -angle;
  m.scale.x = Math.max(0.01, length);
};

// opts: rival, each (balls), steady and practice (0 to 1). el: where the buttons go. done(won) at the end.
export function openTable({ rival, each, steady, practice }, el, done) {
  const who = RIVALS[rival],
    game = newGame(each),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(34, 1, 1, 200);
  scene.background = new THREE.Color(0x241a3a);
  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x5a4a88, 1.9));
  const lamp = new THREE.DirectionalLight(0xffffff, 1.7);
  lamp.position.set(-5, 18, 5);
  if (!g.settings.low) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    Object.assign(lamp.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 40 });
  }
  scene.add(lamp);
  table(scene);
  const shape = new THREE.SphereGeometry(R, 20, 14),
    skins = Object.fromEntries(Object.keys(INK).map(c => [c, ballSkin(c)])),
    blob = new THREE.MeshBasicMaterial({ color: 0x0a3b2b, transparent: true, opacity: 0.35, depthWrite: false }),
    round = new THREE.CircleGeometry(R * 1.05, 16).rotateX(-Math.PI / 2);
  const balls = game.balls.map(b => {
    const m = new THREE.Mesh(shape, skins[b.c]),
      dark = new THREE.Mesh(round, blob);
    m.castShadow = true;
    m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    dark.position.y = 0.015;
    scene.add(m, dark);
    return { b, m, dark, x: b.x, y: b.y, fall: 0 };
  });
  // the stick, and the lines that help you to aim
  const stick = new THREE.Group(),
    part = (r1, r2, len, c, at) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 10).rotateZ(Math.PI / 2), mat(c));
      m.position.x = -at - len / 2;
      m.castShadow = true;
      stick.add(m);
    };
  part(0.09, 0.1, 0.25, 0x3b8fd9, 0);
  part(0.1, 0.15, 6, 0xf0d9a4, 0.25);
  part(0.15, 0.2, 4, 0x8f3b2c, 6.25);
  stick.position.y = R + 0.12;
  const ray = strip(0xffffff, 0.75, 0.09),
    push = strip(0xffe45c, 0.95, 0.12),
    ghost = new THREE.Mesh(
      new THREE.RingGeometry(R * 0.82, R, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }),
    );
  ghost.position.y = 0.04;
  scene.add(stick, ray, push, ghost);
  // the other player watches from behind the table
  const d = INTERIORS.gamehouse.staff.find(p => p.name === who.name),
    body = makePerson({ ...d.look, ...d.look2 });
  body.group.scale.setScalar(5.4);
  scene.add(body.group);
  body.person.play('idle');

  let phase = 'aim', // aim, roll, think, pull, over
    aim = 0,
    pull = 0, // how far the stick is back, 0 to 1
    wait = 0,
    plan = null,
    clock = 0,
    tall = null,
    lastSize = '';
  el.innerHTML = `<div class="hud-top"><div class="side-you"><b>You</b><span></span></div><p class="call" aria-live="polite"></p><div class="side-them"><b>${who.name}</b><span></span></div></div>
    <button class="quiet leave">Give up</button>
    <div class="fine"><button aria-label="Aim a little to the left">‹</button><small>Drag to aim</small><button aria-label="Aim a little to the right">›</button></div>
    <div class="puller" role="slider" aria-label="Pull the stick" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i><b></b><small>Pull</small></div>`;
  const $ = q => el.querySelector(q),
    call = $('.call'),
    puller = $('.puller'),
    knob = $('.puller b');
  const say = t => (call.textContent = t);
  const hud = () => {
    for (const [i, q] of ['.side-you', '.side-them'].entries()) {
      $(q).classList.toggle('on', game.turn === i && phase !== 'over');
      const n = left(game, i);
      $(q + ' span').innerHTML = `<i class="${i ? 'y' : 'r'}"></i>`.repeat(n) + '<i class="k"></i>';
    }
    el.classList.toggle('mine', phase === 'aim');
  };
  const shake = () => (steady < 1 ? Math.sin(clock * 3.1) * Math.cos(clock * 1.7) * 0.07 * (1 - steady) : 0);
  const setPull = v => {
    pull = Math.max(0, Math.min(1, v));
    puller.style.setProperty('--p', pull);
    puller.setAttribute('aria-valuenow', Math.round(pull * 100));
  };
  const fire = (angle, power) => {
    shoot(game, angle, power);
    knock('ball', 0.4 + power * 0.6);
    phase = 'roll';
    setPull(0);
    hud();
  };
  const letGo = () => {
    if (phase === 'aim' && pull > 0.05) fire(aim + shake(), pull);
    setPull(0);
  };
  const next = what => {
    if (what === 'win' || what === 'lose') {
      const won = game.winner === 0;
      phase = 'over';
      wait = 1.4;
      body.person.play(won ? 'idle' : 'cheer');
      say(
        won
          ? 'The black is in. You win!'
          : what === 'lose' && game.turn === 0
            ? 'The black, too early.'
            : 'The black is in.',
      );
      return hud();
    }
    const mine = game.turn === 0,
      black = target(game, game.turn) === 'black';
    if (what === 'foul') say(mine ? `Foul by ${who.name}. Your turn` : `Foul. ${who.name} plays`);
    else if (what === 'again') say(mine ? 'Good shot! Go again' : `${who.name}: “${pick(who.good)}”`);
    else if (!mine) say(`${who.name} plays`);
    else say(Math.random() < 0.4 ? `${who.name}: “${pick(who.bad)}”` : 'Your turn');
    if (mine && black) say('Now the black. Do not miss');
    if (mine) {
      phase = 'aim';
      const w = game.balls[0],
        near = game.balls
          .filter(b => !b.in && b.c === target(game, 0))
          .sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0];
      aim = Math.atan2(near.y - w.y, near.x - w.x);
    } else {
      phase = 'think';
      wait = 0.7;
      plan = think(game, who.miss);
      // turn the stick the short way round
      plan.from = plan.angle + (Math.random() < 0.5 ? -0.5 : 0.5);
    }
    hud();
  };

  /* ---- your hands ---- */
  const at = new THREE.Vector3(),
    beam = new THREE.Raycaster(),
    flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), -R);
  const angleAt = e => {
    const r = el.getBoundingClientRect();
    beam.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    if (!beam.ray.intersectPlane(flat, at)) return aim;
    return Math.atan2(at.z - game.balls[0].y, at.x - game.balls[0].x);
  };
  let drag = null;
  el.onpointerdown = e => {
    if (e.target.closest('button')) return;
    if (e.target.closest('.puller')) {
      drag = { stick: e.clientY };
    } else drag = { a: angleAt(e), x: e.clientX, y: e.clientY, far: false };
    el.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  el.onpointermove = e => {
    if (!drag || phase !== 'aim') return;
    if (drag.stick != null) return setPull((e.clientY - drag.stick) / (puller.clientHeight * 0.72));
    const a = angleAt(e);
    if (!drag.far && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (drag.far) aim += Math.atan2(Math.sin(a - drag.a), Math.cos(a - drag.a));
    drag.far = true;
    drag.a = a;
  };
  el.onpointerup = e => {
    if (!drag) return;
    if (drag.stick != null) letGo();
    else if (!drag.far && phase === 'aim') aim = angleAt(e);
    drag = null;
  };
  el.onpointercancel = () => {
    drag = null;
    setPull(0);
  };
  const keys = new Set(),
    key = e => {
      if (!['ArrowLeft', 'ArrowRight', ' '].includes(e.key) || e.target.closest?.('button')) return;
      e.preventDefault();
      if (e.type === 'keydown') keys.add(e.key);
      else {
        keys.delete(e.key);
        if (e.key === ' ') letGo();
      }
    };
  addEventListener('keydown', key);
  addEventListener('keyup', key);
  const [less, more] = el.querySelectorAll('.fine button');
  less.onclick = () => (aim -= 0.012);
  more.onclick = () => (aim += 0.012);
  $('.leave').onclick = () => done(false, true);

  /* ---- the camera: a tall screen turns the table ---- */
  const corners = [-1, 1].flatMap(x => [-1, 1].map(z => new THREE.Vector3(x * (LONG + 1.7), 0, z * (WIDE + 1.7))));
  function frameUp() {
    const w = el.clientWidth || 1,
      h = el.clientHeight || 1;
    if (lastSize === w + 'x' + h) return;
    lastSize = w + 'x' + h;
    tall = h > w;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const dir = tall ? new THREE.Vector3(-0.42, 1, 0) : new THREE.Vector3(0, 1, 0.62),
      mid = tall ? new THREE.Vector3(-0.6, 0, 0) : new THREE.Vector3(0, 0, -1.5);
    dir.normalize();
    for (let far = 16; far < 120; far += 0.5) {
      cam.position.copy(mid).addScaledVector(dir, far);
      cam.lookAt(mid);
      cam.updateMatrixWorld();
      if (corners.every(c => (at.copy(c).project(cam), Math.abs(at.x) < (tall ? 0.94 : 0.86)) && Math.abs(at.y) < 0.74))
        break;
    }
    body.group.position.set(tall ? LONG + 5 : 3, -7, tall ? 0 : -WIDE - 4.5);
    body.group.rotation.y = tall ? -Math.PI / 2 : 0;
  }

  const spin = new THREE.Vector3(),
    turn = new THREE.Quaternion();
  let lastKnock = 0;
  function tick(dt) {
    clock += dt;
    frameUp();
    body.person.update(dt);
    if (phase === 'roll') {
      run(game, Math.min(dt, 0.05), (kind, v) => {
        if (v > 0.02 && (kind === 'pocket' || clock - lastKnock > 0.03)) {
          knock(kind, v);
          lastKnock = clock;
        }
      });
      if (!moving(game)) next(settle(game));
    } else if (phase === 'think') {
      wait -= dt;
      aim = plan.angle + (plan.from - plan.angle) * Math.max(0, wait / 0.7) ** 2;
      if (wait <= 0) {
        phase = 'pull';
        wait = 0.55;
      }
    } else if (phase === 'pull') {
      wait -= dt;
      setPull(plan.power * Math.min(1, (0.55 - wait) / 0.4));
      if (wait <= 0) fire(plan.angle, plan.power);
    } else if (phase === 'aim') {
      const slow = keys.size ? 0.55 : 0;
      if (keys.has('ArrowLeft')) aim -= dt * slow;
      if (keys.has('ArrowRight')) aim += dt * slow;
      if (keys.has(' ')) setPull(pull + dt * 0.7);
    } else if (phase === 'over' && (wait -= dt) <= 0) {
      phase = 'end';
      done(game.winner === 0);
    }
    for (const o of balls) {
      const dx = o.b.x - o.x,
        dz = o.b.y - o.y,
        way = Math.hypot(dx, dz);
      if (o.b.in) {
        o.fall = Math.min(2, o.fall + dt * 6);
        o.m.scale.setScalar(Math.max(0.01, 1 - o.fall));
        o.m.visible = o.fall < 1;
        o.dark.visible = false;
      } else {
        o.fall = 0;
        o.m.visible = o.dark.visible = true;
        o.m.scale.setScalar(1);
        if (way > 1e-5 && way < 3)
          o.m.quaternion.premultiply(turn.setFromAxisAngle(spin.set(dz / way, 0, -dx / way), way / R));
      }
      o.x = o.b.x;
      o.y = o.b.y;
      o.m.position.set(o.x, R - o.fall * 0.4, o.y);
      o.dark.position.x = o.x + 0.1;
      o.dark.position.z = o.y + 0.08;
    }
    // stick and lines
    const w = game.balls[0],
      holding = phase === 'aim' || phase === 'think' || phase === 'pull',
      a = aim + (phase === 'aim' ? shake() : 0);
    stick.visible = holding;
    ray.visible = push.visible = ghost.visible = phase === 'aim';
    if (!holding) return;
    const back = R + 0.15 + pull * 3.4;
    stick.position.x = w.x - Math.cos(a) * back;
    stick.position.z = w.y - Math.sin(a) * back;
    stick.rotation.set(0, -a, -0.05);
    if (phase !== 'aim') return;
    const s = look(game, a),
      ok = !s.ball || s.ball.c === target(game, 0);
    lay(ray, w.x + Math.cos(a) * R, w.y + Math.sin(a) * R, a, s.d - R);
    ghost.position.x = s.x;
    ghost.position.z = s.y;
    ghost.material.color.set(ok ? 0xffffff : 0xff6a4d);
    push.visible = !!s.ball && ok;
    if (s.ball) lay(push, s.ball.x, s.ball.y, Math.atan2(s.ball.y - s.y, s.ball.x - s.x), 1.4 + practice * 3.2);
  }
  say(`${who.name}: “${who.start}”`);
  hud();
  frameUp();
  setPull(0);
  knob.style.touchAction = 'none';
  return {
    scene,
    cam,
    tick,
    game, // for testing
    end() {
      removeEventListener('keydown', key);
      removeEventListener('keyup', key);
      el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null;
      body.person.dispose();
      lamp.shadow.map?.dispose();
      scene.traverse(m => {
        if (!m.isMesh) return;
        m.geometry.dispose();
        m.material.map?.dispose();
      });
    },
  };
}
