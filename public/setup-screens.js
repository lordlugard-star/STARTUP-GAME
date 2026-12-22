// What the screens of your setup show, painted on one small canvas about ten times a second.
// Every screen on the desk shows a part of the same picture, so six screens make one wall.
import * as THREE from 'three';

const W = 512,
  H = 256,
  FONT = 'Rubik, sans-serif';
const chance = n => {
  const v = Math.sin(n * 127.1 + 3.7) * 43758.5;
  return v - Math.floor(v);
};
const short = n =>
  n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.floor(n / 1e3) + 'k' : String(Math.floor(n));

function fill(c, color) {
  c.fillStyle = color;
  c.fillRect(0, 0, W, H);
}

const PAINT = {
  // Lines of code that climb while you look at them, and a list of files at the side.
  code(c, t) {
    fill(c, '#12142b');
    const colors = ['#ffc83d', '#8ec3e6', '#ff7d6b', '#c9a2ff', '#7ee0a1', '#e8e6f5'],
      LINE = 16,
      up = t * 14,
      first = Math.floor(up / LINE);
    for (let i = 0; i <= H / LINE + 1; i++) {
      const n = first + i,
        y = i * LINE - (up % LINE) + 4,
        inside = Math.floor(chance(n >> 1) * 4) * 18;
      c.fillStyle = '#3d4170';
      c.fillRect(112, y, 10, 5);
      if (chance(n + 0.5) < 0.14) continue; // an empty line
      let x = 136 + inside;
      for (let k = 0; k < 2 + chance(n) * 4; k++) {
        const w = 18 + chance(n * 7 + k) * 56;
        c.fillStyle = colors[Math.floor(chance(n * 3 + k) * colors.length)];
        c.fillRect(x, y, w, 7);
        x += w + 9;
      }
    }
    c.fillStyle = '#1c1f3f';
    c.fillRect(0, 0, 100, H);
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i === 3 ? '#ffc83d' : '#5b61a0';
      c.fillRect(12 + (i % 4 ? 14 : 0), 14 + i * 20, 34 + chance(i) * 36, 7);
    }
  },

  // Your own startup, with the real numbers of the game.
  startup(c, t, { name, users, days }) {
    fill(c, '#0b2b33');
    c.strokeStyle = '#174651';
    c.lineWidth = 1;
    for (let y = 40; y < H; y += 36) {
      c.beginPath();
      c.moveTo(0, y + 0.5);
      c.lineTo(W, y + 0.5);
      c.stroke();
    }
    const list = days.length > 1 ? days : [0, users],
      top = Math.max(1, ...list) * 1.1,
      at = i => [(i / (list.length - 1)) * W, H - 12 - (list[i] / top) * 120],
      line = () => list.forEach((_, i) => (i ? c.lineTo(...at(i)) : c.moveTo(...at(i))));
    c.beginPath();
    line();
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.fillStyle = '#13807b88';
    c.fill();
    c.beginPath();
    line();
    c.strokeStyle = '#49e0c4';
    c.lineWidth = 5;
    c.stroke();
    // a light that runs along the line
    const p = ((t * 0.16) % 1) * (list.length - 1),
      a = at(Math.floor(p)),
      b = at(Math.min(list.length - 1, Math.floor(p) + 1)),
      k = p % 1;
    c.beginPath();
    c.arc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 8, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    c.textBaseline = 'top';
    c.textAlign = 'left';
    c.fillStyle = '#fff';
    c.font = `700 38px ${FONT}`;
    c.fillText(name, 22, 18, 290);
    c.textAlign = 'right';
    c.fillStyle = '#ffc83d';
    c.font = `800 58px ${FONT}`;
    c.fillText(short(users), W - 22, 10, 170);
    c.fillStyle = '#a7d6d2';
    c.font = `500 20px ${FONT}`;
    c.fillText('users', W - 22, 70);
  },

  // A trading desk: six panels, three by two. The prices are made up.
  charts(c, t) {
    fill(c, '#0c121c');
    const PW = W / 3,
      PH = H / 2;
    for (let k = 0; k < 6; k++) {
      const x0 = (k % 3) * PW,
        y0 = Math.floor(k / 3) * PH;
      c.save();
      c.beginPath();
      c.rect(x0 + 2, y0 + 2, PW - 4, PH - 4);
      c.clip();
      c.fillStyle = '#111a28';
      c.fillRect(x0, y0, PW, PH);
      c.fillStyle = '#1e2b3f';
      for (let i = 1; i < 4; i++) c.fillRect(x0, y0 + (i * PH) / 4, PW, 1);
      if (k === 2) orders(c, t, x0, y0, PW);
      else prices(c, t, x0, y0, PW, PH, k);
      c.restore();
    }
  },

  // A city at night, seen from a high floor.
  city(c, t) {
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#150f3a');
    sky.addColorStop(0.6, '#5b2a86');
    sky.addColorStop(1, '#ff7a66');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    for (let i = 0; i < 40; i++)
      if (Math.sin(t * 2 + i * 5) > -0.6) c.fillRect(chance(i) * W, chance(i + 60) * 110, 2, 2);
    c.beginPath();
    c.arc(390, 62, 26, 0, 7);
    c.fillStyle = '#ffe9b8';
    c.fill();
    // Three rows of houses. The nearest one moves the fastest.
    ['#3b2468', '#24174a', '#120d2b'].forEach((color, row) => {
      const w = 40 + row * 14,
        move = t * (4 + row * 8),
        first = Math.floor(move / w);
      for (let i = 0; i <= W / w + 1; i++) {
        const n = first + i,
          h = 60 + chance(n + row * 40) * 90 - row * 16,
          x = i * w - (move % w);
        c.fillStyle = color;
        c.fillRect(x, H - h, w - 3, h);
        if (!row) continue;
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < h / 16 - 1; b++)
            if (chance(n * 9 + a * 3 + b * 17 + row) > 0.5) {
              c.fillStyle = chance(n + a + b) > 0.4 ? '#ffd36b' : '#7fe3ff';
              c.fillRect(x + 6 + a * ((w - 12) / 4), H - h + 8 + b * 16, 5, 7);
            }
      }
    });
  },

  // A small game that plays itself: a runner who jumps over boxes.
  game(c, t) {
    fill(c, '#7fd4f0');
    const move = t * 120;
    c.fillStyle = '#fff';
    for (let i = 0; i < 4; i++)
      c.fillRect(((i * 170 - move * 0.2) % 680) + ((i * 170 - move * 0.2) % 680 < -90 ? 680 : 0), 26 + i * 14, 70, 14);
    c.fillStyle = '#5cb86a';
    for (let i = 0; i < 6; i++) {
      const x = i * 130 - ((move * 0.4) % 130);
      c.beginPath();
      c.arc(x, 214, 66, 0, 7);
      c.fill();
    }
    c.fillStyle = '#c9743a';
    c.fillRect(0, 204, W, 52);
    c.fillStyle = '#7ee05e';
    c.fillRect(0, 200, W, 12);
    const GAP = 210,
      off = move % GAP;
    for (let i = 0; i < 4; i++) {
      const x = i * GAP - off + 150;
      c.fillStyle = '#8f4fbf';
      c.fillRect(x, 168, 32, 32);
      c.fillStyle = '#b87be0';
      c.fillRect(x + 5, 173, 22, 8);
      c.fillStyle = '#ffc83d';
      c.beginPath();
      c.ellipse(x + 118, 128 + Math.sin(t * 4 + i) * 5, 9 * Math.abs(Math.cos(t * 4)) + 2, 11, 0, 0, 7);
      c.fill();
    }
    // He stands at x = 130 and is in the air while a box passes under him.
    const gap = ((130 + off - 150 + GAP) % GAP) / GAP,
      near = gap < 0.32 ? gap + 0.32 : gap > 0.68 ? gap - 0.68 : 0,
      y = 156 - Math.sin((near / 0.64) * Math.PI) * 62;
    c.fillStyle = '#e8492f';
    c.fillRect(130, y + 10, 26, 22);
    c.fillStyle = '#6b3f26';
    c.fillRect(132, y - 8, 22, 18);
    c.fillStyle = '#22252c';
    const step = near ? 0 : Math.sin(t * 16) * 7;
    c.fillRect(132 + step, y + 32, 8, 12);
    c.fillRect(146 - step, y + 32, 8, 12);
    c.fillStyle = '#fff';
    c.font = `800 26px ${FONT}`;
    c.textAlign = 'right';
    c.textBaseline = 'top';
    c.fillText(String(Math.floor(move / 10) % 100000).padStart(5, '0'), W - 18, 14);
  },

  // While you work on a big project: its name and how far you are.
  project(c, t, { project }) {
    fill(c, '#1b1440');
    for (let i = 0; i < 90; i++) {
      // sparks that run to the middle
      const life = (chance(i) + t * (0.2 + chance(i + 9) * 0.3)) % 1,
        a = chance(i + 30) * 7,
        r = (1 - life) * 330;
      c.fillStyle = i % 3 ? '#7c5cff' : '#49e0c4';
      c.fillRect(W / 2 + Math.cos(a) * r, 120 + Math.sin(a) * r * 0.55, 3 + life * 3, 3 + life * 3);
    }
    c.textAlign = 'center';
    c.textBaseline = 'top';
    c.fillStyle = '#fff';
    c.font = `800 82px ${FONT}`;
    c.fillText(`${Math.floor(project.part * 100)}%`, W / 2, 66);
    c.font = `600 27px ${FONT}`;
    c.fillText(project.name, W / 2, 24, W - 40);
    c.fillStyle = '#3a2f75';
    c.fillRect(56, 178, W - 112, 22);
    c.fillStyle = '#ffc83d';
    c.fillRect(56, 178, (W - 112) * project.part, 22);
  },
};
export const SHOWS = { code: 'Code', startup: 'My startup', charts: 'Charts', game: 'A game', city: 'City at night' };

// One panel of prices: candles, or a line with its colour under it.
function prices(c, t, x0, y0, w, h, k) {
  const STEP = 9,
    speed = 0.55 + chance(k) * 0.6,
    now = t * speed,
    first = Math.floor(now),
    n = Math.ceil(w / STEP) + 1,
    price = i =>
      0.5 + 0.22 * Math.sin(i * 0.21 + k * 2) + 0.13 * Math.sin(i * 0.53 + k) + (chance(i + k * 99) - 0.5) * 0.12,
    y = p => y0 + h * (0.88 - p * 0.68),
    x = i => x0 + (i - first - (now % 1)) * STEP;
  if (k % 3 === 1) {
    c.beginPath();
    for (let i = first; i <= first + n; i++) c.lineTo(x(i), y(price(i)));
    c.strokeStyle = ['#ffc83d', '#5cc8ff'][k % 2];
    c.lineWidth = 3;
    c.stroke();
    c.lineTo(x0 + w + 20, y0 + h);
    c.lineTo(x0 - 20, y0 + h);
    c.fillStyle = ['#ffc83d33', '#5cc8ff33'][k % 2];
    return c.fill();
  }
  for (let i = first; i <= first + n; i++) {
    const a = price(i),
      b = price(i + 1),
      up = b > a;
    c.fillStyle = up ? '#2fd18a' : '#ff5a5f';
    c.fillRect(x(i) + 3, y(Math.max(a, b)) - 5, 1.5, Math.abs(y(a) - y(b)) + 10);
    c.fillRect(x(i), y(Math.max(a, b)), 6.5, Math.max(3, Math.abs(y(a) - y(b))));
    c.globalAlpha = 0.35;
    c.fillRect(x(i), y0 + h - chance(i * 3 + k) * 20 - 3, 6.5, 24);
    c.globalAlpha = 1;
  }
}
// Who wants to buy and who wants to sell: bars that keep changing.
function orders(c, t, x0, y0, w) {
  for (let i = 0; i < 12; i++) {
    const part = 0.25 + 0.65 * chance(i * 5 + Math.floor(t * 2 + chance(i) * 3));
    c.fillStyle = i < 6 ? '#ff5a5f66' : '#2fd18a66';
    c.fillRect(x0 + w - w * part * 0.6 - 6, y0 + 8 + i * 9.4, w * part * 0.6, 7);
    c.fillStyle = i < 6 ? '#ff8d90' : '#74e6b4';
    c.fillRect(x0 + 10, y0 + 9 + i * 9.4, 34, 5);
  }
}

export function makeScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d'),
    map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  return {
    map,
    paint(show, t, data) {
      PAINT[data.project ? 'project' : show](c, t, data);
      map.needsUpdate = true;
    },
  };
}
