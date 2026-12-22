// Which song plays where, and that every song has its file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCENES, TRACKS, sceneOf, songPicker } from '../public/tracks.js';

test('every song that has a length has a file, and every scene has a song', () => {
  for (const [id, t] of Object.entries(TRACKS))
    if (t.secs) assert.ok(fs.existsSync(new URL(`../public/music/${id}.mp3`, import.meta.url)), id);
  for (const s of Object.values(SCENES)) assert.ok(TRACKS[s.track], s.track);
});

test('each place and moment has its own scene', () => {
  const at = facts => sceneOf({ playing: true, ...facts });
  assert.equal(sceneOf({ playing: false, night: true }), 'general');
  assert.equal(at({}), 'town');
  assert.equal(at({ atHome: true }), 'home');
  assert.equal(at({ atHome: true, working: true }), 'general');
  assert.equal(at({ atHome: true, working: true, night: true }), 'night');
  assert.equal(at({ inside: 'school' }), 'general');
  assert.equal(at({ inside: 'gamehouse', night: true }), 'big');
  assert.equal(at({ inside: 'hub', pitch: true }), 'big');
});

test('the song changes only when you stay somewhere, and your own choice wins at once', () => {
  const pick = songPicker(3000),
    song = s => SCENES[s].track;
  assert.equal(pick(0, 'home', 'auto'), song('home'));
  assert.equal(pick(1000, 'town', 'auto'), song('home'));
  assert.equal(pick(2000, 'home', 'auto'), song('home'));
  assert.equal(pick(4500, 'town', 'auto'), song('home'));
  assert.equal(pick(7600, 'town', 'auto'), song('town'));
  assert.equal(pick(7700, 'town', 'boss-walk'), 'boss-walk');
  assert.equal(pick(7800, 'town', 'a song we took out'), song('town'));
});
