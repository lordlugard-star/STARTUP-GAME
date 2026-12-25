// Something round that you walk around, as a row of small solids. [x, z] is its middle, r how far out, from a0 to a1 in
// half turns: 0 is the front, 0.5 the right side, 1 the back.
const PI = Math.PI;
export const curve = ([x, z], r, a0, a1, half = 0.2, tall = 1, tap) => {
  const n = Math.ceil(((a1 - a0) * PI * r) / 0.25);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * PI,
      u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r;
    return [u - half, v - half, u + half, v + half, tall, tap];
  });
};
