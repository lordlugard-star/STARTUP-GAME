// What runs at Cloudflare. The files in public/ are served without it, so it only sees /api and addresses that do not exist.
import { DurableObject } from 'cloudflare:workers';
import { Box, answer } from './online.js';

// Cloudflare makes this storage by itself, one for the live game and another one for each test version.
export class OwnerSave extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.box = new Box(ctx.storage.sql);
  }
  read() {
    return this.box.read();
  }
  write(rev, game, now) {
    return this.box.write(rev, game, now);
  }
  blocked(place, now) {
    return this.box.blocked(place, now);
  }
  wrong(place, now) {
    this.box.wrong(place, now);
  }
}

export default {
  fetch(q, env, ctx) {
    if (!new URL(q.url).pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return answer(q, env.SAVE_PASSWORD, ctx.exports.OwnerSave.getByName('owner'));
  },
};
