// Your laptop: a window that looks like its screen. The clock goes on while it is open, so you see your work happen,
// and your clicks help. The rules are in rules/laptop.js, the words in laptop.js.
import { TINY, GAPS, PROGRAM } from '../laptop.js';
import { g, balance } from './state.js';
import { esc, num, svg, clock } from './parts.js';
import { knock } from './audio.js';

const ICONS = {
  code: ['Code', '#2563c9', '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'],
  bugs: [
    'Bugs',
    '#c2410c',
    '<ellipse cx="12" cy="14" rx="5" ry="6.500"/><path d="M9 8a3 3 0 0 1 6 0M12 8v12M7 12H3M7 16l-3.500 2.500M17 12h4M17 16l3.500 2.500M8.500 4L10 6M15.500 4L14 6"/>',
  ],
  app: [
    'Your app',
    '#13807b',
    '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M3 9h18M6 6.500h.01M9 6.500h.01"/>',
  ],
  ai: ['AI training', '#5a37c9', '<path d="M3 18l5-3 4 1 9-11M3 21h18M3 3v18"/>'],
};
let at = 'code', // which program is open
  gap = 0, // which gap of the code you look at
  order = [0, 1, 2], // and how its three pieces are mixed
  last = null, // what your last click did: { text, good, why }
  typed = 0; // how much of the code is on the screen
const mix = () => {
  gap = (gap + 1 + Math.floor(Math.random() * 4)) % GAPS.length;
  order = [0, 1, 2].sort(() => Math.random() - 0.5);
};
const program = () => PROGRAM.replaceAll('{App}', g.sim.s.name);
// A little colour for the code.
const paint = code =>
  code.replace(
    /(\/\/.*)|('.*?')|\b(import|from|const|let|if|return|async|await|for|of|while|new|try|catch|else)\b|\b(\d+)\b|[<>&"]/g,
    (x, note, text, word, n) =>
      note || text || word || n ? `<i class="${note ? 'n' : text ? 's' : word ? 'k' : 'd'}">${esc(x)}</i>` : esc(x),
  );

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
      [line, parts] = GAPS[gap];
    if (!sim.idea)
      return `<div class="lp-middle"><b>An empty file</b><p>First choose what you want to build.</p><button class="go" data-do="ideas">Choose</button></div>`;
    return `<pre class="editor" aria-hidden="true"></pre><div class="lp-foot">${
      !on
        ? `<p>${esc(sim.idea.name)}. ${sim.nextLevel ? `${num(sim.s.points)} of ${num(sim.nextLevel.pointsToReach)} points to: ${esc(sim.nextLevel.name)}.` : 'Every level is done.'}</p>${start('build', 'Start building')}`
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
      <div class="lp-foot"><p>${n} bug${n === 1 ? '' : 's'}. Bugs send your users away.</p>${on ? note() || '<p>Hit them when they stop.</p>' : n ? start('fix', 'Start fixing') : ''}</div>`;
  },
  app(sim) {
    const { s } = sim;
    if (!sim.idea) return VIEW.code(sim);
    return `<div class="browser"><div class="url">${esc(s.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'my')}.app</div><div class="site"><h3>${esc(s.name)}</h3><p>${esc(sim.idea.name)}</p>${sim.launched ? '<span class="lp-cta">Join</span>' : '<span class="lp-cta">Coming soon</span>'}</div>
      <div class="cells"><div><small>Users</small><b>${num(s.users)}</b></div><div><small>They pay</small><b>${num(sim.paying)}</b></div><div><small>Hype</small><b>${Math.round(s.hype)}</b></div><div><small>Bugs</small><b>${Math.ceil(s.bugs)}</b></div></div></div>
      <div class="lp-foot lp-row">${start('promote', 'Tell people about it')}<button class="quiet" data-do="dash">All the numbers</button></div>`;
  },
  ai(sim) {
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
  },
};
const inside = () => {
  const { sim } = g;
  return `<div class="lp-bar"><b>${ICONS[at][0]}</b><span></span></div><div class="lp-body">${VIEW[at](sim)}</div>
    <nav class="lp-dock">${Object.entries(ICONS)
      .map(
        ([id, [name, color, d]]) =>
          `<button data-do="laptop:${id}" aria-pressed="${id === at}"><span style="background:${color}">${svg(d)}</span>${name}</button>`,
      )
      .join('')}</nav>`;
};
export const laptopWindow = () =>
  `<div class="laptop"><button class="lp-close" data-do="close" aria-label="Close the laptop">✕</button><div class="lp-screen" id="lp">${inside()}</div><div class="lp-deck" aria-hidden="true"><i></i></div></div>`;

/* ---- it moves ---- */
let was = ''; // what the screen showed, to draw it again only when something changed
const state = sim =>
  [
    at,
    sim.laptopWork,
    sim.laptopReady,
    Math.ceil(sim.s.bugs),
    !!sim.s.run,
    sim.why('build'),
    sim.why('fix'),
    at === 'app' && Math.floor(sim.s.users + sim.s.hype),
  ].join();
const redraw = () => {
  const el = document.getElementById('lp');
  if (!el) return;
  was = state(g.sim);
  el.innerHTML = inside();
  move(0);
};
// From 1, all wrong, down to almost nothing. It shakes, as it does in real life.
const shake = n => {
  const v = Math.sin(n * 127.1) * 43758.5;
  return v - Math.floor(v) - 0.5;
};
const loss = p => 0.05 + 0.9 * Math.exp(-4.2 * p) + shake(Math.round(p * 1500)) * (0.03 + 0.1 * Math.exp(-3 * p));
let time = 0;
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
  if (state(sim) !== was) {
    if (sim.laptopReady && at === 'code' && !was.includes('build,true')) mix();
    return redraw();
  }
  el.querySelector('.lp-bar span').textContent = clock(sim.minuteOfDay);
  const editor = el.querySelector('.editor');
  if (editor) {
    if (sim.laptopWork === 'build') typed += dt * 34;
    const all = program(),
      lines = all.slice(0, 120 + (Math.floor(typed) % all.length)).split('\n'),
      from = Math.max(0, lines.length - 16);
    editor.innerHTML = lines
      .slice(from)
      .map(
        (l, i, all) =>
          `<div><span>${from + i + 1}</span>${paint(l)}${i === all.length - 1 ? '<b class="cursor"></b>' : ''}</div>`,
      )
      .join('');
  }
  const wait = el.querySelector('.wait i');
  if (wait) wait.style.width = `${Math.min(100, 100 - ((sim.s.laptopNext - sim.s.t) / balance.laptop.gap) * 100)}%`;
  if (at === 'ai' && sim.s.run) {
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
export const laptopStarts = {
  laptop() {
    was = state(g.sim);
    g.play = move;
    move(0);
  },
};
export const laptopClicks = {
  laptop(id) {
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
