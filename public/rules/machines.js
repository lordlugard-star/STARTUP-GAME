// Your own compute: graphics cards and servers from Obsidia, and what they earn while you sleep. The words are in
// machines.js, the numbers under machines in balance.json. Laptops and workstations are in the shop, see rules/tech.js.
import { money } from './common.js';

// own: how many you have of each, { id: number }. on: the switch. mode: quiet, normal or turbo. last: what the last night gave.
export const fields = () => ({ machines: { own: {}, on: true, mode: 'normal', last: null } });

export const rules = {
  machineCount(id) {
    return this.s.machines.own[id] || 0;
  },
  get machineRoom() {
    return this.b.machines.room[this.s.office];
  },
  // What is plugged in: the strongest first, as long as there is room in your home. The rest stays in its box.
  get plugged() {
    const { items } = this.b.machines,
      out = [];
    let left = this.machineRoom;
    for (const id of Object.keys(items).sort((a, b) => items[b].compute - items[a].compute))
      for (let i = 0; i < this.machineCount(id); i++)
        if (items[id].room <= left) {
          left -= items[id].room;
          out.push(id);
        }
    return out;
  },
  get cardsIn() {
    return this.plugged.filter(id => this.b.machines.items[id].card).length;
  },
  get machineMode() {
    return this.b.machines.modes[this.s.machines.mode];
  },
  sumOf(what) {
    return this.plugged.reduce((a, id) => a + this.b.machines.items[id][what], 0);
  },
  // How strong the computer on your desk is.
  get deskCompute() {
    return Math.max(1, ...this.ownedTech('computer').map(id => this.b.shop[id].compute));
  },
  get machineCompute() {
    return this.s.machines.on ? this.sumOf('compute') * this.machineMode.compute : 0;
  },
  get compute() {
    return this.deskCompute + this.machineCompute;
  },
  machinePrice(id) {
    const { mods } = this.s.lab,
      { items, dear, cheap } = this.b.machines;
    return Math.round((items[id].cost * (mods.dear ? dear : 1) * (mods.cheap ? cheap : 1)) / 1000) * 1000;
  },
  whyMachine(id) {
    const { room, card } = this.b.machines.items[id],
      free = this.machineRoom - this.sumOf('room'),
      price = this.machinePrice(id);
    if (card && !this.machineCount('halo')) return 'Needs the Halo first';
    if (card && this.cardsIn >= this.b.machines.slots) return 'The Halo is full';
    if (!room && this.machineCount(id)) return 'Yours';
    if (room > this.machineRoom) return 'Needs a bigger home';
    if (room > free) return 'No more sockets here';
    return this.s.cash < price ? `You need ${money(price)}` : '';
  },
  buyMachine(id) {
    if (this.whyMachine(id)) return;
    this.s.cash -= this.machinePrice(id);
    this.s.machines.own[id] = this.machineCount(id) + 1;
    this.on('machines', id);
  },
  // Second hand. The Halo stays as long as there is a card in it.
  whySellMachine(id) {
    const { own } = this.s.machines,
      { items } = this.b.machines;
    if (!own[id]) return 'You do not have one';
    return id === 'halo' && Object.keys(own).some(x => own[x] && items[x].card) ? 'Sell the cards first' : '';
  },
  secondHand(id) {
    return Math.round((this.b.machines.items[id].cost * this.b.machines.sellsFor) / 1000) * 1000;
  },
  sellMachine(id) {
    if (this.whySellMachine(id)) return;
    this.s.machines.own[id]--;
    this.s.cash += this.secondHand(id);
    this.on('machines');
  },
  switchMachines() {
    this.s.machines.on = !this.s.machines.on;
  },
  setMachineMode(mode) {
    if (this.b.machines.modes[mode]) this.s.machines.mode = mode;
  },
  // One night: other people rent your compute, and you pay for the electricity.
  get machineNight() {
    const B = this.b.machines;
    if (!this.s.machines.on || !this.plugged.length) return { earned: 0, light: 0 };
    return {
      earned: this.s.lab.mods.cable ? 0 : Math.round(this.machineCompute * B.earns),
      light: Math.round(this.sumOf('watts') * this.machineMode.watts * B.light),
    };
  },
  machinesNight() {
    const s = this.s,
      M = s.machines,
      { fuse } = this.machineMode,
      night = this.machineNight;
    M.last = null;
    if (!night.light) return;
    if (this.rnd() < (s.lab.mods.light ? this.b.machines.cutChance : 0)) {
      M.last = { earned: 0, light: 0, note: 'The light was gone all night.' };
      return;
    }
    if (this.rnd() < fuse) {
      s.cash -= this.b.machines.fuseCost;
      M.on = false;
      M.last = { earned: 0, light: this.b.machines.fuseCost, note: 'The fuse burned. Everything is off.' };
      this.alert({
        kind: 'frontier',
        title: 'The fuse burned',
        text: `Turbo was too much for your socket. ${money(this.b.machines.fuseCost)} for the electrician.`,
        go: 'machines',
        need: true,
      });
      return;
    }
    s.cash += night.earned - night.light;
    M.last = { ...night, note: '' };
  },
  // Something in the save that is not sold any more.
  dropMachines() {
    for (const id in this.s.machines.own) if (!this.b.machines.items[id]) delete this.s.machines.own[id];
  },
};
