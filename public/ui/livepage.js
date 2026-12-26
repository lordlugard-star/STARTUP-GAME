// Pages of the phone on which the clock goes on while you look: the team chat, your ads, and where people come from.
import { g } from './state.js';
import { clock } from './parts.js';
import { teamPage } from './teamchat.js';
import { adsPage, trafficPage } from './ads.js';
import { fundingPage } from './raising.js';
import { socialPage } from './social.js';

const LIVE = { work: teamPage, ads: adsPage, traffic: trafficPage, social: socialPage, funding: fundingPage };
// Not while you write an ad, of Funding only while they look for investors, and of Social only the page of your manager.
export const inLivePage = () =>
  g.modalOpen === 'phone' &&
  !!LIVE[g.ui.app] &&
  !(g.ui.app === 'ads' && g.ui.person === 'new') &&
  (g.ui.app !== 'funding' || (!!g.sim.s.raise && !g.ui.person)) &&
  (g.ui.app !== 'social' || (g.ui.person === 'manager' && !!g.sim.manager));
let shown = {};
// Called a few times a second. Only what changed is drawn again, so a tap is never lost.
export function livePageTick() {
  if (!inLivePage()) return;
  const page = LIVE[g.ui.app](g.sim, g.ui.person),
    screen = document.querySelector('#modal .screen'),
    time = document.querySelector('#modal .status b'),
    now = clock(g.sim.minuteOfDay);
  if (!screen) return;
  if (shown.screen !== screen) shown = { screen, body: page.body, top: page.top, foot: page.foot };
  if (time.textContent !== now) time.textContent = now;
  // At the newest message you stay there, also when the buttons below get higher. If you scrolled up to read, nothing moves.
  const atEnd = page.end && screen.scrollHeight - screen.scrollTop - screen.clientHeight < 60;
  for (const part of ['top', 'foot'])
    if (shown[part] !== page[part]) {
      document.querySelector(`#modal .page-${part}`).innerHTML = shown[part] = page[part];
    }
  if (shown.body !== page.body) {
    screen.innerHTML = shown.body = page.body;
  }
  if (atEnd) screen.scrollTop = screen.scrollHeight;
}
