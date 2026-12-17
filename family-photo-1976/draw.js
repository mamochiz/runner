// ===== ภาพถ่ายครอบครัวที่หายไปหนึ่งคน — drawing kit =====
// 2D flat style, muted 70s palette, hard light/shadow, darkroom red light
const W = 1280, H = 720;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const C = {
  ink: '#1b1612', red: '#b3241b', redLight: 'rgba(196,30,22,1)', orange: '#ff8a2a',
  wall: '#5d5446', wall2: '#463f35', wood: '#6b4a32', wood2: '#4a3324', mustard: '#c49a3e', olive: '#6f7451', teal: '#40575a',
  paper: '#efe6d2', sepia1: '#e8dcc0', sepia2: '#a8957a', sepia3: '#5a4d3d', sepia4: '#2a231b',
  skinA: '#d4a27f', skinD: '#c99a7a', hairA: '#1c1916', hairD: '#c3bfb6',
};

// ---------- primitives ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function fillR(c, col, x, y, w, h, r = 0) { c.fillStyle = col; if (r) { rr(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); }
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); c.fill(); }
function ln(c, x1, y1, x2, y2, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
function txt(c, s, x, y, size, col, align = 'center', weight = 400, font = 'Sarabun') {
  c.font = `${weight} ${size}px "${font}", "Noto Sans Thai", sans-serif`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function glow(c, x, y, r, col, a = 1) {
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function vgrad(c, x, y, w, h, a, b) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); }
function cam(c, zoom = 1, cx = W / 2, cy = H / 2, rot = 0, dx = 0, dy = 0) { c.translate(W / 2 + dx, H / 2 + dy); c.rotate(rot); c.scale(zoom, zoom); c.translate(-cx, -cy); }
function shake(t, a, f = 7) { return [Math.sin(t * f * 1.3) * a + Math.sin(t * f * 2.9) * a * .4, Math.cos(t * f * 1.1) * a * .7]; }
function blink(t, seed = 0) { const k = (t + seed * 1.7) % 3.6; return k < .12 ? .1 : 1; }

// ---------- offscreen layers: blur (depth of field) ----------
const _off = {};
function off(name, w = W, h = H) { let o = _off[name]; if (!o || o.width !== w || o.height !== h) { o = document.createElement('canvas'); o.width = w; o.height = h; _off[name] = o; } return o; }
// draw fn into a layer, blurred by down/up-scaling (works in every browser)
function blurLayer(c, amount, fn) {
  if (amount <= 0) { fn(c); return; }
  const k = 1 / (1 + amount * .55), sw = Math.max(8, Math.round(W * k)), sh = Math.max(8, Math.round(H * k));
  const a = off('blurA'), b = off('blurB', sw, sh);
  const ac = a.getContext('2d'); ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, W, H); ac.save(); fn(ac); ac.restore();
  const bc = b.getContext('2d'); bc.imageSmoothingEnabled = true; bc.imageSmoothingQuality = 'high'; bc.clearRect(0, 0, sw, sh); bc.drawImage(a, 0, 0, sw, sh);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(b, 0, 0, W, H); c.restore();
}
// whole-frame red safelight wash
function safelight(c, k = 1) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = k; c.fillStyle = '#d8261c'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = .28 * k; c.fillStyle = '#1a0201'; c.fillRect(0, 0, W, H);
  c.restore();
}

// ---------- characters (flat, front-facing busts and full bodies) ----------
// who: 'anon' | 'doc'  o: {mouth 0..1, blink, look -1..1, smile, brow, sad, hand:{...}}
const LOOK = {
  anon: { skin: C.skinA, hair: C.hairA, shirt: '#6f7451', shirt2: '#5c6044', apron: '#2f2a24' },
  doc: { skin: C.skinD, hair: C.hairD, shirt: '#ece6da', suit: '#a89478', suit2: '#8f7c63', tie: '#5a3b2a' },
};
function head(c, who, x, y, s, o = {}) {
  const L = LOOK[who], lk = (o.look || 0) * 8 * s;
  // neck
  fillR(c, shade(L.skin, -.12), x - 16 * s, y + 52 * s, 32 * s, 40 * s);
  // ears
  ell(c, x - 58 * s, y + 6 * s, 10 * s, 16 * s, shade(L.skin, -.06)); ell(c, x + 58 * s, y + 6 * s, 10 * s, 16 * s, shade(L.skin, -.06));
  // face
  ell(c, x, y, 58 * s, 72 * s, L.skin);
  // shading side (hard light)
  c.save(); c.beginPath(); c.ellipse(x, y, 58 * s, 72 * s, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = 'rgba(40,20,10,.16)'; c.fillRect(x + 18 * s + lk, y - 80 * s, 60 * s, 160 * s); c.restore();
  // hair
  if (who === 'anon') {
    c.fillStyle = L.hair; c.beginPath(); c.ellipse(x, y - 34 * s, 62 * s, 44 * s, 0, Math.PI, 0); c.fill();
    poly(c, [[x - 62 * s, y - 34 * s], [x + 62 * s, y - 34 * s], [x + 60 * s, y - 6 * s], [x + 40 * s, y - 30 * s], [x - 20 * s, y - 26 * s], [x - 60 * s, y - 2 * s]], L.hair);
  } else {
    c.fillStyle = L.hair; c.beginPath(); c.ellipse(x, y - 40 * s, 60 * s, 36 * s, 0, Math.PI, 0); c.fill();
    poly(c, [[x - 60 * s, y - 40 * s], [x + 60 * s, y - 40 * s], [x + 58 * s, y - 14 * s], [x + 30 * s, y - 36 * s], [x - 60 * s, y - 14 * s]], L.hair);
    ln(c, x - 30 * s, y - 52 * s, x + 30 * s, y - 60 * s, shade(L.hair, -.15), 2 * s); // comb lines
  }
  // brows
  const by = y - 20 * s + (o.brow || 0) * s, sad = (o.sad || 0) * 6 * s;
  ln(c, x - 36 * s + lk, by + sad, x - 14 * s + lk, by - 3 * s, shade(L.hair === C.hairD ? '#8d877d' : L.hair, 0), 5 * s);
  ln(c, x + 14 * s + lk, by - 3 * s, x + 36 * s + lk, by + sad, shade(L.hair === C.hairD ? '#8d877d' : L.hair, 0), 5 * s);
  // eyes
  const bl = o.blink ?? 1, ey = y - 2 * s;
  [-25, 25].forEach(ex => {
    if (bl < .3) ln(c, x + ex * s - 9 * s + lk, ey, x + ex * s + 9 * s + lk, ey, '#1b1612', 3 * s);
    else { ell(c, x + ex * s + lk, ey, 9 * s, 9 * s * bl * (o.wide ? 1.25 : 1), '#f4efe6'); circ(c, x + ex * s + lk * 1.4, ey, 5 * s * Math.min(1, bl + .2), '#1b1612'); }
  });
  // glasses (doctor): thin round frames
  if (who === 'doc') {
    c.strokeStyle = o.glassCol || '#3d342b'; c.lineWidth = 2.2 * s;
    [-25, 25].forEach(ex => { c.beginPath(); c.arc(x + ex * s + lk, ey, 16 * s, 0, Math.PI * 2); c.stroke(); });
    ln(c, x - 9 * s + lk, ey - 2 * s, x + 9 * s + lk, ey - 2 * s, o.glassCol || '#3d342b', 2 * s);
    if (o.glare) { c.save(); c.globalAlpha = o.glare; [-25, 25].forEach(ex => circ(c, x + ex * s + lk, ey, 15 * s, o.glareCol || '#e8e2d8')); c.restore(); }
  }
  // nose
  ln(c, x + 2 * s + lk, y + 4 * s, x - 4 * s + lk, y + 22 * s, shade(L.skin, -.25), 3 * s); ln(c, x - 4 * s + lk, y + 22 * s, x + 6 * s + lk, y + 23 * s, shade(L.skin, -.25), 3 * s);
  // mouth
  const m = clamp(o.mouth || 0), my = y + 42 * s;
  if (m > .05) { ell(c, x + lk * .8, my, 13 * s, 3 * s + m * 12 * s, '#4a1f18'); ell(c, x + lk * .8, my - 2 * s - m * 6 * s, 9 * s, 2 * s, '#f1e8dc'); }
  else {
    c.strokeStyle = '#5a2a20'; c.lineWidth = 3 * s; c.beginPath();
    const sm = (o.smile || 0) * 6 * s; c.moveTo(x - 14 * s + lk, my - sm * .3); c.quadraticCurveTo(x + lk, my + sm, x + 14 * s + lk, my - sm * .3); c.stroke();
  }
  if (o.tear) { c.save(); c.globalAlpha = .8; ln(c, x - 30 * s + lk, ey + 10 * s, x - 32 * s + lk, ey + 10 * s + 40 * s * o.tear, '#bcd2e8', 3 * s); c.restore(); }
  if (o.sweat) circ(c, x + 48 * s, y - 30 * s, 4 * s, 'rgba(200,220,240,.8)');
}
function shade(hex, k) { // k -1..1
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
// bust: y = head center
function bust(c, who, x, y, s, o = {}) {
  const L = LOOK[who];
  if (who === 'anon') {
    poly(c, [[x - 120 * s, y + 260 * s], [x - 105 * s, y + 110 * s], [x - 40 * s, y + 84 * s], [x + 40 * s, y + 84 * s], [x + 105 * s, y + 110 * s], [x + 120 * s, y + 260 * s]], L.shirt);
    poly(c, [[x - 18 * s, y + 84 * s], [x, y + 112 * s], [x + 18 * s, y + 84 * s]], shade(L.skin, -.12));
    poly(c, [[x - 70 * s, y + 260 * s], [x - 62 * s, y + 140 * s], [x + 62 * s, y + 140 * s], [x + 70 * s, y + 260 * s]], L.apron); // apron bib
    ln(c, x - 62 * s, y + 142 * s, x - 40 * s, y + 86 * s, L.apron, 6 * s); ln(c, x + 62 * s, y + 142 * s, x + 40 * s, y + 86 * s, L.apron, 6 * s);
  } else {
    poly(c, [[x - 125 * s, y + 260 * s], [x - 110 * s, y + 108 * s], [x - 40 * s, y + 84 * s], [x + 40 * s, y + 84 * s], [x + 110 * s, y + 108 * s], [x + 125 * s, y + 260 * s]], L.suit);
    poly(c, [[x - 34 * s, y + 84 * s], [x, y + 200 * s], [x + 34 * s, y + 84 * s]], L.shirt);
    poly(c, [[x - 8 * s, y + 98 * s], [x + 8 * s, y + 98 * s], [x + 12 * s, y + 190 * s], [x, y + 204 * s], [x - 12 * s, y + 190 * s]], L.tie);
    poly(c, [[x - 40 * s, y + 84 * s], [x - 10 * s, y + 180 * s], [x - 62 * s, y + 120 * s]], L.suit2); poly(c, [[x + 40 * s, y + 84 * s], [x + 10 * s, y + 180 * s], [x + 62 * s, y + 120 * s]], L.suit2);
  }
  head(c, who, x, y, s, o);
}
// full body standing; y = feet
function body(c, who, x, y, s, o = {}) {
  const L = LOOK[who], ph = o.walk;
  const sw = ph !== undefined ? Math.sin(ph) * 22 * s : 0;
  const pants = who === 'anon' ? '#3b3a33' : L.suit2;
  c.lineCap = 'round';
  ln(c, x - 18 * s, y - 230 * s, x - 18 * s + sw, y - 10 * s, pants, 32 * s); ln(c, x + 18 * s, y - 230 * s, x + 18 * s - sw, y - 10 * s, pants, 32 * s);
  ell(c, x - 22 * s + sw, y - 4 * s, 24 * s, 9 * s, '#1b1612'); ell(c, x + 22 * s - sw, y - 4 * s, 24 * s, 9 * s, '#1b1612');
  bust(c, who, x, y - 470 * s, s, o);
  // arms
  const arm = who === 'anon' ? L.shirt : L.suit;
  const la = o.armL || [-118, -170], ra = o.armR || [118, -170];
  ln(c, x - 100 * s, y - 350 * s, x + la[0] * s, y + la[1] * s, arm, 26 * s); circ(c, x + la[0] * s, y + la[1] * s, 13 * s, L.skin);
  ln(c, x + 100 * s, y - 350 * s, x + ra[0] * s, y + ra[1] * s, arm, 26 * s); circ(c, x + ra[0] * s, y + ra[1] * s, 13 * s, L.skin);
}
// back of head + shoulders, for over-the-shoulder shots; x,y = head center
function backOf(c, who, x, y, s) {
  const L = LOOK[who];
  poly(c, [[x - 170 * s, y + 300 * s], [x - 150 * s, y + 110 * s], [x - 50 * s, y + 80 * s], [x + 50 * s, y + 80 * s], [x + 150 * s, y + 110 * s], [x + 170 * s, y + 300 * s]], who === 'anon' ? L.shirt : L.suit);
  if (who === 'anon') { ln(c, x - 60 * s, y + 90 * s, x - 70 * s, y + 300 * s, L.apron, 8 * s); ln(c, x + 60 * s, y + 90 * s, x + 70 * s, y + 300 * s, L.apron, 8 * s); }
  fillR(c, shade(L.skin, -.2), x - 18 * s, y + 40 * s, 36 * s, 50 * s);
  ell(c, x - 60 * s, y + 4 * s, 10 * s, 16 * s, shade(L.skin, -.1)); ell(c, x + 60 * s, y + 4 * s, 10 * s, 16 * s, shade(L.skin, -.1));
  ell(c, x, y, 60 * s, 72 * s, L.hair);
  if (who === 'doc') { ln(c, x - 62 * s, y - 2 * s, x - 48 * s, y - 2 * s, '#3d342b', 2.5 * s); ln(c, x + 48 * s, y - 2 * s, x + 62 * s, y - 2 * s, '#3d342b', 2.5 * s); }
}
// profile silhouette of the doctor in the car (with orange cigarette tip, his colour alone)
function docProfile(c, x, y, s, cig = 1, t = 0) {
  const k = '#0d0b0a';
  ell(c, x, y, 52 * s, 64 * s, k); poly(c, [[x + 44 * s, y - 10 * s], [x + 66 * s, y + 14 * s], [x + 46 * s, y + 20 * s]], k);
  poly(c, [[x - 60 * s, y + 50 * s], [x + 40 * s, y + 50 * s], [x + 90 * s, y + 220 * s], [x - 120 * s, y + 220 * s]], k);
  c.strokeStyle = 'rgba(200,190,170,.5)'; c.lineWidth = 2 * s; c.beginPath(); c.arc(x + 32 * s, y - 6 * s, 12 * s, 0, Math.PI * 2); c.stroke(); // glasses rim catch-light
  ln(c, x + 58 * s, y + 34 * s, x + 96 * s, y + 30 * s, '#d8d0c2', 5 * s);
  const br = .6 + .4 * cig * (0.6 + .4 * Math.sin(t * 2));
  circ(c, x + 98 * s, y + 30 * s, 4.5 * s, C.orange); glow(c, x + 98 * s, y + 30 * s, 40 * s * br, 'rgba(255,138,42,.55)');
}

// ---------- props ----------
function tray(c, x, y, w, h, liquid = '#3a2a24', t = 0) {
  fillR(c, '#2b2725', x - 10, y - 10, w + 20, h + 20, 14); fillR(c, liquid, x, y, w, h, 8);
  c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const r = ((t * 30 + i * 60) % 240); c.globalAlpha = 1 - r / 240; c.beginPath(); c.ellipse(x + w * .5, y + h * .5, r, r * .45, 0, 0, Math.PI * 2); c.stroke(); }
  c.globalAlpha = 1;
}
function clockFace(c, x, y, r, hh, mm, sec) {
  circ(c, x, y, r + 6, '#3b2d22'); circ(c, x, y, r, '#e6dcc6');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ln(c, x + Math.sin(a) * r * .82, y - Math.cos(a) * r * .82, x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92, '#3b2d22', 3); }
  const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
  ln(c, x, y, x + Math.sin(ha) * r * .5, y - Math.cos(ha) * r * .5, '#1b1612', 5); ln(c, x, y, x + Math.sin(ma) * r * .75, y - Math.cos(ma) * r * .75, '#1b1612', 3);
  if (sec !== undefined) { const sa = sec / 60 * Math.PI * 2; ln(c, x, y, x + Math.sin(sa) * r * .8, y - Math.cos(sa) * r * .8, '#8a2a20', 1.5); }
  circ(c, x, y, 4, '#1b1612');
}
function rotaryPhone(c, x, y, s, lifted = 0) {
  fillR(c, '#d9cdb4', x - 60 * s, y - 40 * s, 120 * s, 60 * s, 18 * s);
  circ(c, x, y - 8 * s, 26 * s, '#c4b79c'); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 1.6 + .8; circ(c, x + Math.cos(a) * 18 * s, y - 8 * s + Math.sin(a) * 18 * s, 4 * s, '#3b2d22'); }
  if (!lifted) { fillR(c, '#e3d8c0', x - 70 * s, y - 64 * s, 140 * s, 22 * s, 11 * s); }
  ln(c, x + 60 * s, y, x + 110 * s, y + 30 * s, '#3b2d22', 3 * s);
}
function enlarger(c, x, y, s, on = 0) {
  fillR(c, '#232020', x - 8 * s, y - 420 * s, 16 * s, 420 * s);
  fillR(c, '#2e2a28', x - 60 * s, y - 380 * s, 120 * s, 90 * s, 10 * s); fillR(c, '#1d1b1a', x - 24 * s, y - 290 * s, 48 * s, 60 * s);
  fillR(c, '#2b2725', x - 140 * s, y - 14 * s, 280 * s, 18 * s, 4 * s);
  if (on) { c.save(); c.globalAlpha = .55 * on; c.globalCompositeOperation = 'lighter'; poly(c, [[x - 22 * s, y - 230 * s], [x + 22 * s, y - 230 * s], [x + 110 * s, y - 14 * s], [x - 110 * s, y - 14 * s]], 'rgba(255,245,220,.5)'); c.restore(); }
}
function cig(c, x, y, s = 1, t = 0) { ln(c, x, y, x + 46 * s, y - 2 * s, '#e8e0d2', 6 * s); circ(c, x + 48 * s, y - 2 * s, 4 * s, C.orange); glow(c, x + 48 * s, y - 2 * s, 30 * s, 'rgba(255,138,42,.55)'); for (let i = 0; i < 4; i++) { c.globalAlpha = .18; circ(c, x + 50 * s + Math.sin(t + i) * 8, y - 20 * s - i * 22 * s - (t * 14 % 22), 10 + i * 4, '#bfb8ae'); } c.globalAlpha = 1; }
function blinds(c, x, y, w, h, t, light = '#e9b35a', dark = '#2f261c') { fillR(c, light, x, y, w, h); for (let i = 0; i < h / 18; i++) fillR(c, dark, x, y + i * 18 + 10, w, 7); }
function filmStrip(c, x, y, w, h, frames, opt = {}) { // horizontal 35mm negative strip
  fillR(c, '#c98b3e', x, y, w, h, 4); c.globalAlpha = .9;
  const fw = h * 1.32, gap = h * .1, n = Math.floor(w / (fw + gap));
  for (let i = 0; i < n; i++) {
    const fx = x + gap + i * (fw + gap); const id = frames[i];
    if (id !== undefined) { negative(c, id, fx, y + h * .18, fw, h * .64); } else fillR(c, '#7d5222', fx, y + h * .18, fw, h * .64);
    txt(c, opt.nums ? String(opt.nums[i] ?? '') : '', fx + fw * .5, y + h * .09, h * .08, '#3b2208', 'center', 600, 'Chakra Petch');
    if (opt.burn && opt.burn === id) burnHole(c, fx + fw * .62, y + h * .45, h * .12);
    if (opt.tapeAfter && opt.tapeAfter.includes(i)) fillR(c, 'rgba(230,200,90,.65)', fx + fw - 4, y - 2, gap + 8, h + 4);
  }
  for (let i = 0; i < w / 14; i++) { fillR(c, '#f6efe2', x + 4 + i * 14, y + 3, 7, h * .07, 1); fillR(c, '#f6efe2', x + 4 + i * 14, y + h - 3 - h * .07, 7, h * .07, 1); }
  c.globalAlpha = 1;
}
function burnHole(c, x, y, r) { circ(c, x, y, r * 1.5, 'rgba(70,30,10,.7)'); circ(c, x, y, r * 1.15, '#2a1206'); circ(c, x, y, r * .8, '#0b0503'); }
function magnifier(c, x, y, r) { c.strokeStyle = '#2b2522'; c.lineWidth = 10; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); ln(c, x + r * .7, y + r * .7, x + r * 1.5, y + r * 1.5, '#3b2d22', 18); c.save(); c.globalAlpha = .12; circ(c, x - r * .3, y - r * .3, r * .5, '#fff'); c.restore(); }
function hand(c, x, y, s, col = C.skinA, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); fillR(c, col, -30 * s, -22 * s, 60 * s, 44 * s, 16 * s); for (let i = 0; i < 4; i++) fillR(c, col, 22 * s, -20 * s + i * 11 * s, 30 * s, 10 * s, 5 * s); fillR(c, col, -10 * s, -40 * s, 14 * s, 28 * s, 7 * s); fillR(c, '#6f7451', -130 * s, -24 * s, 104 * s, 48 * s, 6); c.restore(); }
function tongs(c, x, y, s) { ln(c, x, y, x + 120 * s, y - 70 * s, '#8a8580', 6 * s); ln(c, x + 6 * s, y + 6 * s, x + 126 * s, y - 62 * s, '#6e6964', 6 * s); }
function grain(c, a = .06) {
  const g = off('grain', 256, 256); if (!g._done) { const gc = g.getContext('2d'), d = gc.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } gc.putImageData(d, 0, 0); g._done = 1; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.translate(-Math.random() * 256, -Math.random() * 256); c.fillStyle = c.createPattern(g, 'repeat'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
}
function vignette(c, a = .6) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const v = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore(); }
