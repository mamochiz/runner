// ===== Forest chase: 10 s, the camera backs away in front of him as he runs, face terrified =====
const W = 1280, H = 720, DUR = 10;
const OL = '#22161a', SKIN = '#fcb47c', SKIN_S = '#e89464', SKIN_D = '#b86a45', HAIR = '#1e171c', HAIR_H = '#5a4650', BEARD = '#2b1e1a', SHIRT = '#1c1a20', SHIRT_H = '#3b3842';
let out = [];
const f = n => Math.round(n * 10) / 10;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const mix = (c1, c2, k) => { const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16); const ch = s => Math.round(lerp((a >> s) & 255, (b >> s) & 255, k)); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function P(d, fill, sw = 4, stroke = OL, extra = '') { out.push(`<path d="${d}" fill="${fill}" stroke="${sw ? stroke : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function L(d, stroke = OL, sw = 3, extra = '') { out.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`); }
function E(cx, cy, rx, ry, fill, sw = 4, extra = '') { out.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${sw ? OL : 'none'}" stroke-width="${sw}"${extra}/>`); }
function G(tf, fn, extra = '') { out.push(`<g transform="${tf}"${extra}>`); fn(); out.push('</g>'); }
const T = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${Math.round(s * 1000) / 1000})`;
function lock(x0, y0, x1, y1, w, bend) { const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2; return `M${f(x0 - w)} ${f(y0)}Q${f(mx - w * .6)} ${f(my)} ${f(x1)} ${f(y1)}Q${f(mx + w * .9)} ${f(my)} ${f(x0 + w)} ${f(y0)}Z`; }

// ---------- the forest, rushing away from the camera ----------
const VP = [640, 330], CAMH = 520, FOC = 1.3, SPEED = 9, ZMIN = 1.1, SPAN = 26;
const TREES = Array.from({ length: 54 }, (_, i) => ({ side: i % 2 ? 1 : -1, x: 230 + rnd(i) * 900, z0: rnd(i + 50) * SPAN, w: 70 + rnd(i + 9) * 60, lean: (rnd(i + 3) - .5) * .06, tone: rnd(i + 7) }));
const BUSHES = Array.from({ length: 32 }, (_, i) => ({ side: i % 2 ? 1 : -1, x: 160 + rnd(i + 200) * 700, z0: rnd(i + 300) * SPAN, r: 90 + rnd(i + 400) * 90 }));
const CANOPY = Array.from({ length: 16 }, (_, i) => ({ x: (rnd(i + 600) - .5) * 2400, y: 520 + rnd(i + 700) * 260, z0: rnd(i + 800) * SPAN, r: 260 + rnd(i + 900) * 200 }));
const zAt = (z0, t) => ZMIN + ((z0 + SPEED * t) % SPAN);
const proj = (x, y, z) => { const s = FOC / z; return [VP[0] + x * s, VP[1] + y * s, s]; };
const fogK = z => clamp((z - 2) / (SPAN - 2)) ** .7;
function forest(t) {
  out.push(`<rect width="${W}" height="${H}" fill="url(#skyG)"/>`);
  // shafts of light through the canopy
  for (let i = 0; i < 5; i++) { const x = 380 + i * 120 + Math.sin(t * .3 + i) * 10; out.push(`<path d="M${f(x)} -20L${f(x + 70)} -20L${f(VP[0] + (x - 640) * .15 + 30)} ${VP[1] + 60}L${f(VP[0] + (x - 640) * .15)} ${VP[1] + 60}Z" fill="#fff6c8" opacity=".09"/>`); }
  // ground: a dirt path running back to the vanishing point
  P(`M0 ${H}L0 ${VP[1] + 8}L${W} ${VP[1] + 8}L${W} ${H}Z`, '#4d6b3c', 0);
  P(`M${VP[0] - 520} ${H}L${VP[0] - 16} ${VP[1] + 8}L${VP[0] + 16} ${VP[1] + 8}L${VP[0] + 520} ${H}Z`, '#8a6a48', 0);
  P(`M${VP[0] - 260} ${H}L${VP[0] - 8} ${VP[1] + 8}L${VP[0] + 8} ${VP[1] + 8}L${VP[0] + 260} ${H}Z`, '#9c7a54', 0, OL, ' opacity=".6"');
  // ground streaks to sell the speed
  for (let i = 0; i < 18; i++) { const z = zAt(rnd(i + 1000) * SPAN, t), [x0, y0] = proj((rnd(i + 1100) - .5) * 900, CAMH, z), [x1, y1] = proj((rnd(i + 1100) - .5) * 900, CAMH, z + 1.2); L(`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`, '#6b5036', 3, ` opacity="${f(.6 * (1 - fogK(z)))}"`); }
  // everything with depth, far to near
  const items = [];
  TREES.forEach(o => items.push({ z: zAt(o.z0, t), o, k: 'tree' }));
  BUSHES.forEach(o => items.push({ z: zAt(o.z0, t), o, k: 'bush' }));
  CANOPY.forEach(o => items.push({ z: zAt(o.z0, t), o, k: 'leaf' }));
  items.sort((a, b) => b.z - a.z);
  for (const { z, o, k } of items) {
    const fg = fogK(z), fade = clamp((SPAN + ZMIN - z) / 2.5);
    if (k === 'tree') {
      const [xb, yb, s] = proj(o.side * o.x, CAMH, z), w = o.w * s, top = -40, lean = o.lean * (yb - top);
      const col = mix(o.tone > .5 ? '#3a2b20' : '#2e2419', '#b7c4a0', fg), sh = mix('#1a130e', '#aebb98', fg);
      P(`M${f(xb - w / 2)} ${f(yb)}L${f(xb - w * .42 + lean)} ${top}L${f(xb + w * .42 + lean)} ${top}L${f(xb + w / 2)} ${f(yb)}Q${f(xb)} ${f(yb + w * .12)} ${f(xb - w / 2)} ${f(yb)}Z`, col, s > .6 ? 3 : 0, OL, ` opacity="${f(fade)}"`);
      P(`M${f(xb + w * .12 * -o.side)} ${f(yb)}L${f(xb + w * .1 * -o.side + lean)} ${top}L${f(xb + w * .42 * -o.side + lean)} ${top}L${f(xb + w / 2 * -o.side)} ${f(yb)}Z`, sh, 0, OL, ` opacity="${f(fade * .55)}"`);
      if (s > .35) for (let j = 0; j < 3; j++) L(`M${f(xb - w * .2 + j * w * .15)} ${f(yb - 40 * s - j * 70 * s)}q${f(4 * s)} ${f(-30 * s)} 0 ${f(-60 * s)}`, sh, Math.max(1, 3 * s), ` opacity="${f(fade * .7)}"`);
    } else if (k === 'bush') {
      const [x, y, s] = proj(o.side * o.x, CAMH, z), r = o.r * s, col = mix('#2f5a2c', '#b7c4a0', fg), hl = mix('#4f8a3e', '#c3cfa9', fg);
      P(`M${f(x - r)} ${f(y)}Q${f(x - r * 1.1)} ${f(y - r * .7)} ${f(x - r * .4)} ${f(y - r * .8)}Q${f(x - r * .1)} ${f(y - r * 1.3)} ${f(x + r * .4)} ${f(y - r * .9)}Q${f(x + r * 1.1)} ${f(y - r * .8)} ${f(x + r)} ${f(y)}Z`, col, s > .6 ? 3 : 0, OL, ` opacity="${f(fade)}"`);
      E(x - r * .3, y - r * .7, r * .3, r * .16, hl, 0, ` opacity="${f(fade * .6)}"`);
    } else {
      const [x, y, s] = proj(o.x, -o.y, z), r = o.r * s, col = mix('#1f3d22', '#aab994', fg);
      E(x, y, r, r * .55, col, 0, ` opacity="${f(fade * .95)}"`); E(x - r * .3, y + r * .2, r * .6, r * .35, mix('#2c5230', '#b3c19c', fg), 0, ` opacity="${f(fade * .8)}"`);
    }
  }
  // drifting leaves
  for (let i = 0; i < 14; i++) { const k = (t * (.25 + rnd(i) * .2) + rnd(i + 5)) % 1, x = rnd(i + 20) * W + Math.sin(t * 2 + i) * 40 + (rnd(i + 30) - .5) * k * 600, y = -20 + k * (H + 40);
    G(T(x, y, .8 + rnd(i + 40) * .8, t * 200 * (rnd(i) - .5)), () => P('M0 -10Q8 0 0 10Q-8 0 0 -10Z', i % 3 ? '#7aa847' : '#c9a23a', 1.5)); }
}

// ---------- the thing chasing him ----------
function chaser(t) {
  if (t < 3.8) return;
  const k = seg(t, 3.8, 8.2), lunge = ease(seg(t, 8.25, 9.4));
  const z = lerp(24, 7, k) * (1 - lunge * .82), [x, y, s] = proj(lerp(260, 140, k) - lunge * 120, CAMH, z), sc = s * 2.2, op = seg(t, 3.8, 4.6) * (1 - fogK(z) * .6);
  G(T(x + lerp(250, 200, k) * (1 - lunge), y, sc, lunge * -6), () => {
    P('M-60 0Q-70 -160 -40 -300Q-30 -380 0 -400Q30 -380 40 -300Q70 -160 60 0Z', '#0b0a0d', 0);
    for (const sd of [-1, 1]) { // long tapering arms ending in hooked claws
      const sw = Math.sin(t * 8) * 20 * sd, hx = sd * (190 + lunge * 40), hy = -40 - lunge * 140, ex = sd * 140, ey = -200 + sw;
      P(`M${sd * 30} -300Q${f(ex + sd * 14)} ${f(ey - 14)} ${f(hx + sd * 8)} ${f(hy)}L${f(hx - sd * 6)} ${f(hy + 2)}Q${f(ex - sd * 10)} ${f(ey + 16)} ${sd * 46} -250Z`, '#0b0a0d', 0);
      for (let c = 0; c < 4; c++) { const a = (c - 1.5) * .35 + (sd > 0 ? 0 : Math.PI) + (lunge ? -.6 * sd : .9 * sd); const cx = hx + Math.cos(a) * 34, cy = hy + Math.sin(a) * 34 + 20;
        P(`M${f(hx - 5)} ${f(hy)}Q${f((hx + cx) / 2 + sd * 6)} ${f((hy + cy) / 2 - 6)} ${f(cx)} ${f(cy)}L${f(hx + 5)} ${f(hy + 4)}Z`, '#0b0a0d', 0); }
    }
    E(0, -420, 46, 58, '#0b0a0d', 0);
    const g = .7 + .3 * Math.sin(t * 13); E(-16, -425, 10, 5, `rgba(255,40,30,${f(g * 100) / 100})`, 0); E(16, -425, 10, 5, `rgba(255,40,30,${f(g * 100) / 100})`, 0);
    E(-16, -425, 22, 12, 'rgba(255,40,30,.25)', 0); E(16, -425, 22, 12, 'rgba(255,40,30,.25)', 0);
  }, ` opacity="${f(op * 100) / 100}"`);
}

// ---------- him: front view, waist up ----------
const RUN = .42; // seconds per stride pair
function fist(x, y, s, front) {
  G(T(x, y, s), () => { E(0, 0, 34, 30, SKIN, 4); L('M-24 -6Q0 -12 24 -4M-26 8Q0 4 26 10', SKIN_D, 2.5); P('M-30 -4Q-38 -26 -14 -28Q-2 -26 -6 -10Z', SKIN, 3); if (front) E(-8, -18, 8, 4, '#fff', 0, ' opacity=".3"'); });
}
function arm(sx, sy, ex, ey, hx, hy, s, front) {
  L(`M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}`, OL, 58); L(`M${f(sx)} ${f(sy)}L${f(ex)} ${f(ey)}`, SHIRT, 50); // sleeve + upper arm
  L(`M${f(ex)} ${f(ey)}L${f(hx)} ${f(hy)}`, OL, 40 * s); L(`M${f(ex)} ${f(ey)}L${f(hx)} ${f(hy)}`, SKIN, 32 * s);
  L(`M${f(ex + 6)} ${f(ey + 4)}L${f(hx + 6)} ${f(hy + 4)}`, SKIN_S, 10 * s, ' opacity=".7"');
  fist(hx, hy, 1.2 * s, front);
}
function face(t, st) {
  const look = st.look, pup = st.pupil, trem = Math.sin(t * 47) * 1.4;
  const fl = i => Math.sin(t * 15 + i * 1.7) * 6; // wind of the run in the hair
  // back hair: full and shaggy, reaching past the ears
  P(`M-126 92Q-160 40 -148 -20Q${-182 + fl(1)} -60 -160 -108Q-166 -160 -124 -184Q${-128 + fl(2)} -226 -76 -234Q-40 ${-266 + fl(3)} 4 -250Q50 ${-268 + fl(4)} 92 -236Q140 -230 152 -182Q${190 + fl(5)} -150 164 -104Q${194 + fl(6)} -62 156 -20Q170 36 132 92Q124 20 100 -40L-100 -40Q-120 20 -126 92Z`, HAIR, 5);
  // neck
  P('M-50 104L-58 210Q0 236 62 210L54 104Z', SKIN, 4); P('M-50 122Q0 172 54 120L56 164Q0 202 -52 166Z', SKIN_S, 0);
  // face: angular jaw
  P('M-98 -62C-102 14 -90 74 -54 114Q-18 148 0 150Q18 148 54 114C90 74 102 14 98 -62Q0 -92 -98 -62Z', SKIN, 5);
  P('M66 -30C80 30 72 84 40 124Q86 96 96 40Q102 0 98 -40Z', SKIN_S, 0, OL, ' opacity=".85"');
  P('M-96 -20C-96 30 -84 70 -60 100Q-80 60 -86 10Z', SKIN_S, 0, OL, ' opacity=".5"');
  // ears
  P('M-94 -8C-124 -24 -134 18 -118 42C-110 54 -96 52 -92 40Z', SKIN, 4); P('M94 -8C124 -24 134 18 118 42C110 54 96 52 92 40Z', SKIN, 4);
  L('M-108 4Q-118 16 -110 30M108 4Q118 16 110 30', SKIN_D, 2.5);
  // dread: cold violet wash and lines down the forehead
  P('M-98 -62Q0 -92 98 -62L97 -4Q0 10 -97 -4Z', 'url(#dreadG)', 0);
  for (let i = 0; i < 7; i++) L(`M${-46 + i * 15} ${-60 + (i % 2) * 4}q${(i % 2 ? 2 : -2)} ${f(10 + (i % 3) * 4)} 0 ${f(16 + (i % 3) * 7)}`, '#4a4aa0', 2, ' opacity=".4"');
  // brows shot up, inner ends raised, with a crease between
  P('M-84 -30Q-58 -50 -18 -58L-14 -48Q-54 -40 -80 -20Z', OL, 0); P('M84 -30Q58 -50 18 -58L14 -48Q54 -40 80 -20Z', OL, 0);
  L('M-6 -46q4 8 0 16M6 -46q-4 8 0 16', SKIN_D, 2.5);
  // eyes: almond eyes stretched wide, whites all round a tiny shaking iris
  for (const sx of [-1, 1]) {
    const cx = sx * 44, ix = cx + look * 10 + trem;
    P(`M${cx - 32} 8Q${cx - 8} -26 ${cx + 32} 2Q${cx + 20} 34 ${cx - 2} 36Q${cx - 24} 32 ${cx - 32} 8Z`, '#fffaf2', 0);
    E(ix, 10, 10 * pup, 11 * pup, '#4a2a1a', 0); E(ix, 10, 4.5 * pup, 5 * pup, '#120a08', 0); E(ix - 3, 6, 2.2, 2.2, '#fff', 0);
    P(`M${cx - 36} 10Q${cx - 8} -32 ${cx + 36} 0L${cx + 33} 6Q${cx - 8} -22 ${cx - 32} 14Z`, OL, 0); // heavy upper lash
    L(`M${cx - 26} 26Q${cx - 2} 42 ${cx + 26} 14`, OL, 2.5);
    L(`M${cx - 20} 48Q${cx} 54 ${cx + 20} 44`, SKIN_D, 2, ' opacity=".7"');
  }
  // nose
  L('M-2 18Q8 48 -2 62', SKIN_D, 3); L('M-12 66Q0 72 14 64', SKIN_D, 3); P('M2 22Q12 46 4 60Q10 50 2 22Z', SKIN_S, 0);
  // mouth: screaming / gasping, wispy mustache over it, goatee under it
  const mo = st.mouth * (.85 + .15 * Math.sin(t * Math.PI * 2 / RUN * 2));
  const my = 94, mh = 26 + 34 * mo, mw = 30 + 10 * mo;
  P(`M${-mw} ${my}Q0 ${my - 12} ${mw} ${my}Q${mw * .8} ${my + mh} 0 ${my + mh + 4}Q${-mw * .8} ${my + mh} ${-mw} ${my}Z`, '#6b1a22', 4);
  P(`M${-mw * .55} ${my + mh * .72}Q0 ${my + mh * .45} ${mw * .55} ${my + mh * .72}Q0 ${my + mh + 2} ${-mw * .55} ${my + mh * .72}Z`, '#ff8a9a', 0);
  P(`M${-mw + 4} ${my}Q0 ${my - 9} ${mw - 4} ${my}L${mw - 6} ${my + 8}Q0 ${my} ${-mw + 6} ${my + 8}Z`, '#ffffff', 2);
  P(`M${-mw * .6} ${my + mh - 2}Q0 ${my + mh + 6} ${mw * .6} ${my + mh - 2}L${mw * .5} ${my + mh - 8}Q0 ${my + mh - 2} ${-mw * .5} ${my + mh - 8}Z`, '#ffffff', 1.5);
  P('M-44 86Q-22 72 -2 78Q-22 80 -40 94Z', BEARD, 0); P('M44 86Q22 72 2 78Q22 80 40 94Z', BEARD, 0);
  for (let i = 0; i < 6; i++) L(`M${-38 + i * 6} ${82 - i * 1.2}l-3 5M${38 - i * 6} ${82 - i * 1.2}l3 5`, BEARD, 1.5);
  const gy = Math.min(140, my + mh + 6);
  P(`M-24 ${f(gy)}Q0 ${f(gy - 6)} 24 ${f(gy)}Q20 ${f(gy + 22)} 2 ${f(gy + 34)}Q-18 ${f(gy + 22)} -24 ${f(gy)}Z`, BEARD, 0, OL, ' opacity=".92"');
  for (let i = 0; i < 7; i++) L(`M${-18 + i * 6} ${f(gy + 12 + (i % 2) * 4)}l${-1 + (i % 3)} 9`, BEARD, 1.6);
  E(62, 56, 4.5, 4.5, '#2a1912', 0);
  // fringe: heavy locks swept across the forehead, shivering in the wind
  [[-132, -100, -138, 70, 24, -16], [-112, -170, -116, -10, 30, -26], [-74, -214, -70, -44, 34, -30], [-26, -226, -4, -54, 36, 34], [28, -222, 54, -44, 34, 34], [80, -200, 108, -24, 32, 30], [126, -130, 142, 60, 24, 14]].forEach(([x0, y0, x1, y1, w, b], i) => P(lock(x0, y0, x1 + fl(i + 10) * .7, y1 - Math.abs(fl(i)) * .7, w, b), HAIR, 4));
  L('M-100 -190Q-60 -216 -14 -212M30 -210Q74 -206 108 -176M-128 -110Q-138 -50 -132 10M-50 -180Q-46 -130 -38 -86M40 -184Q58 -134 72 -84M100 -150Q116 -100 124 -50', HAIR_H, 4);
  L('M-80 -206Q-30 -226 30 -214', '#7a6670', 6, ' opacity=".6"');
  // sweat: beads on the brow, drops flung off the temples
  P('M-66 -28q-6 12 0 16q6 -4 0 -16z', '#a8e2ff', 2.5, '#3a78b8'); P('M72 -22q-6 12 0 16q6 -4 0 -16z', '#a8e2ff', 2.5, '#3a78b8');
  for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i * .25) % 1, sx = i % 2 ? 1 : -1; P(`M${f(sx * (118 + k * 130))} ${f(-30 + k * 70 - i * 10)}q${-6 * sx} 10 0 15q${6 * sx} -3 0 -15z`, '#a8e2ff', 2.5, '#3a78b8', ` opacity="${f(1 - k)}"`); }
}
function runner(t, st) {
  const ph = t / RUN * Math.PI * 2, bob = -Math.abs(Math.sin(ph)) * 16, roll = Math.sin(ph) * 3, a = Math.sin(ph);
  G(T(640, 640 + bob * 1.5, 1.5, roll), () => {
    // arms pumping: the forward fist swings up toward the camera, the other goes back behind the body
    const L_ = [-1, a], R_ = [1, -a];
    const armOf = ([sd, v]) => { const fwd = v > 0, sh = [sd * 172, 20], el = [sd * (220 - v * 20), 150 - v * 30], hd = fwd ? [sd * (120 - v * 10), 70 - v * 60] : [sd * (240 + v * 10), 230 + v * 30]; return { sh, el, hd, fwd, s: fwd ? 1 + v * .25 : .9 }; };
    const AL = armOf(L_), AR = armOf(R_);
    [AL, AR].filter(A => !A.fwd).forEach(A => arm(...A.sh, ...A.el, ...A.hd, A.s, false));
    // torso
    P('M-180 30Q-96 -6 -52 -16Q0 8 56 -16Q100 -6 182 30L236 260L-236 260Z', SHIRT, 5);
    L('M-140 100Q-120 170 -130 250M130 90Q150 170 140 250M-30 60Q-10 140 -20 250M40 70Q60 150 50 250', SHIRT_H, 3);
    P('M-58 -18Q0 14 60 -18L64 -2Q0 34 -62 -2Z', SHIRT, 4);
    // head, bobbing a beat behind the body
    G(T(0, -230 + Math.sin(ph + .6) * 4, .96, -roll * 1.6 + st.turn), () => face(t, st));
    [AL, AR].filter(A => A.fwd).forEach(A => arm(...A.sh, ...A.el, ...A.hd, A.s, true));
  });
}

// ---------- the 10-second timeline ----------
const CUES = [
  { at: 0, a: 'forest', g: .7, loop: 1 }, { at: 0, a: 'run', g: .9, loop: 1 }, { at: .2, a: 'breath', g: .65, loop: 1 },
  { at: 2.0, a: 'snap', g: .75 }, { at: 4.0, a: 'growl', g: .75 }, { at: 6.0, a: 'heart', g: .75 }, { at: 8.25, a: 'sting', g: .6 },
];
function render(t) {
  out = [];
  // where he looks: a twig snaps behind him (2 s) — eyes dart; the growl (4 s) — pupils shrink to pin-points
  const look = Math.sin(seg(t, 2.05, 2.25) * Math.PI / 2) * -1 * (1 - seg(t, 3.2, 3.5)) + seg(t, 4.1, 4.3) * (1 - seg(t, 5, 5.3)) * .8;
  const st = { look, pupil: lerp(1, .55, seg(t, 4, 4.3)) * lerp(1, .8, seg(t, 8.2, 8.4)), mouth: .55 + seg(t, 2, 2.2) * .2 + seg(t, 8.2, 8.4) * .25, turn: look * 4 };
  const shake = (t > 8.25 && t < 9.6 ? 9 : t > 4 && t < 4.5 ? 4 : 1.5) * Math.sin(t * 61), shy = (t > 8.25 && t < 9.6 ? 7 : 1) * Math.sin(t * 47);
  const zoom = 1 + seg(t, 8.25, 9.5) * .12;
  G(`translate(${f(640 + shake)} ${f(360 + shy)}) scale(${f(zoom * 1000) / 1000}) translate(-640 -360)`, () => {
    forest(t);
    chaser(t);
    runner(t, st);
  });
  out.push(`<rect width="${W}" height="${H}" fill="url(#vig)"/>`);
  if (t > 8.25 && t < 8.4) out.push(`<rect width="${W}" height="${H}" fill="#ffffff" opacity="${f((1 - seg(t, 8.25, 8.4)) * 60) / 100}"/>`);
  const blk = 1 - seg(t, 0, .4) + seg(t, 9.55, 9.6);
  if (blk > 0) out.push(`<rect width="${W}" height="${H}" fill="#000" opacity="${f(clamp(blk) * 100) / 100}"/>`);
  return out.join('');
}
