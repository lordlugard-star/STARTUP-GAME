// The online save of the owner: what is kept, and who may read or change it. Nothing here knows Cloudflare, so the tests can run it.
const HOUR = 3600e3,
  TRIES = 10, // wrong passwords from one place in an hour
  SHORTEST = 12, // characters of the password
  BIGGEST = 1.9e6, // characters of a saved game
  COOKIE = 'startup-owner',
  YEAR = 31536000;

// One game, and how many wrong passwords came from where. sql: the database of a Durable Object.
export class Box {
  constructor(sql) {
    this.sql = sql;
    sql.exec('CREATE TABLE IF NOT EXISTS save (id INTEGER PRIMARY KEY, rev INTEGER, at INTEGER, game TEXT)');
    sql.exec('CREATE TABLE IF NOT EXISTS tries (place TEXT PRIMARY KEY, n INTEGER, until INTEGER)');
  }
  // rev goes up by one with every save, so a device knows if another one saved after it. 0: there is no game yet.
  read() {
    return this.sql.exec('SELECT rev, at, game FROM save WHERE id = 1').toArray()[0] || { rev: 0, at: 0, game: null };
  }
  // Only for the device that knows the newest game. All others get that one back, and nothing changes.
  write(rev, game, now) {
    const old = this.read();
    if (old.rev !== rev) return { ok: false, ...old };
    this.sql.exec('INSERT OR REPLACE INTO save (id, rev, at, game) VALUES (1, ?, ?, ?)', rev + 1, now, game);
    return { ok: true, rev: rev + 1, at: now };
  }
  blocked(place, now) {
    return !!this.sql
      .exec('SELECT n FROM tries WHERE place = ? AND n >= ? AND until > ?', place, TRIES, now)
      .toArray()[0];
  }
  wrong(place, now) {
    this.sql.exec('DELETE FROM tries WHERE until <= ?', now);
    this.sql.exec(
      'INSERT INTO tries (place, n, until) VALUES (?, 1, ?) ON CONFLICT (place) DO UPDATE SET n = n + 1',
      place,
      now + HOUR,
    );
  }
}

// What a device keeps instead of the password. Another password in Cloudflare logs out every device.
async function passOf(password) {
  const text = s => new TextEncoder().encode(s),
    key = await crypto.subtle.importKey('raw', text(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
    sum = await crypto.subtle.sign('HMAC', key, text('the online save of the owner'));
  return [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Takes the same time wherever the first difference is.
const same = (a, b) => {
  let d = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
// A home has one IPv4 address, or a whole block of IPv6 addresses.
const placeOf = q => {
  const ip = q.headers.get('cf-connecting-ip') || '';
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
};
const say = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });
const cookie = (value, age) => ({
  'set-cookie': `${COOKIE}=${value}; Path=/api; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`,
});

// q: the request. box: a Box, or something with the same methods that answers later.
export async function answer(q, password, box, now = Date.now()) {
  const { pathname, searchParams } = new URL(q.url),
    what = `${q.method} ${pathname}`;
  if (!['POST /api/login', 'POST /api/logout', 'GET /api/save', 'PUT /api/save'].includes(what))
    return say(404, { why: 'nothing' });
  if (what === 'POST /api/logout') return say(200, {}, cookie('', 0));
  if (!password) return say(503, { why: 'nopassword' });
  if (password.length < SHORTEST) return say(503, { why: 'short' });
  const pass = await passOf(password);

  if (what === 'POST /api/login') {
    const place = placeOf(q);
    if (await box.blocked(place, now)) return say(429, { why: 'often' });
    const typed = (await q.text()).slice(0, 500);
    if (!same(await passOf(typed || ' '), pass)) {
      await box.wrong(place, now);
      return say(401, { why: 'wrong' });
    }
    return say(200, {}, cookie(pass, YEAR));
  }

  const mine = q.headers.get('cookie')?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`))?.[1] || '';
  if (!same(mine, pass)) return say(401, { why: 'login' });
  const rev = Number(searchParams.get('rev') || 0);
  if (what === 'GET /api/save') {
    const save = await box.read();
    return say(200, save.rev === rev ? { rev } : save);
  }
  const game = await q.text();
  if (game.length > BIGGEST) return say(413, { why: 'big' });
  try {
    if (!JSON.parse(game)?.v) throw 0;
  } catch {
    return say(400, { why: 'nogame' });
  }
  const { ok, ...save } = await box.write(rev, game, now);
  return say(ok ? 200 : 409, save);
}
