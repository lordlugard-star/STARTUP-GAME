// What the screen files share: the game being played, and the saves in this browser.
export const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  // The text as it is stored, also when it can no longer be read. null: there is nothing.
  raw(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  // Gives something another name. It is never in both places, so it also works when the browser has no space left.
  move(from, to) {
    const text = store.raw(from);
    if (text === null) return;
    store.del(from);
    try {
      localStorage.setItem(to, text);
    } catch {
      try {
        localStorage.setItem(from, text);
      } catch {}
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

export const KEY = 'garage-to-glory-save', // the old name of the game, kept so that saves are not lost
  BROKEN = KEY + '-broken',
  SET = 'garage-to-glory-settings-2';
export const balance = await (await fetch('balance.json')).json();

export const g = {
  sim: null, // the rules, see sim.js
  world: null, // the 3D side, see world.js
  settings: { low: null, sound: true, music: true, track: 'auto', ...store.get(SET) },
  started: false, // false on the opening screens
  modalOpen: null, // the name of the open window, see windows.js
  ui: { app: '', person: '' }, // where you are on the phone
  trail: [], // the pages before this one, for the Back button: { app, person, y: how far down you were }
  dark: false, // the light is gone, on the opening screens
  course: '', // the course you are choosing now
  extra: [], // and the subjects you add to it
  toClass: false, // go to class once you have chosen
  pivotTo: '', // the idea you may change to
  ready: null, // the big project that was just finished
  mini: null, // the small game being played
  waiting: false, // the short silence before a surprise shows its result
  saveOk: true,
  lostSave: false, // true when the save could not be opened, see setAside
};

export const isGame = s => (s?.v === 1 || s?.v === 2) && s.needs && Array.isArray(s.queue) && balance.offices[s.office];
export function load() {
  const s = store.get(KEY);
  return isGame(s) ? s : null;
}
// A save that cannot be opened is moved to another name, so that a new game does not write over it.
export function setAside() {
  store.move(KEY, BROKEN);
  g.lostSave = true;
}
// A newer version of the game may open it again. So as long as there is no other game, it gets another try at every start.
export function takeBack() {
  if (store.raw(KEY) === null) store.move(BROKEN, KEY);
}
