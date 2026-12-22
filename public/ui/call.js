// A phone call with Mum or Dad: they speak, you choose what to say.
import { CALLS } from '../calls.js';
import { g } from './state.js';
import { esc, svg, face, fxChips } from './parts.js';

const PHONE =
    '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3z"/>',
  WHERE = { mum: 'On the phone, in front of the house', dad: 'On the phone, at the table' };

export function callPage(sim) {
  const c = sim.s.call,
    topic = sim.topic,
    choices = topic
      ? topic.choices.map(
          (x, i) => `<button class="choice" data-do="callsay:${i}">${esc(sim.sayFacts(x.say))}</button>`,
        )
      : c.done
        ? []
        : Object.entries(CALLS[c.who].asks).map(([id, a]) => {
            const why = sim.whyAskFor(id);
            return `<button class="choice" data-do="callask:${id}" ${why ? 'disabled' : ''}>${esc(a.label)}${why ? `<small>${why}</small>` : ''}</button>`;
          });
  return {
    title: sim.nameOf(c.who),
    body: `<div class="caller">${face(sim.nameOf(c.who))}<small>${WHERE[c.who]}</small></div><div class="chat">${c.lines
      .map(([who, text]) => `<p class="${who}">${esc(text)}</p>`)
      .join('')}</div><p class="notes">${fxChips(c.fx)}</p>`,
    foot: `<div class="answer">${choices.join('')}<button class="hang" data-do="hangup">${svg(PHONE)}${c.done || !topic ? 'Say goodbye' : 'Hang up'}</button></div>`,
    end: true,
  };
}
export function ringPage(sim) {
  const who = sim.s.ringing;
  return {
    title: '',
    body: `<div class="card-of ringing">${face(sim.nameOf(who))}<h3>${esc(sim.nameOf(who))}</h3><p>is calling you</p></div>`,
    foot: `<div class="ring-foot"><button class="hang" data-do="nocall">${svg(PHONE)}Not now</button><button class="pickup" data-do="pickup">${svg(PHONE)}Answer</button></div>`,
  };
}

const show = () => {
  g.ui = { app: 'call', person: '' };
  g.open('phone');
  g.save();
};
export const callClicks = {
  callsay(i) {
    g.sim.answerCall(+i);
    show();
  },
  callask(id) {
    g.sim.askFor(id);
    show();
  },
  hangup() {
    g.sim.hangUp();
    g.close();
    g.save();
  },
  pickup() {
    g.sim.startCall(g.sim.s.ringing);
    show();
  },
  nocall() {
    g.sim.declineCall();
    g.close();
    g.save();
  },
};
