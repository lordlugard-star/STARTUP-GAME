// The page of the training program while your AI learns: the line that climbs, what goes wrong, the builders on the internet,
// and the test at the end. The rules are in rules/night.js, the words and sounds in night.js.
import { TROUBLES, FAILS, FINE, attemptOf, answerTo } from '../night.js';
import { VIDEO } from '../offers.js';
import { g, balance } from './state.js';
import { esc, clock } from './parts.js';
import { playTake } from './audio.js';

const EACH = 1.4, // seconds between two answers from the internet
  now = () => performance.now() / 1000,
  $ = s => document.querySelector(`#modal ${s}`);
let sound = null, // what plays: { hits, secs, from, stop }
  askedAt = 0, // when you asked the internet, on the real clock
  step = 0, // of the test: 0 the rhythm, 1 "I am fine", 2 what it means
  taps = [], // when you tapped
  answer = null, // what your AI did with it
  said = '', // what it said to "I am fine"
  timer = 0,
  shown = null, // the result, once you saw it: { score, today, good, why }
  playing = false, // you play with an AI that is finished
  filming = false, // you make the video for the world
  words = VIDEO, // what you write under it
  sure = false; // you tapped Stop once

const N = () => g.sim.s.study.night,
  R = () => ((playing || filming) && { score: g.sim.s.study.mine, today: 0, seed: 7 }) || g.sim.s.study.ready || shown,
  how = () => {
    const r = R();
    return (r.good ?? r.score > r.today) ? 'good' : r.why;
  };
export const nightQuiet = () => {
  sound?.stop();
  sound = null;
};
export const nightSounds = () => !!sound;
// The clock waits while you look at a problem.
export const nightHolds = () => !!g.sim.s.study.night?.trouble && !!$('.nt-trouble');
// You opened another page.
export function leaveNight() {
  nightQuiet();
  clearTimeout(timer);
  shown = null;
  playing = filming = sure = false;
  step = 0;
  taps = [];
  answer = null;
  said = '';
}
export const nightOpen = sim => !!(sim.s.study.night || sim.s.study.ready || shown || playing || filming);
export const nightState = sim => {
  const S = sim.s.study,
    T = S.night?.trouble;
  return [
    !!S.night,
    S.night?.done,
    S.night?.log.length,
    S.night?.log.at(-1)?.t,
    sim.evening,
    sim.s.queue[0]?.id,
    T?.id,
    T?.out.length,
    T?.replies && Math.min(3, Math.floor((now() - askedAt) / EACH)),
    !!S.ready,
    step,
    !!answer,
    said,
  ].join();
};

/* ---- it learns ---- */
const fixButtons = (sim, T) =>
  T.order
    .filter(i => !T.out.includes(i))
    .map(
      i =>
        `<button data-do="nightfix:${i}">${esc(TROUBLES[T.id].fixes[i][0])}${i === 0 && sim.s.study.tricks.includes(T.id) ? '<small>You know this one</small>' : ''}</button>`,
    )
    .join('');
function net(sim, T) {
  const X = TROUBLES[T.id],
    open = Math.floor((now() - askedAt) / EACH);
  // The second builder with the same idea does not say it all again.
  const says = (r, i) => {
    const first = T.replies.findIndex(x => x.fix === r.fix);
    return first < i ? `${T.replies[first].name} is right.` : X.fixes[r.fix][2];
  };
  return `<pre class="nt-code"><i>// ${esc(X.ask)}</i>\nhelp(<b>"${esc(sim.s.name)}"</b>)</pre>${T.replies
    .slice(0, open)
    .map(
      (r, i) =>
        `<div class="nt-reply"><p><b>${esc(r.name)}</b> made ${esc(r.app)}${sim.s.study.helped[r.name] ? '. Helped you before' : ''}</p><p>${esc(r.says)} ${esc(says(r, i))}</p><pre class="nt-code">${esc(X.fixes[r.fix][1])}</pre>${T.out.includes(r.fix) ? '<p>You tried this. It was wrong.</p>' : `<button data-do="nightfix:${r.fix}">Use this</button>`}</div>`,
    )
    .join('')}${open < 3 ? '<p class="nt-wait">Somebody is typing</p>' : ''}`;
}
function trouble(sim, T) {
  const last = N().last,
    why = sim.whyAskNet(),
    bad = last && !last.right ? `<p class="nt-bad">${esc(TROUBLES[T.id].fixes[last.fix][3])}</p>` : '';
  return `<div class="nt-trouble"><h4>Something is wrong</h4><p>${esc(TROUBLES[T.id].sees)}</p>${
    T.replies
      ? net(sim, T) + bad
      : `${bad}<div class="nt-fixes">${fixButtons(sim, T)}</div><button class="tr-main" data-do="nightask" ${why ? 'disabled' : ''}>${esc(why || 'Ask the internet')}</button>`
  }</div>`;
}
function learns(sim) {
  const S = sim.s.study,
    X = N(),
    why = sim.why('watch'),
    watching = sim.s.queue[0]?.id === 'watch';
  return `<div class="tr-page ${X.trouble ? ' nt-small' : ''}"><div class="tr-top"><div><h3>${sim.evening ? `Night ${X.done + 1} of ${X.of}` : `${X.done} of ${X.of} nights done`}</h3><p>${
    sim.evening ? 'It is learning now.' : `It rests by day. It goes on at ${balance.night.from}:00.`
  }</p></div><button data-do="nighthear">Hear it now</button></div>
    <canvas class="nt-line" role="img" aria-label="How well it understands people. The dashed line is the best AI today, ${S.today} of 100."></canvas>
    ${
      X.trouble
        ? trouble(sim, X.trouble)
        : `<ul class="nt-log">${X.log
            .slice(-3)
            .map(l => `<li><b>${clock(l.t % 1440)}</b> ${esc(l.text)}</li>`)
            .join(
              '',
            )}</ul>${X.last?.right ? `<p class="nt-ok">${esc(sim.s.study.tricks.length)} thing${sim.s.study.tricks.length === 1 ? '' : 's'} that you know how to repair now.</p>` : ''}
          <div class="nt-do">${
            watching
              ? '<p>You are awake with it. Around 1:00 you fall asleep.</p>'
              : `<button class="tr-main" data-do="nightwatch" ${why ? 'disabled' : ''}>${esc(why ? `Stay up with it: ${why.toLowerCase()}` : 'Stay up with it')}</button>`
          }<button data-do="nightstop">Stop the training</button></div>${watching ? '' : '<p>You may sleep too. But when something breaks, somebody must be there.</p>'}`
    }</div>`;
}

/* ---- the test ---- */
const lane = (name, list, long, ai) =>
  `<div class="nt-lane"><span>${name}</span><div>${list.map(t => `<i ${ai ? 'class="ai"' : ''} style="left:${(t / long) * 97}%"></i>`).join('')}</div></div>`;
const result = (sim, r) =>
  r.good
    ? `<h3>It understands.</h3><p>Your AI: <b>${r.score}</b>. The best AI today: <b>${r.today}</b>. From your room.</p><p>${sim.whyFilm() ? 'The world knows it already.' : 'Nobody out there knows yet.'}</p>`
    : `<h3>Not yet.</h3><p>Your AI: <b>${r.score}</b>. The best AI today: <b>${r.today}</b>.</p><p>${esc(FAILS[r.why].why)} ${esc(FAILS[r.why].next)}</p><p>Everybody who made something good has a night like this. You learned from it: your next AI starts better.</p>`;
const HEAD = {
  test: ['Test it', 'Tap a rhythm, any rhythm. Then stop and listen.'],
  play: ['Play with it', 'Tap a rhythm, any rhythm. Then stop and listen.'],
  film: ['Film it', 'One video, no cut. Tap a rhythm that is really yours, then stop and let it answer.'],
};
export const filmButton = '<button class="tr-main" data-do="filmit">Show it to the world</button>';
function test(sim) {
  const good = how() === 'good',
    [title, line] = HEAD[filming ? 'film' : playing ? 'play' : 'test'];
  if (step === 2)
    return `<div class="tr-page">${result(sim, shown)}<div class="nt-do">${shown.good && !sim.whyFilm() ? filmButton : `<button class="tr-main" data-do="nightnew">${shown.good ? 'Done' : 'Make a new plan'}</button>`}${shown.good ? '<button data-do="nightplay">Play with it</button>' : ''}</div></div>`;
  if (step === 1 && filming)
    return `<div class="tr-page"><h3>Post it</h3><label for="film-words">What do you write under your video?</label><textarea id="film-words" rows="3" maxlength="${balance.progress.letters}">${esc(words)}</textarea><div class="nt-do"><button class="tr-main" data-do="filmpost">Post it</button><button data-do="filmit">Film it again</button></div></div>`;
  if (step === 1)
    return `<div class="tr-page"><h3>Now say something</h3><p>Not only what you say. How you say it.</p><div class="nt-chat">${said ? `<p class="me">${esc(FINE.you)}</p>${said === 'done' ? `<p>${esc(good ? FINE.good : FINE.bad)}</p>` : ''}` : ''}</div><div class="nt-do"><button class="${said === 'done' ? '' : 'tr-main'}" data-do="nightfine" ${said === 'you' ? 'disabled' : ''}>${said ? 'Say it again' : 'Say "I am fine"'}</button>${said === 'done' ? `<button class="tr-main" data-do="${playing ? 'nightnew' : 'nightresult'}">${playing ? 'Done' : 'So, did it work?'}</button>` : ''}</div></div>`;
  const all = answer ? answer.hits.filter(h => h.row).map(h => h.t) : [],
    long = Math.max(1.5, taps.at(-1) - taps[0] || 0, ...all) * 1.05;
  return `<div class="tr-page"><h3>${title}</h3><p>${answer ? esc(good ? 'It has your rhythm, and it goes on without you.' : FAILS[how()].says) : line}</p>
    ${lane(
      'You',
      taps.map(t => t - taps[0]),
      long,
    )}${lane('Your AI', all, long, 1)}
    <button class="nt-pad" data-beat>${answer ? 'Tap another one' : taps.length ? 'Go on, then stop' : 'Tap here'}</button>${answer ? `<div class="nt-do"><button class="tr-main" data-do="nightnext">${filming ? 'This one is good' : 'Next'}</button></div>` : ''}</div>`;
}
export const nightView = sim => (N() && !filming ? learns(sim) : test(sim));

/* ---- the line ---- */
// How well it understands, and the best AI as a dashed line. When something is wrong you see it at the end of the line.
export function nightMove(el) {
  const c = el.querySelector('.nt-line');
  if (sound && now() > sound.from + sound.secs) nightQuiet();
  if (!c || !N()) return;
  // The newest answer from the internet.
  if (!c.seen)
    el.querySelector('.nt-trouble > .nt-reply:last-child, .nt-trouble > .nt-wait, .nt-reply ~ .nt-bad')?.scrollIntoView(
      { block: 'nearest' },
    );
  c.seen = true;
  const { sim } = g,
    S = sim.s.study,
    X = N(),
    p = Math.max(0.002, sim.nightPart),
    x = c.getContext('2d'),
    r = Math.min(2, devicePixelRatio || 1),
    W = c.clientWidth,
    H = c.clientHeight,
    top = Math.max(S.today, X.base) * 1.25,
    py = v => H - 8 - (v / top) * (H - 20),
    px = q => 6 + q * (W - 16),
    curve = X.trouble && TROUBLES[X.trouble.id].curve,
    at = q => (X.base * X.care * (1 - Math.exp(-3 * q))) / (1 - Math.exp(-3));
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) {
    c.width = Math.round(W * r);
    c.height = Math.round(H * r);
  }
  x.setTransform(r, 0, 0, r, 0, 0);
  x.fillStyle = '#f1f3f4';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#c9ced1';
  for (let i = 1; i < X.of; i++) x.fillRect(px(i / X.of), 0, 1, H);
  x.setLineDash([7, 5]);
  x.lineWidth = 2;
  x.strokeStyle = '#d8431f';
  x.beginPath();
  x.moveTo(0, py(S.today));
  x.lineTo(W, py(S.today));
  x.stroke();
  x.setLineDash([]);
  x.fillStyle = '#b3351a';
  x.font = '600 13px Rubik, sans-serif';
  x.fillText(`${sim.modelOf(sim.s.lab.best)}, ${S.today}`, 8, py(S.today) - 7);
  x.strokeStyle = '#111';
  x.lineWidth = 3;
  x.lineJoin = 'round';
  x.beginPath();
  for (let i = 0; i <= 90; i++) {
    const q = (i / 90) * p,
      end = i / 90 > 0.86,
      wild =
        curve === 'up' && end
          ? i % 2
            ? 0.55
            : 1.35
          : curve === 'gone' && end
            ? 0
            : curve === 'flat' && end
              ? at(0.86 * p) / at(q)
              : 1;
    x.lineTo(px(q), py(at(q) * wild + Math.sin(i * 2.3) * top * 0.008));
  }
  x.stroke();
  x.fillStyle = curve ? '#d8431f' : '#111';
  x.beginPath();
  x.arc(px(p), py(curve === 'gone' ? 0 : at(p)), sim.evening ? 5 + Math.sin(now() * 5) * 1.5 : 4, 0, 7);
  x.fill();
}

/* ---- what you do ---- */
const redraw = () => g.follow('laptop:ai');
const play = ({ hits, secs, flaw = '' }) => {
  nightQuiet();
  sound = { secs, from: now(), stop: playTake(hits, secs, flaw) };
};
// Your finger on the pad, or the space bar.
function beat() {
  if (!$('[data-beat]')) return;
  if (answer || now() - taps.at(-1) > 2) {
    taps = [];
    answer = null;
  }
  nightQuiet();
  playTake([{ t: 0, how: 'drum', f: 260, v: 0.9 }], 0.4, '');
  if (taps.length < 16) taps.push(now());
  clearTimeout(timer);
  timer = setTimeout(answers, 1100);
  redraw();
}
function answers() {
  if (!$('[data-beat]')) return;
  if (taps.length < 3) {
    g.toast('A little longer: three taps or more');
    taps = [];
    return redraw();
  }
  answer = answerTo(
    taps.map(t => t - taps[0]),
    how(),
    R().seed,
  );
  play(answer);
  redraw();
}
document.getElementById('modal').addEventListener('pointerdown', e => e.target.closest('[data-beat]') && beat());
document.getElementById('modal').addEventListener('input', e => {
  if (e.target.id === 'film-words') words = e.target.value;
});
addEventListener('keydown', e => {
  if (
    g.modalOpen !== 'laptop' ||
    ![' ', 'Enter'].includes(e.key) ||
    !$('[data-beat]') ||
    e.target.closest?.('[data-do]')
  )
    return;
  e.preventDefault();
  if (!e.repeat) beat();
});
export const nightClicks = {
  nighthear() {
    const { sim } = g;
    play(attemptOf(sim.s.t, sim.nightScore / Math.max(1, sim.s.study.today)));
  },
  nightwatch() {
    const why = g.sim.enqueue('watch');
    if (why) return g.toast(why);
    g.keepGoing();
    redraw();
  },
  nightstop() {
    if (!sure) {
      sure = true;
      return g.toast('Tap again to stop. What you paid is gone.');
    }
    g.sim.stopNight();
    leaveNight();
    redraw();
    g.save();
  },
  nightfix(i) {
    const right = g.sim.fixNight(+i);
    g.beep(...(right ? [523, 784, 1047] : [220, 196]));
    redraw();
    g.save();
  },
  nightask() {
    askedAt = now();
    g.sim.askNet();
    redraw();
    g.save();
  },
  nightnext() {
    nightQuiet();
    step = 1;
    redraw();
  },
  nightfine() {
    said = 'you';
    play(FINE);
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        if (said !== 'you') return;
        said = 'done';
        g.beep(...(how() === 'good' ? [523, 659] : [440]));
        if (g.modalOpen === 'laptop') redraw();
      },
      FINE.secs * 1000 + 700,
    );
    redraw();
  },
  nightresult() {
    const r = g.sim.s.study.ready;
    shown = { ...r, good: g.sim.readyGood };
    g.sim.testedStudy();
    step = 2;
    if (shown.good) {
      g.confetti();
      g.beep(523, 659, 784, 1047, 1319);
    } else g.beep(330, 262);
    redraw();
    g.save();
  },
  nightnew() {
    leaveNight();
    redraw();
  },
  filmit() {
    g.follow('train:plan');
    filming = true;
    redraw();
  },
  filmpost() {
    const p = g.sim.showWorld(
      taps.map(t => +(t - taps[0]).toFixed(3)),
      words,
    );
    if (!p) return;
    leaveNight();
    g.confetti();
    g.follow(`social:${p.id}`);
    g.save();
  },
  nightplay() {
    leaveNight();
    playing = true;
    redraw();
  },
};
