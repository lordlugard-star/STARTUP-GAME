// Every window in the game. Each entry returns the HTML of one window; main.js opens it and handles the buttons.
import { money as usd } from '../sim.js';
import { OPENING, AFTER_OPENING, NEWS, IDEAS, CUSTOMERS, CIRCLES, QUESTIONS, WORDS, STEPS } from '../story.js';
import { PATHS } from '../moments.js';
import { PLACES } from '../town.js';
import { WAYS } from '../ways.js';
import { SUBJECTS } from '../lessons.js';
import { g, balance, load } from './state.js';
import {
  esc,
  num,
  row,
  ago,
  effectText,
  fxChips,
  swatches,
  pickBy,
  ROLE,
  SHIRTS,
  SKINS,
  HAIRS,
  HAIRSTYLES,
} from './parts.js';
import { GAMES } from './games.js';
import { phoneView } from './phone.js';
import { dashboard } from './dashboard.js';
import { endingView } from './story.js';
import { gameWindows } from './gamehouse.js';
import { homesWindow } from './homes.js';
import { pitchNight, pitchDate } from './pitch.js';
import { enrolWindows } from './enrol.js';
import { markTable } from './school.js';
import { DAD_PAYS, SCHOOLS } from '../schools.js';

// The three ways to hire somebody, or to keep them. act is the button's name; the contract is added to it.
const contracts = (c, act) =>
  `<div class="prices three">${Object.entries(balance.staff.contracts)
    .map(([id, C]) => {
      const poor = g.sim.s.cash < C.fee;
      return `<button data-do="${act},${id}" ${poor ? 'disabled' : ''}><b>${C.name}</b><small>${usd(g.sim.payFor(c, id))} a day</small><small>${poor ? 'You need ' + usd(C.fee) : C.fee ? usd(C.fee) + ' to sign' : 'Nothing to sign'}</small></button>`;
    })
    .join('')}</div>`;
const FEELS = [
  [80, 'Happy', 'yes'],
  [50, 'Fine', ''],
  [30, 'Not happy', 'nope'],
  [0, 'About to leave', 'nope'],
];
// What somebody did so far today, and why it is not more.
function today(p) {
  const sim = g.sim,
    { fromHour, toHour } = balance.staff,
    hour = sim.minuteOfDay / 60,
    note = sim.workNote(p),
    did = p.done
      ? `Today: <b>${sim.doneText(p.done)}</b>`
      : p.off === sim.day
        ? ''
        : `Starts ${hour < toHour ? 'today' : 'tomorrow'} at ${fromHour}:00.`;
  return `<p class="did">${did}${did && note ? '<br>' : ''}${note}</p>`;
}
// One person in the Team window.
function member(p) {
  const left = p.until - g.sim.day,
    [, feels, tone] = FEELS.find(f => p.mood >= f[0]),
    cost = g.sim.endCost(p);
  return `<div class="item"><div><b>${p.name}, ${ROLE[p.role][0].toLowerCase()}</b><small>${usd(p.pay)} a day. ${left < 1 ? 'Last day today' : `${left} day${left > 1 ? 's' : ''} left`}.</small></div><span class="chip ${tone}">${feels}</span><button class="quiet" data-do="fire:${p.id}">Let go${cost ? `<small>Costs ${usd(cost)}</small>` : ''}</button></div>${today(p)}${left < 2 ? `<p>Keep ${p.name} for longer?</p>${contracts(p, `renew:${p.id}`)}` : ''}`;
}

const teamLines = (team = []) =>
  team.length
    ? `<h3>Your team did</h3>${team.map(p => `<p class="did"><b>${p.name}</b>, ${ROLE[p.role][0].toLowerCase()}: ${p.did}. Paid ${usd(p.pay)}.</p>`).join('')}`
    : '';

const paperTitle = t => `${t.exam ? 'Exam' : 'CA'}: ${esc(t.subject)}`;
const testWindow = t =>
  t.result === undefined
    ? `<h2>${t.exam || !t.lesson ? paperTitle(t) : esc(t.subject)}</h2>${t.exam ? `<p>${t.questions.length} questions for ${t.max} marks. If you do not know a lesson, you have to guess.</p>` : ''}<div id="arena"></div>`
    : `<h2>${paperTitle(t)}</h2><p class="score">${t.mark} / ${t.max}</p><p>${t.result} of ${t.questions.length} right. Your average is now <b>${g.sim.s.school.grade.toFixed(1)}</b> out of 20.</p><div class="foot"><button class="go" data-do="endgame">Continue</button></div>`;
// What Dad says about the money, for the kind of school you chose.
const dadPays = () => {
  const { place } = g.sim.s.campus,
    B = g.sim.uni;
  return DAD_PAYS[B.kind || 'none'].replace('{name}', SCHOOLS[place]?.name).replace('{dad}', usd(B.dad || 0));
};

// Alone or with a team: how far you are, and the other way.
const ways = () => {
  const { sim } = g,
    { id, days } = sim.s.way,
    next = balance.ways.days[sim.wayStep],
    more = Math.round(balance.ways.work[sim.wayStep] * 100),
    now =
      id &&
      `<p><b>${esc(WAYS[id].steps[sim.wayStep])}.</b> ${days ? `${days} day${days > 1 ? 's' : ''} so far. ` : ''}${more ? `${id === 'solo' ? 'You work' : 'Your team does'} ${more}% ${id === 'solo' ? 'faster, and selling is easier' : 'more'}. ` : ''}${next ? `The next step comes after ${next} days.` : ''}</p>`,
    card = way => {
      const x = WAYS[way],
        why = sim.whyWay(way);
      return `<button data-do="way:${way}" class="path ${way}" aria-pressed="${way === id}" ${why ? 'disabled' : ''}><b>${x.name}</b><span>${esc(x.line)}</span><small class="plus">${esc(x.good)}</small><small class="minus">${esc(x.bad)}</small>${why ? `<em>${esc(why)}</em>` : ''}</button>`;
    };
  return id
    ? `${now}<details><summary>Change how you build</summary><p>You start again from the first day.${id === 'team' ? ' Classmates leave, but keep their part.' : ''}</p><div class="paths">${card(id === 'solo' ? 'team' : 'solo')}</div></details>`
    : `<h3>How do you want to build?</h3><p>You can change later.</p><div class="paths">${Object.keys(WAYS).map(card).join('')}</div>`;
};

export const WINDOWS = {
  ...gameWindows,
  ...enrolWindows,
  title: () => {
    const s = load();
    return `<p class="logo">Issa<br>Startup</p><p class="tag">One student. One idea. A whole town that needs convincing.</p>${g.lostSave ? '<p class="warn">Your saved game could not be opened. A copy of it is kept in this browser.</p>' : ''}
    <div class="foot col">${s ? `<button class="go" data-do="continue">Continue<small>${esc(s.name)}, day ${g.sim.day}. Last saved ${ago(s.savedAt)}</small></button>` : ''}<button class="${s ? 'quiet' : 'go'}" data-do="paths">New game</button></div>`;
  },
  paths: () =>
    `<h2>Who are you?</h2><p>It changes how you start, and what is hard.</p><div class="paths">${Object.entries(PATHS)
      .map(
        ([id, p]) =>
          `<button data-do="path:${id}" class="path ${id}"><b>${p.name}</b><span>${esc(p.line)}</span><small class="plus">${esc(p.good)}</small><small class="minus">${esc(p.bad)}</small></button>`,
      )
      .join('')}</div><div class="foot"><button class="quiet" data-do="title">Back</button></div>`,
  elsewhere: () =>
    `<h2>Playing in another tab</h2><p>This game is open somewhere else in this browser, so this one stopped to protect your progress.</p><div class="foot"><button class="go" data-do="here">Play here instead</button></div>`,
  start:
    () => `<h2>${PATHS[g.pathPick]?.name || 'You'}</h2><h3><label for="nm">Name your startup</label></h3><input type="text" id="nm" maxlength="24" autocomplete="off" placeholder="My startup" value="${esc(g.sim.s.name === 'My startup' ? '' : g.sim.s.name)}">
    <h3>Shirt</h3>${swatches('shirt', SHIRTS)}<h3>Skin</h3>${swatches('skin', SKINS)}<h3>Hair</h3>${swatches('hair', HAIRS)}
    <div class="styles">${HAIRSTYLES.map(h => `<button type="button" data-look="hairStyle:${h}" aria-pressed="${g.sim.s.look.hairStyle === h}">${h === 'none' ? 'Bald' : h[0].toUpperCase() + h.slice(1)}</button>`).join('')}</div>
    <div class="foot"><button class="quiet" data-do="uni">Back</button><button class="go" data-do="begin">Start my story</button></div>`,
  moment: () => {
    const M = g.sim.moment,
      r = g.sim.s.moment.result;
    return `<div class="who"><h2>${esc(M.who)}</h2><small>${esc(M.job)}</small></div>${
      g.waiting
        ? '<p class="dots" aria-label="Waiting"><i></i><i></i><i></i></p>'
        : r
          ? `<p class="outcome ${r.good === true ? 'yes' : r.good === false ? 'nope' : ''}">${esc(r.text)}</p>${r.later ? '<p>You will know tomorrow.</p>' : ''}<p class="notes">${fxChips(r.fx)}</p>${r.remember?.length ? `<p class="remember">${r.remember.join(' and ')} will remember this.</p>` : ''}<div class="foot"><button class="go" data-do="endmoment">Continue</button></div>`
          : `<p class="says">${esc(M.text)}</p>${M.choices.map((c, i) => `<button class="choice" data-do="moment:${i}" ${g.sim.whyMoment(i) ? 'disabled' : ''}>${esc(c.label)}<small>${esc(g.sim.whyMoment(i) || c.hint)}</small></button>`).join('')}`
    }`;
  },
  game: () => {
    const G = GAMES[g.mini.kind];
    if (g.mini.kind === 'test') return testWindow(g.mini);
    return `<h2>${g.mini.by ? esc(`${g.mini.by} points at you`) : G.title}</h2>${g.mini.result === undefined ? `<p>${G.how}</p><div id="arena"></div><button class="skip" data-do="skipgame">Skip this</button>` : `<p class="score">${g.mini.result === 5 ? 'Perfect!' : g.mini.result > 2 ? 'Well done' : 'It is a start'}</p><p>${G.win(g.mini.result)}. <b>${g.mini.reward}</b></p><div class="foot"><button class="go" data-do="endgame">Continue</button></div>`}`;
  },
  scene: () => {
    const s = g.sim.s,
      o = OPENING[s.scene];
    if (!o)
      return `<h2>Dad</h2><p class="says">${esc(OPENING.at(-1).choices[s.answer || 0].reply)}</p><p>${esc(AFTER_OPENING)}</p><div class="foot"><button class="go" data-do="scene">Start my day</button></div>`;
    return `<h2>${esc(o.who)}</h2><p class="says">${esc(o.text.replace('{school}', dadPays()).replace('{path}', g.sim.path.dad || 'Last term your marks were not good, and we are all watching you.'))}</p>${o.choices ? o.choices.map((c, i) => `<button class="choice" data-do="scene:${i}">${esc(c.label)}</button>`).join('') : `<div class="foot"><button class="go" data-do="scene">${esc(o.next)}</button></div>`}`;
  },
  epilogue: () =>
    `${endingView(g.sim.s.story.end)}<div class="foot"><button class="go" data-do="close">Keep playing</button></div>`,
  // A big project is finished: what people say about it.
  ready: () => {
    const p = g.ready;
    return `<h2>Ready: ${esc(p.name)}</h2><p>${esc(p.what)}.</p><p class="says">${esc(p.done)}</p><p class="notes">${fxChips({ people: p.people, hype: balance.projects[p.power].hype })}</p><div class="foot"><button class="go" data-do="readyseen">Continue</button></div>`;
  },
  phone: () => phoneView(g.sim, balance, g.ui),
  dash: dashboard,
  pitchnight: pitchNight,
  interview: () => {
    const v = g.sim.s.interview,
      c = g.sim.s.candidates[v.i],
      left = balance.staff.questionsPerInterview - c.asked.length,
      last = v.last && QUESTIONS[v.last],
      ok = last && g.sim.answer(c, v.last),
      full = g.sim.s.staff.length >= g.sim.officeInfo.maxStaff;
    return `<div class="who"><h2>${esc(c.name)}</h2><small>Wants to be your ${ROLE[c.role][0].toLowerCase()}. ${usd(c.pay)} a day.</small></div>
    ${last ? `<p class="mine">You: ${esc(last.ask)}</p><p class="says">${esc(ok ? last.good : last.bad)}</p>` : '<p class="says">Good day. Thank you for seeing me.</p>'}
    ${c.asked.length ? `<p class="notes">${c.asked.map(q => `<b class="${g.sim.answer(c, q) ? 'yes' : 'nope'}">${esc(QUESTIONS[q].learn[g.sim.answer(c, q) ? 0 : 1])}</b>`).join('')}</p>` : ''}
    ${
      left > 0
        ? `<p>You have time for ${left} question${left > 1 ? 's' : ''}.</p>` +
          Object.entries(QUESTIONS)
            .filter(([q]) => !c.asked.includes(q))
            .map(([q, x]) => `<button class="choice" data-do="ask:${q}">${esc(x.ask)}</button>`)
            .join('')
        : ''
    }
    ${full ? '<p>No free desk. A bigger home has more.</p>' : `<h3>Hire for how long?</h3>${contracts(c, `hire:${v.i}`)}`}<div class="foot"><button class="quiet" data-do="endinterview">Say no</button></div>`;
  },
  news: () => {
    const n = g.sim.s.news[0],
      x = NEWS[n.id],
      S = balance.school,
      fill = {
        grade: n.grade,
        pass: S.passGrade,
        dad: n.dad,
        sent: n.money ? `He sends you ${usd(n.money)}.` : 'No money this week.',
        fine: usd(S.lateFine),
        rent: usd(balance.offices.garage.rentPerDay),
        back: usd(g.sim.backCost),
      };
    if (n.id === 'notice')
      return `<h2>${esc(x.title)}</h2><p>School office: “${esc(n.text)}”</p><p class="says">${esc(g.sim.nameOf(n.who))}: ${esc(n.reply)}</p><p>They trust you less now. Go to class, and catch up in the School app.</p><div class="foot"><button class="go" data-do="news">Okay</button></div>`;
    return `<h2>${esc(x.title)}</h2><p>${esc(x.text.replace(/\{(\w+)\}/g, (_, k) => fill[k]))}</p>${n.marks ? markTable(n.marks) : ''}<div class="foot"><button class="go" data-do="news">Okay</button></div>`;
  },
  ideas: () => {
    const s = g.sim.s,
      hard = ['', 'easy', 'medium', 'hard'];
    return `<h2>What will you build?</h2><p>Good ideas come from problems you have seen yourself.</p>${s.ideas
      .map(id => {
        const x = IDEAS[id];
        return row(
          x.name,
          `${esc(x.problem)}<br>Pays: ${esc(x.buyers)}. ${usd(x.pays)} a sale. Build: ${hard[x.build]}. Sell: ${hard[x.sell]}.<br>Good to study: ${Object.keys(
            x.subjects,
          )
            .map(i => esc(SUBJECTS[i].name))
            .join(', ')}.`,
          (s.idea && s.points > 0 ? 'pivot:' : 'pick:') + id,
          'Build this',
          s.idea === id ? 'Building' : '',
        );
      })
      .join('')}
    ${Object.entries(IDEAS)
      .filter(([id]) => !s.ideas.includes(id))
      .map(([, x]) => `<div class="item locked"><div><b>Not found yet</b><small>${esc(x.how)}</small></div></div>`)
      .join('')}<div class="foot"><button class="quiet" data-do="close">Not now</button></div>`;
  },
  pivot: () =>
    `<h2>Change your idea?</h2><p>You start building again from zero, lose your customers, and keep half of your users.</p><div class="foot"><button class="quiet" data-do="ideas">Keep ${esc(g.sim.idea.short)}</button><button class="go" data-do="pick:${g.pivotTo}">Yes, change to ${esc(IDEAS[g.pivotTo].short)}</button></div>`,
  talk: () => {
    const s = g.sim.s,
      t = s.talk,
      c = CUSTOMERS[t.who],
      say = ([tag, n], step) => esc(WORDS[STEPS[step]][tag][n].replace('{it}', g.sim.idea.short));
    const lines = [
      t.step ? `${pickBy(c[t.felt], t.step)}` : c.hello,
      t.result ? c[t.result] : t.step === 1 ? c.doubt[t.fit] : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<div class="who"><h2>${esc(c.name)}</h2><small>${esc(c.job)}. ${esc(c.about)}</small></div><div class="row"><small>Interest</small><small>${t.result ? '' : 'Needs to reach the mark'}</small></div><div class="bar warm"><i style="width:${t.warm}%"></i><u style="left:${g.sim.sellNeed}%"></u></div>
    ${g.sim.badMarks && !t.step ? '<p class="cue">Everybody knows your marks. A study app is harder to sell while you fail.</p>' : ''}${t.said ? `<p class="mine">You: ${say(t.said, t.step - 1)}</p>` : `<p class="cue">${esc(c.cue[t.mood])}</p>`}<p class="says">${esc(lines)}</p>
    ${
      t.result
        ? `<p>${t.result === 'yes' ? `<b>Sold!</b> +${usd(t.cash)}. ${t.users ? `${t.users} ${CIRCLES[c.circle].name.toLowerCase()} start using it.` : 'Everyone in this group already uses it.'}` : t.fit ? 'No sale today. Look at how they stand before you speak, and try again tomorrow.' : 'No sale. This person does not have the problem you are solving. Who does?'}</p><div class="foot"><button class="go" data-do="endtalk">${t.result === 'yes' ? 'Yes!' : 'Okay'}</button></div>`
        : t.options.map((o, i) => `<button class="choice" data-do="say:${i}">${say(o, t.step)}</button>`).join('')
    }`;
  },
  town: () =>
    `<h2>Around town</h2><p>Your founder walks there by themselves. The clock keeps running, so plan your trips.</p>${[
      ['school', 'Class, and where you pay the fees'],
      ['chantier', 'Hard work, cash the same day'],
      ['cafe', 'Lunch, and company while you eat'],
      ['park', 'Free fun and a rest'],
      ['hub', `Meet founders, build hype. Pitch Night: ${pitchDate(g.sim)}`],
      ['bank', 'Pitch in person for better odds'],
      ['gamehouse', 'Pool, darts and Okada Rush'],
      ['gear', 'Things for your home, and a motorbike'],
      ['agent', 'Rent or buy a better home'],
    ]
      .map(([id, t]) => row(PLACES[id].label, t, 'goto:' + id, 'Choose'))
      .join('')}<h3>People you can sell to</h3>${Object.entries(CUSTOMERS)
      .map(([id, c]) => row(c.name, `${c.job}. ${c.about}`, 'find:' + id, 'Find'))
      .join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`,
  help: () => `<h2>Settings</h2><div class="foot set"><button class="quiet" data-do="low">Graphics: ${g.settings.low ? 'low (fastest)' : 'high'}</button><button class="quiet" data-do="music">Music: ${g.settings.music ? 'on' : 'off'}</button><button class="quiet" data-do="sound">Sounds: ${g.settings.sound ? 'on' : 'off'}</button><button class="quiet" data-do="restart">Start over</button></div><h3>How to play</h3><ul><li>Tap or click an object in the room, then pick what to do. You can line up four things.</li><li>There are two ways to win. Go to school: you get marks, points, friends and better at your subjects. Or skip class and build all day: you work faster and learn by doing, but Dad will not like your marks.</li><li>At school you have one subject a day. You must be there to sign the register. Any lecturer can give a CA without a warning, and the third week is for exams. A CA with the register is worth 30, the exam 70.</li><li>The School app shows your marks and what you missed. Get the notes, then study. Two bad semesters and you lose your place, but not your startup.</li><li>Class gives you school points. Under People in the School app you spend them on favours, and you can ask a classmate to build with you.</li><li>The Jobs app has work with fixed hours and small jobs for your desk. Check if they fit with class.</li><li>Do things around town to notice problems. Each problem is an idea you can build at your desk.</li><li>Your phone keeps your messages, contacts and the social app. Your first 100 users are people you know.</li><li>Building is quick. Then go out and sell. Look at how the person feels before you choose your words.</li><li>My startup on your phone shows who uses your product, who pays and who owes you.</li><li>Build alone or with a team, in the Team app. Alone you get faster and people believe you more, but nobody helps. A team does more the longer it stays together. You can change later, and then it starts from zero.</li><li>Your team works from 9:00 to 17:00. The Team app shows what each person did today.</li><li>Your team writes in Team chat. Answer them, or they get unhappy and leave.</li><li>Keep Energy, Food, Fun and Company up. A happy founder works faster.</li><li>Rent, pay and server costs come out every midnight.</li><li>Three midnights in a row below zero and the startup is over.</li><li>Short of cash? Work at the chantier, ride okada from the Jobs app, or freelance at your desk.</li><li>Every Saturday from 16:00 you can pitch to three investors at the Founders hub. Look at My startup first: they ask for your real numbers.</li><li>The game house has pool, darts and Okada Rush. Sleep well first, or your hand shakes.</li><li>The Homes app has two tabs. In Houses you rent or buy a better place: the quartier, the centre, or the GRA. In For your home you buy a better bed, a sofa and more. The Gear shop in town sells the same things.</li></ul>
    <h3>Looking around</h3><ul><li>Drag to turn. Scroll, or pinch with two fingers, to zoom. Two fingers, right-drag or W, A, S, D slides the view.</li><li>Tap the front door or tap Map to go out. Click people to say hello.</li><li>Space pauses. Keys 1, 2 and 3 change the speed.</li></ul>
    <h3>Your progress</h3><p>${g.saveOk ? 'The game saves by itself every few seconds, on this device and in this browser. Clearing your browsing data erases it, and private windows do not keep it.' : 'This browser is not letting the game save. Try a normal window instead of a private one.'}</p>
    <div class="foot"><button class="go" data-do="close">Back to the game</button></div>`,
  restart: () =>
    `<h2>Start over?</h2><p>Starting a new startup replaces ${esc(g.sim.s.name)} for good.</p><div class="foot"><button class="quiet" data-do="${g.started ? 'close' : 'back'}">Keep ${esc(g.sim.s.name)}</button><button class="go" data-do="new">Yes, start over</button></div>`,
  // One window with two tabs: the gear shop in town opens the second one.
  office: () => homesWindow('office'),
  shop: () => homesWindow('shop'),
  tech: () => homesWindow('tech'),
  team: () => {
    const s = g.sim.s,
      full = s.staff.length >= g.sim.officeInfo.maxStaff ? 'No free desk' : '';
    if (s.way.id === 'solo')
      return `<h2>Team</h2><p>There is no team. There is you.</p>${ways()}<div class="foot"><button class="go" data-do="close">Done</button></div>`;
    return `<h2>Team</h2>${ways()}<p>${s.staff.length} of ${g.sim.officeInfo.maxStaff} desks taken. They work from ${balance.staff.fromHour}:00 to ${balance.staff.toHour}:00, and you only pay the hours they work.</p>
    ${s.staff.map(member).join('')}${s.staff.length ? '<div class="foot"><button class="quiet" data-do="app:work">Open the team chat</button></div>' : ''}${teamLines(s.report?.team).replace('Your team did', 'Yesterday')}
    <h3>Looking for work today</h3>${s.candidates.map((c, i) => row(`${c.name}, ${ROLE[c.role][0].toLowerCase()}`, `${ROLE[c.role][1]}, about ${usd(c.pay)} a day`, 'interview:' + i, 'Interview', full)).join('') || '<p>Nobody left. Three new people tomorrow.</p>'}<div class="foot"><button class="go" data-do="close">Done</button></div>`;
  },
  report: () => {
    const r = g.sim.s.report,
      up = r.profit >= 0;
    return `<h2>Morning, day ${g.sim.day}</h2><p>${g.sim.s.debt ? `You owe money. ${balance.end.bustAfterDaysInDebt - g.sim.s.debt} more midnight${balance.end.bustAfterDaysInDebt - g.sim.s.debt > 1 ? 's' : ''} like this and it is over. Work at the chantier or freelance to get back above zero.` : g.sim.launched && g.sim.needsSale ? 'Your product is ready, but nobody is using it. Go out and sell it to someone.' : g.sim.launched ? (up ? 'The startup made money yesterday.' : 'The startup lost money yesterday. More users will fix that.') : 'No product yet, so no income yet.'}</p>
    <div class="big"><div><small>Cash, FCFA</small><b class="${r.cash < 0 ? 'neg' : ''}">${num(r.cash)}</b></div><div><small>Users</small><b>${num(r.users)}</b><small>${r.gained >= 0 ? '+' : ''}${num(r.gained)}</small></div><div><small>${up ? 'Profit' : 'Loss'}, FCFA</small><b class="${up ? '' : 'neg'}">${num(Math.abs(r.profit))}</b></div></div>
    <p><small>Income ${usd(r.income)}. Rent ${usd(r.rent)}, pay ${usd(r.pay)}, servers ${usd(r.servers)}.</small></p>${teamLines(r.team)}<div class="foot"><button class="go" data-do="close">Start the day</button></div>`;
  },
  event: () => {
    const e = balance.events.list.find(e => e.id === g.sim.s.pendingEvent);
    return `<h2>${esc(e.text)}</h2><p>What do you do?</p>${e.choices.map((c, i) => `<button class="choice" data-do="choose:${i}">${esc(c.label)}<small>${effectText(c.effect)}</small></button>`).join('')}`;
  },
  launch: () =>
    g.sim.needsSale
      ? `<h2>It works!</h2><p>You built ${esc(g.sim.idea?.short || 'it')}. That was the easy part. Right now, nobody knows it exists.</p><ul><li>Go out and find someone who has this problem.</li><li>Look at how they feel, then choose your words.</li><li>After your first sale, people start telling each other.</li></ul><div class="foot"><button class="go" data-do="town">Who can I sell to?</button></div>`
      : `<h2>${esc(g.sim.s.name)} is live!</h2><p>New users now arrive every midnight, and some of them pay. Open your dashboard to see who.</p><ul><li>Promote at your desk to build hype. Hype brings users.</li><li>Fix bugs, because bugs drive users away.</li><li>Keep building. Better levels earn more from every user.</li></ul><div class="foot"><button class="go" data-do="close">Let's grow</button></div>`,
  win: () => {
    const s = g.sim.s;
    return `<h2>You made it, ${esc(s.name)}!</h2><p>From a small room to ${num(s.users)} users in ${s.winDay} days, and making money.</p><div class="big"><div><small>Score</small><b>${num(g.sim.score)}</b></div><div><small>Cash, FCFA</small><b>${num(s.cash)}</b></div><div><small>You own</small><b>${s.own}%</b></div></div><div class="foot"><button class="quiet" data-do="new">New startup</button><button class="go" data-do="close">Keep going</button></div>`;
  },
  bust: () => {
    const s = g.sim.s;
    return `<h2>Out of money</h2><p>${esc(s.name)} lasted ${g.sim.day - 1} days. Most first startups end here, so take another run at it.</p><div class="big"><div><small>Users</small><b>${num(s.users)}</b></div><div><small>Cash, FCFA</small><b class="neg">${num(s.cash)}</b></div><div><small>Product level</small><b>${s.level}</b></div></div><p>Tip: freelance early if cash dips under ${usd(10000)}, and move only when income covers the rent.</p><div class="foot"><button class="go" data-do="new">Try again</button></div>`;
  },
};
// Two windows may not have the same name.
for (const name in gameWindows)
  if (WINDOWS[name] !== gameWindows[name]) throw new Error(`Two windows are called "${name}"`);
