// ===== Motion-comic version of the reference illustration: 10 s =====
// The artwork itself is the picture. Each sticker is a soft-edged piece cut from it that pops,
// the camera travels from sticker to sticker, and vector effects (flames, Z's, hearts, sparkles, a wink) move on top.
const W = 1211, H = 1299, DUR = 10, IMG = 'ref.jpg';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const f = n => Math.round(n * 10) / 10;
// a quick bounce: 0 → overshoot → settle back to 0 (so a cut-out returns exactly onto the artwork)
const bump = (t, t0, d = .6, amp = .14) => { const x = seg(t, t0, t0 + d); return x <= 0 || x >= 1 ? 0 : amp * Math.sin(x * Math.PI) * (1 - x * .35) * (x < .5 ? 1 : Math.cos((x - .5) * 6)); };

// cut-outs (outline in image pixels), when each one comes alive
const PIECES = {
  shock: { at: 2.4, poly: [[0, 0], [610, 0], [640, 120], [690, 170], [680, 260], [600, 310], [520, 322], [440, 330], [372, 352], [322, 420], [262, 430], [182, 350], [112, 280], [0, 240]] },
  angry: { at: 3.6, poly: [[965, 430], [1040, 330], [1130, 300], [1211, 300], [1211, 780], [1100, 792], [990, 772], [955, 640]] },
  happy: { at: 4.8, poly: [[0, 610], [60, 560], [200, 535], [250, 600], [290, 650], [320, 612], [345, 640], [330, 720], [300, 790], [330, 890], [260, 920], [190, 860], [110, 790], [20, 790]] },
  cat: { at: 5.8, poly: [[0, 990], [60, 980], [70, 900], [170, 895], [170, 970], [240, 955], [300, 985], [320, 1060], [292, 1140], [242, 1220], [192, 1299], [0, 1299]] },
  sip: { at: 6.8, poly: [[860, 10], [1000, 0], [1150, 10], [1150, 110], [1090, 190], [1080, 300], [1000, 305], [920, 300], [870, 240], [860, 120]] },
  sleep: { at: 7.8, poly: [[830, 880], [960, 800], [1080, 770], [1211, 760], [1211, 1120], [1050, 1112], [930, 1090], [850, 1010]] },
  thumb: { at: 1.5, poly: [[270, 1000], [330, 900], [400, 788], [472, 788], [502, 880], [560, 1000], [660, 1060], [680, 1299], [190, 1299], [250, 1150]], pivot: [400, 1270] },
};
// pre-cut, soft-edged pieces (pieces/*.webp, cut from the artwork along each outline): their box in image pixels
const BOX = { shock: [0, 0, 705, 445], angry: [940, 285, 1211, 807], happy: [0, 521, 360, 934], cat: [0, 881, 335, 1299], sip: [845, 0, 1166, 320], sleep: [816, 746, 1211, 1135], thumb: [175, 773, 696, 1299] };
for (const k in PIECES) { const p = PIECES[k].poly; PIECES[k].c = PIECES[k].pivot || [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; }
// camera stops: [time, centre x, centre y, zoom]
const CAM = [[0, 570, 640, 2.0], [1.3, 570, 700, 1.5], [2.2, 300, 230, 1.55], [3.4, 1060, 540, 1.6], [4.6, 190, 720, 1.6], [5.6, 170, 1110, 1.6], [6.6, 1000, 170, 1.6], [7.6, 1030, 950, 1.55], [8.7, 605, 650, 1.0], [10, 605, 650, 1.04]];
const CUES = [
  { at: 0, a: 'whoosh' }, { at: 1.5, a: 'pop' }, { at: 1.62, a: 'sparkle' },
  { at: 2.4, a: 'shock' }, { at: 3.6, a: 'fire' }, { at: 4.8, a: 'hearts' }, { at: 5.8, a: 'boing' },
  { at: 6.8, a: 'note' }, { at: 7.8, a: 'zzz' }, { at: 9.1, a: 'sparkle' },
];
function camAt(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const [t0, x0, y0, z0] = CAM[i], [t1, x1, y1, z1] = CAM[i + 1];
  const k = ease(seg(t, t0, Math.min(t1, t0 + .75))); // travel for .75 s, then hold
  const z = lerp(z0, z1, k), hw = W / 2 / z, hh = H / 2 / z; // never look past the edge of the artwork
  return [clamp(lerp(x0, x1, k), hw, W - hw), clamp(lerp(y0, y1, k), hh, H - hh), z];
}

// ---------- static scene, built once ----------
const NS = 'http://www.w3.org/2000/svg';
let root, pieceEls = {}, fxEl, fadeEl;
function buildScene(svg) {
  const defs = svg.querySelector('defs');
  let d = '<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="1.6"/></filter><linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eea06b"/><stop offset=".45" stop-color="#fbb27b"/><stop offset="1" stop-color="#fcb57e"/></linearGradient>';
  defs.insertAdjacentHTML('beforeend', d);
  root = document.createElementNS(NS, 'g'); svg.querySelector('#frame').appendChild(root);
  root.insertAdjacentHTML('beforeend', `<image href="${IMG}" width="${W}" height="${H}"/>`);
  for (const k of ['shock', 'sip', 'angry', 'happy', 'sleep', 'cat', 'thumb']) {
    const g = document.createElementNS(NS, 'g'); const [x0, y0, x1, y1] = BOX[k]; g.innerHTML = `<image href="pieces/${k}.webp" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`; root.appendChild(g); pieceEls[k] = g;
  }
  fxEl = document.createElementNS(NS, 'g'); root.appendChild(fxEl);
  fadeEl = document.createElementNS(NS, 'rect'); fadeEl.setAttribute('width', W); fadeEl.setAttribute('height', H); fadeEl.setAttribute('fill', '#fff'); svg.querySelector('#frame').appendChild(fadeEl);
}

// ---------- vector effects drawn over the artwork ----------
let fx = [];
const P = (d, fill, sw = 0, stroke = '#1b1420', extra = '') => fx.push(`<path d="${d}" fill="${fill}" stroke="${sw ? stroke : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`);
const G = (tf, fn, extra = '') => { fx.push(`<g transform="${tf}"${extra}>`); fn(); fx.push('</g>'); };
const T = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${Math.round(s * 1000) / 1000})`;
function sparkle(x, y, s, r) { G(T(x, y, s, r), () => { P('M0 -60Q8 -8 60 0Q8 8 0 60Q-8 8 -60 0Q-8 -8 0 -60Z', '#ffd93a', 5); P('M0 -28Q4 -4 28 0Q4 4 0 28Q-4 4 -28 0Q-4 -4 0 -28Z', '#fff8cf'); }); }
function heart(x, y, s, r, o) { G(T(x, y, s, r), () => P('M0 18C-30 -4 -26 -26 -12 -26C-4 -26 0 -18 0 -14C0 -18 4 -26 12 -26C26 -26 30 -4 0 18Z', '#ff79a6', 3, '#c43d6b'), ` opacity="${f(o * 100) / 100}"`); }
function flame(x, y, s, t, k) {
  G(T(x, y, s), () => { const fl = (h, w, c, ph) => { const a = Math.sin(t * 13 + k + ph) * .14, b = Math.sin(t * 8.1 + k * 2 + ph) * .12;
    P(`M${-w} 0C${-w * 1.1} ${-h * .35} ${-w * (.2 + a)} ${-h * .55} ${w * b} ${-h}C${w * .2} ${-h * .62} ${w * 1.15} ${-h * .4} ${w} 0C${w * .5} ${h * .3} ${-w * .5} ${h * .3} ${-w} 0Z`, c); };
    fl(110, 40, '#ff4a1c', 0); fl(80, 28, '#ff9a1f', 1); fl(50, 17, '#ffe24d', 2); });
}
function zed(x, y, s, o) { fx.push(`<text x="${f(x)}" y="${f(y)}" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${f(s)}" fill="#2f7ef2" stroke="#ffffff" stroke-width="5" paint-order="stroke" opacity="${f(o * 100) / 100}">Z</text>`); }
// closed eyes painted over the artwork's open ones: an almond of skin shaped to each eye, soft at the edge, with the lash line
const EYES = {
  left: { lid: blobD([[424, 630], [452, 608], [492, 602], [530, 614], [532, 646], [498, 664], [456, 664], [424, 650]]), lash: 'M428 642Q476 664 526 636', tick: 'M428 642l-10 -4' },
  right: { lid: blobD([[578, 592], [614, 572], [660, 560], [708, 558], [710, 590], [664, 604], [620, 610], [578, 604]]), lash: 'M584 594Q644 610 704 584', tick: 'M704 584l10 -6' },
};
function blobD(p) { return 'M' + p.map(q => q.join(' ')).join('L') + 'Z'; }
function lid(e, k) {
  if (k <= .02) return;
  const E_ = EYES[e];
  fx.push(`<g opacity="${f(clamp(k * 1.6) * 100) / 100}"><path d="${E_.lid}" fill="url(#skinG)" stroke="url(#skinG)" stroke-width="6" stroke-linejoin="round" filter="url(#soft)"/>`);
  if (k > .6) { P(E_.lash, 'none', 6); P(E_.tick, 'none', 4); }
  fx.push('</g>');
}

function render(t) {
  if (!root) buildScene(document.getElementById('cv'));
  fx = [];
  const [cx, cy, z] = camAt(t), breathe = 1 + Math.sin(t * 1.6) * .004;
  root.setAttribute('transform', `translate(${f(W / 2)} ${f(H / 2)}) scale(${f(z * breathe * 1000) / 1000}) translate(${f(-cx)} ${f(-cy)})`);
  // cut-outs: pop when they come alive, then keep a small idle motion of their own
  const set = (k, dx, dy, s, r = 0) => { const [px, py] = PIECES[k].c; pieceEls[k].setAttribute('transform', `translate(${f(px + dx)} ${f(py + dy)}) rotate(${f(r)}) scale(${Math.round(s * 1000) / 1000}) translate(${f(-px)} ${f(-py)})`); };
  const on = k => t >= PIECES[k].at;
  const pz = k => 1 + bump(t, PIECES[k].at);
  set('shock', on('shock') ? Math.sin(t * 55) * 3 * (1 - seg(t, 3.2, 3.6)) : 0, 0, pz('shock'));
  set('angry', on('angry') ? Math.sin(t * 40) * 2.5 : 0, on('angry') ? Math.sin(t * 33) * 2 : 0, pz('angry'));
  set('happy', 0, on('happy') ? -Math.abs(Math.sin((t - 4.8) * 5)) * 6 : 0, pz('happy'), on('happy') ? Math.sin(t * 4) * 1.2 : 0);
  set('cat', 0, on('cat') ? -Math.abs(Math.sin((t - 5.8) * 7)) * 10 * Math.max(.3, 1 - seg(t, 5.8, 7.5)) : 0, pz('cat'));
  set('sip', 0, on('sip') ? Math.sin(t * 2.4) * 3 : 0, pz('sip'));
  set('sleep', 0, on('sleep') ? Math.sin(t * 1.8) * 2.5 : 0, 1 + bump(t, 7.8, .6, .08) + (on('sleep') ? Math.sin(t * 1.8) * .006 : 0));
  set('thumb', 0, 0, 1 + bump(t, 1.5, .55, .12), bump(t, 1.5, .55, 40) * -.25);

  // effects
  const sp = Math.max(seg(t, 1.6, 1.8) * (1 - seg(t, 2.4, 2.8)), seg(t, 9.1, 9.3) * (1 - seg(t, 9.8, 10)));
  if (sp > 0) { sparkle(398, 735, 1.15 * sp + Math.sin(t * 20) * .05, t * 60); sparkle(520, 560, .5 * sp, -t * 80); sparkle(300, 820, .35 * sp, t * 50); }
  if (on('shock') && t < 4) { const d = (t - 2.4) % .8; P(`M${f(395)} ${f(272 + d * 60)}q-8 14 0 18q8 -4 0 -18z`, '#8fd6ff', 3, '#2a5fa8', ` opacity="${f(1 - d / .8)}"`); }
  if (on('angry')) { flame(1066, 512, .55, t, 0); flame(1124, 510, .55, t, 2); [[1000, 450, .9, 1], [1080, 390, 1.1, 3], [1175, 420, 1, 5], [1205, 600, .9, 7]].forEach(([x, y, s, k]) => G('', () => flame(x, y, s, t, k), ' opacity=".85"')); }
  if (on('happy')) for (let i = 0; i < 4; i++) { const k = ((t - 4.8) * .55 + i * .25) % 1; heart([30, 300, 80, 260][i] + Math.sin(t * 3 + i) * 10, [700, 640, 720, 600][i] - k * 120, .9 + (i % 2) * .3, (i - 1.5) * 10, Math.sin(k * Math.PI)); }
  if (on('sip')) G(T(1110 + Math.sin(t * 3) * 6, 70 - Math.abs(Math.sin(t * 3)) * 10, 1.2, Math.sin(t * 3) * 10), () => { P('M0 0L0 -50L28 -40L28 -32L6 -40L6 0Z', '#1b1420'); P('M-16 2a11 9 0 1 0 22 0a11 9 0 1 0 -22 0z', '#1b1420'); });
  if (on('sip')) for (let i = 0; i < 2; i++) { const k = (t * .7 + i * .5) % 1; P(`M${f(1000 + i * 24)} ${f(190 - k * 70)}q-12 -14 0 -28q12 -14 0 -28`, 'none', 4, '#ffffff', ` opacity="${f(Math.sin(k * Math.PI) * .8)}"`); }
  if (on('sleep')) { for (let i = 0; i < 3; i++) { const k = ((t - 7.8) * .65 + i * .33) % 1; zed(1110 + i * 30 + k * 40, 830 - i * 20 - k * 90, 50 - i * 8, Math.sin(k * Math.PI)); }
    const dr = ((t - 7.8) * .8) % 1; P(`M1102 1018q10 ${f(12 + dr * 16)} 2 ${f(20 + dr * 22)}q-10 -8 -2 ${f(-20 - dr * 22)}z`, '#bfe8ff', 2, '#5aa9e0', ` opacity="${f(1 - dr * .7)}"`); }
  // a blink midway and a wink at the end (right eye)
  const blink = seg(t, 4.3, 4.38) - seg(t, 4.42, 4.5), wink = seg(t, 9.05, 9.15) - seg(t, 9.65, 9.78);
  lid('left', blink); lid('right', Math.max(blink, wink));
  fxEl.innerHTML = fx.join('');
  fadeEl.setAttribute('opacity', f((1 - seg(t, 0, .4) + seg(t, 9.75, 10)) * 100) / 100);
}
