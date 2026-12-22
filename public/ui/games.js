// Small games that replace waiting. Each one fills a window and calls done(score) with 0 to 5.
import { QUIZ } from '../moments.js';
const mix = a =>
  a
    .map(x => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map(x => x[1]);
const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export const GAMES = {
  test: {}, // a CA or an exam, see testWindow in windows.js
  site: {
    title: 'Lift the blocks',
    how: 'Press when the marker is in the green. Five blocks.',
    win: n => `${n} of 5 clean lifts`,
  },
  class: {
    title: 'Mr Ndi points at you',
    how: 'Listen to the lesson, then answer three questions.',
    win: n => `${Math.round((n * 3) / 5)} of 3 right`,
  },
  build: {
    title: 'Bugs in the code',
    how: 'Tap the bugs before they run away. Eight seconds.',
    win: n => `${n} out of 5 for clean code`,
  },
};
// Questions one after the other. Without the lesson (known is false) the answers are hidden, so you guess.
function ask(qs, el, beep, live, end) {
  let i = 0,
    right = 0;
  const show = () => {
    if (!live()) return;
    if (i === qs.length) return end(right);
    const { quiz, known } = qs[i],
      [q, ...a] = quiz,
      opts = mix(a);
    el.innerHTML = `<p class="step">Question ${i + 1} of ${qs.length}</p><p class="says plain">${esc(q)}</p>${known ? '' : '<p class="warn">You do not know this lesson. Guess.</p>'}${opts.map((o, n) => `<button class="choice" data-a="${o === a[0] ? 1 : 0}">${known ? esc(o) : `Answer ${'ABC'[n]}`}</button>`).join('')}`;
    el.querySelector('button').focus({ preventScroll: true });
    el.onclick = e => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      el.onclick = null;
      const ok = b.dataset.a === '1';
      right += ok;
      beep(...(ok ? [659, 880] : [220]));
      el.querySelectorAll('[data-a]').forEach((x, n) => {
        x.textContent = opts[n];
        x.classList.add(x.dataset.a === '1' ? 'right' : x === b ? 'wrong' : 'dim');
      });
      i++;
      setTimeout(show, known ? 950 : 1500);
    };
  };
  show();
}
let stop = null;
export const stopGame = () => {
  stop?.();
  stop = null;
};
export function play(kind, el, beep, done, mini = {}) {
  stopGame();
  let live = true,
    raf;
  stop = () => {
    live = false;
    cancelAnimationFrame(raf);
  };
  const end = n => {
    if (live) {
      live = false;
      done(n);
    }
  };
  // One screen with words and a button, before the questions.
  const read = (head, says, label, then) => {
    el.innerHTML = `${head ? `<p class="step">${esc(head)}</p>` : ''}<p class="says">${esc(says)}</p><button class="go big-btn">${label}</button>`;
    el.querySelector('button').onclick = then;
  };
  const L = mini.lesson;
  if (kind === 'test') {
    const questions = () => ask(mini.questions, el, beep, () => live, end),
      start = () => (mini.start ? read(mini.by, mini.start, 'Take a sheet of paper', questions) : questions());
    return L ? read(L.title, L.teach, 'I understand', start) : start();
  }
  if (kind === 'class') {
    const more = mix(QUIZ).map(quiz => ({ quiz, known: true })),
      qs = L ? [...L.quiz.map(quiz => ({ quiz, known: true })), more[0]] : more.slice(0, 3),
      go = () =>
        ask(
          qs,
          el,
          beep,
          () => live,
          right => end([0, 2, 4, 5][right]),
        );
    return L ? read(`${mini.subject}: ${L.title}`, L.teach, 'I understand', go) : go();
  }
  if (kind === 'site') {
    let n = 0,
      good = 0,
      at = 0,
      dir = 1,
      last = performance.now(),
      zone = 40;
    el.innerHTML = `<div class="lift"><i class="zone"></i><b class="mark"></b></div><p class="blocks">${'<i></i>'.repeat(5)}</p><button class="go big-btn">Lift!</button>`;
    const mark = el.querySelector('.mark'),
      z = el.querySelector('.zone'),
      btn = el.querySelector('button'),
      W = () => 24 - n * 2.5;
    const place = () => {
      zone = 8 + Math.random() * (84 - W());
      z.style.left = zone + '%';
      z.style.width = W() + '%';
    };
    place();
    btn.focus({ preventScroll: true });
    const move = now => {
      if (!live) return;
      at += dir * Math.min(0.1, (now - last) / 1000) * (62 + n * 16);
      last = now;
      if (at > 100) {
        at = 100;
        dir = -1;
      }
      if (at < 0) {
        at = 0;
        dir = 1;
      }
      mark.style.left = at + '%';
      raf = requestAnimationFrame(move);
    };
    raf = requestAnimationFrame(move);
    btn.onclick = () => {
      const ok = at >= zone - 1 && at <= zone + W() + 1;
      good += ok;
      beep(...(ok ? [392, 587] : [165]));
      el.querySelectorAll('.blocks i')[n].className = ok ? 'ok' : 'miss';
      if (++n === 5) {
        btn.disabled = true;
        setTimeout(() => end(good), 700);
      } else place();
    };
    return;
  }
  let hit = 0,
    t0 = performance.now(),
    born = 0;
  const LINES = [70, 45, 82, 30, 60, 76, 40, 55];
  el.innerHTML = `<div class="code">${LINES.map((w, i) => `<u style="width:${w}%;margin-left:${(i % 3) * 5}%"></u>`).join('')}</div><div class="bar"><i style="width:100%"></i></div>`;
  const box = el.querySelector('.code'),
    bar = el.querySelector('.bar i');
  box.onpointerdown = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    b.disabled = true;
    b.classList.add('squashed');
    hit++;
    beep(523 + hit * 50);
    setTimeout(() => b.remove(), 250);
  };
  const run = now => {
    if (!live) return;
    const t = (now - t0) / 1000;
    bar.style.width = Math.max(0, 100 - (t / 8) * 100) + '%';
    if (t > 8) return end(Math.min(5, Math.round((hit / 8) * 5)));
    if (t > born * 0.72 && born < 10) {
      born++;
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Bug');
      b.className = 'bug';
      b.style.left = 4 + Math.random() * 78 + '%';
      b.style.top = 4 + Math.random() * 68 + '%';
      b.innerHTML =
        '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 7l4 3M20 7l-4 3M3 14h4M21 14h-4M5 21l4-4M19 21l-4-4" stroke="#1b2a33" stroke-width="2" stroke-linecap="round"/><ellipse cx="12" cy="14" rx="5" ry="7" fill="#e8492f"/><circle cx="12" cy="6.5" r="3" fill="#1b2a33"/></svg>';
      box.append(b);
      setTimeout(() => !b.disabled && b.remove(), 1500);
    }
    raf = requestAnimationFrame(run);
  };
  raf = requestAnimationFrame(run);
}
