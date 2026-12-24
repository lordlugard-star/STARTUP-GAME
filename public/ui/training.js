// The training program on your laptop: the examples, listening to them, and the plan. It looks like a tool, not like the
// rest of the game: white paper, black ink, and one colour for each kind of example, the same on every page.
// The rules are in rules/training.js, the words and the recordings in training.js.
import { money, ACTIONS } from '../sim.js';
import { CRACKS } from '../frontier.js';
import { FLAWS, PLACES, ADVICE, TEACHES, hitsOf } from '../training.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';
import { playTake } from './audio.js';
import { helpButton } from './guide.js';
import { filmButton, nightView, nightOpen, nightState, nightMove, nightSounds, leaveNight } from './night.js';

const PAGES = { examples: 'Examples', listen: 'Listen', plan: 'Plan', small: 'Small models' };
let page = 'examples',
  sound = null, // the recording that plays: { hits, secs, from, stop }
  heard = false, // you started the one that is on the screen
  sorted = null, // what the last one was, until you go on
  plan = null; // what you choose on the page Plan
export const trainPage = () => page;
// The window draws itself again when this changes.
export const trainState = sim => {
  const S = sim.s.study,
    a = sim.s.queue.find(x => x.id === 'record');
  return [
    page,
    S.on,
    S.testing,
    Object.keys(S.known).length,
    !!S.takes.length,
    a?.target,
    page === 'plan' && sim.compute,
    nightState(sim),
  ].join();
};
const stop = () => {
  sound?.stop();
  sound = null;
};
const colorOf = kind => g.sim.sources[kind].color;
const swatch = kind => `<i style="background:${colorOf(kind)}"></i>`;

/* ---- the pages ---- */
const AIM = `<p>An AI that understands people. Today it hears the words. You teach it the rest: the rhythm, the tone, the pauses, and what somebody feels.</p>`;
const pick = sim => {
  const { open } = sim.s.lab;
  if (!open.length)
    return `<div class="tr-page"><h3>What will you teach it?</h3><p>You need an idea first: something that AI cannot do yet. It comes from your own life, so keep your ears open.</p><button class="tr-main" data-do="${sim.s.lab.began ? 'frontier:' : 'train:small'}">${sim.s.lab.began ? 'See what AI cannot do' : 'Train a small model first'}</button></div>`;
  return `<div class="tr-page"><h3>What will you teach it?</h3>${AIM}<div class="tr-rows">${open
    .map(id => {
      const why = sim.whyStudy(id);
      return `<div class="tr-row"><div><b>${esc(CRACKS[id].name)}</b><p>${esc(CRACKS[id].can)}</p></div><button ${why ? 'disabled' : 'class="tr-main"'} data-do="study:${id}">${esc(why || 'Start with this')}</button></div>`;
    })
    .join('')}</div></div>`;
};
const amounts = sim => {
  const { have } = sim.s.study,
    most = Math.max(balance.training.examples, sim.examples);
  return `<div class="tr-amount" role="img" aria-label="${sim.examples} of ${balance.training.examples} examples">${Object.keys(
    sim.sources,
  )
    .map(k => `<i style="width:${((have[k] || 0) / most) * 100}%;background:${colorOf(k)}"></i>`)
    .join('')}</div>`;
};
const taught = (sim, kind) => {
  const { known, worth, testing } = sim.s.study;
  if (known[kind]) return TEACHES.find(([from]) => worth[kind] >= from)[1];
  return testing === kind ? 'Testing now' : 'Not tested';
};
const VIEW = {
  examples(sim) {
    const { study: S, queue } = sim.s,
      goes = queue.find(a => a.id === 'record')?.target;
    return `<div class="tr-page"><div class="tr-top"><div><h3>${num(sim.examples)} examples of people</h3><p>About ${balance.training.examples} make a good start. When it has heard them all, it should hear "I'm fine" and know that you are not.</p></div>${S.takes.length ? `<button class="tr-main" data-do="train:listen">Listen to ${S.takes.length} new recording${S.takes.length === 1 ? '' : 's'}</button>` : ''}</div>${amounts(sim)}
      <div class="tr-rows">${Object.entries(sim.sources)
        .map(([k, x]) => {
          const whyGo = goes === k ? 'On your way' : sim.why('record', k),
            whyTest = sim.whyTest(k);
          return `<div class="tr-row tr-kind">${swatch(k)}<div><b>${esc(x.name)}</b><p>${esc(x.teaches)}. ${esc(x.where)}.</p></div><div><b>${num(S.have[k] || 0)}</b><p>${taught(sim, k)}</p></div><button data-do="record:${k}" ${whyGo ? 'disabled' : ''}>${esc(whyGo || 'Go and record')}</button><button data-do="testkind:${k}" ${whyTest ? 'disabled' : ''}>${esc(whyTest || `Test, ${sim.testHours} h`)}</button></div>`;
        })
        .join('')}</div></div>`;
  },
  listen(sim) {
    const t = sorted || sim.s.study.takes[0];
    if (!t)
      return `<div class="tr-page"><h3>Nothing to listen to</h3><p>Go out and record something. People who work with you bring recordings too.</p><button class="tr-main" data-do="train:examples">Choose what to record</button></div>`;
    const left = sim.s.study.takes.length,
      x = sim.sources[t.kind];
    return `<div class="tr-page tr-listen"><div class="tr-top"><div><h3>${swatch(t.kind)}${esc(x.name)}</h3><p>${t.n} examples. ${left ? `${left} recording${left === 1 ? '' : 's'} to go.` : 'That was the last one.'}</p></div><button data-do="playtake">${heard ? 'Play again' : 'Play'}</button></div>
      <canvas class="tr-lane" role="img" aria-label="The sounds of this recording"></canvas>
      ${
        sorted
          ? `<div class="tr-told"><p><b>${sorted.right ? 'Good ear.' : sorted.keep ? 'That one was bad.' : 'That one was good.'}</b> ${esc(FLAWS[sorted.flaw] || 'A clean recording.')} ${sorted.keep ? `${t.n} examples more.` : 'You threw it away.'}</p><button class="tr-main" data-do="nexttake">${left ? 'Next' : 'Done'}</button></div>`
          : `<div class="tr-told"><p>${heard ? 'Is it clean? Wind, voices, a lost beat or a missing end teach it something wrong.' : 'Turn your sound on, and play it first.'}</p><button data-do="sorttake:" ${heard ? '' : 'disabled'}>Throw away</button><button class="tr-main" data-do="sorttake:keep" ${heard ? '' : 'disabled'}>Keep</button></div>`
      }</div>`;
  },
  plan(sim) {
    if (nightOpen(sim)) return nightView(sim);
    const S = sim.s.study,
      { nights } = balance.training;
    plan ||= S.plan
      ? { ...S.plan, kinds: [...S.plan.kinds] }
      : { kinds: Object.keys(sim.sources), place: 'home', nights: 3 };
    const F = sim.forecast(plan),
      chance = Math.round(F.chance * 100),
      why = sim.whyPlan(plan),
      price = [F.cash && money(F.cash), F.points && `${F.points} school points`].filter(Boolean).join(', ') || 'Free';
    return `${sim.whyFilm() ? '' : `<div class="tr-page tr-top tr-ready"><p><b>Your AI understands people.</b> Nobody out there knows yet.</p>${filmButton}</div>`}<div class="tr-page tr-plan"><div>
        <h4>Teach it with</h4><div class="tr-picks tr-two">${Object.entries(sim.sources)
          .map(
            ([k, x]) =>
              `<button data-do="plankind:${k}" aria-pressed="${plan.kinds.includes(k)}" ${S.have[k] ? '' : 'disabled'}>${swatch(k)}${esc(x.name)}<b>${num(S.have[k] || 0)}</b></button>`,
          )
          .join('')}</div>
        <h4>Where</h4><div class="tr-picks">${Object.entries(PLACES)
          .map(([id, x]) => {
            const no = sim.whyPlace(id),
              { cash, points } = sim.trainPrice({ place: id, nights: 1 });
            return `<button data-do="planplace:${id}" aria-pressed="${plan.place === id}" ${no ? 'disabled' : ''}><span>${esc(x.name)}<small>${esc(no || x.line)}</small></span><b>${num(sim.nightCompute(id))} compute<small>${cash ? `${money(cash)} a night` : points ? `${points} points a night` : ''}</small></b></button>`;
          })
          .join('')}</div>
        <h4>Nights</h4><div class="tr-nights"><button data-do="plannights:-1" aria-label="One night less" ${plan.nights > 1 ? '' : 'disabled'}>−</button><b>${plan.nights}</b><button data-do="plannights:1" aria-label="One night more" ${plan.nights < nights ? '' : 'disabled'}>+</button></div>
      </div><div class="tr-result"><h3>${chance}%</h3><p>chance to beat ${esc(sim.modelOf(sim.s.lab.best))} at understanding people</p>
        <div class="tr-scale" role="img" aria-label="Your model gets ${Math.round(F.from)} to ${Math.round(F.to)} of 100. The best AI today has ${S.today}."><i style="left:${F.from}%;width:${F.to - F.from}%"></i><b style="left:${S.today}%"></b></div>
        <dl><div><dt>Your model</dt><dd>${Math.round(F.from)} to ${Math.round(F.to)}</dd></div><div><dt>Best AI today</dt><dd>${S.today}</dd></div><div><dt>Price</dt><dd>${price}</dd></div><div><dt>Ready after</dt><dd>${plan.nights} night${plan.nights === 1 ? '' : 's'}</dd></div></dl>
        <p>${ADVICE[sim.adviceFor(plan)]}</p>
        <button class="tr-main" data-do="startplan" ${why ? 'disabled' : ''}>${esc(why || 'Start the training')}</button><p>It learns at night, from ${balance.night.from}:00.</p></div></div>`;
  },
};
// small: the page with the small models, which is in ui/laptop.js.
export const trainView = (sim, small) =>
  `<div class="tool"><nav class="tr-nav">${Object.entries(PAGES)
    .map(
      ([id, name]) =>
        `<button data-do="train:${id}" aria-pressed="${id === page}">${id === 'plan' && nightOpen(sim) ? 'Training' : name}${id === 'listen' && sim.s.study.takes.length ? ` (${sim.s.study.takes.length})` : ''}</button>`,
    )
    .join('')}${helpButton}</nav>${page === 'small' ? small(sim) : sim.s.study.on ? VIEW[page](sim) : pick(sim)}</div>`;

/* ---- the recording on the screen ---- */
// One block for each sound, on three lines. Bad ones look bad too, for everybody who plays without sound.
// now: where it is, in seconds, or below 0 when it does not play.
export function drawSounds(c, { hits, secs, flaw, seed, color }, now) {
  const x = c.getContext('2d'),
    r = Math.min(2, devicePixelRatio || 1),
    W = c.clientWidth,
    H = c.clientHeight,
    row = H / 3,
    px = s => (s / secs) * W;
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) {
    c.width = Math.round(W * r);
    c.height = Math.round(H * r);
  }
  x.setTransform(r, 0, 0, r, 0, 0);
  x.fillStyle = '#f1f3f4';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#c9ced1';
  for (const i of [1, 2]) x.fillRect(0, Math.round(i * row), W, 1);
  x.fillStyle = '#9aa2a7';
  if (flaw === 'noise')
    for (let i = 0; i < W; i += 3)
      x.fillRect(i, H / 2 - ((i * 7919 + seed) % 97) * H * 0.0045, 2, ((i * 7919 + seed) % 97) * H * 0.009);
  if (flaw === 'talk')
    for (let i = W * 0.2; i < W * 0.8; i += 4)
      x.fillRect(
        i,
        H / 2 - Math.abs(Math.sin(i / 17) * Math.sin(i / 61)) * H * 0.4,
        3,
        Math.abs(Math.sin(i / 17) * Math.sin(i / 61)) * H * 0.8,
      );
  x.fillStyle = color;
  for (const h of hits) {
    const on = now >= h.t && now < h.t + 0.14,
      tall = row * (0.25 + 0.5 * h.v) + (on ? row * 0.2 : 0);
    x.fillRect(px(h.t), (2 - h.row) * row + (row - tall) / 2, Math.max(on ? 9 : 6, px(h.len || 0) - 2), tall);
  }
  if (now >= 0) {
    x.fillStyle = '#111';
    x.fillRect(px(now), 0, 2, H);
  }
}
function drawTake(c, t) {
  const now = sound ? performance.now() / 1000 - sound.from : -1;
  // Drawn again only while it plays, or when it is new on the screen.
  if (c.done && !sound) return;
  c.done = !sound;
  const it = sound || hitsOf(t);
  drawSounds(c, { ...it, flaw: t.flaw, seed: t.seed, color: colorOf(t.kind) }, now);
  if (now > it.secs) stop();
}
// The recording is loud, so the music of the game waits.
export const listening = () => g.modalOpen === 'laptop' && ((page === 'listen' && !!sound) || nightSounds());
export function trainMove(el) {
  if (page === 'plan') return nightMove(el);
  const c = el.querySelector('.tr-lane'),
    t = sorted || g.sim.s.study.takes[0];
  if (c && t) drawTake(c, t);
}
function play() {
  const t = sorted || g.sim.s.study.takes[0];
  stop();
  if (!t) return;
  const { hits, secs } = hitsOf(t);
  sound = { hits, secs, from: performance.now() / 1000 + 0.05, stop: playTake(hits, secs, t.flaw) };
  heard = true;
}
const redraw = () => g.follow('laptop:ai');
export const trainClicks = {
  train(id) {
    if (PAGES[id]) page = id;
    stop();
    leaveNight();
    heard = false;
    sorted = plan = null;
    redraw();
  },
  study(id) {
    g.sim.startStudy(id);
    trainClicks.train('examples');
    g.save();
  },
  record(kind) {
    const why = g.sim.enqueue('record', kind);
    if (why) return g.toast(why);
    g.close();
    g.keepGoing();
    g.toast(`${ACTIONS.record.verb}: ${g.sim.sources[kind].name.toLowerCase()}`);
  },
  testkind(kind) {
    g.sim.startTest(kind);
    redraw();
    g.save();
  },
  playtake() {
    play();
    redraw();
  },
  sorttake(keep) {
    if (!heard || sorted) return;
    stop();
    sorted = g.sim.sortTake(!!keep);
    g.beep(...(sorted.right ? [523, 784] : [220]));
    redraw();
    g.save();
  },
  nexttake() {
    sorted = null;
    heard = false;
    if (g.sim.s.study.takes.length) play();
    else page = 'examples';
    redraw();
  },
  plankind(k) {
    plan.kinds = plan.kinds.includes(k) ? plan.kinds.filter(x => x !== k) : [...plan.kinds, k];
    redraw();
  },
  planplace(id) {
    plan.place = id;
    redraw();
  },
  plannights(n) {
    plan.nights = Math.max(1, Math.min(balance.training.nights, plan.nights + +n));
    redraw();
  },
  startplan() {
    const why = g.sim.whyPlan(plan);
    if (why) return g.toast(why);
    g.sim.startNight(plan);
    g.beep(262, 392, 523);
    redraw();
    g.save();
  },
};
// On the laptop, the keys work too: space plays, left throws away, right keeps.
document.getElementById('modal').addEventListener('keydown', e => {
  if (g.modalOpen !== 'laptop' || page !== 'listen' || e.repeat || e.target.closest('button')) return;
  const key = { ' ': 'playtake', ArrowLeft: 'sorttake', ArrowRight: 'sorttake' }[e.key];
  if (!key) return;
  e.preventDefault();
  if (sorted && key === 'sorttake') trainClicks.nexttake();
  else trainClicks[key](e.key === 'ArrowRight' ? 'keep' : '');
});
