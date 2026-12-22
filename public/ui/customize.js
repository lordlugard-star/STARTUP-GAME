// The "Make it yours" page of the tech setup: colours and stickers for the things you own.
import { CHAIRS, COLORS, DESKS } from '../setup-furniture.js';
import { GLOWS } from '../setup.js';
import { SHOWS } from '../setup-screens.js';
import { STICKERS, stickerSvg } from '../stickers.js';
import { STICKER_ROOM } from '../rules/tech.js';
import { g } from './state.js';
import { focusOn, hex } from './parts.js';

const PLACES = { desk: 'Desk', chair: 'Chair', computer: 'Computer' };
let where = 'desk'; // the thing the next sticker goes on

const row = (name, body) => `<div class="pick"><span>${name}</span>${body}</div>`;
// The first one is the colour it was made in.
const colors = (own, part, usual) =>
  `<div class="sw" role="group">${['', ...Object.keys(COLORS)]
    .map(id => {
      const now = (own.colors[part] || '') === id;
      return `<button data-do="paint:${part}.${id}" class="${id ? '' : 'usual'}" style="background-color:${COLORS[id || usual] || '#8d95a3'}" aria-label="${id || 'As it was made'}" aria-pressed="${now}"></button>`;
    })
    .join('')}</div>`;
export const shines = own =>
  own.lights ||
  own.keys ||
  own.desk === 'gamerDesk' ||
  own.desk === 'standDesk' ||
  ['gamingPc', 'proPc'].includes(own.computer);

function stickers(own) {
  const places = Object.keys(PLACES).filter(
    p => p === 'desk' || (p === 'chair' ? own.chair : own.computer || own.screen),
  );
  if (!places.includes(where)) where = 'desk';
  const on = own.stickers[where] || [],
    full = on.length >= STICKER_ROOM[where];
  return `<h3>Stickers<small>${on.length} of ${STICKER_ROOM[where]} on your ${PLACES[where].toLowerCase()}</small></h3>
    <div class="shows">${places.map(p => `<button data-do="stickon:${p}" class="${p === where ? 'on' : ''}" aria-pressed="${p === where}">${PLACES[p]}</button>`).join('')}</div>
    ${full ? '<p class="missing">No room left here. Tap one that is on to take it off.</p>' : ''}
    <div class="stickers">${STICKERS.map(id => {
      const mine = on.includes(id);
      return `<button data-do="stick:${id}" class="${mine ? 'on' : ''}" aria-label="${id}" aria-pressed="${mine}" ${full && !mine ? 'disabled' : ''}>${stickerSvg(id)}</button>`;
    }).join('')}</div>`;
}

export function customizePage(sim) {
  const own = sim.deskSetup,
    desk = DESKS[own.desk],
    chair = CHAIRS[own.chair],
    toShop = (what, like) =>
      `<p class="none">Buy a ${what} first, for example the ${like}. Then you choose its colours here. <button class="quiet" data-do="techpart:buy">See the ${what}s</button></p>`;
  return `<div class="foot"><button class="go" data-do="surprise">Surprise me</button><button class="quiet" data-do="plain">Back to how it was made</button></div>
    <h3>Desk</h3>${desk ? row('Top', colors(own, 'desk', desk.colors[0])) + row('Legs', colors(own, 'legs', desk.colors[1])) : toShop('desk', 'solid wood desk')}
    <h3>Chair</h3>${chair ? row('Seat and back', colors(own, 'chair', chair.colors[0])) + row(own.chair === 'gamingChair' ? 'Stripes' : 'Frame', colors(own, 'trim', chair.colors[1])) : toShop('chair', 'round chair')}
    ${
      own.computer || own.screen
        ? `<h3>Computer and screens</h3>${row('Computer, keys', colors(own, 'gear'))}${row(
            'On your screens',
            `<div class="shows">${Object.entries(SHOWS)
              .map(
                ([id, name]) =>
                  `<button data-do="onscreen:${id}" class="${own.show === id ? 'on' : ''}" aria-pressed="${own.show === id}">${name}</button>`,
              )
              .join('')}</div>`,
          )}`
        : ''
    }
    ${
      shines(own)
        ? `<h3>Light</h3>${row(
            'Colour',
            `<div class="sw" role="group">${Object.entries(GLOWS)
              .map(
                ([id, c]) =>
                  `<button data-do="glow:${id}" class="${id === 'all' ? 'all' : ''}" style="${id === 'all' ? '' : `background:${hex(c)}`}" aria-label="${id === 'all' ? 'Every colour' : id}" aria-pressed="${own.glow === id}"></button>`,
              )
              .join('')}</div>`,
          )}`
        : ''
    }
    ${stickers(own)}`;
}

// The desk changes at once, and the page stays where it is.
const changed = button => {
  g.sim.on('setup');
  g.samePlace('tech');
  focusOn(`[data-do="${button}"]`);
  g.save();
};
const any = list => list[Math.floor(Math.random() * list.length)];
export const customizeClicks = {
  paint(what) {
    const [part, color] = what.split('.');
    g.sim.paint(part, color);
    changed(`paint:${what}`);
  },
  stickon(place) {
    where = place;
    g.samePlace('tech');
    focusOn(`[data-do="stickon:${place}"]`);
  },
  stick(id) {
    g.sim.stick(where, id);
    changed(`stick:${id}`);
  },
  glow(id) {
    g.sim.setUp('glow', id);
    changed(`glow:${id}`);
  },
  onscreen(id) {
    g.sim.setUp('show', id);
    changed(`onscreen:${id}`);
  },
  surprise() {
    const list = Object.keys(COLORS),
      mix = [...STICKERS].sort(() => Math.random() - 0.5);
    g.sim.setUp('colors', {
      desk: any(list),
      legs: any(list),
      chair: any(list),
      trim: any(list),
      gear: any(['', ...list]),
    });
    g.sim.setUp('stickers', { desk: mix.slice(0, 4), chair: mix.slice(4, 7), computer: mix.slice(7, 10) });
    g.sim.setUp('glow', any(Object.keys(GLOWS)));
    changed('surprise');
  },
  plain() {
    g.sim.setUp('colors', {});
    g.sim.setUp('stickers', {});
    changed('plain');
  },
};
