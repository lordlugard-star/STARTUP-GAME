// The "Tech setup" tab of the Homes window: your desk, live, and everything you can put on it.
import { money } from '../sim.js';
import { GLOWS } from '../setup.js';
import { SHOWS } from '../setup-screens.js';
import { g, balance } from './state.js';
import { esc, focusOn, hex } from './parts.js';

// The groups on the page: name, line, and which slots of balance.json are in it.
const GROUPS = [
  ['Computers', 'For bigger projects', ['computer']],
  ['Screens', 'One, or a wall of them', ['screen']],
  ['Light and comfort', 'To make the corner yours', ['lights', 'keys', 'chair']],
];
// One line for each thing. What it does to your work is added from balance.json.
const TEXT = {
  fastLaptop: 'Thin, dark and quick. No more waiting.',
  gamingPc: 'A tower with a glass side and coloured fans.',
  proPc: 'White, cooled by water. Strong enough to train an AI.',
  bigScreen: 'One wide, clear screen.',
  curvedScreen: 'It bends around you.',
  tradeScreens: 'Six screens with live charts, like a trader.',
  colorLights: 'Honeycomb lamps, light bars and a glow on the wall. Choose your colour.',
  gamingKeys: 'Keys, mouse and headset that shine in your colour.',
  gamingChair: 'A high back in red and black. You get tired a little slower.',
};
const LED = '#4fa3ff';
// One drawing for each thing, 64 by 64.
const DRAW = {
  fastLaptop: `<path fill="#2b2e38" d="M13 14h38v28H13z"/><path fill="#12142b" d="M16 17h32v22H16z"/><path fill="#ffc83d" d="M19 21h10v2.500H19z"/><path fill="${LED}" d="M31 21h12v2.500H31zM22 26h14v2.500H22z"/><path fill="#7ee0a1" d="M22 31h9v2.500h-9z"/><path fill="#ff7d6b" d="M33 31h11v2.500H33z"/><path fill="#4c515e" d="M6 44h52l-4 6H10z"/>`,
  gamingPc: `<path fill="#17191f" d="M15 7h34v50H15z"/><path fill="#232735" d="M19 11h26v42H19z"/><g fill="none" stroke="${LED}" stroke-width="3"><circle cx="32" cy="22" r="8"/><circle cx="32" cy="42" r="8"/></g><path stroke="#8f97a8" stroke-width="2" d="M32 15v14M25 22h14M32 35v14M25 42h14"/>`,
  proPc: `<path fill="#eef0f4" d="M10 5h40v54H10z"/><path fill="#20242f" d="M14 9h22v46H14z"/><path fill="none" stroke="#ff3f8f" stroke-width="3" d="M18 20h14v-7M18 27h14v14"/><path fill="#d5d9e0" d="M16 41h18v7H16z"/><g fill="none" stroke="#ff3f8f" stroke-width="2"><circle cx="43" cy="16" r="4.500"/><circle cx="43" cy="31" r="4.500"/><circle cx="43" cy="46" r="4.500"/></g>`,
  bigScreen: `<path fill="#17191f" d="M5 11h54v34H5z"/><path fill="#0b2b33" d="M8 14h48v28H8z"/><path fill="none" stroke="#49e0c4" stroke-width="3" d="M10 38l10-6 9 3 11-12 14-6"/><path fill="#ffc83d" d="M11 17h12v4H11z"/><path fill="#2b2e38" d="M29 45h6v7h9v3H20v-3h9z"/>`,
  curvedScreen: `<path fill="#17191f" d="M3 15q29 9 58 0v28q-29 9-58 0z"/><path fill="#5b2a86" d="M6 19q26 7 52 0v20q-26 7-52 0z"/><path fill="#ff7a66" d="M6 33q26 7 52 0v6q-26 7-52 0z"/><circle cx="44" cy="26" r="3.500" fill="#ffe9b8"/><path fill="#12142b" d="M12 40v-9h6v10zM22 42V29h7v13.500zM35 42.500V31h7v11zM46 41v-8h6v7z"/><path fill="#2b2e38" d="M29 47h6v6h9v3H20v-3h9z"/>`,
  tradeScreens: `<g fill="#17191f"><path d="M3 9h18v18H3zM23 7h18v18H23zM43 9h18v18H43zM3 29h18v18H3zM23 27h18v18H23zM43 29h18v18H43z"/></g><path fill="none" stroke="#2fd18a" stroke-width="2.500" d="M5 22l5-5 4 3 5-7M25 41l5-8 4 3 5-6M45 22l5-3 4 1 5-7"/><path fill="none" stroke="#ff5a5f" stroke-width="2.500" d="M25 12l5 5 4-2 5 6M45 34l5 4 4-2 5 6"/><path fill="none" stroke="#ffc83d" stroke-width="2.500" d="M5 42l5-4 4 2 5-7"/><path fill="#2b2e38" d="M29 45h6v8h9v3H20v-3h9z"/>`,
  colorLights: `<path fill="#241a4d" d="M0 0h64v64H0z"/><g fill="#9a4bff" stroke="#e9dcff" stroke-width="2"><path d="M32 23l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/><path d="M15.500 13.500l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/><path d="M48.500 13.500l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/></g><path stroke="#ff3f8f" stroke-width="4" stroke-linecap="round" d="M10 54h44"/>`,
  gamingKeys: `<path fill="none" stroke="#17191f" stroke-width="4" d="M18 27v-4a14 14 0 0 1 28 0v4"/><rect fill="#17191f" x="13" y="22" width="8" height="13" rx="3"/><rect fill="#17191f" x="43" y="22" width="8" height="13" rx="3"/><path fill="${LED}" d="M15 25h3v7h-3zM46 25h3v7h-3z"/><rect fill="${LED}" x="5" y="40" width="54" height="17" rx="3"/><path stroke="#17191f" stroke-width="3.500" stroke-dasharray="4.500 2" d="M8 44.500h48M8 49h48M8 53.500h48"/>`,
  gamingChair: `<path fill="#17191f" d="M20 5h24l3 32H17z"/><path fill="#e5352b" d="M20 5h5l-2 32h-6zM39 5h5l3 32h-6zM26 9h12v6H26z"/><path fill="#17191f" d="M13 36h38v8H13z"/><path fill="#e5352b" d="M13 36h6v8h-6zM45 36h6v8h-6z"/><path stroke="#2b2e38" stroke-width="4" stroke-linecap="round" d="M32 44v9M18 57l14-5 14 5"/>`,
};

let asking = ''; // what you want to buy while something else stands in its place
// The question before you replace a computer or a screen: the old one, the new one, and what happens to the old one.
function swap(sim, id, t, old) {
  const was = balance.shop[old].name,
    faster = t.work > Math.max(...sim.ownedTech(t.slot).map(o => balance.shop[o].work)),
    pic = o => `<svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[o]}</svg>`;
  return `<div class="swap"><div class="swap-pics">${pic(old)}<span aria-hidden="true">→</span>${pic(id)}</div>
    <p><b>You already have a ${t.slot} on your desk: ${esc(was)}.</b> Do you want to replace it with this one: ${esc(t.name)}?</p>
    <p>The old one goes into storage. It stays yours, and you can put it back.${faster ? '' : ` You will not work faster with the new one.`}</p>
    <div class="swap-do"><button class="go" data-do="buy:${id}">Replace it, ${money(t.cost)}</button><button class="quiet" data-do="keeptech:${id}">Keep the old one</button></div></div>`;
}
const shop = () => Object.entries(balance.shop).filter(([, t]) => t.group === 'tech');
function thing(sim, id, t) {
  const mine = sim.has(id),
    why = sim.whyBuy(id),
    on = sim.deskSetup[t.slot],
    used = on === undefined || on === id,
    taken = !mine && !why && on, // something else stands there
    opens = t.power && sim.bigProjects.find(p => p.power === t.power),
    facts = [t.work && `You work ${Math.round((t.work - 1) * 100)}% faster`, opens && `Opens: ${opens.name}`].filter(
      Boolean,
    );
  const button = !mine
    ? `<button class="go" data-do="${taken ? 'swap' : 'buy'}:${id}" aria-label="${esc(`${why || 'Buy'}: ${t.name}`)}" ${why ? 'disabled' : ''}>${why || 'Buy'}</button>`
    : used
      ? '<span class="chip yes">On your desk</span>'
      : `<button class="quiet" data-do="usetech:${id}">Put it on my desk</button>`;
  return `<section class="thing${mine ? ' own' : ''}" id="thing-${id}" tabindex="-1"><svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[id]}</svg><div><h4>${esc(t.name)}</h4><p>${TEXT[id]}</p>${facts.length ? `<p class="facts">${facts.map(f => `<span>${esc(f)}</span>`).join('')}</p>` : ''}</div>${taken && asking === id ? swap(sim, id, t, on) : `<div class="thing-buy">${mine ? `<span>${used ? '' : 'In storage'}</span>` : `<b>${money(t.cost)}</b>`}${button.replace('On your desk', t.slot === 'chair' ? 'Yours' : 'On your desk')}</div>`}</section>`;
}
function choices(sim) {
  const own = sim.deskSetup,
    shines = own.lights || own.keys || ['gamingPc', 'proPc'].includes(own.computer);
  const colors = Object.entries(GLOWS)
    .map(
      ([id, c]) =>
        `<button data-do="glow:${id}" class="${id === 'all' ? 'all' : ''}" style="${id === 'all' ? '' : `background:${hex(c)}`}" aria-label="${id === 'all' ? 'Every colour' : id}" aria-pressed="${own.glow === id}"></button>`,
    )
    .join('');
  const shows = Object.entries(SHOWS)
    .map(
      ([id, name]) =>
        `<button data-do="onscreen:${id}" class="${own.show === id ? 'on' : ''}" aria-pressed="${own.show === id}">${name}</button>`,
    )
    .join('');
  return `${shines ? `<div class="pick"><span>Light</span><div class="sw" role="group">${colors}</div></div>` : ''}${own.computer || own.screen ? `<div class="pick"><span>On your screens</span><div class="shows">${shows}</div></div>` : ''}`;
}
export function techPage(sim) {
  const away = g.world.inside;
  return `<div class="setup">${away ? '<p class="none">Go home to see your desk. What you buy is brought there.</p>' : '<canvas id="setup-view" width="800" height="450" role="img" aria-label="Your desk, as it looks now"></canvas><button class="quiet" data-do="seedesk">Go to your desk</button>'}</div>${choices(sim)}
    ${GROUPS.map(
      ([name, line, slots]) =>
        `<h3>${name}<small>${line}</small></h3><div class="things">${shop()
          .filter(([, t]) => slots.includes(t.slot))
          .map(([id, t]) => thing(sim, id, t))
          .join('')}</div>`,
    ).join('')}
    <p>Your setup moves with you to every home.${sim.launched ? ' The big projects are on your dashboard.' : ' Big projects open once your product is live.'}</p>${sim.launched ? '<div class="foot"><button class="quiet" data-do="dash:big">See the big projects</button></div>' : ''}`;
}

// The picture is a copy of the middle of the 3D view, which goes close to your desk while this page is open.
const middle = c => {
  const w = Math.min(c.width, (c.height * 16) / 9);
  return [(c.width - w) / 2, (c.height - (w * 9) / 16) / 2, w, (w * 9) / 16];
};
export function lookAtSetup() {
  const c = g.world.canvas;
  g.world.showDesk({ wide: middle(c)[2] / c.width });
}
export function drawSetup() {
  const view = g.modalOpen === 'tech' && document.getElementById('setup-view');
  if (view) view.getContext('2d').drawImage(g.world.canvas, ...middle(g.world.canvas), 0, 0, view.width, view.height);
}

const change = (what, value) => {
  g.sim.setUp(what, value);
  if (g.world.setup) g.world.setup.own[what] = value;
  g.samePlace('tech');
  g.save();
};
export const techClicks = {
  glow: id => change('glow', id),
  onscreen: id => change('show', id),
  swap(id) {
    asking = id;
    g.samePlace('tech');
    focusOn(`#thing-${id} .swap .go`);
    document.querySelector(`#thing-${id}`).scrollIntoView({ block: 'nearest' });
  },
  keeptech(id) {
    asking = '';
    g.samePlace('tech');
    focusOn(`#thing-${id}`);
  },
  usetech(id) {
    const { slot } = balance.shop[id];
    g.sim.setUp(slot, id);
    g.sim.on('setup', slot);
    g.samePlace('tech');
    g.save();
  },
  seedesk() {
    g.close();
    g.world.showDesk({ live: true });
  },
  readyseen() {
    g.ready = null;
    g.close();
  },
};
