// The desks and chairs you can buy for your setup. Every one is made in the two colours you choose.
import { SEAT } from './art/art.js';

export const COLORS = {
  black: '#1b1d23',
  white: '#eef0f4',
  grey: '#8d95a3',
  walnut: '#5f3a24',
  oak: '#c98d55',
  red: '#e0342b',
  orange: '#ff8a3c',
  gold: '#f2b233',
  green: '#2f9e5b',
  mint: '#7fd8be',
  blue: '#2f6fe0',
  navy: '#22335f',
  violet: '#8b4be0',
  pink: '#ff7fb0',
};
const FLAT = { r: 0 },
  STEEL = '#c3c9d2',
  DARK = '#2b2e38',
  WHITE = '#eef0f4';

/* ---- desks ---- */
// Each desk fills the place of the desk that the home has: w wide, d deep, its top at height y. top and legs: the two colours.
// k takes the solid parts, lit the parts that shine in your colour, glass the parts you can see through.
export const DESKS = {
  oakDesk: {
    colors: ['oak', 'walnut'],
    build({ k }, { w, d, y }, top, legs) {
      k.box(w, 0.06, d, 0, y - 0.06, 0, top, { r: 0.02 });
      for (const z of [-0.3, 0, 0.3]) k.box(w - 0.04, 0.002, 0.007, 0, y, z * d, legs, FLAT);
      for (const x of [-1, 1]) {
        for (const z of [-1, 1])
          k.rod(
            [x * (w / 2 - 0.05), 0, z * (d / 2 - 0.05)],
            [x * (w / 2 - 0.14), y - 0.05, z * (d / 2 - 0.12)],
            0.028,
            legs,
            8,
          );
        k.box(0.04, 0.05, d - 0.24, x * (w / 2 - 0.13), y - 0.11, 0, legs, FLAT);
      }
      k.box(w - 0.26, 0.05, 0.03, 0, y - 0.11, -d / 2 + 0.12, legs, FLAT);
    },
  },
  gamerDesk: {
    colors: ['black', 'red'],
    build({ k, lit }, { w, d, y }, top, legs) {
      k.box(w, 0.035, d, 0, y - 0.035, 0, top, { r: 0.012 });
      // a second line of colour along the front and the sides
      k.box(w - 0.3, 0.02, 0.02, 0, y - 0.052, d / 2 - 0.03, legs, FLAT);
      lit.box(w - 0.02, 0.008, 0.006, 0, y - 0.022, d / 2, WHITE, FLAT);
      for (const x of [-1, 1]) {
        const px = x * (w / 2 - 0.11);
        lit.box(0.006, 0.008, d - 0.02, x * (w / 2), y - 0.022, 0, WHITE, FLAT);
        k.box(0.08, 0.03, d - 0.02, px, 0, 0, legs, { r: 0.012 }).box(
          0.08,
          0.03,
          d - 0.1,
          px,
          y - 0.065,
          0,
          legs,
          FLAT,
        );
        k.rod([px, 0.02, d / 2 - 0.12], [px, y - 0.05, -d / 2 + 0.16], 0.034, legs, 4);
        k.rod([px, 0.02, -d / 2 + 0.12], [px, y * 0.5, -0.01], 0.026, DARK, 4);
        lit.rod([px + x * 0.034, 0.1, d / 2 - 0.16], [px + x * 0.034, y - 0.12, -d / 2 + 0.2], 0.006, WHITE, 4);
      }
      k.box(w - 0.2, 0.09, 0.02, 0, y - 0.17, -d / 2 + 0.1, DARK, FLAT);
    },
  },
  standDesk: {
    colors: ['white', 'grey'],
    build({ k, lit }, { w, d, y }, top, legs) {
      k.box(w, 0.032, d, 0, y - 0.032, 0, top, { r: 0.014 });
      k.box(w - 0.4, 0.045, 0.07, 0, y - 0.078, -0.02, legs, FLAT);
      for (const x of [-1, 1]) {
        const px = x * (w / 2 - 0.2);
        k.box(0.075, 0.028, d - 0.03, px, 0, 0, legs, { r: 0.012 });
        k.box(0.085, y * 0.55, 0.06, px, 0.02, -0.02, legs, FLAT).box(
          0.062,
          y * 0.5,
          0.042,
          px,
          y * 0.45,
          -0.02,
          STEEL,
          FLAT,
        );
      }
      k.box(w - 0.5, 0.05, 0.12, 0, y - 0.15, -d / 2 + 0.12, DARK, FLAT); // where the cables lie
      // up and down
      k.box(0.12, 0.022, 0.05, w / 2 - 0.24, y - 0.055, d / 2 - 0.02, DARK, FLAT);
      lit.box(0.05, 0.012, 0.002, w / 2 - 0.26, y - 0.05, d / 2 + 0.006, WHITE, FLAT);
    },
  },
  glassDesk: {
    colors: ['mint', 'black'],
    build({ k, glass }, { w, d, y }, top, legs) {
      glass.box(w, 0.018, d, 0, y - 0.018, 0, top, FLAT);
      for (const x of [-1, 1]) {
        const px = x * (w / 2 - 0.06);
        for (const z of [-1, 1]) {
          k.box(0.035, y - 0.02, 0.035, px, 0, z * (d / 2 - 0.06), legs, FLAT);
          k.cyl(0.026, 0.026, 0.006, px, y, z * (d / 2 - 0.06), STEEL, { seg: 10 });
        }
        k.box(0.03, 0.03, d - 0.12, px, y - 0.05, 0, legs, FLAT).box(0.03, 0.03, d - 0.12, px, 0.12, 0, legs, FLAT);
      }
      for (const z of [-1, 1]) k.box(w - 0.12, 0.03, 0.03, 0, y - 0.05, z * (d / 2 - 0.06), legs, FLAT);
      glass.box(w - 0.18, 0.014, d - 0.2, 0, 0.15, -0.02, top, FLAT); // a shelf below
    },
  },
  bossDesk: {
    colors: ['walnut', 'black'],
    build({ k }, { w, d, y }, top, legs) {
      k.box(w, 0.055, d, 0, y - 0.055, 0, top, { r: 0.016 });
      k.box(w - 0.1, 0.42, 0.025, 0, y - 0.475, -d / 2 + 0.06, top, FLAT);
      for (const x of [-1, 1]) {
        const cw = Math.min(0.36, w * 0.24),
          px = x * (w / 2 - cw / 2 - 0.03);
        k.box(cw, y - 0.075, d - 0.08, px, 0.02, 0, legs, FLAT);
        for (let i = 0; i < 3; i++) {
          const h = (y - 0.12) / 3;
          k.box(cw - 0.03, h - 0.02, 0.018, px, 0.045 + i * h, d / 2 - 0.036, top, { r: 0.006 });
          k.box(cw * 0.4, 0.012, 0.018, px, 0.045 + i * h + h * 0.62, d / 2 - 0.022, '#d9a441', FLAT);
        }
      }
    },
  },
};

/* ---- chairs ---- */
function base(k, color) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2,
      [x, z] = [Math.cos(a) * 0.25, Math.sin(a) * 0.25];
    k.rod([0, 0.08, 0], [x, 0.05, z], 0.02, color, 5).ball(0.06, 0.06, 0.06, x, 0.03, z, '#17191f', { seg: 6 });
  }
  k.cyl(0.03, 0.03, SEAT - 0.14, 0, 0.07, 0, STEEL, { seg: 8 });
}
const arms = (k, x, color, pad) => {
  for (const s of [-1, 1])
    k.box(0.04, 0.16, 0.04, s * x, SEAT, -0.04, color, FLAT).box(0.07, 0.03, 0.25, s * x, SEAT + 0.16, 0.02, pad, {
      r: 0.012,
    });
};
// back: where the stickers go. The middle of the back, how wide and high it is, and how far it leans.
export const CHAIRS = {
  gamingChair: {
    colors: ['black', 'red'],
    back: { y: SEAT + 0.36, z: -0.286, w: 0.32, h: 0.6, lean: 0.14 },
    build(k, main, trim) {
      base(k, DARK);
      k.box(0.46, 0.09, 0.46, 0, SEAT - 0.09, 0.02, main, { r: 0.035 });
      for (const s of [-1, 1]) {
        k.box(0.07, 0.12, 0.44, s * 0.21, SEAT - 0.08, 0.02, trim, { r: 0.03 });
        k.box(0.08, 0.5, 0.09, s * 0.2, SEAT + 0.08, -0.21, trim, { r: 0.03, rx: -0.14, ry: -s * 0.25 });
      }
      arms(k, 0.27, DARK, main);
      k.box(0.36, 0.72, 0.08, 0, SEAT + 0.02, -0.24, main, { r: 0.035, rx: -0.14 });
      k.box(0.26, 0.12, 0.06, 0, SEAT + 0.56, -0.245, trim, { r: 0.028, rx: -0.14 });
      for (const x of [-0.09, 0.09]) k.box(0.03, 0.5, 0.012, x, SEAT + 0.06, -0.193, WHITE, { r: 0, rx: -0.14 });
    },
  },
  meshChair: {
    colors: ['grey', 'black'],
    back: { y: SEAT + 0.33, z: -0.262, w: 0.36, h: 0.46, lean: 0.12 },
    build(k, main, trim) {
      base(k, trim);
      k.box(0.48, 0.07, 0.46, 0, SEAT - 0.07, 0.02, main, { r: 0.03 });
      arms(k, 0.28, trim, trim);
      // thin cloth in a round frame
      k.box(0.42, 0.52, 0.02, 0, SEAT + 0.07, -0.24, main, { r: 0.009, rx: -0.12 });
      const tilt = y => -0.24 - (y - SEAT - 0.33) * 0.12;
      for (const s of [-1, 1])
        k.rod([s * 0.21, SEAT + 0.08, tilt(SEAT + 0.08)], [s * 0.21, SEAT + 0.58, tilt(SEAT + 0.58)], 0.018, trim, 6);
      for (const y of [SEAT + 0.08, SEAT + 0.58]) k.rod([-0.21, y, tilt(y)], [0.21, y, tilt(y)], 0.018, trim, 6);
      k.rod([0, SEAT - 0.05, -0.2], [0, SEAT + 0.16, tilt(SEAT + 0.16) - 0.03], 0.024, trim, 6);
      k.rod([0, SEAT + 0.58, tilt(SEAT + 0.58)], [0, SEAT + 0.68, tilt(SEAT + 0.68)], 0.012, trim, 5);
      k.box(0.28, 0.11, 0.05, 0, SEAT + 0.66, tilt(SEAT + 0.7), main, { r: 0.024, rx: -0.12 });
    },
  },
  bossChair: {
    colors: ['walnut', 'gold'],
    back: { y: SEAT + 0.36, z: -0.325, w: 0.42, h: 0.58, lean: 0.12 },
    build(k, main, trim) {
      base(k, trim);
      k.box(0.54, 0.12, 0.5, 0, SEAT - 0.12, 0.02, main, { r: 0.05 });
      k.box(0.52, 0.76, 0.06, 0, SEAT - 0.02, -0.285, main, { r: 0.028, rx: -0.12 });
      for (let i = 0; i < 3; i++)
        k.box(0.47, 0.21, 0.1, 0, SEAT + 0.05 + i * 0.215, -0.215 - i * 0.026, main, { r: 0.045, rx: -0.12 });
      for (const s of [-1, 1]) {
        k.box(0.05, 0.17, 0.05, s * 0.29, SEAT - 0.03, 0.1, trim, FLAT);
        k.box(0.09, 0.055, 0.36, s * 0.29, SEAT + 0.13, -0.01, main, { r: 0.025 });
      }
    },
  },
  shellChair: {
    colors: ['pink', 'oak'],
    back: { y: SEAT + 0.27, z: -0.25, w: 0.34, h: 0.34, lean: 0.16 },
    build(k, main, trim) {
      for (const x of [-1, 1])
        for (const z of [-1, 1]) k.rod([x * 0.22, 0, z * 0.21], [x * 0.12, SEAT - 0.04, z * 0.1], 0.02, trim, 7);
      k.rod([-0.17, 0.2, -0.16], [0.17, 0.2, 0.16], 0.008, DARK, 5).rod(
        [0.17, 0.2, -0.16],
        [-0.17, 0.2, 0.16],
        0.008,
        DARK,
        5,
      );
      k.box(0.48, 0.055, 0.46, 0, SEAT - 0.055, 0.01, main, { r: 0.026 });
      k.box(0.46, 0.46, 0.04, 0, SEAT + 0.03, -0.225, main, { r: 0.019, rx: -0.16 });
      for (const s of [-1, 1]) k.box(0.035, 0.2, 0.3, s * 0.235, SEAT - 0.03, -0.08, main, { r: 0.016, rz: -s * 0.12 });
    },
  },
};
