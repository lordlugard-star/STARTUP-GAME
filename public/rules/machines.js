// Your own compute: graphics cards and servers from Vidya, what they earn while you sleep, and what breaks. The words are in
// machines.js, the numbers under machines in balance.json. Laptops and workstations are in the shop, see rules/tech.js.
import { money } from './common.js';
import { FAULTS, MACHINES } from '../machines.js';

// own: how many you have of each, { id: number }. on: the switch. mode: quiet, normal or turbo. last: what the last night gave.
// dust: from 0 to 100, it makes them hot. faults: what is broken now, [{ kind, id, n }]: the n-th machine of this kind.
export const fields = () => ({ machines: { own: {}, on: true, mode: 'normal', last: null, dust: 0, faults: [] } });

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
    if (!this.s.machines.on) return 0;
    const { items, half } = this.b.machines,
      n = {};
    let sum = 0;
    for (const id of this.plugged) {
      n[id] = (n[id] ?? -1) + 1;
      const f = this.faultOf(id, n[id]) || (items[id].card && this.faultOf('halo', 0));
      sum += items[id].compute * (!f ? 1 : f.kind === 'disk' ? half : 0);
    }
    return sum * this.machineMode.compute;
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
    if (card && !this.machineCount('halo')) return 'Needs the open rig first';
    if (card && this.cardsIn >= this.b.machines.slots) return 'The rig is full';
    if (!room && this.machineCount(id)) return 'Yours';
    if (room > this.machineRoom) return 'Needs a bigger home';
    if (room > free) return 'No more sockets here';
    return this.s.cash < price ? `You need ${money(price)}` : '';
  },
  buyMachine(id) {
    if (this.whyMachine(id)) return;
    this.book(-this.machinePrice(id), 'bought', MACHINES[id].name);
    this.s.machines.own[id] = this.machineCount(id) + 1;
    this.on('machines', id);
  },
  // Second hand. The rig stays as long as there is a card in it.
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
    this.dropFaults();
    this.book(this.secondHand(id), 'sold', MACHINES[id].name);
    this.on('machines');
  },
  switchMachines() {
    this.s.machines.on = !this.s.machines.on;
  },
  setMachineMode(mode) {
    if (this.b.machines.modes[mode]) this.s.machines.mode = mode;
  },
  /* ---- heat, and what breaks ---- */
  // In degrees. Turbo makes them hot, and dust makes it worse.
  get machineHeat() {
    const { heat } = this.b.machines,
      { on, dust } = this.s.machines;
    return Math.round(on ? heat.room + heat[this.s.machines.mode] + dust * heat.dust : heat.room);
  },
  faultOf(id, n) {
    return this.s.machines.faults.find(f => f.id === id && f.n === n);
  },
  // Some time today something goes wrong: the hot one stops, or a part gives up.
  machineBreaks(want) {
    const { on, faults } = this.s.machines,
      { items, heat } = this.b.machines;
    if (!on) return;
    const n = {},
      all = this.plugged.map(id => ({ id, n: (n[id] = (n[id] ?? -1) + 1) })),
      hot = want ? want === 'hot' : this.machineHeat >= heat.limit,
      can = all.filter(x => !this.faultOf(x.id, x.n) && (!hot || !items[x.id].card)),
      x = can.length && this.pick(can);
    if (!x || (x.id === 'halo' && (!hot || !this.cardsIn))) return;
    const kind = hot ? 'hot' : items[x.id].card ? 'cable' : 'disk',
      f = { kind, ...x };
    if (kind === 'disk') f.at = Math.floor(this.rnd() * 8);
    faults.push(f);
    this.alert({ kind: 'frontier', ...FAULTS[kind].alert, go: 'machines:', need: true });
  },
  get machineFixCost() {
    return this.b.machines.diskCost;
  },
  // You did the work with your hands, see ui/machines.js. Returns why it cannot, or ''.
  repair(id, n) {
    const { machines: M } = this.s,
      f = this.faultOf(id, n);
    if (!f) return '';
    if (f.kind === 'disk') {
      if (this.s.cash < this.b.machines.diskCost) return `A new disk is ${money(this.b.machines.diskCost)}`;
      this.book(-this.b.machines.diskCost, 'repair', 'a disk');
    }
    if (f.kind === 'hot') M.dust = 0;
    M.faults = M.faults.filter(x => x !== f);
    this.give({ points: this.b.machines.repairPoints });
    return '';
  },
  cleanMachines() {
    this.s.machines.dust = 0;
  },
  dropFaults() {
    const M = this.s.machines;
    M.dust ??= 0;
    M.faults = (M.faults || []).filter(f => FAULTS[f.kind] && f.n < this.machineCount(f.id));
  },
  // One night: other people rent your compute, and you pay for the electricity.
  get machineNight() {
    const B = this.b.machines;
    if (!this.s.machines.on || !this.plugged.length) return { earned: 0, light: 0 };
    return {
      earned: this.s.lab.mods.cable || this.s.run ? 0 : Math.round(this.machineCompute * B.earns),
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
    const B = this.b.machines;
    M.dust = Math.min(100, M.dust + B.dust * this.machineMode.watts);
    if (this.machineHeat >= B.heat.limit || this.rnd() < B.breaks)
      this.soon((8 + this.rnd() * 10) * 60, 'machineBreaks');
    if (this.rnd() < (s.lab.mods.light ? this.b.machines.cutChance : 0)) {
      M.last = { earned: 0, light: 0, note: 'The light was gone all night.' };
      return;
    }
    if (this.rnd() < fuse) {
      this.book(-this.b.machines.fuseCost, 'repair', 'the fuse');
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
    this.book(night.earned, 'machines');
    this.book(-night.light, 'light');
    M.last = { ...night, note: '' };
  },
  // Something in the save that is not sold any more.
  dropMachines() {
    this.dropFaults();
    for (const id in this.s.machines.own) if (!this.b.machines.items[id]) delete this.s.machines.own[id];
  },
};
