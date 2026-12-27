// Where you live and work: renting, buying and selling, and what the area does for you.
import { money } from './common.js';

export const fields = () => ({ bought: [], lived: {} });

// What Mum or Dad say when you move there.
const NEWS = {
  flat: ['mum', 'Two bedrooms! Now I can come and sleep there. Next week is good?'],
  studio: ['dad', 'In the centre? With which money? Hm. Send me the address.'],
  loft: ['mum', 'Your father shows the photos of your place to everybody. Do not say that I told you.'],
  villa: ['dad', 'The GRA. I built walls there, thirty years ago. Now my child lives behind one.'],
  dune: ['mum', 'A tree inside the house? Who sweeps the leaves? I am coming on Saturday, with a broom.'],
  penthouse: ['dad', 'They say that one can see your light from the main road. I went to look. I counted the floors.'],
};

export const rules = {
  owns(id) {
    return this.s.bought.includes(id);
  },
  get rentNow() {
    return this.dadPaysRent || this.owns(this.s.office) ? 0 : this.officeInfo.rentPerDay;
  },
  // Good beds, quiet streets and a nice room: you lose less of this need.
  comfort(need) {
    const home = this.officeInfo.comfort ?? 1;
    if (need === 'energy') return home * (this.ownedTech('chair').length ? 0.95 : 1);
    if (need === 'fun') return this.has('sofa') ? 0.85 : 1;
    return need === 'company' && this.has('art') ? 0.85 : 1;
  },
  whyMove(id, cost = this.owns(id) ? 0 : this.b.offices[id].moveCost) {
    const o = this.b.offices[id],
      s = this.s;
    if (s.users < o.minUsers && !this.owns(id)) return `Needs ${o.minUsers.toLocaleString('en')} users`;
    return s.cash < cost ? `You need ${money(cost)}` : this.whyBackers(cost);
  },
  goTo(id) {
    const s = this.s,
      first = !s.lived[id];
    if (s.office === id) return;
    s.office = id;
    s.lived[id] = 1;
    s.queue = [];
    if (first && NEWS[id]) this.tell(...NEWS[id]);
    this.on('office');
  },
  move(id) {
    if (id === this.s.office || this.whyMove(id)) return;
    if (!this.owns(id)) this.book(-this.b.offices[id].moveCost, 'home', this.b.offices[id].name);
    this.goTo(id);
  },
  whyBuyHome(id) {
    if (!this.b.offices[id].price) return 'Not for sale';
    return this.owns(id) ? 'Yours' : this.whyMove(id, this.b.offices[id].price);
  },
  buyHome(id) {
    if (this.whyBuyHome(id)) return;
    this.book(-this.b.offices[id].price, 'home', this.b.offices[id].name);
    this.s.bought.push(id);
    this.addTrust(this.b.homes.trustOwner);
    this.goTo(id);
  },
  sellPrice(id) {
    return Math.round(this.b.offices[id].price * this.b.homes.sellsFor);
  },
  whySellHome(id) {
    return id === this.s.office ? 'You live here' : '';
  },
  sellHome(id) {
    if (!this.owns(id) || this.whySellHome(id)) return;
    this.s.bought = this.s.bought.filter(x => x !== id);
    this.book(this.sellPrice(id), 'sold', this.b.offices[id].name);
  },
};
