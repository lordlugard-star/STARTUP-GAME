// Your saves: the online save of the owner (server/online.js), and the game as a file.
// Everybody else plays without a login, and their game stays in the browser.
import { g, store, load, isGame, KEY } from './state.js';
import { esc, ago } from './parts.js';

const ONLINE = 'garage-to-glory-online', // on: logged in. rev, at, t, saved: the last game that this device and the server both had
  EVERY = 60, // seconds between two saves on the server
  SOON = 15, // also after this many, when a lot of time went by in the game
  LITTLE = 20; // minutes in the game that may be lost without a question
const WHY = {
  nopassword: 'The online save is not ready yet: there is no password in Cloudflare.',
  short: 'The password in Cloudflare is too short. It needs 12 characters or more.',
  often: 'Too many wrong passwords. Try again in an hour.',
  wrong: 'That is not the password.',
  login: 'Log in again to save online.',
  big: 'Your game is too big for the online save.',
};
const NOT_THERE = 'The online save does not answer. Check your internet.';

let busy = false,
  tried = 0, // when this device last sent the game
  note = '', // what went wrong the last time
  other = null, // the online game, while you choose between two
  file = null; // the game from a file, before you say yes

const link = () => store.get(ONLINE) || {},
  keep = x => store.set(ONLINE, { ...link(), ...x }),
  about = s => `<b>${esc(s.name)}</b><small>Day ${Math.floor(s.t / 1440) + 1}. Played ${ago(s.savedAt)}</small>`;

async function ask(path, options) {
  let r;
  try {
    r = await fetch('/api/' + path, { ...options, signal: AbortSignal.timeout(20000) });
  } catch {
    return { status: 0, why: NOT_THERE };
  }
  const x = await r.json().catch(() => null);
  if (!x) return { status: 0, why: NOT_THERE }; // something else answers here, such as a copy of the game without a server
  if (r.status === 401 && x.why === 'login') store.del(ONLINE);
  return { ...x, status: r.status, why: r.ok ? '' : WHY[x.why] || NOT_THERE };
}

// Nothing may come between you and a window that is open, or the opening scene.
const free = () => !g.modalOpen || ['title', 'saves'].includes(g.modalOpen);
const redraw = () =>
  ['saves', 'title'].includes(g.modalOpen) && !document.querySelector('#pw')?.value && g.open(g.modalOpen);

function use(save, words) {
  if (!store.set(KEY, save)) return g.toast('This browser has no space for the game. Nothing was changed.', 8000);
  g.newGame(load());
  g.toast(words, 6000);
  return true;
}
const useOnline = (game, rev, at) =>
  use(game, 'This is your game from the online save') && keep({ rev, at, t: game.t, saved: game.savedAt });
// The server has a game that this device does not know. Without anything new here, that one simply goes on.
function meet({ rev, at, game }) {
  let there = null;
  try {
    there = JSON.parse(game);
  } catch {}
  const here = load() && (g.started ? g.sim.s : load()), // the save can be some seconds old
    { rev: known, t } = link();
  if (!isGame(there)) {
    note = 'The online save cannot be opened by this version of the game. Nothing was changed.';
    return;
  }
  if (!free()) return; // it comes again with the next save
  if (here && !(known && Math.abs(here.t - t) <= LITTLE)) {
    other = { rev, at, game: there };
    g.save();
    g.open('twogames');
    return;
  }
  useOnline(there, rev, at);
}

// Brings this device and the server together. now: do not wait for the next minute.
export async function sync(now) {
  const { on, rev = 0, t, saved } = link(),
    here = load(),
    waited = (Date.now() - tried) / 1000;
  if (!on || busy || g.sim.s.bust) return;
  if (other) return !g.modalOpen && g.open('twogames'); // you closed the question
  if (rev && here?.savedAt === saved) return; // nothing new. Sending it again would look like news to the other device
  if (!now && waited < (here && Math.abs(here.t - t) > LITTLE ? SOON : EVERY)) return;
  busy = true;
  tried = Date.now();
  const body = new Blob([store.raw(KEY) || '']),
    keepalive = document.hidden && body.size < 60000; // goes on when the page closes. Browsers allow that up to 64 KB
  const r = here ? await ask(`save?rev=${rev}`, { method: 'PUT', body, keepalive }) : await ask(`save?rev=${rev}`);
  busy = false;
  if (!link().on && r.status !== 401) return; // you logged out in the meantime
  note = r.status === 409 ? '' : r.why;
  if (r.status === 200 && here) keep({ rev: r.rev, at: r.at, t: here.t, saved: here.savedAt });
  else if (r.game) meet(r);
  else if (r.status === 401) g.toast(WHY.login, 8000);
}
// Before you play on, look if another device went further.
async function lookOnline() {
  const { on, rev = 0 } = link();
  if (!on || busy || other) return;
  busy = true;
  const r = await ask(`save?rev=${rev}`);
  busy = false;
  if (r.game && link().on) meet(r);
  else if (r.status === 401) g.toast(WHY.login, 8000);
}
export function startOnline() {
  lookOnline();
  document.addEventListener('visibilitychange', () => (document.hidden ? sync(true) : lookOnline()));
}

/* ---- the windows ---- */
const online = () => {
  const { on, at } = link();
  return on
    ? `<p>You are logged in on this device. The game saves online every minute while you play.</p><p role="status"><b>${at ? `Last saved online ${ago(at)}` : 'Not saved online yet'}</b></p>${note ? `<p class="warn">${note}</p>` : ''}<div class="foot"><button class="quiet" data-do="logout">Log out</button><button class="quiet" data-do="savenow">Save online now</button></div>`
    : `<p>For now only the owner of this game can save online. Everybody else is saved in this browser, without a login.</p>${note ? `<p class="warn" role="alert">${note}</p>` : ''}<form><label for="pw">Owner password</label><input type="password" id="pw" maxlength="200" autocomplete="current-password"><div class="foot"><button class="quiet" data-do="login">Log in</button></div></form>`;
};
export const onlineWindows = {
  saves: () => {
    const here = load();
    return `<h2>Your saves</h2><h3>Online save</h3>${online()}
      <h3>Your game as a file</h3><p>Keep a copy somewhere safe, or take it to another device.</p><div class="foot"><button class="quiet" data-do="download" ${here ? '' : 'disabled'}>Download my game</button><button class="quiet" data-do="pickfile">Load a file</button><input type="file" id="savefile" accept=".json,application/json" hidden></div>
      <div class="foot"><button class="go" data-do="saved">${g.started ? 'Back to the game' : 'Done'}</button></div>`;
  },
  // Both devices went on by themselves.
  twogames: () =>
    `<h2>Two different games</h2><p>This device and the online save do not have the same game. Which one do you want to keep? The other one is gone after that.</p>
      <div class="item"><div><small>On this device</small>${about(load())}</div><button class="quiet" data-do="keephere">Keep this one</button></div>
      <div class="item"><div><small>Online</small>${about(other.game)}</div><button class="quiet" data-do="keeponline">Keep this one</button></div>
      <div class="foot"><button class="quiet" data-do="download">Download the one on this device first</button></div>`,
  loadfile: () =>
    `<h2>Load this game?</h2><div class="item"><div>${about(file)}</div></div>${load() ? `<p>It takes the place of this one, for good:</p><div class="item"><div>${about(load())}</div></div>` : ''}<div class="foot"><button class="quiet" data-do="saves">No, go back</button><button class="go" data-do="loadit">Yes, load it</button></div>`,
};
export const onlineStarts = {
  saves() {
    const input = document.getElementById('savefile');
    input.onchange = async () => {
      try {
        file = JSON.parse(await input.files[0].text());
      } catch {
        file = null;
      }
      if (isGame(file)) g.open('loadfile');
      else g.toast('This file is not a saved game.', 6000);
    };
  },
};
export const onlineClicks = {
  saves() {
    g.save(); // so that the file and the times are from this moment
    g.open('saves');
  },
  saved() {
    g.started ? g.close() : g.open('title');
  },
  async login() {
    const input = document.getElementById('pw'),
      password = input.value.trim();
    if (!password || busy) return;
    busy = true;
    const r = await ask('login', { method: 'POST', body: password });
    busy = false;
    note = r.why;
    if (r.status === 200) {
      store.set(ONLINE, { on: true });
      await sync(true);
    }
    input.value = '';
    redraw();
  },
  async logout() {
    store.del(ONLINE);
    note = '';
    g.open('saves');
    await ask('logout', { method: 'POST' });
  },
  async savenow() {
    g.save();
    await sync(true);
    redraw();
  },
  keephere() {
    keep({ rev: other.rev, at: other.at, saved: 0 });
    other = null;
    g.started ? g.close() : g.open('title');
    sync(true);
  },
  keeponline() {
    const { rev, at, game } = other;
    other = null;
    if (!useOnline(game, rev, at)) g.open('title');
  },
  download() {
    g.save();
    const a = document.createElement('a'),
      s = load();
    a.href = URL.createObjectURL(new Blob([store.raw(KEY)], { type: 'application/json' }));
    a.download = `issa-startup-day-${Math.floor(s.t / 1440) + 1}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
  pickfile() {
    document.getElementById('savefile').click();
  },
  loadit() {
    use({ ...file, savedAt: Date.now() }, 'Your game is loaded');
    file = null;
    sync(true);
  },
};
