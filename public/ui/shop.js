// The Shop app: every computer that you can buy, from a laptop to a whole rack. Tap one to see it from close by, see
// machines.js next to this file.
import { money } from '../sim.js';
import { SHELVES, COMPANY } from '../machines.js';
import { g, balance } from './state.js';
import { esc, num } from './parts.js';
import { isDesk, nameOf, pictureOf } from './machines.js';

// One picture at a time, so that the phone does not stop while they are made.
function develop() {
  const img = document.querySelector('#modal img[data-pic]:not([src])');
  if (!img) return g.world.render(); // the photos were taken in the place of the game
  img.src = pictureOf(img.dataset.pic);
  g.world.render();
  setTimeout(develop, 30);
}
export function shopPage(sim) {
  const product = id => {
    const desk = isDesk(id),
      x = desk ? balance.shop[id] : balance.machines.items[id],
      n = desk ? +sim.has(id) : sim.machineCount(id),
      price = desk ? x.cost : sim.machinePrice(id);
    return `<button class="product" data-do="machines:${id}"><img data-pic="${id}" alt="" width="150" height="150"><b>${esc(nameOf(id))}</b><small>${x.compute ? `Compute ${x.compute}` : 'Holds 8 cards'}</small><strong>${money(price)}</strong>${n ? `<em>${desk ? 'Yours' : `You have ${n}`}</em>` : ''}</button>`;
  };
  setTimeout(develop, 30);
  const { faults } = sim.s.machines;
  return {
    title: 'Shop',
    body: `<div class="hero"><b>${COMPANY.name.toUpperCase()}</b><p>${COMPANY.line}</p></div>
      <button class="choice" data-do="machines:">Your machines<small>${faults.length ? `${faults.length} need${faults.length > 1 ? '' : 's'} your hands` : `${num(sim.compute)} compute in all`}</small></button>
      ${SHELVES.map(s => `<h3>${s.name}</h3><div class="products">${s.items.map(product).join('')}</div>`).join('')}
      <p class="none">Desks, chairs and screens are in the Homes app.</p>`,
  };
}
