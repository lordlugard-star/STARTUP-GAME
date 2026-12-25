// The windows of the game house: who to play against, darts, the okada ride, and what you won.
import { RIVALS } from '../play.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, face } from './parts.js';
import { nextLines, openTable } from './pool.js';
import { openRide } from './rush.js';
import { knock } from './audio.js';

export const arena = () => document.getElementById('arena');
const pct = v => Math.round(v * 100);
let long = true, // seven balls each, or three
  last = null; // what the last window shows

const RINGS = [
  [46, '#22303a', 10],
  [36, '#f4efe6', 20],
  [26, '#1f9a72', 30],
  [16, '#f4efe6', 40],
  [7, '#e8492f', 50],
];
const board = `<svg viewBox="-50 -50 100 100" class="darts" role="img" aria-label="Dart board">${RINGS.map(([r, c]) => `<circle r="${r}" fill="${c}"/>`).join('')}<g class="hits"></g><g class="cross"><circle r="5" fill="none" stroke="#ffc83d" stroke-width="1.6"/><path d="M-9 0h5M4 0h5M0-9v5M0 4v5" stroke="#ffc83d" stroke-width="1.6"/></g></svg>`;
// Three darts. The cross never stands still, and it swings more when you are tired.
function throwDarts(el, steady, done) {
  el.innerHTML = `${board}<p class="score-line" aria-live="polite">Three darts</p><button class="go big-btn">Throw</button>`;
  const cross = el.querySelector('.cross'),
    line = el.querySelector('.score-line'),
    btn = el.querySelector('button');
  let n = 0,
    sum = 0,
    t = Math.random() * 9,
    busy = 0,
    x = 0,
    y = 0;
  const swing = () => 30 + (1 - steady) * 16;
  btn.focus({ preventScroll: true });
  const go = () => {
    if (busy || n > 2) return;
    const r = Math.hypot(x, y),
      p = RINGS.findLast(o => r <= o[0])?.[2] || 0;
    n++;
    sum += p;
    busy = 0.6;
    knock('dart', 1);
    el.querySelector('.hits').innerHTML +=
      `<circle cx="${x}" cy="${y}" r="2.4" fill="#ffc83d" stroke="#22303a" stroke-width=".8"/>`;
    line.textContent = `${p ? `${p} points` : 'In the wall'}. ${sum} in all`;
  };
  btn.onclick = go;
  el.querySelector('svg').onpointerdown = go;
  return dt => {
    if (busy) {
      busy = Math.max(0, busy - dt);
      if (!busy && n > 2) done(sum);
      return;
    }
    t += dt * (1 + n * 0.18);
    x = Math.sin(t * 2.3) * swing();
    y = Math.sin(t * 3.1 + 1) * swing();
    cross.setAttribute('transform', `translate(${x} ${y})`);
  };
}

const tired = sim => (sim.steady < 1 ? '<p class="warn">You are tired. Your hand shakes, so the aim moves.</p>' : '');
const strange = sim =>
  sim.atSchool && sim.weekday < 5 && sim.minuteOfDay > 420 && sim.minuteOfDay < 840 && !sim.s.today.class
    ? '<p class="warn">It is class time. Somebody may see you here and tell your parents.</p>'
    : '';
// Pool, here and on your phone, see ui/pool-app.js.
export const isLong = () => long;
export const setLong = v => (long = v);
export const lengths = click =>
  `<div class="pickers" role="group" aria-label="How long"><button data-do="${click}:7" class="${long ? 'on' : ''}" aria-pressed="${long}">Full, 7 balls each</button><button data-do="${click}:" class="${long ? '' : 'on'}" aria-pressed="${!long}">Short, 3 balls each</button></div>`;
export const poolHelp = `<details><summary>How to play</summary><ul>
  <li>Drag to turn the stick, or tap where you want to aim. Pull the bar on the right, then let go. On a keyboard: arrows, and hold space.</li>
  <li>Tap the white ball in the corner to choose where you hit it. High: it follows. Low: it comes back. Left and right: English, which changes how it leaves a cushion. The blue line shows where the white ball goes.</li>
  <li>The first ball you put in after the break decides: solids (1 to 7) or stripes (9 to 15). Put all of yours in, then the 8.</li>
  <li>Hit your own ball first, and a ball must go in or touch a cushion after that. Otherwise it is a foul. The white ball in a pocket is a foul too.</li>
  <li>After a foul, the other one puts the white ball where they want.</li>
  <li>The 8 must fall in the pocket that you chose. Too early, in another pocket or with a foul, and you lose.</li>
  <li>The more you play, the longer the lines get. The button Lines makes them short, or turns them off.</li></ul></details>`;
export const gameWindows = {
  pool: () => {
    const sim = g.sim,
      s = sim.s,
      fee = balance.play.cost.pool;
    return `<h2>Play pool</h2><p>The table is ${money(fee)} a game. You have ${money(s.cash)}.</p>${tired(sim)}${strange(sim)}
      ${lengths('poollength')}
      ${Object.entries(RIVALS)
        .map(
          ([
            id,
            r,
          ]) => `<div class="rival">${face(r.name)}<div><b>${r.name}</b><small>${esc(r.about)}${s.beaten[id] ? ` You won ${s.beaten[id]} time${s.beaten[id] > 1 ? 's' : ''}.` : ''}</small>
          <span class="stakes">${r.stakes
            .map(v => {
              const why = sim.whyStake(id, v);
              return `<button data-do="rack:${id},${v}" ${why ? 'disabled' : ''}>${v ? money(v) : 'For fun'}</button>`;
            })
            .join('')}</span></div></div>`,
        )
        .join('')}
      ${poolHelp}
      <div class="foot"><button class="quiet" data-do="close">Not now</button></div>`;
  },
  darts: () =>
    `<h2>Darts</h2><p>Three darts. ${balance.play.dartsPrizeFrom} points or more wins ${money(balance.play.dartsPrize)}. Your best is ${g.sim.s.best.darts}.</p>${tired(g.sim)}<div id="arena"></div>`,
  rush: () =>
    `<h2>Okada Rush</h2><p>Three lanes, no brakes. Change lane before you hit something. Coins give 20 metres more.</p><p>Your best is ${g.sim.s.best.rush} m. Petit Loic has 1,240.</p>${strange(g.sim)}<div class="foot"><button class="go" data-do="ride:">Start</button></div>`,
  table: () => '<div id="arena" class="hud"></div>',
  ride: () => '<div id="arena" class="hud ride"></div>',
  gamedone: () =>
    `<h2>${last.title}</h2>${last.lines.map(l => `<p>${l}</p>`).join('')}<div class="foot">${last.again ? `<button class="quiet" data-do="again:${last.again}">Play again</button>` : ''}<button class="go" data-do="close">Done</button></div>`,
};
// A window has just been opened: start what moves in it. Returns nothing.
export const gameStarts = {
  darts() {
    g.play = throwDarts(arena(), g.sim.steady, n => {
      const r = g.sim.dartsDone(n);
      finish(
        `${n} points`,
        [
          r.prize ? `You won ${money(r.prize)}.` : `${balance.play.dartsPrizeFrom} points win a prize.`,
          r.record && 'Your best so far!',
        ],
        r.prize || r.record,
        'darts',
      );
    });
  },
};
export function finish(title, lines, good, again) {
  last = { title, lines: lines.filter(Boolean), again };
  if (good) g.cheer();
  g.open('gamedone');
  g.save();
}
function ride(work) {
  g.open('ride');
  g.world.setShow(
    openRide(arena(), g.sim.s.best.rush, n => {
      if (!work) {
        const r = g.sim.rushDone(n);
        return finish(
          `${n} metres`,
          [
            r.record ? 'Your best so far!' : `Your best is ${g.sim.s.best.rush}.`,
            n > 1240 && 'Petit Loic is not talking to you any more.',
          ],
          r.record,
          'rush',
        );
      }
      const r = g.sim.okadaDone(n);
      finish(
        r.repair ? 'You fell' : `You earned ${money(r.pay)}`,
        [
          r.repair
            ? `Only ${n} metres. You earned ${money(r.pay)}, and the repair is ${money(r.repair)}.`
            : `Three hours on the road, and ${n} metres in your best ride.`,
          !g.sim.has('bike') && 'The owner of the bike keeps a part. With your own motorbike you earn more.',
        ],
        !r.repair,
      );
    }),
  );
}
export const gameClicks = {
  // In Settings. The table has its own button.
  aimlines() {
    nextLines();
    g.open('help');
  },
  poollength(v) {
    setLong(!!v);
    g.open('pool');
  },
  rack(arg) {
    const [rival, stake] = arg.split(','),
      sim = g.sim;
    if (!sim.startPool(rival, +stake)) return;
    g.save();
    g.open('table');
    g.world.setShow(
      openTable(
        { rival, each: long ? 7 : 3, steady: sim.steady, practice: sim.practice, fresh: !sim.s.poolGames },
        arena(),
        (won, gaveUp) => {
          const r = sim.endPool(won);
          finish(
            won ? 'You win!' : gaveUp ? 'You gave up' : `${RIVALS[rival].name} wins`,
            [
              gaveUp ? '' : `<b>${esc(RIVALS[rival].name)}:</b> “${esc(won ? RIVALS[rival].lose : RIVALS[rival].win)}”`,
              r.cash ? `You take ${money(r.cash)} from the table.` : r.lost && `You lost ${money(r.lost)}.`,
              r.first,
              sim.practice < 1 && !gaveUp && `Your eye is getting better: ${pct(sim.practice)}%.`,
            ],
            won,
            'pool',
          );
        },
      ),
    );
  },
  ride() {
    ride(false);
  },
  // The paid ride, from the Jobs app.
  okada() {
    if (g.sim.whyOkada()) return;
    g.sim.startOkada();
    ride(true);
  },
  // Another game: pay again.
  again(id) {
    if (id === 'poolapp') return g.follow('app:pool');
    if (id === 'pool') return g.sim.whyPlay('pool') ? cannot('pool') : g.open('pool');
    if (g.sim.whyPlay(id)) return cannot(id);
    g.sim.payGame(id);
    g.open(id);
  },
};
function cannot(id) {
  g.toast(g.sim.whyPlay(id));
  g.close();
}
