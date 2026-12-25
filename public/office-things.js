// Two things of the small office: the clock and the fan. See office-rooms.js.
import { addItems } from './art/art.js';

const INK = '#2c2a45',
  WHITE = '#f7f4ee',
  RED = '#c8392f',
  FLAT = { r: 0 };

addItems(({ Kit }) => {
  const done = (G, k) => (G.add(k.mesh()), {});
  return {
    hallClock: {
      label: 'Clock',
      size: [0.36, 0.36, 0.05],
      build(o, G) {
        const k = new Kit(),
          turn = { rx: Math.PI / 2, seg: 20 };
        k.cyl(0.19, 0.19, 0.05, 0, -0.025, 0.02, INK, turn);
        k.cyl(0.165, 0.165, 0.054, 0, -0.027, 0.022, WHITE, turn);
        k.box(0.014, 0.12, 0.006, 0, 0, 0.052, INK, FLAT);
        k.box(0.09, 0.014, 0.006, 0.04, -0.007, 0.052, RED, FLAT);
        return done(G, k);
      },
    },
    ceilingFan: {
      label: 'Ceiling fan',
      size: [1.5, 2.7, 1.5],
      build(o, G) {
        const k = new Kit();
        k.cyl(0.016, 0.016, 0.35, 0, 2.42, 0, '#5a626c', { seg: 6 });
        k.cyl(0.1, 0.12, 0.1, 0, 2.34, 0, '#5a626c', { seg: 14 });
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + 0.4;
          k.box(0.62, 0.012, 0.12, Math.cos(a) * 0.4, 2.38, -Math.sin(a) * 0.4, '#b98a5a', { r: 0, ry: a });
        }
        G.add(k.mesh(undefined, false));
        return {};
      },
    },
  };
});
