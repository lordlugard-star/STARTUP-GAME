// The Homes window: every place you can rent or buy, area by area.
import { money } from '../sim.js';
import { AREAS } from '../town.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';

const SKY = { quartier: '#ffe0b0', centre: '#cfe6f5', gra: '#d3efcf' };
const DRAW = {
  garage:
    '<path fill="#f0b9a5" d="M22 40h36v24H22z"/><path fill="#9aa3a8" d="M18 34h44v7H18z"/><path fill="#5a3622" d="M34 48h11v16H34z"/>',
  flat: '<path fill="#f0c987" d="M14 32h52v32H14z"/><path fill="#a5583f" d="M10 26h60v7H10z"/><path fill="#5a3622" d="M35 47h10v17H35z"/><path fill="#8ec3e6" d="M20 40h10v9H20zM50 40h10v9H50z"/>',
  studio:
    '<path fill="#8ec3e6" d="M22 14h36v50H22z"/><path fill="#fff" d="M27 20h11v9H27zM42 20h11v9H42zM27 34h11v9H27zM42 34h11v9H42z"/><path fill="#22303a" d="M35 50h10v14H35z"/>',
  loft: '<path fill="#8f5a4a" d="M12 22h56v42H12z"/><path fill="#ffe9b0" d="M18 28h12v14H18zM34 28h12v14H34zM50 28h12v14H50z"/><path fill="#22303a" d="M34 48h12v16H34z"/>',
  villa:
    '<path fill="#fbf7ee" d="M16 34h48v30H16z"/><path fill="#9c4a34" d="M10 35L40 15l30 20z"/><path fill="#5a3622" d="M35 47h10v17H35z"/><path fill="#8ec3e6" d="M21 42h9v9h-9zM50 42h9v9h-9z"/><path fill="#2f7d4f" d="M2 56h12v8H2zM66 56h12v8H66z"/>',
};
const picture = (id, area) =>
  `<svg viewBox="0 0 80 70" class="house-pic" aria-hidden="true"><rect width="80" height="70" rx="10" fill="${SKY[area]}"/>${DRAW[id]}<path stroke="#22303a" stroke-opacity=".25" stroke-width="2" d="M4 64h72"/></svg>`;
const more = v => `${Math.round((v - 1) * 100)}%`;

function home(sim, id) {
  const o = balance.offices[id],
    here = sim.s.office === id,
    mine = sim.owns(id),
    noRent = sim.whyMove(id),
    noBuy = sim.whyBuyHome(id),
    free = id === 'garage' && sim.atSchool && !sim.s.school.cut;
  const facts = [
    `${o.maxStaff} desk${o.maxStaff > 1 ? 's' : ''} for a team`,
    o.workMultiplier > 1 && `Work goes ${more(o.workMultiplier)} faster`,
    o.comfort < 1 && `You get tired ${Math.round((1 - o.comfort) * 100)}% slower`,
    o.pitch && 'Better odds with investors',
  ].filter(Boolean);
  const buttons = [
    !here &&
      `<button class="go" data-do="move:${id}" ${noRent ? 'disabled' : ''}>${mine ? 'Move in' : 'Rent'}<small>${noRent || (mine ? 'It is yours' : `${money(o.moveCost)} to move in`)}</small></button>`,
    o.price &&
      !mine &&
      `<button data-do="buyhome:${id}" ${noBuy ? 'disabled' : ''}>Buy for ${money(o.price)}<small>${noBuy || 'Then no more rent'}</small></button>`,
    mine && !here && `<button data-do="sellhome:${id}">Sell<small>For ${money(sim.sellPrice(id))}</small></button>`,
  ].filter(Boolean);
  return `<section class="house${here ? ' here' : ''}">${picture(id, o.area)}<div><h4>${o.name}${here ? '<em>You live here</em>' : ''}${mine ? '<em>Yours</em>' : ''}</h4><p>${esc(o.about)}</p><p class="rent">${mine ? 'No rent' : free ? 'Dad pays the rent' : `<b>${money(o.rentPerDay)}</b> a day`}</p><p class="facts">${facts.map(f => `<span>${f}</span>`).join('')}</p></div>${buttons.length ? `<div class="acts">${buttons.join('')}</div>` : ''}</section>`;
}
export function homesWindow() {
  const sim = g.sim,
    ids = Object.keys(balance.offices);
  return `<h2>Homes</h2><p>You live and work in the same place. You have ${money(sim.s.cash)} and ${num(sim.s.users)} users.${sim.dadPaysRent ? ' If you leave your room, Dad stops paying the rent.' : ''}</p>${Object.entries(
    AREAS,
  )
    .map(
      ([area, a]) =>
        `<h3>${a.name[0].toUpperCase() + a.name.slice(1)}</h3>${ids
          .filter(id => balance.offices[id].area === area)
          .map(id => home(sim, id))
          .join('')}`,
    )
    .join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`;
}
const arrive = id => {
  g.close();
  g.toast(
    `Welcome ${id === 'garage' ? 'back to your room' : `to your ${balance.offices[id].name.replace(/^./, c => c.toLowerCase())}`}`,
  );
  g.save();
};
export const homesClicks = {
  move(id) {
    g.sim.move(id);
    arrive(id);
  },
  buyhome(id) {
    g.sim.buyHome(id);
    g.cheer();
    arrive(id);
  },
  sellhome(id) {
    g.sim.sellHome(id);
    g.open('office');
    g.save();
  },
};
