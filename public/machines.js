// Obsidia, the company that sells compute, and what it sells. Invented, like every company in the game. Only words live
// here. The numbers are under machines and shop in balance.json, and the shapes in machine-models.js and setup.js.
export const COMPANY = { name: 'Obsidia', line: 'We sell the stone. You make the fire.' };
// The shelves of the shop. desk: a computer for your desk, also in the shop of the Homes app.
export const SHELVES = [
  { id: 'desk', name: 'Laptops and workstations', items: ['fastLaptop', 'bladeLaptop', 'gamingPc', 'proPc'] },
  { id: 'cards', name: 'Graphics cards', items: ['halo', 'ember', 'nova'] },
  { id: 'servers', name: 'Servers', items: ['slate', 'monolith'] },
];
export const MACHINES = {
  halo: {
    name: 'Halo',
    kind: 'Card tower',
    line: 'Eight places around a core of light. Empty, it is a lamp. Put cards in it, and it wakes up.',
  },
  ember: {
    name: 'Ember 24',
    kind: 'Graphics card',
    line: 'Two fans and a bad temper. Small enough for a student room, strong enough to scare your electricity meter.',
  },
  nova: {
    name: 'Nova 96',
    kind: 'Graphics card',
    line: 'Three fans in white armour. People order it, and then they wait, and then they tell everybody.',
  },
  slate: {
    name: 'Slate',
    kind: 'Server',
    line: 'One black stone with a wall of small lights. Every light is a sum that somebody needs.',
  },
  monolith: {
    name: 'Monolith',
    kind: 'Server, cooled by water',
    line: 'Taller than Dad. It drinks electricity, breathes water, and thinks all night.',
  },
};
// The computers for the desk have their name in balance.json.
export const DESK_LINES = {
  fastLaptop: 'Thin and quick. It fits in your schoolbag.',
  bladeLaptop: 'A real graphics chip under the keys. Do not put it on your knees.',
  gamingPc: 'They call it a gaming PC. You will not play.',
  proPc: 'A workstation cooled by water. The strongest thing that still fits on a desk.',
};
export const MODES = {
  quiet: ['Quiet', 'Cool and slow. The whole house sleeps.'],
  normal: ['Normal', 'What the box promises.'],
  turbo: ['Turbo', 'A quarter more compute, a lot more electricity. The fuse may not survive.'],
};
