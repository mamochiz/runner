// ===== SVG pen: every frame is built as SVG markup (no <canvas>) =====
// State: alpha (opacity of following shapes), blend (CSS mix-blend-mode), and a stack of
// transform / clip / filter groups opened with move/turn/zoom/clip*/group and closed by pop().
const NS = 'http://www.w3.org/2000/svg';
const f2 = v => Math.round(v * 100) / 100;
class Pen {
  constructor() { this.reset(); }
  reset() { this.o = []; this.d = []; this.dk = new Set(); this.st = []; this.open = 0; this.alpha = 1; this.blend = null; this.m = [1, 0, 0, 1, 0, 0]; this.uid = 0; return this; }
  id(p = 'i') { return p + (this.uid++); }
  def(key, s) { if (!this.dk.has(key)) { this.dk.add(key); this.d.push(s); } return key; }
  // common presentation attributes for a shape
  at() { let s = ''; if (this.alpha < 1) s += ` opacity="${f2(Math.max(0, this.alpha))}"`; if (this.blend) s += ` style="mix-blend-mode:${this.blend}"`; return s; }
  // ---- groups / state ----
  push() { this.st.push({ open: this.open, alpha: this.alpha, blend: this.blend, m: this.m.slice() }); this.open = 0; }
  pop() { while (this.open > 0) { this.o.push('</g>'); this.open--; } const s = this.st.pop(); Object.assign(this, s); }
  _g(a) { this.o.push(`<g ${a}>`); this.open++; }
  _mul(n) { const [a, b, c, d, e, f] = this.m; this.m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f]; }
  move(x, y) { if (!x && !y) return; this._g(`transform="translate(${f2(x)} ${f2(y)})"`); this._mul([1, 0, 0, 1, x, y]); }
  turn(r) { if (!r) return; this._g(`transform="rotate(${f2(r * 180 / Math.PI)})"`); const c = Math.cos(r), s = Math.sin(r); this._mul([c, s, -s, c, 0, 0]); }
  zoom(sx, sy = sx) { if (sx === 1 && sy === 1) return; this._g(`transform="scale(${f2(sx * 1000) / 1000} ${f2(sy * 1000) / 1000})"`); this._mul([sx, 0, 0, sy, 0, 0]); }
  clipRect(x, y, w, h) { const i = this.id('c'); this.d.push(`<clipPath id="${i}"><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"/></clipPath>`); this._g(`clip-path="url(#${i})"`); }
  clipEll(x, y, rx, ry) { const i = this.id('c'); this.d.push(`<clipPath id="${i}"><ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(rx)}" ry="${f2(ry)}"/></clipPath>`); this._g(`clip-path="url(#${i})"`); }
  group(attrs, fn) { this.push(); this._g(attrs); const a = this.alpha, b = this.blend; this.alpha = 1; this.blend = null; fn(this); this.alpha = a; this.blend = b; this.pop(); }
  fade(a, fn) { if (a <= 0) return; if (a >= 1) return fn(this); this.group(`opacity="${f2(a)}"`, fn); }
  // ---- paints ----
  lin(x1, y1, x2, y2, stops) { const i = this.id('g'); this.d.push(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${i})`; }
  rad(cx, cy, r, stops) { const i = this.id('g'); this.d.push(`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(Math.max(.1, r))}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`); return `url(#${i})`; }
  // ---- shapes ----
  rect(x, y, w, h, fill, r = 0) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } this.o.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"${r ? ` rx="${f2(Math.min(r, w / 2, h / 2))}"` : ''} fill="${fill}"${this.at()}/>`); }
  ellipse(x, y, rx, ry, fill, rot = 0) { this.o.push(`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(Math.max(.1, rx))}" ry="${f2(Math.max(.1, ry))}" fill="${fill}"${rot ? ` transform="rotate(${f2(rot * 180 / Math.PI)} ${f2(x)} ${f2(y)})"` : ''}${this.at()}/>`); }
  ring(x, y, rx, ry, stroke, w, rot = 0) { this.o.push(`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(Math.max(.1, rx))}" ry="${f2(Math.max(.1, ry))}" fill="none" stroke="${stroke}" stroke-width="${f2(w)}"${rot ? ` transform="rotate(${f2(rot * 180 / Math.PI)} ${f2(x)} ${f2(y)})"` : ''}${this.at()}/>`); }
  box(x, y, w, h, stroke, sw) { this.o.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="none" stroke="${stroke}" stroke-width="${f2(sw)}"${this.at()}/>`); }
  line(x1, y1, x2, y2, stroke, w = 2) { this.o.push(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${stroke}" stroke-width="${f2(w)}" stroke-linecap="round"${this.at()}/>`); }
  poly(pts, fill) { this.o.push(`<polygon points="${pts.map(([x, y]) => f2(x) + ',' + f2(y)).join(' ')}" fill="${fill}"${this.at()}/>`); }
  path(d, fill = 'none', stroke = 'none', w = 1) { this.o.push(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${f2(w)}" stroke-linecap="round"${this.at()}/>`); }
  text(s, x, y, size, fill, align = 'center', weight = 400, font = 'Sarabun') {
    const anchor = align === 'left' ? 'start' : align === 'right' ? 'end' : 'middle';
    const esc = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    this.o.push(`<text x="${f2(x)}" y="${f2(y)}" font-size="${f2(size)}" font-weight="${weight}" font-family="'${font}','Noto Sans Thai',sans-serif" text-anchor="${anchor}" dominant-baseline="central" fill="${fill}"${this.at()}>${esc}</text>`);
  }
  // a nested <svg> showing a symbol (photo) — vb = [sx,sy,sw,sh] crops it
  use(sym, x, y, w, h, vb, extra = '') { this.o.push(`<svg x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" viewBox="${vb.map(f2).join(' ')}" preserveAspectRatio="none"${this.at()}><use href="#${sym}"${extra}/></svg>`); }
  // a rectangle covering the whole screen whatever the current camera (polygon in local space)
  screen(fill) {
    const [a, b, c, d, e, f] = this.m, det = a * d - b * c || 1;
    const inv = (X, Y) => { X -= e; Y -= f; return [(d * X - c * Y) / det, (-b * X + a * Y) / det]; };
    this.poly([inv(-4, -4), inv(W + 4, -4), inv(W + 4, H + 4), inv(-4, H + 4)], fill);
  }
  // screen-space radial gradient fill (built in local space)
  screenRad(cx, cy, r, stops) { const [a, b, c, d, e, f] = this.m, det = a * d - b * c || 1, k = Math.sqrt(Math.abs(det)); const X = cx - e, Y = cy - f; return this.rad((d * X - c * Y) / det, (-b * X + a * Y) / det, r / k, stops); }
  // polyline with round joins (limbs)
  pl(pts, stroke, w) { this.o.push(`<polyline points="${pts.map(([x, y]) => f2(x) + ',' + f2(y)).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"${this.at()}/>`); }
  // smooth curve through points (Catmull-Rom → cubic Bézier)
  curve(pts, stroke, w, fill = 'none', close = false) { this.o.push(`<path d="${smoothD(pts, close)}" fill="${fill}" stroke="${stroke}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"${this.at()}/>`); }
  raw(s) { this.o.push(s); }
  svg() { return (this.d.length ? `<defs>${this.d.join('')}</defs>` : '') + this.o.join(''); }
}
function smoothD(p, close = false) {
  if (p.length < 2) return '';
  if (p.length === 2) return `M${f2(p[0][0])} ${f2(p[0][1])}L${f2(p[1][0])} ${f2(p[1][1])}`;
  const n = p.length, g = i => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f2(p[0][0])} ${f2(p[0][1])}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${f2(p1[0] + (p2[0] - p0[0]) / 6)} ${f2(p1[1] + (p2[1] - p0[1]) / 6)} ${f2(p2[0] - (p3[0] - p1[0]) / 6)} ${f2(p2[1] - (p3[1] - p1[1]) / 6)} ${f2(p2[0])} ${f2(p2[1])}`;
  }
  return d + (close ? 'Z' : '');
}
// static filters shared by every frame
const STATIC_DEFS = (() => {
  let s = '';
  for (let i = 1; i <= 8; i++) s += `<filter id="blur${i}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(i * 1.7).toFixed(1)}"/></filter>`;
  s += `<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>`;
  s += `<filter id="soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>`;
  return s;
})();
