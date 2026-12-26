// The online save: who gets in, and that no device writes over the game of another one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Box, answer } from '../server/online.js';

const SECRET = 'a long password';
// The database of a Durable Object, as far as Box uses it.
const newBox = () => {
  const db = new DatabaseSync(':memory:');
  return new Box({
    exec: (q, ...values) => {
      const rows = db.prepare(q).all(...values);
      return { toArray: () => rows };
    },
  });
};
const game = t => JSON.stringify({ v: 2, t });
const visitor = (box, password = SECRET) => {
  let cookie = '';
  return async (method, path, body, { ip = '1.2.3.4', now = 1000 } = {}) => {
    const q = new Request('https://game.test/api/' + path, {
        method,
        body,
        headers: { cookie, 'cf-connecting-ip': ip },
      }),
      r = await answer(q, password, box, now);
    cookie = r.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    return { status: r.status, cookie: r.headers.get('set-cookie'), ...(await r.json()) };
  };
};

test('nobody reads or writes without the password', async () => {
  const box = newBox(),
    me = visitor(box),
    stranger = visitor(box);
  await me('POST', 'login', SECRET);
  assert.equal((await me('PUT', 'save?rev=0', game(5))).status, 200);
  for (const [method, body] of [['GET'], ['PUT', game(9)]]) {
    const r = await stranger(method, 'save?rev=1', body);
    assert.deepEqual([r.status, r.why, r.game], [401, 'login', undefined]);
  }
  assert.equal((await stranger('POST', 'login', 'a guess')).status, 401);
  assert.equal((await stranger('POST', 'login', '')).status, 401);
  assert.equal((await stranger('GET', 'save')).status, 401);
  assert.equal(box.read().game, game(5));
});

test('the cookie hides the password, and another password ends it', async () => {
  const box = newBox(),
    me = visitor(box),
    { cookie } = await me('POST', 'login', SECRET);
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  assert.ok(!cookie.includes(SECRET));
  const q = new Request('https://game.test/api/save', { headers: { cookie: cookie.split(';')[0] } });
  assert.equal((await answer(q, SECRET, box)).status, 200);
  assert.equal((await answer(q, 'another password', box)).status, 401);
});

test('without a good password in Cloudflare nobody gets in', async () => {
  for (const [password, why] of [
    [undefined, 'nopassword'],
    ['', 'nopassword'],
    ['short', 'short'],
  ]) {
    const r = await visitor(newBox(), password ?? null)('POST', 'login', password ?? 'undefined');
    assert.deepEqual([r.status, r.why], [503, why]);
  }
});

test('ten wrong passwords close the door for an hour, only for that place', async () => {
  const me = visitor(newBox());
  for (let i = 0; i < 10; i++) assert.equal((await me('POST', 'login', 'guess ' + i)).status, 401);
  assert.equal((await me('POST', 'login', SECRET)).status, 429);
  assert.equal((await me('POST', 'login', SECRET, { ip: '5.6.7.8' })).status, 200);
  assert.equal((await me('POST', 'login', SECRET, { now: 1001 + 3600e3 })).status, 200);
});

test('the second device gets the newer game back instead of writing over it', async () => {
  const box = newBox(),
    phone = visitor(box),
    laptop = visitor(box);
  await phone('POST', 'login', SECRET);
  await laptop('POST', 'login', SECRET);
  assert.equal((await phone('GET', 'save')).game, undefined, 'there is no game yet');
  assert.equal((await phone('PUT', 'save?rev=0', game(10))).rev, 1);
  const r = await laptop('PUT', 'save?rev=0', game(3));
  assert.deepEqual([r.status, r.rev, r.game], [409, 1, game(10)]);
  assert.equal((await laptop('PUT', 'save?rev=1', game(20))).rev, 2);
  assert.equal((await phone('GET', 'save?rev=1')).game, game(20));
  assert.equal((await laptop('GET', 'save?rev=2')).game, undefined, 'it knows this one');
});

test('only a game is kept', async () => {
  const me = visitor(newBox());
  await me('POST', 'login', SECRET);
  for (const [body, status] of [
    ['hello', 400],
    ['null', 400],
    ['{}', 400],
    [JSON.stringify({ v: 2, x: 'x'.repeat(2e6) }), 413],
  ])
    assert.equal((await me('PUT', 'save?rev=0', body)).status, status);
  assert.equal((await me('GET', 'other')).status, 404);
});
