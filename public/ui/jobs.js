// The Jobs app: who is hiring, how a job fits with class and your startup, and the work you have now.
import { WEEK, money } from '../sim.js';
import { SHIFTS, GIGS } from '../jobs.js';
import { adOf, daysText } from '../rules/jobs.js';
import { g, balance } from './state.js';
import { esc, face } from './parts.js';

const FROM = 6,
  TO = 24;
const block = (from, to, name, cls) =>
  `<i class="${cls}" style="left:${((from - FROM) / (TO - FROM)) * 100}%;width:${((to - from) / (TO - FROM)) * 100}%">${name}</i>`;
// One school day as a strip, so you can see where a job sits next to class.
const dayStrip = (sim, ad) =>
  `<div class="strip" role="img" aria-label="Class can start from 7:00 to 14:00. The job is from ${ad.from}:00 to ${ad.to}:00.">${sim.atSchool ? block(7, 14, 'Class', 'class') : ''}${block(ad.from, ad.to, 'Job', 'job')}</div><div class="hours"><small>6:00</small><small>12:00</small><small>18:00</small><small>24:00</small></div>`;
const days = ad =>
  `<span class="days">${WEEK.map((w, i) => `<b class="${ad.days.includes(i) ? 'on' : ''}">${w[0]}</b>`).join('')}</span>`;

function shiftFacts(sim, ad) {
  const c = sim.clash(ad);
  return `${dayStrip(sim, ad)}<p>${days(ad)} ${ad.from}:00 to ${ad.to}:00</p>
    <p class="${c?.hard ? 'bad' : c ? 'mid' : 'good'}">${c ? c.text : 'Does not touch your classes'}. ${sim.hoursLeft(ad)} hours left for your startup and yourself.</p>`;
}
function advert(sim, x) {
  const ad = adOf(x.id),
    why = sim.whyApply(x.id),
    gig = GIGS[x.id],
    shift = SHIFTS[x.id];
  return `<div class="ad"><div class="row2">${face(ad.firm)}<span><b>${esc(ad.name)}</b><small>${esc(ad.firm)}${gig ? '. Small job' : shift ? '. Fixed hours' : ''}</small></span><b class="pay">${ad.pay ? money(ad.pay) : '?'}<small>${shift ? 'a day' : gig ? 'in all' : ''}</small></b></div>
    <p>${esc(ad.text)}</p>${shift ? shiftFacts(sim, ad) : ''}${gig ? `<p class="mid">About ${ad.hours} hours at your desk, in ${ad.days} day${ad.days > 1 ? 's' : ''}. That time is not for your startup.</p>` : ''}
    <button class="${why ? 'quiet' : 'go'}" data-do="apply:${x.id}" ${why ? 'disabled' : ''}>${why || (ad.asks ? `Pay ${money(ad.asks)} and apply` : 'Apply')}</button></div>`;
}
function mine(sim) {
  const s = sim.s,
    j = sim.job,
    k = sim.gig,
    why = j && sim.whyShift();
  return `${
    j
      ? `<div class="ad"><div class="row2">${face(j.firm)}<span><b>${esc(j.name)}</b><small>${esc(j.firm)}, ${daysText(j.days)}</small></span><b class="pay">${money(j.pay)}<small>a day</small></b></div>${shiftFacts(sim, j)}
        ${s.job.missed ? `<p class="bad">You missed ${s.job.missed} shift. ${balance.jobs.missesAllowed - s.job.missed} more and you are out.</p>` : ''}
        <div class="acts"><button data-do="act:shift" ${why ? 'disabled' : ''}>Go to work<small>${esc(why || 'It is time')}</small></button><button data-do="quitjob">Leave this job<small>From today</small></button></div></div>`
      : '<p class="none">You have no fixed job.</p>'
  }${
    k
      ? `<div class="ad"><div class="row2">${face(k.firm)}<span><b>${esc(k.name)}</b><small>For ${esc(k.firm)}, by ${sim.dueText(s.gig.due)}</small></span><b class="pay">${money(k.pay)}</b></div><div class="bar"><i style="width:${(1 - s.gig.left / k.hours) * 100}%"></i></div>
        <div class="acts one"><button data-do="act:gig">Work on it now<small>${esc(sim.note('gig'))}</small></button></div></div>`
      : '<p class="none">No small job at the moment.</p>'
  }${okada(sim)}`;
}
// Okada: no boss and no fixed hours. You ride it yourself, see ui/rush.js.
function okada(sim) {
  const why = sim.whyOkada();
  return `<div class="ad"><div class="row2">${face('Okada')}<span><b>Ride okada</b><small>${sim.has('bike') ? 'With your own motorbike' : 'With a borrowed motorbike'}. Three hours, once a day</small></span><b class="pay">${money(balance.play.okadaMax * (sim.has('bike') ? balance.play.okadaOwnBike : 1))}<small>at most</small></b></div>
    <p>The further you ride without falling, the more you earn. Fall early and you pay the repair.</p><button class="${why ? 'quiet' : 'go'}" data-do="okada" ${why ? 'disabled' : ''}>${why || 'Start riding'}</button></div>`;
}
export function jobsPage(sim, tab) {
  const s = sim.s,
    n = (s.job ? 1 : 0) + (s.gig ? 1 : 0),
    tabs = [
      ['', 'Find work', 0],
      ['mine', 'My work', n],
    ];
  return {
    title: 'Jobs',
    body: `<nav class="tabs">${tabs.map(([id, l, m]) => `<button data-do="jobs:${id}" class="${id === tab ? 'on' : ''}" aria-pressed="${id === tab}">${l}${m ? `<em>${m}</em>` : ''}</button>`).join('')}</nav>
      <p class="none">Your name with clients: <b>${s.stars.toFixed(1)} out of 5</b>. ${s.jobsDone ? `${s.jobsDone} finished.` : 'Good work brings better jobs.'}</p>
      ${tab === 'mine' ? mine(sim) : s.board.length ? s.board.map(x => advert(sim, x)).join('') + okada(sim) : '<p class="none">No ads yet. New ones come in the morning.</p>' + okada(sim)}`,
  };
}
export const jobsClicks = {
  jobs(tab) {
    g.ui = { app: 'jobs', person: tab };
    g.open('phone');
  },
  apply(id) {
    g.sim.apply(id);
    g.samePlace('phone');
    g.save();
  },
  quitjob() {
    g.sim.quitJob();
    g.samePlace('phone');
    g.save();
  },
};
