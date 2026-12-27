// The notifications: the one that comes up at the top of the screen, and the app that keeps them all.
// Which one comes up, and when, is decided in rules/alerts.js.
import { ALERT_KINDS } from '../rules/alerts.js';
import { g } from './state.js';
import { esc, face, when } from './parts.js';

const $ = id => document.getElementById(id),
  STAYS = 12,
  SHORT = 6; // seconds on the screen. If you do nothing, it comes back later.
let now = null, // the one on the screen
  left = 0;

function hide() {
  now = null;
  $('alert').hidden = true;
}
export const newAlerts = hide;
// Called a few times a second. calm: nothing else asks for your attention.
export function drawAlert(dt, calm) {
  if (now && (now.read || !calm || (left -= dt) <= 0)) hide();
  if (now || !calm) return;
  now = g.sim.nextAlert;
  if (!now) return;
  g.sim.alertShown(now.k);
  left = now.once ? SHORT : STAYS;
  $('alert').dataset.level = now.once ? 'know' : 'need'; // how it looks says how important it is
  $('alertK').textContent = now.once ? 'Good to know' : ALERT_KINDS[now.kind];
  $('alertT').textContent = now.title;
  $('alertH').textContent = now.text;
  $('alert').hidden = false;
  if (!now.once) g.beep(880, 1175);
}
$('alert').onclick = e => {
  const b = e.target.closest('[data-alert]');
  if (!b || !now) return;
  const { k, go } = now;
  g.sim.readAlert(k);
  hide();
  if (b.dataset.alert === 'open') g.follow(go);
  g.save();
};

// One line for everything that leads to the same place, the newest on top.
function lines(sim, list) {
  const groups = new Map();
  for (const a of [...list].reverse()) groups.set(a.go, [...(groups.get(a.go) || []), a]);
  return [...groups.values()]
    .map(([a, ...more]) => {
      const n = [a, ...more].filter(x => !x.read).length;
      return `<button class="thread${n ? ' new' : ''}" data-do="alert:${a.k}">${face(a.title)}<span><b>${esc(a.title)}</b><small>${esc(a.text)}</small></span><span class="when">${ALERT_KINDS[a.kind]}, ${when(sim, a.t)}${n ? `<em>${n}</em>` : ''}</span></button>`;
    })
    .join('');
}
export function alertsPage(sim) {
  const { alerts } = sim.s,
    open = sim.openAlerts,
    rest = alerts.filter(a => !open.includes(a)),
    ahead = sim.mustsAhead;
  return {
    title: 'Notifications',
    body: `${alerts.some(a => !a.read) ? '<button class="quiet" data-do="allread">Mark all as read</button>' : ''}
      ${ahead.length ? `<h3>Do not miss</h3>${ahead.map(m => `<p class="ahead"><b>${esc(m.text)}</b><small>${esc(m.when)}</small></p>`).join('')}` : ''}
      <h3>Needs you</h3>${lines(sim, open) || '<p class="none">Nothing waits for you.</p>'}
      <h3>Good to know</h3>${lines(sim, rest) || '<p class="none">Nothing yet.</p>'}`,
  };
}
export const alertClicks = {
  alert(k) {
    const { go } = g.sim.s.alerts.find(a => a.k === +k);
    g.sim.readAlert(+k);
    g.follow(go);
    g.save();
  },
  allread() {
    g.sim.readAllAlerts();
    g.samePlace('phone');
    g.save();
  },
};
