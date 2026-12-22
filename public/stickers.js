// The stickers you can put on your desk, your chair and your computer. Each is a small drawing of 64 by 64, made here.
// Pages show the drawing itself. The 3D side prints all of them on one sheet, see setup-stickers.js.
const word = (text, color, size, back) =>
  `<rect x="3" y="18" width="58" height="28" rx="7" fill="${back}"/><text x="32" y="${32 + size * 0.36}" text-anchor="middle" font-family="Rubik, Arial, sans-serif" font-weight="900" font-size="${size}" fill="${color}">${text}</text>`;
const eye = (x, y, r = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17191f"/>`;
const DRAW = {
  rocket: `<path fill="#ff5a3c" d="M20 38l-9 11 12-2zM44 38l9 11-12-2z"/><path fill="#eef0f4" d="M32 6c10 8 13 20 11 36H21C19 26 22 14 32 6z"/><circle cx="32" cy="24" r="6" fill="#2f8bff"/><path fill="#ffc83d" d="M25 44h14l-7 15z"/>`,
  flame: `<path fill="#ff4b2b" d="M33 5c3 12 18 17 17 34a18 18 0 0 1-36 1c0-9 6-13 8-21 4 3 6 6 7 10 4-7 5-15 4-24z"/><path fill="#ffc83d" d="M33 32c1 6 8 9 7 17a8.500 8.500 0 0 1-17 0c0-6 7-9 10-17z"/>`,
  bolt: `<path fill="#ffd52e" d="M37 4L13 36h15l-5 24 27-34H34z"/>`,
  star: `<path fill="#ffc83d" d="M32 5l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 25l20-2z"/>`,
  heart: `<path fill="#ff3f6b" d="M32 57C10 40 6 30 8 20c3-12 19-13 24-1 5-12 21-11 24 1 2 10-2 20-24 37z"/><path fill="#ff8fa9" d="M16 18c3-3 7-2 9 1-4 0-7 3-8 8-3-3-3-7-1-9z"/>`,
  crown: `<path fill="#ffc83d" d="M7 18l13 12L32 9l12 21 13-12-5 33H12z"/><path fill="#ff4b6b" d="M29 38h6v6h-6z"/><path fill="#2f8bff" d="M17 39h5v5h-5zM42 39h5v5h-5z"/>`,
  lion: `<circle cx="32" cy="32" r="27" fill="#b5541c"/><circle cx="32" cy="34" r="19" fill="#ffc061"/>${eye(25, 31)}${eye(39, 31)}<path fill="#5a2a12" d="M27 38h10l-5 6zM31 44h2v5h-2z"/>`,
  cat: `<path fill="#23262e" d="M10 8l14 9h16l14-9v30a22 20 0 0 1-44 0z"/><path fill="#7ee05e" d="M17 29h11l-5 8zM36 29h11l-6 8z"/><path fill="#ff8fa9" d="M29 41h6l-3 4z"/>`,
  smile: `<circle cx="32" cy="32" r="26" fill="#ffd52e"/><path fill="#17191f" d="M10 24h20v8a8 8 0 0 1-16 0zM34 24h20l-4 8a8 8 0 0 1-16 0z"/><path fill="none" stroke="#17191f" stroke-width="3.500" d="M21 45q11 8 22 0"/>`,
  skull: `<path fill="#eef0f4" d="M32 6c17 0 26 11 25 25-1 9-6 12-9 14v12H16V45c-3-2-8-5-9-14C6 17 15 6 32 6z"/><circle cx="21" cy="31" r="7" fill="#17191f"/><circle cx="43" cy="31" r="7" fill="#17191f"/><path fill="#17191f" d="M29 42l3-6 3 6zM24 50h3v7h-3zM31 50h3v7h-3zM38 50h3v7h-3z"/>`,
  alien: `<path fill="#7ee05e" d="M32 6c16 0 25 9 24 23-1 13-15 29-24 29S9 42 8 29C7 15 16 6 32 6z"/><path fill="#17191f" d="M13 28c8-1 14 4 15 13-9 1-15-4-15-13zM51 28c-8-1-14 4-15 13 9 1 15-4 15-13z"/>`,
  robot: `<path fill="#8d95a3" d="M30 4h4v10h-4z"/><circle cx="32" cy="6" r="4" fill="#ff4b2b"/><rect x="9" y="14" width="46" height="38" rx="9" fill="#4fa3ff"/><rect x="15" y="22" width="34" height="15" rx="6" fill="#17191f"/><circle cx="24" cy="29.500" r="4" fill="#7ff0ff"/><circle cx="40" cy="29.500" r="4" fill="#7ff0ff"/><path fill="#eef0f4" d="M22 42h20v4H22z"/>`,
  pad: `<path fill="#6a3fd0" d="M18 18h28c9 0 14 10 14 24 0 9-8 10-13 3l-4-5H21l-4 5C12 52 4 51 4 42c0-14 5-24 14-24z"/><path fill="#fff" d="M18 24h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/><circle cx="42" cy="35" r="3.500" fill="#ffc83d"/><circle cx="49" cy="28" r="3.500" fill="#ff4b6b"/>`,
  music: `<path fill="#ff3f8f" d="M22 12l32-7v36a9 8 0 1 1-6-7V19l-20 4v25a9 8 0 1 1-6-7z"/>`,
  phones: `<path fill="none" stroke="#17191f" stroke-width="7" d="M12 38v-6a20 20 0 0 1 40 0v6"/><rect x="5" y="34" width="14" height="22" rx="6" fill="#00b8a3"/><rect x="45" y="34" width="14" height="22" rx="6" fill="#00b8a3"/>`,
  ball: `<circle cx="32" cy="32" r="26" fill="#fff"/><path fill="#17191f" d="M32 21l11 8-4 13H25l-4-13zM32 6l8 5-8 6-8-6zM7 27l3-9 9 1-3 9zM57 27l-3-9-9 1 3 9zM16 53l-1-10 9 3 1 10zM48 53l1-10-9 3-1 10z"/>`,
  coffee: `<path fill="none" stroke="#c98d55" stroke-width="5" d="M44 27h6a7 7 0 0 1 0 15h-7"/><path fill="#c98d55" d="M10 22h36v22a13 13 0 0 1-13 13H23a13 13 0 0 1-13-13z"/><path fill="none" stroke="#8d95a3" stroke-width="4" stroke-linecap="round" d="M20 15q-4-5 0-9M30 15q-4-5 0-9"/>`,
  planet: `<circle cx="32" cy="32" r="18" fill="#ff8a3c"/><path fill="#ffb46b" d="M16 25h31l2 5H15z"/><ellipse cx="32" cy="34" rx="29" ry="7" fill="none" stroke="#8b4be0" stroke-width="5" transform="rotate(-18 32 34)"/>`,
  flag: `<path fill="#157a4b" d="M4 14h19v36H4z"/><path fill="#d3202f" d="M23 14h18v36H23z"/><path fill="#ffd52e" d="M41 14h19v36H41zM32 24l2.500 5.500 6 .7-4.500 4 1.300 6-5.300-3-5.300 3 1.300-6-4.500-4 6-.7z"/>`,
  code: `<rect x="4" y="11" width="56" height="42" rx="8" fill="#17191f"/><path fill="none" stroke="#7ee05e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M20 24l-8 8 8 8M44 24l8 8-8 8"/><path stroke="#ffc83d" stroke-width="5" stroke-linecap="round" d="M36 21l-8 22"/>`,
  hustle: word('HUSTLE', '#17191f', 13.5, '#ffc83d'),
  shipit: word('SHIP IT', '#fff', 14, '#ff4b2b'),
  gg: word('GG', '#7ff0ff', 25, '#3a2380'),
  boss: word('BOSS', '#ffc83d', 18, '#17191f'),
};
export const STICKERS = Object.keys(DRAW);
// With a white edge around it, as if it was cut out of paper
export const cut = id => `<g stroke="#fff" stroke-width="7" stroke-linejoin="round">${DRAW[id]}</g>${DRAW[id]}`;
export const stickerSvg = id => `<svg viewBox="-3 -3 70 70" aria-hidden="true">${cut(id)}</svg>`;
