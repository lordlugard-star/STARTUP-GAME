// Python on your laptop: your program on one side, the people it runs on on the other. The rules are in
// rules/programs.js, the words in programs.js.
import { ANSWERS, CAN_USE, HINTS, PROGRAMS, SAY } from '../programs.js';
import { money } from '../sim.js';
import { g } from './state.js';
import { esc, num } from './parts.js';

const STEP = 0.55, // seconds between two people
  LONGEST = 6; // and a run never takes longer than this
let open = '', // the program that you look at, or '' for the list
  shown = null; // the last run: what runProgram gave, with { cast, at, time, done }
export const forgetRun = () => {
  shown = null;
};
export const pyTitle = () => (open ? PROGRAMS[open].file : 'Python');

/* ---- the code ---- */
const paint = code =>
  code.replace(
    /(#.*)|(f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')|\b(for|in|if|elif|else|and|or|not|True|False|None|pass|break|continue)\b|\b(\d+)\b|[<>&"]/g,
    (x, note, text, word, n) =>
      note || text || word || n ? `<i class="${note ? 'n' : text ? 's' : word ? 'k' : 'd'}">${esc(x)}</i>` : esc(x),
  );
const errorBox = e =>
  `<div class="py-error"><b>Line ${e.line}: ${esc(e.help)}</b><code>${esc(e.type)}: ${esc(e.text)}</code></div>`;
function codeOf(sim) {
  const text = sim.programText(open),
    { lines, error } = sim.readProgram(open),
    now = shown && !shown.done ? shown.events[shown.at - 1]?.line : shown?.error?.line;
  return `<div class="wk-code">${text
    .split('\n')
    .map((code, i) => {
      const says = lines.find(x => x.line === i + 1)?.says;
      return `<div class="wk-line${now === i + 1 ? (shown.done ? ' bad' : ' now') : ''}"><span>${i + 1}</span><code>${paint(code) || '&nbsp;'}</code>${says ? `<small>${esc(says)}</small>` : ''}</div>`;
    })
    .join('')}${error ? errorBox(error) : ''}</div>`;
}
const meaning = sim => {
  const { lines, error } = sim.readProgram(open),
    wrong = error || sim.runProgram(open, { dry: true }).error; // a name that does not exist only shows when it runs
  return wrong
    ? errorBox(wrong)
    : `<ol>${lines.map(x => `<li value="${x.line}" style="margin-left:${x.deep * 14}px">${esc(x.says)}</li>`).join('')}</ol>`;
};
const typedCode = sim =>
  `<div class="wk-code py-type"><textarea id="pycode" aria-label="Your Python code" maxlength="1500" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" wrap="off">${esc(sim.programText(open))}</textarea><div id="pymeans">${meaning(sim)}</div><details><summary>What you can use</summary>${CAN_USE.map(([a, b]) => `<p><b>${esc(a)}</b> <code>${esc(b)}</code></p>`).join('')}</details></div>`;

/* ---- the sentence that writes it ---- */
const pick = (key, now, options, label) =>
    `<select data-py="${key}" aria-label="${esc(label)}">${options.map(([v, t]) => `<option value="${v}" ${String(now) === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`,
  ME = [
    ['me', 'call me'],
    ['none', 'do nothing'],
  ];
function sentence(sim) {
  const { set } = sim.program(open);
  if (open === 'help')
    return `<div class="py-say">${Object.keys(ANSWERS)
      .map(
        k =>
          `<label>Asks about the ${k}: ${pick(k, set[k], [...ANSWERS[k].map(([t], i) => [String(i), t]), ME[0]], `When somebody asks about the ${k}`)}</label>`,
      )
      .join(
        '',
      )}<label>All the others: ${pick('rest', set.rest, [['same', '"Thank you for your message!"'], ...ME], 'All the others')}</label>
      <label>Look for: ${pick(
        'more',
        set.more,
        [
          ['false', 'one word each'],
          ['true', 'more words'],
        ],
        'Which words it looks for',
      )}</label>
      <label>Angry people: ${pick(
        'angry',
        set.angry,
        [
          ['false', 'like all the others'],
          ['true', 'call me first'],
        ],
        'Angry people',
      )}</label></div>`;
  const who =
    open === 'back'
      ? pick(
          'who',
          set.who,
          [
            ['quiet', 'who was quiet for more than'],
            ['all', 'who uses my app'],
          ],
          'Who gets it',
        )
      : pick(
          'who',
          set.who,
          [
            ['owes', 'who owes me money'],
            ['all', 'who uses my app'],
          ],
          'Who gets it',
        );
  return `<div class="py-say"><label>Write to everybody ${who}</label>${
    open === 'back' && set.who === 'quiet'
      ? `<span class="py-n"><button data-do="pyset:n,${set.n - 1}" aria-label="One day less" ${set.n < 1 ? 'disabled' : ''}>−</button><b>${set.n}</b><button data-do="pyset:n,${set.n + 1}" aria-label="One day more">+</button> days</span>`
      : ''
  }<label>Say ${pick('say', set.say, [...Object.entries(SAY[open]).map(([id, [t]]) => [id, t]), ['own', 'My own words']], 'What it says')}</label>${
    set.say === 'own'
      ? `<input id="pyown" maxlength="160" value="${esc(set.own)}" placeholder="Your message" aria-label="Your message" />`
      : ''
  }<label>How often ${pick(
    'once',
    set.once,
    [
      ['false', 'every time it runs'],
      ['true', 'once a week at most'],
    ],
    'How often',
  )}</label></div>`;
}

/* ---- the people ---- */
const GOOD = ['back', 'paid', 'helped'],
  BAD = ['angry', 'left', 'taken', 'waits'],
  TAG = {
    back: 'Back',
    paid: 'Paid',
    helped: 'Helped',
    angry: 'Angry',
    left: 'Gone',
    taken: 'Took it',
    waits: 'Waits',
    me: 'You called',
    would: 'Gets it',
  };
// Who the program runs on, as they are before it runs.
const castOf = sim =>
  open === 'help'
    ? sim.codeInbox().map(x => ({ k: x.k, name: x.name, is: `"${x.text}"` }))
    : sim
        .codePeople()
        .filter(m => !m.left)
        .map(m => {
          const owes = sim.accountOf(m)?.owes || 0;
          return {
            k: m.k,
            name: m.name,
            quiet: m.quiet,
            owes,
            is: m.quiet
              ? `quiet for ${m.quiet} day${m.quiet > 1 ? 's' : ''}`
              : owes
                ? `owes you ${money(owes)}`
                : m.pays
                  ? 'uses it, and paid'
                  : 'uses it for free',
          };
        });
function peopleOf(sim) {
  const cast = shown?.cast || castOf(sim),
    done = shown ? shown.events.slice(0, shown.at) : [],
    last = done.at(-1)?.k;
  return `<div class="py-people" aria-live="off">${cast
    .map(x => {
      const mine = done.filter(e => e.k === x.k),
        e = mine.at(-1),
        kind = !e
          ? ''
          : GOOD.includes(e.kind)
            ? 'good'
            : BAD.includes(e.kind)
              ? 'bad'
              : e.kind === 'would'
                ? 'would'
                : 'so';
      return `<div class="py-one ${kind}${x.k === last && !shown.done ? ' now' : ''}${shown?.done && !e ? ' out' : ''}" data-k="${x.k}"><b>${esc(x.name)}</b><small>${esc(x.is)}</small>${e && TAG[e.kind] ? `<em>${TAG[e.kind]}${mine.length > 1 ? ` ×${mine.length}` : ''}</em>` : ''}${
        e?.sent ? `<p class="py-sent">${esc(e.sent)}</p>` : ''
      }${e?.says ? `<p class="py-says">${esc(e.says)}</p>` : ''}</div>`;
    })
    .join('')}${cast.length ? '' : '<p>Nobody is here yet.</p>'}</div>`;
}

/* ---- what came of it ---- */
const s = n => (n === 1 ? '' : 's');
function resultOf() {
  const { sum, events, error, dry, cast, points, users } = shown,
    whoOf = e => cast.find(x => x.k === e.k) || {},
    wrong = events.filter(e => (open === 'back' ? !whoOf(e).quiet : open === 'paid' ? !whoOf(e).owes : false)).length;
  if (error) return `<p class="no">It stopped at line ${error.line}. ${esc(error.help)}</p>`;
  const log = shown.log.length ? `<p><code>${shown.log.map(esc).join('<br />')}</code></p>` : '';
  if (dry)
    return `${log}<p>${events.length} message${s(events.length)} to ${new Set(events.map(e => e.k)).size} of ${cast.length}. Nothing was sent.${wrong ? ` <b class="no">${wrong} of them ${open === 'back' ? (wrong === 1 ? 'is not quiet' : 'are not quiet') : wrong === 1 ? 'owes you nothing' : 'owe you nothing'}.</b>` : ''}</p>`;
  const good = [
      sum.back && `+${num(sum.back)} user${s(sum.back)} came back`,
      sum.money && `+${money(sum.money)} came in`,
      sum.helped && `${sum.helped} got a good answer`,
      points && `+${points} building points`,
    ].filter(Boolean),
    bad = [
      sum.angry && `${sum.angry} ${sum.angry === 1 ? 'is' : 'are'} angry`,
      sum.left && `-${num(sum.left)} user${s(sum.left)}`,
      sum.lost && `-${money(sum.lost)} for free weeks`,
      sum.waits && `${sum.waits} still wait${sum.waits === 1 ? 's' : ''}`,
      sum.me && `you called ${sum.me} yourself`,
    ].filter(Boolean),
    hint = hintOf(events, sum, wrong, whoOf);
  return `${log}<p>${good.length ? `<b class="yes">${good.join(', ')}.</b> ` : ''}${bad.length ? `<b class="no">${bad.join(', ')}.</b> ` : ''}${good.length || bad.length ? '' : events.length ? 'Nobody did anything this time. ' : 'It ran, and it was for nobody today. '}${hint ? HINTS[hint] : ''}</p>${
    shown.post ? `<button class="quiet" data-do="social:${shown.post}">Somebody wrote about it</button>` : ''
  }<p class="py-users">Users: ${num(users[0])} → ${num(users[1])}</p>`;
}
function hintOf(events, sum, wrong, whoOf) {
  const p = g.sim.program(open),
    bad = events.filter(e => BAD.includes(e.kind)),
    loud = events.some(e => /!!/.test(e.sent) || (e.sent.length > 6 && e.sent === e.sent.toUpperCase()));
  if (open === 'help') {
    if (events.some(e => e.kind === 'left')) return 'angry';
    if (events.some(e => e.kind === 'cold' && /much/i.test(whoOf(e).is))) return 'much';
    if (events.some(e => e.kind === 'cold') || sum.waits) return 'same';
    return p.on ? '' : 'keep';
  }
  if (loud && bad.length) return 'loud';
  if (sum.taken) return 'taken';
  if (wrong && bad.length) return 'all';
  if (bad.some(e => whoOf(e).quiet && whoOf(e).quiet <= 2)) return 'early';
  if (bad.length) return 'spam';
  if (open === 'paid' && events.length && !sum.paid && !/pay|bill|owe|money|fcfa/i.test(events[0].sent)) return 'soft';
  if (!sum.back && !sum.paid) return '';
  if (!events.some(e => e.sent.includes(e.name))) return 'name';
  return p.on ? '' : 'keep';
}

/* ---- the pages ---- */
const lastOf = p => {
  if (!p?.last) return 'You did not run it yet.';
  const { error, sum } = p.last;
  if (error) return `It stopped at line ${error.line}.`;
  return (
    [
      sum.back && `${num(sum.back)} came back`,
      sum.money && `${money(sum.money)} came in`,
      sum.helped && `${sum.helped} good answers`,
      sum.angry && `${sum.angry} angry`,
    ]
      .filter(Boolean)
      .join(', ') || 'Nobody needed it the last time'
  );
};
function listPage(sim) {
  const why = sim.whyPrograms;
  if (why)
    return `<div class="lp-middle"><b>Your code can run your startup</b><p>Write a few lines of Python, and they work for you every day.</p><p class="no">${esc(why)}.</p></div>`;
  return `<div class="py-list"><p>Your code runs on your real users. Try it by hand first, then let it work every morning.</p>${Object.entries(
    PROGRAMS,
  )
    .map(([id, x]) => {
      const p = sim.s.python.list[id];
      return `<button data-do="pyopen:${id}"><b>${esc(x.name)}</b><code>${x.file}</code><small>${esc(p?.last ? lastOf(p) : x.line)}</small><em class="${p?.on ? 'on' : ''}">${p?.on ? 'Runs every morning' : p?.ran ? 'Only when you run it' : 'New'}</em></button>`;
    })
    .join('')}</div>`;
}
export function pyView(sim) {
  if (!open || sim.whyPrograms) return listPage(sim);
  const p = sim.program(open),
    typed = p.own !== null,
    busy = shown && !shown.done;
  const go = (what, label, more = '') =>
      `<button data-do="${what}" ${busy ? 'disabled' : ''} ${more}>${label}</button>`,
    quiet = 'class="quiet"',
    daily = p.ran
      ? go('pydaily', p.on ? '✓ Runs every morning' : 'Run it every morning', `aria-pressed="${p.on}"`)
      : '',
    foot = busy
      ? '<p>Your code is running.</p>'
      : shown
        ? `${resultOf()}<div class="wk-row">${go('pychange', 'Change it', 'class="go"')}${shown.dry ? go('pyrun', 'Run it for real') : ''}${daily}${go('pyopen:', 'All programs', quiet)}</div>`
        : `${typed ? '' : sentence(sim)}<div class="wk-row">${go('pylook', 'See who gets it')}${go('pyrun', 'Run it', 'class="go"')}${daily}${go('pycode', typed ? 'Back to plain words' : 'Type the code', quiet)}${go('pyopen:', 'All programs', quiet)}</div>`;
  return `<div class="wk py">${typed && !busy ? typedCode(sim) : codeOf(sim)}${peopleOf(sim)}</div><div class="lp-foot py-foot">${foot}</div>`;
}
// What the page shows, to draw it again only when something changed. The text that you type is not in it.
export function pyState(sim) {
  const c = sim.s.python,
    p = open && c.list[open];
  return [
    open,
    sim.whyPrograms,
    c.day,
    shown?.at,
    shown?.done,
    ...(p
      ? [JSON.stringify({ ...p.set, own: '' }), p.own === null, p.on, p.ran]
      : Object.values(c.list).map(x => x.last?.t)),
  ].join();
}
export function pyMove(el, dt) {
  if (!shown || shown.done || (shown.time += dt) < Math.min(STEP, LONGEST / shown.events.length)) return;
  shown.time = 0;
  if (shown.at < shown.events.length) {
    const { kind } = shown.events[shown.at++];
    return g.beep(GOOD.includes(kind) ? 659 : BAD.includes(kind) ? 196 : 392);
  }
  shown.done = true;
  const { sum, dry, error } = shown;
  if (error) g.beep(220, 165);
  else if (!dry && sum.back + sum.paid + sum.helped > sum.angry) g.beep(523, 659, 784);
}
// The one who answers now stays in sight.
export const pyFollow = () => {
  const list = document.querySelector('.py-people'),
    one = list?.querySelector('.now');
  if (one) list.scrollTop = one.offsetTop - list.offsetTop - list.clientHeight / 2 + 40;
};
function start(dry) {
  const { sim } = g,
    cast = castOf(sim),
    before = sim.s.users,
    r = sim.runProgram(open, { dry });
  // Somebody new can be there when the run took you into another day.
  for (const e of r.events) if (!cast.some(x => x.k === e.k)) cast.push({ k: e.k, name: e.name, is: '' });
  shown = { ...r, cast, at: 0, time: 0, done: false, users: [before, sim.s.users] };
  g.save();
}
export const pyClicks = {
  pyopen(id) {
    forgetRun();
    open = PROGRAMS[id] ? id : '';
  },
  pyset(arg) {
    const [key, v] = arg.split(',');
    forgetRun();
    g.sim.setProgram(open, key, v);
    g.save();
  },
  pychange: forgetRun,
  pylook: () => start(true),
  pyrun: () => start(false),
  pydaily() {
    g.sim.switchProgram(open);
    if (g.sim.program(open).on) g.beep(523, 784);
    g.save();
  },
  pycode() {
    const p = g.sim.program(open);
    forgetRun();
    if (p.own === null) g.sim.typeProgram(open, p.typed ?? g.sim.programText(open));
    else {
      p.typed = p.own;
      g.sim.typeProgram(open, null);
    }
    g.save();
  },
};
export function pyListen(redraw) {
  let saves = 0;
  addEventListener('change', e => {
    const key = e.target.dataset?.py;
    if (!key) return;
    const v = e.target.value;
    forgetRun();
    g.sim.setProgram(open, key, v === 'true' ? true : v === 'false' ? '' : v);
    g.save();
    redraw();
    document.querySelector(`[data-py="${key}"]`)?.focus();
  });
  addEventListener('input', e => {
    const { id, value } = e.target;
    if (id === 'pyown') {
      g.sim.setProgram(open, 'own', value);
      const code = document.querySelector('.py .wk-code');
      if (code) code.outerHTML = codeOf(g.sim);
    } else if (id === 'pycode') {
      g.sim.typeProgram(open, value);
      document.getElementById('pymeans').innerHTML = meaning(g.sim);
    } else return;
    clearTimeout(saves);
    saves = setTimeout(g.save, 600);
  });
  // Tab and Enter do in the code what they do in a real editor.
  addEventListener('keydown', e => {
    const t = e.target;
    if (t.id !== 'pycode' || e.shiftKey || !['Tab', 'Enter'].includes(e.key)) return;
    e.preventDefault();
    const line = t.value.slice(0, t.selectionStart).split('\n').at(-1),
      add = e.key === 'Tab' ? '    ' : `\n${line.match(/^ */)[0]}${/:\s*$/.test(line) ? '    ' : ''}`;
    t.setRangeText(add, t.selectionStart, t.selectionEnd, 'end');
    t.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}
// The line on top of the page where you build.
export const pyOffer = sim => {
  if (sim.whyPrograms) return '';
  const n = sim.programsOn.length;
  return `<button class="wk-offer" data-do="laptop:python">${n ? `${n} program${s(n)} of yours run${n === 1 ? 's' : ''} every morning` : 'Write a program that works for your startup'}</button>`;
};
