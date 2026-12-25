// The Homes window. Four tabs: the houses you can rent or buy, the office of your team, the setup on your desk, and the
// things for your home. Each tab is its own window: 'office' (the houses), 'workplace' (the office), 'tech' (see tech.js) and 'shop', which the gear shop in town opens too.
import { money } from '../sim.js';
import { AREAS } from '../town.js';
import { g, balance } from './state.js';
import { esc, num, svg, SHOP_TEXT, focusOn } from './parts.js';
import { techPage } from './tech.js';
import { WORKPLACES } from '../workplaces.js';

const TABS = { office: 'Houses', workplace: 'Team office', tech: 'Tech setup', shop: 'For your home' };
// The groups of the second tab. Which thing is in which group is written in balance.json, under "shop".
const GROUPS = {
  equipment: ['Equipment', 'To rest, work and play better'],
  decoration: ['Decoration', 'To make it feel like yours'],
  travel: ['Getting around', 'To go faster in town'],
};
const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
// One drawing for each thing, 64 by 64.
const DRAW = {
  goodBed:
    '<path fill="#8f5a3c" d="M8 18h6v34H8zM50 32h6v20h-6z"/><path fill="#7a4a30" d="M12 41h40v6H12z"/><path fill="#fff" d="M14 31h38v10H14z"/><rect fill="#ffc83d" x="16" y="25" width="14" height="8" rx="3"/><path fill="#e8492f" d="M29 30h20a5 5 0 0 1 5 5v7H29z"/><path fill="#c93a22" d="M29 30h5v12h-5z"/>',
  goodDesk:
    '<path fill="#7a4a30" d="M10 41h4v13h-4zM50 41h4v13h-4z"/><path fill="#b9774a" d="M6 36h52v6H6z"/><path fill="#8f5a3c" d="M37 42h13v9H37z"/><path fill="#ffc83d" d="M41 45h5v2h-5z"/><rect fill="#1b2a33" x="17" y="12" width="28" height="19" rx="2"/><path fill="#5cc3bd" d="M19.500 14.500h23v14h-23z"/><path fill="#fff" d="M22 18h10v2H22zM22 22h15v2H22z"/><path fill="#1b2a33" d="M29 31h4v3h5v2H24v-2h5z"/>',
  coffeeMachine:
    '<path fill="#2b3d48" d="M14 10h36v14H14zM14 24h12v24H14z"/><path fill="#1b2a33" d="M12 48h40v6H12z"/><path fill="#e8492f" d="M14 10h36v4H14z"/><circle cx="21" cy="19" r="2" fill="#ffc83d"/><path fill="#9fb0b8" d="M31 17h13v3H31zM34 24h8v4h-8z"/><path fill="#8f5a3c" d="M37 28h2v8h-2z"/><path fill="#fff" d="M31 35h14v8a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path fill="none" stroke="#fff" stroke-width="2.500" d="M45 37h2a3 3 0 0 1 0 6h-2"/>',
  bigArcade:
    '<path fill="#5a2a8a" d="M17 8h30v14l-3 10 5 6v18H15V38l5-6-3-10z"/><path fill="#ffc83d" d="M19 10h26v6H19z"/><path fill="#1b2a33" d="M21 18h22v13H21z"/><path fill="#5cc98a" d="M25 25h3v3h-3zM31 21h3v3h-3zM37 25h3v3h-3z"/><path fill="#7d47b5" d="M20 32h24l5 6H15z"/><path fill="none" stroke="#fff" stroke-width="2" d="M24 36v-4"/><circle cx="24" cy="31" r="2.500" fill="#e8492f"/><circle cx="35" cy="35" r="1.800" fill="#e8492f"/><circle cx="40.500" cy="35" r="1.800" fill="#ffc83d"/><path fill="#3d1b61" d="M27 43h10v8H27z"/>',
  sofa: '<path fill="#5a3622" d="M13 48h4v6h-4zM47 48h4v6h-4z"/><rect fill="#0f625e" x="11" y="18" width="42" height="24" rx="6"/><path fill="#17918b" d="M15 33h16.500v10H15zM32.500 33H49v10H32.500z"/><path fill="#13807b" d="M6 31a4.500 4.500 0 0 1 9 0v12h34V31a4.500 4.500 0 0 1 9 0v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z"/><rect fill="#ffc83d" x="17" y="23" width="11" height="11" rx="2" transform="rotate(-9 22 28)"/>',
  art: '<path fill="#8f5a3c" d="M7 9h29v24H7z"/><path fill="#cfe6f5" d="M10 12h23v18H10z"/><circle cx="26.500" cy="17.500" r="3" fill="#ffc83d"/><path fill="#1f9d55" d="M10 30v-5l7-7 7 7 3-3 6 6v2z"/><path fill="none" stroke="#14633a" stroke-width="2.500" d="M47 43V26"/><path fill="#1f9d55" d="M47 31c-9 0-11-5-11-10 7 0 11 4 11 10zM47 26c0-8 4-12 10-12 0 7-3 12-10 12zM47 38c0-6 4-9 11-9 0 6-4 9-11 9z"/><path fill="#c0603a" d="M37 42h20l-3 13H40z"/><path fill="#a34d2c" d="M36 40h22v4H36z"/>',
  bike: '<g fill="#fff" stroke="#1b2a33" stroke-width="4"><circle cx="15" cy="44" r="8.500"/><circle cx="50" cy="44" r="8.500"/></g><path fill="none" stroke="#6b7a82" stroke-width="3.500" stroke-linecap="round" d="M50 44L42 20M15 44h16M30 50H17"/><path fill="#1b2a33" d="M10 25h20a3 3 0 0 1 0 6H16z"/><path fill="#e8492f" d="M28 30c2-6 8-8 14-6l2 6-6 9H24l-7-7z"/><path fill="#6b7a82" d="M25 38h13v9H27z"/><path fill="none" stroke="#1b2a33" stroke-width="3" stroke-linecap="round" d="M43 21l-7-4"/><circle cx="45" cy="24" r="3" fill="#ffc83d"/>',
};
const percent = v => `${Math.round(v * 100)}%`;
const capital = t => t[0].toUpperCase() + t.slice(1);

// What you still miss to rent a home: users, cash, or both.
function missing(sim, o) {
  const users = Math.ceil(o.minUsers - sim.s.users),
    cash = o.moveCost - sim.s.cash;
  return [users > 0 && `${num(users)} user${users > 1 ? 's' : ''}`, cash > 0 && money(cash)]
    .filter(Boolean)
    .join(' and ');
}
function house(sim, id) {
  const o = balance.offices[id],
    all = Object.keys(balance.offices), // from the first room up to the villa
    step = all.indexOf(id) + 1,
    here = sim.s.office === id,
    mine = sim.owns(id),
    noRent = here ? '' : sim.whyMove(id),
    noBuy = sim.whyBuyHome(id),
    locked = noRent && !mine,
    miss = locked && missing(sim, o),
    free = id === 'garage' && sim.atSchool && !sim.s.school.cut;
  const signs = [
    here && '<b>You live here</b>',
    mine && '<b class="own">Yours</b>',
    locked && `<b class="shut">${LOCK}${miss ? 'Locked' : noRent}</b>`,
  ];
  const costs = [
    ['Rent', mine ? 'No rent' : free ? 'Dad pays' : `${money(o.rentPerDay)} a day`],
    o.price && !mine && ['Price to buy', money(o.price)],
  ].filter(Boolean);
  const facts = [
    o.workMultiplier > 1 && `Your own work goes ${percent(o.workMultiplier - 1)} faster`,
    o.comfort < 1 && `You get tired ${percent(1 - o.comfort)} slower`,
    o.pitch && 'Better odds with investors',
  ].filter(Boolean);
  const buttons = [
    !here &&
      `<button class="go" data-do="move:${id}" ${noRent ? 'disabled' : ''}>${mine ? 'Move in' : 'Rent'}<small>${mine ? noRent || 'It is yours' : o.moveCost ? `${money(o.moveCost)} to move in` : 'Free to move in'}</small></button>`,
    o.price &&
      !mine &&
      `<button data-do="buyhome:${id}" ${noBuy ? 'disabled' : ''}>Buy<small>${noBuy || 'Then no more rent'}</small></button>`,
    mine && !here && `<button data-do="sellhome:${id}">Sell<small>You get ${money(sim.sellPrice(id))}</small></button>`,
  ].filter(Boolean);
  return `<section class="house${here ? ' here' : ''}"><div class="house-pic"><img src="homes/${id}.webp" width="640" height="400" loading="lazy" alt="${esc(o.name)}, seen from above"><div class="signs">${signs.filter(Boolean).join('')}</div></div>
    <div class="house-text"><div><small>Home ${step} of ${all.length}</small><h4>${esc(o.name)}</h4><p>${esc(o.about)}</p></div><dl class="costs">${costs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="facts">${facts.map(f => `<span>${f}</span>`).join('')}</p>${miss ? `<p class="missing">You still need <b>${miss}</b> to rent it.</p>` : ''}${buttons.length ? `<div class="deal">${buttons.join('')}</div>` : ''}</div></section>`;
}
const houses = sim =>
  `<p>This is where you live. A better home helps you work and rest. Your team gets its own place, under Team office.${sim.dadPaysRent ? ' If you leave your room, Dad stops paying the rent.' : ''}</p>${Object.entries(
    AREAS,
  )
    .map(
      ([area, a]) =>
        `<h3>${capital(a.name)}</h3>${Object.keys(balance.offices)
          .filter(id => balance.offices[id].area === area)
          .map(id => house(sim, id))
          .join('')}`,
    )
    .join('')}`;

// The offices in town. At the top: where your team is now.
function floor(sim, id) {
  const o = balance.workplaces.floors[id],
    { name, about } = WORKPLACES[id],
    here = sim.s.workplace === id,
    why = sim.whyRent(id),
    price = sim.rentPrice(id),
    facts = [
      `${o.desks} desks for your team`,
      `They work ${percent(o.team - 1)} faster`,
      `${percent(balance.workplaces.bossHere - 1)} more while you are there`,
    ],
    buttons = here
      ? `<button class="go" data-do="visitoffice">Go there</button><button data-do="leaveoffice">Give it back<small>Your team comes to your home</small></button>`
      : `<button class="go" data-do="rentoffice:${id}" ${why ? 'disabled' : ''}>${price < 0 ? 'Move here' : 'Rent'}<small>${why || (price < 0 ? `You get ${money(-price)} back` : `${money(price)} now`)}</small></button>`;
  return `<section class="house${here ? ' here' : ''}"><div class="house-pic"><img src="offices/${id}.webp" width="640" height="400" loading="lazy" alt="${esc(name)}, seen from above"><div class="signs">${here ? '<b>Your office</b>' : ''}</div></div>
    <div class="house-text"><div><h4>${esc(name)}</h4><p>${esc(about)}</p></div><dl class="costs"><div><dt>Rent</dt><dd>${money(o.rent)} a month</dd></div>${here ? `<div><dt>Paid until</dt><dd>${sim.dayName(sim.s.paidUntil)}</dd></div>` : ''}</dl><p class="facts">${facts.map(f => `<span>${f}</span>`).join('')}</p><div class="deal">${buttons}</div></div></section>`;
}
const offices = sim => {
  const { floors, homeDesks, days } = balance.workplaces;
  return `<p>${
    sim.workplaceInfo
      ? 'Your team works in your office in town.'
      : `Now your team works in your home, and ${homeDesks} people fit there. With an office, more can come.`
  } You pay for ${days} days at once. If you cannot pay, everybody is back in your home.</p>${Object.keys(floors)
    .map(id => floor(sim, id))
    .join('')}`;
};

function thing(sim, id) {
  const t = balance.shop[id],
    mine = sim.has(id),
    why = sim.whyBuy(id);
  return `<section class="thing${mine ? ' own' : ''}" id="thing-${id}" tabindex="-1"><svg viewBox="0 0 64 64" aria-hidden="true">${DRAW[id]}</svg><div><h4>${esc(t.name)}</h4><p>${esc(SHOP_TEXT[id] || t.effect)}</p></div><div class="thing-buy"><b>${money(t.cost)}</b>${mine ? '<span class="chip yes">Yours</span>' : `<button class="go" data-do="buy:${id}" aria-label="${esc(`${why || 'Buy'}: ${t.name}`)}" ${why ? 'disabled' : ''}>${why || 'Buy'}</button>`}</div></section>`;
}
const things = sim =>
  `<p>What you buy moves with you to every home.</p>${Object.entries(GROUPS)
    .map(
      ([group, [name, line]]) =>
        `<h3>${name}<small>${line}</small></h3><div class="things">${Object.keys(balance.shop)
          .filter(id => balance.shop[id].group === group)
          .map(id => thing(sim, id))
          .join('')}</div>`,
    )
    .join('')}`;

export function homesWindow(tab) {
  const sim = g.sim;
  return `<div class="homes-top"><div><h2>Homes</h2><p><b>${money(sim.s.cash)}</b><small>${num(sim.s.users)} users</small></p><button class="quiet" data-do="close">Done</button></div><div class="tabs four">${Object.entries(
    TABS,
  )
    .map(
      ([id, name]) =>
        `<button data-do="homestab:${id}" class="${id === tab ? 'on' : ''}" aria-pressed="${id === tab}">${name}</button>`,
    )
    .join(
      '',
    )}</div></div><div class="screen homes-list">${{ office: houses, workplace: offices, tech: techPage, shop: things }[tab](sim)}</div>`;
}
const arrive = id => {
  g.close();
  g.toast(
    `Welcome ${id === 'garage' ? 'back to your room' : `to your ${balance.offices[id].name.replace(/^./, c => c.toLowerCase())}`}`,
  );
  g.save();
};
export const homesClicks = {
  homestab(tab) {
    g.open(tab);
    focusOn('.tabs .on');
  },
  buy(id) {
    g.sim.buy(id);
    g.samePlace(g.modalOpen);
    focusOn(`#thing-${id}`);
  },
  move(id) {
    g.sim.move(id);
    arrive(id);
  },
  buyhome(id) {
    g.sim.buyHome(id);
    g.cheer();
    arrive(id);
  },
  // The same name opens it from other windows.
  workplace() {
    g.open('workplace');
  },
  rentoffice(id) {
    const first = !g.sim.s.did.office;
    if (!g.sim.rentOffice(id)) return;
    if (first) g.cheer();
    g.samePlace('workplace');
    g.toast('The key is yours. Tap Go there to see it.', 5000);
    g.save();
  },
  leaveoffice() {
    g.sim.leaveOffice();
    g.samePlace('workplace');
    g.save();
  },
  visitoffice() {
    g.close();
    if (g.world.inside !== 'office') g.act('enter', 'office');
  },
  sellhome(id) {
    g.sim.sellHome(id);
    g.samePlace('office');
    g.save();
  },
};
