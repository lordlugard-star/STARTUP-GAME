// The Ads app: write an ad, see it as others see it, and look at what comes back while it runs. The rules are in
// rules/ads.js, the words in ads.js. Also the page that says where people come from, see rules/traffic.js.
import { AUDIENCES, ANGLES, COLORS } from '../ads.js';
import { FLOODS } from '../traffic.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, num, line, face, clock } from './parts.js';
import { tweet, adPicture } from './social.js';
import { productBar } from './products.js';

const STATE = {
  check: ['They look at it', ''],
  on: ['Running', 'yes'],
  done: ['Finished', ''],
  stopped: ['Stopped', ''],
  refused: ['Not allowed', 'nope'],
  broke: ['No money', 'nope'],
};
// The ad that you write now.
let draft = null;
const newDraft = () => ({
  idea: g.sim.s.idea,
  aud: 'all',
  angle: 'problem',
  text: g.sim.adLine('problem'),
  color: COLORS[0],
  perDay: balance.ads.budgets[0],
  days: balance.ads.days[1],
});
const total = d => d.perDay * d.days;
const left = (sim, a) => {
  const h = Math.ceil((a.until - sim.s.t) / 60);
  return h > 24 ? `${Math.ceil(h / 24)} days` : h === 1 ? '1 hour' : `${h} hours`;
};
const people = n => (n === 1 ? '1 person' : `${num(n)} people`);

const row = a => {
  const [label, tone] = STATE[a.state];
  return `<button class="ad-row" data-do="ad:${a.id}"><i style="background:${esc(a.color)}"></i><span><b>${esc(a.text)}</b><small>${AUDIENCES[a.aud].name}. ${a.spent ? `${people(a.came)} for ${money(a.spent)}` : `${money(a.perDay)} a day`}</small></span><em class="chip ${tone}">${label}</em></button>`;
};
export function adsPage(sim, at) {
  if (at === 'new') return writePage(sim);
  if (sim.adOfId(at)) return onePage(sim, sim.adOfId(at));
  const list = [...sim.s.ads.list].reverse(),
    why = sim.whyAd();
  return {
    title: 'Ads',
    body: `${productBar(sim)}${list.map(row).join('') || `<p class="ad-first">People who never heard of ${esc(sim.s.name)} see your words on their phone. You pay for every hour that it runs, also when nobody comes.</p>`}`,
    foot: `<div class="ad-foot"><button class="go" data-do="ad:new" ${why ? 'disabled' : ''}>${esc(why || 'New ad')}</button>${sim.launched ? '<button class="quiet" data-do="app:traffic">Where people come from</button>' : ''}</div>`,
  };
}

/* ---- writing one ---- */
const picks = (act, list, now) =>
  `<div class="ad-picks">${list.map(([v, label, why]) => `<button data-do="${act}:${v}" aria-pressed="${String(v) === String(now)}" ${why ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
const preview = () =>
  tweet({ who: 'me', name: g.sim.s.name, job: 'Ad', ad: 1, color: draft.color, text: draft.text }, 'now');
function writePage(sim) {
  if (!draft || draft.idea !== sim.s.idea) draft = newDraft();
  const { budgets, days, letters } = balance.ads,
    d = draft,
    why = sim.whyAd(d.perDay);
  return {
    title: 'New ad',
    body: `<div id="ad-look">${preview()}</div>
      <h3>Who sees it?</h3>${picks(
        'adwho',
        Object.entries(AUDIENCES).map(([id, x]) => [id, x.name]),
        d.aud,
      )}
      <h3>What does it say?</h3>${picks('adsays', Object.entries(ANGLES), d.angle)}
      <textarea id="ad-words" rows="2" maxlength="${letters}" aria-label="The words of your ad">${esc(d.text)}</textarea>
      <div class="ad-colors">${COLORS.map((c, i) => `<button data-do="adcolor:${i}" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${c === d.color}"></button>`).join('')}</div>
      <h3>How much a day?</h3>${picks(
        'adpay',
        budgets.map(n => [n, num(n), n > sim.s.cash]),
        d.perDay,
      )}
      <h3>How long?</h3>${picks(
        'addays',
        days.map(n => [n, n === 1 ? '1 day' : `${n} days`]),
        d.days,
      )}
      ${expect(sim)}
      <p class="ad-first">You can stop it at any time, and pay only for the hours that it ran. You have ${money(sim.s.cash)}.</p>`,
    back: 'app:ads',
    foot: `<div class="ad-foot"><button class="go" data-do="adstart" ${why ? 'disabled' : ''}>${esc(why || `Start it: ${money(total(d))} in all`)}</button></div>`,
  };
}
// Your own words go into the picture while you type.
document.addEventListener('input', e => {
  if (e.target.id !== 'ad-words') return;
  draft.text = e.target.value;
  document.getElementById('ad-look').innerHTML = preview();
});

// What it would bring, before you pay.
const hundreds = n => Math.round(n / 100) * 100;
const plan = d => `${AUDIENCES[d.aud].name}, ${num(d.perDay)} a day, ${d.days === 1 ? '1 day' : `${d.days} days`}`;
function whyNot(sim, d) {
  const { s } = sim,
    { join } = balance.ads;
  return [
    !sim.price && 'Your app is free, so nobody pays you.',
    s.bugs >= 8 && `Your ${Math.round(s.bugs)} bugs send many of them away.`,
    sim.adJoin(d.aud) < join[1] && `${AUDIENCES[d.aud].name}: most of them do not need what you build.`,
    (s.ads.tired[d.aud] || 0) > AUDIENCES[d.aud].size / 2 && 'They saw your ads a lot lately.',
  ].filter(Boolean);
}
function expect(sim) {
  const d = draft,
    f = sim.adForecast(d),
    good = f.money >= f.cost,
    best = sim.advisedAd,
    same = best && ['aud', 'angle', 'perDay', 'days'].every(k => best[k] === d[k]);
  return `<section class="ad-expect"><h3>What you can expect</h3>
    <p><b>${num(f.from)} to ${num(f.to)} new people</b> for ${money(f.cost)}. In ${balance.ads.forecastDays} days they pay you about <b class="${good ? 'pos' : 'neg'}">${money(hundreds(f.money))}</b>.</p>
    <p>${good ? 'This ad should bring its money back.' : 'You would lose money with this ad.'} ${whyNot(sim, d).join(' ')} ${f.known ? 'You tried these words on them, so I know more.' : 'You never tried these words on them, so this is a guess.'}</p>
    ${same ? '<p><b>This is what I advise.</b></p>' : best ? `<button class="quiet" data-do="adadvice">My advice: ${plan(best)}. “${ANGLES[best.angle]}”</button>` : '<p><b>My advice: no ad now.</b> None of them would bring its money back.</p>'}</section>`;
}

/* ---- one ad, while it runs and after ---- */
const cell = (label, n) => `<div><b>${n}</b><small>${label}</small></div>`;
// What the people from this ad pay you a day.
const paysNow = (sim, a) => a.came * sim.payingShare * sim.payEach;
// What you can learn from the numbers, in plain words.
function verdict(sim, a) {
  if (a.state === 'refused') return 'It promises something that you cannot prove. You paid nothing.';
  if (a.state === 'check') return 'Somebody looks at it first. That takes about an hour.';
  if (a.seen < 700) return 'Too early to say.';
  // A month of what they pay is more than the ad cost.
  const back = paysNow(sim, a) * balance.ads.forecastDays > a.spent;
  const taps = a.taps / a.seen,
    stay = a.taps ? a.came / a.taps : 0,
    { tap } = balance.ads;
  if (taps < tap * 0.7)
    return `${back ? 'It brings its money back, but many scroll on.' : 'They see it and scroll on.'} Try other words for these people.`;
  if (stay < 0.05) return 'They tap, look, and leave. These people may not need it, or your app has too many bugs.';
  return taps > tap * 1.3 ? 'These words work for these people.' : 'It works. Other words may work better.';
}
function onePage(sim, a) {
  const [label, tone] = STATE[a.state],
    p = sim.postOf(a.post),
    n = p?.comments.length,
    each = sim.costOf(a);
  return {
    title: 'Your ad',
    body: `<p class="ad-state"><em class="chip ${tone}">${label}</em>${a.state === 'on' ? `${left(sim, a)} left` : ''}</p>${adPicture(a)}
      <div class="ad-cells">${cell('saw it', num(a.seen))}${cell('tapped', num(a.taps))}${cell('stayed', num(a.came))}</div>
      <p>${verdict(sim, a)}</p>
      ${line('Spent', `${money(a.spent)} of ${money(total(a))}`)}${line('One new person cost you', each ? money(each) : 'Nobody yet')}${a.came ? line('They pay you now', `About ${money(paysNow(sim, a))} a day`) : ''}${line('Who sees it', AUDIENCES[a.aud].name)}${line('What it says', ANGLES[a.angle])}`,
    back: 'app:ads',
    foot: `<div class="ad-foot">${p ? `<button class="${n ? 'go' : 'quiet'}" data-do="social:${p.id}">${n ? `${n} comment${n === 1 ? '' : 's'}` : 'See the post'}</button>` : ''}${
      a.state === 'on' || a.state === 'check'
        ? `<button class="quiet" data-do="adstop:${a.id}">Stop it</button>`
        : `<button class="quiet" data-do="adagain:${a.id}">Use it again</button>`
    }</div>`,
  };
}

/* ---- where people come from ---- */
const bars = (list, label) => {
  const top = Math.max(4, ...list);
  return `<div class="hist hours" role="img" aria-label="${esc(label)}">${list.map((n, i) => `<i class="${i === list.length - 1 ? 'now' : ''}" style="height:${Math.max(2, (n / top) * 100)}%"></i>`).join('')}</div>`;
};
export function trafficPage(sim) {
  const s = sim.s,
    f = s.traffic.flood,
    on = f && !f.over,
    shown = f && f.told,
    from = sim.cameFrom(),
    top = Math.max(1, ...from.map(x => x[1])),
    hours = sim.lastHours(),
    why = shown && sim.whyServer(),
    ask = shown && sim.whyAskNew();
  sim.sawPage('app:traffic');
  return {
    title: 'New people',
    body: `${productBar(sim)}<div class="came"><b>${num(sim.cameToday)}</b><small>new people today</small></div>${bars(hours, `New people in each of the last 24 hours. Now: ${hours.at(-1)}`)}<div class="hour-line"><small>24 hours ago</small><small>${clock(sim.minuteOfDay)}</small></div>
      ${on && shown && !f.server && f.lost >= 3 ? `<p class="full"><b>Your server is full.</b> ${num(f.lost)} people saw an empty page and left.</p>` : ''}
      ${shown ? f.said.map(x => `<div class="said">${face(x.who)}<p><b>${esc(x.who)}</b> ${esc(x.text)}</p></div>`).join('') : ''}
      <h3>Where they came from, last 7 days</h3>${
        from
          .map(
            ([name, n, id]) =>
              `<div class="from"><span>${esc(name)}</span><b>${num(n)}</b><i class="${FLOODS[f?.id] && id === f.k && !f.known ? 'odd' : ''}" style="width:${Math.max(2, (n / top) * 100)}%"></i></div>`,
          )
          .join('') || '<p class="none">Nobody yet.</p>'
      }`,
    foot: `<div class="ad-foot">${
      on && shown
        ? `<button class="go" data-do="moreserver" ${why ? 'disabled' : ''}>${f.server ? 'The bigger server runs' : `Bigger server<small>${money(sim.serverPrice)}</small>`}</button>`
        : '<button class="go" data-do="app:ads">Ads</button>'
    }${shown && !f.known ? `<button class="quiet" data-do="asknew" ${ask ? 'disabled' : ''}>${esc(ask || 'Ask one of them')}</button>` : ''}${shown && f.known && sim.postOf(f.post) ? `<button class="quiet" data-do="social:${f.post}">See the post</button>` : ''}</div>`,
  };
}

/* ---- the buttons ---- */
const again = () => {
  g.samePlace('phone');
  g.save();
};
const set = x => {
  Object.assign(draft, x);
  g.samePlace('phone');
};
// The ready words, unless you wrote your own.
const wordsFor = angle => {
  const own = draft.text.trim() && !Object.keys(ANGLES).some(k => g.sim.adLine(k) === draft.text);
  return own ? {} : { text: g.sim.adLine(angle) };
};
export const adsClicks = {
  ad(at) {
    if (at === 'new' && draft?.idea !== g.sim.s.idea) draft = newDraft();
    g.ui = { app: 'ads', person: at };
    g.open('phone');
  },
  adwho: aud => set({ aud }),
  adsays: angle => set({ angle, ...wordsFor(angle) }),
  adadvice() {
    const best = g.sim.advisedAd;
    if (best) set({ ...best, ...wordsFor(best.angle) });
  },
  adcolor: i => set({ color: COLORS[i] }),
  adpay: n => set({ perDay: +n }),
  addays: n => set({ days: +n }),
  adstart() {
    const a = g.sim.startAd(draft);
    if (!a) return document.getElementById('ad-words').focus();
    draft = null;
    g.beep(523, 784);
    adsClicks.ad(String(a.id));
    g.trail.pop(); // Back does not go to the page where you wrote it
    g.save();
  },
  adstop(id) {
    g.sim.endAd(id);
    again();
  },
  adagain(id) {
    const { aud, angle, text, color, perDay, days } = g.sim.adOfId(id);
    draft = { idea: g.sim.s.idea, aud, angle, text, color, perDay, days };
    adsClicks.ad('new');
  },
  moreserver() {
    g.sim.moreServer();
    g.beep(392, 523);
    again();
  },
  asknew() {
    g.sim.askNew();
    again();
  },
};
