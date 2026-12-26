// Shows a piece of the town that was made before the game starts: public/places/<name>.bin has its shapes, with the light of the
// day and of the night already in the colors. The graphics chip draws the windows, the wood and the paper by itself.
import * as THREE from 'three';
import { fetchRoom, kilobytes } from './baked-room.js';
import { makeSign } from './props-basic.js';

// What every piece of the town shares. dark: 0 by day, 1 at night. light: the color of the sun at this hour.
// eye and focus: the camera and what it looks at. power: how much electricity there is.
const shared = {
  dark: { value: 0 },
  light: { value: new THREE.Color(1, 1, 1) },
  air: { value: new THREE.Color(0xf6d3b4) },
  power: { value: 1 },
  time: { value: 0 },
  focus: { value: new THREE.Vector3() },
};
const DAY = new THREE.Color(1, 1, 1),
  LOW_SUN = new THREE.Color(1.05, 0.84, 0.72), // in the morning and in the evening
  AIR = [new THREE.Color(0.96, 0.84, 0.73), new THREE.Color(0.17, 0.13, 0.26)];

const VERTEX = `
  attribute vec4 day;
  attribute vec4 night; // the last number: which color of your university it takes
  attribute float mat;
  attribute vec2 tex;
  uniform vec3 paint[4];
  varying vec3 dayTone;
  varying vec3 nightTone;
  varying vec3 place;
  varying vec2 at;
  varying float shine;
  varying float kind;
  void main() {
    vec3 own = paint[int(night.a * 255. + .5)];
    dayTone = day.rgb * own;
    nightTone = night.rgb * own;
    shine = day.a;
    kind = mat;
    at = (tex * 65535. - 32768.) / 64.;
    vec4 w = modelMatrix * vec4(position, 1.);
    place = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
// Kinds of surface, with the numbers of the tool that makes the town. 30 and up are walls with windows.
const FRAGMENT = `
  precision highp float;
  uniform float dark;
  uniform float power;
  uniform float time;
  uniform vec3 light;
  uniform vec3 air;
  uniform vec3 focus;
  varying vec3 dayTone;
  varying vec3 nightTone;
  varying vec3 place;
  varying vec2 at;
  varying float shine;
  varying float kind;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float line(float x, float w) {
    float d = fwidth(x), a = abs(fract(x - .5) - .5);
    return (1. - smoothstep(w, w + d * 1.2, a)) * min(1., w * 2.5 / max(d, .0001));
  }
  float fill(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }
  // 30 normal, 31 bands, 32 arches, 33 round, 35 shop windows
  vec3 windows(vec3 c, int m) {
    vec2 cell = m == 31 ? vec2(2.4, 3.2) : m == 32 ? vec2(2.6, 3.8) : m == 33 ? vec2(2.7, 2.9) : m == 35 ? vec2(3., 4.2) : vec2(1.7, 3.);
    vec2 u = at / cell, i = floor(u), f = fract(u), w = fwidth(u) * .7 + .004;
    float pane, frame;
    if (m == 31) {
      pane = fill(f.y, .3, .86, w.y) * (1. - .75 * line(u.x, .018));
      frame = fill(f.y, .24, .3, w.y);
    } else if (m == 32) {
      vec2 r = (f - vec2(.5, .52)) * cell;
      float d = r.y > 0. ? length(r) : abs(r.x);
      pane = (1. - smoothstep(.86, .86 + w.x * 2.6, d)) * smoothstep(.1 - w.y, .1 + w.y, f.y);
      frame = (1. - smoothstep(1.02, 1.02 + w.x * 2.7, d)) * smoothstep(.06 - w.y, .06 + w.y, f.y) - pane;
    } else if (m == 33) {
      float d = length((f - .5) * cell);
      pane = 1. - smoothstep(.82, .82 + w.x * 2.7, d);
      frame = 1. - smoothstep(1.02, 1.02 + w.x * 2.7, d) - pane;
    } else if (m == 35) {
      pane = fill(f.x, .04, .96, w.x) * fill(f.y, .05, .8, w.y) * (1. - .8 * line(f.x * 2., .02));
      frame = fill(f.y, .8, .88, w.y);
    } else {
      pane = fill(f.x, .17, .83, w.x) * fill(f.y, .2, .86, w.y);
      frame = fill(f.x, .1, .9, w.x) * fill(f.y, .13, .92, w.y) - pane;
    }
    float far = smoothstep(.35, 1.1, max(w.x, w.y)), a = hash(i + 3.7), b = hash(i * 1.7 + 5.1);
    pane = mix(pane, .5, far);
    frame = mix(frame, .1, far);
    vec3 glass = vec3(.42, .56, .66) + c * .12,
      room = b < .62 ? vec3(1., .76, .42) : b < .85 ? vec3(1., .88, .68) : vec3(.72, .86, 1.);
    float home = mix(step(m == 35 ? .05 : .4, a) * (.72 + .35 * b) * (.75 + .35 * f.y), .45, far) * power;
    c = mix(c, c * 1.12 + .03, frame);
    return mix(c, mix(glass * light, mix(c * .3 + vec3(.02, .03, .07), room, home), dark), pane);
  }
  void main() {
    vec3 toEye = cameraPosition - place;
    float away = length(toEye);
    #ifdef NEAR
      // What stands between the camera and you gets holes, so that you always see yourself.
      vec3 ray = focus - cameraPosition;
      float far = length(ray), along = dot(-toEye, ray) / far;
      if (place.y > 1. && along < far - 2.5) {
        float side = length(toEye + ray * (along / far));
        if (side < 2.6 && hash(floor(gl_FragCoord.xy)) > smoothstep(1.2, 2.6, side)) discard;
      }
    #endif
    vec3 c = mix(dayTone * light, nightTone * (.2 + .8 * power), dark);
    int m = int(kind + .5);
    if (m >= 30) c = windows(c, m);
    else if (m == 21) { // the code on the big screen
      vec2 i = floor(at / vec2(.62, 1.05)), f = fract(at / vec2(.62, 1.05));
      float row = hash(vec2(i.y, 2.)), from = floor(hash(vec2(floor(i.y * .5), 9.)) * 5.) * 2., word = floor(i.x * .24 + row * 7.);
      float on = step(from, i.x) * step(i.x, min(54., from + 6. + row * 32.)) * step(.16, hash(vec2(word, i.y)));
      on *= step(.28, f.y) * step(f.y, .72) * step(.1, row);
      float h = hash(vec2(word, i.y + 20.));
      vec3 ink = h < .3 ? vec3(1., .48, .42) : h < .55 ? vec3(.98, .8, .35) : h < .8 ? vec3(.45, .85, .95) : vec3(.92, .94, 1.);
      c = mix(vec3(.06, .09, .2), ink, on * .92) * (.3 + .7 * power);
    }
    #ifdef FINE
      float px = length(fwidth(at)), fine = 1. - smoothstep(.02, .14, px), mid = 1. - smoothstep(.1, .9, px), k = 0.;
      if (m == 1) { // planks
        float r = floor(at.y / .42), o = hash(vec2(r, 3.)) * 3., t = hash(vec2(r, floor((at.x + o) / 3.6)));
        k = (t - .5) * .14 * mid + (noise(vec2(at.x * 1.4 + t * 30., at.y * 16.)) - .5) * .1 * fine - .24 * line(at.y / .42, .02) * mid;
      } else if (m == 5) k = (noise(at * .6) - .5) * .07 + (noise(at * 9.) - .5) * .03 * fine; // paint
      else if (m == 6) k = (noise(at * 40.) - .5) * .08 * fine; // cloth
      else if (m == 9) k = (noise(vec2(at.x * .12, at.y * 1.7)) - .5) * .2 + (noise(vec2(at.x * .5, at.y * 9.)) - .5) * .1 * mid; // wood
      else if (m == 19) k = (noise(at * 1.6 + place.xz) - .5) * .3 + (noise(at * 5.5) - .5) * .26 * mid; // leaves
      else if (m == 11) { // water
        float w = noise(place.xz * .55 + time * .22) + noise(place.xz * 1.2 - time * .3) * .6;
        c += vec3(1., 1., .95) * pow(1. - abs(w - .8), 10.) * .2 * (1. - dark * .7);
        k = (w - .8) * .07;
      } else if (m == 22) { // lined paper
        k = (noise(at * 3.) - .5) * .03;
        c = mix(c, c * vec3(.55, .7, .95), line(at.y / 2.4, .022) * .8);
      } else if (m == 28) { // the cutting mat
        float small = max(line(at.x, .012), line(at.y, .012)) * mid * .5, big = max(line(at.x / 5., .006), line(at.y / 5., .006));
        c = mix(c, vec3(.93, .98, .9) * (dot(c, vec3(.45)) + .25), max(small * .35, big * .55));
      }
      c *= 1. + k;
      if (shine > .02) {
        vec3 n = normalize(cross(dFdx(place), dFdy(place)));
        c = mix(c, mix(vec3(.98, .93, .86), vec3(.3, .24, .34), dark), shine * (.08 + .6 * pow(1. - abs(dot(toEye / away, n)), 4.)));
      }
    #endif
    gl_FragColor = vec4(mix(c, air, 1. - exp(-pow(away * .0024, 1.6))), 1.);
  }`;
// Things that move are lit in a simple way.
const MOVES = [
  `attribute vec3 day;
  attribute vec3 night;
  uniform float dark;
  uniform float power;
  uniform vec3 light;
  varying vec3 tone;
  void main() {
    tone = mix(day * light, night * (.2 + .8 * power), dark);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`,
  'precision highp float; varying vec3 tone; void main() { gl_FragColor = vec4(tone, 1.); }',
];

// The file: the length of the head, the head as JSON, then the numbers in this order, and at the end what is not a plain shape.
function read(buf) {
  const size = new Uint32Array(buf, 0, 1)[0],
    json = (from, n) => JSON.parse(new TextDecoder().decode(new Uint8Array(buf, from, n))),
    { v, t, glass, lo, sc } = json(4, size);
  let at = 4 + size;
  const next = (Kind, n) => {
    const a = new Kind(buf, at, n);
    at += a.byteLength;
    return a;
  };
  const index = next(Uint32Array, t * 3),
    panes = next(Float32Array, glass * 7),
    packed = next(Uint16Array, v * 4), // x, y, z and the kind of surface
    tex = next(Uint16Array, v * 2),
    day = next(Uint8Array, v * 4),
    night = next(Uint8Array, v * 4),
    rest = next(Uint32Array, 1)[0],
    place = new Float32Array(v * 3),
    mat = new Uint8Array(v);
  for (let i = 0; i < v; i++) {
    for (let k = 0; k < 3; k++) place[i * 3 + k] = packed[i * 4 + k] * sc[k] + lo[k];
    mat[i] = packed[i * 4 + 3];
  }
  return { index, panes, tex, day, night, place, mat, ...json(at, rest) };
}

// Returns a group that is empty until the file is there. campus: the name and the colors of your university.
export function loadDesk(name, { low = false, campus } = {}) {
  const group = new THREE.Group(),
    paint = { value: [1, 1, 1, 1].map(() => new THREE.Color(1, 1, 1)) },
    turning = [], // fans and the crane
    flying = []; // paper planes
  let state = 'coming',
    gone = false,
    board = null, // where the name of the university is written
    lit = []; // the signs that get darker at night
  const own = m => {
    m.userData.own = true;
    group.add(m);
    return m;
  };
  const write = s => {
    const m = makeSign(s.id === 'campus' ? campus?.name || 'University' : s.text, s),
      map = m.material.map;
    m.material.dispose();
    m.material = new THREE.MeshBasicMaterial({ map, transparent: !s.back });
    m.position.set(...s.at);
    m.rotation.y = s.ry;
    if (!s.lit) lit.push(m.material);
    if (s.id === 'campus') board = { m, s };
    return own(m);
  };
  const setCampus = to => {
    campus = to;
    const { wall = 0xe0a458, trim = 0x9c4a2e, roof = 0xa5583f } = to || {};
    // The file has the colors as they are on the screen, so these are too.
    [wall, trim, roof].forEach((c, i) => paint.value[i + 1].setHex(c, THREE.LinearSRGBColorSpace));
    if (!board) return;
    const { m, s } = board;
    lit = lit.filter(x => x !== m.material);
    m.removeFromParent();
    m.geometry.dispose();
    m.material.map.dispose();
    m.material.dispose();
    write(s);
  };
  setCampus(campus);

  // A small shape with its own colors for the day and the night.
  const small = ({ p, a, b }) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('day', new THREE.BufferAttribute(new Uint8Array(a), 3, true));
    g.setAttribute('night', new THREE.BufferAttribute(new Uint8Array(b), 3, true));
    const m = new THREE.Mesh(g, moving);
    m.userData.own = true;
    return m;
  };
  const moving = new THREE.ShaderMaterial({ vertexShader: MOVES[0], fragmentShader: MOVES[1], uniforms: shared });
  const build = data => {
    const g = new THREE.BufferGeometry(),
      solid = near =>
        new THREE.ShaderMaterial({
          vertexShader: VERTEX,
          fragmentShader: FRAGMENT,
          uniforms: { ...shared, paint },
          defines: { ...(low ? {} : { FINE: 1 }), ...(near ? { NEAR: 1 } : {}) },
        }),
      kinds = [solid(false), solid(true)];
    g.setAttribute('position', new THREE.BufferAttribute(data.place, 3));
    g.setAttribute('mat', new THREE.BufferAttribute(data.mat, 1));
    g.setAttribute('tex', new THREE.BufferAttribute(data.tex, 2, true));
    g.setAttribute('day', new THREE.BufferAttribute(data.day, 4, true));
    g.setAttribute('night', new THREE.BufferAttribute(data.night, 4, true));
    g.setIndex(new THREE.BufferAttribute(data.index, 1));
    // The town comes in blocks, and only the ones that you can see are drawn.
    for (const [from, count, x, y, z, r, near] of data.chunks) {
      const p = new THREE.BufferGeometry();
      for (const [k, a] of Object.entries(g.attributes)) p.setAttribute(k, a);
      p.setIndex(g.index);
      p.setDrawRange(from * 3, count * 3);
      p.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r);
      own(new THREE.Mesh(p, kinds[near])).matrixAutoUpdate = false;
    }
    if (data.panes.length) {
      const all = new THREE.InterleavedBuffer(data.panes, 7),
        p = new THREE.BufferGeometry();
      p.setAttribute('position', new THREE.InterleavedBufferAttribute(all, 3, 0));
      p.setAttribute('color', new THREE.InterleavedBufferAttribute(all, 4, 3));
      own(
        new THREE.Mesh(p, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })),
      ).renderOrder = 2;
    }
    data.signs.forEach(write);
    for (const s of data.spins) {
      const base = new THREE.Group(),
        m = small(s);
      base.position.set(...s.at);
      base.rotation.y = s.ry;
      base.add(m);
      group.add(base);
      turning.push({ m, ...s });
    }
    for (const s of low ? [] : data.movers) {
      const way = new THREE.CatmullRomCurve3(
        s.path.map(p => new THREE.Vector3(...p)),
        s.closed,
      );
      for (let i = 0; i < s.n; i++) {
        const m = small(s);
        group.add(m);
        flying.push({ m, way, sec: s.sec, from: i / s.n });
      }
    }
    return { cars: data.cars.map(s => group.add(small(s)).children.at(-1)) };
  };
  // Without the town there is no game outside, so this goes on until it is there.
  const get = () =>
    fetchRoom(name, read).catch(() => {
      state = 'failed';
      return new Promise(ok => setTimeout(ok, 5000)).then(() => (gone ? null : get()));
    });
  // One moment later, because the game may choose another area first.
  const ready = new Promise(ok =>
    Promise.resolve().then(async () => {
      const data = gone ? null : await get();
      if (gone || !data) return;
      state = 'here';
      ok(build(data));
    }),
  );
  let clock = 0;
  const look = new THREE.Vector3();
  return {
    group,
    ready,
    setCampus,
    // What to tell the player as long as it is not there.
    wait: () =>
      state === 'here'
        ? ''
        : state === 'failed'
          ? 'The town did not load. Check your internet. Trying again…'
          : `Setting up the desk… ${kilobytes(name)} KB`,
    tick(dt) {
      clock += dt;
      shared.time.value = clock;
      for (const { m, axis, sec, sway } of turning) {
        const turn = (clock / sec) * Math.PI * 2;
        m.rotation[axis] = sway ? Math.sin(turn) * sway : turn % (Math.PI * 2);
      }
      for (const { m, way, sec, from } of flying) {
        const k = (clock / sec + from) % 1;
        way.getPointAt(k, m.position);
        way.getTangentAt(k, look);
        m.lookAt(look.add(m.position));
      }
    },
    night(dark) {
      for (const m of lit) m.color.setScalar(1 - dark * 0.22);
    },
    dispose() {
      gone = true;
      group.traverse(m => {
        m.geometry?.dispose();
        m.material?.map?.dispose();
        m.material?.dispose();
      });
    },
  };
}

// The light of the whole town at this hour. focus: what the camera looks at.
export function lightDesk(hour, dark, power, focus) {
  const low = Math.max(0, 1 - Math.abs(hour - 18.3) / 1.7, 1 - Math.abs(hour - 6.6) / 1.3);
  shared.dark.value = dark;
  shared.power.value = power;
  shared.light.value.lerpColors(DAY, LOW_SUN, low);
  shared.air.value.lerpColors(AIR[0], AIR[1], dark);
  if (focus) shared.focus.value.copy(focus);
}
