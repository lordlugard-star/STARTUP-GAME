// The phone in the founder's pocket: a home screen with apps. This file only makes the pictures; main.js handles the taps.
import { WEEK, money } from '../sim.js';
import { CUSTOMERS, CIRCLES, INVESTORS } from '../story.js';
import { esc, num, svg, face, clock, line, when } from './parts.js';
import { productBar } from './products.js';
import { bookLines } from './book.js';
import { registerPage } from './classroom.js';
import { schoolPage } from './school.js';
import { jobsPage } from './jobs.js';
import { shopPage } from './shop.js';
import { socialPage, newSocial } from './social.js';
import { callPage, ringPage } from './call.js';
import { teamPage, unreadTeam } from './teamchat.js';
import { alertsPage } from './alerts.js';
import { calendarPage } from './calendar.js';
import { storyPage } from './story.js';
import { frontierPage } from './frontier.js';
import { musicPage } from './music.js';
import { dashboardNews } from './dashboard.js';
import { poolPage } from './pool-app.js';
import { financePage, secretaryPage } from './secretary.js';
import { fundingPage } from './raising.js';
import { reportsPage } from './reports.js';
import { adsPage, trafficPage } from './ads.js';

const APPS = {
  calendar: [
    'Calendar',
    '#13807b',
    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3"/>',
  ],
  alerts: ['Notifications', '#c23b3b', '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'],
  first: [
    'First 100',
    '#8a4fbf',
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.800 3.500 5.500"/>',
  ],
  startup: [
    'My startup',
    '#e8492f',
    '<path d="M12 3c4 2 5.500 6 5 11l-5 3-5-3C6.500 9 8 5 12 3zM7 14l-3 4 4-1M17 14l3 4-4-1M12 17v4"/><circle cx="12" cy="9.500" r="1.500"/>',
  ],
  bank: [
    'Money',
    '#1f9d55',
    '<rect x="2.500" y="6" width="19" height="13" rx="2.500"/><path d="M2.500 10h19M16 15h2"/>',
  ],
  school: [
    'School',
    '#3b62c4',
    '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3.500 2.500 8.500 2.500 12 0v-5.500M22 9v6"/>',
  ],
  jobs: [
    'Jobs',
    '#b5562a',
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/><circle cx="16.5" cy="15.5" r="2"/>',
  ],
  story: [
    'My story',
    '#7a3b8f',
    '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .500 9 2 2-1.500 5-2 9-2V4c-4 0-7 .500-9 2zM12 6v14"/>',
  ],
  frontier: [
    'Frontier',
    '#1b1140',
    '<path d="M3 19c4-9 14-9 18 0M12 3v5M5 6l3 4M19 6l-3 4"/><circle cx="12" cy="16" r="1.5"/>',
  ],
  shop: ['Shop', '#1f7a4d', '<path d="M5 8h14l1 13H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>'],
  ads: ['Ads', '#d6336c', '<path d="M3 10v4h4l9 5V5l-9 5zM7 14l1.500 6h3L10 15.700M19 9.500a4 4 0 0 1 0 5"/>'],
  funding: ['Funding', '#8a5a00', '<path d="M3 20h18M5 20v-8M10 20v-8M14 20v-8M19 20v-8M3 9l9-5 9 5zM12 7v.01"/>'],
  reports: ['Revenue', '#0f6b8a', '<path d="M4 4v16h16M8 16v-4M12 16V9M16 16V6"/>'],
  team: ['Team', '#13807b', '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>'],
  work: ['Team chat', '#5a2a6b', '<path d="M9 3L7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/>'],
  secretary: [
    'Secretary',
    '#0f5f5a',
    '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5.500A1.500 1.500 0 0 1 4 17.500zM20 13h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500zM18 19c0 1.700-2 2.500-5 2.500"/>',
  ],
  finance: [
    'Finance',
    '#2f5d3a',
    '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/>',
  ],
  office: ['Homes', '#5b6b74', '<path d="M3 11.500L12 4l9 7.500M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>'],
  pool: [
    '8 Ball',
    '#15181b',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="1.8"/><circle cx="12" cy="13.900" r="2.100"/>',
  ],
  music: [
    'Music',
    '#c2410c',
    '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  ],
  help: [
    'Settings',
    '#2a2f3a',
    '<circle cx="12" cy="12" r="3.500"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
  ],
  contacts: [
    'Contacts',
    '#1f9d55',
    '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3z"/>',
  ],
  messages: [
    'Messages',
    '#3b62c4',
    '<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v10A1.500 1.500 0 0 1 20 17H9l-5 4v-4a1.500 1.500 0 0 1-1.500-1.500v-10A1.500 1.500 0 0 1 4 4z"/>',
  ],
  social: ['Social', '#000', '<path d="M4 19L19 4M8 4c6 0 12 6 12 15M4 8c5 0 12 5 12 11"/>'],
  town: ['Map', '#13807b', '<path d="M9 4L3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>'],
};
// The home screen: each group has a name, so that you know where to look.
const GROUPS = {
    Social: ['social', 'messages', 'contacts', 'alerts'],
    Startup: ['startup', 'first', 'reports', 'ads', 'team', 'work', 'secretary', 'finance', 'funding'],
    Tech: ['shop', 'frontier'],
    School: ['school', 'calendar'],
    Life: ['bank', 'office', 'jobs', 'story', 'pool'],
  },
  DOCK = ['town', 'music', 'help'];
// These apps open as their own window: app name, then window name.
export const OUTSIDE = { startup: 'dash', team: 'team', office: 'office', help: 'help', town: 'town' };
const LATER = ['frontier']; // this comes after the first night, see frontier.js
export function phoneView(sim, balance, ui) {
  const s = sim.s,
    unread = sim.unreadForYou,
    badge = {
      alerts: sim.openAlerts.length,
      frontier: sim.openAlerts.filter(a => a.kind === 'frontier').length,
      messages: unread,
      social: newSocial(sim),
      startup: dashboardNews(sim),
      shop: s.machines.faults.length,
      funding: sim.raiseWaits,
      secretary: sim.secretary ? s.sec.new : 0,
      finance: sim.finance ? s.fin.new : 0,
      work: unreadTeam(s) || (s.issue ? 1 : 0),
      school: s.school ? sim.gaps.length : 0,
    };
  const icon = id => {
    const [l, c, d] = APPS[id];
    return `<button class="app" data-do="app:${id}"><span style="background:${c}">${svg(d)}${sim.newApp(id) ? '<em class="fresh">New</em>' : badge[id] ? `<em>${badge[id]}</em>` : ''}</span>${l}</button>`;
  };
  const bat = Math.max(8, Math.round(100 - ((sim.minuteOfDay - 420 + 1440) % 1440) / 11));
  const status = `<div class="status"><b>${clock(sim.minuteOfDay)}</b><span><svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-hidden="true"><rect y="8" width="3" height="4"/><rect x="5" y="5" width="3" height="7"/><rect x="10" y="2.500" width="3" height="9.500"/><rect x="15" width="3" height="12" opacity=".35"/></svg>${bat}%<u class="bat"><i style="width:${bat}%"></i></u></span></div>`;
  const APP = {
    alerts: () => alertsPage(sim),
    calendar: () => calendarPage(sim),
    messages: () => {
      if (ui.person) {
        const log = s.log.filter(m => m.who === ui.person);
        sim.sawPage(`chat:${ui.person}`);
        return [
          sim.nameOf(ui.person),
          `<div class="chat">${log.map(m => `<p class="${m.me ? 'me' : ''}">${esc(m.text)}<small>${when(sim, m.t)}</small></p>`).join('')}</div>`,
          'app:messages',
        ];
      }
      const last = new Map();
      for (const m of s.log) {
        last.delete(m.who);
        last.set(m.who, m);
      }
      return [
        'Messages',
        [...last.values()]
          .reverse()
          .map(m => {
            const n = s.log.filter(x => x.who === m.who && !x.read).length,
              name = sim.nameOf(m.who);
            return `<button class="thread${n ? ' new' : ''}" data-do="chat:${esc(m.who)}">${face(name)}<span><b>${esc(name)}</b><small>${esc(m.text)}</small></span><span class="when">${when(sim, m.t)}${n ? `<em>${n}</em>` : ''}</span></button>`;
          })
          .join('') || '<p class="none">No messages yet. They come from home, school and the people you sell to.</p>',
      ];
    },
    contacts: () => {
      const all = sim.contacts,
        c = all.find(c => c.id === ui.person);
      if (!c)
        return [
          'Contacts',
          all
            .map(
              c =>
                `<button class="thread" data-do="person:${esc(c.id)}">${face(c.name)}<span><b>${esc(c.name)}</b><small>${esc(c.job)}</small></span></button>`,
            )
            .join(''),
        ];
      const parent = c.id === 'mum' || c.id === 'dad',
        call = parent ? 'home' : INVESTORS[c.id] || c.id === 'school' || c.id === 'teacher' ? '' : 'call',
        w = call && sim.why(call, parent ? c.id : 'me'),
        iw = c.circle && sim.whyInvite(c.circle),
        has = s.log.some(m => m.who === c.id);
      return [
        '',
        `<div class="card-of">${face(c.name)}<h3>${esc(c.name)}</h3><p>${esc(CUSTOMERS[c.id]?.about || c.job)}</p></div><div class="acts">
        ${call ? `<button data-do="dial:${call},${parent ? c.id : 'me'}" ${w ? 'disabled' : ''}>Call<small>${esc(w || (parent ? 'Talk about anything' : sim.note(call)))}</small></button>` : ''}<button data-do="chat:${esc(c.id)}" ${has ? '' : 'disabled'}>Messages<small>${has ? 'Read them' : 'None yet'}</small></button>
        ${c.circle ? `<button data-do="invite:${c.circle}" ${iw ? 'disabled' : ''}>Ask to share<small>${esc(iw || 'With ' + CIRCLES[c.circle].name.toLowerCase())}</small></button><button data-do="find:${c.id}">Go and see<small>In town</small></button>` : ''}</div>`,
        'app:contacts',
      ];
    },
    social: () => socialPage(sim, ui.person),
    shop: () => shopPage(sim),
    jobs: () => jobsPage(sim, ui.person),
    school: () => schoolPage(sim, ui.person),
    register: () => registerPage(sim),
    call: () => callPage(sim),
    ring: () => ringPage(sim),
    first: () => [
      'First 100',
      `${productBar(sim)}<div class="ring" style="--p:${Math.min(100, s.users)}"><b>${num(Math.min(100, s.users))}</b><small>of 100</small></div><p class="none">${s.hundred ? 'You did it. Your first 100 people know you by name.' : s.spread ? 'Strangers are coming too. Keep going to 100.' : `At ${balance.circles.spreadAt}, strangers start to come by themselves.`}</p>
      ${Object.entries(CIRCLES)
        .map(([id, c]) => {
          const n = s.people[id] || 0,
            w = sim.whyInvite(id);
          return `<div class="group"><span><b>${c.name}</b><small>${n} of ${c.size}, through ${esc(CUSTOMERS[c.lead].name)}</small><div class="bar"><i style="width:${(n / c.size) * 100}%"></i></div></span><button data-do="invite:${id}" ${w ? 'disabled' : ''}>${esc(w || 'Ask')}</button></div>`;
        })
        .join('')}`,
    ],
    story: () => storyPage(sim),
    frontier: () => frontierPage(sim, ui.person),
    work: () => teamPage(sim, ui.person),
    secretary: () => secretaryPage(sim),
    finance: () => financePage(sim),
    ads: () => adsPage(sim, ui.person),
    traffic: () => trafficPage(sim),
    funding: () => fundingPage(sim, ui.person),
    reports: () => reportsPage(sim, ui.person),
    pool: () => poolPage(sim),
    music: () => musicPage(),
    bank: () => {
      const c = sim.dailyCosts,
        inc = sim.allIncome,
        owed = sim.total(() => sim.owed),
        h = s.history.slice(-14).map(x => x[0]),
        top = Math.max(1, ...h);
      return [
        'Money',
        // First what happened to your money, then what comes next.
        `<div class="balance"><small>You have</small><b class="${s.cash < 0 ? 'neg' : ''}">${money(s.cash)}</b></div>${h.length > 1 ? `<div class="hist" role="img" aria-label="Your money over the last ${h.length} days">${h.map(v => `<i style="height:${Math.max(3, (v / top) * 100)}%"></i>`).join('')}</div>` : ''}<h2>Since this morning</h2>${s.book.lines.length ? bookLines(sim.bookNow) : '<p class="none">Nothing yet.</p>'}${s.report?.book ? `<h2>The day before</h2>${bookLines(s.report.book)}` : ''}<h2>Every day</h2>${line(`${num(sim.total(() => sim.paying))} people pay you, a day`, money(inc))}${owed ? line('Customers owe you', money(owed), true) : ''}${line('Rent a day', sim.dadPaysRent ? 'Dad pays' : money(c.rent))}${sim.job ? line('Your job, each shift', money(sim.job.pay)) : ''}${line('Team pay a day', money(c.pay))}${line('Servers a day', money(c.servers))}${s.machines.last ? line('Your machines, last night', money(s.machines.last.earned - s.machines.last.light), s.machines.last.earned < s.machines.last.light) : ''}${s.own < 100 ? line('Your part of the company', s.own + '%') : ''}${s.school && !s.school.paid ? line('School fees', s.school.late ? 'Late: ' + money(sim.feesNow) : `${money(sim.feesNow)} by Friday`, s.school.late) : ''}<p class="none">${inc >= c.total ? '' : `This lasts about ${Math.max(0, Math.floor(s.cash / (c.total - inc)))} days.`}</p>`,
      ];
    },
  };
  let inner;
  if (!ui.app)
    inner = `<div class="home"><div class="bigclock"><b>${clock(sim.minuteOfDay)}</b><small>${WEEK[sim.weekday]}, day ${sim.day}</small></div><div class="groups">${Object.entries(
      GROUPS,
    )
      .map(([name, ids]) => [name, ids.filter(id => sim.hasApp(id) && (s.lab.began || !LATER.includes(id)))])
      .filter(([, ids]) => ids.length)
      .map(
        ([name, ids]) =>
          `<section class="apps${ids.length < 3 ? ' half' : ids.length > 4 ? ' five' : ''}"><h3>${name}</h3>${ids.map(icon).join('')}</section>`,
      )
      .join('')}</div><div class="dock">${DOCK.map(icon).join('')}</div></div>`;
  else {
    const page = APP[ui.app](),
      [title, body, back] = Array.isArray(page) ? page : [page.title, page.body, page.back],
      talking = ui.app === 'call' || ui.app === 'ring'; // no way back to the other apps during a call
    inner = `<div class="inapp app-${ui.app}"><header>${talking ? '' : `<button data-do="goback:${back || ''}" aria-label="Back">${svg('<path d="M15 5l-7 7 7 7"/>')}</button>`}<h2>${esc(title)}</h2></header>${page.top === undefined ? '' : `<div class="page-top">${page.top}</div>`}<div class="screen"${page.end ? ' data-end' : ''}>${body}</div>${page.foot === undefined ? '' : `<div class="page-foot">${page.foot}</div>`}</div>`;
  }
  return `<div class="handset${ui.app ? '' : ' at-home'}">${status}${inner}<button class="homebar" data-do="${{ call: 'hangup', ring: 'nocall' }[ui.app] || (ui.app ? 'home' : 'close')}" aria-label="${ui.app ? 'Home screen' : 'Put the phone away'}"><i></i></button></div>`;
}
