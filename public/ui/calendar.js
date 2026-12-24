// The Calendar app: what comes in the next two weeks. And the window of a tech event while you are there.
// The rules are in rules/calendar.js and the words in tech-events.js.
import { WEEK } from '../sim.js';
import { TECH_EVENTS } from '../tech-events.js';
import { BUILDERS } from '../builders.js';
import { SUBJECTS } from '../lessons.js';
import { g, balance } from './state.js';
import { esc, fxChips } from './parts.js';

const DAYS = 14;

const eventRow = (sim, e) => {
  const now = e.day === sim.day,
    going = sim.s.going.includes(e.day),
    why = now ? sim.whyTechEvent() : '';
  return `<p>${esc(e.what)}</p><div class="answers">${
    now
      ? `<button data-do="act:techevent" ${why ? 'disabled' : ''}>${esc(why || 'Go there now')}</button>`
      : `<button data-do="going:${e.day}" aria-pressed="${going}">${going ? 'You will be reminded' : 'Remind me'}</button>`
  }</div>`;
};
export function calendarPage(sim) {
  const days = Array.from({ length: DAYS }, (_, i) => sim.day + i);
  return {
    title: 'Calendar',
    body: days
      .map(d => {
        const list = sim.agenda(d);
        return `<section class="agenda${d === sim.day ? ' now' : ''}"><h3>${d === sim.day ? 'Today' : d === sim.day + 1 ? 'Tomorrow' : WEEK[(d - 1) % 7]}<small>Day ${d}</small></h3>${
          list
            .map(
              x =>
                `<div class="${x.kind}"><b>${esc(x.text)}</b><small>${esc(x.note)}</small>${x.event ? eventRow(sim, x.event) : ''}</div>`,
            )
            .join('') || '<p class="none">Nothing planned.</p>'
        }</section>`;
      })
      .join(''),
  };
}

/* ---- at the event ---- */
const PLACE = ['First', 'Second', 'Third'];
export function techEventWindow() {
  const { sim } = g,
    v = sim.s.visit,
    E = TECH_EVENTS[v.id],
    card = sim.visitCard,
    head = `<div class="who"><h2>${esc(E.name)}</h2><small>${v.cards.length > 1 && !v.end ? `Part ${v.at + 1} of ${v.cards.length}` : 'Founders hub'}</small></div>`;
  if (v.end) {
    const { place, met, teaches, fx } = v.end;
    return `${head}${
      place === undefined
        ? ''
        : `<p class="outcome ${place < 0 ? '' : 'yes'}">${esc(E.places[place < 0 ? 3 : place])}</p>${place < 0 ? '' : `<p>${PLACE[place]} of 14 teams. People in town know your name now.</p>`}`
    }<p>You met <b>${esc(BUILDERS[met].name)}</b>, who built ${esc(BUILDERS[met].built)}. They post on Social. Tap their name there.</p>
      ${teaches ? `<p>You are better at ${esc(SUBJECTS[teaches].name)} now.</p>` : ''}<p class="notes">${fxChips(fx)}</p>
      <div class="foot"><button class="go" data-do="eventleave">Leave</button></div>`;
  }
  if (v.result) {
    const { text, good, fx } = v.result;
    return `${head}<p class="outcome ${good === true ? 'yes' : good === false ? 'nope' : ''}">${esc(text)}</p><p class="notes">${fxChips(fx)}</p><div class="foot"><button class="go" data-do="eventnext">Continue</button></div>`;
  }
  return `${head}<p class="says plain">${esc(card.text)}</p>${card.choices
    .map((c, i) => {
      const chance = sim.visitChance(c),
        odds =
          c.p === undefined
            ? ''
            : chance > 0.7
              ? 'Good chance'
              : chance > 0.45
                ? 'It can go both ways'
                : 'Small chance',
        note = [c.hint, odds].filter(Boolean).join('. ');
      return `<button class="choice" data-do="eventsay:${i}">${esc(c.label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`;
    })
    .join('')}`;
}
const show = () => {
  const { visit } = g.sim.s,
    good = visit.end ? visit.end.place >= 0 : visit.result?.good;
  if (good === true) g.beep(523, 659, 784);
  if (visit.result?.good === false) g.beep(294, 220);
  g.open('techevent');
  g.save();
};
export const calendarClicks = {
  calendar() {
    g.ui = { app: 'calendar', person: '' };
    g.open('phone');
  },
  going(day) {
    g.sim.goingTo(+day);
    g.samePlace('phone');
    g.save();
  },
  eventsay(i) {
    g.sim.answerVisit(+i);
    show();
  },
  eventnext() {
    g.sim.nextVisit();
    show();
  },
  eventleave() {
    g.sim.leaveTechEvent();
    g.world.near = null;
    g.close();
    g.save();
  },
};
// What the board in the hub says on the day of an event.
export const hubBoard = sim => {
  const e = sim.techEvent;
  return e && `${e.name.toUpperCase()}|from ${balance.techEvents[e.id].from}:00|everybody is welcome`;
};
