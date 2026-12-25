// 8 Ball, the pool game on your phone: against the people of the game house, without money, or alone to practise.
import { RIVALS } from '../play.js';
import { g } from './state.js';
import { esc, face } from './parts.js';
import { openTable } from './pool.js';
import { arena, finish, isLong, lengths, poolHelp, setLong } from './gamehouse.js';

export function poolPage(sim) {
  const why = sim.whyPhonePool(),
    stop = why ? 'disabled' : '';
  return [
    '8 Ball',
    `${why ? `<p class="warn">${why}</p>` : ''}<button class="thread" data-do="phonepool:alone" ${stop}><span><b>Practice alone</b><small>Try draw, follow and English. Play the same shot again as often as you like</small></span></button>
    <h3>Play somebody</h3>${lengths('phonelength')}${Object.entries(RIVALS)
      .map(
        ([id, r]) =>
          `<button class="thread" data-do="phonepool:${id}" ${stop}>${face(r.name)}<span><b>${r.name}</b><small>${esc(r.about)}</small></span></button>`,
      )
      .join('')}<p class="none">For fun, without money. For money, go to the game house.</p>${poolHelp}`,
  ];
}
export const poolAppClicks = {
  phonelength(v) {
    setLong(!!v);
    g.samePlace('phone');
  },
  phonepool(id) {
    const { sim } = g,
      alone = id === 'alone';
    if (sim.whyPhonePool()) return g.samePlace('phone');
    g.open('table');
    g.world.setShow(
      openTable(
        {
          app: true,
          alone,
          rival: alone ? null : id,
          each: alone || isLong() ? 7 : 3,
          steady: sim.steady,
          practice: sim.practice,
          fresh: !alone && !sim.s.poolGames,
        },
        arena(),
        (won, gaveUp) => {
          sim.phonePoolDone(alone);
          if (alone) {
            g.save();
            return g.follow('app:pool');
          }
          finish(
            won ? 'You win!' : gaveUp ? 'You gave up' : `${RIVALS[id].name} wins`,
            [gaveUp ? '' : `<b>${esc(RIVALS[id].name)}:</b> “${esc(won ? RIVALS[id].lose : RIVALS[id].win)}”`],
            won,
            'poolapp',
          );
        },
      ),
    );
  },
};
