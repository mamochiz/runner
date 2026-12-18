// ===== Fish-head bodybuilder: 15 s pose show on the beach, anime style =====
const W = 1280, H = 720, DUR = 15;
const OL = '#1d1420', SKIN = '#f0b088', SKIN_S = '#cf8460', SKIN_D = '#9c5537', SKIN_L = '#ffdcc0', SHORTS = '#d9262c', SHORTS_S = '#9e1419';
let out = [];
const f = n => Math.round(n * 10) / 10;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // overshoot: the pose "snaps" in
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function P(d, fill, sw = 4, stroke = OL, extra = '') { out.push(`<path d="${d}" fill="${fill}" stroke="${sw ? stroke : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function L(d, stroke = OL, sw = 3, extra = '') { out.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function E(cx, cy, rx, ry, fill, sw = 4, extra = '') { out.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${sw ? OL : 'none'}" stroke-width="${sw}"${extra}/>`); }
function G(tf, fn, extra = '') { out.push(`<g transform="${tf}"${extra}>`); fn(); out.push('</g>'); }
const T = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${Math.round(s * 1000) / 1000})`;
const pt = p => `${f(p[0])} ${f(p[1])}`;

// ---------- poses ----------
// arm points are absolute in body space (hips at 0,0, up is negative y); L = screen-left arm
const mirror = a => a.map(([x, y]) => [-x, y]);
const RELAX = { L: [[-188, -150], [-196, -12]], lat: .35, hunch: 0, tilt: -8, hy: 0, mouth: .25, bul: .15, crunch: 0, eye: 'open' };
const DB = { L: [[-300, -300], [-258, -472]], lat: .7, hunch: .2, tilt: -14, hy: 0, mouth: .7, bul: 1, crunch: .3, eye: 'star' };
const LAT = { L: [[-268, -172], [-108, -42]], lat: 1.25, hunch: 0, tilt: -6, hy: -6, mouth: .45, bul: .45, crunch: .2, eye: 'open' };
const MM = { L: [[-222, -168], [-58, -112]], lat: .95, hunch: 1, tilt: 6, hy: 22, mouth: 1, bul: 1, crunch: .7, eye: 'squint' };
const KISS = { L: LAT.L, R: mirror(DB.L), lat: .8, hunch: .2, tilt: 22, hy: 6, mouth: 0, bul: 1, crunch: .3, eye: 'closed', pucker: 1 };
const ABS = { L: [[-238, -468], [-74, -505]], lat: .45, hunch: 0, tilt: -16, hy: 0, mouth: .55, bul: .55, crunch: 1, eye: 'star' };
// [start of transition, pose]
const SEQ = [[0, RELAX], [1.0, DB], [3.3, LAT], [5.6, MM], [7.9, KISS], [10.2, ABS], [12.5, DB]];
const TR = .35, HITS = SEQ.slice(1).map(([s]) => s + TR);
const armOf = (p, side) => side < 0 ? p.L : (p.R || mirror(p.L));
function poseAt(t) {
  let i = 0; while (i + 1 < SEQ.length && SEQ[i + 1][0] <= t) i++;
  const [s, cur] = SEQ[i], prev = i ? SEQ[i - 1][1] : cur, k = i ? back(seg(t, s, s + TR)) : 1, kl = clamp(k);
  const mixA = side => armOf(prev, side).map((p, j) => [lerp(p[0], armOf(cur, side)[j][0], k), lerp(p[1], armOf(cur, side)[j][1], k)]);
  const o = { L: mixA(-1), R: mixA(1), idx: i, since: t - s, locked: t - s > TR };
  for (const key of ['lat', 'hunch', 'tilt', 'hy', 'mouth', 'bul', 'crunch']) o[key] = lerp(prev[key], cur[key], key === 'bul' ? kl : k);
  o.pucker = lerp(prev.pucker || 0, cur.pucker || 0, kl); o.eye = kl > .5 ? cur.eye : prev.eye;
  return o;
}

// ---------- beach ----------
function beach(t, cam) {
  out.push(`<rect width="${W}" height="${H}" fill="url(#skyG)"/>`);
  E(1080, 110, 150, 150, 'url(#sunG)', 0);
  [[180, 120, 1], [520, 70, .8], [880, 190, 1.1], [1180, 300, .7]].forEach(([x, y, s], i) => {
    const xx = ((x + t * 8 * (1 + i * .3)) % 1500) - 110;
    G(T(xx, y, s), () => P('M-90 20Q-100 -10 -60 -14Q-50 -48 -10 -40Q14 -66 50 -40Q92 -46 92 -10Q120 0 104 22Z', '#ffffff', 0, OL, ' opacity=".92"'));
  });
  // island and sea
  P('M-20 392Q60 330 150 336Q210 300 280 340Q330 346 360 392Z', '#3f8f63', 0); P('M40 392Q120 352 200 356Q260 340 330 392Z', '#2e7350', 0);
  out.push(`<rect y="390" width="${W}" height="140" fill="url(#seaG)"/>`);
  for (let i = 0; i < 9; i++) { const y = 405 + i * 13, x = ((i * 173 + t * (20 + i * 6)) % 1500) - 150; L(`M${f(x)} ${y}h${60 + i * 8}`, '#ffffff', 2.5, ` opacity="${f(.5 - i * .04)}"`); }
  // foam line washing in and out
  const wv = Math.sin(t * 1.4) * 14;
  out.push(`<path d="M0 ${f(520 + wv)}Q160 ${f(505 + wv)} 320 ${f(522 + wv)}T640 ${f(518 + wv)}T960 ${f(524 + wv)}T1280 ${f(516 + wv)}L1280 720L0 720Z" fill="url(#sandG)"/>`);
  L(`M0 ${f(520 + wv)}Q160 ${f(505 + wv)} 320 ${f(522 + wv)}T640 ${f(518 + wv)}T960 ${f(524 + wv)}T1280 ${f(516 + wv)}`, '#ffffff', 7, ' opacity=".85"');
  for (let i = 0; i < 18; i++) E(rnd(i) * W, 600 + rnd(i + 9) * 110, 6 + rnd(i + 3) * 8, 2.5, '#d9b27a', 0);
}

// anime speed lines radiating from behind him; stronger on each hit
function burst(t, hitK) {
  const op = .16 + hitK * .55;
  let d = '';
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2 + rnd(i) * .08 + t * .05, r0 = 260 + rnd(i + 30) * 120 - hitK * 60, w = .012 + rnd(i + 60) * .018;
    const cx = 640, cy = 300;
    d += `M${f(cx + Math.cos(a) * r0)} ${f(cy + Math.sin(a) * r0)}L${f(cx + Math.cos(a - w) * 1100)} ${f(cy + Math.sin(a - w) * 1100)}L${f(cx + Math.cos(a + w) * 1100)} ${f(cy + Math.sin(a + w) * 1100)}Z`;
  }
  out.push(`<path d="${d}" fill="#ffffff" opacity="${f(op * 100) / 100}"/>`);
}
function star(x, y, r, fill = '#fffbe0', op = 1) {
  P(`M${f(x)} ${f(y - r)}Q${f(x + r * .14)} ${f(y - r * .14)} ${f(x + r)} ${f(y)}Q${f(x + r * .14)} ${f(y + r * .14)} ${f(x)} ${f(y + r)}Q${f(x - r * .14)} ${f(y + r * .14)} ${f(x - r)} ${f(y)}Q${f(x - r * .14)} ${f(y - r * .14)} ${f(x)} ${f(y - r)}Z`, fill, 0, OL, ` opacity="${f(op * 100) / 100}"`);
}
function sparkles(t, boost) {
  for (let i = 0; i < 16; i++) {
    const ph = (t * (.6 + rnd(i) * .7) + rnd(i + 4)) % 1, x = 80 + rnd(i + 11) * 1120, y = 40 + rnd(i + 22) * 460;
    if (Math.abs(x - 640) < 230 && y > 120) continue; // keep his face and body clear
    const s = Math.sin(ph * Math.PI);
    star(x, y, (10 + rnd(i + 7) * 18) * s * (1 + boost * .6), i % 3 ? '#fffbe0' : '#ffd0f4', s);
  }
}

// ---------- body parts ----------
// a tapered limb from A to B; `bul` swells one side (the muscle belly)
function limb(A, B, wa, wb, bul, side, fill = SKIN, sw = 4) {
  const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1, n = [-dy / len, dx / len];
  const p1 = [A[0] + n[0] * wa, A[1] + n[1] * wa], p2 = [B[0] + n[0] * wb, B[1] + n[1] * wb], p3 = [B[0] - n[0] * wb, B[1] - n[1] * wb], p4 = [A[0] - n[0] * wa, A[1] - n[1] * wa];
  const m = [(A[0] + B[0]) / 2 - dx * .08, (A[1] + B[1]) / 2 - dy * .08], wm = (wa + wb) / 2;
  const c1 = [m[0] + n[0] * (wm + (side > 0 ? bul : bul * .25)), m[1] + n[1] * (wm + (side > 0 ? bul : bul * .25))];
  const c2 = [m[0] - n[0] * (wm + (side < 0 ? bul : bul * .25)), m[1] - n[1] * (wm + (side < 0 ? bul : bul * .25))];
  P(`M${pt(p1)}Q${pt(c1)} ${pt(p2)}A${f(wb)} ${f(wb)} 0 0 0 ${pt(p3)}Q${pt(c2)} ${pt(p4)}A${f(wa)} ${f(wa)} 0 0 0 ${pt(p1)}Z`, fill, sw);
  return { n, m, c1, c2 };
}
function fist(x, y, s, sd) {
  G(T(x, y, s, 0), () => {
    P('M-40 -26Q-44 -46 -18 -46L26 -44Q46 -40 44 -14L42 22Q36 42 6 42L-24 40Q-46 34 -44 8Z', SKIN, 4);
    L('M-20 -44Q-22 -30 -12 -24M2 -46Q0 -32 10 -24M22 -44Q22 -30 30 -24', SKIN_D, 2.5);
    P(`M${-sd * 44} 0Q${-sd * 58} 16 ${-sd * 40} 28Q${-sd * 22} 30 ${-sd * 20} 14Z`, SKIN, 3.5);
    P('M-30 20Q0 34 34 18Q30 36 6 38Q-22 36 -30 20Z', SKIN_S, 0);
  });
}
function arm(S, Ep, Hp, sd, ps, t) {
  const tremble = ps.locked ? Math.sin(t * 70 + sd) * ps.bul * 1.6 : 0;
  const E2 = [Ep[0] + tremble, Ep[1]], H2 = [Hp[0], Hp[1] + tremble];
  // which side the biceps swells toward: toward the hand when flexed upward
  const up = H2[1] < E2[1] - 40, bside = up ? -sd : sd;
  const u = limb(S, E2, 50, 40, 16 + ps.bul * 30, bside);
  // biceps highlight and the split line between biceps and triceps
  L(`M${pt([lerp(S[0], E2[0], .25) + u.n[0] * 10 * bside, lerp(S[1], E2[1], .25) + u.n[1] * 10 * bside])}Q${pt([u.m[0] + u.n[0] * (24 + ps.bul * 18) * bside, u.m[1] + u.n[1] * (24 + ps.bul * 18) * bside])} ${pt([lerp(S[0], E2[0], .82), lerp(S[1], E2[1], .82)])}`, SKIN_L, 6 + ps.bul * 3, ' opacity=".8"');
  L(`M${pt([lerp(S[0], E2[0], .3) - u.n[0] * 18 * bside, lerp(S[1], E2[1], .3) - u.n[1] * 18 * bside])}Q${pt(u.m)} ${pt([lerp(S[0], E2[0], .85) - u.n[0] * 6 * bside, lerp(S[1], E2[1], .85) - u.n[1] * 6 * bside])}`, SKIN_D, 3, ' opacity=".7"');
  const fa = limb(E2, H2, 38, 30, 14, -bside);
  L(`M${pt([lerp(E2[0], H2[0], .15), lerp(E2[1], H2[1], .15)])}Q${pt([fa.m[0] - fa.n[0] * 10 * bside, fa.m[1] - fa.n[1] * 10 * bside])} ${pt([lerp(E2[0], H2[0], .8), lerp(E2[1], H2[1], .8)])}`, SKIN_D, 2.5, ' opacity=".6"');
  // veins when straining
  if (ps.bul > .6) L(`M${pt([lerp(E2[0], H2[0], .2), lerp(E2[1], H2[1], .2)])}q${f(fa.n[0] * 8)} ${f(fa.n[1] * 8 + 10)} ${f((H2[0] - E2[0]) * .25)} ${f((H2[1] - E2[1]) * .25)}t${f((H2[0] - E2[0]) * .25)} ${f((H2[1] - E2[1]) * .25)}`, '#b86848', 2.5, ` opacity="${f((ps.bul - .6) * 2)}"`);
  fist(H2[0], H2[1], 1, sd);
  // deltoid cap over the shoulder joint
  P(`M${S[0] - sd * 40} ${S[1] - 6}Q${S[0] + sd * 10} ${S[1] - 58} ${S[0] + sd * 58} ${S[1] - 2}Q${S[0] + sd * 66} ${S[1] + 50} ${S[0] + sd * 34} ${S[1] + 70}Q${S[0] - sd * 6} ${S[1] + 40} ${S[0] - sd * 40} ${S[1] - 6}Z`, SKIN, 4);
  L(`M${S[0] - sd * 6} ${S[1] - 34}Q${S[0] + sd * 40} ${S[1] - 30} ${S[0] + sd * 48} ${S[1] + 10}`, SKIN_L, 6, ' opacity=".8"');
}
function legs(t, ps) {
  const bend = ps.crunch * 8 + ps.hunch * 10;
  for (const sd of [-1, 1]) {
    const hip = [sd * 52, 40], knee = [sd * (86 + bend), 222], foot = [sd * 90, 392];
    limb(knee, foot, 52, 32, 30, sd); // calf swells outward
    L(`M${sd * 90} 250Q${sd * 112} 300 ${sd * 92} 350`, SKIN_D, 3, ' opacity=".6"');
    P(`M${sd * 60} 392Q${sd * 62} 372 ${sd * 90} 372Q${sd * 128} 376 ${sd * 134} 398Q${sd * 110} 410 ${sd * 66} 406Z`, SKIN, 4);
    limb(hip, knee, 82, 54, 30, sd); // thigh
    L(`M${sd * 40} 140Q${sd * 60} 190 ${sd * 64} 214M${sd * 100} 150Q${sd * 104} 186 ${sd * 92} 212`, SKIN_D, 3, ' opacity=".7"');
    E(sd * 76, 226, 22, 14, SKIN_S, 0, ' opacity=".7"');
  }
  // shorts
  P('M-130 -18Q0 -30 130 -18L150 150Q90 166 18 152L0 92L-18 152Q-90 166 -150 150Z', SHORTS, 5);
  P('M-130 -18Q0 -30 130 -18L132 6Q0 -4 -132 6Z', SHORTS_S, 4);
  P('M70 10L142 22L150 150Q120 160 96 158Z', SHORTS_S, 0, OL, ' opacity=".55"');
  L('M-8 4Q-30 30 -42 40M8 4Q30 30 44 40M-6 0Q0 8 6 0', '#f4f0ea', 4);
}
function torso(t, ps) {
  const lw = 112 + ps.lat * 46, sh = -290 - ps.hunch * 22, br = Math.sin(t * 2.2) * 3;
  // traps rise when he crunches into "most muscular"
  P(`M-60 ${sh - 50}Q-110 ${sh - 40 - ps.hunch * 30} -160 ${sh + 4}L160 ${sh + 4}Q110 ${sh - 40 - ps.hunch * 30} 60 ${sh - 50}Z`, SKIN, 4);
  P(`M-168 ${sh + 2}Q-178 -250 ${-lw} -170Q-112 -100 -92 -20L92 -20Q112 -100 ${lw} -170Q178 -250 168 ${sh + 2}Q0 ${sh - 26} -168 ${sh + 2}Z`, SKIN, 5);
  // side shadow and lats
  P(`M${lw - 18} -176Q108 -100 92 -22L70 -22Q92 -100 ${lw - 40} -176Z`, SKIN_S, 0, OL, ' opacity=".8"');
  P(`M${-lw + 18} -176Q-108 -100 -92 -22L-80 -22Q-98 -100 ${-lw + 34} -176Z`, SKIN_S, 0, OL, ' opacity=".5"');
  // scales grow over the collarbones where the fish head meets the body
  for (let r = 0; r < 3; r++) for (let c = -4 + r; c <= 4 - r; c++) { const x = c * 22 + (r % 2) * 11, y = sh - 32 + r * 16; L(`M${f(x - 11)} ${f(y)}q11 12 22 0`, '#8fa4b8', 2.5, ` opacity="${f(.85 - r * .25)}"`); }
  // pecs, with a bounce
  for (const sd of [-1, 1]) {
    const pb = ps.pec ? ps.pec * (sd < 0 ? 1 : -1) : 0, y0 = br + pb;
    P(`M${sd * 6} ${f(-268 + y0)}Q${sd * 70} ${f(-292 + y0)} ${sd * 150} ${f(-262 + y0)}Q${sd * 160} ${f(-200 + y0)} ${sd * 104} ${f(-182 + y0)}Q${sd * 50} ${f(-172 + y0)} ${sd * 6} ${f(-196 + y0)}Z`, SKIN, 4);
    P(`M${sd * 16} ${f(-194 + y0)}Q${sd * 60} ${f(-176 + y0)} ${sd * 108} ${f(-186 + y0)}Q${sd * 60} ${f(-166 + y0)} ${sd * 16} ${f(-182 + y0)}Z`, SKIN_D, 0, OL, ' opacity=".55"');
    L(`M${sd * 40} ${f(-262 + y0)}Q${sd * 90} ${f(-270 + y0)} ${sd * 128} ${f(-248 + y0)}`, SKIN_L, 7, ' opacity=".85"');
    E(sd * 92, -212 + y0, 6, 5, '#c66e5a', 0);
  }
  // abs: three rows plus the lower pair, deeper when crunched
  const cr = ps.crunch, ab = '#c97c58';
  for (let r = 0; r < 4; r++) for (const sd of [-1, 1]) {
    const y = -164 + r * 38 + cr * r * 2, w = 42 - r * 3, x = sd * (8 + w / 2 + 4);
    P(`M${f(x - w / 2)} ${f(y)}Q${f(x)} ${f(y - 8)} ${f(x + w / 2)} ${f(y)}L${f(x + w / 2 - 2)} ${f(y + 28)}Q${f(x)} ${f(y + 34)} ${f(x - w / 2 + 2)} ${f(y + 28)}Z`, SKIN, 0);
    L(`M${f(x - w / 2 + 2)} ${f(y + 31)}Q${f(x)} ${f(y + 38)} ${f(x + w / 2 - 2)} ${f(y + 31)}`, ab, 3 + cr * 2.5);
    L(`M${f(x - w / 2 + 8)} ${f(y + 6)}q${f(w * .3)} -4 ${f(w * .5)} 0`, SKIN_L, 4, ' opacity=".7"');
  }
  L(`M0 -178L0 -20`, ab, 3 + cr * 2);
  // obliques and the V into the shorts
  for (const sd of [-1, 1]) {
    L(`M${sd * 64} -60Q${sd * 50} -26 ${sd * 22} -12`, SKIN_D, 3.5);
    for (let i = 0; i < 3; i++) L(`M${sd * (lw - 32 - i * 4)} ${-176 + i * 24}l${-sd * 24} 10`, SKIN_D, 3, ' opacity=".7"');
  }
  E(0, -38, 5, 7, SKIN_D, 0);
}

// ---------- the fish head ----------
function fishHead(t, ps) {
  const mo = ps.mouth * (.8 + .2 * Math.sin(t * 9)), pk = ps.pucker;
  // dorsal fin flicking
  const fin = Math.sin(t * 6) * 6;
  P(`M-120 -60Q-150 ${-150 + fin} -96 ${-196 + fin}Q-60 ${-196 + fin} -40 -150Q-70 -120 -120 -60Z`, '#7f9bb8', 4);
  L(`M-116 -80L-112 ${-160 + fin}M-96 -100L-86 ${-184 + fin}M-72 -124L-62 ${-186 + fin}`, '#4c6787', 2.5);
  // head mass: dark back, silver cheek, white throat
  P('M-126 70C-160 -60 -70 -178 40 -170C126 -162 172 -88 166 -24C160 30 116 80 56 98C-12 120 -92 116 -126 70Z', 'url(#fishG)', 5);
  P('M-110 64C-118 10 -60 -20 20 -10C90 -2 140 20 150 10C138 58 100 86 50 98C-14 116 -86 108 -110 64Z', '#e9eef4', 0);
  P('M-60 -90C-10 -110 70 -90 110 -60C70 -50 10 -60 -60 -90Z', '#d8e86a', 0, OL, ' opacity=".35"'); // yellow-green sheen
  // scales on the crown
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6 - r; c++) { const x = -96 + c * 26 + r * 13, y = -112 + r * 22; L(`M${f(x - 12)} ${f(y)}q12 13 24 0`, '#9fb6cf', 2, ' opacity=".7"'); }
  // gill cover
  L('M-40 -128Q-86 -30 -50 90', OL, 4); L('M-58 -112Q-98 -24 -66 82', '#7088a4', 3);
  // mouth at the snout
  if (pk > .5) {
    E(160, -14, 22 + Math.sin(t * 20) * 2, 20, '#e48c9a', 4); E(162, -14, 9, 8, '#5a1424', 0);
  } else {
    const oy = 14 + mo * 40;
    P(`M118 -34Q160 -46 170 -22Q178 ${f(-6 + oy * .5)} 160 ${f(oy)}Q130 ${f(oy + 8)} 112 ${f(oy * .5)}Z`, '#4a1222', 4);
    P(`M124 ${f(oy * .55)}Q146 ${f(oy * .3)} 160 ${f(oy * .7)}Q138 ${f(oy + 4)} 124 ${f(oy * .55)}Z`, '#e8687c', 0);
    L('M116 -32Q150 -44 172 -22', '#c9d3dd', 6); // upper lip
    L(`M112 ${f(oy * .5)}Q134 ${f(oy + 12)} 162 ${f(oy + 2)}`, '#c9d3dd', 6);
  }
  // the eye, with an anime brow to carry the expression
  const ex = 44, ey = -84;
  E(ex, ey, 40, 40, '#e8d25a', 4); E(ex, ey, 31, 31, '#fffdf2', 0);
  if (ps.eye === 'closed') { L(`M${ex - 28} ${ey + 2}Q${ex} ${ey + 22} ${ex + 28} ${ey + 2}`, OL, 5); }
  else if (ps.eye === 'squint') { P(`M${ex - 36} ${ey - 4}L${ex + 36} ${ey - 16}L${ex + 34} ${ey + 4}Q${ex} ${ey + 14} ${ex - 34} ${ey + 8}Z`, OL, 0); E(ex + 6, ey + 2, 9, 5, '#fffdf2', 0); }
  else {
    const lx = Math.sin(t * 1.3) * 3;
    E(ex + 6 + lx, ey + 2, 19, 21, '#120c10', 0); E(ex - 2 + lx, ey - 6, 7, 7, '#fff', 0); E(ex + 14 + lx, ey + 10, 3, 3, '#fff', 0);
    if (ps.eye === 'star') { const tw = .7 + .3 * Math.sin(t * 12); star(ex - 2 + lx, ey - 6, 13 * tw, '#ffffff'); }
  }
  const bro = ps.eye === 'squint' ? 12 : ps.eye === 'closed' ? -4 : 0;
  P(`M${ex - 40} ${ey - 50 + bro}Q${ex} ${ey - 70 - bro} ${ex + 44} ${ey - 46 - bro * 1.6}L${ex + 40} ${ey - 38 - bro * 1.6}Q${ex} ${ey - 58 - bro} ${ex - 38} ${ey - 42 + bro}Z`, OL, 0);
  // straining: anime anger-vein cross on the crown
  if (ps.eye === 'squint') { const v = 1 + Math.sin(t * 18) * .12; G(T(-20, -132, v), () => L('M-14 -6Q-4 -4 -4 -14M14 -6Q4 -4 4 -14M-14 6Q-4 4 -4 14M14 6Q4 4 4 14', '#e03a3a', 4.5)); }
  // shine on the head
  L('M-30 -150Q30 -170 90 -140', '#ffffff', 7, ' opacity=".55"');
}

// ---------- the bodybuilder ----------
function hero(t, ps) {
  const S = [[-150, -290 - ps.hunch * 22], [150, -290 - ps.hunch * 22]];
  legs(t, ps);
  // hands behind the head: those arms are drawn before the torso's top so the head covers them
  torso(t, ps);
  neck(ps);
  arm(S[0], ...ps.L, -1, ps, t); arm(S[1], ...ps.R, 1, ps, t);
  G(T(4, -420 + ps.hy + ps.hunch * 18, 1, ps.tilt), () => fishHead(t, ps));
}
function neck(ps) { P(`M-70 ${-300 - ps.hunch * 22}L-60 -360L60 -360L70 ${-300 - ps.hunch * 22}Z`, SKIN, 4); P('M-56 -350L56 -350L60 -330L-60 -330Z', '#b9c6d4', 0, OL, ' opacity=".8"'); }

// ---------- effects ----------
function aura(t, k) { // flickering power aura for "most muscular"
  if (k <= 0) return;
  let d = '';
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI / 2 + (i / 21 - .5) * 3.4, r = 330 + Math.sin(t * 14 + i * 2.1) * 30 + rnd(i) * 40, cx = 0, cy = -230;
    const x = cx + Math.cos(a) * r * 1.1, y = cy + Math.sin(a) * r, w = .09;
    d += `M${f(cx + Math.cos(a - w) * 230)} ${f(cy + Math.sin(a - w) * 220)}Q${f(x + Math.sin(t * 20 + i) * 16)} ${f(y + 30)} ${f(x)} ${f(y - 40 - rnd(i + 3) * 60)}Q${f(x - 10)} ${f(y + 40)} ${f(cx + Math.cos(a + w) * 230)} ${f(cy + Math.sin(a + w) * 220)}Z`;
  }
  out.push(`<path d="${d}" fill="#ffcf3a" opacity="${f(k * .55 * 100) / 100}"/>`);
  out.push(`<path d="${d}" fill="none" stroke="#ff8a1e" stroke-width="5" opacity="${f(k * .7 * 100) / 100}" transform="scale(.9) translate(0 -20)"/>`);
}
function heart(x, y, s, op) { P(`M${f(x)} ${f(y + 14 * s)}C${f(x - 30 * s)} ${f(y - 6 * s)} ${f(x - 14 * s)} ${f(y - 26 * s)} ${f(x)} ${f(y - 10 * s)}C${f(x + 14 * s)} ${f(y - 26 * s)} ${f(x + 30 * s)} ${f(y - 6 * s)} ${f(x)} ${f(y + 14 * s)}Z`, '#ff5a8a', 3, OL, ` opacity="${f(op * 100) / 100}"`); }
function sweat(t, k) {
  for (let i = 0; i < 5; i++) { const ph = (t * 1.8 + i * .2) % 1, sd = i % 2 ? 1 : -1, x = sd * (170 + i * 18 + ph * 90), y = -460 + i * 30 + ph * 120;
    P(`M${f(x)} ${f(y)}q${-sd * 8} 14 0 20q${sd * 8} -6 0 -20z`, '#bfeaff', 2.5, '#3d86c4', ` opacity="${f(k * (1 - ph))}"`); }
}

// ---------- sound cues (seconds) ----------
const CUES = [
  { at: 0, a: 'waves', g: .9, loop: 1 }, { at: 0, a: 'music', g: .8, loop: 1 },
  ...SEQ.slice(1).map(([s]) => ({ at: s, a: 'whoosh', g: .8 })),
  ...HITS.slice(0, 5).map(h => ({ at: h, a: 'hit', g: .7 })), { at: 13.1, a: 'hit', g: .75 },
  { at: 2.1, a: 'sparkle', g: .8 }, { at: 4.4, a: 'boing', g: .7 }, { at: 4.85, a: 'boing', g: .6 },
  { at: 9.1, a: 'kiss', g: .8 }, { at: 11.2, a: 'sparkle', g: .8 }, { at: 13.25, a: 'applause', g: .8 }, { at: 13.4, a: 'sparkle', g: .7 },
].sort((a, b) => a.at - b.at).map(c => ({ ...c, g: c.g * 1.5 })); // master level

function render(t) {
  out = [];
  const ps = poseAt(t);
  // pec bounce during the lat spread
  ps.pec = t > 4.35 && t < 5.3 ? Math.sin((t - 4.35) * Math.PI * 4.2) * 12 * (1 - seg(t, 4.9, 5.3)) : 0;
  // most recent hit: punch zoom + flash
  const lastHit = [...HITS.slice(0, 5), 13.1].filter(h => h <= t).pop() ?? -9, hk = Math.exp(-(t - lastHit) * 5);
  // final: he crouches then jumps and lands into the last double biceps; camera pushes in
  const jump = t > 12.5 && t < 13.1 ? Math.sin(seg(t, 12.5, 13.1) * Math.PI) * 120 : 0;
  const zoom = 1 + hk * .05 + ease(seg(t, 13.1, 14.2)) * .28 + seg(t, 0, 1) * 0;
  const shake = ps.idx === 4 - 1 && ps.locked ? Math.sin(t * 63) * 3 : 0; // trembling with power in "most muscular"
  G(`translate(${f(640 + shake)} 360) scale(${f(1 + hk * .02)}) translate(-640 -360)`, () => beach(t));
  burst(t, hk);
  sparkles(t, hk);
  const hy = 445 + (zoom - 1) * 330 - jump, sc = .7 * zoom;
  G(T(640 + shake, hy, sc), () => {
    E(0, 400 + jump / sc, 190 - jump * .4, 26, '#000', 0, ' opacity=".18"'); // shadow on the sand
    aura(t, ps.idx === 3 ? seg(ps.since, .2, .5) * (1 - seg(t, 7.8, 8.0)) : 0);
    hero(t, ps);
    if (ps.idx === 3) sweat(t, seg(ps.since, .3, .6));
    // the kiss: hearts drift from the snout to the biceps
    if (t > 9.0 && t < 10.4) for (let i = 0; i < 4; i++) { const k = seg(t, 9.05 + i * .2, 9.85 + i * .2); if (k > 0 && k < 1) heart(lerp(175, 320 + i * 30, k) + Math.sin(k * 9 + i) * 14, lerp(-372, -600 - i * 20, k), .9 + i * .15, 1 - k); }
  });
  // hit flash
  if (hk > .3) out.push(`<rect width="${W}" height="${H}" fill="#fff" opacity="${f((hk - .3) * .5 * 100) / 100}"/>`);
  // the final shine sweeping across the screen
  if (t > 13.1 && t < 14.4) { const k = seg(t, 13.1, 14.2); for (let i = 0; i < 10; i++) star(640 + Math.cos(i * .63 + k * 2) * (200 + k * 380), 300 + Math.sin(i * .63 + k * 2) * (140 + k * 260), 30 * Math.sin(k * Math.PI), i % 2 ? '#fffbe0' : '#ffd0f4'); }
  out.push(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  const fade = Math.max(1 - seg(t, 0, .4), seg(t, 14.5, 15));
  if (fade > 0) out.push(`<rect width="${W}" height="${H}" fill="#000" opacity="${f(fade * 100) / 100}"/>`);
  return out.join('');
}
