// The phone in the founder's pocket: a home screen with apps. This file only makes the pictures; main.js handles the taps.
import { WEEK, money } from '../sim.js';
import { CUSTOMERS, CIRCLES, INVESTORS, SOCIAL } from '../story.js';
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  num = n => Math.floor(n).toLocaleString('en');
const two = n => String(Math.floor(n)).padStart(2, '0'),
  clock = m => `${two(m / 60)}:${two(m % 60)}`;
const svg = d =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const APPS = {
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
  shop: ['Shop', '#e89a12', '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>'],
  team: ['Team', '#13807b', '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>'],
  office: [
    'Office',
    '#5b6b74',
    '<path d="M4 21V5l9-2v18M13 9h7v12M2 21h20M7.500 8.500h2M7.500 12.500h2M7.500 16.500h2M16 13h1M16 17h1"/>',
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
  social: [
    'Social',
    '#d6336c',
    '<path d="M12 20S3.500 14.500 3.500 8.800A4.600 4.600 0 0 1 12 6.300a4.600 4.600 0 0 1 8.500 2.500C20.500 14.500 12 20 12 20z"/>',
  ],
  town: ['Map', '#13807b', '<path d="M9 4L3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>'],
};
const GRID = ['first', 'startup', 'bank', 'school', 'shop', 'team', 'office', 'help'],
  DOCK = ['contacts', 'messages', 'social', 'town'];
export const OUTSIDE = ['shop', 'team', 'office', 'help', 'town']; // these open as their own window
const FACES = ['#e8492f', '#13807b', '#3b62c4', '#8a4fbf', '#e89a12', '#1f9d55', '#d6336c'];
const face = name =>
  `<span class="face" style="background:${FACES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 7]}">${esc(name.replace(/^(Ma|Mr|Madame|Tantine|Chef) /, '')[0])}</span>`;
const ago = (sim, t) => {
  const d = sim.day - 1 - Math.floor(t / 1440);
  return d < 1 ? clock(t % 1440) : d === 1 ? 'Yesterday' : WEEK[Math.floor(t / 1440) % 7];
};
const line = (l, v, bad) => `<div class="line"><span>${l}</span><b class="${bad ? 'neg' : ''}">${v}</b></div>`;

export const newSocial = s => s.feed.filter(p => !p.seen && p.who !== 'me').length;
export function phoneView(sim, balance, ui) {
  const s = sim.s,
    unread = s.log.filter(m => !m.read).length,
    badge = { messages: unread, social: newSocial(s) };
  const icon = id => {
    const [l, c, d] = APPS[id];
    return `<button class="app" data-do="app:${id}"><span style="background:${c}">${svg(d)}${badge[id] ? `<em>${badge[id]}</em>` : ''}</span>${DOCK.includes(id) ? `<i class="sr">${l}</i>` : l}</button>`;
  };
  const bat = Math.max(8, Math.round(100 - ((sim.minuteOfDay - 420 + 1440) % 1440) / 11));
  const status = `<div class="status"><b>${clock(sim.minuteOfDay)}</b><span><svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-hidden="true"><rect y="8" width="3" height="4"/><rect x="5" y="5" width="3" height="7"/><rect x="10" y="2.500" width="3" height="9.500"/><rect x="15" width="3" height="12" opacity=".35"/></svg>${bat}%<u class="bat"><i style="width:${bat}%"></i></u></span></div>`;
  const APP = {
    messages: () => {
      if (ui.person) {
        const log = s.log.filter(m => m.who === ui.person);
        log.forEach(m => (m.read = 1));
        return [
          sim.nameOf(ui.person),
          `<div class="chat">${log.map(m => `<p>${esc(m.text)}<small>${ago(sim, m.t)}</small></p>`).join('')}</div>`,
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
            return `<button class="thread${n ? ' new' : ''}" data-do="chat:${esc(m.who)}">${face(name)}<span><b>${esc(name)}</b><small>${esc(m.text)}</small></span><span class="when">${ago(sim, m.t)}${n ? `<em>${n}</em>` : ''}</span></button>`;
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
      const call =
          c.id === 'mum' || c.id === 'dad'
            ? 'home'
            : INVESTORS[c.id] || c.id === 'school' || c.id === 'teacher'
              ? ''
              : 'call',
        w = call && sim.why(call, 'me'),
        iw = c.circle && sim.whyInvite(c.circle),
        has = s.log.some(m => m.who === c.id);
      return [
        '',
        `<div class="card-of">${face(c.name)}<h3>${esc(c.name)}</h3><p>${esc(CUSTOMERS[c.id]?.about || c.job)}</p></div><div class="acts">
        ${call ? `<button data-do="dial:${call}" ${w ? 'disabled' : ''}>Call<small>${esc(w || sim.note(call))}</small></button>` : ''}<button data-do="chat:${esc(c.id)}" ${has ? '' : 'disabled'}>Messages<small>${has ? 'Read them' : 'None yet'}</small></button>
        ${c.circle ? `<button data-do="invite:${c.circle}" ${iw ? 'disabled' : ''}>Ask to share<small>${esc(iw || 'With ' + CIRCLES[c.circle].name.toLowerCase())}</small></button><button data-do="find:${c.id}">Go and see<small>In town</small></button>` : ''}</div>`,
        'app:contacts',
      ];
    },
    social: () => {
      s.feed.forEach(p => (p.seen = 1));
      const done = sim.whyPost('story');
      return [
        SOCIAL.name,
        `<div class="me-row">${face(s.name)}<span><b>${esc(s.name)}</b><small>${num(s.fans)} followers</small></span></div>
        ${
          done
            ? '<p class="none">You posted today. Come back tomorrow.</p>'
            : `<div class="acts three">${Object.entries(SOCIAL.kinds)
                .map(
                  ([k, [l]]) =>
                    `<button data-do="post:${k}" ${sim.whyPost(k) ? 'disabled' : ''}>${l.replace(/^(Tell|Post) an? /, '').replace(/^\w/, c => c.toUpperCase())}<small>${sim.whyPost(k) || (s.lastPost === k ? 'Same as last time' : 'Post it')}</small></button>`,
                )
                .join('')}</div>`
        }
        ${s.feed
          .map((p, i) => {
            const name = p.who === 'me' ? s.name : p.who;
            return `<article>${face(name)}<div><b>${esc(name)}</b> <small>${ago(sim, p.t)}</small><p>${esc(p.text)}</p><button class="like${p.liked ? ' on' : ''}" data-do="like:${i}" aria-pressed="${!!p.liked}" aria-label="Like">${svg(APPS.social[2])}${num(p.likes + (p.liked ? 1 : 0))}</button></div></article>`;
          })
          .reverse()
          .join('')}`,
      ];
    },
    first: () => [
      'First 100',
      `<div class="ring" style="--p:${Math.min(100, s.users)}"><b>${num(Math.min(100, s.users))}</b><small>of 100</small></div><p class="none">${s.hundred ? 'You did it. Your first 100 people know you by name.' : s.spread ? 'Strangers are coming too. Keep going to 100.' : `At ${balance.circles.spreadAt}, strangers start to come by themselves.`}</p>
      ${Object.entries(CIRCLES)
        .map(([id, c]) => {
          const n = s.people[id] || 0,
            w = sim.whyInvite(id);
          return `<div class="group"><span><b>${c.name}</b><small>${n} of ${c.size}, through ${esc(CUSTOMERS[c.lead].name)}</small><div class="bar"><i style="width:${(n / c.size) * 100}%"></i></div></span><button data-do="invite:${id}" ${w ? 'disabled' : ''}>${esc(w || 'Ask')}</button></div>`;
        })
        .join('')}`,
    ],
    startup: () => [
      s.name,
      `<p class="none">${sim.idea ? esc(sim.idea.name) : 'No idea chosen yet. Do more in town, then sit at your desk.'}</p>${line('Product', sim.launched ? `Level ${s.level}, ${sim.levelInfo.name}` : 'Not ready')}${line('Building points', num(s.points) + (sim.nextLevel ? ` of ${num(sim.nextLevel.pointsToReach)}` : ''))}${line('Users', num(s.users))}${line('Sales', num(s.sales))}${line('Hype', num(s.hype))}${line('Bugs', num(s.bugs), s.bugs > 10)}${line('You own', Math.round(s.own) + '%')}${line('Team', s.staff.length ? s.staff.map(p => esc(p.name)).join(', ') : 'Only you')}`,
    ],
    bank: () => {
      const c = sim.dailyCosts,
        inc = sim.dailyIncome,
        h = s.history.slice(-14).map(x => x[0]),
        top = Math.max(1, ...h);
      return [
        'Money',
        `<div class="balance"><small>You have</small><b class="${s.cash < 0 ? 'neg' : ''}">${money(s.cash)}</b></div>${h.length > 1 ? `<div class="hist" role="img" aria-label="Your money over the last ${h.length} days">${h.map(v => `<i style="height:${Math.max(3, (v / top) * 100)}%"></i>`).join('')}</div>` : ''}${line('Income a day', money(inc))}${line('Rent a day', sim.dadPaysRent ? 'Dad pays' : money(c.rent))}${line('Team pay a day', money(c.pay))}${line('Servers a day', money(c.servers))}${s.school && !s.school.paid ? line('School fees', s.school.late ? 'Late: ' + money(sim.feesNow) : `${money(sim.feesNow)} by Friday`, s.school.late) : ''}<p class="none">${inc >= c.total ? '' : `This lasts about ${Math.max(0, Math.floor(s.cash / (c.total - inc)))} days.`}</p>`,
      ];
    },
    school: () => {
      const c = s.school;
      return [
        'School',
        !c
          ? '<p class="none">This save is from before school was added.</p>'
          : `<div class="ring" style="--p:${c.grade * 5}"><b>${c.grade.toFixed(1)}</b><small>out of 20</small></div><p class="none">${c.grade >= balance.school.passGrade ? 'You are passing.' : `You need ${balance.school.passGrade} to pass.`}</p>${line('Class today', s.today.class ? 'Done' : sim.weekday > 4 ? 'Weekend' : 'Not yet')}${line('Studied today', s.today.study || s.today.lesson ? 'Yes' : 'Not yet')}${line('Fees', c.paid ? 'Paid' : money(sim.feesNow), !c.paid && c.late)}${line("Dad's trust", Math.round(c.trust) + '%', c.trust < 25)}${line('Letters to your parents', c.notices || 0, c.notices)}`,
      ];
    },
  };
  let inner;
  if (!ui.app)
    inner = `<div class="home"><div class="bigclock"><b>${clock(sim.minuteOfDay)}</b><small>${WEEK[sim.weekday]}, day ${sim.day}</small></div><div class="grid">${GRID.map(icon).join('')}</div><div class="dock">${DOCK.map(icon).join('')}</div></div>`;
  else {
    const [title, body, back] = APP[ui.app]();
    inner = `<div class="inapp"><header><button data-do="${back || 'home'}" aria-label="Back">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${esc(title)}</h2></header><div class="screen">${body}</div></div>`;
  }
  return `<div class="handset${ui.app ? '' : ' at-home'}">${status}${inner}<button class="homebar" data-do="${ui.app ? 'home' : 'close'}" aria-label="${ui.app ? 'Home screen' : 'Put the phone away'}"><i></i></button></div>`;
}
