// The Social app: everybody's posts, your own posts with their comments, and private messages.
import { SOCIAL, COMMENTS, REMARKS, OPENERS } from '../social.js';
import { money } from '../sim.js';
import { g } from './state.js';
import { buildersList, personPage } from './network.js';
import { esc, num, svg, face, when, fxChips } from './parts.js';

const HEART =
    '<path d="M12 20S3.500 14.500 3.500 8.800A4.600 4.600 0 0 1 12 6.300a4.600 4.600 0 0 1 8.500 2.500C20.500 14.500 12 20 12 20z"/>',
  BUBBLE = '<path d="M4 5h16v11H10l-5 4v-4H4z"/>';
const fresh = p => p.comments.filter(c => c.fresh).length;
// New posts of other people, and new comments under yours.
export const newSocial = s => s.feed.reduce((n, p) => n + (p.who === 'me' ? fresh(p) : p.seen ? 0 : 1), 0);

// The button that starts a private message, with the reason when it cannot.
function reach(sim, name) {
  const why = sim.whyReach(name);
  return why && !sim.launched
    ? ''
    : `<button class="link" data-do="social:dm,${esc(name)}" ${why ? 'disabled' : ''}>${why || `Message ${esc(name)}`}</button>`;
}
function article(sim, p, open) {
  const s = sim.s,
    mine = p.who === 'me',
    name = mine ? s.name : p.who,
    n = fresh(p);
  return `<article>${face(name)}<div><b>${esc(name)}</b> <small>${when(sim, p.t)}</small><p>${esc(p.text)}</p><div class="under-post"><button class="like${p.liked ? ' on' : ''}" data-do="like:${p.id}" aria-pressed="${!!p.liked}" aria-label="Like">${svg(HEART)}${num(p.likes + (p.liked ? 1 : 0))}</button>${open ? '' : `<button class="like" data-do="social:${p.id}" aria-label="Comments">${svg(BUBBLE)}${p.comments.length || (mine ? 0 : 'Comment')}${n ? `<em>${n} new</em>` : ''}</button>`}</div></div></article>`;
}
function comment(sim, p, c, n) {
  const mine = c.who === 'me',
    name = mine ? sim.s.name : c.who,
    K = COMMENTS[c.kind],
    a = K?.answers[c.answer];
  return `<div class="comment">${face(name)}<div><p><b>${esc(name)}</b> ${esc(c.text)}</p>
    ${a ? `<p class="mine">You: ${esc(a.label)}</p><p><b>${esc(name)}</b> ${esc(c.back)}</p><p class="notes">${c.joined ? `<b class="yes">+${c.joined} user${c.joined > 1 ? 's' : ''}</b>` : ''}${fxChips(a.fx)}</p>` : ''}
    ${K && !a ? `<div class="answers">${K.answers.map((x, i) => `<button data-do="comment:${p.id},${n},${i}">${esc(x.label)}</button>`).join('')}</div>` : ''}
    ${mine || (K && !a) ? '' : reach(sim, c.who)}</div></div>`;
}
function onePost(sim, p) {
  const mine = p.who === 'me';
  const body = `${article(sim, p, true)}${p.comments.map((c, n) => comment(sim, p, c, n)).join('')}
    ${mine && !p.comments.length ? '<p class="none">No comments yet. Come back a little later.</p>' : ''}
    ${
      mine || p.mine
        ? ''
        : `<h3>Write a comment</h3><div class="answers">${Object.entries(REMARKS)
            .map(
              ([k, r]) =>
                `<button data-do="remark:${p.id},${k}" ${k === 'plug' && !sim.launched ? 'disabled' : ''}>${r.label}</button>`,
            )
            .join('')}</div>${reach(sim, p.who)}`
    }`;
  p.comments.forEach(c => delete c.fresh);
  p.seen = 1;
  return { title: mine ? 'Your post' : 'Post', body, back: `social:${mine ? 'mine' : ''}` };
}
function privateMessage(sim, name) {
  return {
    title: name,
    body: `<div class="card-of">${face(name)}<h3>${esc(name)}</h3><p>Not a user yet. How do you start?</p></div>${Object.entries(
      OPENERS,
    )
      .map(
        ([k, o]) =>
          `<button class="choice" data-do="reach:${esc(name)},${k}">${o.label}<small>“${esc(o.say.replace('{name}', name).replace('{it}', sim.idea?.short || 'my app'))}”${o.cost ? ` Costs ${money(o.cost)}.` : ''}</small></button>`,
      )
      .join('')}`,
    back: 'social:',
  };
}
const tabs = (at, news, offers) =>
  `<nav class="tabs">${[
    ['', 'Everyone', 0],
    ['mine', 'My posts', news],
    ['builders', 'Builders', offers],
  ]
    .map(
      ([id, label, n]) =>
        `<button data-do="social:${id}" class="${at === id ? 'on' : ''}" aria-pressed="${at === id}">${label}${n ? `<em>${n}</em>` : ''}</button>`,
    )
    .join('')}</nav>`;
export function socialPage(sim, at) {
  const s = sim.s;
  if (at.startsWith('dm,')) return privateMessage(sim, at.slice(3));
  if (at.startsWith('b,')) return personPage(sim, at.slice(2));
  const p = at && at !== 'mine' && sim.postOf(at);
  if (p) return onePost(sim, p);
  const mine = at === 'mine',
    offers = Object.values(s.net.letters).filter(l => l.state === 'offer').length,
    list = s.feed.filter(p => (p.who === 'me') === mine),
    news = s.feed.reduce((n, p) => n + (p.who === 'me' ? fresh(p) : 0), 0);
  if (at === 'builders') return { title: SOCIAL.name, body: tabs(at, news, offers) + buildersList(sim) };
  const body = `<div class="me-row">${face(s.name)}<span><b>${esc(s.name)}</b><small>${num(s.fans)} followers</small></span></div>
    ${
      s.today.post
        ? '<p class="none">You posted today. Answer your comments, or write to somebody.</p>'
        : `<div class="acts three">${Object.entries(SOCIAL.kinds)
            .map(([k, [l]]) => {
              const why = sim.whyPost(k);
              return `<button data-do="post:${k}" ${why ? 'disabled' : ''}>${l}<small>${why || (s.lastPost === k ? 'Same as last time' : 'Post it')}</small></button>`;
            })
            .join('')}</div>`
    }
    ${tabs(at, news, offers)}
    ${
      list
        .map(p => article(sim, p))
        .reverse()
        .join('') ||
      `<p class="none">${mine ? 'You have not posted yet.' : 'Nothing yet. People post in the morning.'}</p>`
    }`;
  if (!mine) list.forEach(p => (p.seen = 1));
  return { title: SOCIAL.name, body };
}

const after = () => {
  g.samePlace('phone');
  g.save();
};
export const socialClicks = {
  social(at) {
    g.ui = { app: 'social', person: at };
    g.open('phone');
  },
  like(id) {
    const p = g.sim.postOf(id);
    p.liked = !p.liked;
    after();
  },
  post(kind) {
    g.sim.post(kind);
    g.ui = { app: 'social', person: 'mine' };
    g.open('phone');
    g.save();
  },
  comment(arg) {
    g.sim.answerComment(...arg.split(',').map(Number));
    after();
  },
  remark(arg) {
    g.sim.remark(...arg.split(','));
    after();
  },
  reach(arg) {
    const [name, how] = arg.split(',');
    g.sim.reach(name, how);
    g.ui = { app: 'messages', person: name };
    g.open('phone');
    g.save();
  },
};
