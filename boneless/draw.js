// ===== มนุษย์ที่ไม่มีกระดูก — drawing kit (SVG through svg.js Pen) =====
// Flat 2D shapes, muted dark palette, hard chiaroscuro: every scene is drawn mid-tone,
// then a near-black layer is laid over it with holes cut by the lights (SVG mask).
const W = 1280, H = 720;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
const eio = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const nz = (t, k = 0) => Math.sin(t * 1.7 + k) * .5 + Math.sin(t * 2.9 + 1.3 + k * 2) * .3 + Math.sin(t * 5.3 + .7 + k * 3) * .2;

const P = {
  conc: '#56585a', conc2: '#46494b', conc3: '#36393b', conc4: '#2a2d2f', wet: '#70777a',
  wall: '#59594f', wall2: '#4a4a41', plaster: '#6a675b', ceil: '#4e4d45', tile: '#5d5f58', tile2: '#52544e',
  rust: '#6b4a36', pipe: '#4d5357', wood: '#4f3b2c', wood2: '#3d2d22', card: '#7a6648', card2: '#665538',
  suit: '#36465a', suitD: '#29364a', vest: '#7f7b3e', stripe: '#b5b9ba', boot: '#211b16', skin: '#a8805f', skinD: '#7f5e45', cap: '#25282b',
  thing: '#cfc8b8', thingD: '#8f8878', thingH: '#f1ede2', eye: '#e8e4d8', mouth: '#160b0a', slime: '#c3d0b0',
  beam: '#f4e2b0', sodium: '#d79a42', day: '#dfe4e6', night: '#0b0f14',
};

// ---------- tiny primitives ----------
function ell(c, x, y, rx, ry, col, rot = 0) { c.ellipse(x, y, rx, ry, col, rot); }
function cam(c, x, y, z = 1, r = 0, dx = 0, dy = 0) { c.move(W / 2 + dx, H / 2 + dy); c.turn(r); c.zoom(z); c.move(-x, -y); }
function shk(t, a, f = 9) { return [nz(t * f) * a, nz(t * f, 4) * a * .7]; }
function fadeBlack(c, k) { if (k > 0) c.rect(-20, -20, W + 40, H + 40, `rgba(0,0,0,${f2(clamp(k))})`); }
function grad(c, x, y, w, h, a, b, vertical = true) { c.rect(x, y, w, h, vertical ? c.lin(0, y, 0, y + h, [[0, a], [1, b]]) : c.lin(x, 0, x + w, 0, [[0, a], [1, b]])); }
function ik(ax, ay, bx, by, l1, l2, bend) {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01;
  const a = Math.atan2(dy, dx), k = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const g = a + bend * Math.acos(k); return [ax + Math.cos(g) * l1, ay + Math.sin(g) * l1];
}

// ---------- light & darkness ----------
// lights are collected in screen space while the camera is active, then cut out of the darkness layer
let LIGHTS = [];
function scr(c, x, y) { const [a, b, cc, d, e, f] = c.m; return [a * x + cc * y + e, b * x + d * y + f]; }
function scl(c) { const [a, b] = c.m; return Math.hypot(a, b); }
function rotOf(c) { const [a, b] = c.m; return Math.atan2(b, a); }
// flashlight cone from (x,y) toward angle ang (world units)
function beam(c, x, y, ang, o = {}) {
  const [sx, sy] = scr(c, x, y);
  LIGHTS.push({ t: 'cone', x: sx, y: sy, a: ang + rotOf(c), len: (o.len ?? 900) * scl(c), sp: o.sp ?? .24, k: o.k ?? 1, col: o.col ?? P.beam, haze: o.haze ?? .13 });
  // spill: the beam lights up the one holding it a little
  const sp = o.spill ?? .5; if (sp > 0) LIGHTS.push({ t: 'pool', x: sx, y: sy, r: 190 * scl(c), ry: 230 * scl(c), k: sp * (o.k ?? 1), col: P.beam, haze: 0, rot: 0 });
}
// soft round light (lamp, bounce, spill)
function pool(c, x, y, r, o = {}) {
  const [sx, sy] = scr(c, x, y);
  LIGHTS.push({ t: 'pool', x: sx, y: sy, r: r * scl(c), ry: (o.ry ?? r) * scl(c), k: o.k ?? 1, col: o.col ?? P.beam, haze: o.haze ?? .05, rot: (o.rot || 0) + rotOf(c) });
}
// hard-edged rectangle of light (doorway, window) given as 4 world points
function slab(c, pts, o = {}) { LIGHTS.push({ t: 'slab', pts: pts.map(p => scr(c, p[0], p[1])), k: o.k ?? 1, col: o.col ?? P.day, haze: o.haze ?? .05 }); }
function lightSvg(c, L, mode) {
  const id = c.id('lg'), mk = mode === 'mask', col = mk ? '#000' : L.col, k = mk ? L.k : L.k * L.haze;
  if (k <= 0.002) return '';
  const blend = mk ? '' : ' style="mix-blend-mode:screen"';
  if (L.t === 'cone') {
    // soft edges without a blur filter: three nested cones, each adding a third of the light
    c.d.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f2(L.x)}" cy="${f2(L.y)}" r="${f2(L.len)}"><stop offset="0" stop-color="${col}" stop-opacity="${f2(k * .4)}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f2(k * .33)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
    let out = '';
    for (const m of [1.25, 1, .78]) {
      const sp = L.sp * m, pts = [[L.x, L.y]]; for (let i = 0; i <= 8; i++) { const a = L.a - sp + 2 * sp * i / 8; pts.push([L.x + Math.cos(a) * L.len, L.y + Math.sin(a) * L.len]); }
      out += `<polygon points="${pts.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="url(#${id})"${blend}/>`;
    }
    return out;
  }
  if (L.t === 'pool') {
    c.d.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f2(k)}"/><stop offset=".4" stop-color="${col}" stop-opacity="${f2(k * .75)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
    return `<ellipse cx="${f2(L.x)}" cy="${f2(L.y)}" rx="${f2(L.r)}" ry="${f2(L.ry)}" fill="url(#${id})"${L.rot ? ` transform="rotate(${f2(L.rot * 180 / Math.PI)} ${f2(L.x)} ${f2(L.y)})"` : ''}${blend}/>`;
  }
  return `<polygon points="${L.pts.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" fill="${col}" fill-opacity="${f2(k)}" filter="url(#soft2)"${blend}/>`;
}
// lay the darkness over the frame (call with no camera transform active)
function darkness(c, amb, col = '#020304') {
  if (amb > 0) {
    const id = c.id('mk'); let s = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1400" height="840"><rect x="-60" y="-60" width="1400" height="840" fill="#fff"/>`;
    for (const L of LIGHTS) s += lightSvg(c, L, 'mask');
    c.d.push(s + '</mask>');
    c.raw(`<rect x="-20" y="-20" width="1320" height="760" fill="${col}" opacity="${f2(clamp(amb))}" mask="url(#${id})"/>`);
  }
  for (const L of LIGHTS) c.raw(lightSvg(c, L, 'haze'));
  LIGHTS = [];
}
// a dying battery: mostly on, with stutters that get worse with `bad`
function flick(t, bad = .5) {
  const a = Math.sin(t * 23.1) + Math.sin(t * 37.7 + 1) + Math.sin(t * 5.3);
  const drop = (a > 2.15 - bad * 1.2) ? .15 : 1;
  return drop * (.86 + .14 * Math.sin(t * 61));
}

// ---------- environment pieces ----------
// damp patches and water streaks: wide, faint and running downward (no round spots)
function stains(c, x, y, w, h, seed, n = 18, col = 'rgba(0,0,0,.07)') {
  for (let i = 0; i < n; i++) {
    const r1 = rnd(seed + i), r2 = rnd(seed + i * 3.1), r3 = rnd(seed + i * 7.7), px = x + r1 * w, py = y + r2 * h * .8, pw = 60 + r3 * 160;
    c.path(`M${f2(px - pw / 2)} ${f2(py)} Q${f2(px)} ${f2(py - 10 - r3 * 14)} ${f2(px + pw / 2)} ${f2(py)} L${f2(px + pw * .3)} ${f2(py + 30 + r2 * 90)} Q${f2(px)} ${f2(py + 50 + r1 * 120)} ${f2(px - pw * .35)} ${f2(py + 24 + r3 * 70)} Z`, col);
  }
  for (let i = 0; i < n; i++) { const r1 = rnd(seed + 50 + i), r2 = rnd(seed + 90 + i); c.rect(x + r1 * w, y + r2 * h * .5, 2 + r2 * 3, 50 + r1 * h * .45, 'rgba(0,0,0,.09)', 1.5); }
}
function rain(c, t, x0, y0, w, h, n = 140, col = 'rgba(190,200,210,.35)', slant = .18) {
  for (let i = 0; i < n; i++) {
    const sp = 900 + rnd(i) * 500, x = x0 + rnd(i * 2.3) * w, y = y0 + ((rnd(i * 5.1) * h + t * sp) % h);
    c.line(x, y, x - slant * 40, y + 40, col, 1.2);
  }
}
function drop(c, x, y, s, col) { c.path(`M${f2(x)} ${f2(y - 9 * s)} Q${f2(x + 6 * s)} ${f2(y)} ${f2(x)} ${f2(y + 4 * s)} Q${f2(x - 6 * s)} ${f2(y)} ${f2(x)} ${f2(y - 9 * s)}Z`, col); }
// a straight flight of stairs (side elevation) from (x0,y0) going up-right n steps
function stairs(c, x0, y0, n, sw, sh, col, col2) {
  const pts = [[x0, y0]]; for (let i = 0; i < n; i++) { pts.push([x0 + i * sw, y0 - (i + 1) * sh]); pts.push([x0 + (i + 1) * sw, y0 - (i + 1) * sh]); }
  pts.push([x0 + n * sw, y0 + 40]); pts.push([x0, y0 + 40]); c.poly(pts, col);
  for (let i = 0; i < n; i++) c.rect(x0 + i * sw, y0 - (i + 1) * sh, sw, 4, col2);
}
function railing(c, x0, y0, x1, y1, h, col) {
  c.line(x0, y0 - h, x1, y1 - h, col, 6);
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 40));
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); c.line(x, y, x, y - h, col, 3); }
}
function door(c, x, y, w, h, o = {}) { // closed wooden door, gap under it at y
  c.rect(x - 10, y - h - 10, w + 20, h + 10, P.wood2);
  c.rect(x, y - h, w, h - (o.gap ?? 4), P.wood);
  c.rect(x + 14, y - h + 16, w - 28, h * .38, 'rgba(0,0,0,.14)'); c.rect(x + 14, y - h * .52, w - 28, h * .42, 'rgba(0,0,0,.14)');
  ell(c, x + w - 22, y - h * .48, 7, 7, '#8a8170');
  if (o.bolt !== false) { c.rect(x + w - 40 - (1 - (o.boltX ?? 1)) * 22, y - h * .62, 30, 8, '#77705f'); c.rect(x + w - 14, y - h * .64, 14, 12, '#5f594b'); }
}
function box(c, x, y, w, h, seed = 0) {
  c.rect(x, y - h, w, h, rnd(seed) > .5 ? P.card : P.card2);
  c.rect(x, y - h, w, 6, 'rgba(0,0,0,.18)'); c.rect(x + w * .45, y - h, w * .1, h, 'rgba(255,255,255,.06)');
  c.rect(x + w - 10, y - h, 10, h, 'rgba(0,0,0,.15)');
}
function chair(c, x, y, s = 1, rot = 0) { // metal chair tilted against a door
  c.push(); c.move(x, y); c.turn(rot); c.zoom(s);
  c.pl([[0, 0], [0, -60], [44, -60], [44, 0]], '#6d7377', 5); c.pl([[0, -60], [-4, -120]], '#6d7377', 5); c.rect(-6, -66, 54, 8, '#5b6064'); c.rect(-8, -124, 10, 50, '#5b6064');
  c.pop();
}
function vent(c, x, y, w, h, open = 1) { // square duct opening in a wall, bottom at y
  c.rect(x - 6, y - h - 6, w + 12, h + 12, '#3a3c3a');
  c.rect(x, y - h, w, h, '#050505');
  c.rect(x, y - h, w, h, c.lin(x, 0, x + w, 0, [[0, 'rgba(60,62,60,.6)'], [.25, 'rgba(0,0,0,0)'], [.75, 'rgba(0,0,0,0)'], [1, 'rgba(60,62,60,.6)']]));
  if (open < 1) for (let i = 1; i < 6; i++) c.rect(x, y - h + i * h / 6, w, 3, '#5a5d5b');
}

// ---------- กานต์ (side view rig, feet at x,y, facing dir) ----------
// o: crouch, sit, hug, armA (flashlight arm angle, 0 = forward, negative = up), arm2, headUp, walk/amp (gait), run, shake, mouth
function kan(c, o) {
  const { x, y, s = 1, dir = 1, crouch = 0, sit = 0, hug = 0, armA = .25, headUp = 0, walk = 0, amp = 0, run = 0, shake = 0, t = 0, mouth = 0, torch = true, back = 0 } = o;
  const jit = shake ? nz(t * 13) * shake * 3 : 0;
  let hip, fB, fF;
  if (sit) { hip = [0, -18]; fF = [56 - hug * 10, 0]; fB = [46 - hug * 10, 0]; }
  else {
    const sw = Math.sin(walk) * amp;
    hip = [-crouch * 16 - back * 6, -94 + crouch * 40 - Math.abs(Math.cos(walk)) * amp * 4];
    fF = [sw * 34 + crouch * 16, -Math.max(0, Math.sin(walk)) * amp * 16];
    fB = [-sw * 34 + crouch * 2, -Math.max(0, -Math.sin(walk)) * amp * 16];
  }
  const lean = crouch * .5 + run * .32 + sit * (.12 + hug * .3) - back * .12, tl = 66;
  const sh = [hip[0] + Math.sin(lean) * tl, hip[1] - Math.cos(lean) * tl];
  const kB = ik(...hip, ...fB, 48, 48, sit ? -1 : -1), kF = ik(...hip, ...fF, 48, 48, -1);
  c.push(); c.move(x + jit, y); c.zoom(s * dir, s);
  // back limbs
  c.pl([hip, kB, fB], P.suitD, 21); bootS(c, fB, P.boot);
  const hand2 = o.arm2 !== undefined ? [sh[0] + Math.cos(o.arm2) * 56, sh[1] + 4 + Math.sin(o.arm2) * 56] : sit || hug ? [kF[0] + 4, kF[1] + 6] : [sh[0] + 10 + run * 22 * Math.sin(walk), sh[1] + 52];
  c.pl([[sh[0], sh[1] + 6], ik(sh[0], sh[1] + 6, ...hand2, 32, 32, 1), hand2], P.suitD, 15); ell(c, hand2[0], hand2[1], 7, 7, P.skinD);
  // torso (coveralls + vest with a reflective stripe)
  c.pl([hip, sh], P.suit, 40); c.pl([[lerp(hip[0], sh[0], .15), lerp(hip[1], sh[1], .15)], [lerp(hip[0], sh[0], .95), lerp(hip[1], sh[1], .95)]], P.vest, 41);
  const mx = lerp(hip[0], sh[0], .5), my = lerp(hip[1], sh[1], .5), px = Math.cos(lean) * 21, py = Math.sin(lean) * 21;
  c.line(mx - px, my - py, mx + px, my + py, P.stripe, 6);
  // front leg
  c.pl([hip, kF, fF], P.suit, 22); bootS(c, fF, P.boot);
  // head
  const hc = [sh[0] + Math.sin(lean) * 24 + 4, sh[1] - Math.cos(lean) * 24];
  c.line(sh[0], sh[1], hc[0], hc[1] + 6, P.skinD, 12);
  c.push(); c.move(hc[0], hc[1]); c.turn(headUp + lean * .4);
  ell(c, 0, 0, 16, 18, P.skin); ell(c, -5, 1, 5, 7, P.skinD);
  c.path('M-17 -3 Q-16 -21 0 -22 Q15 -21 17 -6 Z', P.cap); c.rect(8, -9, 17, 5, P.cap, 2);
  ell(c, 8, -1, 2.2, 2.6, '#140f0c');
  ell(c, 11, 9, 3.5, 1 + mouth * 3, '#3a1f18');
  c.pop();
  // flashlight arm
  const hand = [sh[0] + Math.cos(armA) * 58, sh[1] + 6 + Math.sin(armA) * 58];
  c.pl([[sh[0], sh[1] + 6], ik(sh[0], sh[1] + 6, ...hand, 32, 32, 1), hand], P.suit, 16);
  if (torch) { c.push(); c.move(...hand); c.turn(armA); c.rect(-6, -5, 26, 10, '#2f3336', 3); c.rect(18, -7, 6, 14, '#555b5f', 2); c.pop(); }
  ell(c, hand[0], hand[1], 7.5, 7.5, P.skin);
  c.pop();
  const tip = [hand[0] + Math.cos(armA) * 24, hand[1] + Math.sin(armA) * 24];
  return { tip: [x + jit + dir * s * tip[0], y + s * tip[1]], ang: dir > 0 ? armA : Math.PI - armA, head: [x + dir * s * hc[0], y + s * hc[1]] };
}
function bootS(c, f, col) { c.rect(f[0] - 9, f[1] - 12, 28, 12, col, 3); }

// ---------- กานต์ close-up (front) ----------
// o: fear 0..1, look [x,y], mouth 0..1, shake, t, sweat, blink
function kanFace(c, x, y, s, o = {}) {
  const { fear = .5, look = [0, 0], mouth = 0, t = 0, sweat = 0, shake = 0, tear = 0 } = o;
  const [jx, jy] = shake ? shk(t, shake * 4, 14) : [0, 0];
  c.push(); c.move(x + jx, y + jy); c.zoom(s);
  c.path('M-230 300 Q-200 150 -80 130 L80 130 Q200 150 230 300 Z', P.suit);
  c.path('M-150 300 L-120 160 L-60 140 L-40 300 Z', P.vest); c.path('M150 300 L120 160 L60 140 L40 300 Z', P.vest);
  c.rect(-150, 230, 110, 14, P.stripe); c.rect(40, 230, 110, 14, P.stripe);
  c.rect(-40, 60, 80, 90, P.skinD);
  ell(c, -112, 0, 18, 30, P.skinD); ell(c, 112, 0, 18, 30, P.skinD);
  ell(c, 0, 0, 110, 136, P.skin);
  c.push(); c.clipEll(0, 0, 110, 136); c.rect(30, -150, 120, 300, 'rgba(60,35,20,.28)'); c.pop();
  // cap
  c.path('M-116 -40 Q-112 -150 0 -152 Q112 -150 116 -40 Q60 -62 0 -62 Q-60 -62 -116 -40 Z', P.cap);
  c.path('M-120 -44 Q0 -82 120 -44 L132 -26 Q0 -62 -132 -26 Z', '#1d2023');
  // eyes
  const eo = 14 + fear * 6, bl = o.blink ? .15 : 1;
  for (const sx of [-1, 1]) {
    const ex = sx * 44;
    ell(c, ex, -6, 24, eo * bl, P.eye);
    if (bl > .5) { ell(c, ex + look[0] * 9, -6 + look[1] * 6, 9 - fear * 2.5, 9 - fear * 2.5, '#22160f'); ell(c, ex + look[0] * 9 + 3, -9 + look[1] * 6, 2, 2, '#fff'); }
    c.line(ex - sx * 26, -34 - fear * 10 + sx * 0, ex + sx * 22, -30 + fear * 6 * 0 - fear * 2, '#3b2a20', 6);
  }
  ell(c, 0, 34, 12, 8, P.skinD);
  // mouth
  ell(c, 0, 76, 24 + mouth * 6 - fear * 4, 3 + mouth * 15, '#3a1d17');
  if (sweat > 0) { c.push(); c.alpha = sweat; drop(c, -82, -36 + ((t * 18) % 60), 1.4, 'rgba(220,230,235,.8)'); drop(c, 70, -50 + ((t * 13 + 20) % 70), 1.1, 'rgba(220,230,235,.7)'); c.pop(); }
  if (tear > 0) { c.push(); c.alpha = tear; c.line(-44, 8, -46, 8 + tear * 50, 'rgba(210,225,235,.7)', 4); c.pop(); }
  c.pop();
}

// ---------- สิ่งนั้น: a body with no bones ----------
// pose: {body:[x,y,rx,ry,rot], neck:[[x,y]x3], head:[x,y,r,rot], gape, limbs:[{p:[[x,y]...], w, f (finger length), back}]}
function lerpDeep(a, b, t) {
  if (b === undefined) return a;
  if (typeof a === 'number') return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((v, i) => lerpDeep(v, b[i], t));
  if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = typeof a[k] === 'boolean' ? a[k] : lerpDeep(a[k], b[k], t); return o; }
  return a;
}
function lerpPose(A, B, t) { return lerpDeep(A, B, clamp(t)); }
function wobble(p, t, a = 3, k = 0) { // breathe/undulate all limb points
  return { ...p, limbs: p.limbs.map((L, j) => { const n = L.p.length, g = L.leg ? (L.foot > .5 ? .3 : .6) : 1; return { ...L, p: L.p.map(([x, y], i) => { const e = L.leg && L.foot > .5 ? Math.sin(i / (n - 1) * Math.PI) : i * .4; return i ? [x + nz(t * 1.3 + i, j + k) * a * e * g, y + nz(t * 1.1 + i, j + 3 + k) * a * e * g * (L.leg ? .3 : 1)] : [x, y]; }) }; }) };
}
// sample a Catmull-Rom curve through pts (same shape smoothD draws)
function sampleCR(pts, per = 10) {
  const out = [], n = pts.length, P_ = i => pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [P_(i - 1), P_(i), P_(i + 1), P_(i + 2)];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3))); }
  }
  out.push(pts[n - 1]); return out;
}
// a limb as one filled outline whose width follows a profile: thick at the root, thin at the end, flesh sagging in between
function limbOutline(pts, wf) {
  const q = sampleCR(pts), n = q.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
    const w = wf(i / (n - 1)) / 2, nx = -dy / m * w, ny = dx / m * w;
    L.push([q[i][0] + nx, q[i][1] + ny]); Rr.push([q[i][0] - nx, q[i][1] - ny]);
  }
  const pt = ([x, y]) => f2(x) + ' ' + f2(y), r0 = wf(1) / 2, r1 = wf(0) / 2;
  return 'M' + L.map(pt).join('L') + `A${f2(r0)} ${f2(r0)} 0 0 1 ` + pt(Rr[n - 1]) + 'L' + Rr.slice().reverse().map(pt).join('L') + `A${f2(r1)} ${f2(r1)} 0 0 1 ` + pt(L[0]) + 'Z';
}
function thing(c, pose, o = {}) {
  const sk = o.mono || P.thing, skD = o.mono || P.thingD, skH = o.mono ? null : P.thingH;
  const limb = (L, dark) => {
    const col = dark ? skD : sk;
    // legs: heavy thigh draining down to a thin ankle; arms: long and evenly thinning
    const wf = L.leg ? u => L.w * (1.55 - 1.0 * u + .1 * Math.sin(u * Math.PI * 2.2)) : u => L.w * (1.2 - .5 * u + .1 * Math.sin(u * Math.PI));
    const d = limbOutline(L.p, wf);
    c.path(d, col, o.mono ? 'none' : 'rgba(40,36,30,.6)', 2);
    if (skH && !dark) { c.push(); c.alpha *= .3; c.curve(L.p.map(([x, y]) => [x - L.w * .2, y - L.w * .15]), skH, L.w * .18); c.pop(); }
    if (L.leg && L.foot > .05) { // no bones to stand on: the foot spreads flat on the floor like a dropped glove
      const n = L.p.length, [x1, y1] = L.p[n - 1], fw = L.w * (1.2 + L.foot * 1.1), fd = L.dir ?? 1;
      c.path(`M${f2(x1 - fw * .55 * fd)} ${f2(y1 + 1)}Q${f2(x1)} ${f2(y1 - L.w * .9)} ${f2(x1 + fw * 1.25 * fd)} ${f2(y1 + 1)}Q${f2(x1 + fw * .5 * fd)} ${f2(y1 + L.w * .35)} ${f2(x1 - fw * .55 * fd)} ${f2(y1 + 1)}Z`, col, o.mono ? 'none' : 'rgba(40,36,30,.6)', 1.5);
      return;
    }
    if (L.f) { // long fingers fanning out from the end
      const n = L.p.length, [x1, y1] = L.p[n - 1], [x0, y0] = L.p[n - 2], a = Math.atan2(y1 - y0, x1 - x0), sp = L.sp ?? .9;
      for (let i = 0; i < 5; i++) {
        const fa = a + (i - 2) / 2 * sp * .5, fl = L.f * (i === 0 || i === 4 ? .7 : 1);
        const cu = (L.curl || 0) * (i - 2) * .15;
        c.curve([[x1, y1], [x1 + Math.cos(fa) * fl * .55, y1 + Math.sin(fa) * fl * .55], [x1 + Math.cos(fa + cu) * fl, y1 + Math.sin(fa + cu) * fl]], col, Math.max(2, L.w * .3));
      }
    }
  };
  pose.limbs.forEach(L => L.back && limb(L, true));
  const [bx, by, brx, bry, br] = pose.body;
  ell(c, bx, by, brx + 2, bry + 2, o.mono ? sk : 'rgba(40,36,30,.5)', br); ell(c, bx, by, brx, bry, sk, br);
  if (!o.mono) { ell(c, bx + brx * .35, by + bry * .1, brx * .55, bry * .8, 'rgba(90,84,72,.35)', br); ell(c, bx - brx * .4, by - bry * .3, brx * .18, bry * .45, 'rgba(245,242,232,.4)', br); }
  c.curve(pose.neck, sk, pose.nw || 14);
  pose.limbs.forEach(L => !L.back && limb(L, false));
  const [hx, hy, r, hr] = pose.head;
  c.push(); c.move(hx, hy); c.turn(hr); if (pose.flat) c.zoom(1, pose.flat);
  ell(c, 0, 0, r * .78, r, sk);
  if (!o.mono) {
    ell(c, r * .22, r * .1, r * .5, r * .85, 'rgba(90,84,72,.28)');
    const eg = pose.eyes ?? 1;
    for (const sx of [-1, 1]) { ell(c, sx * r * .32, -r * .12, r * .24, r * .2, '#77705f'); ell(c, sx * r * .32, -r * .12, r * .2, r * .17 * eg, P.eye); ell(c, sx * r * .32 + (o.lookX || 0) * r * .06, -r * .12, r * .05, r * .05, '#0a0807'); }
    c.line(-r * .05, r * .12, -r * .02, r * .2, 'rgba(90,84,72,.5)', 2); c.line(r * .06, r * .12, r * .04, r * .2, 'rgba(90,84,72,.5)', 2);
    const g = pose.gape || 0;
    if (g > .02) { // lips split sideways into a long almond, wider than any jaw could open (kept on the face)
      c.push(); c.clipEll(0, 0, r * .8, r * 1.02);
      const w = r * (.22 + g * .66), h = r * (.04 + g * .42), y = r * .52;
      c.path(`M${f2(-w)} ${f2(y)} Q0 ${f2(y + h * 1.4)} ${f2(w)} ${f2(y)} Q0 ${f2(y - h * .5)} ${f2(-w)} ${f2(y)}Z`, P.mouth);
      c.path(`M${f2(-w * .7)} ${f2(y + h * .25)} Q0 ${f2(y + h * 1.05)} ${f2(w * .7)} ${f2(y + h * .25)} Q0 ${f2(y + h * .6)} ${f2(-w * .7)} ${f2(y + h * .25)}Z`, '#3d1d1a');
      c.pop();
    }
    else c.line(-r * .2, r * .52, r * .2, r * .52, '#5c5548', 2);
  }
  c.pop();
}
// poses in a corner frame: origin = where wall meets ceiling, x into the room, y down, floor at y=560
const POSE = {
  // pressed into the corner, every limb folded flat in its own lane like a stack of paper: arms along the ceiling, legs down the wall
  fold: { body: [50, 48, 30, 24, -.7], neck: [[64, 58], [88, 76], [98, 92]], head: [98, 112, 22, 2.35], gape: 0, nw: 12, limbs: [
    { p: [[60, 28], [186, 22], [96, 15], [190, 9], [104, 4]], w: 8, f: 16, sp: .7, back: true },
    { p: [[78, 42], [204, 40], [112, 33], [208, 27], [120, 21]], w: 9, f: 20, sp: .8 },
    { p: [[26, 66], [18, 188], [12, 98], [7, 192], [4, 108]], w: 8, leg: true, foot: 0, back: true },
    { p: [[42, 74], [40, 204], [34, 110], [28, 208], [24, 122]], w: 9, leg: true, foot: 0 }] },
  drip: { body: [40, 250, 26, 100, .04], neck: [[34, 170], [62, 176], [80, 204]], head: [82, 226, 24, 1.4], gape: .2, nw: 12, limbs: [
    { p: [[26, 196], [16, 270], [22, 345], [14, 420], [22, 500]], w: 9, f: 26, back: true },
    { p: [[48, 200], [58, 290], [44, 370], [60, 450], [52, 535]], w: 10, f: 30 },
    { p: [[28, 330], [18, 250], [24, 170], [14, 90], [18, 16]], w: 9, leg: true, foot: 0, back: true },
    { p: [[48, 334], [56, 250], [44, 170], [56, 94], [44, 22]], w: 10, leg: true, foot: 0 }] },
  // standing: legs hang straight under the weight and buckle softly the wrong way; feet spread flat on the floor
  stand: { body: [170, 326, 30, 64, .08], neck: [[168, 266], [178, 240], [194, 226]], head: [208, 206, 26, .55], gape: .1, nw: 13, limbs: [
    { p: [[150, 280], [140, 360], [147, 432], [138, 492], [143, 526]], w: 9, f: 30, back: true },
    { p: [[192, 282], [206, 370], [200, 442], [210, 500], [205, 530]], w: 10, f: 30 },
    { p: [[156, 362], [150, 424], [160, 476], [152, 522], [148, 557]], w: 13, leg: true, foot: 1, dir: -1, back: true },
    { p: [[184, 366], [194, 430], [184, 482], [196, 526], [192, 557]], w: 14, leg: true, foot: 1 }] },
};
// a figure standing in the far dark (opening silhouette)
function silhouette(c, x, y, s, t, col) {
  const p = wobble(POSE.stand, t, 2.5);
  c.push(); c.move(x, y); c.zoom(s); c.move(-170, -560); thing(c, p, { mono: col }); c.pop();
}
