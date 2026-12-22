// The music: the songs, and which one plays where. The sound files are in music/, made by tools/music.py.
// secs is the exact length of the loop. "first" is the first tune of the game, made in code, so it has no file.
export const TRACKS = {
  'evening-in-the-quarter': {
    name: 'Evening in the quarter',
    about: 'Warm, with a makossa-style guitar',
    secs: 38.405805,
    color: '#d9622b',
  },
  'call-home': { name: 'Call home', about: 'Gentle guitar and piano', secs: 51.873379, color: '#3b62c4' },
  'deep-work': { name: 'Deep work', about: 'A steady beat to think with', secs: 45.696871, color: '#13807b' },
  'after-midnight': { name: 'After midnight', about: 'Sleepy and slow', secs: 54.845533, color: '#5b3fa0' },
  'boss-walk': { name: 'Boss walk', about: 'A heavy beat for big moments', secs: 43.653515, color: '#2a2f3a' },
  first: { name: 'The first tune', about: 'The happy one from before', color: '#b8860b' },
};
// The places and moments with their own song. "general" is everything that has none.
export const SCENES = {
  town: { track: 'evening-in-the-quarter', when: 'Walking around town' },
  home: { track: 'call-home', when: 'At home' },
  general: { track: 'deep-work', when: 'Working, in class and in most places' },
  night: { track: 'after-midnight', when: 'Late at night' },
  big: { track: 'boss-walk', when: 'Pitch Night, the investor house and the game house' },
};
const BIG = ['bank', 'gamehouse'];
// Which scene it is. inside: the building you are in, or null. atHome: on your own floor, not in the street.
export function sceneOf({ playing, pitch, night, inside, atHome, working }) {
  if (!playing) return 'general';
  if (pitch || BIG.includes(inside)) return 'big';
  if (night) return 'night';
  if (inside || working) return 'general';
  return atHome ? 'home' : 'town';
}
// A scene must last a moment before the song changes, so that crossing the street does not cut the music.
export function songPicker(wait = 3000) {
  let scene, next, since;
  return (now, seen, choice) => {
    if (seen !== next) {
      next = seen;
      since = now;
    }
    if (!scene || now - since >= wait) scene = next;
    return TRACKS[choice] ? choice : SCENES[scene].track;
  };
}
