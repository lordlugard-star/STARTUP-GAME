// Things that happen a little later: a comment on your post, an answer from a company, a late payment.
// Call this.soon(minutes, 'nameOfARule', data) and that rule runs when the time comes, even after the game was closed.
export const fields = () => ({ soon: [] });

export const rules = {
  soon(minutes, rule, data) {
    this.s.soon.push({ t: this.s.t + minutes, rule, data, ...this.tagLater(rule) });
  },
  // Every step of the clock.
  runSoon() {
    const s = this.s;
    if (!s.soon.some(x => x.t <= s.t)) return;
    const now = s.soon.filter(x => x.t <= s.t);
    s.soon = s.soon.filter(x => x.t > s.t);
    for (const x of now) this.inside(x.in, () => this[x.rule](x.data));
  },
};
