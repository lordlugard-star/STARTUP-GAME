// The pool table you play on. The balls and the rules are in pool.js, the shapes in ui/pool-table.js.
// Drag to turn your aim, tap to aim at a place, choose where to hit the white ball, pull the bar and let go.
import * as THREE from 'three';
import {
  LONG,
  WIDE,
  R,
  POCKETS,
  newGame,
  left,
  target,
  allowed,
  moving,
  shoot,
  run,
  settle,
  place,
  preview,
  copy,
} from '../pool.js';
import { think } from '../pool-rival.js';
import { RIVALS, FOULS } from '../play.js';
import { makePerson } from '../props.js';
import { INTERIORS } from '../interiors.js';
import { knock } from './audio.js';
import { g, store, SET } from './state.js';
import { BALL_COLORS, makeTable, makeBalls, makeStick, makeLine, makeRing } from './pool-table.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const near = a => Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
const chip = n => `<i class="ball${n > 8 ? ' half' : ''}" style="--c:${BALL_COLORS[n > 8 ? n - 8 : n]}"></i>`;
const spinName = (x, y) => {
  if (Math.hypot(x, y) < 0.12) return 'Middle: it stops';
  const up = y > 0.2 ? 'High: it follows' : y < -0.2 ? 'Low: it comes back' : '',
    side = x > 0.2 ? 'Right English' : x < -0.2 ? 'Left English' : '';
  return [up, side].filter(Boolean).join(' + ') || 'Nearly the middle';
};
// How much the lines show. Short: only up to the ball you hit, and a little of its way. Off: you aim with your eyes.
const LINES = ['long', 'short', 'off'];
export const linesNow = () => (LINES.includes(g.settings.lines) ? g.settings.lines : 'long');
export function nextLines() {
  g.settings.lines = LINES[(LINES.indexOf(linesNow()) + 1) % LINES.length];
  store.set(SET, g.settings);
}
const TIPS = [
  'Drag to aim. Then pull the bar and let go.',
  'Tap the white ball in the corner. Low brings it back, high makes it follow.',
  'Left and right change how the white ball leaves a cushion.',
];

// opts: rival, or alone to practise. each (balls), steady and practice (0 to 1). fresh: the first game, with tips.
// app: on your phone, seen from above. el: where the buttons go. done(won, gaveUp) at the end.
export function openTable({ rival, alone, each, steady, practice, fresh, app }, el, done) {
  const who = alone ? null : RIVALS[rival],
    game = newGame(each, Math.random, alone),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(30, 1, 1, 300);
  scene.background = new THREE.Color(app ? 0x0f2f3a : 0x241a3a);
  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x5a4a88, 1.9));
  const lamp = new THREE.DirectionalLight(0xffffff, 1.7);
  lamp.position.set(-5, 20, 4);
  if (!g.settings.low) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    Object.assign(lamp.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 40 });
  }
  scene.add(lamp);
  makeTable(scene);
  const show = makeBalls(scene, game),
    stick = makeStick(),
    ray = makeLine(scene, 0xffffff, 0.7, 0.06),
    push = makeLine(scene, 0xffe45c, 0.95, 0.09),
    after = makeLine(scene, 0x9be7ff, 0.75, 0.06),
    ghost = makeRing(scene, R * 0.84, R, 0xffffff),
    hold = makeRing(scene, R * 1.5, R * 1.8, 0xffc83d),
    call8 = makeRing(scene, 0.66, 0.84, 0xffc83d);
  stick.position.y = R + 0.1;
  call8.position.y = 0.47;
  scene.add(stick);
  // the other player watches from behind the table
  let body = null;
  if (!app && who) {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(140, 140).rotateX(-Math.PI / 2),
        new THREE.MeshLambertMaterial({ color: 0x3a2d5e }),
      ),
      d = INTERIORS.gamehouse.staff.find(p => p.name === who.name);
    floor.position.y = -7;
    scene.add(floor);
    body = makePerson({ ...d.look, ...d.look2 });
    body.group.scale.setScalar(5.4);
    scene.add(body.group);
    body.person.play('idle');
  }

  let phase = 'aim', // aim, roll, think, turn, pull, over, end
    aim = 0,
    pull = 0, // how far the stick is back, 0 to 1
    spin = { x: 0, y: 0 }, // where the tip touches the white ball: right and up, -1 to 1
    wait = 0,
    plan = null,
    mind = null, // the rival who is thinking
    chose = false, // you tapped the pocket for the 8
    before = null, // the table before your last shot, in practice
    seen = '', // what the lines show now
    shots = 0,
    shotBy = 0, // who played the shot that rolls now
    clock = 0,
    size = '';
  el.innerHTML = `<div class="hud-top${alone ? ' solo' : ''}"><div class="side-you"${alone ? ' hidden' : ''}><b>You</b><span></span></div><p class="call" aria-live="polite"></p>${who ? `<div class="side-them"><b>${who.name}</b><span></span></div>` : ''}</div>
    <div class="hud-left"><button class="aim-lines"></button><button class="english" aria-label="Where to hit the white ball"><i></i></button><button class="quiet leave">${who ? 'Give up' : 'Leave'}</button></div>
    ${alone ? '<div class="redo"><button class="same" disabled>Same shot again</button><button class="rack">New balls</button></div>' : ''}
    <div class="fine"><button aria-label="Aim a little to the left">‹</button><small>Aim</small><button aria-label="Aim a little to the right">›</button></div>
    <div class="puller" role="slider" aria-label="Pull the stick" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i><b></b><small>Pull</small></div>
    <div class="spinner" hidden><p>Where do you hit the white ball?</p><div class="cue-ball" role="slider" aria-label="Where to hit the white ball. Use the arrows" aria-valuenow="0" aria-valuetext="Middle" tabindex="0"><u>Follow</u><u>Draw</u><u>Left</u><u>Right</u><i></i></div><b></b><div><button class="quiet middle">Middle</button><button class="go okay">Done</button></div></div>`;
  const $ = q => el.querySelector(q),
    call = $('.call'),
    puller = $('.puller'),
    pad = $('.cue-ball'),
    spinner = $('.spinner');
  const say = t => (call.textContent = t);
  const mine = () => phase === 'aim';
  const hud = () => {
    for (const [i, q] of ['.side-you', '.side-them'].entries()) {
      if (!$(q)) continue;
      $(q).classList.toggle('on', game.turn === i && phase !== 'over');
      const list = game.groups[i] ? [...left(game, i), 8] : [];
      $(q + ' span').innerHTML = list.map(chip).join('') || '<small>Any ball</small>';
    }
    el.classList.toggle('mine', mine());
    if (alone) $('.same').disabled = !before || !mine();
    if (!mine()) spinner.hidden = true;
  };
  const shake = () => (steady < 1 ? Math.sin(clock * 3.1) * Math.cos(clock * 1.7) * 0.04 * (1 - steady) : 0);
  const setPull = v => {
    pull = Math.max(0, Math.min(1, v));
    puller.style.setProperty('--p', pull);
    puller.setAttribute('aria-valuenow', Math.round(pull * 100));
  };
  const setSpin = (x, y) => {
    const far = Math.max(1, Math.hypot(x, y));
    spin = { x: x / far, y: y / far };
    if (Math.hypot(spin.x, spin.y) < 0.09) spin = { x: 0, y: 0 };
    for (const e of [pad, $('.english')]) {
      e.style.setProperty('--x', spin.x);
      e.style.setProperty('--y', -spin.y);
    }
    const name = spinName(spin.x, spin.y);
    $('.spinner > b').textContent = name;
    pad.setAttribute('aria-valuetext', name);
  };
  const fire = shot => {
    if (alone) before = { ...copy(game), aim, spin };
    shoot(game, shot);
    knock('ball', 0.3 + shot.power * 0.7);
    phase = 'roll';
    shotBy = game.turn;
    shots += shotBy === 0;
    setPull(0);
    hud();
  };
  const letGo = () => {
    if (mine() && pull > 0.04) fire({ angle: aim + shake(), power: pull, right: spin.x, up: spin.y });
    setPull(0);
  };
  const toNearest = () => {
    const w = game.balls[0],
      b = game.balls
        .filter(b => !b.in && b.n && allowed(game, b.n))
        .sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0];
    if (b) aim = Math.atan2(b.y - w.y, b.x - w.x);
  };
  // Who plays now, and what they can do.
  const turnTo = () => {
    chose = false;
    if (alone) game.hand = 'any';
    if (game.turn === 0) {
      phase = 'aim';
      setSpin(0, 0);
      toNearest();
    } else {
      phase = 'think';
      wait = 0.8;
      mind = think(game, who);
      plan = null;
    }
    hud();
  };
  const next = ({ what, why, group, spotted }) => {
    const wasMe = shotBy === 0;
    if (what === 'win' || what === 'lose') {
      const won = game.winner === 0;
      phase = 'over';
      wait = 1.6;
      body?.person.play(won ? 'idle' : 'cheer');
      say(
        what === 'win'
          ? won
            ? 'The 8 is in. You win!'
            : 'The 8 is in.'
          : `${wasMe ? 'You lose' : 'You win'}: ${FOULS[why]}`,
      );
      return hud();
    }
    turnTo();
    if (what === 'rack') return again();
    const me = game.turn === 0,
      eight = !alone && target(game) === 'eight';
    let t = '';
    if (what === 'foul') {
      t = alone
        ? `${FOULS[why][0].toUpperCase()}${FOULS[why].slice(1)}.`
        : `${wasMe ? 'Foul' : `Foul by ${who.name}`}: ${FOULS[why]}.`;
      if (me && !alone)
        t += ` Drag the white ball where you want it${game.hand === 'head' ? ', behind the line' : ''}.`;
    } else if (group) t = wasMe ? `You have the ${group}s. Go again` : `${who.name} has the ${group}s`;
    else if (what === 'again')
      t = alone
        ? pick(['Nice.', 'In!', 'Good shot.'])
        : wasMe
          ? 'Good shot! Go again'
          : `${who.name}: “${pick(who.good)}”`;
    else if (alone) t = '';
    else if (!me) t = `${who.name} plays`;
    else t = Math.random() < 0.4 ? `${who.name}: “${pick(who.bad)}”` : 'Your turn';
    if (spotted) t = `The 8 comes back on the table. ${t}`;
    if (me && eight)
      t = `${what === 'foul' ? t + ' ' : ''}Now the 8, in the yellow pocket. Tap another pocket to change it`;
    else if (me && fresh && what !== 'foul' && TIPS[shots]) t = TIPS[shots];
    say(t);
  };

  /* ---- practice ---- */
  const again = () => {
    const now = newGame(each, Math.random, true);
    // the same balls stay on the screen, in a new place
    for (const b of game.balls) Object.assign(b, now.balls.find(o => o.n === b.n) || {});
    Object.assign(game, { opening: true, shot: null, clock: 0, turn: 0 });
    before = null;
    turnTo();
    game.hand = 'head';
    say('Break! Hit the first ball as hard as you can');
  };
  if (alone) {
    $('.rack').onclick = () => phase !== 'roll' && again();
    $('.same').onclick = () => {
      if (!before || !mine()) return;
      game.balls.forEach((b, i) => Object.assign(b, before.balls[i]));
      game.opening = before.opening;
      aim = before.aim;
      setSpin(before.spin.x, before.spin.y);
      hud();
      say('The same balls. Try another spin or another power');
    };
  }

  /* ---- your hands ---- */
  const at = new THREE.Vector3(),
    beam = new THREE.Raycaster(),
    flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), -R),
    rect = () => el.getBoundingClientRect();
  const under = e => {
    const r = rect();
    beam.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    return beam.ray.intersectPlane(flat, at) ? [at.x, at.z] : [game.balls[0].x + 1, game.balls[0].y];
  };
  const pixels = (e, x, y) => {
    const r = rect();
    at.set(x, R, y).project(cam);
    return Math.hypot(((at.x + 1) / 2) * r.width + r.left - e.clientX, ((1 - at.y) / 2) * r.height + r.top - e.clientY);
  };
  const angleAt = e => {
    const [x, y] = under(e);
    return Math.atan2(y - game.balls[0].y, x - game.balls[0].x);
  };
  const spinAt = e => {
    const r = pad.getBoundingClientRect();
    setSpin(((e.clientX - r.left) / r.width) * 2.5 - 1.25, 1.25 - ((e.clientY - r.top) / r.height) * 2.5);
  };
  let drag = null;
  el.onpointerdown = e => {
    if (e.target.closest('button') || drag) return;
    const w = game.balls[0];
    if (e.target.closest('.spinner')) {
      if (!e.target.closest('.cue-ball')) return;
      drag = { spin: true };
      spinAt(e);
    } else if (!spinner.hidden) return (spinner.hidden = true);
    else if (e.target.closest('.puller')) drag = { stick: e.clientY };
    else if (mine() && game.hand && pixels(e, w.x, w.y) < 34) {
      const [x, y] = under(e);
      drag = { ball: [w.x - x, w.y - y] };
    } else drag = { a: angleAt(e), x: e.clientX, y: e.clientY, far: false };
    drag.id = e.pointerId;
    el.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  el.onpointermove = e => {
    if (!drag || drag.id !== e.pointerId || !mine()) return;
    if (drag.spin) return spinAt(e);
    if (drag.stick != null) return setPull((e.clientY - drag.stick) / (puller.clientHeight * 0.72));
    if (drag.ball) {
      const [x, y] = under(e);
      return place(game, x + drag.ball[0], y + drag.ball[1]);
    }
    if (!drag.far && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const a = angleAt(e),
      step = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    // A slow finger turns the stick less, for the last bit of a difficult shot.
    if (drag.far) aim += near(a - drag.a) * Math.max(0.3, Math.min(1, step / 7));
    Object.assign(drag, { far: true, a, x: e.clientX, y: e.clientY });
  };
  el.onpointerup = e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.stick != null) letGo();
    else if (drag.a != null && !drag.far && mine()) {
      const hole = !alone && target(game) === 'eight' ? POCKETS.findIndex(([x, y]) => pixels(e, x, y) < 30) : -1;
      if (hole < 0) aim = angleAt(e);
      else {
        game.called = hole;
        chose = true;
      }
    }
    drag = null;
  };
  el.onpointercancel = () => {
    drag = null;
    setPull(0);
  };
  $('.english').onclick = () => {
    if (!mine()) return;
    spinner.hidden = !spinner.hidden;
    if (!spinner.hidden) pad.focus({ preventScroll: true });
  };
  const showLines = () => {
    $('.aim-lines').textContent = `Lines: ${linesNow()}`;
    seen = '';
  };
  $('.aim-lines').onclick = () => {
    nextLines();
    showLines();
  };
  showLines();
  $('.okay').onclick = () => (spinner.hidden = true);
  $('.middle').onclick = () => setSpin(0, 0);
  const keys = new Set(),
    ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] },
    key = e => {
      if ((!ARROWS[e.key] && e.key !== ' ') || e.target.closest?.('button')) return;
      e.preventDefault();
      // With the big white ball open, the arrows move the red point.
      if (!spinner.hidden) {
        const [x, y] = ARROWS[e.key] || [0, 0];
        if (e.type === 'keydown') setSpin(spin.x + x * 0.15, spin.y + y * 0.15);
      } else if (e.type === 'keydown') keys.add(e.key);
      else {
        keys.delete(e.key);
        if (e.key === ' ') letGo();
      }
    };
  addEventListener('keydown', key);
  addEventListener('keyup', key);
  // One tap is a hair. Hold it to go on.
  let nudge = 0;
  el.querySelectorAll('.fine button').forEach((b, i) => {
    b.onpointerdown = () => {
      nudge = i ? 1 : -1;
      aim += nudge * 0.0025;
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => (nudge = 0);
    b.onclick = e => e.detail === 0 && (aim += (i ? 1 : -1) * 0.0025); // from the keyboard
  });
  $('.leave').onclick = () => done(false, true);

  /* ---- the camera: a tall screen turns the table, and the buttons never lie over it ---- */
  const corners = [-1, 1].flatMap(x => [-1, 1].map(z => new THREE.Vector3(x * (LONG + 1.75), 0.4, z * (WIDE + 1.75))));
  function frameUp() {
    const w = el.clientWidth || 1,
      h = el.clientHeight || 1;
    if (size === w + 'x' + h) return;
    size = w + 'x' + h;
    const tall = h > w,
      room = tall ? { l: 8, r: 74, t: 112, b: 84 } : { l: 92, r: 84, t: 60, b: 64 },
      lean = app ? 0 : tall ? 0.2 : 0.32,
      dir = (tall ? new THREE.Vector3(-lean, 1, 0) : new THREE.Vector3(0, 1, lean)).normalize();
    cam.aspect = w / h;
    cam.up.set(tall ? 1 : 0, 0, tall ? 0 : -1);
    cam.clearViewOffset();
    let box;
    for (let far = 14; far < 200; far += 0.25) {
      cam.position.copy(dir).multiplyScalar(far);
      cam.lookAt(0, 0, 0);
      cam.updateMatrixWorld();
      const on = corners.map(c => (at.copy(c).project(cam), [((at.x + 1) / 2) * w, ((1 - at.y) / 2) * h]));
      box = [0, 1].flatMap(i => [Math.min(...on.map(p => p[i])), Math.max(...on.map(p => p[i]))]);
      if (box[1] - box[0] <= w - room.l - room.r && box[3] - box[2] <= h - room.t - room.b) break;
    }
    cam.setViewOffset(
      w,
      h,
      (box[0] + box[1]) / 2 - (room.l + w - room.r) / 2,
      (box[2] + box[3]) / 2 - (room.t + h - room.b) / 2,
      w,
      h,
    );
    if (!body) return;
    body.group.position.set(tall ? LONG + 6 : 5, -7, tall ? -2 : -WIDE - 5.5);
    body.group.rotation.y = tall ? -Math.PI / 2 : 0;
  }

  // The lines: where the white ball goes, where the ball it hits goes, and where the white ball goes after that.
  function lines(a) {
    const w = game.balls[0],
      now = [a.toFixed(4), pull.toFixed(2), spin.x, spin.y, w.x, w.y, chose].join();
    if (now === seen) return;
    seen = now;
    const long = linesNow() === 'long',
      p = preview(
        game,
        { angle: a, power: pull > 0.04 ? pull : 0.45, right: spin.x, up: spin.y },
        long ? { object: 2 + practice * 4, after: 1.5 + practice * 3.5 } : { object: 1.2, after: 0 },
      ),
      ok = p.on == null || allowed(game, p.on),
      end = p.white.at(-1);
    ray.draw(p.white);
    push.draw(ok ? p.object : []);
    after.draw(ok && long ? p.after : []);
    ghost.position.set(end[0], 0.04, end[1]);
    ghost.material.color.set(ok ? 0xffffff : 0xff5a3d);
    if (alone || target(game) !== 'eight' || chose) return;
    // The pocket that the 8 rolls to, until you choose one.
    if (p.on !== 8 || p.object.length < 2) return;
    const [x, y] = p.object[0],
      [x2, y2] = p.object.at(-1),
      way = Math.atan2(y2 - y, x2 - x),
      off = POCKETS.map(([px, py]) => Math.abs(near(Math.atan2(py - y, px - x) - way)));
    game.called = off.indexOf(Math.min(...off));
  }

  let lastKnock = 0;
  function tick(dt) {
    clock += dt;
    frameUp();
    body?.person.update(dt);
    if (phase === 'roll') {
      run(game, Math.min(dt, 0.05), (kind, v) => {
        if (v > 0.004 && (kind === 'pocket' || clock - lastKnock > 0.03)) {
          knock(kind, Math.min(1, v * 2));
          lastKnock = clock;
        }
      });
      if (!moving(game.balls)) next(settle(game));
    } else if (phase === 'think') {
      wait -= dt;
      const until = performance.now() + 5; // a few trials in each picture
      while (!plan && performance.now() < until) {
        const r = mind.next();
        if (r.done) plan = r.value;
      }
      if (plan && wait <= 0) {
        game.called = plan.called ?? null;
        plan.from = aim = plan.angle + (Math.random() < 0.5 ? -0.5 : 0.5);
        phase = 'turn';
        wait = 0.7;
        if (target(game) === 'eight') say(`${who.name} plays the 8`);
      }
    } else if (phase === 'turn') {
      wait -= dt;
      aim = plan.angle + (plan.from - plan.angle) * Math.max(0, wait / 0.7) ** 2;
      if (wait <= 0) {
        phase = 'pull';
        wait = 0.55;
      }
    } else if (phase === 'pull') {
      wait -= dt;
      setPull(plan.power * Math.min(1, (0.55 - wait) / 0.4));
      if (wait <= 0) fire(plan);
    } else if (mine()) {
      const slow = keys.size ? 0.45 : 0;
      if (keys.has('ArrowLeft')) aim -= dt * slow;
      if (keys.has('ArrowRight')) aim += dt * slow;
      if (keys.has(' ')) setPull(pull + dt * 0.7);
      aim += nudge * dt * 0.05;
    } else if (phase === 'over' && (wait -= dt) <= 0) {
      phase = 'end';
      done(game.winner === 0);
    }
    show(Math.min(dt, 0.05));
    const w = game.balls[0],
      a = aim + (mine() ? shake() : 0);
    stick.visible = mine() || phase === 'turn' || phase === 'pull';
    for (const m of [ray.mesh, push.mesh, after.mesh, ghost]) m.visible = mine() && linesNow() !== 'off';
    if (mine()) lines(a);
    else seen = '';
    hold.visible = mine() && !!game.hand && !drag?.stick;
    hold.position.set(w.x, 0.04, w.y);
    hold.scale.setScalar(1 + Math.sin(clock * 4) * 0.08);
    call8.visible = stick.visible && game.called != null && !alone && target(game) === 'eight';
    if (call8.visible) {
      call8.position.x = POCKETS[game.called][0];
      call8.position.z = POCKETS[game.called][1];
    }
    if (!stick.visible) return;
    // The tip touches the white ball where you chose, so you see the English.
    const s = mine() ? spin : { x: plan.right, y: plan.up },
      back = R + 0.08 + pull * 3.4,
      off = s.x * R * 0.5;
    stick.position.set(
      w.x - Math.cos(a) * back - Math.sin(a) * off,
      R + 0.08 + s.y * R * 0.4,
      w.y - Math.sin(a) * back + Math.cos(a) * off,
    );
    stick.rotation.set(0, -a, -0.1, 'YXZ');
  }
  setPull(0);
  if (alone) again();
  else {
    turnTo();
    say(fresh ? TIPS[0] : `${who.name}: “${who.start}”`);
  }
  frameUp();
  return {
    scene,
    cam,
    tick,
    game, // this and the next one are for testing
    set: (angle, x, y, text) => {
      aim = angle;
      setSpin(x, y);
      hud();
      if (text) say(text);
    },
    end() {
      removeEventListener('keydown', key);
      removeEventListener('keyup', key);
      el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null;
      body?.person.dispose();
      lamp.shadow.map?.dispose();
      scene.traverse(m => {
        if (!m.isMesh) return;
        m.geometry.dispose();
        m.material.map?.dispose();
        if (m.isInstancedMesh) m.dispose();
      });
    },
  };
}
