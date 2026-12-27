// Your laptop: a window that looks like its screen. The clock goes on while it is open, so you see your work happen,
// and your clicks help. The rules are in rules/laptop.js, the words in laptop.js.
import { FIRST_START } from '../computers.js';
import { TINY, CHOICES, GAPS, PROGRAM } from '../laptop.js';
import { g, balance, store, SET } from './state.js';
import { esc, num, svg, clock, gainOf } from './parts.js';
import { knock } from './audio.js';
import { forgetRun, pyClicks, pyFollow, pyListen, pyMove, pyOffer, pyState, pyTitle, pyView } from './programs.js';
import { trainView, trainState, trainMove, trainPage } from './training.js';

const ICONS = {
  code: ['Code', '#2563c9', '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'],
  bugs: [
    'Bugs',
    '#c2410c',
    '<ellipse cx="12" cy="14" rx="5" ry="6.500"/><path d="M9 8a3 3 0 0 1 6 0M12 8v12M7 12H3M7 16l-3.500 2.500M17 12h4M17 16l3.500 2.500M8.500 4L10 6M15.500 4L14 6"/>',
  ],
  python: ['Python', '#7a5cff', '<path d="M4 5h16v14H4zM7.500 9.500l3 2.500-3 2.500M12.500 15h4"/>'],
  app: [
    'Your app',
    '#13807b',
    '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M3 9h18M6 6.500h.01M9 6.500h.01"/>',
  ],
  ai: ['AI training', '#111', '<path d="M3 18l5-3 4 1 9-11M3 21h18M3 3v18"/>'],
};
let at = 'code', // which program is open
  gap = 0, // which gap of the code you look at
  order = [0, 1, 2], // and how its three pieces are mixed
  last = null, // what your last click did: { text, good, why }
  typed = 0, // how much of the code is on the screen
  ask = '', // the question that you see, a name in CHOICES
  answer = null; // and what you chose: { code, means, good, text }
const mix = () => {
  gap = (gap + 1 + Math.floor(Math.random() * 4)) % GAPS.length;
  order = [0, 1, 2].sort(() => Math.random() - 0.5);
  answer = null;
  // First what your app does not have yet.
  const all = Object.keys(CHOICES).filter(id => id !== ask),
    fresh = all.filter(id => !g.sim.s.appParts.includes(id)),
    from = fresh.length ? fresh : all;
  ask = from[Math.floor(Math.random() * from.length)];
};
const program = () => PROGRAM.replaceAll('{App}', g.sim.s.name);
// A little colour for the code.
const paint = code =>
  code.replace(
    /(\/\/.*)|('.*?')|\b(import|from|const|let|if|return|async|await|for|of|while|new|try|catch|else)\b|\b(\d+)\b|[<>&"]/g,
    (x, note, text, word, n) =>
      note || text || word || n ? `<i class="${note ? 'n' : text ? 's' : word ? 'k' : 'd'}">${esc(x)}</i>` : esc(x),
  );

/* ---- what you build ---- */
// Your app so far: a picture for each thing that it can do.
const mini = parts =>
  `<button class="mini" data-do="laptop:app" aria-label="Your app: it can do ${parts.length} of ${Object.keys(CHOICES).length} things"><b>${esc(g.sim.s.name)}</b><span>${Object.entries(
    CHOICES,
  )
    .map(
      ([id, x]) =>
        `<i class="${parts.includes(id) ? (answer?.good && id === ask ? 'on new' : 'on') : ''}">${svg(x.icon)}</i>`,
    )
    .join('')}</span></button>`;
const goal = sim =>
  `<div class="lp-goal"><div><small>You are building</small><b>${esc(sim.s.name)}</b><p>${esc(sim.idea.name)}</p><div class="bar"><i></i></div><small data-n="goal"></small></div>${mini(sim.s.appParts)}</div>`;
// The points come in while you work. Only this text moves, so that the buttons below stay where they are.
function moveGoal(el, sim) {
  const next = sim.nextLevel,
    { points } = sim.s,
    text = next ? `${num(points)} of ${num(next.pointsToReach)} points. ${gainOf(sim)}` : 'Every level is done.',
    out = el.querySelector('[data-n="goal"]');
  if (!out || out.textContent === text) return;
  out.textContent = text;
  el.querySelector('.lp-goal .bar i').style.width =
    `${next ? Math.min(100, (points / next.pointsToReach) * 100) : 100}%`;
}
// The file of your app: the good answers that you gave, and what each one means.
const ownCode = parts =>
  [`// ${g.sim.s.name}`, ...parts.map(id => `\n// ${CHOICES[id].picks[0][2]}\n${CHOICES[id].picks[0][1]}`)].join('\n');
const plainFoot = sim => {
  if (!ask) mix(); // the first time that you open it
  if (answer)
    return `<p class="${answer.good ? 'yes' : 'no'}">${esc(answer.text)}${answer.good ? `. ${esc(CHOICES[ask].part)}` : ''}</p><p><small>What this code means</small><br />${esc(answer.means)}</p>${sim.laptopReady ? '<button class="go" data-do="nextask">Next question</button>' : '<div class="bar wait"><i></i></div>'}`;
  if (!sim.laptopReady)
    return '<p>You are writing. The next question comes in a moment.</p><div class="bar wait"><i></i></div>';
  return `<p>${esc(CHOICES[ask].ask)}</p><div class="picks">${order.map(i => `<button data-do="tellapp:${i}">${esc(CHOICES[ask].picks[i][0])}</button>`).join('')}</div>`;
};

/* ---- the programs ---- */
const start = (id, label) => {
  const why = g.sim.why(id);
  return `<button class="go" data-do="laptopwork:${id}" ${why ? 'disabled' : ''}>${esc(why || label)}</button>`;
};
const note = () =>
  last ? `<p class="${last.good ? 'yes' : 'no'}">${esc(last.text)}${last.why ? `. ${esc(last.why)}` : ''}</p>` : '';
const VIEW = {
  code(sim) {
    const on = sim.laptopWork === 'build',
      real = g.settings.realCode,
      [line, parts] = GAPS[gap];
    if (!sim.idea)
      return `<div class="lp-middle"><b>An empty file</b><p>First choose what you want to build.</p><button class="go" data-do="ideas">Choose</button></div>`;
    return `${goal(sim)}${pyOffer(sim)}<pre class="editor${real ? '' : ' plain'}" aria-hidden="true"></pre><div class="lp-foot">${
      !on
        ? `<p>${real ? 'Fill the gaps in the code.' : 'You decide what your app does, in plain words. The laptop writes the code.'}</p>${start('build', 'Start building')}`
        : !real
          ? plainFoot(sim)
          : sim.laptopReady
            ? `<p>What goes in the gap?</p><code>${paint(line).replace('___', '<u>&nbsp;?&nbsp;</u>')}</code><div class="pieces">${order.map(i => `<button data-do="piece:${i}">${esc(parts[i])}</button>`).join('')}</div>`
            : `${note() || '<p>You are writing.</p>'}<div class="bar wait"><i></i></div>`
    }</div>`;
  },
  bugs(sim) {
    const n = Math.ceil(sim.s.bugs),
      on = sim.laptopWork === 'fix';
    return `<div class="field">${Array.from(
      { length: Math.min(8, n) },
      (_, i) =>
        `<button class="lp-bug" data-do="squash" aria-label="Hit this bug" style="left:${8 + ((i * 37) % 70)}%;top:${10 + ((i * 53) % 66)}%;animation-delay:${-i * 0.9}s">${svg(ICONS.bugs[2])}</button>`,
    ).join('')}${n ? '' : '<div class="lp-middle"><b>No bugs</b><p>Enjoy it. It never lasts.</p></div>'}</div>
      <div class="lp-foot"><p>${n} bug${n === 1 ? '' : 's'}. Bugs send your users away.${sim.s.payButton.down ? ' One of them stops your payments. Nobody can pay you now.' : ''}</p>${on ? note() || '<p>Hit them when they stop.</p>' : n ? start('fix', 'Start fixing') : ''}</div>`;
  },
  app(sim) {
    const { s } = sim;
    if (!sim.idea) return VIEW.code(sim);
    return `<div class="browser"><div class="url">${esc(s.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'my')}.app</div><div class="site"><h3>${esc(s.name)}</h3><p>${esc(sim.idea.name)}</p>${sim.launched ? '<span class="lp-cta">Join</span>' : '<span class="lp-cta">Coming soon</span>'}${s.appParts.length ? `<div class="can">${s.appParts.map(id => `<span>${svg(CHOICES[id].icon)}${esc(CHOICES[id].part)}</span>`).join('')}</div>` : ''}</div>
      <div class="cells"><div><small>Users</small><b>${num(s.users)}</b></div><div><small>They pay</small><b>${num(sim.paying)}</b></div><div><small>Hype</small><b>${Math.round(s.hype)}</b></div><div><small>Bugs</small><b>${Math.ceil(s.bugs)}</b></div></div></div>
      <div class="lp-foot lp-row">${start('promote', 'Tell people about it')}<button class="quiet" data-do="dash">All the numbers</button></div>`;
  },
  python: sim => pyView(sim),
  ai: sim => trainView(sim, small),
};
function small(sim) {
  const { run, runs } = sim.s;
  if (!run)
    return `<div class="models"><p>Train a small model on your own computer. You have ${num(sim.compute)} compute. While it learns, nobody can rent your machines.</p>${Object.entries(
      TINY,
    )
      .map(([id, x]) => {
        const h = balance.laptop.models[id] / sim.compute;
        return `<button data-do="trainrun:${id}"><b>${esc(x.name)}</b><small>${esc(x.line)}</small><em>${runs.includes(id) ? 'Trained. Again: ' : ''}about ${h < 1 ? 'less than an hour' : h < 48 ? `${Math.ceil(h)} hours` : `${Math.ceil(h / 24)} days`}</em></button>`;
      })
      .join('')}</div>`;
  const x = TINY[run.id];
  return `<div class="train"><canvas width="640" height="230" role="img" aria-label="How many mistakes it still makes"></canvas>
      <div class="cells"><div><small>Mistakes</small><b data-n="loss"></b></div><div><small>Done</small><b data-n="part"></b></div><div><small>Compute</small><b data-n="compute"></b></div><div><small>Heat</small><b data-n="heat"></b></div></div>
      <div class="out"><small>${esc(x.name)} says</small><p data-n="says"></p></div></div>
      <div class="lp-foot lp-row"><button class="quiet" data-do="machines:">Look at the machines</button><button class="quiet" data-do="trainstop">Stop it</button></div>`;
}
// The old laptop stopped in the middle of your work.
const hung = sim =>
  `<div class="lp-hung" role="status"><i></i><b>Not responding</b><p>${esc(sim.s.pc.line)}</p>${sim.s.pc.hit ? '' : '<button class="go" data-do="hitlaptop">Hit it on the side</button>'}</div>`;
// The first start of a computer that you bought: your app opens on the old one and on the new one.
const firstStart = id => {
  const { secs, line } = FIRST_START[id],
    one = (name, n, cls) =>
      `<div class="lp-race ${cls}"><small>${name}</small><div class="bar"><i style="animation-duration:${n / 2}s"></i></div><b>${n} second${n > 1 ? 's' : ''}</b></div>`;
  return `<div class="lp-first"><h2>${esc(balance.shop[id].name)}</h2><p>${esc(line)}</p><h3>Opening ${esc(g.sim.s.name)}</h3>${one('Your old laptop', 14, 'old')}${one('This one', secs, 'new')}<button class="go" data-do="switchon">Start working</button></div>`;
};
const stops = sim => sim.hangs && ['code', 'bugs'].includes(at);
const inside = () => {
  const { sim } = g;
  if (sim.s.pc.fresh) return firstStart(sim.s.pc.fresh);
  return `<div class="lp-bar"><b>${at === 'python' ? esc(pyTitle()) : ICONS[at][0]}</b><span></span>${at === 'code' && sim.idea ? `<button data-do="realcode">${g.settings.realCode ? 'Plain words' : 'I can code'}</button>` : ''}</div><div class="lp-body">${VIEW[at](sim)}${stops(sim) ? hung(sim) : ''}</div>
    <nav class="lp-dock">${Object.entries(ICONS)
      .map(
        ([id, [name, color, d]]) =>
          `<button data-do="laptop:${id}" aria-pressed="${id === at}"><span style="background:${color}">${svg(d)}</span>${name}</button>`,
      )
      .join('')}</nav>`;
};
export const laptopWindow = () =>
  `<div class="laptop ${['gamingPc', 'proPc'].includes(g.sim.deskSetup.computer) ? 'pc' : g.sim.power < 2 ? 'worn' : ''}"><button class="lp-close" data-do="close" aria-label="Close the laptop">✕</button><div class="lp-screen" id="lp">${inside()}</div><div class="lp-deck" aria-hidden="true"><i></i></div></div>`;

/* ---- it moves ---- */
let was = ''; // what the screen showed, to draw it again only when something changed
const state = sim =>
  at === 'python'
    ? `python,${pyState(sim)}`
    : [
        at,
        sim.laptopWork,
        stops(sim) && sim.s.pc.line,
        sim.laptopReady,
        Math.ceil(sim.s.bugs),
        !!sim.s.run,
        sim.why('build'),
        sim.why('fix'),
        !!sim.whyPrograms,
        !!sim.s.payButton.down,
        at === 'ai' && trainState(sim),
        at === 'app' && Math.floor(sim.s.users + sim.s.hype),
      ].join();
const redraw = () => {
  const el = document.getElementById('lp');
  if (!el) return;
  const y = ['.wk-code', '.py-people'].map(q => [q, el.querySelector(q)?.scrollTop || 0]);
  was = state(g.sim);
  el.innerHTML = inside();
  for (const [q, top] of y) if (top && el.querySelector(q)) el.querySelector(q).scrollTop = top;
  if (at === 'python') pyFollow();
  move(0);
};
// From 1, all wrong, down to almost nothing. It shakes, as it does in real life.
const shake = n => {
  const v = Math.sin(n * 127.1) * 43758.5;
  return v - Math.floor(v) - 0.5;
};
const loss = p => 0.05 + 0.9 * Math.exp(-4.2 * p) + shake(Math.round(p * 1500)) * (0.03 + 0.1 * Math.exp(-3 * p));
let time = 0;
// Puts code on the screen, only when it is new. most: how many lines, the last ones.
function write(editor, text, most = Infinity) {
  if (editor.text === text) return;
  editor.text = text;
  const lines = text.split('\n'),
    from = Math.max(0, lines.length - most);
  editor.innerHTML = lines
    .slice(from)
    .map((l, i) => `<div><span>${from + i + 1}</span>${paint(l)}</div>`)
    .join('');
  editor.lastChild.insertAdjacentHTML('beforeend', '<b class="cursor"></b>');
  editor.scrollTop = editor.scrollHeight;
}
function chart(c, p) {
  const x = c.getContext('2d'),
    W = c.width,
    H = c.height,
    px = q => 14 + (q * (W - 28)) / Math.max(0.12, p * 1.12),
    py = v => H - 14 - v * (H - 34);
  x.clearRect(0, 0, W, H);
  x.strokeStyle = '#2a2f42';
  x.lineWidth = 1;
  for (let i = 0; i < 5; i++) x.strokeRect(0, 12 + i * 50, W, 0);
  x.strokeStyle = '#9d7bff';
  x.lineWidth = 3;
  x.lineJoin = 'round';
  x.beginPath();
  for (let i = 0; i <= 160; i++) x.lineTo(px((i / 160) * p), py(loss((i / 160) * p)));
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(px(p), py(loss(p)), 5 + Math.sin(time * 5) * 1.5, 0, 7);
  x.fill();
}
function move(dt) {
  const { sim } = g,
    el = document.getElementById('lp');
  if (!el) return;
  time += dt;
  if (sim.s.pc.fresh || stops(sim)) {
    if (state(sim) !== was) redraw(); // nothing else moves
    return;
  }
  if (state(sim) !== was) {
    if (sim.laptopReady && at === 'code' && !answer && !was.includes('build,true')) mix();
    return redraw();
  }
  el.querySelector('.lp-bar span').textContent = clock(sim.minuteOfDay);
  if (at === 'python') return pyMove(el, dt);
  moveGoal(el, sim);
  const editor = el.querySelector('.editor');
  if (editor?.classList.contains('plain')) {
    // Your own code. The answer that you gave last writes itself, a wrong one goes away again.
    typed += dt * 34;
    const parts = sim.s.appParts.filter(id => !(answer?.good && id === ask));
    write(
      editor,
      ownCode(parts) + (answer ? `\n\n// ${answer.means}\n${answer.code.slice(0, Math.floor(typed))}` : '\n'),
    );
  } else if (editor) {
    if (sim.laptopWork === 'build') typed += dt * 34;
    const all = program();
    write(editor, all.slice(0, 120 + (Math.floor(typed) % all.length)), 16);
  }
  const wait = el.querySelector('.wait i');
  if (wait) wait.style.width = `${Math.min(100, 100 - ((sim.s.laptopNext - sim.s.t) / sim.laptopGap) * 100)}%`;
  if (at === 'ai' && trainPage() !== 'small') trainMove(el);
  else if (at === 'ai' && sim.s.run) {
    const p = sim.runPart,
      { says } = TINY[sim.s.run.id],
      put = (k, v) => (el.querySelector(`[data-n="${k}"]`).textContent = v);
    chart(el.querySelector('canvas'), p);
    put('loss', `${(loss(p) * 100).toFixed(1)}%`);
    put('part', `${(p * 100).toFixed(1)}%`);
    put('compute', num(sim.compute));
    put('heat', `${sim.plugged.length ? sim.machineHeat : 58 + Math.round(3 * Math.sin(time))} °C`);
    put('says', says[Math.min(says.length - 1, Math.floor(p * says.length))]);
  }
}
pyListen(redraw);
export const laptopStarts = {
  laptop() {
    if (!ask) mix();
    was = state(g.sim);
    g.play = move;
    move(0);
  },
};
export const laptopClicks = {
  ...Object.fromEntries(
    Object.entries(pyClicks).map(([name, click]) => [
      name,
      arg => {
        click(arg);
        redraw();
      },
    ]),
  ),
  laptop(id) {
    if (at !== id) forgetRun();
    if (id === 'pay') id = 'python'; // from a notification in an older save
    if (ICONS[id]) at = id;
    last = null;
    g.modalOpen === 'laptop' ? redraw() : g.open('laptop');
  },
  laptopwork(id) {
    const why = g.sim.enqueue(id);
    if (why) return g.toast(why);
    last = null;
    g.keepGoing();
    redraw();
  },
  piece(i) {
    const good = +i === 0,
      text = g.sim.laptopClick(good);
    if (!text) return;
    last = { text, good, why: GAPS[gap][2] };
    g.beep(...(good ? [523, 784] : [220]));
    mix();
    redraw();
  },
  // Your answer in plain words.
  tellapp(i) {
    const [, code, means] = CHOICES[ask].picks[i],
      good = +i === 0,
      text = g.sim.laptopClick(good, ask);
    if (!text) return;
    answer = { code, means, good, text };
    typed = 0;
    g.beep(...(good ? [523, 784] : [220]));
    redraw();
  },
  nextask() {
    mix();
    redraw();
  },
  realcode() {
    g.settings.realCode = !g.settings.realCode;
    store.set(SET, g.settings);
    last = answer = null;
    redraw();
  },
  hitlaptop() {
    knock('dart');
    g.sim.hitLaptop();
    redraw();
  },
  switchon() {
    g.sim.switchOn();
    g.beep(523, 659, 784);
    redraw();
    g.save();
  },
  squash() {
    const text = g.sim.laptopClick(true);
    if (!g.sim.laptopWork) return g.toast('Press Start fixing first');
    knock('dart');
    last = text ? { text, good: true } : { text: 'It ran away. Wait a little', good: false };
    redraw();
  },
  trainrun(id) {
    g.sim.startRun(id);
    redraw();
    g.save();
  },
  trainstop() {
    g.sim.stopRun();
    redraw();
    g.save();
  },
};
