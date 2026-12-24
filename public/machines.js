// Vidya, the company that sells compute, and what it sells. Invented, like every company in the game. Only words live
// here. The numbers are under machines and shop in balance.json, and the shapes in machine-models.js and setup.js.
export const COMPANY = { name: 'Vidya', line: 'The computers behind every AI you know.' };
// The shelves of the Shop app. desk: a computer for your desk.
export const SHELVES = [
  { id: 'desk', name: 'Laptops and workstations', items: ['fastLaptop', 'bladeLaptop', 'gamingPc', 'proPc'] },
  { id: 'cards', name: 'Graphics cards', items: ['halo', 'ember', 'nova'] },
  { id: 'servers', name: 'Servers', items: ['slate', 'monolith'] },
];
export const MACHINES = {
  halo: {
    name: 'Open rig',
    kind: 'Frame for 8 cards',
    line: 'Aluminium frame, motherboard, power supply and cables. No cover, so you see everything. Put your cards in it.',
  },
  ember: {
    name: 'RTZ 70',
    kind: 'Graphics card, 12 GB',
    line: 'Two fans and a short board. The first real card of many people who now build AI.',
  },
  nova: {
    name: 'RTZ 90',
    kind: 'Graphics card, 32 GB',
    line: 'Three fans and as thick as a dictionary. People order it, wait, and then tell everybody.',
  },
  slate: {
    name: 'HGZ server',
    kind: 'Server with 8 chips',
    line: 'A half rack: a switch, one big server with eight chips, disks and a battery. Loud. Your neighbours will ask.',
  },
  monolith: {
    name: 'VL72 rack',
    kind: 'Rack with 72 chips, cooled by water',
    line: 'Taller than Dad, heavier than a car engine. The big labs buy these by the thousand. You buy one.',
  },
};
// The computers for the desk have their name in balance.json.
export const DESK_LINES = {
  fastLaptop: 'Thin and quick. It fits in your schoolbag.',
  bladeLaptop: 'A real graphics chip under the keys. Do not put it on your knees.',
  gamingPc: 'They call it a gaming PC. You will not play.',
  proPc: 'A workstation cooled by water. The strongest thing that still fits on a desk.',
};
// What can break. alert: on your phone. line: over the machine. todo: what your hands do.
export const FAULTS = {
  hot: {
    alert: {
      title: 'Too hot: a machine stopped',
      text: 'It switched itself off to save itself. Open it and look at the fans.',
    },
    line: 'It stopped before it could burn. The fans are full of dust.',
    todo: 'Tap the fans until the dust is gone',
  },
  disk: {
    alert: {
      title: 'A disk in your server is broken',
      text: 'One light is red. The server works at half speed until you change the disk.',
    },
    line: 'One disk is broken, so the server is slow.',
    todo: 'Find the red light and pull that disk out',
  },
  cable: {
    alert: { title: 'A graphics card went dark', text: 'It gets no power. Somebody walked past the cables.' },
    line: 'This card gets no power. Its cable is loose.',
    todo: 'Take the dark card out and push it in again',
  },
};
export const MODES = {
  quiet: ['Quiet', 'Cool and slow. The whole house sleeps.'],
  normal: ['Normal', 'What the box promises.'],
  turbo: ['Turbo', 'A quarter more compute, a lot more electricity. The fuse may not survive.'],
};
