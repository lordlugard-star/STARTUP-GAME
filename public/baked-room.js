// A room that was made before the game starts: public/places/<name>.bin has its shapes, with the light of the day and of the
// night already in the colors. The graphics chip only shows them, without lamps or shadows.
import * as THREE from 'three';

// How a surface looks from close by: planks, stone, cloth and so on. The numbers come from the tool that makes the rooms.
const GRAIN = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float seam(float x, float w) {
    float d = fwidth(x), a = abs(fract(x - .5) - .5);
    return (1. - smoothstep(w, w + d * 1.2, a)) * min(1., w * 2.5 / max(d, .0001));
  }
  vec3 grain(vec3 c, int m, vec2 p, bool flat_) {
    float px = length(fwidth(p)), fine = 1. - smoothstep(.01, .05, px), k = 0., s = 0.;
    if (m == 1 || m == 2) { // planks
      vec2 q = m == 1 ? p : p.yx;
      float r = floor(q.y / .19), o = hash(vec2(r, 3.)) * 2., t = hash(vec2(r, floor((q.x + o) / 2.1)));
      k = (t - .5) * .17 + (noise(vec2(q.x * 2.2 + t * 30., q.y * 34.)) - .5) * .16 * fine;
      k -= .32 * seam(q.y / .19, .02) + .32 * seam((q.x + o) / 2.1, .0025);
    } else if (m == 3 || m == 8) { // marble, and marble in big tiles
      vec2 q = m == 8 ? p + floor(p / 1.2) * 7.3 : p;
      float w = noise(q * 1.1) * 2.2 + noise(q * 3.1) * .8;
      float v = pow(1. - abs(sin((q.x * .9 + q.y * 1.5 + w * 1.5) * 1.7)), 14.);
      v += pow(1. - abs(sin((q.x * 1.7 - q.y * .8 + w * 2.) * 2.3)), 26.) * .5;
      k = (noise(q * 2.) - .5) * .1;
      s = v * (dot(c, vec3(.3, .6, .1)) < .4 ? .34 : -.2);
      if (m == 8) s -= .14 * (seam(p.x / 1.2, .004) + seam(p.y / 1.2, .004));
    } else if (m == 4) { // terrazzo
      vec2 q = p * 13., i = floor(q), f = fract(q);
      float t = hash(i);
      vec2 e = vec2(hash(i + 3.), hash(i + 7.)) * .5 + .25;
      float d = max(abs(f.x - e.x) + abs(f.y - e.y) * .6, abs(f.y - e.y));
      vec3 stone = t < .3 ? vec3(.75, .42, .3) : t < .55 ? vec3(.35, .37, .38) : t < .8 ? vec3(.85, .7, .45) : vec3(1.);
      float on = (1. - smoothstep(.1 + t * .16, .14 + t * .16, d)) * .62 * (1. - smoothstep(.03, .12, px));
      c = mix(c, stone * dot(c, vec3(.33)) * 1.12, on);
    } else if (m == 5) k = (noise(p * 1.3) - .5) * .09 + (noise(p * 5.) - .5) * .05; // plaster
    else if (m == 6) k = (noise(p * 120.) - .5) * .13 * fine + (noise(p * 7.) - .5) * .06; // cloth
    else if (m == 7) { // small tiles
      vec2 q = p / vec2(.16, .08);
      q.x += mod(floor(q.y), 2.) * .5;
      k = (hash(floor(q)) - .5) * .13 - .22 * max(seam(q.x, .03), seam(q.y, .05));
    } else if (m == 9) { // wood
      vec2 q = flat_ ? p : p.yx;
      k = (noise(vec2(q.x * 1.6, q.y * 26.)) - .5) * .2;
    } else if (m == 10) k = (noise(p * 3.) - .5) * .14 + (noise(p * 42.) - .5) * .26 * fine; // grass
    else if (m == 12) k = (noise(p * 60.) - .5) * .16 * fine + (noise(p * 3.) - .5) * .1; // carpet
    else if (m == 14) k = -.2 * step(.5, fract(p.x / .12)); // ribs
    return c * (1. + k) + s;
  }`;
// The windows of the towers around a home that is high up. At night there is light behind some of them.
const WINDOWS = `
  float some(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  vec3 windows(vec3 c, vec2 p, float side) {
    vec2 q = p / vec2(.8, 1.1), i = floor(q), f = fract(q);
    float on = step(.18, f.x) * step(f.x, .82) * step(.22, f.y) * step(f.y, .82), t = some(i + side);
    c *= 1. - on * (.2 - t * .12) * (1. - dark);
    return mix(c, t < .55 ? vec3(1., .78, .45) : vec3(.8, .9, 1.), on * step(.7, some(i * 1.7 + 5.)) * dark * .6);
  }`;
const VERTEX = `
  attribute vec4 day;
  attribute vec4 night;
  attribute float mat;
  uniform float dark;
  varying vec3 tone;
  varying vec3 at;
  varying vec3 place;
  varying float shine;
  varying float kind;
  void main() {
    tone = mix(day.rgb, night.rgb, dark);
    shine = day.a;
    kind = mat;
    at = position;
    vec4 w = modelMatrix * vec4(position, 1.);
    place = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
// MIRROR: the room upside down under a shiny floor. FLOOR: that floor, which lets the mirror image through.
const FRAGMENT = `
  precision highp float;
  uniform float dark;
  uniform vec2 size;
  varying vec3 tone;
  varying vec3 at;
  varying vec3 place;
  varying float shine;
  varying float kind;
  ${WINDOWS}
  #ifdef FINE
  ${GRAIN}
  #endif
  void main() {
    #ifdef MIRROR
      if (at.y < .002) discard;
      vec2 f = mix(cameraPosition, place, cameraPosition.y / (cameraPosition.y - place.y)).xz;
      if (f.x < 0. || f.y < 0. || f.x > size.x || f.y > size.y) discard;
    #endif
    vec3 c = tone, n = normalize(cross(dFdx(at), dFdy(at))), b = abs(n);
    float a = 1.;
    if (kind > 12.5 && kind < 13.5 && b.y < .6) c = windows(c, b.x > b.z ? at.zy : at.xy, floor(at.x * .2));
    #ifdef FINE
      bool up = b.y > .6;
      c = grain(c, int(kind + .5), up ? at.xz : b.x > b.z ? at.zy : at.xy, up);
      vec3 e = normalize(cameraPosition - place);
      float edge = pow(1. - max(0., abs(dot(e, n))), 3.);
      #ifdef FLOOR
        a = 1. - clamp(shine * (.3 + .6 * edge), 0., .8);
      #else
        float sky = smoothstep(-.1, .7, reflect(-e, n).y);
        vec3 around = mix(mix(vec3(.62, .55, .48), vec3(.95, .97, 1.), sky), mix(vec3(.3, .2, .16), vec3(.2, .24, .4), sky), dark);
        c = mix(c, around, shine * (.1 + .75 * edge));
      #endif
    #endif
    gl_FragColor = vec4(c, a);
  }`;

const files = {}; // what was fetched, by name
const came = {}; // how many bytes are here, by name
// Gets the file of a room. Call it early, so that the room is there when you walk in.
// open: how to read it. The town has its own way, see desk.js.
export function fetchRoom(name, open = read) {
  return (files[name] ||= load(name, open, 3).catch(e => {
    delete files[name]; // the next visit tries again
    throw e;
  }));
}
export const kilobytes = name => Math.round((came[name] || 0) / 1000);
// The address starts at the page, not at this file: some hosts serve the scripts from another place.
async function load(name, read, tries) {
  try {
    came[name] = 0;
    const r = await fetch(`places/${name}.bin`);
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    const count = new TransformStream({
      transform(part, out) {
        came[name] += part.length;
        out.enqueue(part);
      },
    });
    const plain = r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'));
    return read(await new Response(plain).arrayBuffer());
  } catch (e) {
    if (tries < 2) throw e;
    await new Promise(ok => setTimeout(ok, 700));
    return load(name, read, tries - 1);
  }
}
// The file: the length of the head, the head as JSON, then the numbers in this order.
function read(buf) {
  const size = new Uint32Array(buf, 0, 1)[0],
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))),
    { v, t, glass, lo, sc } = head;
  let at = 4 + size;
  const next = (Kind, n) => {
    const a = new Kind(buf, at, n);
    at += a.byteLength;
    return a;
  };
  const index = next(Uint32Array, t * 3),
    panes = next(Float32Array, glass * 7),
    packed = next(Uint16Array, v * 4), // x, y, z and the kind of surface
    day = next(Uint8Array, v * 4),
    night = next(Uint8Array, v * 4),
    place = new Float32Array(v * 3),
    mat = new Uint8Array(v);
  for (let i = 0; i < v; i++) {
    for (let k = 0; k < 3; k++) place[i * 3 + k] = packed[i * 4 + k] * sc[k] + lo[k];
    mat[i] = packed[i * 4 + 3];
  }
  return { index, panes, day, night, place, mat, tris: t, floor: head.floor };
}

// The shell of a room, for makeRoom in world.js. o.baked: the name of the file. o.air: the color around the room by day and
// by night. The group is empty until the file is there.
export function makeBaked(o, low) {
  const group = new THREE.Group(),
    dark = { value: 0 },
    size = { value: new THREE.Vector2(o.w, o.d) },
    paint = (defines, transparent = false) =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { dark, size },
        defines: { ...(low ? {} : { FINE: 1 }), ...defines },
        transparent,
      });
  // Something to stand on while the file is on its way.
  const slab = new THREE.Mesh(
    new THREE.PlaneGeometry(o.w, o.d - (o.z0 ?? 0)).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: o.air[1] }),
  );
  slab.position.set(o.w / 2, -0.01, (o.d + (o.z0 ?? 0)) / 2);
  slab.userData.own = true;
  group.add(slab);
  group.userData.light = (_, k) => (dark.value = k);
  // What to tell the player as long as the room is not there.
  let state = 'coming';
  group.userData.wait = () =>
    state === 'here'
      ? ''
      : state === 'failed'
        ? 'This place did not load. Check your internet, go out and come in again.'
        : `Opening this place… ${kilobytes(o.baked)} KB`;
  group.userData.ready = fetchRoom(o.baked).then(
    data => {
      state = 'here';
      slab.visible = false;
      const g = new THREE.BufferGeometry(),
        part = (from, count, material) => {
          const p = new THREE.BufferGeometry();
          for (const [name, a] of Object.entries(g.attributes)) p.setAttribute(name, a);
          p.setIndex(g.index);
          p.setDrawRange(from * 3, count * 3);
          const m = new THREE.Mesh(p, material);
          m.frustumCulled = false;
          m.userData.own = true;
          group.add(m);
          return m;
        };
      g.setAttribute('position', new THREE.BufferAttribute(data.place, 3));
      g.setAttribute('mat', new THREE.BufferAttribute(data.mat, 1));
      g.setAttribute('day', new THREE.BufferAttribute(data.day, 4, true));
      g.setAttribute('night', new THREE.BufferAttribute(data.night, 4, true));
      g.setIndex(new THREE.BufferAttribute(data.index, 1));
      const solid = data.tris - data.floor;
      part(0, solid, paint());
      part(solid, data.floor, paint({ FLOOR: 1 }, !low));
      if (!low && data.floor) part(0, solid, paint({ MIRROR: 1 })).scale.y = -1;
      if (data.panes.length) group.add(glass(data.panes));
      if (!low) group.add(shade(o));
    },
    e => {
      state = 'failed';
      console.warn('A room could not be loaded.', e);
    },
  );
  return group;
}
function glass(panes) {
  const g = new THREE.BufferGeometry(),
    all = new THREE.InterleavedBuffer(panes, 7);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(all, 3, 0));
  g.setAttribute('color', new THREE.InterleavedBufferAttribute(all, 4, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
  );
  m.userData.own = true;
  m.renderOrder = 2;
  return m;
}
// Catches the shadows of the people. Everything else has its shadow in the colors.
function shade(o) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(o.w, o.d - (o.z0 ?? 0)).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.28, depthWrite: false }),
  );
  m.position.set(o.w / 2, 0.05, (o.d + (o.z0 ?? 0)) / 2);
  m.receiveShadow = m.userData.own = true;
  m.renderOrder = 1;
  return m;
}
