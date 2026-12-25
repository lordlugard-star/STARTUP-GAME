// Building the Pay button on your laptop: your code on one side, your app on the other, and what you do in one shows in
// the other. The rules are in rules/pay-button.js, the words in pay-button.js.
import { PAINTS, LABELS, STEPS, FAULTS, CHECKS } from '../pay-button.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';

const STEP = 0.42; // seconds between two lines of the log
let run = null, // your last tap: what tryPay gave, and how far it is: { ...result, at, time, who, done }
  note = '', // what comes of the last thing that you did
  found = false, // you have the wrong line, now you change it
  swap = false, // the two changes the other way round
  shipped = null, // what shipPay gave, until you close it
  drag = false; // your finger is on the button

const forget = () => {
  run = null;
  note = '';
  found = false;
};
// While you drag, the page must not be drawn again: the button would jump out of your hand.
export const payHeld = () => drag;
export const leavePay = () => {
  forget();
  shipped = null;
};

/* ---- your app ---- */
const buttonLook = w => {
  const [, back, ink] = PAINTS[w.color];
  return `left:${w.x}%;top:${w.y}%;background:${back};color:${ink}`;
};
// The screen of your app on a phone. sees: what it says now. act: what a tap on the button does, 'move' to drag it.
export function appScreen(sim, { sees = '', act = '', who = '' } = {}) {
  const { s } = sim,
    w = s.payButton,
    lines = (sim.app?.does || []).slice(0, 3),
    names = s.accounts.map(a => a.name);
  return `<div class="ph"><header>${esc(s.name)}${who ? `<small>${esc(who)}</small>` : ''}</header>
    ${lines.map((x, i) => `<p>${names[i] ? `<b>${esc(names[i])}</b> ` : ''}${esc(x)}</p>`).join('')}
    ${
      w.stage === 'new'
        ? ''
        : act
          ? `<button class="ph-pay ${act === 'move' ? 'move' : ''}" style="${buttonLook(w)}" ${act === 'move' ? 'aria-label="Your button. Drag it, or use the arrow keys"' : `data-do="${act}"`}>${esc(sim.payWords(w.label))}</button>`
          : `<span class="ph-pay" style="${buttonLook(w)}">${esc(sim.payWords(w.label))}</span>`
    }${sees ? `<div class="ph-say" role="status">${esc(sees)}</div>` : ''}</div>`;
}

/* ---- your code ---- */
const codeOf = (sim, paint, tap) => {
  const seen = sim.s.payButton.stage === 'steps' ? sim.payCode.length - 1 : -1;
  return `<div class="wk-code">${sim.payCode
    .map(({ id, code, means }, i) => {
      const inner = `<span>${i + 1}</span><code>${paint(code)}</code>${g.settings.realCode ? '' : `<small>${esc(means)}</small>`}`,
        cls = `wk-line${i === seen ? ' typed' : ''}${found && sim.payLineIsWrong(id) ? ' bad' : ''}`;
      return tap
        ? `<button class="${cls}" data-do="payline:${id}">${inner}</button>`
        : `<div class="${cls}">${inner}</div>`;
    })
    .join('')}</div>`;
};
// What the computer writes while your app runs.
const logOf = () =>
  `<div class="wk-log" role="log">${
    run
      ? `${run.log
          .slice(0, run.at)
          .map(l => `<div>${esc(l)}</div>`)
          .join('')}${run.done ? '' : '<b class="cursor"></b>'}`
      : ''
  }</div>`;

/* ---- under it: what you do now ---- */
const go = (what, label, cls = 'go') => `<button class="${cls}" data-do="${what}">${esc(label)}</button>`;
const FEET = {
  look(sim) {
    const w = sim.s.payButton;
    return `<p>Drag the button to its place. Choose its color and what it says.</p><div class="lp-row wk-row">${Object.entries(
      PAINTS,
    )
      .map(
        ([id, [name, back]]) =>
          `<button class="paint" data-do="paylook:color,${id}" aria-label="${name}" aria-pressed="${w.color === id}" style="background:${back}"></button>`,
      )
      .join('')}${Object.keys(LABELS)
      .map(x => `<button data-do="paylook:label,${x}" aria-pressed="${w.label === x}">${esc(sim.payWords(x))}</button>`)
      .join('')}${go('paynext', w.since ? 'Keep it like this' : 'It looks good')}</div>`;
  },
  steps(sim) {
    const { order } = sim.s.payButton;
    return `<p>${order.length ? 'And then?' : 'Somebody taps it. What does your app do first?'}</p><div class="wk-row">${Object.entries(
      STEPS,
    )
      .filter(([id]) => !order.includes(id))
      .map(([id, label]) => `<button data-do="paystep:${id}">${esc(label)}</button>`)
      .join('')}${order.length ? go('payagain', 'Start again', 'quiet') : ''}</div>`;
  },
  try() {
    if (run?.done) return `<p class="no">${esc(run.what)}</p>${go('payagain', 'Change the order')}`;
    return run ? '' : '<p>Your code is written. Now be the customer: tap the button in your app.</p>';
  },
  hunt(sim) {
    const w = sim.s.payButton,
      fault = FAULTS[w.bug];
    if (found)
      return `<p class="yes">You found it. What should this line do?</p><div class="wk-row">${(swap ? [1, 0] : [0, 1])
        .map(i => `<button data-do="payfix:${i}">${esc(fault.fixes[i][0])}</button>`)
        .join('')}</div>${note ? `<p class="no">${esc(note)}</p>` : ''}`;
    return `<p class="no">${esc(fault.what)}</p><p>${note ? esc(note) : 'One line of your code is wrong. Read what they mean, and tap it.'}</p>`;
  },
  ready(sim) {
    const w = sim.s.payButton,
      left = Object.keys(CHECKS).filter(id => !w.checks.includes(id));
    return `<p>${note ? `<b class="yes">${esc(note)}</b> ` : ''}${left.length ? 'Ship it now, fast and messy? Or test it first: slow, and clean.' : 'You tested everything. Send it out.'}</p><div class="wk-row">${left
      .map(
        id =>
          `<button data-do="paycheck:${id}">${esc(CHECKS[id].name)}<small>${balance.payButton.checkMinutes} minutes</small></button>`,
      )
      .join('')}${go('payship', left.length ? `Ship it, ${left.length} not tested` : 'Ship it')}</div>`;
  },
  live(sim) {
    const w = sim.s.payButton;
    return `<p>${note ? `<b class="yes">${esc(note)}</b> ` : ''}You built this. ${money(w.taken)} came in since it is there.</p><div class="wk-row">${go('paystart', 'Change how it looks', 'quiet')}${go('laptop:code', 'Go on building')}</div>`;
  },
};

/* ---- the whole page ---- */
// What you made, and what it changed.
const row = (label, a, b) => `<div><small>${label}</small><b>${a} → ${b}</b></div>`;
function shipCard(sim) {
  const { who, paid, before, after, words, skipped } = shipped,
    ready = sim.s.progress.wait.includes('paybutton');
  return `<div class="wk-made"><div>${appScreen(sim, { sees: 'Thank you!' })}</div><div><h3>You built this.</h3><p>${esc(who)} just paid you ${money(paid)} with it.</p><blockquote>${esc(words)}<small>${esc(who)}</small></blockquote>
    <div class="cells">${row('People who pay', num(before.paying), num(after.paying))}${row('Money a day', num(before.daily), num(after.daily))}</div>
    ${skipped ? `<p class="no">You skipped ${skipped} test${skipped > 1 ? 's' : ''}. Nobody knows what is still in there.</p>` : '<p class="yes">Every test is done. You can sleep.</p>'}
    <div class="wk-row">${ready ? go('social:tell,paybutton', 'Tell people about it') : ''}${go('paydone', 'Go on', ready ? 'quiet' : 'go')}</div></div></div>`;
}
export function payView(sim, paint) {
  const w = sim.s.payButton,
    hunts = sim.payHunts,
    busy = !!run && !run.done;
  if (shipped && !busy) return shipCard(sim);
  if (w.stage === 'new') {
    const why = sim.whyPayButton;
    return `<div class="lp-middle"><b>Your app has no Pay button</b><p>People call you, or bring the money by hand. Some forget. Build a button, and they pay in one tap.</p>${why ? `<p class="no">${esc(why)}.</p>` : go('paystart', 'Build it')}</div>`;
  }
  const atWork = !!sim.laptopWork || w.stage === 'live',
    looks = w.stage === 'look' && !hunts,
    tap = !busy && atWork && (hunts || ['ready', 'live'].includes(w.stage)),
    act = busy || !atWork || w.stage === 'steps' ? '' : looks ? 'move' : 'paytap',
    why = sim.why('build'),
    foot = busy
      ? ''
      : hunts && !sim.laptopWork
        ? `<p class="no">${esc(FAULTS[w.bug].what)}</p>${sit(why, 'Sit down and find it')}`
        : !atWork
          ? `<p>Your Pay button waits for you.</p>${sit(why, 'Go on with it')}`
          : FEET[hunts ? 'hunt' : w.stage](sim),
    down = w.down
      ? `<div class="wk-down"><b>Nobody can pay you now</b><p>${esc(w.down.by)}: "${esc(sim.payWords(FAULTS[w.bug].post))}"</p><p>Lost so far: <b data-n="lost"></b>. ${w.down.skipped ? 'You did not test this.' : 'Your app has many bugs, and one of them got in here.'}</p></div>`
      : '';
  return `${down}<div class="wk">${codeOf(sim, paint, tap)}<div class="wk-app">${appScreen(sim, { act, who: run?.who, sees: run?.done ? run.sees : '' })}${logOf()}</div></div><div class="lp-foot">${foot}</div>`;
}
const sit = (why, label) =>
  `<button class="go" data-do="laptopwork:build" ${why ? 'disabled' : ''}>${esc(why || label)}</button>`;

// What the page shows, to draw it again only when something changed.
export function payState(sim) {
  const { stage, color, label, order, bug, checks, down } = sim.s.payButton;
  return [
    stage,
    color,
    label,
    order,
    bug,
    checks,
    !!down,
    run?.at,
    run?.done,
    found,
    note,
    !!shipped,
    sim.laptopWork,
  ].join();
}
export function payMove(el, sim, dt) {
  const lost = el.querySelector('[data-n="lost"]'),
    { down } = sim.s.payButton;
  if (lost && down) lost.textContent = money(down.lost);
  if (!run || run.done || (run.time += dt) < STEP) return;
  run.time = 0;
  if (run.at < run.log.length) {
    run.at++;
    return g.beep(run.good ? 392 + run.at * 80 : 262);
  }
  run.done = true;
  run.end?.();
  g.beep(...(run.good ? [523, 784] : [220, 165]));
}
const show = (result, more) => {
  note = '';
  found = false;
  run = { ...result, at: 0, time: 0, ...more };
};

/* ---- dragging ---- */
const spot = (e, box) => ({
  x: ((e.clientX - box.left) / box.width) * 100,
  y: ((e.clientY - box.top) / box.height) * 100,
});
// Only the button and its line of code move, so it follows your finger at once.
function moveTo(b, at, paint) {
  const { sim } = g,
    w = sim.s.payButton;
  sim.shapePay(at);
  b.style.left = `${w.x}%`;
  b.style.top = `${w.y}%`;
  const i = sim.payCode.findIndex(l => l.id === 'place'),
    line = document.querySelectorAll('.wk-line')[i];
  if (!line) return;
  line.querySelector('code').innerHTML = paint(sim.payCode[i].code);
  if (line.querySelector('small')) line.querySelector('small').textContent = sim.payCode[i].means;
}
export function payDrags(paint) {
  addEventListener('pointerdown', e => {
    const b = e.target.closest?.('.ph-pay.move');
    if (!b) return;
    e.preventDefault();
    b.focus();
    b.setPointerCapture(e.pointerId);
    drag = true;
    const box = b.parentElement.getBoundingClientRect();
    b.onpointermove = m => moveTo(b, spot(m, box), paint);
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        () => {
          b.onpointermove = null;
          if (drag) g.save();
          drag = false;
        };
  });
  addEventListener('keydown', e => {
    const by = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key],
      b = e.target.closest?.('.ph-pay.move');
    if (!b || !by) return;
    e.preventDefault();
    const w = g.sim.s.payButton;
    moveTo(b, { x: w.x + by[0], y: w.y + by[1] }, paint);
  });
}

const points = n => (n ? `+${n} building points.` : '');
export const payClicks = {
  paystart() {
    forget();
    g.sim.startPayButton();
    if (!g.sim.laptopWork && !g.sim.why('build')) g.sim.enqueue('build');
    g.keepGoing();
  },
  paylook(arg) {
    const [what, v] = arg.split(',');
    g.sim.shapePay({ [what]: v });
  },
  paynext() {
    note = points(g.sim.payLooksGood());
    g.save();
  },
  paystep(id) {
    forget();
    g.sim.addPayStep(id);
    g.save();
  },
  payagain() {
    forget();
    g.sim.clearPaySteps();
  },
  paytap() {
    show(g.sim.tryPay());
  },
  payline(id) {
    const { sim } = g;
    if (found) return;
    if (sim.payLineIsWrong(id) || sim.spotPay(id)) {
      forget();
      found = true;
      swap = Math.random() < 0.5;
      return g.beep(523, 659);
    }
    note = sim.payHunts ? 'That line is right. Look at the others.' : 'This line is right.';
    g.beep(220);
  },
  payfix(i) {
    const { sim } = g,
      r = sim.fixPay(+i);
    note = r.text || '';
    if (!r.good) return g.beep(220);
    forget();
    note = `Fixed. ${points(r.points)}${r.lost ? ` It cost you ${money(r.lost)}.` : ''}`;
    g.beep(523, 659, 784);
    g.save();
  },
  paycheck(id) {
    const r = g.sim.checkPay(id);
    if (r) show(r, { end: () => (note = points(r.points)) });
    g.save();
  },
  payship() {
    const { sim } = g,
      r = sim.shipPay();
    if (!r) return;
    const done = [`${r.who} opens your app`, ...sim.tryPay().log, `+${money(r.paid)}`];
    shipped = r;
    show(
      { sees: 'Thank you!', log: done, good: true },
      {
        who: `on the phone of ${r.who}`,
        end() {
          g.confetti();
          g.beep(523, 659, 784, 1047);
        },
      },
    );
    g.save();
  },
  paydone: leavePay,
};
// The line on top of your code that brings you here.
export const payOffer = sim => {
  const w = sim.s.payButton;
  if (w.down) return go('laptop:pay', 'Nobody can pay you. Find the bad line', 'wk-offer bad');
  if (w.since) return go('laptop:pay', 'Your Pay button', 'wk-offer');
  return sim.payOpen
    ? go(
        'laptop:pay',
        w.stage === 'new' ? 'Build a Pay button with your own hands' : 'Go on with your Pay button',
        'wk-offer',
      )
    : '';
};
