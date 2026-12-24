// The Story app on your phone: the chapters, what you chose, and how it ended.
import { CHAPTERS } from '../chapters.js';
import { esc } from './parts.js';

// Your signature under a paper, or nothing.
export const signature = (sign = []) =>
  sign.length
    ? `<svg class="signed" viewBox="0 0 100 34" role="img" aria-label="Your signature">${sign.map(s => `<polyline points="${s.map(([x, y]) => `${x * 100},${y * 34}`).join(' ')}"/>`).join('')}</svg>`
    : '';
export const endingView = e =>
  `<h2>${esc(e.title)}</h2><p>${esc(e.last)}</p>${e.lines.map(([who, text]) => `<p class="ends"><b>${esc(who)}</b> ${esc(text)}</p>`).join('')}${signature(e.sign)}`;

export function storyPage(sim) {
  const t = sim.s.story,
    ai = sim.s.offers.end ? endingView(sim.s.offers.end) : '';
  if (!sim.s.school)
    return [
      'My story',
      ai + '<p class="none">This save is from before the story was added. Start a new game to play it.</p>',
    ];
  const chapters = CHAPTERS.slice(0, t.chapter + 1).map((C, i) => {
    const now = i === t.chapter,
      chose = t.log.filter(x => x.chapter === i),
      waits = now && sim.chapterWaits,
      next = !now ? '' : waits || (t.begun ? sim.ofStory(C.hook) : 'It starts tomorrow morning.');
    return `<section class="chapter${now ? ' now' : ''}"><small>Chapter ${i + 1}</small><h3>${now && !t.begun ? 'Not started yet' : esc(C.title)}</h3>${now && !t.begun ? '' : `<p>${esc(C.line)}</p>`}${chose.map(x => `<p class="chose"><b>${esc(x.who)}</b> You: ${esc(x.label.replace(/^"|"$/g, ''))}</p>`).join('')}${next ? `<p class="hook">${waits ? 'To go on: ' : ''}${esc(next)}</p>` : ''}</section>`;
  });
  return ['My story', ai + (t.end ? endingView(t.end) : '') + chapters.reverse().join('')];
}
