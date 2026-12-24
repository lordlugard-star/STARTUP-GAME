// The "Tech setup" tab of the Homes window: your desk, live, and everything you can put on it.
import { money } from '../sim.js';
import { g, balance } from './state.js';
import { esc, focusOn } from './parts.js';
import { customizePage } from './customize.js';

// The groups on the page: name, line, and which slots of balance.json are in it.
const GROUPS = [
  ['Computers', 'For bigger projects', ['computer']],
  ['Screens', 'One, or a wall of them', ['screen']],
  ['Desks', 'In the colours you want', ['desk']],
  ['Chairs', 'You get tired a little slower', ['chair']],
  ['Light and small things', 'To make the corner yours', ['lights', 'keys', 'tablet', 'phone']],
];
// One line for each thing. What it does to your work is added from balance.json.
const TEXT = {
  fastLaptop: 'Thin, dark and quick. No more waiting.',
  bladeLaptop: 'Wide and heavy, with a line of light around it. It can train something small.',
  gamingPc: 'A tower with a glass side and coloured fans.',
  proPc: 'White, cooled by water. Strong enough to train an AI.',
  bigScreen: 'One wide, clear screen.',
  curvedScreen: 'It bends around you.',
  tradeScreens: 'Six screens with live charts, like a trader.',
  colorLights: 'Honeycomb lamps, light bars and a glow on the wall. Choose your colour.',
  gamingKeys: 'Keys, mouse and headset that shine in your colour.',
  gamingChair: 'A high back with stripes, like a racing car.',
  stackScreens: 'Your laptop below, a big screen above it, and one on each side.',
  tablet: 'On a small stand at the corner. It shows what your screens show.',
  phoneDock: 'Your phone stands next to you while it charges.',
  oakDesk: 'Thick wood on four round legs.',
  gamerDesk: 'Slanted legs, and a line of light all around.',
  standDesk: 'Two strong legs with a motor, clean and flat.',
  glassDesk: 'Coloured glass on a thin frame, with a shelf below.',
  bossDesk: 'Heavy, with six drawers and gold handles.',
  shellChair: 'A soft round seat on four legs.',
  meshChair: 'Thin cloth that lets the air through, and a head rest.',
  bossChair: 'Three thick cushions and soft arms.',
};
const LED = '#4fa3ff';
// One drawing for each thing, 64 by 64.
const DRAW = {
  fastLaptop: `<path fill="#2b2e38" d="M13 14h38v28H13z"/><path fill="#12142b" d="M16 17h32v22H16z"/><path fill="#ffc83d" d="M19 21h10v2.500H19z"/><path fill="${LED}" d="M31 21h12v2.500H31zM22 26h14v2.500H22z"/><path fill="#7ee0a1" d="M22 31h9v2.500h-9z"/><path fill="#ff7d6b" d="M33 31h11v2.500H33z"/><path fill="#4c515e" d="M6 44h52l-4 6H10z"/>`,
  bladeLaptop: `<path fill="#17191f" d="M9 10h46v33H9z"/><path fill="#2a1550" d="M12 13h40v27H12z"/><path fill="none" stroke="#ff7a3a" stroke-width="3" d="M17 34l9-9 7 5 13-13"/><path fill="#2b2e38" d="M4 45h56l-4 8H8z"/><path fill="${LED}" d="M8 53h48v2.500H8z"/>`,
  gamingPc: `<path fill="#17191f" d="M15 7h34v50H15z"/><path fill="#232735" d="M19 11h26v42H19z"/><g fill="none" stroke="${LED}" stroke-width="3"><circle cx="32" cy="22" r="8"/><circle cx="32" cy="42" r="8"/></g><path stroke="#8f97a8" stroke-width="2" d="M32 15v14M25 22h14M32 35v14M25 42h14"/>`,
  proPc: `<path fill="#eef0f4" d="M10 5h40v54H10z"/><path fill="#20242f" d="M14 9h22v46H14z"/><path fill="none" stroke="#ff3f8f" stroke-width="3" d="M18 20h14v-7M18 27h14v14"/><path fill="#d5d9e0" d="M16 41h18v7H16z"/><g fill="none" stroke="#ff3f8f" stroke-width="2"><circle cx="43" cy="16" r="4.500"/><circle cx="43" cy="31" r="4.500"/><circle cx="43" cy="46" r="4.500"/></g>`,
  bigScreen: `<path fill="#17191f" d="M5 11h54v34H5z"/><path fill="#0b2b33" d="M8 14h48v28H8z"/><path fill="none" stroke="#49e0c4" stroke-width="3" d="M10 38l10-6 9 3 11-12 14-6"/><path fill="#ffc83d" d="M11 17h12v4H11z"/><path fill="#2b2e38" d="M29 45h6v7h9v3H20v-3h9z"/>`,
  curvedScreen: `<path fill="#17191f" d="M3 15q29 9 58 0v28q-29 9-58 0z"/><path fill="#5b2a86" d="M6 19q26 7 52 0v20q-26 7-52 0z"/><path fill="#ff7a66" d="M6 33q26 7 52 0v6q-26 7-52 0z"/><circle cx="44" cy="26" r="3.500" fill="#ffe9b8"/><path fill="#12142b" d="M12 40v-9h6v10zM22 42V29h7v13.500zM35 42.500V31h7v11zM46 41v-8h6v7z"/><path fill="#2b2e38" d="M29 47h6v6h9v3H20v-3h9z"/>`,
  tradeScreens: `<g fill="#17191f"><path d="M3 9h18v18H3zM23 7h18v18H23zM43 9h18v18H43zM3 29h18v18H3zM23 27h18v18H23zM43 29h18v18H43z"/></g><path fill="none" stroke="#2fd18a" stroke-width="2.500" d="M5 22l5-5 4 3 5-7M25 41l5-8 4 3 5-6M45 22l5-3 4 1 5-7"/><path fill="none" stroke="#ff5a5f" stroke-width="2.500" d="M25 12l5 5 4-2 5 6M45 34l5 4 4-2 5 6"/><path fill="none" stroke="#ffc83d" stroke-width="2.500" d="M5 42l5-4 4 2 5-7"/><path fill="#2b2e38" d="M29 45h6v8h9v3H20v-3h9z"/>`,
  colorLights: `<path fill="#241a4d" d="M0 0h64v64H0z"/><g fill="#9a4bff" stroke="#e9dcff" stroke-width="2"><path d="M32 23l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/><path d="M15.500 13.500l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/><path d="M48.500 13.500l8 4.600v9.200l-8 4.600-8-4.600v-9.200z"/></g><path stroke="#ff3f8f" stroke-width="4" stroke-linecap="round" d="M10 54h44"/>`,
  gamingKeys: `<path fill="none" stroke="#17191f" stroke-width="4" d="M18 27v-4a14 14 0 0 1 28 0v4"/><rect fill="#17191f" x="13" y="22" width="8" height="13" rx="3"/><rect fill="#17191f" x="43" y="22" width="8" height="13" rx="3"/><path fill="${LED}" d="M15 25h3v7h-3zM46 25h3v7h-3z"/><rect fill="${LED}" x="5" y="40" width="54" height="17" rx="3"/><path stroke="#17191f" stroke-width="3.500" stroke-dasharray="4.500 2" d="M8 44.500h48M8 49h48M8 53.500h48"/>`,
  stackScreens: `<path fill="#17191f" d="M3 13l14-3v21L3 34zM19 9h26v23H19zM47 10l14 3v21l-14-3z"/><path fill="${LED}" d="M22 13h12v3H22zM22 19h18v2.500H22z"/><path fill="#7ee0a1" d="M22 24h11v2.500H22zM6 17l8-1.500v3L6 20z"/><path fill="#ffc83d" d="M50 15.500l8 1.500v3l-8-1.500z"/><path fill="#2b2e38" d="M30 32h4v5h-4zM20 38h24v14H20z"/><path fill="${LED}" d="M23 41h18v8H23z"/><path fill="#8d95a3" d="M15 53h34l4 5H11z"/>`,
  tablet: `<path fill="#8d95a3" d="M27 44h10l5 12H22z"/><rect x="8" y="10" width="48" height="36" rx="5" fill="#17191f"/><path fill="#5b2a86" d="M12 14h40v28H12z"/><circle cx="42" cy="22" r="4" fill="#ffe9b8"/><path fill="#ff7a66" d="M12 36l12-9 9 7 8-5 11 7v6H12z"/>`,
  phoneDock: `<rect x="21" y="5" width="22" height="44" rx="5" fill="#17191f"/><path fill="#2f9c95" d="M24 10h16v32H24z"/><path fill="#fff" d="M27 14h10v3H27zM27 20h7v3h-7z"/><path fill="#8d95a3" d="M14 48h36l4 9H10z"/>`,
  oakDesk: `<path fill="#c98d55" d="M4 20h56v9H4z"/><path fill="#5f3a24" d="M12 29h6l-6 27H7zM46 29h6l5 27h-5z"/><path fill="#a86f3c" d="M8 23h48v1.500H8z"/>`,
  gamerDesk: `<path fill="#1b1d23" d="M3 20h58v7H3z"/><path fill="${LED}" d="M3 25h58v2.500H3z"/><path fill="#e0342b" d="M10 28h7l-6 24h8v5H5v-5zM54 28h-7l6 24h-8v5h14v-5z"/>`,
  standDesk: `<path fill="#eef0f4" stroke="#b9c1cc" stroke-width="1.500" d="M4 18h56v6H4z"/><path fill="#8d95a3" d="M14 24h8v15h-8zM42 24h8v15h-8zM7 53h22v4H7zM35 53h22v4H35z"/><path fill="#c3c9d2" d="M15.500 39h5v14h-5zM43.500 39h5v14h-5z"/>`,
  glassDesk: `<path fill="#7fd8be" fill-opacity=".75" d="M4 19h56v5H4zM10 44h44v4H10z"/><path fill="none" stroke="#1b1d23" stroke-width="3.500" d="M8 25v32M56 25v32M8 27h48M8 50h48"/>`,
  bossDesk: `<path fill="#5f3a24" d="M3 18h58v8H3z"/><path fill="#1b1d23" d="M6 26h19v31H6zM39 26h19v31H39z"/><path fill="#7a4d31" d="M8 28h15v8H8zM8 38h15v8H8zM8 48h15v7H8zM41 28h15v8H41zM41 38h15v8H41zM41 48h15v7H41z"/><path fill="#f2b233" d="M12 31h7v2h-7zM12 41h7v2h-7zM12 51h7v2h-7zM45 31h7v2h-7zM45 41h7v2h-7zM45 51h7v2h-7z"/>`,
  shellChair: `<path fill="#c98d55" d="M20 40h5l-6 18h-4zM39 40h5l5 18h-4z"/><path fill="#ff7fb0" d="M17 8q15-5 30 0l3 27q0 8-8 8H22q-8 0-8-8z"/><path fill="#ff9fc4" d="M18 32h28v7H18z"/>`,
  meshChair: `<path fill="#1b1d23" d="M22 4h20v7H22zM18 13h28v26H18zM14 38h36v6H14zM30 44h4v8h-4z"/><path fill="#8d95a3" d="M21 16h22v20H21z"/><path stroke="#c3c9d2" d="M21 21h22M21 26h22M21 31h22M28 16v20M36 16v20"/><path stroke="#1b1d23" stroke-width="4" stroke-linecap="round" d="M18 57l14-5 14 5"/>`,
  bossChair: `<path fill="#5f3a24" d="M17 4h30v36H17z"/><path fill="#7a4d31" d="M20 7h24v9H20zM20 18h24v9H20zM20 29h24v9H20zM12 38h40v8H12z"/><path fill="#5f3a24" d="M9 27h8v6H9zM47 27h8v6h-8z"/><path fill="#f2b233" d="M11 33h4v6h-4zM49 33h4v6h-4zM30 46h4v7h-4z"/><path stroke="#f2b233" stroke-width="4" stroke-linecap="round" d="M18 58l14-5 14 5"/>`,
  gamingChair: `<path fill="#17191f" d="M20 5h24l3 32H17z"/><path fill="#e5352b" d="M20 5h5l-2 32h-6zM39 5h5l3 32h-6zM26 9h12v6H26z"/><path fill="#17191f" d="M13 36h38v8H13z"/><path fill="#e5352b" d="M13 36h6v8h-6zM45 36h6v8h-6z"/><path stroke="#2b2e38" stroke-width="4" stroke-linecap="round" d="M32 44v9M18 57l14-5 14 5"/>`,
};

let asking = ''; // what you want to buy while something else stands in its place
// The question before you replace a computer or a screen: the old one, the new one, and what happens to the old one.
function swap(sim, id, t, old) {
  const was = balance.shop[old].name,
    faster = !t.work || t.work > Math.max(...sim.ownedTech(t.slot).map(o => balance.shop[o].work)),
    pic = o => `<svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[o]}</svg>`;
  return `<div class="swap"><div class="swap-pics">${pic(old)}<span aria-hidden="true">→</span>${pic(id)}</div>
    <p><b>You already have a ${t.slot}: ${esc(was)}.</b> Do you want to replace it with this one: ${esc(t.name)}?</p>
    <p>The old one goes into storage. It stays yours, and you can put it back.${faster ? '' : ` You will not work faster with the new one.`}</p>
    <div class="swap-do"><button class="go" data-do="buy:${id}">Replace it, ${money(t.cost)}</button><button class="quiet" data-do="keeptech:${id}">Keep the old one</button></div></div>`;
}
const shop = () => Object.entries(balance.shop).filter(([, t]) => t.group === 'tech');
function thing(sim, id, t) {
  const mine = sim.has(id),
    why = sim.whyBuy(id),
    on = sim.deskSetup[t.slot],
    used = on === undefined || on === id,
    inRoom = ['desk', 'chair'].includes(t.slot),
    taken = !mine && !why && on, // something else stands there
    opens = t.power && sim.bigProjects.find(p => p.power === t.power),
    facts = [
      t.work && `You work ${Math.round((t.work - 1) * 100)}% faster`,
      t.compute && `Compute ${t.compute}`,
      opens && `Opens: ${opens.name}`,
    ].filter(Boolean);
  const button = !mine
    ? `<button class="go" data-do="${taken ? 'swap' : 'buy'}:${id}" aria-label="${esc(`${why || 'Buy'}: ${t.name}`)}" ${why ? 'disabled' : ''}>${why || 'Buy'}</button>`
    : used
      ? `<span class="chip yes">${inRoom ? 'You use it' : 'On your desk'}</span>`
      : `<button class="quiet" data-do="usetech:${id}">${inRoom ? 'Use this one' : 'Put it on my desk'}</button>`;
  return `<section class="thing${mine ? ' own' : ''}" id="thing-${id}" tabindex="-1"><svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[id]}</svg><div><h4>${esc(t.name)}</h4><p>${TEXT[id]}</p>${facts.length ? `<p class="facts">${facts.map(f => `<span>${esc(f)}</span>`).join('')}</p>` : ''}</div>${taken && asking === id ? swap(sim, id, t, on) : `<div class="thing-buy">${mine ? `<span>${used ? '' : 'In storage'}</span>` : `<b>${money(t.cost)}</b>`}${button}</div>`}</section>`;
}
let part = 'buy'; // which of the two pages is open
const PARTS = { buy: 'Get new things', own: 'Make it yours' };
export function techPage(sim) {
  const away = g.world.inside;
  return `<div class="setup">${away ? '<p class="none">Go home to see your desk. What you buy is brought there.</p>' : '<canvas id="setup-view" width="800" height="450" role="img" aria-label="Your desk, as it looks now"></canvas><button class="quiet" data-do="seedesk">Go to your desk</button>'}</div>
    <div class="parts">${Object.entries(PARTS)
      .map(
        ([id, name]) =>
          `<button data-do="techpart:${id}" class="${id === part ? 'on' : ''}" aria-pressed="${id === part}">${name}</button>`,
      )
      .join('')}</div>${part === 'own' ? customizePage(sim) : shopPage(sim)}`;
}
const shopPage = sim =>
  `${GROUPS.map(
    ([name, line, slots]) =>
      `<h3>${name}<small>${line}</small></h3><div class="things">${shop()
        .filter(([, t]) => slots.includes(t.slot))
        .map(([id, t]) => thing(sim, id, t))
        .join('')}</div>`,
  ).join('')}
    <p>Graphics cards and servers come from Obsidia. <button class="quiet" data-do="machines:cards">Go to Obsidia</button></p>
    <p>Your setup moves with you to every home.${sim.launched ? ' The big projects are on your dashboard.' : ' Big projects open once your product is live.'}</p>${sim.launched ? '<div class="foot"><button class="quiet" data-do="dash:big">See the big projects</button></div>' : ''}`;

// The picture is a copy of the middle of the 3D view, which goes close to your desk while this page is open.
const middle = c => {
  const w = Math.min(c.width, (c.height * 16) / 9);
  return [(c.width - w) / 2, (c.height - (w * 9) / 16) / 2, w, (w * 9) / 16];
};
export function lookAtSetup() {
  const c = g.world.canvas;
  g.world.showDesk({ wide: (middle(c)[2] / c.width) * (part === 'own' ? 1.25 : 1) }); // closer while you choose colours
}
export function drawSetup() {
  const view = g.modalOpen === 'tech' && document.getElementById('setup-view');
  if (view) view.getContext('2d').drawImage(g.world.canvas, ...middle(g.world.canvas), 0, 0, view.width, view.height);
}

export const techClicks = {
  techpart(id) {
    part = id;
    g.open('tech');
    focusOn('.parts .on');
  },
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
