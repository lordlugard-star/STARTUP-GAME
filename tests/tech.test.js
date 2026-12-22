// The setup on your desk and the big projects.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../public/sim.js';
import { IDEAS } from '../public/story.js';
import { PROJECTS } from '../public/projects.js';
import { STICKERS } from '../public/stickers.js';
import { STICKER_ROOM } from '../public/rules/tech.js';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const balance = read('../public/balance.json');
const tech = Object.keys(balance.shop).filter(id => balance.shop[id].slot);
const rich = () => {
  const s = new Sim(balance, null, () => 0.5);
  Object.assign(s.s, { cash: 9e6, scene: null, idea: 'past', spread: true, users: 1000 });
  s.addPoints(950);
  return s;
};

test('what you buy stands on your desk, and you choose between the ones you own', () => {
  const s = rich();
  const empty = s.deskSetup;
  assert.ok(['computer', 'screen', 'desk', 'chair', 'lights', 'keys', 'tablet', 'phone'].every(k => empty[k] === ''));
  assert.deepEqual([empty.glow, empty.show, empty.colors, empty.stickers], ['blue', 'code', {}, {}]);
  for (const id of tech) s.buy(id);
  assert.equal(s.deskSetup.computer, 'proPc');
  assert.equal(s.deskSetup.screen, 'tradeScreens');
  assert.equal(s.deskSetup.show, 'charts', 'trading screens start with charts');
  s.setUp('computer', 'gamingPc');
  assert.equal(s.deskSetup.computer, 'gamingPc');
  assert.equal(s.power, 4, 'the best computer counts, not the one on the desk');
});

test('your colours and stickers are kept, and only so many stickers fit', () => {
  const s = rich();
  s.buy('gamerDesk');
  s.paint('desk', 'violet');
  s.paint('legs', 'white');
  for (const id of STICKERS) s.stick('desk', id);
  assert.equal(s.deskSetup.stickers.desk.length, STICKER_ROOM.desk);
  s.stick('desk', STICKERS[0]);
  assert.equal(s.deskSetup.stickers.desk.length, STICKER_ROOM.desk - 1, 'a second tap takes it off');
  const later = new Sim(balance, JSON.parse(JSON.stringify(s.s))).deskSetup;
  assert.deepEqual(later.colors, { desk: 'violet', legs: 'white' });
  assert.deepEqual(later.stickers, s.deskSetup.stickers);
});

test('any chair of your own makes you tired a little slower', () => {
  const s = rich(),
    before = s.comfort('energy');
  s.buy('shellChair');
  assert.ok(s.comfort('energy') < before);
  const one = s.comfort('energy');
  s.buy('bossChair');
  assert.equal(s.comfort('energy'), one, 'a second chair does not add to it');
});

test('only the best computer and the best screen make you faster', () => {
  const s = rich(),
    before = s.workSpeed;
  for (const id of tech) s.buy(id);
  assert.ok(Math.abs(s.workSpeed / before - 1.15 * 1.08) < 1e-9);
});

test('every idea has three big projects, one for each computer', () => {
  for (const idea of Object.keys(IDEAS)) {
    assert.deepEqual(PROJECTS[idea].map(p => p.power).sort(), [2, 3, 4], idea);
    for (const p of PROJECTS[idea]) {
      assert.ok(['pay', 'keep', 'grow', 'bills'].includes(p.help), `${idea}: ${p.name}`);
      assert.ok(p.name && p.what && p.on && p.done);
    }
  }
});

test('a big project needs the right equipment, takes work at the desk, and then helps your product', () => {
  const s = rich();
  assert.equal(s.whyProject('videos'), 'Needs: Gaming PC');
  s.buy('gamingPc');
  assert.equal(s.whyProject('videos'), 'Needs a better screen');
  s.buy('bigScreen');
  assert.equal(s.whyProject('videos'), '');
  assert.equal(s.whyProject('offline'), '', 'a stronger computer does the smaller ones too');
  s.startProject('videos');
  assert.equal(s.whyProject('offline'), 'Finish the other one first');
  const pays = s.payingShare,
    users = s.s.users,
    points = s.s.points;
  let news = null;
  s.on = (k, v) => k === 'project' && (news = v);
  for (let i = 0; i < 60 && s.project; i++) {
    for (const k in s.s.needs) s.s.needs[k] = 90;
    if (!s.s.queue.length) assert.equal(s.enqueue('project'), '');
    s.begin();
    s.step(60);
    s.s.moment = null;
  }
  assert.deepEqual(s.s.projects, ['videos']);
  assert.equal(news.id, 'videos');
  assert.ok(news.people >= 40 && s.s.users > users);
  assert.ok(s.s.points - points < 1, 'the product waits while you do it');
  assert.ok(s.payingShare > pays);
  assert.equal(s.whyProject('videos'), 'Ready');
});

test('before strangers know you, a big project brings people you know', () => {
  const s = rich();
  Object.assign(s.s, { spread: false, users: 0, people: Object.fromEntries(Object.keys(s.s.people).map(k => [k, 0])) });
  s.buy('fastLaptop');
  s.startProject('offline');
  s.s.queue = [{ id: 'project', on: true, m: 0, k: 1 }];
  s.projectWork(99);
  assert.equal(s.s.users, balance.projects[2].minPeople);
});

test('another idea starts without big projects, also in the middle of one', () => {
  const s = rich();
  s.buy('proPc');
  s.startProject('tutor');
  s.enqueue('project');
  s.begin();
  s.s.ideas.push('shop');
  s.chooseIdea('shop');
  s.step(30);
  assert.equal(s.s.project, null);
  assert.deepEqual(s.s.projects, []);
});

test('older saves keep their level and features, and get an empty setup', () => {
  const old = rich().s;
  for (const k of ['setup', 'project', 'projects']) delete old[k];
  old.shipped = ['exam'];
  const s = new Sim(balance, JSON.parse(JSON.stringify(old)));
  assert.equal(s.s.level, 3);
  assert.deepEqual(s.s.shipped, ['exam']);
  assert.equal(s.deskSetup.computer, '');
  assert.equal(s.power, 1);
  assert.equal(new Sim(balance, read('./old-save.json')).deskSetup.glow, 'blue');
});
