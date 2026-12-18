// ===== Anime sticker-sheet animation: 10 s, pure SVG drawn from JS each frame =====
const W = 1280, H = 720, DUR = 10;
const OL = '#1b1420', SKIN = '#e9ad7e', SKIN_S = '#c98761', SKIN_D = '#a86a4c', HAIR = '#1f1823', HAIR_H = '#4b3d58', BEARD = '#2d211c', SHIRT = '#1d1b22', SHIRT_H = '#3a3742';
let out = [];
const f = n => Math.round(n * 10) / 10;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.9, c3 = c1 + 1; return x <= 0 ? 0 : x >= 1 ? 1 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
// a sticker popping in: overshoot then settle
const pop = (t, t0, d = .45) => back(seg(t, t0, t0 + d));

// ---------- drawing primitives ----------
function P(d, fill, sw = 4, stroke = OL, extra = '') { out.push(`<path d="${d}" fill="${fill}" stroke="${sw ? stroke : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function L(d, stroke = OL, sw = 3, extra = '') { out.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function E(cx, cy, rx, ry, fill, sw = 4, extra = '') { out.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${sw ? OL : 'none'}" stroke-width="${sw}"${extra}/>`); }
function G(tf, fn, extra = '') { out.push(`<g transform="${tf}"${extra}>`); fn(); out.push('</g>'); }
const T = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${Math.round(s * 1000) / 1000})`;
// smooth closed blob through points (Catmull-Rom → cubic)
function blob(pts) {
  const n = pts.length; let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// messy anime hair: a crown of curved, pointed locks around (0,0)
function hairCrown(R, n, a0, a1, len, seed, droop = 0, wig = 0) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n), na = lerp(a0, a1, (i + .5) / n);
    const r = R * (.96 + rnd(seed + i) * .06), bx = Math.cos(a) * r, by = Math.sin(a) * r;
    if (i === 0) d = `M${f(bx)} ${f(by)}`;
    if (i === n) break;
    const l = len * (.75 + rnd(seed + i * 3.1) * .5), side = Math.abs(Math.cos(na));
    const ta = na + (rnd(seed + i * 7.7) - .5) * .5 + Math.sin(wig + i) * .04;
    let tx = Math.cos(ta) * (R + l), ty = Math.sin(ta) * (R + l) + droop * side * l * 1.2;
    const a2 = lerp(a0, a1, (i + 1) / n), r2 = R * (.96 + rnd(seed + i + 1) * .06);
    const ex = Math.cos(a2) * r2, ey = Math.sin(a2) * r2;
    const cx1 = lerp(bx, tx, .55) + Math.cos(na + 1.6) * l * .22, cy1 = lerp(by, ty, .55) + Math.sin(na + 1.6) * l * .22;
    const cx2 = lerp(ex, tx, .5) + Math.cos(na - 1.4) * l * .1, cy2 = lerp(ey, ty, .5) + Math.sin(na - 1.4) * l * .1;
    d += `Q${f(cx1)} ${f(cy1)} ${f(tx)} ${f(ty)}Q${f(cx2)} ${f(cy2)} ${f(ex)} ${f(ey)}`;
  }
  return d + 'Z';
}
// one falling fringe lock: from a root on the crown to a pointed tip, curving sideways
function lock(x0, y0, x1, y1, w, bend) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
  return `M${f(x0 - w)} ${f(y0)}Q${f(mx - w * .6)} ${f(my)} ${f(x1)} ${f(y1)}Q${f(mx + w * .9)} ${f(my)} ${f(x0 + w)} ${f(y0)}Z`;
}

// ---------- effects ----------
function sparkle(x, y, s, rot = 0, fill = '#ffd93a') {
  G(T(x, y, s, rot), () => { P('M0 -60Q8 -8 60 0Q8 8 0 60Q-8 8 -60 0Q-8 -8 0 -60Z', fill, 5); P('M0 -30Q4 -4 30 0Q4 4 0 30Q-4 4 -30 0Q-4 -4 0 -30Z', '#fff7c9', 0); });
}
function heart(x, y, s, rot = 0) { G(T(x, y, s, rot), () => P('M0 18C-30 -4 -26 -26 -12 -26C-4 -26 0 -18 0 -14C0 -18 4 -26 12 -26C26 -26 30 -4 0 18Z', '#ff6f9c', 3)); }
function bang(x, y, s, rot, col = '#ff3b30') { // a fat exclamation mark
  G(T(x, y, s, rot), () => { P('M-14 -70L16 -70L8 20L-6 20Z', col, 5); E(1, 42, 12, 12, col, 5); });
}
function burst(x, y, r, n, t, fill = '#ffe14d') { // spiky comic burst
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + t * .3, rr = i % 2 ? r * (.55 + .08 * Math.sin(t * 9 + i)) : r * (1 + .1 * rnd(i)); pts.push(`${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)}`); }
  P('M' + pts.join('L') + 'Z', fill, 5);
}
function flame(x, y, s, t, k = 0) { // layered cartoon flame, flickering
  G(T(x, y, s), () => {
    const fl = (h, w, c, ph) => { const a = Math.sin(t * 11 + k + ph) * .12, b = Math.sin(t * 7.3 + k * 2 + ph) * .1;
      P(`M${-w} 0C${-w * 1.1} ${-h * .35} ${-w * (.2 + a)} ${-h * .55} ${w * b} ${-h}C${w * .2} ${-h * .62} ${w * 1.15} ${-h * .4} ${w} 0C${w * .5} ${h * .3} ${-w * .5} ${h * .3} ${-w} 0Z`, c, ph ? 0 : 4); };
    fl(150, 60, '#ff5a1f', 0); fl(110, 42, '#ffa21f', 1); fl(70, 26, '#ffe14d', 2);
  });
}
function cloud(x, y, s) {
  G(T(x, y, s), () => { P(blob([[-90, 20], [-80, -10], [-45, -30], [-10, -50], [30, -40], [60, -25], [90, -5], [95, 20], [40, 32], [-40, 32]]), '#ffffff', 3, '#9cc7f2'); P('M-70 22Q0 34 80 20Q40 30 -40 30Z', '#dfe9fb', 0); });
}

// ---------- background: a tilted pastel room floating in a bright sky ----------
function sky(t) {
  out.push(`<rect width="${W}" height="${H}" fill="url(#skyG)"/>`);
  for (let i = 0; i < 14; i++) { const a = -1.9 + i * .28 + Math.sin(t * .4) * .02; out.push(`<path d="M640 360L${f(640 + Math.cos(a) * 1500)} ${f(360 + Math.sin(a) * 1500)}L${f(640 + Math.cos(a + .1) * 1500)} ${f(360 + Math.sin(a + .1) * 1500)}Z" fill="#ffffff" opacity=".05"/>`); }
  cloud(170 + t * 8, 150, 1.1); cloud(1100 - t * 6, 110, .9); cloud(980 + t * 5, 610, 1.3); cloud(330 - t * 4, 640, .8);
}
function room(t, inP) {
  const sw = Math.sin(t * .7) * 2.5, s = lerp(1.25, 1, easeOut(inP)), r = lerp(-30, -12, easeOut(inP)) + sw;
  G(T(640, 360, s, r), () => {
    // left wall with a door, tipped over
    P('M-760 -260L-380 -330L-380 330L-760 400Z', '#d9ccf5', 4); P('M-760 -260L-380 -330L-380 -280L-760 -210Z', '#bfaef0', 0);
    P('M-700 -170L-560 -195L-560 160L-700 185Z', '#f1d48e', 4); P('M-688 -152L-572 -173L-572 148L-688 168Z', '#fff2cc', 3);
    E(-588, 5, 10, 10, '#e6e6ee', 3);
    P('M-520 -220L-430 -236L-430 -110L-520 -94Z', '#8fd3ff', 4); L('M-475 -228L-475 -102M-520 -158L-430 -173', OL, 3);
    // checkered floor sliding away at the bottom-left
    G('translate(-520 300) skewX(-35) rotate(8)', () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) out.push(`<rect x="${i * 70 - 210}" y="${j * 46}" width="70" height="46" fill="${(i + j) % 2 ? '#b7a3ee' : '#f3efff'}" stroke="#8b78cf" stroke-width="1.5"/>`); });
    // floating ceiling block with a cat picture, upper middle
    P('M-80 -430L180 -470L220 -390L-40 -350Z', '#eadff9', 4); P('M-40 -350L220 -390L220 -370L-40 -330Z', '#c4b3ea', 4);
    G(T(120, -250, 1, 8 + Math.sin(t * 1.3) * 3), () => { P('M-55 -60L55 -60L55 60L-55 60Z', '#d9a35a', 5); P('M-42 -47L42 -47L42 47L-42 47Z', '#a59ae8', 3); P('M-24 22Q-28 -10 -18 -24L-10 -10Q0 -14 10 -10L18 -24Q28 -10 24 22Z', '#ffffff', 3); E(-8, 2, 2.5, 3, OL, 0); E(8, 2, 2.5, 3, OL, 0); });
    // floating box with a potted plant, upper right
    G(T(400, -230 + Math.sin(t * 1.1) * 6, 1, 4), () => {
      P('M-110 0L110 0L130 -30L-90 -30Z', '#f5efe4', 4); P('M-110 0L110 0L110 70L-110 70Z', '#e5dccb', 4); P('M110 0L130 -30L130 40L110 70Z', '#cfc4ae', 4);
      P('M-70 -30L-40 -30L-44 -60L-66 -60Z', '#d98c5f', 3); P(blob([[-56, -60], [-80, -80], [-70, -104], [-56, -90], [-44, -110], [-34, -84], [-30, -64]]), '#6cc36a', 3);
    });
    // wooden chair hanging off the top-right
    G(T(560, -280, 1, 25), () => { P('M-40 -90L-28 -90L-28 60L-40 60Z', '#d9a35a', 3); P('M28 -90L40 -90L40 60L28 60Z', '#d9a35a', 3); P('M-40 -90L40 -90L40 -60L-40 -60Z', '#e8b86d', 3); P('M-50 0L50 0L50 14L-50 14Z', '#e8b86d', 3); });
  });
}

// ---------- the main character, close up ----------
function mainChar(t, x, y, s, st) {
  const blink = st.wink ? 1 : 0, look = st.look ?? 1, tilt = -6 + Math.sin(t * 1.4) * 1.2;
  G(T(x, y, s, 0), () => {
    // shirt and shoulders
    P('M-330 420Q-280 230 -95 205Q0 232 95 200Q300 220 360 420Z', SHIRT, 5);
    L('M-220 300Q-200 360 -210 420M200 290Q230 350 220 420M-40 300Q-20 360 -30 420', SHIRT_H, 3);
    G(T(0, 0, 1, tilt), () => {
      // neck
      P('M-58 95L-66 232Q0 262 78 226L66 85Z', SKIN, 4); P('M-58 120Q5 175 66 112L68 160Q0 205 -60 165Z', SKIN_S, 0);
      P('M-92 222Q0 270 100 214L104 236Q0 296 -96 246Z', SHIRT, 4); // collar
      // back hair mass
      const hw = Math.sin(t * 2) * 3;
      P(`M-128 70Q-168 30 -152 -30Q-184 -54 -166 -98Q-160 -150 -122 -168Q-136 -206 -96 -220Q-60 -246 -16 -236Q14 -262 56 -244Q100 -246 124 -208Q${166 + hw} -204 164 -160Q180 -120 158 -84Q${186 + hw} -48 162 -6Q156 28 150 52Q130 0 112 -40L0 -60Z`, HAIR, 5);
      // face
      P('M-112 -70C-118 10 -98 80 -48 128Q-6 160 34 140C86 100 112 30 112 -70Q0 -100 -112 -70Z', SKIN, 5);
      P('M-112 -70Q0 -40 112 -70L112 -40Q0 -8 -112 -40Z', SKIN_S, 0); // shadow under the fringe
      P('M60 -20C70 40 60 90 30 132Q70 105 96 50Q108 10 108 -30Z', SKIN_S, 0, OL, ' opacity=".8"'); // cheek shading
      P('M106 -28C138 -44 152 0 138 26C130 42 114 44 104 30Z', SKIN, 4); L('M116 -14Q132 -6 124 18', SKIN_D, 3);
      // brows: one raised, smug
      P('M-100 -42Q-62 -62 -22 -46L-25 -36Q-62 -50 -96 -32Z', OL, 0); P('M14 -50Q50 -66 88 -44L85 -35Q50 -54 17 -40Z', OL, 0);
      // eyes: heavy lids, glancing sideways
      const eye = (cx, cy, w, k) => {
        if (k) { L(`M${cx - w} ${cy}Q${cx} ${cy + 10} ${cx + w} ${cy - 2}`, OL, 5); return; }
        P(`M${cx - w} ${cy}Q${cx - w * .2} ${cy - 14} ${cx + w} ${cy - 6}Q${cx + w * .4} ${cy + 14} ${cx - w * .7} ${cy + 10}Z`, '#fff8ee', 0);
        E(cx + w * .38 * look, cy, 11, 12, '#3a2117', 0); E(cx + w * .38 * look, cy, 5.5, 6.5, '#120a08', 0); E(cx + w * .38 * look - 4, cy - 5, 3.5, 3.5, '#ffffff', 0);
        P(`M${cx - w - 6} ${cy + 2}Q${cx - w * .2} ${cy - 20} ${cx + w + 4} ${cy - 7}L${cx + w + 2} ${cy - 1}Q${cx - w * .2} ${cy - 11} ${cx - w - 2} ${cy + 7}Z`, OL, 0);
        L(`M${cx - w * .6} ${cy + 13}Q${cx} ${cy + 16} ${cx + w * .6} ${cy + 8}`, SKIN_D, 2.5);
      };
      eye(-58, -10, 30, blink && st.wink > .5 ? 0 : 0); eye(50, -14, 28, blink && st.wink > .5);
      // nose
      P('M-2 0Q10 30 -2 48Q8 56 20 50L14 40Q6 22 -2 0Z', SKIN_S, 0); L('M-2 0Q8 28 -4 48Q6 55 18 50', SKIN_D, 3);
      // mustache, smirk, goatee, mole
      P('M-34 74Q2 62 44 70Q54 76 56 86Q22 74 -2 77Q-24 75 -42 86Q-40 78 -34 74Z', BEARD, 0);
      L(`M-28 90Q6 ${98 + (st.smile || 0) * 3} 40 84Q50 78 52 ${70 - (st.smile || 0) * 4}`, OL, 4);
      L('M-10 101Q10 106 26 98', '#a35d48', 2.5);
      P('M-28 112Q0 102 32 110Q34 132 8 148Q-22 140 -28 112Z', BEARD, 0, OL, ' opacity=".92"');
      for (let i = 0; i < 9; i++) L(`M${-24 + i * 6} ${130 + (i % 2) * 6}l${-2 + (i % 3)} 9`, BEARD, 2);
      E(74, 46, 4.5, 4.5, '#2a1912', 0);
      // fringe: heavy locks falling over the forehead and the sides
      const sw2 = Math.sin(t * 2.2) * 3;
      [[-130, -120, -142, 70, 30, -26], [-110, -170, -112, -10, 38, -30], [-60, -200, -58, -30, 40, -26], [-10, -205, 8, -44, 40, 26], [40, -200, 72, -40, 38, 34], [90, -180, 122, -10, 34, 30], [130, -140, 150, 46, 26, 16]].forEach(([x0, y0, x1, y1, w, b], i) => P(lock(x0, y0, x1 + sw2 * (i % 2 ? 1 : -1), y1, w, b), HAIR, 4));
      L('M-96 -170Q-60 -196 -20 -192M30 -190Q70 -186 100 -160M-120 -110Q-128 -60 -124 -20M-40 -150Q-44 -110 -40 -70M50 -150Q62 -110 72 -70', HAIR_H, 4);
      L('M-70 -188Q-30 -206 20 -196', '#6b5a7a', 6, ' opacity=".7"');
    });
  });
}
// thumbs-up fist, foreshortened toward the camera
function thumb(x, y, s, r) {
  G(T(x, y, s, r), () => {
    P('M-330 300Q-200 150 -90 90L-40 130Q-150 200 -230 330Z', SHIRT, 5); // sleeve/arm
    P(blob([[-84, -62], [40, -72], [92, -42], [96, 80], [40, 112], [-70, 104], [-98, 30]]), SKIN, 5);
    for (let i = 0; i < 4; i++) { const y = -50 + i * 38; P(`M-40 ${y}L80 ${y - 2}Q108 ${y + 16} 82 ${y + 36}L-40 ${y + 36}Z`, SKIN, 4); L(`M-30 ${y + 30}L74 ${y + 30}`, SKIN_S, 5, ' opacity=".7"'); L(`M70 ${y + 8}Q84 ${y + 6} 88 ${y + 18}`, SKIN_D, 2.5); }
    P('M-40 -66C-50 -140 -40 -220 -8 -228C26 -232 34 -190 28 -130L24 -66Z', SKIN, 5); // thumb
    P('M-6 -222C10 -226 22 -210 20 -190Q4 -196 -10 -192Z', '#f6cfb0', 3); // nail
    P('M10 -120L24 -66L-10 -66Z', SKIN_S, 0);
  });
}

// ---------- chibi stickers ----------
function chibiHead(t, ex, sd) {
  E(0, -12, 64, 58, HAIR, 4); P(hairCrown(62, 10, Math.PI * .82, Math.PI * 2.18, 20, sd, .9, t * 3), HAIR, 4);
  P('M-50 -14C-54 34 -24 62 0 64C26 62 54 34 50 -14Q0 -34 -50 -14Z', SKIN, 4);
  E(-50, 14, 9, 12, SKIN, 3); E(50, 14, 9, 12, SKIN, 3);
  ex();
  P('M-14 54Q0 48 14 54Q12 66 0 70Q-12 66 -14 54Z', BEARD, 0);
  [[-54, -54, -50, 10, 16, -6], [-24, -66, -22, -6, 16, 4], [10, -66, 24, -8, 16, 8], [40, -56, 54, 10, 14, 8]].forEach(([a, b, c, d, w, k]) => P(lock(a, b, c, d, w, k), HAIR, 4));
}
const mouthOpen = (w, h, y = 30, teeth = true) => {
  P(`M${-w} ${y}Q0 ${y - 10} ${w} ${y}Q${w * .8} ${y + h} 0 ${y + h + 4}Q${-w * .8} ${y + h} ${-w} ${y}Z`, '#7d1f2c', 4);
  P(`M${-w * .5} ${y + h * .7}Q0 ${y + h * .4} ${w * .5} ${y + h * .7}Q0 ${y + h + 2} ${-w * .5} ${y + h * .7}Z`, '#ff8aa0', 0);
  if (teeth) { let d = `M${-w + 3} ${y}`; for (let i = 0; i <= 6; i++) d += `L${f(-w + 3 + (i + .5) * (2 * w - 6) / 7)} ${y + 9}L${f(-w + 3 + (i + 1) * (2 * w - 6) / 7)} ${y + 1}`; P(d + 'Z', '#ffffff', 2); }
};
function chibiShock(t) {
  const sh = Math.sin(t * 60) * 3;
  G(`translate(${f(sh)} 0)`, () => {
    P('M-40 60Q0 80 40 60L52 140L-52 140Z', SHIRT, 4);
    G(T(-46, 70, 1, -40 + Math.sin(t * 20) * 6), () => { P('M0 0L-10 -80L10 -80L14 0Z', SHIRT, 4); P(blob([[-22, -86], [-30, -110], [-14, -104], [-12, -124], [0, -108], [10, -124], [12, -102], [24, -104], [16, -84]]), SKIN, 3); });
    G(T(46, 70, 1, 40 - Math.sin(t * 20) * 6), () => { P('M0 0L-10 -80L10 -80L14 0Z', SHIRT, 4); P(blob([[-22, -86], [-30, -110], [-14, -104], [-12, -124], [0, -108], [10, -124], [12, -102], [24, -104], [16, -84]]), SKIN, 3); });
    chibiHead(t, () => {
      E(-20, 2, 16, 17, '#ffffff', 4); E(20, 2, 16, 17, '#ffffff', 4); E(-19, 3, 3.5, 3.5, OL, 0); E(19, 3, 3.5, 3.5, OL, 0);
      L('M-36 -20L-8 -14M36 -20L8 -14', OL, 4);
      mouthOpen(26, 30, 26);
      P('M44 -10Q52 6 46 14Q38 8 44 -10Z', '#7ccaf7', 2); P('M-48 8Q-42 22 -48 28Q-56 20 -48 8Z', '#7ccaf7', 2);
    }, 11);
  });
}
function chibiAngry(t) {
  flame(-60, 120, 1.1, t, 0); flame(60, 120, 1.2, t, 2); flame(0, 110, 1.5, t, 4);
  P('M-42 60Q0 80 42 60L54 140L-54 140Z', SHIRT, 4);
  const shk = Math.sin(t * 18) * 6;
  E(-50, 84 + shk, 20, 18, SKIN, 4); E(50, 84 - shk, 20, 18, SKIN, 4); L(`M-60 ${80 + shk}h18M40 ${80 - shk}h18`, SKIN_D, 2.5);
  chibiHead(t, () => {
    flame(-20, 12, .2, t * 1.5, 1); flame(20, 12, .2, t * 1.5, 3);
    L('M-38 -22L-8 -10M38 -22L8 -10', OL, 5);
    mouthOpen(24, 26, 28);
    P('M26 -28Q32 -22 26 -16', '#7ccaf7', 0);
  }, 21);
  G(T(46, -60, .9 + Math.sin(t * 10) * .08), () => { P('M-14 -4Q-4 -4 -4 -14M4 -14Q4 -4 14 -4M14 4Q4 4 4 14M-4 14Q-4 4 -14 4', 'none', 6, '#e8202f'); });
}
function chibiHappy(t) {
  const wave = Math.sin(t * 6) * 10;
  P('M-36 60Q0 76 36 60L46 140L-46 140Z', SHIRT, 4);
  [[-1, wave], [1, -wave]].forEach(([sd, w]) => G(T(sd * 36, 66, 1, sd * (55 + w)), () => { P('M-6 0L-6 -130L6 -130L6 0Z', SKIN, 4); P(blob([[-16, -128], [-22, -150], [-8, -146], [-6, -162], [4, -148], [14, -158], [12, -140], [20, -136], [10, -126]]), SKIN, 3); }));
  chibiHead(t, () => {
    L('M-34 0Q-20 -16 -6 0M6 0Q20 -16 34 0', OL, 5);
    P('M-22 22Q0 20 22 22Q18 54 0 56Q-18 54 -22 22Z', '#7d1f2c', 4); P('M-12 44Q0 36 12 44Q0 54 -12 44Z', '#ff8aa0', 0);
    E(-34, 20, 9, 5, '#ff9fb2', 0, ' opacity=".7"'); E(34, 20, 9, 5, '#ff9fb2', 0, ' opacity=".7"');
  }, 31);
}
function chibiSleep(t) {
  P('M-170 40Q-180 -20 -120 -30L160 -40Q200 -20 190 40Q100 70 -160 60Z', '#ffffff', 4, '#9aa4c6');
  P('M-60 30L200 10L210 90L-60 100Z', '#5d6fd8', 4); // blanket
  G(T(-100, -4, 1, -75), () => chibiHead(t, () => {
    L('M-34 4Q-20 12 -6 4M6 4Q20 12 34 4', OL, 5);
    P('M-10 30Q0 24 10 30Q8 44 0 44Q-8 44 -10 30Z', '#7d1f2c', 3);
    const dr = (t * .6) % 1; P(`M12 40Q22 ${f(50 + dr * 14)} 16 ${f(60 + dr * 18)}Q8 ${f(52 + dr * 14)} 12 40Z`, '#9fdcff', 2);
  }, 41));
}
function chibiSip(t) {
  P('M-80 60L80 60L80 110L-80 110Z', '#f1ebe0', 4); // the block he sits on
  P('M-40 10Q0 26 40 10L46 64L-46 64Z', SHIRT, 4); P('M-70 64Q-40 40 0 52Q40 40 70 64Q40 76 0 70Q-40 76 -70 64Z', SHIRT, 4);
  const lift = Math.max(0, Math.sin(t * 2.2)) * 6;
  G('translate(0 -40)', () => chibiHead(t, () => { L('M-32 2Q-20 -8 -8 2M8 2Q20 -8 32 2', OL, 5); L('M-10 26Q-5 32 0 26Q5 32 10 26', OL, 3.5); }, 51));
  G(`translate(0 ${30 - lift})`, () => { E(-30, 30, 13, 11, SKIN, 3); E(30, 30, 13, 11, SKIN, 3); P('M-24 0L24 0L22 44L-22 44Z', '#ffffff', 4); P('M24 8Q40 10 38 24Q36 36 22 34', 'none', 4); P('M-10 30Q-12 20 -8 14L-4 20Q0 18 4 20L8 14Q12 20 10 30Z', '#ffffff', 2.5); E(-4, 24, 1.5, 1.8, OL, 0); E(4, 24, 1.5, 1.8, OL, 0); });
}
function cat(t) {
  const b = Math.abs(Math.sin(t * 7)) * 10;
  G(`translate(0 ${-b})`, () => {
    P(blob([[-110, 120], [-120, 20], [-90, -60], [-80, -110], [-50, -80], [0, -90], [50, -80], [80, -110], [92, -60], [120, 20], [110, 120]]), '#ffffff', 5);
    P(blob([[-90, -60], [-80, -104], [-50, -78], [-10, -86], [-20, -30], [-70, -20]]), '#f2a24a', 0);
    P(blob([[20, -86], [50, -78], [80, -104], [90, -60], [70, -20], [30, -40]]), '#7c7a85', 0);
    E(-34, -30, 14, 15, OL, 0); E(34, -30, 14, 15, OL, 0); E(-30, -35, 5, 5, '#fff', 0); E(38, -35, 5, 5, '#fff', 0);
    P('M-26 0Q0 -6 26 0Q22 40 0 44Q-22 40 -26 0Z', '#7d1f2c', 4); P('M-12 26Q0 18 12 26Q0 40 -12 26Z', '#ff8aa0', 0);
    E(0, -10, 6, 4, '#f08aa0', 2);
    [[-1, 1], [1, -1]].forEach(([sd]) => G(T(sd * 92, 40, 1, sd * 18), () => { E(0, 0, 26, 32, '#ffffff', 4); E(0, 8, 9, 8, '#ffb0c4', 0); E(-10, -10, 5, 5, '#ffb0c4', 0); E(0, -16, 5, 5, '#ffb0c4', 0); E(10, -10, 5, 5, '#ffb0c4', 0); }));
  });
}

// ---------- the 10-second timeline ----------
const CUES = [
  { at: 0, a: 'whoosh' }, { at: 1.5, a: 'pop' }, { at: 1.62, a: 'sparkle' },
  { at: 2.4, a: 'shock' }, { at: 3.6, a: 'fire' }, { at: 4.8, a: 'hearts' }, { at: 5.8, a: 'boing' },
  { at: 6.8, a: 'note' }, { at: 7.8, a: 'zzz' }, { at: 9.1, a: 'sparkle' },
];
function sticker(t, t0, x, y, s, r, fn) { const k = pop(t, t0); if (k <= 0) return; G(T(x, y, s * k, r * k + (1 - k) * -20), fn); }
function render(t) {
  out = [];
  const cam = 1 + easeInOut(seg(t, 7.6, 10)) * .07, shake = t > 2.4 && t < 2.75 ? Math.sin(t * 90) * 5 : 0;
  G(`translate(${f(640 + shake)} 360) scale(${f(cam * 1000) / 1000}) translate(-640 -360)`, () => {
    sky(t);
    room(t, seg(t, 0, 1));
    // stickers, each popping in with its sound
    sticker(t, 2.4, 300, 170, .95, -8, () => { burst(70, -60, 120, 11, t); bang(-150, -60, 1, -14); bang(-100, -70, 1, -4); bang(-50, -62, .9, 8); chibiShock(t); });
    sticker(t, 3.6, 1140, 360, .78, 4, () => chibiAngry(t));
    sticker(t, 4.8, 215, 420, .78, -6, () => { chibiHappy(t); const hf = (t * .7) % 1; heart(-110, -20 - hf * 60, .9, -14); heart(100, -50 - ((hf + .5) % 1) * 60, .8, 12); });
    sticker(t, 6.8, 1080, 165, .7, 0, () => { chibiSip(t); G(T(110, -60 - Math.sin(t * 3) * 10, 1, 10), () => { P('M0 0L0 -50L26 -40L26 -32L6 -40L6 0Z', OL, 0); E(-8, 2, 10, 8, OL, 0); }); });
    sticker(t, 7.8, 1095, 625, .66, -6, () => { chibiSleep(t); ['Z', 'Z', 'Z'].forEach((z, i) => { const k = ((t * .8 + i * .33) % 1); out.push(`<text x="${f(60 + i * 40 + k * 30)}" y="${f(-30 - i * 26 - k * 22)}" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${44 - i * 6}" fill="#2f7ef2" stroke="#ffffff" stroke-width="4" paint-order="stroke" opacity="${f(1 - k * .6)}">${z}</text>`); }); });
    // the main character rises into frame, gives a thumbs-up and winks
    const rise = easeOut(seg(t, .5, 1.4)), wink = seg(t, 9.05, 9.15) - seg(t, 9.6, 9.75);
    mainChar(t, 680, lerp(1000, 345, rise) + Math.sin(t * 1.6) * 4, .95, { wink, look: 1, smile: seg(t, 1.5, 1.9) + wink });
    sticker(t, 5.8, 120, 640, .62, 8, () => { cat(t); bang(-70, -150, .55, -10, '#ffd52e'); bang(-25, -160, .55, 6, '#ffd52e'); });
    const th = pop(t, 1.5, .5); if (th > 0) thumb(455, lerp(840, 590, th), .95 * th, -8);
    const sp = pop(t, 1.62, .35) * (1 - seg(t, 2.6, 3)) + pop(t, 9.1, .3) * (1 - seg(t, 9.8, 10));
    if (sp > 0) { sparkle(560, 380, .9 * sp, t * 40); sparkle(870, 250, .45 * sp, -t * 50); sparkle(430, 300, .3 * sp, t * 30); }
  });
  // fade in from white and out to white at the loop point
  const wf = 1 - seg(t, 0, .35) + seg(t, 9.7, 10);
  if (wf > 0) out.push(`<rect width="${W}" height="${H}" fill="#ffffff" opacity="${f(wf * 100) / 100}"/>`);
  return out.join('');
}
