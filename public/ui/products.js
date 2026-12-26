// Several products in one startup: the buttons to change from one to the other, who works on which one, and the windows
// to begin, close or bring back a product. The rules are in rules/products.js.
import { IDEAS } from '../story.js';
import { money } from '../sim.js';
import { g } from './state.js';
import { esc, num, row, face, ROLE } from './parts.js';

const facts = x =>
  x.launched ? `${num(x.users)} user${Math.floor(x.users) === 1 ? '' : 's'}` : `${num(x.points)} points, not out yet`;
const pill = x =>
  `<button data-do="workon:${x.id}" aria-pressed="${x.now}"><b>${esc(x.name)}</b><small>${facts(x)}</small></button>`;
// One button for each product. With only one there is nothing to choose.
export const productBar = sim =>
  sim.severalProducts
    ? `<div class="switcher" role="group" aria-label="Your products">${sim.productList.map(pill).join('')}</div>`
    : '';

/* ---- who works on what ---- */
export function workPick(sim, p) {
  if (!sim.severalProducts || sim.isHelper(p)) return '';
  const on = sim.worksOn(p),
    list = sim.productList,
    one = (ids, name) =>
      `<button data-do="workfor:${p.id},${ids.join('+')}" aria-pressed="${ids.join() === on.join()}">${esc(name)}</button>`,
    part = Math.round(sim.b.products.both.part * 100);
  return `<div class="workson"><small>Works on</small>${list.map(x => one([x.id], x.name)).join('')}${one(
    list.map(x => x.id),
    'Both',
  )}</div>${
    on.length > 1
      ? `<p>${part}% of a day for each. ${p.twice?.paid ? 'They get more pay for it.' : 'They do two jobs for one salary, and they notice.'}</p>`
      : ''
  }`;
}
export const knowsBadge = (sim, c) =>
  sim.severalProducts && sim.knowsIt(c)
    ? `Built this kind of app before: ${Math.round((sim.b.products.knows - 1) * 100)}% faster on ${esc(sim.s.name)}`
    : '';
// Above the people who look for work.
export const hireFor = sim =>
  sim.severalProducts
    ? `<p>Who you hire now works on <b>${esc(sim.s.name)}</b>. Tap to change it.</p>${productBar(sim)}`
    : '';

/* ---- the windows ---- */
const nameField = value =>
  `<label class="product-name">Its name<input id="product-name" type="text" maxlength="24" value="${esc(value)}" autocomplete="off"></label>`;
const typedName = () => document.getElementById('product-name')?.value || '';
let backAs = ''; // the idea of the lost product, as you picked it

export const productWindows = {
  // You picked another idea, and there is a product already.
  pivot: () => {
    const { sim } = g,
      x = IDEAS[g.pivotTo],
      why = sim.whyNewProduct() || sim.whyWorkOn(),
      old = esc(sim.s.name);
    return `<h2>Build ${esc(x.short)}</h2>${
      why
        ? `<p>${esc(why)}.</p>`
        : `<p><b>${old} stays.</b> Its users, its money and its team go on while you build the new one. You can change between them at any time.</p>${nameField(x.brand)}<div class="foot"><button class="go" data-do="newproduct:${g.pivotTo}">Start it next to ${old}</button></div>`
    }<div class="foot"><button class="quiet" data-do="ideas">Not now</button><button class="link" data-do="replace">Or close ${old} and build this instead</button></div>`;
  },
  replace: () => {
    const { s } = g.sim;
    return `<h2>Close ${esc(s.name)}?</h2><p>This is for good. ${s.users >= 1 ? `<b>${num(s.users)} users</b> and all its customers are gone` : 'All that you built is gone'}, and you start again from zero. Your money, your team and your followers stay.</p><div class="foot"><button class="go" data-do="close">Keep ${esc(s.name)}</button><button class="quiet" data-do="pick:${g.pivotTo}">Close it for good</button></div>`;
  },
  // Right after a new product began.
  whoworks: () => {
    const { sim } = g,
      team = sim.s.staff.filter(p => !sim.isHelper(p));
    return `<h2>Who works on what?</h2><p>${team.length ? `Nobody works on ${esc(sim.s.name)} yet, only you. Move somebody, let them do both, or hire new people.` : `Only you work on ${esc(sim.s.name)}. You can hire somebody for it.`}</p>${team
      .map(
        p =>
          `<div class="worker">${face(p.name)}<div><b>${esc(p.name)}, ${ROLE[p.role][0].toLowerCase()}</b>${workPick(sim, p)}</div></div>`,
      )
      .join(
        '',
      )}<div class="foot"><button class="go" data-do="close">Done</button><button class="quiet" data-do="app:team">Hire new people</button></div>`;
  },
  closeproduct: () => {
    const { s } = g.sim;
    return `<h2>Close ${esc(s.name)}?</h2><p>This is for good. ${num(s.users)} users and all its customers are gone. The people who worked on it go to your other product.</p><div class="foot"><button class="go" data-do="dash:product">Keep it</button><button class="quiet" data-do="closenow">Close it for good</button></div>`;
  },
  // A product from before a startup could have more than one.
  lost: () => {
    const { sim } = g,
      L = sim.s.lost,
      why = L && sim.whyNewProduct();
    if (!L) return '<h2>All is here</h2><div class="foot"><button class="go" data-do="close">Okay</button></div>';
    if (!L.ideas.includes(backAs)) backAs = L.ideas[0];
    return `<h2>Bring your old product back</h2><p>When you began something new, your old product with <b>${num(L.users)} users</b> was gone. That was wrong. It can run next to the new one.</p>
      ${why ? `<p>${esc(why)}. Close one first.</p>` : `<h3>What was it?</h3><div class="lost-ideas">${L.ideas.map(id => `<button data-do="lostidea:${id}" aria-pressed="${id === backAs}">${esc(IDEAS[id].name)}</button>`).join('')}</div>${nameField(IDEAS[backAs].brand)}<p><small>Its users and your old team come back. The names of its customers and its features were not saved, so you choose the features again.</small></p>`}
      <div class="foot"><button class="go" data-do="bringback" ${why ? 'disabled' : ''}>Bring it back</button><button class="quiet" data-do="close">Later</button><button class="link" data-do="forgetlost">I do not want it</button></div>`;
  },
};
// In the Product tab of the dashboard.
export const productSettings = sim =>
  sim.severalProducts
    ? `<h3>This product</h3>${nameField(sim.s.name)}<div class="foot"><button class="quiet" data-do="renameproduct">Save the name</button><button class="link" data-do="closeproduct">Close this product</button></div>`
    : '';
// At the top of the window with all ideas.
export const lostRow = sim =>
  sim.s.lost
    ? row('Your old product', `It had ${num(sim.s.lost.users)} users. It can come back.`, 'lost:', 'Bring it back')
    : '';
// What each product did yesterday, in the morning.
export const productLines = (list = []) =>
  list.length
    ? `<h3>Your products</h3><div class="book">${list.map(x => `<div class="line"><span>${esc(x.name)}<small>${num(x.users)} users, ${x.gained >= 0 ? '+' : ''}${num(x.gained)}</small></span><b class="${x.income ? 'yes' : ''}">${x.income ? '+' : ''}${money(x.income)}</b></div>`).join('')}</div>`
    : '';

/* ---- the buttons ---- */
const change = id => {
  const { sim } = g,
    why = +id === sim.s.sid ? '' : sim.whyWorkOn();
  if (why) g.toast(why);
  return !why && sim.workOn(+id);
};
export const productClicks = {
  workon(id) {
    if (!change(id)) return;
    g.toast(`You work on ${g.sim.s.name} now`);
    if (g.modalOpen) g.samePlace(g.modalOpen);
    g.save();
  },
  // A notification about one product: go there first. "in:2,dash:inbox" opens the inbox of product 2.
  in(arg) {
    const at = arg.indexOf(',');
    if (change(arg.slice(0, at))) g.follow(arg.slice(at + 1));
  },
  newproduct(idea) {
    if (!g.sim.openProduct(idea, typedName())) return;
    g.cheer();
    g.open('whoworks');
    g.save();
  },
  replace: () => g.open('replace'),
  workfor(arg) {
    const [id, on] = arg.split(',');
    g.sim.setWork(+id, on.split('+').map(Number));
    g.samePlace(g.modalOpen);
    g.save();
  },
  renameproduct() {
    g.sim.renameProduct(typedName());
    g.samePlace('dash');
    g.save();
  },
  closeproduct: () => g.open('closeproduct'),
  closenow() {
    const { name, sid } = g.sim.s;
    if (!g.sim.closeProduct(sid)) return g.toast(g.sim.whyWorkOn());
    g.toast(`${name} is closed`);
    g.open('dash');
    g.save();
  },
  lost: () => g.open('lost'),
  lostidea(id) {
    backAs = id;
    g.samePlace('lost');
  },
  bringback() {
    if (!g.sim.bringBack(backAs, typedName())) return;
    g.cheer();
    g.toast('It is back, and it earns money again', 6000);
    g.open('dash');
    g.save();
  },
  forgetlost() {
    g.sim.forgetLost();
    g.close();
    g.save();
  },
};
