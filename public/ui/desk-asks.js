// Somebody of your team shows you something in the office. The rules are in rules/desk-asks.js, the words in desk-asks.js.
import { money } from '../sim.js';
import { g } from './state.js';
import { esc, ROLE } from './parts.js';

export const deskWindows = {
  deskask: () => {
    const { sim } = g,
      o = sim.s.desk.open,
      head = `<div class="who"><h2>${esc(o.name)}</h2><small>${esc(ROLE[o.role]?.[0] || 'Your team')}</small></div>`;
    if (o.step === 'end')
      return `${head}<p class="mine">You: ${esc(o.said)}</p><p class="spoken">“${esc(o.reply)}”</p><p class="notes"><b class="${o.mood < 0 ? 'nope' : 'yes'}">${o.mood < -9 ? 'That hurt' : o.mood < 0 ? 'Not happy about it' : o.mood > 9 ? 'Will remember this' : 'Fine with it'}</b></p><p class="none">You will hear what comes of it in the next days.</p><div class="foot"><button class="go" data-do="deskbye">Back to work</button></div>`;
    return `${head}${o.since ? `<p class="notes">“${esc(o.since)}”</p>` : ''}<p class="spoken">“${esc(o.text)}”</p>${sim.deskPicks
      .map((x, i) => {
        const why = sim.whyDeskPick(i);
        return `<button class="choice" data-do="desksay:${i}" ${why ? 'disabled' : ''}>${esc(sim.deskText(x.say, o.names))}${x.cost ? `<small>${esc(why || `Costs ${money(x.cost)}`)}</small>` : ''}</button>`;
      })
      .join('')}`;
  },
};
export const deskClicks = {
  desksay(i) {
    g.sim.answerDesk(+i);
    const { mood } = g.sim.s.desk.open;
    g.beep(...(mood > 0 ? [523, 659] : [294, 220]));
    g.open('deskask');
    g.save();
  },
  deskbye() {
    const { who } = g.sim.s.desk.open;
    g.close();
    g.sim.endDesk();
    g.mateBack(who);
    g.save();
  },
};
