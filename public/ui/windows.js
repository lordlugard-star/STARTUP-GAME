// Every window in the game. Each entry returns the HTML of one window; main.js opens it and handles the buttons.
import { techEventWindow } from './calendar.js';
import { liveWindow } from './live.js';
import { levelLine } from './network.js';
import { money as usd } from '../sim.js';
import { NEWS, IDEAS, CUSTOMERS, CIRCLES, QUESTIONS, WORDS, STEPS } from '../story.js';
import { PLACES } from '../town.js';
import { WAYS } from '../ways.js';
import { SUBJECTS } from '../lessons.js';
import { g, balance } from './state.js';
import { esc, num, row, effectText, fxChips, pickBy, contracts, ROLE } from './parts.js';
import { GAMES } from './games.js';
import { phoneView } from './phone.js';
import { dashboard } from './dashboard.js';
import { howItEarns } from './price.js';
import { endingView } from './story.js';
import { gameWindows } from './gamehouse.js';
import { linesNow } from './pool.js';
import { homesWindow } from './homes.js';
import { pitchNight, pitchDate } from './pitch.js';
import { reviewWindows } from './backers.js';
import { deskWindows } from './desk-asks.js';
import { raisingWindows } from './raising.js';
import { enrolWindows } from './enrol.js';
import { markTable } from './school.js';
import { openingWindows } from './opening.js';
import { classWindow } from './classroom.js';
import { frontierWindows } from './frontier.js';
import { offerWindows } from './offers.js';
import { machinesWindow } from './machines.js';
import { laptopWindow } from './laptop.js';
import { onlineWindows } from './online.js';
import { morningWindow } from './book.js';
import { managerRow } from './manager.js';
import { financeRow, secretaryRow } from './secretary.js';
import { productWindows, productLines, lostRow, workPick, knowsBadge, hireFor } from './products.js';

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
      : p.off === sim.day || sim.restDay()
        ? ''
        : `Starts ${hour < toHour ? 'today' : sim.restDay(sim.day + 1) ? 'on Monday' : 'tomorrow'} at ${fromHour}:00.`;
  return `<p class="did">${did}${did && note ? '<br>' : ''}${note}</p>`;
}
// One person in the Team window.
function member(p) {
  const left = p.until - g.sim.day,
    [, feels, tone] = FEELS.find(f => p.mood >= f[0]),
    cost = g.sim.endCost(p);
  return `<div class="item"><div><b>${p.name}, ${ROLE[p.role][0].toLowerCase()}</b><small>${usd(p.pay)} a day. ${left < 1 ? 'Last day today' : `${left} day${left > 1 ? 's' : ''} left`}.</small></div><span class="chip ${tone}">${feels}</span><button class="quiet" data-do="fire:${p.id}">Let go${cost ? `<small>Costs ${usd(cost)}</small>` : ''}</button></div>${workPick(g.sim, p)}${today(p)}${left < 2 ? `<p>Keep ${p.name} for longer?</p>${contracts(p, `renew:${p.id}`)}` : ''}`;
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

// Everybody who looks for work today, by how good they are.
const lookingForWork = full => {
  const { sim } = g;
  return (
    Object.values(balance.staff.tiers)
      .map(T => {
        const list = sim.s.candidates
          .map((c, i) => [c, i])
          .filter(([c]) => sim.tierOf(c).name === T.name)
          .map(([c, i]) =>
            row(
              `${c.name}, ${ROLE[c.role][0].toLowerCase()}`,
              [`${ROLE[c.role][1]}, about ${usd(c.pay)} a day`, knowsBadge(sim, c)].filter(Boolean).join('<br>'),
              'interview:' + i,
              'Interview',
              sim.whyCandidate(c) || full,
            ),
          );
        return list.length ? `<h4>${T.name}</h4>${list.join('')}` : '';
      })
      .join('') || '<p>Nobody left. New people come tomorrow.</p>'
  );
};
export const WINDOWS = {
  ...openingWindows,
  ...gameWindows,
  ...enrolWindows,
  ...frontierWindows,
  ...offerWindows,
  ...productWindows,
  ...raisingWindows,
  ...reviewWindows,
  ...deskWindows,
  ...onlineWindows,
  machines: machinesWindow,
  lecture: classWindow,
  elsewhere: () =>
    `<h2>Playing in another tab</h2><p>This game is open somewhere else in this browser, so this one stopped to protect your progress.</p><div class="foot"><button class="go" data-do="here">Play here instead</button></div>`,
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
    return `<h2>${G.title}</h2>${g.mini.result === undefined ? `<p>${G.how}</p><div id="arena"></div><button class="skip" data-do="skipgame">Skip this</button>` : `<p class="score">${g.mini.result === 5 ? 'Perfect!' : g.mini.result > 2 ? 'Well done' : 'It is a start'}</p><p>${G.win(g.mini.result)}. <b>${g.mini.reward}</b></p><div class="foot"><button class="go" data-do="endgame">Continue</button></div>`}`;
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
  techevent: techEventWindow,
  live: liveWindow,
  interview: () => {
    const v = g.sim.s.interview,
      c = g.sim.s.candidates[v.i],
      left = balance.staff.questionsPerInterview - c.asked.length,
      last = v.last && QUESTIONS[v.last],
      ok = last && g.sim.answer(c, v.last),
      full = g.sim.noDesk;
    return `<div class="who"><h2>${esc(c.name)}</h2><small>${g.sim.tierOf(c).name}. Wants to be your ${ROLE[c.role][0].toLowerCase()}. ${usd(c.pay)} a day.${knowsBadge(g.sim, c) ? ` ${knowsBadge(g.sim, c)}.` : ''}</small></div>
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
    ${full ? `<p>${full}.</p>` : `<h3>Hire for how long?</h3>${contracts(c, `hire:${v.i}`)}`}<div class="foot"><button class="quiet" data-do="endinterview">Say no</button></div>`;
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
    return `<h2>What will you build?</h2><p>Good ideas come from problems you have seen yourself.${s.idea && !g.sim.whyNewProduct() ? ` A new product runs next to ${esc(s.name)}.` : ''}</p>${howItEarns(g.sim)}${lostRow(g.sim)}${s.ideas
      .map(id => {
        const x = IDEAS[id];
        return row(
          x.name,
          `${esc(x.problem)}<br>Pays: ${esc(x.buyers)}. ${usd(x.pays)} when you sell it to somebody yourself, then a bill every week. Build: ${hard[x.build]}. Sell: ${hard[x.sell]}.<br>Good to study: ${Object.keys(
            x.subjects,
          )
            .map(i => esc(SUBJECTS[i].name))
            .join(', ')}.`,
          (s.idea && s.points > 0 ? 'pivot:' : 'pick:') + id,
          'Build this',
          s.idea === id ? 'Building' : g.sim.builtBy(id) ? 'Runs already' : '',
        );
      })
      .join('')}
    ${Object.entries(IDEAS)
      .filter(([id]) => !s.ideas.includes(id))
      .map(([, x]) => `<div class="item locked"><div><b>Not found yet</b><small>${esc(x.how)}</small></div></div>`)
      .join('')}<div class="foot"><button class="quiet" data-do="close">Not now</button></div>`;
  },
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
      ['office', g.sim.workplaceInfo ? 'Where your team works' : 'Rent an office for your team'],
    ]
      .map(([id, t]) => row(PLACES[id].label, t, 'goto:' + id, 'Choose'))
      .join('')}<h3>People you can sell to</h3>${Object.entries(CUSTOMERS)
      .map(([id, c]) => row(c.name, `${c.job}. ${c.about}`, 'find:' + id, 'Find'))
      .join('')}<div class="foot"><button class="go" data-do="close">Done</button></div>`,
  help: () => `<h2>Settings</h2><div class="foot set"><button class="quiet" data-do="low">Graphics: ${g.settings.low ? 'low (fastest)' : 'high'}</button><button class="quiet" data-do="music">Music: ${g.settings.music ? 'on' : 'off'}</button><button class="quiet" data-do="sound">Sounds: ${g.settings.sound ? 'on' : 'off'}</button><button class="quiet" data-do="tips">Tips: ${g.settings.tips === false ? 'off' : 'on'}</button><button class="quiet" data-do="aimlines">Pool lines: ${linesNow()}</button><button class="quiet" data-do="restart">Start over</button></div><h3>How to play</h3><ul><li>Tap or click an object in the room, then pick what to do. You can line up four things.</li><li>There are two ways to win. Go to school: you get marks, points, friends and better at your subjects. Or skip class and build all day: you work faster and learn by doing, but Dad will not like your marks.</li><li>At school you have one subject a day. In class you listen, chat with friends or work on your startup, and things happen. Sign the register when it comes, or ask the class head or a friend to write your name before 18:00. Any lecturer can give a CA without a warning, and the third week is for exams. A CA with the register is worth 30, the exam 70.</li><li>The School app shows your marks and what you missed. Get the notes, then study. Two bad semesters and you lose your place, but not your startup.</li><li>Class gives you school points. Under People in the School app you spend them on favours, and you can ask a classmate to build with you.</li><li>The Jobs app has work with fixed hours and small jobs for your desk. Check if they fit with class.</li><li>Do things around town to notice problems. Each problem is an idea you can build at your desk.</li><li>Your phone keeps your messages, contacts and the social app. Your first 100 users are people you know.</li><li>Building is quick. Then go out and sell. Look at how the person feels before you choose your words.</li><li>My startup on your phone shows who uses your product, who pays and who owes you.</li><li>Your startup can run two products at the same time. Choose another idea at your desk and keep the first one. Tap their names to change between them. In the Team app you decide who works on which one, or on both.</li><li>Build alone or with a team, in the Team app. Alone you get faster and people believe you more, but nobody helps. A team does more the longer it stays together. You can change later, and then it starts from zero.</li><li>Your team works Monday to Saturday from 9:00 to 17:00. The Team app shows what each person did today.</li><li>Your team writes in Team chat, also while you look. They sign in there each morning, and the list at the top says who is here and on what. Answer them, help when somebody is stuck, or they get unhappy and leave.</li><li>Keep Energy, Food, Fun and Company up. A happy founder works faster.</li><li>Rent, pay and server costs come out every midnight. Every morning a list shows all the money that came in and went out, and why. The Money app keeps it, with today too.</li><li>Three midnights in a row below zero and the startup is over.</li><li>Short of cash? Work at the chantier, ride okada from the Jobs app, or freelance at your desk.</li><li>The Calendar shows class, exams, work and the tech events at the Founders hub. Tap Remind me, and you hear about it on the day. A prize at a hackathon makes you known.</li><li>On Social, builders and investors post next to everybody else. Tap a name to open their page: ask for advice, show your product, or write to an investor. The more users and prizes you have, the more people answer you and want to work for you.</li><li>Every Saturday from 16:00 you can pitch to three investors at the Founders hub. Look at My startup first: they ask for your real numbers.</li><li>The game house has pool, darts and Okada Rush. Sleep well first, or your hand shakes.</li><li>At first your team works in your room, where two people fit. Then rent an office in town, in the Homes app under Team office. You pay for a month, and more people fit. Go there: tap a person to see how it goes, or work at your own desk. They work a little faster while you are there.</li><li>In the Homes app, under Houses, you rent or buy a better place: the quartier, the centre, or the GRA. In For your home you buy a better bed, a sofa and more. The Gear shop in town sells the same things.</li></ul>
    <h3>Looking around</h3><ul><li>Drag to turn. Scroll, or pinch with two fingers, to zoom. Two fingers, right-drag or W, A, S, D slides the view.</li><li>Tap the front door or tap Map to go out. Click people to say hello.</li><li>Space pauses. Keys 1, 2 and 3 change the speed.</li></ul>
    <h3>Your progress</h3><p>${g.saveOk ? 'The game saves by itself every few seconds, on this device and in this browser. Clearing your browsing data erases it, and private windows do not keep it. Your saves has a copy as a file.' : 'This browser is not letting the game save. Try a normal window instead of a private one.'}</p>
    <div class="foot"><button class="quiet" data-do="saves">Your saves</button><button class="go" data-do="close">Back to the game</button></div>`,
  restart: () =>
    `<h2>Start over?</h2><p>Starting a new startup replaces ${esc(g.sim.s.name)} for good.</p><div class="foot"><button class="quiet" data-do="${g.started ? 'close' : 'back'}">Keep ${esc(g.sim.s.name)}</button><button class="go" data-do="new">Yes, start over</button></div>`,
  // One window with two tabs: the gear shop in town opens the second one.
  office: () => homesWindow('office'),
  shop: () => homesWindow('shop'),
  tech: () => homesWindow('tech'),
  workplace: () => homesWindow('workplace'),
  laptop: laptopWindow,
  team: () => {
    const s = g.sim.s,
      { noDesk } = g.sim,
      full = noDesk ? 'No free desk' : '',
      inTown = g.sim.workplaceInfo;
    if (s.way.id === 'solo')
      return `<h2>Team</h2><p>There is no team. There is you.</p>${ways()}${secretaryRow(g.sim)}${financeRow(g.sim)}${managerRow(g.sim)}<div class="foot"><button class="go" data-do="close">Done</button></div>`;
    return `<h2>Team</h2>${ways()}<p>${g.sim.seated.length} of ${g.sim.desks} desks taken, ${inTown ? 'in your office' : 'in your home'}. They work Monday to Saturday from ${balance.staff.fromHour}:00 to ${balance.staff.toHour}:00, and you only pay the hours they work.</p>
    ${noDesk || !inTown ? `<div class="item"><div><b>${noDesk || 'Your team works in your home'}</b><small>${g.sim.seated.length > g.sim.desks ? 'They share desks now, so they work slower' : `A home has ${g.sim.b.workplaces.homeDesks} desks for others, however big it is`}</small></div><button data-do="workplace">Offices</button></div>` : ''}
    ${s.staff.map(member).join('')}${s.staff.length ? '<div class="foot"><button class="quiet" data-do="app:work">Open the team chat</button></div>' : ''}${teamLines(s.report?.team).replace('Your team did', 'Yesterday')}
    <h3>Looking for work today</h3>${hireFor(g.sim)}${levelLine(g.sim)}${secretaryRow(g.sim)}${financeRow(g.sim)}${g.sim.manager ? '' : managerRow(g.sim)}${lookingForWork(full)}<div class="foot"><button class="go" data-do="close">Done</button></div>`;
  },
  report: () => morningWindow(productLines(g.sim.s.report.products) + teamLines(g.sim.s.report.team)),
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
