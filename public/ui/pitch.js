// The windows of Pitch Night: your start, the questions with a clock, what they think, and the offer.
import { dealMeans } from './backers.js';
import { money } from '../sim.js';
import { JUDGES, STARTS } from '../pitch.js';
import { g, balance } from './state.js';
import { esc, face } from './parts.js';

const N = balance.pitchNight;
const signed = n => (n > 0 ? '+' : '') + n;
const chip = (text, tone) => `<b class="${tone}">${esc(text)}</b>`;

export const pitchDate = sim => {
  const d = sim.daysToPitch;
  return `${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}, ${N.fromHour}:00`;
};

// The score, with a mark at each kind of offer.
function meter(p) {
  const next = N.bands.find(b => p.score < b.from);
  return `<div class="row"><small>Score <b>${p.score}</b> of 100</small><small>${next ? `${next.name} from ${next.from}` : 'Best offer reached'}</small></div><div class="bar warm marks" role="img" aria-label="Score ${p.score} of 100"><i style="width:${p.score}%"></i>${N.bands.map(b => `<u style="left:${b.from}%"></u>`).join('')}</div>`;
}
const head = (id, p) => {
  const j = JUDGES[id];
  return `<div class="who asks">${face(j.name)}<span><h2>${esc(j.name)}</h2><small>${esc(j.job)}</small></span></div>${meter(p)}`;
};
const button = (act, label, small = '') =>
  `<button class="choice" data-do="${act}">${esc(label)}${small ? `<small>${esc(small)}</small>` : ''}</button>`;

const STEPS = {
  start: p =>
    `<h2>Pitch Night</h2><p>Three investors. ${p.questions.length} questions, and ${N.seconds} seconds for each answer.</p>${meter(p)}
    <p class="notes">${p.startup.map(([what, got, max]) => chip(`${what} ${got}/${max}`, got >= max / 2 ? '' : 'nope')).join('')}</p><p class="cue">This is what they know about your startup already. The rest is up to you. How do you start?</p>
    ${STARTS.map((x, i) => button(`pitchstart:${i}`, x.label, x.hint)).join('')}`,
  ask: p => {
    const q = p.questions[p.at];
    return `${head(q.by, p)}<div class="bar clock-bar" role="timer" aria-label="Time to answer"><i></i></div><p class="says">${esc(q.ask)}</p>${q.answers.map((a, i) => button(`pitchsay:${i}`, a.say)).join('')}`;
  },
  heard: p => {
    const h = p.heard.at(-1),
      last = p.at + 1 >= p.questions.length,
      tone = h.points > 5 ? 'yes' : h.points > 0 ? '' : 'nope';
    return `${h.by ? head(h.by, p) : `<h2>${p.at < 0 ? 'The room' : 'Silence'}</h2>${meter(p)}`}${h.said ? `<p class="mine">You: ${esc(h.said)}</p>` : ''}<p class="outcome ${tone}">${esc(h.back)}</p>
      <p class="notes">${chip(`${signed(h.points)} points`, h.points > 0 ? '' : 'nope')}</p><div class="foot"><button class="go" data-do="pitchnext">${last ? 'What do they decide?' : p.at < 0 ? 'First question' : 'Next question'}</button></div>`;
  },
  offer: p => {
    const o = p.offer,
      chance = g.sim.haggleChance;
    return `${head(o.by, p)}<p class="says">${esc(o.say)}</p><div class="big two"><div><small>You get, FCFA</small><b>${o.cash.toLocaleString('en')}</b></div><div><small>You give</small><b>${o.own}%</b><small>of the company</small></div></div>${dealMeans(o.own)}
      <button class="choice" data-do="pitchtake">Shake hands</button>${o.asked ? '' : button('pitchhaggle', 'Ask to give a smaller part', `${chance > 0.75 ? 'Good chance' : chance > 0.4 ? 'It can go both ways' : 'Small chance'}. If they refuse, they pay less`)}${button('pitchrefuse', 'Say no, thank you', 'You keep everything, and can come back next Saturday')}`;
  },
  end: p => {
    const answers = p.heard.slice(1),
      sum = list => list.reduce((a, h) => a + h.points, 0),
      startup = p.startup.reduce((a, x) => a + x[1], 0),
      missed = answers.map((h, i) => [p.questions[i], h]).filter(([, h]) => h.points < 5),
      title = { yes: `${JUDGES[p.offer?.by]?.name} is in!`, refused: 'You keep it all', no: 'Not tonight' }[p.result];
    return `<h2>${esc(title)}</h2><p>${
      p.result === 'yes'
        ? `<b>+${money(p.offer.cash)}</b> for ${p.offer.own}% of ${esc(g.sim.s.name)}. You still own ${g.sim.s.own}%.`
        : p.result === 'refused'
          ? 'They look surprised. Nobody says no to them on a Saturday.'
          : `You needed ${N.bands[0].from} points. Come back next Saturday.`
    }</p>${meter(p)}
      <p class="notes">${chip(`Your startup ${startup}/35`, startup > 17 ? '' : 'nope')}${chip(`Your start ${p.heard[0].points}/10`, p.heard[0].points > 4 ? '' : 'nope')}${chip(`Your answers ${sum(answers)}/55`, sum(answers) > 27 ? '' : 'nope')}</p>
      ${missed.length ? `<h3>Better answers</h3>${missed.map(([q, h]) => `<p class="better">${esc(q.ask)}<b>${esc(h.right)}</b></p>`).join('')}` : ''}
      ${p.result === 'no' ? '<p>Open My startup on your phone before you go. Your numbers are there.</p>' : ''}<div class="foot"><button class="go" data-do="pitchend">Leave the stage</button></div>`;
  },
};
export const pitchNight = () => STEPS[g.sim.s.pitch.step](g.sim.s.pitch);

const show = () => {
  g.open('pitchnight');
  g.save();
};
const heard = () => {
  const points = g.sim.s.pitch.heard.at(-1).points;
  g.beep(...(points > 5 ? [523, 659, 784] : points > 0 ? [523] : [294, 220]));
  show();
};
// The clock runs only while a question is on the screen.
export const pitchStarts = {
  pitchnight() {
    const bar = document.querySelector('#modal .clock-bar');
    if (!bar) return;
    let left = N.seconds;
    g.play = dt => {
      left -= dt;
      bar.firstElementChild.style.width = Math.max(0, (left / N.seconds) * 100) + '%';
      bar.classList.toggle('late', left < 8);
      if (left > 0) return;
      g.play = null;
      g.sim.answerPitch(-1);
      heard();
    };
  },
};
export const pitchClicks = {
  pitchstart(i) {
    g.sim.beginPitch(+i);
    heard();
  },
  pitchsay(i) {
    g.sim.answerPitch(+i);
    heard();
  },
  pitchnext() {
    g.sim.nextPitch();
    show();
  },
  pitchhaggle() {
    g.sim.haggle();
    show();
  },
  pitchtake() {
    g.sim.takeOffer();
    g.cheer();
    show();
  },
  pitchrefuse() {
    g.sim.refuseOffer();
    show();
  },
  pitchend() {
    g.offStage();
    g.sim.endPitch();
    g.close();
    g.save();
  },
};
