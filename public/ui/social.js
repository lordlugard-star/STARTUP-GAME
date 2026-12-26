// The Social app: everybody's posts, your own posts with their comments, and private messages.
import { FAULTS } from '../pay-button.js';
import { appScreen } from './pay-button.js';
import { SOCIAL, COMMENTS, REMARKS, OPENERS } from '../social.js';
import { WAITS } from '../rules/social.js';
import { PROGRESS, TONES } from '../progress.js';
import { LABS, PRESS } from '../frontier.js';
import { COPY } from '../offers.js';
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { BUILDERS, INVESTORS_ONLINE } from '../builders.js';
import { inbox, personBody, levelLine } from './network.js';
import { esc, num, svg, face, when, fxChips } from './parts.js';
import { answerTo } from '../night.js';
import { playTake } from './audio.js';
import { FROM_MENTION } from '../traffic.js';
import { managerPage, managerStrip } from './manager.js';

const HEART =
    '<path d="M12 20S3.500 14.500 3.500 8.800A4.600 4.600 0 0 1 12 6.300a4.600 4.600 0 0 1 8.500 2.500C20.500 14.500 12 20 12 20z"/>',
  BUBBLE = '<path d="M12 4c5 0 9 3.200 9 7.500S17 19 12 19h-1l-5 3v-4.500c-2-1.400-3-3.500-3-6C3 7.200 7 4 12 4z"/>',
  SHARE = '<path d="M7 7h9a2 2 0 0 1 2 2v7M17 17H8a2 2 0 0 1-2-2V8M3 11l3-3 3 3M15 13l3 3 3-3"/>',
  VIEWS = '<path d="M4 20V11M9.300 20V5M14.700 20v-8M20 20V8"/>',
  TICK =
    '<svg class="tick" viewBox="0 0 24 24" aria-label="Verified"><path fill="#1d9bf0" d="M12 1.500l2.900 2.200 3.600-.1 1 3.500 3 2-1.300 3.400 1.300 3.400-3 2-1 3.500-3.600-.1L12 23.500l-2.900-2.200-3.600.1-1-3.500-3-2 1.300-3.400L1.500 9.100l3-2 1-3.500 3.600.1z"/><path fill="none" stroke="#fff" stroke-width="2.200" d="M7.500 12.600l3 3 6-6.500"/></svg>';
const fresh = p => p.comments.filter(c => c.fresh).length;
// New posts of other people, and new comments under yours, without what your social media manager looks at.
export const newSocial = sim => sim.s.feed.reduce((n, p) => n + sim.newForYou(p), 0);
const SOME = 25; // how many posts it shows first

const short = n =>
    n < 1000 ? num(n) : n < 1e6 ? `${(n / 1000).toFixed(n < 1e4 ? 1 : 0)}K` : `${(n / 1e6).toFixed(1)}M`,
  handle = name =>
    '@' +
    name
      .toLowerCase()
      .replace(/[^a-z0-9]/gi, '')
      .slice(0, 14);
// The round picture of a lab, or of a person.
const picture = p => {
  const x = p.ai && (LABS[p.ai] || PRESS);
  return x ? `<span class="face lab" style="background:${x.color}">${esc(p.who[0])}</span>` : face(p.name || p.who);
};
// Small screens of the things that people built.
const LOOKS = {
  list: '<path d="M10 40h60M10 56h60M10 72h60M10 88h44"/><path class="f" d="M10 22h34v6H10z"/>',
  map: '<path d="M0 60q30-18 44 6t36-8M22 18v110M58 18v110M0 96h80"/><circle class="f" cx="46" cy="66" r="7"/>',
  lesson: '<path class="f" d="M10 24h60v34H10z"/><path d="M10 70h60M10 82h48M10 94h54"/>',
  chart:
    '<path d="M10 88l14-18 12 8 14-26 20-14"/><path class="f" d="M12 98h9v12h-9zM28 94h9v16h-9zM44 88h9v22h-9zM60 80h9v30h-9z"/>',
  shop: '<path class="f" d="M10 24h27v30H10zM43 24h27v30H43zM10 68h27v30H10zM43 68h27v30H43z"/><path d="M10 60h18M43 60h18M10 104h18M43 104h18"/>',
  chat: '<path class="f" d="M10 24h40v13H10zM30 44h40v13H30zM10 64h34v13H10z"/><path d="M10 104h60"/>',
};
const appCard = a =>
  `<div class="made" style="--c:${esc(a.color)}"><svg viewBox="0 0 80 124" aria-hidden="true">${LOOKS[a.look]}</svg><div><b>${esc(a.name)}</b><p>${esc(a.line)}</p></div></div>`;
const moneyCard = r =>
  `<div class="raised"><small>${esc(r.for)} raised</small><b>${money(r.cash)}</b><small>from ${esc(r.from)}</small></div>`;
const chartCard = c =>
  `<div class="chart" role="img" aria-label="${esc(c.map(([n, v]) => `${n}: ${v}`).join(', '))}"><small>Hard questions answered right, %</small>${c.map(([n, v], i) => `<span class="${i ? '' : 'top'}"><i style="width:${v}%"></i><b>${esc(n)}</b><em>${v}</em></span>`).join('')}</div>`;
// Your rhythm, as a video: what was tapped, and in red how the AI goes on.
const videoOf = p => answerTo(p.beat, 'good', 7);
function beatCard(p) {
  const { hits } = videoOf(p),
    long = hits.at(-1).t || 1;
  return `<button class="beat-card" data-do="hearbeat:${p.id}" aria-label="Play the video"><span>${hits
    .filter(h => h.row)
    .map((h, i) => `<i class="${i < p.beat.length ? '' : 'ai'}" style="left:${(h.t / long) * 96}%"></i>`)
    .join('')}</span><b>Play</b></button>`;
}
// The picture of an ad: your words, big, in your color.
export const adPicture = a =>
  `<div class="ad-pic" style="--c:${esc(a.color)}"><b>${esc(a.text)}</b><span>${esc(g.sim.s.name)}<i>Try it</i></span></div>`;
// One post as everybody sees it. p.ai: it is from a lab or the press. p.by: you can open their page. under: the row of buttons.
export function tweet(p, time, under = '', cls = '') {
  const name = p.name || p.who,
    page = p.by ? `b,${p.by}` : p.person ? `p,${p.person}` : '',
    link = x => (page ? `<button class="to-page" data-do="social:${page}">${x}</button>` : x);
  return `<article class="tweet ${cls}">${link(picture(p))}<div><p class="by">${link(`<b>${esc(name)}</b>`)}${p.ai || p.by ? TICK : ''}<small>${esc(p.ai ? '@' + (LABS[p.ai] || PRESS).at : p.job || handle(name))} · ${time}</small></p>${p.title ? `<p><b>${esc(p.title)}</b></p>` : ''}${p.ad ? adPicture(p) : `<p>${esc(p.text)}</p>`}${p.mod ? '<p class="mod">This changes something for you, for some days.</p>' : ''}${p.beat ? beatCard(p) : ''}${p.chart ? chartCard(p.chart) : ''}${p.app ? appCard(p.app) : ''}${p.raised ? moneyCard(p.raised) : ''}${p.shot ? `<div class="shot">${appScreen(g.sim, { sees: FAULTS[p.shot]?.sees })}</div>` : ''}${p.quote ? `<div class="quoted"><b>${esc(p.quote.who)}</b><p>${esc(p.quote.text)}</p></div>` : ''}${under}</div></article>`;
}

// Writing to somebody, right here under their comment, so that you can go on with the next one. writing: whose buttons are open.
let writing = '';
function reach(sim, name) {
  const why = sim.whyReach(name),
    open = writing === name && !why;
  if (why && !sim.launched) return '';
  return `<button class="link" data-do="writeto:${esc(name)}" aria-expanded="${open}" ${why ? 'disabled' : ''}>${why === WAITS ? 'Sent. Waiting for an answer' : why || `Message ${esc(name)}`}</button>${
    open
      ? `<div class="openers">${Object.entries(OPENERS)
          .map(([k, o]) => {
            const poor = o.cost && sim.s.cash < o.cost;
            return `<button class="choice" data-do="reach:${esc(name)},${k}" ${poor ? 'disabled' : ''}>${o.label}<small>“${esc(o.say.replace('{name}', name).replace('{it}', sim.idea?.short || 'my app'))}”${o.cost ? ` ${poor ? 'You need' : 'Costs'} ${money(o.cost)}.` : ''}</small></button>`;
          })
          .join('')}</div>`
      : ''
  }`;
}
function article(sim, p, open) {
  const mine = p.who === 'me',
    n = fresh(p),
    likes = p.likes + (p.liked ? 1 : 0),
    shares = Math.round(p.likes / 7) + (p.shared ? 1 : 0),
    act = (what, on, icon, label, count, cls = '') =>
      `<button class="like ${cls}${on ? ' on' : ''}" data-do="${what}:${p.id}" ${what === 'social' ? '' : `aria-pressed="${!!on}"`} aria-label="${label}">${svg(icon)}${count}</button>`;
  return tweet(
    mine ? { ...p, name: sim.s.name, job: p.ad ? 'Ad' : '', title: p.big && PROGRESS[p.big]?.what } : p,
    (p.big ? `Day ${p.day}` : when(sim, p.t)) + (p.via ? ` · by ${esc(p.via)}` : ''),
    `${!open && sim.taleChoices(p).length ? `<button class="can-act" data-do="social:${p.id}">You can do something here</button>` : ''}<div class="under-post">${act('social', 0, BUBBLE, 'Comments', `${short(p.comments.length + (p.ai ? Math.round(p.likes / 30) : 0))}${n ? `<em>${n} new</em>` : ''}`)}${act('share', p.shared, SHARE, 'Share it', short(shares), 'share')}${act('like', p.liked, HEART, 'Like', short(likes))}<span class="like">${svg(VIEWS)}${short(p.likes * 23 + 40)}</span></div>`,
    open ? 'open' : '',
  );
}
function comment(sim, p, c, n) {
  const mine = c.who === 'me',
    name = mine ? sim.s.name : c.who,
    K = COMMENTS[c.kind],
    a = K?.answers[c.answer];
  return `<div class="comment${c.fresh ? ' new' : ''}">${face(name)}<div><p><b>${esc(name)}</b>${mine && c.via ? ` <small>by ${esc(c.via)}</small>` : ''} ${esc(c.text)}</p>
    ${mine && p.brought ? `<p class="notes"><b class="yes">${esc(FROM_MENTION(p.brought))}</b></p>` : ''}
    ${a ? `<p class="mine">${c.via ? `${esc(c.via)}, for you` : 'You'}: ${esc(a.label)}</p><p><b>${esc(name)}</b> ${esc(c.back)}</p><p class="notes">${c.joined ? `<b class="yes">+${c.joined} user${c.joined > 1 ? 's' : ''}</b>` : ''}${fxChips(c.via ? sim.herFx(a.fx) : a.fx)}</p>` : ''}
    ${K && !a ? `<div class="answers">${K.answers.map((x, i) => `<button data-do="comment:${p.id},${n},${i}">${esc(x.label)}</button>`).join('')}</div>` : ''}
    ${mine || c.lab || (K && !a) ? '' : reach(sim, c.who)}</div></div>`;
}
function onePost(sim, p) {
  const mine = p.who === 'me';
  const can = sim.taleChoices(p),
    copy = p.copy && sim.s.offers.copy?.heard && !sim.s.offers.copy.did && !sim.s.offers.end;
  const body = `${article(sim, p, true)}${mine && p.brought ? `<p class="notes"><b class="yes">${esc(FROM_MENTION(p.brought))}</b></p>` : ''}${p.ad && sim.adOfId(p.ad) ? `<button class="link" data-do="ad:${p.ad}">See how this ad does</button>` : ''}${mine && p.fx ? `<p class="notes">${fxChips(p.fx)}</p>` : ''}${can.length ? `<h3>What do you do?</h3>${can.map((label, i) => `<button class="choice" data-do="taledo:${p.id},${i}">${esc(label)}</button>`).join('')}` : ''}${
    copy
      ? `<h3>What do you do?</h3>${Object.entries(COPY.does)
          .map(([id, [label]]) => `<button class="choice" data-do="copydo:${p.id},${id}">${esc(label)}</button>`)
          .join('')}`
      : ''
  }${p.chose ? `<div class="yours"><small>You chose</small><b>${esc(p.chose)}</b><p>${esc(p.after)}</p><p class="notes">${fxChips(p.fx)}</p></div>` : ''}${p.comments.map((c, n) => comment(sim, p, c, n)).join('')}
    ${mine && !p.comments.length ? '<p class="none">No comments yet. Come back a little later.</p>' : ''}
    ${
      mine || p.mine
        ? ''
        : `<h3>Write a comment</h3><div class="answers">${Object.entries(REMARKS)
            .map(
              ([k, r]) =>
                `<button data-do="remark:${p.id},${k}" ${k === 'plug' && !sim.launched ? 'disabled' : ''}>${r.label}</button>`,
            )
            .join('')}</div>${
            p.by
              ? `<button class="link" data-do="social:b,${p.by}">${BUILDERS[p.by] ? 'Ask them for advice' : 'Write to this investor'}</button>`
              : p.ai || p.person || p.app || p.raised || p.job
                ? ''
                : reach(sim, p.who)
          }`
    }`;
  p.comments.forEach(c => delete c.fresh);
  p.seen = 1;
  return { title: mine ? 'Your post' : 'Post', body, back: `social:${mine ? 'mine' : p.ai ? 'ai' : ''}` };
}
const LETTER = '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>',
  HOUSE = '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  SPARK = '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
  ME = '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>';
// The bar at the bottom of the app.
const bar = (sim, at) => {
  const { feed, net } = sim.s,
    n = f => feed.filter(p => p.who !== 'me' && f(p) && sim.newForYou(p)).length;
  return `<nav class="x-bar">${[
    ['', 'Everyone', HOUSE, n(p => !p.ai)],
    ['ai', 'AI news', SPARK, n(p => p.ai)],
    ['inbox', 'Messages', LETTER, Object.values(net.letters).filter(l => l.state === 'offer').length],
    ['mine', 'My posts', ME, feed.reduce((a, p) => a + (p.who === 'me' ? sim.newForYou(p) : 0), 0)],
  ]
    .map(
      ([id, label, icon, k]) =>
        `<button data-do="social:${id}" class="${at === id ? 'on' : ''}" aria-pressed="${at === id}">${svg(icon)}${label}${k ? `<em>${k}</em>` : ''}</button>`,
    )
    .join('')}</nav>`;
};
const posts = (sim, list, none) =>
  list
    .map(p => article(sim, p))
    .reverse()
    .join('') || `<p class="none">${none}</p>`;
// What you can post today.
const writer = sim => {
  const { s } = sim;
  return `${s.progress.wait.map(id => `<button class="can-tell" data-do="social:tell,${id}"><b>${esc(PROGRESS[id].what)}</b>Tell people?</button>`).join('')}<div class="writer">${face(s.name)}<div><b>What is happening?</b>${
    s.today.post
      ? '<p>You posted today. Answer your comments, or write to somebody.</p>'
      : Object.entries(SOCIAL.kinds)
          .map(([k, [l]]) => {
            const why = sim.whyPost(k);
            return `<button data-do="post:${k}" ${why ? 'disabled' : ''}>${l}<small>${why || (s.lastPost === k ? 'Same as last time' : 'Post it')}</small></button>`;
          })
          .join('')
  }${sim.launched ? '<button data-do="app:ads">Ads<small>People you do not know</small></button>' : ''}</div></div>`;
};
// Something big happened: what do you say about it?
function tellPage(sim, id) {
  sim.sawPage(`social:tell,${id}`);
  return {
    title: 'Tell people?',
    body: `<div class="telling"><h3>${esc(PROGRESS[id].what)}</h3>${Object.entries(TONES)
      .map(
        ([k, x]) =>
          `<button class="choice" data-do="tellit:${id},${k}"><span class="tone">${esc(x.name)}</span>${esc(sim.progressText(id, k))}<small>${esc(x.line)}</small></button>`,
      )
      .join(
        '',
      )}<label for="own-words">Or in your own words</label><textarea id="own-words" rows="3" maxlength="${balance.progress.letters}" placeholder="What happened today?"></textarea><button class="go" data-do="tellown:${id}">Post it</button><button class="link" data-do="telllater:${id}">Keep it for yourself</button></div>`,
    back: 'social:',
  };
}
const myself = sim => ({ name: sim.s.name, line: `Building ${sim.idea?.name || 'something'}.` });
// The top of somebody's page.
const profile = (x, extra = '') =>
  `<div class="banner-x"></div><div class="profile">${face(x.name)}<b>${esc(x.name)}${x.tick ? TICK : ''}</b><small>${handle(x.name)}</small><p>${esc(x.line)}</p>${extra}</div>`;
// Somebody of the world, with all that they wrote lately.
function strangerPage(sim, id) {
  const p = sim.personOf(id),
    list = sim.s.feed.filter(x => x.person === +id),
    name = p?.name || list.at(-1)?.who;
  return {
    title: name || 'Nobody',
    body: name
      ? `${profile({ name, line: p?.job || 'Moved away.' })}<h3>Posts</h3>${posts(sim, list, 'Quiet these days.')}`
      : '<p class="none">This page does not exist any more.</p>',
    back: 'social:',
    foot: bar(sim, ''),
  };
}
function personPage(sim, id) {
  const x = BUILDERS[id] || INVESTORS_ONLINE[id],
    old = { who: x.name, text: x.post, by: id };
  return {
    title: x.name,
    body: `${profile({ name: x.name, tick: true, line: x.built ? `Built ${x.built}. ${x.what}` : `Investor. ${x.job}.` })}${personBody(sim, id)}<h3>Posts</h3>${sim.s.feed
      .filter(p => p.by === id)
      .map(p => article(sim, p))
      .reverse()
      .join('')}${tweet(old, 'pinned')}`,
    back: 'social:',
    foot: bar(sim, id),
  };
}
export function socialPage(sim, at) {
  const { s } = sim;
  if (at === 'manager') return { ...managerPage(sim), foot: bar(sim, at) };
  if (at.startsWith('b,')) return personPage(sim, at.slice(2));
  if (at.startsWith('p,')) return strangerPage(sim, at.slice(2));
  if (at.startsWith('tell,') && s.progress.wait.includes(at.slice(5))) return tellPage(sim, at.slice(5));
  const p = at && sim.postOf(at),
    foot = bar(sim, at === 'all' ? '' : at);
  if (p) return onePost(sim, p);
  if (at === 'inbox') return { title: 'Messages', body: inbox(sim), foot };
  if (at === 'mine')
    return {
      title: s.name,
      body: `${profile(myself(sim), `<p><b>${num(s.fans)}</b> followers</p>${levelLine(sim)}`)}${posts(
        sim,
        s.feed.filter(p => p.who === 'me'),
        'You have not posted yet.',
      )}`,
      foot,
    };
  const ai = at === 'ai',
    every = s.feed.filter(p => p.who !== 'me' && (!ai || p.ai)),
    list = every.slice(-(at === 'all' ? every.length : SOME)),
    best = s.lab.best,
    body = `${
      ai
        ? `<div class="trend"><small>Best AI right now</small><b>${esc(sim.modelOf(best))}</b><small>by ${esc(LABS[best].lab)}</small></div>`
        : managerStrip(sim) + writer(sim)
    }${posts(sim, list, ai ? 'Quiet today. The labs are sleeping, or they say so.' : 'Nothing yet. People post in the morning.')}${every.length > list.length && !ai ? '<button class="link" data-do="social:all">Older posts</button>' : ''}`;
  list.forEach(p => sim.sawPage(`social:${p.id}`));
  every.forEach(p => (p.seen = 1));
  return { title: SOCIAL.name, body, foot };
}

let stopVideo = () => {};
const after = () => {
  g.samePlace('phone');
  g.save();
};
const posted = p => {
  if (!p) return;
  g.beep(523, 784);
  socialClicks.social(String(p.id));
  g.trail.pop(); // Back does not go to the page where you wrote it
  g.save();
};
export const socialClicks = {
  social(at) {
    g.ui = { app: 'social', person: at };
    g.open('phone');
    // A new comment: you see it at once, also when there are many.
    document.querySelector('#modal .comment.new')?.scrollIntoView({ block: 'center' });
  },
  like(id) {
    const p = g.sim.postOf(id);
    p.liked = !p.liked;
    after();
  },
  share(id) {
    const p = g.sim.postOf(id);
    p.shared = !p.shared;
    after();
  },
  post(kind) {
    g.sim.post(kind);
    g.ui = { app: 'social', person: 'mine' };
    g.open('phone');
    g.save();
  },
  tellit(arg) {
    const [id, tone] = arg.split(',');
    posted(g.sim.tellProgress(id, tone));
  },
  tellown(id) {
    const box = document.getElementById('own-words'),
      p = g.sim.tellProgress(id, 'own', box.value);
    p ? posted(p) : box.focus();
  },
  telllater(id) {
    g.sim.skipProgress(id);
    socialClicks.social('');
    g.save();
  },
  comment(arg) {
    g.sim.answerComment(...arg.split(',').map(Number));
    after();
  },
  taledo(arg) {
    g.sim.chooseTale(...arg.split(','));
    g.beep(523, 659);
    after();
  },
  hearbeat(id) {
    const p = g.sim.postOf(id),
      { copy } = g.sim.s.offers,
      { hits, secs } = videoOf(p);
    stopVideo();
    stopVideo = playTake(hits, secs, '');
    if (!p.copy || copy?.heard) return;
    // You heard it. Now you know what to do, or you listen again.
    copy.heard = true;
    setTimeout(() => g.modalOpen === 'phone' && g.ui.person === String(id) && after(), secs * 1000);
  },
  copydo(arg) {
    const [id, did] = arg.split(',');
    g.sim.answerCopy(did);
    g.beep(523, 659);
    socialClicks.social(id);
    g.save();
  },
  remark(arg) {
    g.sim.remark(...arg.split(','));
    after();
  },
  reach(arg) {
    const [name, how] = arg.split(',');
    g.sim.reach(name, how);
    writing = '';
    g.beep(523, 784);
    after(); // you stay where you are, and can write to the next person
  },
  writeto(name) {
    writing = writing === name ? '' : name;
    after();
  },
};
