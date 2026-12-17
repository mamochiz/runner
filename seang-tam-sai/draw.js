// ===== Drawing helpers for "เสียงตามสาย" =====
// สี: กลางวันเหลืองซีด กลางคืนน้ำเงินดำ ใช้สีแดงเฉพาะไฟที่ไมค์
const W = 1280, H = 720;
const RED = '#ff2a22';
const PAL = {
  day:   { s1:'#efe6bd', s2:'#d8cb93', g:'#bba96d', far:'#a8996a', mid:'#857852', sil:'#463e2b', skin:'#8a7a56', lit:'#fff6d6' },
  dusk:  { s1:'#2f3442', s2:'#8d8468', g:'#3b3729', far:'#4e4a3c', mid:'#2c2a22', sil:'#15140f', skin:'#4a4436', lit:'#c9bd96' },
  night: { s1:'#04070f', s2:'#111c33', g:'#04070d', far:'#0b1222', mid:'#070c17', sil:'#010309', skin:'#2a3550', lit:'#9fb4d6' },
  aft:   { s1:'#d9cfa6', s2:'#b9a978', g:'#9e8f5e', far:'#8f8258', mid:'#6a5f40', sil:'#3a3324', skin:'#7a6b4b', lit:'#f4e8bf' },
  limbo: { s1:'#50555f', s2:'#8f8d7f', g:'#5d5a4e', far:'#6c6a5e', mid:'#3f3d36', sil:'#1d1c19', skin:'#555149', lit:'#d0d3d8' },
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const seg = (t, a, b) => clamp((t - a) / (b - a));
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

function sky(c, p, horizon = H) {
  const g = c.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, p.s1); g.addColorStop(1, p.s2);
  c.fillStyle = g; c.fillRect(-200, -200, W + 400, horizon + 200);
}
function fill(c, col, x = -200, y = -200, w = W + 400, h = H + 400) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function ground(c, p, y) { c.fillStyle = p.g; c.fillRect(-400, y, W + 800, H - y + 400); }
function glow(c, x, y, r, col, a = 1) {
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function txt(c, s, x, y, size, col, align = 'center', weight = 400, font = 'Sarabun') {
  c.font = `${weight} ${size}px "${font}", "Noto Sans Thai", sans-serif`;
  c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function line(c, x1, y1, x2, y2, col, w = 2) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function circle(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function cam(c, zoom = 1, cx = W / 2, cy = H / 2, dx = 0, dy = 0, rot = 0) {
  c.translate(W / 2 + dx, H / 2 + dy); c.rotate(rot); c.scale(zoom, zoom); c.translate(-cx, -cy);
}
function shake(t, amp, f = 9) { return [Math.sin(t * f * 1.3) * amp + Math.sin(t * f * 2.7) * amp * .5, Math.cos(t * f * 1.1) * amp * .8]; }

// ---- red LED (the only red in the film) ----
function led(c, x, y, on, s = 1) {
  circle(c, x, y, 5 * s, on ? RED : '#1a1414');
  if (on) { glow(c, x, y, 40 * s, 'rgba(255,40,30,0.55)'); glow(c, x, y, 120 * s, 'rgba(255,40,30,0.12)'); }
}

// ---- loudspeaker horn ----
function horn(c, x, y, ang, s, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, -5 * s); c.lineTo(46 * s, -22 * s); c.lineTo(46 * s, 22 * s); c.lineTo(0, 5 * s); c.closePath(); c.fill();
  c.fillRect(-10 * s, -7 * s, 12 * s, 14 * s);
  c.restore();
}
function hornFront(c, x, y, s, col, rimCol) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 22 * s, 22 * s, 0, 0, Math.PI * 2); c.fill();
  if (rimCol) { c.strokeStyle = rimCol; c.lineWidth = 2 * s; c.stroke(); circle(c, x, y, 6 * s, rimCol); }
}
// pole with 4 horns facing four directions
function speakerPole(c, x, base, h, s, col, breathe = 0, rim) {
  line(c, x, base, x, base - h, col, 7 * s);
  const top = base - h;
  line(c, x - 40 * s, top + 18 * s, x + 40 * s, top + 18 * s, col, 5 * s);
  const b = 1 + breathe * .04;
  horn(c, x + 36 * s, top + 8 * s, -0.25, s * b, col);
  horn(c, x - 36 * s, top + 8 * s, Math.PI + 0.25, s * b, col);
  hornFront(c, x - 18 * s, top + 34 * s, s * .8 * b, col, rim);
  hornFront(c, x + 18 * s, top + 34 * s, s * .8 * b, col, rim);
}
function wires(c, pts, col, sag = 20, w = 1.2) {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
  }
  c.stroke();
}

// ---- village sign ----
function sign(c, x, y, s, num, p, opt = {}) {
  const w = 300 * s, h = 150 * s;
  c.fillStyle = p.sil; c.fillRect(x - w * .38, y, 10 * s, 150 * s); c.fillRect(x + w * .38 - 10 * s, y, 10 * s, 150 * s);
  c.fillStyle = opt.board || '#d9d1b4'; rr(c, x - w / 2, y - h, w, h, 4 * s); c.fill();
  c.strokeStyle = p.sil; c.lineWidth = 4 * s; c.stroke();
  const ink = '#1f2a33';
  txt(c, 'บ้านหนองเงียบ', x, y - h * .7, 34 * s, ink, 'center', 600);
  const str = String(num), last = str.slice(-1), first = str.slice(0, -1);
  c.font = `600 ${26 * s}px "Sarabun", sans-serif`;
  const pre = 'ประชากร ' + first, post = ' คน';
  const wPre = c.measureText(pre).width, wLast = c.measureText(last).width, wPost = c.measureText(post).width;
  let sx = x - (wPre + wLast + wPost) / 2, ty = y - h * .3;
  txt(c, pre, sx, ty, 26 * s, ink, 'left', 600);
  // fresh paint digit
  const fresh = opt.fresh ? '#0f1820' : ink;
  txt(c, last, sx + wPre, ty, 26 * s, fresh, 'left', 600);
  if (opt.fresh) { // gloss
    c.save(); c.globalAlpha = .55; txt(c, last, sx + wPre - 1.2 * s, ty - 1.5 * s, 26 * s, '#6f8798', 'left', 600); c.restore();
    c.save(); c.globalAlpha = .7; txt(c, last, sx + wPre, ty, 26 * s, '#0b1218', 'left', 600); c.restore();
  }
  if (opt.drip) {
    for (let i = 0; i < 3; i++) {
      const dx = sx + wPre + wLast * (.25 + i * .25), len = (8 + i * 6) * s * opt.drip + 2 * s;
      line(c, dx, ty + 12 * s, dx, ty + 12 * s + len, '#0f1820', 2.2 * s); circle(c, dx, ty + 13 * s + len, 2.4 * s, '#0f1820');
    }
  }
  txt(c, post, sx + wPre + wLast, ty, 26 * s, ink, 'left', 600);
  return { digitX: sx + wPre + wLast / 2, digitY: ty };
}

// ---- vehicles ----
function wheel(c, x, y, r, col, rot) {
  circle(c, x, y, r, col); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const a = rot + i * 2.09; line(c, x, y, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, 'rgba(255,255,255,.15)', 2); }
}
function van(c, x, y, s, col, win, rot = 0) {
  c.fillStyle = col; rr(c, x - 110 * s, y - 95 * s, 220 * s, 80 * s, 14 * s); c.fill();
  c.beginPath(); c.moveTo(x + 70 * s, y - 95 * s); c.lineTo(x + 110 * s, y - 60 * s); c.lineTo(x + 110 * s, y - 95 * s); c.fill();
  c.fillStyle = win; [[-95, 55], [-30, 55], [35, 50]].forEach(([dx, w]) => { rr(c, x + dx * s, y - 85 * s, w * s, 28 * s, 4 * s); c.fill(); });
  wheel(c, x - 65 * s, y - 15 * s, 18 * s, '#111', rot); wheel(c, x + 70 * s, y - 15 * s, 18 * s, '#111', rot);
}
function pickup(c, x, y, s, col, win, rot = 0) {
  c.fillStyle = col; rr(c, x - 120 * s, y - 55 * s, 240 * s, 40 * s, 8 * s); c.fill();
  rr(c, x - 10 * s, y - 95 * s, 85 * s, 45 * s, 10 * s); c.fill();
  c.fillStyle = win; rr(c, x + 2 * s, y - 88 * s, 62 * s, 28 * s, 4 * s); c.fill();
  wheel(c, x - 75 * s, y - 15 * s, 19 * s, '#111', rot); wheel(c, x + 80 * s, y - 15 * s, 19 * s, '#111', rot);
}
function songthaew(c, x, y, s, col, win) {
  c.fillStyle = col; rr(c, x - 150 * s, y - 120 * s, 200 * s, 105 * s, 6 * s); c.fill();
  rr(c, x + 50 * s, y - 100 * s, 90 * s, 85 * s, 10 * s); c.fill();
  c.fillStyle = win; rr(c, x + 62 * s, y - 92 * s, 60 * s, 30 * s, 4 * s); c.fill();
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - 140 * s, y - 108 * s, 180 * s, 40 * s, 4 * s); c.fill();
  wheel(c, x - 95 * s, y - 15 * s, 18 * s, '#111', 0); wheel(c, x + 95 * s, y - 15 * s, 18 * s, '#111', 0);
}

// ---- Thai stilt house ----
function house(c, x, y, s, col, winCol) {
  c.fillStyle = col;
  for (let i = -2; i <= 2; i++) c.fillRect(x + i * 45 * s - 4 * s, y - 60 * s, 8 * s, 60 * s);
  c.fillRect(x - 110 * s, y - 150 * s, 220 * s, 92 * s);
  c.beginPath(); c.moveTo(x - 135 * s, y - 148 * s); c.lineTo(x, y - 225 * s); c.lineTo(x + 135 * s, y - 148 * s); c.fill();
  if (winCol) { c.fillStyle = winCol; c.fillRect(x - 70 * s, y - 128 * s, 34 * s, 40 * s); c.fillRect(x + 36 * s, y - 128 * s, 34 * s, 40 * s); }
}
function streetLamp(c, x, y, h, col, on, lit) {
  line(c, x, y, x, y - h, col, 6); line(c, x, y - h, x + 50, y - h - 10, col, 5);
  c.fillStyle = col; c.fillRect(x + 40, y - h - 14, 26, 10);
  if (on) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, 'rgba(160,185,220,.35)'); g.addColorStop(1, 'rgba(160,185,220,.02)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x + 44, y - h - 4); c.lineTo(x + 62, y - h - 4); c.lineTo(x + 170, y + 10); c.lineTo(x - 60, y + 10); c.fill();
    c.restore(); glow(c, x + 53, y - h - 2, 50, lit || 'rgba(190,210,240,.9)');
  }
}
function grass(c, y0, col, t, n = 160, hmax = 30, seed = 1, wind = 1, xoff = 0) {
  c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < n; i++) {
    let x = ((rnd(i + seed) * (W + 400) - xoff) % (W + 400) + W + 400) % (W + 400) - 200;
    const h = hmax * (.4 + rnd(i * 3 + seed) * .6), sw = Math.sin(t * 1.5 + i) * 4 * wind;
    c.moveTo(x, y0); c.quadraticCurveTo(x + sw * .5, y0 - h * .6, x + sw, y0 - h);
  }
  c.stroke();
}
function moon(c, x, y, r) { glow(c, x, y, r * 5, 'rgba(140,165,210,.18)'); circle(c, x, y, r, '#c3cfe4'); }
function stars(c, n, t) { for (let i = 0; i < n; i++) { c.globalAlpha = .25 + .35 * Math.abs(Math.sin(t * .5 + i)); circle(c, rnd(i) * W, rnd(i + 9) * H * .5, rnd(i + 3) * 1.3 + .3, '#a9b8d4'); } c.globalAlpha = 1; }

// ---- people (silhouettes) ----
// o: col, s, walk(phase), cap, bun, hunch, bottle, flash, armUp, sitting, ponytail, back
function person(c, x, y, o) {
  const s = o.s || 1, col = o.col || '#000';
  const hunch = o.hunch || 0, ph = o.walk;
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  // legs
  c.lineWidth = 13 * s;
  if (o.sitting) {
    c.beginPath(); c.moveTo(-6 * s, -55 * s); c.lineTo(28 * s, -55 * s); c.lineTo(30 * s, -5 * s); c.stroke();
  } else {
    const a = ph !== undefined ? Math.sin(ph) * 0.45 : 0;
    c.beginPath(); c.moveTo(0, -80 * s); c.lineTo(Math.sin(a) * 45 * s, -5 * s); c.stroke();
    c.beginPath(); c.moveTo(0, -80 * s); c.lineTo(-Math.sin(a) * 45 * s, -5 * s); c.stroke();
  }
  const by = o.sitting ? -55 * s : -80 * s;
  c.save(); c.translate(0, by); c.rotate(hunch);
  // body
  rr(c, -17 * s, -78 * s, 34 * s, 82 * s, 12 * s); c.fill();
  // arms
  c.lineWidth = 10 * s;
  const sw = ph !== undefined ? Math.sin(ph + Math.PI) * .5 : 0;
  if (o.armUp) { // raised arm (calling / knocking)
    c.beginPath(); c.moveTo(8 * s, -68 * s); c.lineTo(o.armUp[0] * s, o.armUp[1] * s); c.stroke();
  } else { c.beginPath(); c.moveTo(10 * s, -66 * s); c.lineTo(10 * s + Math.sin(sw) * 30 * s, -10 * s); c.stroke(); }
  c.beginPath(); c.moveTo(-10 * s, -66 * s); c.lineTo(-10 * s - Math.sin(sw) * 30 * s, -10 * s); c.stroke();
  if (o.bottle) { c.save(); c.translate(-12 * s - Math.sin(sw) * 30 * s, -8 * s); c.rotate(.3); rr(c, -5 * s, -6 * s, 10 * s, 26 * s, 3 * s); c.fill(); c.fillRect(-2 * s, -14 * s, 4 * s, 10 * s); c.restore(); }
  // head
  circle(c, 0, -96 * s, 17 * s, col);
  if (o.cap) { c.beginPath(); c.arc(0, -100 * s, 18 * s, Math.PI, 0); c.fill(); c.fillRect(0, -102 * s, 28 * s * (o.face === -1 ? -1 : 1), 6 * s); }
  if (o.bun) circle(c, -12 * s, -110 * s, 9 * s, col);
  if (o.ponytail) { c.lineWidth = 7 * s; c.beginPath(); c.moveTo(-12 * s, -100 * s); c.quadraticCurveTo(-30 * s, -90 * s, -24 * s, -70 * s); c.stroke(); }
  c.restore();
  if (o.flash) { // flashlight beam
    c.save(); c.globalCompositeOperation = 'lighter';
    const fx = o.flash.x, fy = o.flash.y;
    const g = c.createLinearGradient(14 * s, by - 20 * s, fx, fy);
    g.addColorStop(0, 'rgba(200,215,240,.55)'); g.addColorStop(1, 'rgba(200,215,240,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(14 * s, by - 24 * s); c.lineTo(fx - 70, fy - 30); c.lineTo(fx + 70, fy + 30); c.closePath(); c.fill(); c.restore();
  }
  c.restore();
}

// ---- interior props ----
function micStand(c, x, y, s, on, gooseAng = -0.5) {
  const col = '#141820';
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 50 * s, 12 * s, 0, 0, Math.PI * 2); c.fill();
  rr(c, x - 40 * s, y - 22 * s, 80 * s, 22 * s, 6 * s); c.fill();
  c.strokeStyle = col; c.lineWidth = 7 * s; c.lineCap = 'round';
  const ex = x + Math.sin(gooseAng) * 120 * s, ey = y - 22 * s - Math.cos(gooseAng) * 120 * s;
  c.beginPath(); c.moveTo(x, y - 20 * s); c.quadraticCurveTo(x, ey + 20 * s, ex, ey); c.stroke();
  c.save(); c.translate(ex, ey); c.rotate(gooseAng);
  c.fillStyle = '#20252f'; rr(c, -16 * s, -40 * s, 32 * s, 46 * s, 14 * s); c.fill();
  c.strokeStyle = 'rgba(160,175,200,.25)'; c.lineWidth = 1.2 * s;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-14 * s, -34 * s + i * 7 * s); c.lineTo(14 * s, -34 * s + i * 7 * s); c.stroke(); }
  c.restore();
  led(c, x + 26 * s, y - 11 * s, on, s);
}
function amp(c, x, y, s, broken = 0, t = 0) {
  c.fillStyle = '#10141c'; rr(c, x, y, 220 * s, 90 * s, 6 * s); c.fill();
  c.strokeStyle = '#2a3140'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 5; i++) { circle(c, x + 30 * s + i * 38 * s, y + 55 * s, 10 * s, '#1f2633'); line(c, x + 30 * s + i * 38 * s, y + 55 * s, x + 30 * s + i * 38 * s + 6 * s, y + 48 * s, '#5a6478', 2); }
  c.fillStyle = '#1d2330'; c.fillRect(x + 20 * s, y + 14 * s, 120 * s, 22 * s);
}
function table(c, y, col) { c.fillStyle = col; c.fillRect(-200, y, W + 400, H - y + 200); }
function windowFrame(c, x, y, w, h, frameCol, inner) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); inner && inner(); c.restore();
  c.strokeStyle = frameCol; c.lineWidth = 14; c.strokeRect(x, y, w, h);
  c.lineWidth = 8; line(c, x + w / 2, y, x + w / 2, y + h, frameCol, 8); line(c, x, y + h / 2, x + w, y + h / 2, frameCol, 8);
}
function paper(c, x, y, w, h, rot, lines, opt = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = opt.bg || '#b9c0cc'; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 18; i++) c.fillRect(-w / 2, -h / 2 + 30 + i * (h - 40) / 18, w, 1);
  lines.forEach((l, i) => {
    const y0 = -h / 2 + (opt.top || 40) + i * (opt.lh || 34);
    if (l.hl) { c.fillStyle = 'rgba(20,30,50,.12)'; c.fillRect(-w / 2 + 10, y0 - 15, w - 20, 30); }
    txt(c, l.t, -w / 2 + 24, y0, opt.fs || 24, l.col || '#1b2230', 'left', l.w || 400);
    if (l.wet) { c.save(); c.globalAlpha = .5; txt(c, l.t, -w / 2 + 23, y0 - 1.5, opt.fs || 24, '#5d708c', 'left', l.w || 400); c.restore(); }
  });
  c.restore();
}
function hand(c, x, y, s, col, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
  rr(c, -30 * s, -22 * s, 60 * s, 44 * s, 16 * s); c.fill();
  for (let i = 0; i < 4; i++) { rr(c, 22 * s, -20 * s + i * 11 * s, 34 * s, 10 * s, 5 * s); c.fill(); }
  rr(c, -10 * s, -40 * s, 14 * s, 30 * s, 7 * s); c.fill();
  c.fillRect(-120 * s, -18 * s, 95 * s, 36 * s);
  c.restore();
}
// big stylised face close-up (profile = false → front)
function face(c, x, y, s, o) {
  const col = o.col, rim = o.rim || 'rgba(160,180,215,.35)';
  c.save(); c.translate(x, y);
  c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 150 * s, 195 * s, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(-90 * s, 150 * s, 180 * s, 200 * s);
  c.strokeStyle = rim; c.lineWidth = 4 * s; c.beginPath(); c.ellipse(0, 0, 150 * s, 195 * s, 0, -1.2, 0.9); c.stroke();
  // hair
  c.fillStyle = o.hair || '#05070c'; c.beginPath(); c.ellipse(0, -120 * s, 160 * s, 95 * s, 0, Math.PI, 0); c.fill(); c.fillRect(-160 * s, -125 * s, 320 * s, 30 * s);
  // eyes
  const eo = o.eyes === undefined ? 1 : o.eyes;
  [-55, 55].forEach(ex => {
    if (eo < .1) line(c, ex * s - 24 * s, -10 * s, ex * s + 24 * s, -6 * s, '#0a0d14', 5 * s);
    else { c.fillStyle = o.white || '#a8b3c6'; c.beginPath(); c.ellipse(ex * s, -10 * s, 26 * s, 13 * s * eo, 0, 0, Math.PI * 2); c.fill(); circle(c, ex * s + (o.look || 0) * s, -10 * s, 8 * s * Math.min(1, eo + .3), '#06080d'); }
  });
  if (o.brow) { line(c, -80 * s, -42 * s, -30 * s, -50 * s + o.brow * s, '#06080d', 6 * s); line(c, 80 * s, -42 * s, 30 * s, -50 * s + o.brow * s, '#06080d', 6 * s); }
  // mouth
  const m = o.mouth || 0;
  c.fillStyle = '#07090f'; c.beginPath(); c.ellipse(0, 95 * s, 34 * s, 4 * s + m * 22 * s, 0, 0, Math.PI * 2); c.fill();
  if (o.tears) { c.strokeStyle = 'rgba(190,210,240,.7)'; c.lineWidth = 3 * s; [-55, 55].forEach((ex, i) => { c.beginPath(); c.moveTo(ex * s, 5 * s); c.lineTo(ex * s + 4 * s, (5 + 120 * o.tears) * s); c.stroke(); circle(c, ex * s + 4 * s, (8 + 120 * o.tears) * s, 4 * s, 'rgba(200,220,250,.8)'); }); }
  c.restore();
}
function waveform(c, x, y, w, h, t, o = {}) {
  c.fillStyle = '#05080e'; rr(c, x - 12, y - 12, w + 24, h + 24, 10); c.fill();
  c.fillStyle = '#0c1424'; c.fillRect(x, y, w, h);
  const mid = y + h / 2; c.strokeStyle = o.col || '#7fa3c7'; c.lineWidth = 1.5; c.beginPath();
  const blocks = o.blocks || 6; const bw = w / blocks;
  for (let px = 0; px < w; px += 2) {
    const b = px % bw / bw; const speech = b < .45;
    let a = speech ? (Math.sin(px * .37) * .5 + Math.sin(px * .11) * .5) * h * .38 * Math.sin(b / .45 * Math.PI) : 0;
    if (!speech) a = (rnd(px) - .5) * h * (.01 + (o.boost || 0) * .5) * (0.6 + .4 * Math.sin(px * .05 + t * 3));
    c.moveTo(x + px, mid - Math.abs(a)); c.lineTo(x + px, mid + Math.abs(a));
  }
  c.stroke();
  if (o.cursor !== undefined) line(c, x + o.cursor * w, y, x + o.cursor * w, y + h, '#d3dceb', 1.5);
  if (o.loop) { c.fillStyle = 'rgba(160,190,230,.15)'; c.fillRect(x + o.loop[0] * w, y, (o.loop[1] - o.loop[0]) * w, h); }
}
function chair(c, x, y, s, ang, col) {
  c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 6 * s;
  for (let i = 0; i < 5; i++) { const a = ang * .6 + i * 1.256; line(c, x, y - 10 * s, x + Math.cos(a) * 50 * s, y + Math.sin(a) * 8 * s, col, 6 * s); }
  line(c, x, y - 10 * s, x, y - 70 * s, col, 8 * s);
  c.beginPath(); c.ellipse(x, y - 75 * s, 55 * s, 14 * s, 0, 0, Math.PI * 2); c.fill();
  const bw = Math.cos(ang) * 50 * s;
  c.beginPath(); c.moveTo(x - bw, y - 80 * s); c.lineTo(x - bw * .9, y - 175 * s); c.lineTo(x + bw * .9, y - 175 * s); c.lineTo(x + bw, y - 80 * s); c.fill();
}
function dust(c, t, n, col, box = [0, 0, W, H]) {
  for (let i = 0; i < n; i++) {
    const x = box[0] + ((rnd(i) * box[2] + Math.sin(t * .3 + i) * 20 + t * 6 * (rnd(i + 2) - .5)) % box[2]);
    const y = box[1] + ((rnd(i + 5) * box[3] + t * 4 * rnd(i + 7)) % box[3]);
    c.globalAlpha = .3 + .5 * Math.abs(Math.sin(t + i)); circle(c, x, y, rnd(i + 1) * 2 + .6, col);
  }
  c.globalAlpha = 1;
}
function cottonBall(c, x, y, r) { circle(c, x, y, r, '#c9d2e0'); circle(c, x - r * .4, y - r * .3, r * .6, '#dde4ef'); }
function blackCard(c) { fill(c, '#000'); }

// ---- post FX: grain + vignette ----
const grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 256;
(() => { const g = grainCv.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); })();
function post(c, opt = {}) {
  c.save(); c.globalAlpha = opt.grain ?? .07; c.globalCompositeOperation = 'overlay';
  const ox = Math.random() * 256, oy = Math.random() * 256;
  c.translate(-ox, -oy); c.fillStyle = c.createPattern(grainCv, 'repeat'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
  const v = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${opt.vig ?? .65})`);
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (opt.static) { // TV static burst
    c.save(); c.globalAlpha = opt.static; c.fillStyle = c.createPattern(grainCv, 'repeat'); c.translate(-Math.random() * 256, -Math.random() * 256); c.fillRect(0, 0, W + 256, H + 256); c.restore();
  }
}
