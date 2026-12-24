// Telling people about your progress on Social.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Sim } from '../public/sim.js';
import { PROGRESS, TONES } from '../public/progress.js';

const balance = JSON.parse(readFileSync(new URL('../public/balance.json', import.meta.url)));
const make = saved => {
  let r = 11;
  return new Sim(structuredClone(balance), saved, () => (r = (r * 16807) % 2147483647) / 2147483647);
};
function fresh() {
  const sim = make(null);
  sim.choosePath('builder');
  sim.progressTick();
  return sim;
}
const wait = (sim, minutes) => {
  for (let i = 0; i < minutes; i += 5) {
    for (const k in sim.s.needs) sim.s.needs[k] = 80;
    sim.step(5);
  }
};

test('something happened, you tell it once, and people answer to it', () => {
  const sim = fresh();
  sim.s.progress.seen = sim.s.progress.seen.filter(x => x !== 'start');
  sim.s.progress.wait = [];
  sim.chooseIdea('chat');
  wait(sim, 5);
  assert.deepEqual(sim.s.progress.wait, ['start']);
  assert.ok(sim.openAlerts.some(a => a.go === 'social:tell,start'));
  const { fans } = sim.s,
    p = sim.tellProgress('start', 'honest');
  assert.ok(p.text.includes(sim.s.name));
  assert.ok(sim.s.fans > fans);
  assert.ok(!sim.openAlerts.some(a => a.go === 'social:tell,start'));
  assert.equal(sim.tellProgress('start', 'proud'), undefined, 'only once');
  wait(sim, 240);
  for (const x of PROGRESS.start.said) assert.ok(p.comments.some(c => c.text === x));
  assert.equal(new Set(p.comments.map(c => c.who)).size, p.comments.length);
  assert.ok(
    p.comments.some(c => c.kind),
    'one that you can answer',
  );
});

test('your own words: not empty, not too long, and as you wrote them', () => {
  const sim = fresh();
  sim.s.progress.wait = ['launch', 'hire'];
  assert.equal(sim.tellProgress('launch', 'own', '   '), undefined);
  assert.equal(sim.tellProgress('launch', 'own', ' I <b>did</b> it ').text, 'I <b>did</b> it');
  assert.equal(sim.tellProgress('hire', 'own', 'x'.repeat(999)).text.length, balance.progress.letters);
  assert.equal(sim.tellProgress('hire', 'nonsense'), undefined);
});

test('showing off after a failure does not work', () => {
  const sim = fresh();
  sim.s.fans = 50;
  sim.s.progress.wait = ['failed'];
  sim.tellProgress('failed', 'proud');
  assert.ok(sim.s.fans < 50);
});

test('your progress stays on your page, whatever others write', () => {
  const sim = fresh();
  sim.s.progress.wait = ['launch'];
  const { id } = sim.tellProgress('launch', 'proud');
  for (let i = 0; i < balance.world.feed * 2; i++) sim.feed({ who: 'Kevin', text: `${i}`, likes: 1 });
  assert.ok(sim.postOf(id));
  assert.equal(sim.s.feed.length, balance.world.feed);
});

test('an old save does not ask about things from long ago', () => {
  const sim = fresh();
  sim.chooseIdea('chat');
  sim.s.users = 5000;
  const old = JSON.parse(JSON.stringify(sim.s));
  delete old.progress;
  const again = make(old);
  wait(again, 5);
  assert.deepEqual(again.s.progress.wait, []);
  assert.ok(again.s.progress.seen.includes('thousand'));
  again.s.won = true;
  wait(again, 5);
  assert.deepEqual(again.s.progress.wait, ['won']);
});

test('every moment has all the words', () => {
  for (const [id, x] of Object.entries(PROGRESS)) {
    assert.deepEqual(Object.keys(x.say), Object.keys(TONES), id);
    assert.ok(x.what && x.said.length === 3, id);
  }
  for (const k of [...Object.keys(TONES), 'own', 'boast']) assert.ok(balance.progress.gives[k]);
});
