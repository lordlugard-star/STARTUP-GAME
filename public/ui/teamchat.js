// The team's group chat on your phone. People write by themselves; you answer with the buttons at the bottom.
import { SAY } from '../teamwork.js';
import { g } from './state.js';
import { esc, face, when } from './parts.js';

export const unreadTeam = s => s.chat.filter(m => !m.read).length;

export function teamChat(sim) {
  const s = sim.s,
    issue = sim.issueInfo;
  s.chat.forEach(m => (m.read = 1));
  const lines = s.chat.map((m, i) => {
    const same = i && s.chat[i - 1].who === m.who && m.who;
    if (!m.who) return `<p class="note">${esc(m.text)}</p>`;
    return `<div class="msg${m.who === 'me' ? ' me' : ''}">${same || m.who === 'me' ? '' : face(m.name)}<div>${same ? '' : `<b>${m.who === 'me' ? 'You' : esc(m.name)}</b> <small>${when(sim, m.t)}</small>`}<p>${esc(m.text)}</p></div></div>`;
  });
  const foot = issue
    ? `<div class="answer"><small>They are waiting for you</small>${issue.choices.map((c, i) => `<button class="choice" data-do="answer:${i}">${esc(sim.fillIn(c.label))}${c.hint ? `<small>${esc(c.hint)}</small>` : ''}</button>`).join('')}</div>`
    : s.staff.length
      ? `<div class="answer acts">${Object.entries(SAY)
          .map(([k, x]) => {
            const why = sim.whySay(k);
            return `<button data-do="sayteam:${k}" ${why ? 'disabled' : ''}>${x.label}${why ? `<small>${why}</small>` : ''}</button>`;
          })
          .join('')}</div>`
      : '';
  return {
    title: '# team',
    body:
      lines.join('') ||
      '<p class="none">Nobody works for you yet. Hire someone from the Team app, and they will write here.</p>',
    foot,
    end: true, // open at the newest message
  };
}

const again = () => {
  g.open('phone');
  g.save();
};
export const teamChatClicks = {
  answer(i) {
    g.sim.answerIssue(+i);
    again();
  },
  sayteam(kind) {
    g.sim.sayToTeam(kind);
    again();
  },
};
