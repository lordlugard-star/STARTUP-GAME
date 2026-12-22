// The Music app on your phone: let the song follow the moment, or choose one that plays everywhere.
import { SCENES, TRACKS } from '../tracks.js';
import { svg } from './parts.js';
import { g, store, SET } from './state.js';

const NOTE = '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>';
const song = (id, name, about, color, on) =>
  `<button class="thread song${on ? ' on' : ''}" data-do="song:${id}" aria-pressed="${on}"><span class="face" style="background:${color}">${svg(NOTE)}</span><span><b>${name}</b><small>${about}</small></span></button>`;

export function musicPage() {
  const { music, track } = g.settings,
    own = music && TRACKS[track] ? track : '';
  return [
    'Music',
    `${song('auto', 'Follow the moment', 'A song for each place', '#d6336c', music && !own)}
    <h3>Or one song everywhere</h3>${Object.entries(TRACKS)
      .map(([id, t]) => song(id, t.name, t.about, t.color, own === id))
      .join('')}${song('off', 'No music', 'The other sounds stay', '#8a979e', !music)}
    <h3>What plays when it follows you</h3>${Object.values(SCENES)
      .map(s => `<p class="plays">${s.when}<b>${TRACKS[s.track].name}</b></p>`)
      .join('')}`,
  ];
}

export const musicClicks = {
  song(id) {
    g.settings.music = id !== 'off';
    if (id !== 'off') g.settings.track = id;
    store.set(SET, g.settings);
    g.tune();
    const at = document.querySelector('#modal .screen').scrollTop;
    g.open('phone');
    document.querySelector('#modal .screen').scrollTop = at;
  },
};
