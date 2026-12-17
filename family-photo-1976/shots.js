// ===== Shot list. Timing is laid out from the real clip lengths (see player.js layout()). =====
// seq items:  {w:sec} wait | {v:id, fx, lip, m} voice | {a:id, g, m, fx} sfx (no advance) | {kill:1} | {amb, g, f}
// amb: {name: gain}  ambience beds: clock, drip, drone, blinds, wind, room
const LIP = { anon: 0, doc: 0 };
// dur: scene length in seconds, from the script's timecodes (00:00–18:00). Shots and waits marked grow absorb the time beyond the spoken lines.
// mus: underscore cue for the scene (ducked under speech).
const SCENES = [
  { n: 1, act: 'Act 1', name: 'เปิดฉากห้องมืด', dur: 45, mus: 'm_dark' }, { n: 2, act: 'Act 1', name: 'การมาเยือนของคุณหมอปรีชา', dur: 55, mus: 'm_memory' }, { n: 3, act: 'Act 1', name: 'สิ่งผิดปกติบนแผ่นฟิล์ม', dur: 50, mus: 'm_dark' },
  { n: 4, act: 'Act 2', name: 'ใครเป็นคนกดชัตเตอร์', dur: 70, mus: 'm_memory' }, { n: 5, act: 'Act 2', name: 'เงาหลังหน้าต่าง', dur: 70, mus: 'm_dread' }, { n: 6, act: 'Act 2', name: 'หนังสือพิมพ์ปี 1976', dur: 80, mus: 'm_search' }, { n: 7, act: 'Act 2', name: 'ลำดับที่ถูกซ่อน', dur: 65, mus: 'm_dark' },
  { n: 8, act: 'Act 3', name: 'เงาเดินเข้าบ้าน', dur: 85, mus: 'm_search' }, { n: 9, act: 'Act 3', name: 'กระจกที่โถงทางเดิน', dur: 80, mus: 'm_dread' }, { n: 10, act: 'Act 3', name: 'โทรศัพท์ตอนตีสอง', dur: 80, mus: 'm_night' }, { n: 11, act: 'Act 3', name: 'แสงไฟหน้าบ้าน', dur: 70, mus: 'm_dread' },
  { n: 12, act: 'Act 4', name: 'กู้ช่องที่เจ็ด', dur: 80, mus: 'm_search' }, { n: 13, act: 'Act 4', name: 'ใบหน้าหลังหน้าต่าง', dur: 70, mus: 'm_reveal' }, { n: 14, act: 'Act 4', name: 'แขกที่ไม่ได้รับเชิญ', dur: 90, mus: 'm_confront' },
  { n: 15, act: 'Act 5', name: 'ภาพที่ 36', dur: 60, mus: 'm_end' }, { n: 16, act: 'Act 5', name: 'หลังหน้าต่าง', dur: 30 },
];

// ---------- backgrounds ----------
function darkroom(c, t, o = {}) {
  fillR(c, '#3a332b', -300, -300, W + 600, H + 600);
  for (let i = 0; i < 14; i++) fillR(c, i % 2 ? '#352e27' : '#3d362e', i * 100 - 50, -100, 100, 700); // panelling
  // window with blind (right)
  fillR(c, '#1a1612', 980, 90, 220, 200); for (let i = 0; i < 10; i++) fillR(c, '#2a241e', 980, 92 + i * 20, 220, 12);
  // clock
  clockFace(c, 760, 120, 44, o.hh ?? 2, o.mm ?? 7, o.sec);
  // father's framed photo
  fillR(c, '#2a211a', 560, 120, 110, 86, 3); c.drawImage(photoCanvas('father'), 568, 128, 94, 70);
  // drying line + prints
  ln(c, -50, 250, W + 50, 262, '#1c1814', 2);
  (o.prints || []).forEach(([id, x, dev]) => { fillR(c, '#151210', x + 34, 246, 12, 16); print(c, id, x, 262, 80, 56, dev ?? 1, 0, { shadow: false }); });
  // bench
  fillR(c, '#2b231c', -100, 470, W + 200, 300); fillR(c, '#3b2f25', -100, 455, W + 200, 22);
  tray(c, 130, 480, 230, 120, '#2b201b', t); tray(c, 420, 480, 230, 120, '#2a2420', t * .7); tray(c, 710, 480, 230, 120, '#241f1c', t * .5);
  enlarger(c, 1080, 470, .9, o.enl || 0);
  if (o.phone !== false) rotaryPhone(c, 1030, 440, .7, o.lifted);
}
function lightTable(c, t, strips, o = {}) {
  fillR(c, '#0e0b09', -300, -300, W + 600, H + 600);
  fillR(c, '#e9ecef', 120, 70, 1040, 580, 6); glow(c, 640, 360, 700, 'rgba(255,255,255,.25)');
  strips.forEach((s, i) => filmStrip(c, 160, 110 + i * 150, 960, 120, s.f, s.o || {}));
}
function office(c, t, o = {}) {
  fillR(c, '#7a5f3e', -300, -300, W + 600, H + 600);
  blinds(c, 360, 60, 560, 330, t);
  glow(c, 640, 220, 520, 'rgba(255,190,100,.18)');
  fillR(c, '#5b4330', 0, 0, 120, H); fillR(c, '#4a3727', 1160, 0, 120, H);
  for (let i = 0; i < 5; i++) fillR(c, ['#8a3a2a', '#c49a3e', '#40575a', '#6f7451', '#5a3b2a'][i], 40 + i * 14, 140, 12, 80); // book spines
}
function deskTop(c, y) { fillR(c, '#5a3b26', -200, y, W + 400, H - y + 200); fillR(c, '#6b4a32', -200, y, W + 400, 16); }
function rustBox(c, x, y, s) { fillR(c, '#6e4b33', x - 90 * s, y - 60 * s, 180 * s, 60 * s, 4); fillR(c, '#7d5a3e', x - 94 * s, y - 70 * s, 188 * s, 16 * s, 4); for (let i = 0; i < 9; i++) circ(c, x - 80 * s + rnd(i) * 160 * s, y - 50 * s + rnd(i + 3) * 40 * s, 6 * s, 'rgba(150,80,30,.6)'); }
function stripes(c, k = 1) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .55 * k; for (let i = 0; i < 40; i++) fillR(c, '#3b2a1c', -200, i * 26 - 100 + i * 4, W + 400, 10); c.restore(); }
function library(c, t) {
  fillR(c, '#1f2a24', -300, -300, W + 600, H + 600);
  for (let s = 0; s < 4; s++) { fillR(c, '#2b3830', 0, 80 + s * 120, W, 12); for (let i = 0; i < 50; i++) fillR(c, ['#3f5246', '#56604a', '#4a4232', '#334038'][i % 4], i * 26, 30 + s * 120, 20, 50); }
  glow(c, 640, 330, 520, 'rgba(150,230,170,.12)');
}
function microReader(c, x, y, s, t, content) {
  fillR(c, '#3a3d36', x - 260 * s, y - 230 * s, 520 * s, 380 * s, 20 * s);
  fillR(c, '#0c120e', x - 230 * s, y - 205 * s, 460 * s, 300 * s, 6);
  c.save(); c.beginPath(); c.rect(x - 230 * s, y - 205 * s, 460 * s, 300 * s); c.clip(); content(); c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; fillR(c, '#a8e0b0', x - 230 * s, y - 205 * s, 460 * s, 300 * s); c.restore();
  glow(c, x, y - 55 * s, 300 * s, 'rgba(160,240,180,.15)');
  fillR(c, '#2b2e28', x - 300 * s, y + 150 * s, 600 * s, 40 * s, 8); circ(c, x + 220 * s, y + 120 * s, 22 * s, '#20231e'); ln(c, x + 220 * s, y + 120 * s, x + 220 * s + Math.cos(t * 3) * 18 * s, y + 120 * s + Math.sin(t * 3) * 18 * s, '#8a8f82', 4 * s);
}
function street(c, t, o = {}) {
  fillR(c, '#07080c', -300, -300, W + 600, H + 600); fillR(c, '#0d0f14', -300, 420, W + 600, 400);
  for (let i = 0; i < 6; i++) fillR(c, '#0f1218', 40 + i * 220, 120 + rnd(i) * 60, 160, 300);
  // tree
  ell(c, 820, 230, 180, 120, '#06070a'); fillR(c, '#06070a', 800, 230, 30, 220);
  // car
  const cx = o.carX ?? 760;
  fillR(c, '#16181e', cx - 170, 400, 340, 60, 20); poly(c, [[cx - 110, 400], [cx - 70, 350], [cx + 80, 350], [cx + 120, 400]], '#16181e');
  fillR(c, '#0a0b0e', cx - 60, 360, 60, 34); fillR(c, '#0a0b0e', cx + 10, 360, 60, 34);
  circ(c, cx - 100, 462, 26, '#050506'); circ(c, cx + 100, 462, 26, '#050506');
  if (o.cig) { circ(c, cx + 20, 378, 3, C.orange); glow(c, cx + 20, 378, 26 * o.cig, 'rgba(255,138,42,.7)'); }
  if (o.lights) { c.save(); c.globalAlpha = o.lights; c.globalCompositeOperation = 'lighter'; poly(c, [[cx - 170, 420], [cx - 170, 440], [-300, 720], [-300, 200]], 'rgba(240,235,210,.35)'); glow(c, cx - 170, 430, 90, 'rgba(255,250,230,.9)'); c.restore(); }
}

// ---------- the shots ----------
const SHOTS = [
// ===== Scene 1 =====
{ grow: 1.5, sc: 1, cam: 'Extreme Close-up → Slow Zoom Out', amb: { drip: .5, clock: .35, room: .2 },
  seq: [{ w: 1.6 }, { v: 'n1_1', m: 'a' }, { w: 2 }, { v: 'n1_2' }], tail: 1,
  draw(c, t, p, S) { // ripples of developer under the safelight
    cam(c, lerp(2.4, 1.8, ease(p)), 640, 380);
    fillR(c, '#2b201b', 0, 0, W, H); tray(c, 260, 220, 760, 330, '#2b201b', t);
    for (let i = 0; i < 6; i++) { const r = (t * 50 + i * 70) % 400; c.strokeStyle = `rgba(255,255,255,${.12 * (1 - r / 400)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(640, 385, r, r * .4, 0, 0, 7); c.stroke(); }
    safelight(c);
  } },
{ sc: 1, cam: 'Close-up: ที่คีบยกภาพขึ้นจากน้ำยา', amb: { drip: .4, clock: .35, room: .2 },
  seq: [{ a: 'sfx_tray', g: .7 }, { w: .6 }, { v: 'n1_3' }], tail: 1.2,
  draw(c, t, p, S) {
    cam(c, lerp(1.7, 1.25, ease(p)), 640, 360);
    fillR(c, '#2b201b', 0, 0, W, H); tray(c, 200, 330, 880, 330, '#2b201b', t);
    const lift = ease(seg(t, 0, 4));
    print(c, 3, 390, lerp(380, 150, lift), 500, 340, ease(seg(t, .5, 7)), lerp(-.02, .03, lift));
    tongs(c, 840, lerp(470, 240, lift), 1.6);
    safelight(c);
  } },
{ sc: 1, cam: 'Slow Zoom Out เผยห้องมืดทั้งห้อง', amb: { drip: .35, clock: .4, room: .2, drone: .15 },
  seq: [{ w: .5 }, { v: 'n1_4' }], tail: 1.4,
  draw(c, t, p) {
    cam(c, lerp(1.6, 1, ease(p)), 640, 420);
    darkroom(c, t, { prints: [[3, 300, 1], [1, 420, 1]] });
    backOf(c, 'anon', 560, 400, 1.15);
    safelight(c);
  } },
{ grow: 0, sc: 1, title: 1, cam: 'Title card', amb: { drone: .25 },
  seq: [{ w: 4.6 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#050403', 0, 0, W, H);
    const a = ease(seg(t, .4, 1.8)) * (1 - seg(t, 5, 6));
    c.globalAlpha = a; glow(c, 640, 320, 360, 'rgba(179,36,27,.35)');
    txt(c, 'ภาพถ่ายครอบครัว', 640, 290, 72, '#efe6d2', 'center', 600);
    txt(c, 'ที่หายไปหนึ่งคน', 640, 380, 72, '#efe6d2', 'center', 600);
    ln(c, 560, 446, 720, 446, C.red, 3); txt(c, '1 9 7 6', 640, 486, 26, '#b9ad98', 'center', 400, 'Chakra Petch');
    txt(c, 'เรื่องนี้เป็นเรื่องแต่ง', 640, 640, 15, '#6f665a');
    c.globalAlpha = 1;
  } },
// ===== Scene 2 =====
{ sc: 2, cam: 'Wide: ห้องทำงาน แสงเย็นลอดมู่ลี่', amb: { blinds: .5, clock: .2 },
  seq: [{ w: 1.2 }, { a: 'sfx_box', g: 1, m: 'box' }, { w: 2.4 }], tail: 0,
  draw(c, t, p, S) {
    cam(c, 1 + p * .04, 640, 360);
    office(c, t); deskTop(c, 520);
    bust(c, 'doc', 820, 300, .95, { blink: blink(t, 1), smile: 1 });
    backOf(c, 'anon', 330, 420, 1.2);
    const k = ease(seg(t, S.m.box - .7, S.m.box)); rustBox(c, lerp(900, 640, k), lerp(480, 560, k), 1);
    stripes(c, .6);
  } },
{ sc: 2, grow: 2, cam: 'Insert: เปิดฝากล่องเหล็ก กลักฟิล์มไหม้เกรียม', amb: { blinds: .4, clock: .2 },
  seq: [{ w: .6 }, { a: 'sfx_box', g: .45 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1.05, 1.2, ease(p)), 640, 420);
    blurLayer(c, 4, c2 => office(c2, t)); deskTop(c, 330);
    const k = ease(seg(p, .05, .4));
    fillR(c, '#6e4b33', 380, 400, 520, 230, 8); fillR(c, '#2a1d14', 400, 410, 480, 200, 4);
    for (let i = 0; i < 14; i++) circ(c, 400 + rnd(i) * 480, 420 + rnd(i + 5) * 190, 9, 'rgba(150,80,30,.5)');
    fillR(c, '#1c1612', 560, 430, 150, 150, 20); fillR(c, '#3d2a1a', 560, 470, 150, 60); fillR(c, '#0b0806', 600, 420, 70, 18, 4); // charred canister
    for (let i = 0; i < 5; i++) circ(c, 580 + rnd(i * 7) * 110, 450 + rnd(i * 3) * 110, 14, 'rgba(10,6,4,.7)');
    poly(c, [[380, 400], [900, 400], [900 - 30 * k, 400 - 260 * k], [380 + 30 * k, 400 - 260 * k]], '#7d5a3e'); // lid
    hand(c, lerp(980, 820, k), lerp(380, 180, k), 1.4, C.skinD, -.4);
    stripes(c, .7);
  } },
{ sc: 2, cam: 'Over-the-Shoulder จากด้านหลังอานนท์', amb: { blinds: .45, clock: .2 },
  seq: [{ w: .4 }, { v: 'd2_1', lip: 'doc' }], tail: .8,
  draw(c, t, p) {
    blurLayer(c, 3, c2 => { office(c2, t); });
    bust(c, 'doc', 760, 290, 1.25, { mouth: LIP.doc, blink: blink(t, 2), smile: .6 });
    stripes(c, .8); deskTop(c, 600); rustBox(c, 640, 640, 1.1);
    blurLayer(c, 0, () => {}); backOf(c, 'anon', 260, 470, 1.6);
  } },
{ sc: 2, cam: 'Medium: อานนท์ส่องกลักฟิล์ม (ฉากหลังเบลอ)', amb: { blinds: .45, clock: .2 },
  seq: [{ w: .3 }, { v: 'd2_2', lip: 'anon' }], tail: .6,
  draw(c, t, p) {
    blurLayer(c, 4, c2 => office(c2, t));
    bust(c, 'anon', 560, 300, 1.25, { mouth: LIP.anon, blink: blink(t), look: .4, brow: 3 });
    fillR(c, '#2b2622', 760, 330, 46, 70, 6); fillR(c, '#c98b3e', 806, 350, 50, 34); hand(c, 760, 390, 1, C.skinA, -1.2);
  } },
{ sc: 2, cam: 'Close-up: คุณหมอขยับแว่น รอยยิ้มจางลง', amb: { blinds: .45, clock: .2 },
  seq: [{ w: .3 }, { v: 'd2_3', lip: 'doc' }], tail: 1.6,
  draw(c, t, p) {
    cam(c, 1 + p * .06, 640, 330);
    blurLayer(c, 5, c2 => office(c2, t));
    bust(c, 'doc', 640, 300, 1.5, { mouth: LIP.doc, blink: blink(t, 3), smile: lerp(.8, 0, p), glare: t < 1.2 ? .5 : 0 });
    if (t < 1.4) hand(c, 700, 290, 1, C.skinD, -2.2);
    stripes(c, 1);
  } },
// ===== Scene 3 =====
{ sc: 2, grow: 1.5, cam: 'Wide: คุณหมอลุกเดินออกจากห้อง แสงเย็นค่อยๆ หรี่', amb: { blinds: .3, clock: .2 },
  seq: [{ a: 'sfx_steps', g: .3 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    office(c, t); deskTop(c, 520); rustBox(c, 640, 590, 1);
    c.globalAlpha = 1 - seg(p, .3, .7); body(c, 'doc', lerp(820, 1180, ease(seg(p, .05, .7))), 820, .62, { walk: t * 4, blink: blink(t, 1) }); c.globalAlpha = 1;
    backOf(c, 'anon', 330, 420, 1.2); stripes(c, .6);
    c.fillStyle = `rgba(10,6,4,${.55 * ease(p)})`; c.fillRect(-300, -300, W + 600, H + 600);
  } },
{ sc: 3, grow: 2, cam: 'Wide: กลางคืน อานนท์เปิดไฟแดงในห้องมืด 23:40', amb: { clock: .35, drip: .25 },
  seq: [{ w: .5 }, { a: 'sfx_switch', g: .8 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.06, p), 640, 380);
    darkroom(c, t, { hh: 23, mm: 40 });
    body(c, 'anon', 560, 780, .72, { blink: blink(t), look: -.3 });
    safelight(c);
    c.fillStyle = `rgba(0,0,0,${1 - ease(seg(t, .6, 2.2)) * .9})`; c.fillRect(-300, -300, W + 600, H + 600);
  } },
{ sc: 3, cam: 'High Angle: โต๊ะไฟ', amb: { drone: .25, clock: .25 },
  seq: [{ w: .6 }, { v: 'n3_1' }, { w: .4 }, { v: 'n3_2' }], tail: .6,
  draw(c, t, p) {
    cam(c, 1 + p * .1, 640, 360);
    lightTable(c, t, [{ f: [1, 3, 8, 5], o: { tapeAfter: [1] } }, { f: [6, 9, 7, 4], o: { burn: 7, tapeAfter: [0] } }, { f: [36] }]);
    magnifier(c, lerp(300, 920, ease(p)), 250 + Math.sin(t) * 40, 80);
  } },
{ sc: 3, grow: 1.5, cam: 'Macro: แว่นขยายไล่ตามรอยขีดข่วนบนแถบฟิล์ม', amb: { drone: .3, clock: .2 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    const x = lerp(240, 1040, ease(p)), y = 110 + 150 * Math.floor(p * 1.999) + 60;
    cam(c, 2.1, x, y);
    lightTable(c, t, [{ f: [1, 3, 8, 5], o: { tapeAfter: [1] } }, { f: [6, 9, 7, 4], o: { burn: 7, tapeAfter: [0] } }, { f: [36] }]);
    for (let i = 0; i < 8; i++) ln(c, 200 + i * 110, 120 + rnd(i) * 100, 240 + i * 110, 210 + rnd(i + 2) * 90, 'rgba(255,255,255,.55)', 1.2);
    magnifier(c, x + 40, y + 20, 70);
  } },
{ sc: 3, cam: 'Dutch Angle: ใบหน้าอานนท์ใต้แสงโต๊ะไฟ', amb: { drone: .3, clock: .2 },
  seq: [{ w: .5 }, { v: 'n3_3', m: 'v' }], tail: 1.4,
  draw(c, t, p, S) {
    if (t < S.m.v + 2.2) {
      cam(c, 1.1, 640, 360, -.1);
      fillR(c, '#0c0a08', -300, -300, W + 600, H + 600); glow(c, 640, 760, 700, 'rgba(235,240,245,.35)');
      bust(c, 'anon', 640, 330, 1.5, { blink: blink(t), brow: 6, look: .2 });
      c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 100, 0, 720); g.addColorStop(0, 'rgba(20,16,12,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); c.restore();
    } else { // macro: the cigarette burn on frame 7
      cam(c, lerp(1, 1.4, seg(t, S.m.v + 2.2, S.d)), 640, 360);
      fillR(c, '#e9ecef', 0, 0, W, H); negative(c, 7, 140, 120, 1000, 666); burnHole(c, 140 + 1000 * 530 / 720, 120 + 666 * 170 / 480, 50);
    }
  } },
// ===== Scene 4 =====
{ sc: 4, grow: 1.5, cam: 'Close-up: ที่คีบกดกระดาษอัดภาพลงถาด เขย่าน้ำยาเบาๆ', amb: { drip: .35, clock: .3 },
  seq: [{ w: .3 }, { a: 'sfx_tray', g: .7 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, 1.3, 640, 380, Math.sin(t * 1.6) * .015);
    fillR(c, '#2b201b', -300, -300, W + 600, H + 600); tray(c, 200, 180, 880, 440, '#2b201b', t);
    print(c, 1, 360, 240, 560, 370, 0, -.03);
    for (let i = 0; i < 4; i++) { const r = (t * 40 + i * 90) % 360; c.strokeStyle = `rgba(255,255,255,${.1 * (1 - r / 360)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(640, 420, r, r * .4, 0, 0, 7); c.stroke(); }
    tongs(c, 820, 330 + Math.sin(t * 1.6) * 10, 1.8);
    safelight(c);
  } },
{ grow: 1.5, sc: 4, cam: 'Top Shot: ภาพที่ 1 ค่อยๆ ปรากฏในถาด', amb: { drip: .35, clock: .3 },
  seq: [{ a: 'sfx_tray', g: .6 }, { w: .8 }, { v: 'n4_1' }], tail: .8,
  draw(c, t, p) {
    cam(c, 1 + p * .08, 640, 380);
    fillR(c, '#2b201b', 0, 0, W, H); tray(c, 200, 120, 880, 500, '#2b201b', t);
    print(c, 1, 330, 180, 620, 410, ease(seg(t, .3, 6)), -.03);
    safelight(c);
  } },
{ sc: 4, grow: 3, cam: 'Close-up: ไล่ดูทีละคน พ่อยกแก้ว แม่ยิ้ม ลูกสาวกอดตุ๊กตา ลูกชายหัวเราะ', amb: { drip: .3, clock: .3 },
  seq: [{ w: 4 }], tail: 0,
  draw(c, t, p) {
    const pts = [[443, 300], [587, 300], [738, 350], [861, 350]], f = p * 3.999, i = Math.floor(f), k = ease(seg(f - i, .55, 1));
    const a = pts[i], b = pts[Math.min(3, i + 1)];
    cam(c, 2.3, lerp(a[0], b[0], k), lerp(a[1], b[1], k));
    fillR(c, '#100c0a', -300, -300, W + 600, H + 600); print(c, 1, 160, 60, 960, 640, 1, 0);
    safelight(c, .8);
  } },
{ sc: 4, cam: 'Medium: อานนท์มองภาพที่ตากไว้ (ฉากหลังเบลอ)', amb: { drip: .3, clock: .3 },
  seq: [{ a: 'sfx_clip', g: .8 }, { w: .6 }, { v: 'n4_2' }], tail: .6,
  draw(c, t, p) {
    blurLayer(c, 4, c2 => { darkroom(c2, t, { prints: [[1, 500, 1]] }); });
    bust(c, 'anon', 420, 330, 1.3, { blink: blink(t), look: .6, brow: 2 });
    print(c, 1, 760, 150, 360, 250, 1, .02);
    safelight(c);
  } },
{ grow: 1.5, sc: 4, cam: 'Slow Push-in: ภาพที่ 1', amb: { drip: .25, clock: .35, drone: .12 },
  seq: [{ w: .4 }, { v: 'n4_3' }], tail: 2,
  draw(c, t, p) {
    cam(c, lerp(1.1, 1.5, ease(p)), 640, 330);
    fillR(c, '#100c0a', 0, 0, W, H); print(c, 1, 160, 60, 960, 640, 1, 0);
    safelight(c, .85);
  } },
// ===== Scene 5 =====
{ sc: 4, grow: 2, cam: 'Medium: อานนท์ยืนนิ่งใต้ไฟแดง', amb: { drip: .3, clock: .4 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.15, ease(p)), 600, 360);
    darkroom(c, t, { prints: [[1, 380, 1], [3, 480, 1]] });
    body(c, 'anon', 600, 800, .78, { blink: blink(t), look: -.1, brow: 2 });
    safelight(c);
  } },
{ sc: 5, grow: 2, cam: 'Wide: เปิดเครื่องขยาย ฉายเนกาทีฟภาพที่ 3 ลงกระดาษ', amb: { drone: .25, clock: .3 },
  seq: [{ w: .4 }, { a: 'sfx_switch', g: .8 }, { w: 1 }, { a: 'sfx_enlarger', g: .5 }, { w: 2.5 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.1, ease(p)), 640, 400);
    fillR(c, '#120e0b', -300, -300, W + 600, H + 600); fillR(c, '#2b231c', -300, 600, W + 600, 300);
    const on = t > .5 ? 1 : 0;
    fillR(c, '#2a2420', 170, 60, 40, 560); fillR(c, '#3a332b', 120, 600, 1040, 40, 4);
    fillR(c, '#2e2823', 380, 60, 520, 150, 20); fillR(c, '#1d1915', 560, 210, 160, 70, 8);
    if (on) { c.save(); c.globalAlpha = .18 + .04 * Math.sin(t * 9); poly(c, [[580, 280], [700, 280], [1000, 600], [280, 600]], '#fff3dc'); c.restore();
      c.save(); c.globalAlpha = ease(seg(t, .6, 3)); negative(c, 3, 340, 450, 600, 150); c.restore(); }
    fillR(c, '#efe8da', 330, 440, 620, 170, 2); if (on) { c.save(); c.globalAlpha = ease(seg(t, .6, 3)) * .9; negative(c, 3, 340, 450, 600, 150); c.restore(); }
    safelight(c, .7);
  } },
{ grow: 1, sc: 5, cam: 'Insert: แว่นขยายเลื่อนผ่านภาพที่ 3', amb: { drone: .3, clock: .3 },
  seq: [{ w: .5 }, { v: 'n5_1' }], tail: .6,
  draw(c, t, p) {
    fillR(c, '#0e0b09', 0, 0, W, H); glow(c, 640, 360, 600, 'rgba(255,255,255,.18)');
    print(c, 3, 160, 70, 960, 600, 1, 0);
    const mx = lerp(300, 640, ease(p)), my = lerp(520, 230, ease(p));
    c.save(); c.beginPath(); c.arc(mx, my, 110, 0, 7); c.clip(); c.translate(mx, my); c.scale(1.8, 1.8); c.translate(-mx, -my); print(c, 3, 160, 70, 960, 600, 1, 0, { shadow: false }); c.restore();
    magnifier(c, mx, my, 110);
  } },
{ sc: 5, grow: 2, cam: 'Insert: ภาพที่ 3 ทั้งใบ — เด็กสองคนเล่นหมากรุก → หน้าต่างบานเกล็ด', amb: { drone: .3, clock: .25 },
  seq: [{ w: 4 }], tail: 0,
  draw(c, t, p) {
    const k = ease(seg(p, .2, 1));
    cam(c, lerp(2, 1.6, k), lerp(640, 652, k), lerp(560, 260, k));
    fillR(c, '#100c0a', -300, -300, W + 600, H + 600); print(c, 3, 160, 60, 960, 640, 1, 0);
    safelight(c, .75);
  } },
{ grow: 2, sc: 5, cam: 'Extreme Close-up → Slow Push-in: ร่างหลังหน้าต่าง', amb: { drone: .35, wind: .3 },
  seq: [{ w: .4 }, { v: 'n5_2' }, { w: 1.2 }, { v: 'n5_3' }], tail: 1.8,
  draw(c, t, p) {
    cam(c, lerp(1, 1.5, ease(p)), 640, 300);
    fillR(c, '#0e0b09', 0, 0, W, H); photoCrop(c, 3, 200, 20, 340, 280, 240, 20, 800, 660);
    vignette(c, .7);
  } },
// ===== Scene 6 =====
{ sc: 5, grow: 1.5, cam: 'ECU: ใบหน้าเป็นเพียงวงรีจางๆ ค้างนิ่ง', amb: { drone: .4, wind: .35 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0a0806', 0, 0, W, H);
    const s = lerp(110, 70, ease(p)); photoCrop(c, 3, 370 - s / 2, 92 - s / 2, s, s, 340, 60, 600, 600);
    vignette(c, .85);
  } },
{ sc: 5, grow: 2, cam: 'Reaction: อานนท์ค่อยๆ หันไปมองหน้าต่างห้องตัวเอง', amb: { drone: .4, wind: .2 },
  seq: [{ w: .8 }, { a: 'sfx_breath', g: .45 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    blurLayer(c, 4, c2 => darkroom(c2, t, { prints: [[3, 520, 1]] }));
    const k = ease(seg(p, .2, .7));
    bust(c, 'anon', lerp(560, 520, k), 330, 1.3, { blink: blink(t), look: lerp(-.2, 1, k), brow: 3 });
    fillR(c, 'rgba(10,8,6,.6)', 1050, 0, 230, 380); for (let i = 0; i < 12; i++) fillR(c, '#1d1814', 1050, 10 + i * 30, 230, 18);
    safelight(c);
  } },
{ grow: 1, sc: 6, cam: 'Close-up: ภาพที่ 4 จานห้าใบ', amb: { drip: .3, clock: .35 },
  seq: [{ w: .6 }, { v: 'n6_1' }], tail: 1.4,
  draw(c, t, p) {
    cam(c, lerp(1, 1.25, ease(p)), 640, 420);
    fillR(c, '#100c0a', 0, 0, W, H); print(c, 4, 160, 60, 960, 640, 1, 0);
    const k = seg(t, .6, 3); [[160, 292], [270, 292], [380, 292], [470, 292], [580, 292]].forEach(([x, y], i) => { if (k * 5 > i) { c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(160 + 38 + x * 1.233, 60 + 26 + y * 1.233, 50, 18, 0, 0, 7); c.stroke(); } });
    safelight(c, .8);
  } },
{ sc: 6, grow: 2.5, cam: 'Close-up: นิ้วอานนท์นับจานทีละใบ แล้วนับคน', amb: { drip: .3, clock: .35 },
  seq: [{ w: 5 }], tail: 0,
  draw(c, t, p) {
    cam(c, 1.25, 640, 360);
    fillR(c, '#100c0a', -300, -300, W + 600, H + 600); print(c, 4, 160, 60, 960, 640, 1, 0);
    const X = x => 198 + x * 1.2267, Y = y => 98 + y * 1.1733;
    const plates = [160, 270, 380, 470, 580].map(x => [X(x), Y(292)]), heads = [[160, 180], [270, 180], [380, 210], [470, 210]].map(([x, y]) => [X(x), Y(y)]);
    const a = seg(p, .05, .5) * 5, b = seg(p, .55, .9) * 4;
    plates.forEach(([x, y], i) => { if (a > i) { txt(c, String(i + 1), x, y - 34, 30, '#ffe7b0', 'center', 600, 'Chakra Petch'); c.strokeStyle = 'rgba(255,231,176,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 46, 16, 0, 0, 7); c.stroke(); } });
    heads.forEach(([x, y], i) => { if (b > i) txt(c, String(i + 1), x, y - 60, 30, '#ff9a8a', 'center', 600, 'Chakra Petch'); });
    const cur = p < .52 ? plates[Math.min(4, Math.floor(a))] : heads[Math.min(3, Math.floor(b))];
    hand(c, cur[0] + 30, cur[1] + 60, 1.1, C.skinA, -2.2);
    if (p > .92) { fillR(c, 'rgba(0,0,0,.55)', 440, 600, 400, 60, 6); txt(c, 'จาน 5 ใบ · คน 4 คน', 640, 640, 32, '#efe6d2', 'center', 600); }
    safelight(c, .8);
  } },
{ sc: 6, grow: 1.5, cam: 'Wide: เช้าวันรุ่งขึ้น หน้าอาคารหอจดหมายเหตุ', amb: { room: .2, wind: .15 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.08, p), 640, 380);
    vgrad(c, -300, -300, W + 600, 800, '#cfd2c4', '#e9e1c8'); fillR(c, '#8a8a7a', -300, 560, W + 600, 300);
    fillR(c, '#bfb6a0', 240, 160, 800, 420); poly(c, [[210, 160], [1070, 160], [640, 60]], '#a89f88');
    for (let i = 0; i < 6; i++) fillR(c, '#d8cfb8', 290 + i * 135, 200, 40, 360);
    fillR(c, '#5a5446', 590, 420, 100, 140); for (let i = 0; i < 4; i++) fillR(c, '#a39b86', 220 - i * 20, 560 + i * 18, 840 + i * 40, 18);
    txt(c, 'หอจดหมายเหตุ', 640, 140, 28, '#5a5446', 'center', 600);
    body(c, 'anon', lerp(380, 600, ease(p)), 700, .42, { walk: t * 5 });
    c.globalAlpha = 1 - seg(p, .6, 1); fillR(c, 'rgba(0,0,0,.5)', 40, 40, 300, 56, 4); txt(c, 'เช้าวันรุ่งขึ้น', 190, 78, 30, '#f3ecdd', 'center', 600); c.globalAlpha = 1;
  } },
{ sc: 6, cam: 'Wide: หอจดหมายเหตุ เครื่องอ่านไมโครฟิล์ม', amb: { room: .25 },
  seq: [{ a: 'sfx_microfilm', g: .7 }, { w: .8 }, { v: 'n6_2' }], tail: .6,
  draw(c, t, p) {
    cam(c, 1 + p * .05, 640, 360);
    library(c, t);
    microReader(c, 760, 330, .9, t, () => { c.drawImage(photoCanvas('paper'), 760 - 207 - ((t * 40) % 200), 330 - 185, 600, 400); });
    blurLayer(c, 0, () => {}); backOf(c, 'anon', 330, 470, 1.4);
    c.save(); c.globalCompositeOperation = 'multiply'; fillR(c, '#b8d8bc', 0, 0, W, H); c.restore();
  } },
{ sc: 6, grow: 2, cam: 'Close-up: วงล้อไมโครฟิล์มหมุน หน้าข่าวเลื่อนผ่าน', amb: { room: .25 },
  seq: [{ a: 'sfx_microfilm', g: .6 }, { w: 4 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0c120e', 0, 0, W, H);
    const off = (1 - ease(p)) * 2400;
    c.save(); c.beginPath(); c.rect(140, 60, 1000, 600); c.clip();
    for (let i = -1; i < 5; i++) c.drawImage(photoCanvas('paper'), 140 - off + i * 1020, 60, 1000, 600);
    c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; fillR(c, '#a8e0b0', 0, 0, W, H); c.restore();
    circ(c, 1160, 620, 60, '#20231e'); ln(c, 1160, 620, 1160 + Math.cos(t * 6 * (1 - p)) * 50, 620 + Math.sin(t * 6 * (1 - p)) * 50, '#8a8f82', 8);
  } },
{ grow: 1, sc: 6, cam: 'Close-up: จอไมโครฟิล์ม ย่อหน้าสุดท้าย', amb: { room: .25, drone: .15 },
  seq: [{ a: 'sfx_paper', g: .5 }, { w: .4 }, { v: 'n6_3' }, { w: .6 }, { v: 'n6_4', m: 'doc' }], tail: 1.4,
  draw(c, t, p, S) {
    const k = ease(seg(t, 0, S.m.doc));
    cam(c, lerp(1, 1.8, k), 640, lerp(360, 600, k));
    fillR(c, '#0c120e', 0, 0, W, H); c.drawImage(photoCanvas('paper'), 100, 40, 1080, 720);
    if (t > S.m.doc) { c.strokeStyle = 'rgba(200,40,30,.8)'; c.lineWidth = 4; c.strokeRect(190, 685, 900, 52); }
    c.save(); c.globalCompositeOperation = 'multiply'; fillR(c, '#a8e0b0', 0, 0, W, H); c.restore();
  } },
// ===== Scene 7 =====
{ sc: 6, grow: 1.5, cam: 'Medium: อานนท์นั่งนิ่งหน้าจอ แสงเขียวซีด', amb: { room: .25, drone: .2 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.1, ease(p)), 640, 340);
    blurLayer(c, 5, c2 => library(c2, t));
    bust(c, 'anon', 640, 320, 1.35, { blink: blink(t, 2), brow: 5, look: .1 });
    glow(c, 640, 330, 380, 'rgba(160,240,180,.18)');
    c.save(); c.globalCompositeOperation = 'multiply'; fillR(c, '#b8d8bc', -300, -300, W + 600, H + 600); c.restore();
  } },
{ sc: 7, grow: 2, cam: 'Wide: กลางคืน อานนท์กลับมาที่โต๊ะไฟ', amb: { drone: .25, clock: .3 },
  seq: [{ a: 'sfx_steps', g: .25 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0c0a08', -300, -300, W + 600, H + 600);
    fillR(c, '#e9ecef', 360, 560, 560, 60, 4); glow(c, 640, 560, 420, 'rgba(235,240,245,.28)');
    fillR(c, '#2a2420', 380, 620, 20, 100); fillR(c, '#2a2420', 880, 620, 20, 100);
    const k = ease(seg(p, 0, .6));
    body(c, 'anon', lerp(-100, 640, k), 900, .82, { walk: k < 1 ? t * 5 : undefined, blink: blink(t), look: .1 });
    c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, 'rgba(10,8,6,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); c.restore();
  } },
{ grow: 1, sc: 7, cam: 'High Angle: โต๊ะไฟ รอยเทปกาว', amb: { drone: .3, clock: .3 },
  seq: [{ a: 'sfx_tape', g: .8 }, { w: .8 }, { v: 'n7_1' }, { w: .5 }, { v: 'n7_2' }], tail: .5,
  draw(c, t, p) {
    cam(c, lerp(1.2, 1.5, ease(p)), 640, 300);
    lightTable(c, t, [{ f: [3, 8, 5, 6], o: { nums: [3, 8, 5, 6], tapeAfter: [0, 1, 2] } }, { f: [9, 7], o: { nums: [9, 7], burn: 7, tapeAfter: [0] } }]);
  } },
{ grow: 1, sc: 7, cam: 'Macro: เลขขอบฟิล์ม → จดลงกระดาษ', amb: { drone: .3, clock: .3 },
  seq: [{ w: .4 }, { v: 'n7_3', m: 'v' }], tail: 1.4,
  draw(c, t, p, S) {
    fillR(c, '#d8d0bf', 0, 0, W, H); for (let i = 0; i < 14; i++) ln(c, 80, 120 + i * 40, 1200, 120 + i * 40, 'rgba(60,80,120,.25)', 2);
    const seq = ['3', '8', '5', '6', '9', '7'], k = seg(t, .4, S.d - 1.6);
    txt(c, 'ลำดับตามเลขขอบฟิล์ม', 640, 170, 34, '#3b2d22', 'center', 600);
    seq.forEach((s, i) => { if (k * 6 > i) txt(c, s + (i < 5 ? '  →' : ''), 230 + i * 150, 330, 76, '#1f2a44', 'center', 600, 'Chakra Petch'); });
    if (k > .99) { c.strokeStyle = '#8a2a20'; c.lineWidth = 4; c.beginPath(); c.ellipse(640, 330, 520, 80, 0, 0, 7); c.stroke(); }
    vignette(c, .45);
  } },
// ===== Scene 8 =====
{ sc: 7, grow: 1.5, cam: 'Dutch Angle: ใบหน้าอานนท์ มองเลขลำดับที่จดไว้', amb: { drone: .35 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, 1.1, 640, 360, .1);
    fillR(c, '#0c0a08', -300, -300, W + 600, H + 600); glow(c, 640, 760, 700, 'rgba(235,240,245,.35)');
    bust(c, 'anon', 640, 330, 1.5, { blink: blink(t, 3), brow: 4, look: -.3 });
    fillR(c, '#d8d0bf', 330, 560, 320, 200, 3); txt(c, '3 → 8 → 5 → 6 → 9 → 7', 490, 640, 28, '#1f2a44', 'center', 600, 'Chakra Petch');
    c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 100, 0, 720); g.addColorStop(0, 'rgba(20,16,12,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); c.restore();
  } },
{ sc: 8, grow: 2.5, cam: 'Static Wide: ภาพหกใบตากเรียงบนเชือกตามเลขขอบฟิล์ม', amb: { drip: .5, drone: .25 },
  seq: [{ w: .5 }, { a: 'sfx_clip', g: .6 }, { w: .9 }, { a: 'sfx_clip', g: .5 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.08, p), 640, 330);
    fillR(c, '#3a332b', -300, -300, W + 600, H + 600); for (let i = 0; i < 14; i++) fillR(c, i % 2 ? '#352e27' : '#3d362e', i * 100 - 50, -300, 100, 1400);
    ln(c, -50, 200, W + 50, 212, '#1c1814', 3);
    [3, 8, 5, 6, 9, 7].forEach((id, i) => { const x = 70 + i * 196; fillR(c, '#151210', x + 76, 196, 14, 20); print(c, id, x, 214, 170, 118, 1, (rnd(i) - .5) * .06); txt(c, String(id), x + 85, 360, 22, '#e8dcc0', 'center', 600, 'Chakra Petch'); });
    fillR(c, '#2b231c', -300, 520, W + 600, 400); tray(c, 420, 540, 440, 120, '#2b201b', t);
    safelight(c);
  } },
{ grow: 3, sc: 8, cam: 'Track: ภาพเรียงใหม่บนเชือกตาก 3 → 5 → 6', amb: { drip: .5, drone: .3 },
  seq: [{ w: .6 }, { v: 'n8_1' }, { w: .4 }, { v: 'n8_2' }, { w: .8 }, { v: 'n8_3' }], tail: 1,
  draw(c, t, p) {
    cam(c, 1.35, lerp(360, 1500, ease(p)), 320);
    fillR(c, '#3a332b', -400, -300, 3000, 1400); ln(c, -400, 140, 2400, 150, '#1c1814', 3);
    [[3, 180], [5, 760], [6, 1340]].forEach(([id, x]) => { fillR(c, '#151210', x + 160, 132, 22, 30); print(c, id, x, 160, 400, 270, 1, (rnd(x) - .5) * .05); txt(c, 'ภาพที่ ' + id, x + 200, 470, 26, '#e8dcc0', 'center', 600); });
    safelight(c);
  } },
// ===== Scene 9 =====
{ sc: 8, grow: 2, cam: 'ECU: ภาพที่ 5 — ร่างนั้นยืนที่ระเบียงหน้าบ้าน', amb: { drip: .4, drone: .35 },
  seq: [{ w: 3.5 }], tail: 0,
  draw(c, t, p) {
    const k = ease(p); cam(c, lerp(1.1, 2.3, k), lerp(640, 885, k), lerp(360, 330, k));
    fillR(c, '#100c0a', -300, -300, W + 600, H + 600); print(c, 5, 160, 60, 960, 640, 1, 0);
    safelight(c, .75);
  } },
{ sc: 8, grow: 2, cam: 'ECU: ภาพที่ 6 — มือผอมเกาะขอบประตูหลังบ้าน', amb: { drip: .4, drone: .4 },
  seq: [{ w: 3.5 }], tail: 0,
  draw(c, t, p) {
    const k = ease(p); cam(c, lerp(1.1, 2.7, k), lerp(640, 905, k), lerp(360, 320, k));
    fillR(c, '#100c0a', -300, -300, W + 600, H + 600); print(c, 6, 160, 60, 960, 640, 1, 0);
    safelight(c, .75);
  } },
{ sc: 8, grow: 1.5, cam: 'Medium: อานนท์ถอยมามองทั้งแถว', amb: { drip: .4, drone: .35 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1.15, 1, ease(p)), 640, 360);
    fillR(c, '#3a332b', -300, -300, W + 600, H + 600); ln(c, -50, 160, W + 50, 170, '#1c1814', 3);
    [3, 5, 6].forEach((id, i) => { const x = 190 + i * 330; fillR(c, '#151210', x + 100, 156, 14, 20); print(c, id, x, 174, 220, 150, 1, (rnd(i + 4) - .5) * .05); });
    safelight(c); backOf(c, 'anon', 640, 560, 1.5);
  } },
{ sc: 9, grow: 1.5, cam: 'Medium: อานนท์หนีบภาพที่ 8 ขึ้นเชือก', amb: { drip: .25, clock: .4, drone: .15 },
  seq: [{ w: 1.6 }, { a: 'sfx_clip', g: .8 }, { w: 2.5 }], tail: 0,
  draw(c, t, p) {
    blurLayer(c, 3, c2 => darkroom(c2, t, { prints: [[3, 200, 1], [5, 320, 1], [6, 440, 1]] }));
    const k = ease(seg(t, 0, 1.6)); print(c, 8, 480, lerp(520, 200, k), 320, 220, 1, lerp(.08, 0, k));
    ln(c, -50, 190, W + 50, 200, '#1c1814', 3); fillR(c, '#151210', 630, 186, 18, 26);
    hand(c, 600, lerp(600, 260, k), 1.2, C.skinA, -1.6);
    safelight(c);
  } },
{ grow: 2.5, sc: 9, cam: 'Close-up ภาพที่ 8 → Zoom เข้ากระจก', amb: { drip: .2, clock: .4, drone: .2 },
  seq: [{ w: 1 }, { amb: 'clock', g: 0, f: .05, m: 'stop' }, { w: 2 }, { v: 'n9_1' }], tail: .4,
  draw(c, t, p) {
    const k = ease(seg(p, .15, 1));
    cam(c, lerp(1, 2.3, k), lerp(640, 670, k), lerp(360, 280, k));
    fillR(c, '#100c0a', 0, 0, W, H); print(c, 8, 160, 60, 960, 640, 1, 0);
    safelight(c, .75);
  } },
{ grow: 1, sc: 9, cam: 'Insert: กระเป๋าหนังสีดำบนเก้าอี้', amb: { drone: .25 },
  seq: [{ w: .3 }, { v: 'n9_2' }], tail: .6,
  draw(c, t, p) {
    cam(c, lerp(1, 1.15, p), 640, 360);
    fillR(c, '#100c0a', 0, 0, W, H); photoCrop(c, 8, 560, 220, 130, 170, 360, 40, 500, 650);
    safelight(c, .7);
  } },
{ sc: 9, grow: 1.5, cam: 'Insert: แขนเสื้อเชิ้ตสีขาวของคนถือกล้องในเงากระจก', amb: { drone: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0a0806', 0, 0, W, H);
    const s = lerp(300, 190, ease(p)); photoCrop(c, 8, 480 - s / 2, 236 - s * .35, s, s * .7, 200, 40, 880, 616);
    safelight(c, .6); vignette(c, .7);
  } },
{ grow: 1, sc: 9, cam: 'ECU: ปลายโถง → Reaction: อานนท์ถอยครึ่งก้าว', amb: { drone: .35 },
  seq: [{ w: .3 }, { v: 'n9_3', m: 'v' }], tail: 1.2,
  draw(c, t, p, S) {
    if (t < S.m.v + 3.6) { cam(c, lerp(1, 1.35, ease(seg(t, 0, S.m.v + 3.6))), 640, 360); fillR(c, '#0a0806', 0, 0, W, H); photoCrop(c, 8, 380, 110, 120, 140, 400, 20, 480, 680); vignette(c, .8); }
    else { const k = ease(seg(t, S.m.v + 3.6, S.m.v + 4.6)); blurLayer(c, 4, c2 => darkroom(c2, t, { prints: [[8, 560, 1]] })); bust(c, 'anon', lerp(640, 600, k), lerp(330, 345, k), lerp(1.45, 1.35, k), { blink: 1, wide: 1, brow: -6, mouth: .15 }); }
    safelight(c, .85);
  } },
// ===== Scene 10 =====
{ sc: 9, grow: 1.5, cam: 'Insert: นาฬิกาบนผนัง เข็มวินาทีค้างนิ่ง', amb: { drone: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.1, p), 640, 360);
    fillR(c, '#3a332b', -300, -300, W + 600, H + 600); clockFace(c, 640, 360, 230, 1, 14, 37);
    safelight(c); vignette(c, .7);
  } },
{ sc: 10, grow: 1.5, cam: 'Insert: นาฬิกา 02:06 → 02:07', amb: { clock: .45, room: .2 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p, S) {
    cam(c, 1.05, 640, 360);
    fillR(c, '#3a332b', -300, -300, W + 600, H + 600); clockFace(c, 640, 360, 230, 2, p < .85 ? 6 : 7, Math.floor(lerp(30, 60, p)) % 60);
    safelight(c); vignette(c, .7);
  } },
{ grow: 0, sc: 10, cam: 'Wide: ห้องมืด 02:07 โทรศัพท์ดัง', amb: { room: .2, drone: .15 },
  seq: [{ w: 1 }, { a: 'sfx_phone', g: .9, m: 'ring' }, { w: 4.2 }], tail: 0,
  draw(c, t, p, S) {
    darkroom(c, t, { hh: 2, mm: 7, prints: [[3, 200], [5, 320], [6, 440], [8, 560]] });
    const ring = t > S.m.ring && t < S.m.ring + 4 && Math.sin(t * 40) > 0;
    if (ring) { c.save(); c.translate(1030, 400); c.rotate(Math.sin(t * 60) * .05); c.translate(-1030, -400); rotaryPhone(c, 1030, 440, .7); c.restore(); }
    body(c, 'anon', 560, 760, .7, { blink: blink(t), look: .8 });
    safelight(c);
  } },
{ sc: 10, grow: 1.5, cam: 'Silhouette: รถเก๋งเก่าจอดดับไฟ ปลายบุหรี่สีส้มสว่างวูบ', amb: { room: .1, drone: .2 },
  seq: [{ w: .6 }, { a: 'sfx_breath', g: .35 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#050506', 0, 0, W, H); fillR(c, '#0b0c10', 0, 0, W, 300); fillR(c, '#020203', 0, 460, W, 300);
    docProfile(c, 560, 300, 1.6, .4 + .6 * Math.max(0, Math.sin(p * Math.PI)), t); ln(c, 900, 150, 1280, 150, '#111', 18);
  } },
{ sc: 10, cam: 'Close-up: อานนท์ถือหูโทรศัพท์ / ตัดสลับคุณหมอในรถ', amb: { room: .15, drone: .2 },
  seq: [{ w: .3 }, { v: 'd10_1', fx: 'phone', lip: 'doc', m: 'a' }, { w: .3 }, { v: 'd10_2', lip: 'anon', m: 'b' }, { w: .3 }, { v: 'd10_3', fx: 'phone', lip: 'doc', m: 'c' }, { w: .5 }, { v: 'd10_4', fx: 'phone', lip: 'doc', m: 'd' }, { w: .5 }, { v: 'd10_5', lip: 'anon', m: 'e' }, { w: .2 }, { a: 'sfx_hangup', g: .8, fx: 'phone' }, { w: 3.5 }], tail: 0,
  draw(c, t, p, S) {
    const docOn = (t > S.m.a && t < S.m.b) || (t > S.m.c && t < S.m.e - .2);
    if (docOn) { // silhouette in a dark car; only the cigarette is coloured
      fillR(c, '#050506', 0, 0, W, H); fillR(c, '#0b0c10', 0, 0, W, 300); fillR(c, '#020203', 0, 460, W, 300);
      docProfile(c, 560, 300, 1.6, 1, t); ln(c, 900, 150, 1280, 150, '#111', 18);
    } else {
      blurLayer(c, 4, c2 => darkroom(c2, t, { hh: 2, mm: 7, lifted: 1 }));
      bust(c, 'anon', 640, 330, 1.4, { mouth: LIP.anon, blink: blink(t), look: -.3, brow: t > S.m.e ? -4 : 3, sweat: t > S.m.c });
      fillR(c, '#e3d8c0', 520, 300, 46, 130, 18); hand(c, 520, 420, 1.1, C.skinA, -1.3);
      safelight(c);
    }
  } },
// ===== Scene 11 =====
{ sc: 10, grow: 2, cam: 'Close-up: อานนท์ค่อยๆ วางหูโทรศัพท์ จ้องเครื่อง', amb: { room: .15, drone: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    blurLayer(c, 4, c2 => darkroom(c2, t, { hh: 2, mm: 9 }));
    const k = ease(seg(p, .05, .45));
    bust(c, 'anon', 560, 330, 1.35, { blink: blink(t), look: .7, brow: -3, sweat: 1 });
    fillR(c, '#e3d8c0', lerp(440, 900, k), lerp(300, 520, k), 46, 130, 18); hand(c, lerp(440, 900, k), lerp(420, 640, k), 1.1, C.skinA, -1.3);
    rotaryPhone(c, 980, 640, 1.2, k < 1);
    safelight(c);
  } },
{ sc: 11, grow: 2, cam: 'Medium: อานนท์เดินไปที่หน้าต่างห้องมืด', amb: { room: .15, drone: .25 },
  seq: [{ a: 'sfx_steps', g: .3 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, 1, 640, 360);
    darkroom(c, t, { hh: 2, mm: 9, prints: [[3, 200, 1], [5, 320, 1], [6, 440, 1], [8, 560, 1]] });
    const k = ease(seg(p, 0, .7)); body(c, 'anon', lerp(520, 960, k), 770, .7, { walk: k < 1 ? t * 5 : undefined, blink: blink(t), look: 1 });
    safelight(c);
  } },
{ sc: 11, grow: 1, cam: 'Close-up: มืออานนท์แง้มม่าน', amb: { room: .15, wind: .15, drone: .25 },
  seq: [{ w: .4 }, { a: 'sfx_curtain', g: .8 }, { w: 2.5 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#150f0c', 0, 0, W, H); const k = ease(seg(t, .4, 2));
    fillR(c, '#020203', 600 - 120 * k, 0, 240 * k, H);
    for (let i = 0; i < 9; i++) fillR(c, '#1f1712', (i * 150 - (i < 4 ? 120 : -120) * k), 0, 60, H);
    hand(c, 600 - 120 * k, 380, 1.6, C.skinA, Math.PI / 2);
    safelight(c, .6);
  } },
{ sc: 11, cam: 'POV: แง้มม่าน มองถนนหน้าบ้าน', amb: { wind: .25, room: .1 },
  seq: [{ w: 1.2, m: 'cig' }, { a: 'sfx_engine', g: .45, m: 'eng' }, { w: .6 }, { v: 'n11_1' }, { a: 'sfx_gravel', g: .7, m: 'go' }, { w: 2.6 }], tail: 0,
  draw(c, t, p, S) {
    const go = seg(t, S.m.go, S.m.go + 3);
    street(c, t, { cig: t < S.m.eng ? seg(t, .2, 1) : 0, lights: t > S.m.eng ? Math.min(1, (t - S.m.eng) * 3) : 0, carX: lerp(760, -400, ease(go)) });
    fillR(c, '#150f0c', 0, 0, 260, H); fillR(c, '#150f0c', 1020, 0, 260, H); // curtain edges
    hand(c, 1080, 360, 1.2, C.skinA, Math.PI);
  } },
{ sc: 11, grow: 1.5, cam: 'Long Shot: ถนนว่าง ใต้ต้นไม้เหลือแต่รอยล้อ', amb: { wind: .35, drone: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.12, ease(p)), 760, 420);
    street(c, t, { carX: -900 });
    ln(c, 600, 470, 940, 470, 'rgba(60,60,70,.6)', 4); ln(c, 600, 500, 940, 500, 'rgba(60,60,70,.6)', 4);
    fillR(c, '#150f0c', 0, 0, 260, H); fillR(c, '#150f0c', 1020, 0, 260, H);
  } },
{ sc: 11, grow: 1, cam: 'Close-up: มืออานนท์ดึงม่านปิด', amb: { room: .15, drone: .3 },
  seq: [{ w: .3 }, { a: 'sfx_curtain', g: .7 }, { w: 2.5 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#150f0c', 0, 0, W, H); const k = 1 - ease(seg(t, .3, 1.8));
    fillR(c, '#020203', 600 - 120 * k, 0, 240 * k, H);
    for (let i = 0; i < 9; i++) fillR(c, '#1f1712', (i * 150 - (i < 4 ? 120 : -120) * k), 0, 60, H);
    hand(c, 600 - 120 * k, 380, 1.6, C.skinA, Math.PI / 2);
    safelight(c, .6);
  } },
{ grow: 1.5, sc: 11, cam: 'Close-up: รอยไหม้ช่องที่ 7 บนโต๊ะไฟ', amb: { drone: .35, clock: .3 },
  seq: [{ w: .4 }, { v: 'n11_2' }, { w: .6 }, { v: 'n11_3' }], tail: 1.2,
  draw(c, t, p) {
    cam(c, lerp(1.5, 2.3, ease(p)), 421, 170);
    lightTable(c, t, [{ f: [9, 7, 4], o: { burn: 7 } }, { f: [1, 3] }]);
  } },
// ===== Scene 12 =====
{ sc: 12, grow: 2.5, cam: 'Wide: อัดขยายภาพที่ 7 ซ้ำ ใช้มือบังแสง (dodge & burn)', amb: { drone: .3, room: .15 },
  seq: [{ w: .3 }, { a: 'sfx_switch', g: .7 }, { w: .8 }, { a: 'sfx_breath', g: .5 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.08, p), 640, 400);
    fillR(c, '#120e0b', -300, -300, W + 600, H + 600); fillR(c, '#2b231c', -300, 600, W + 600, 300);
    fillR(c, '#2a2420', 170, 60, 40, 560); fillR(c, '#3a332b', 120, 600, 1040, 40, 4);
    fillR(c, '#2e2823', 380, 60, 520, 150, 20); fillR(c, '#1d1915', 560, 210, 160, 70, 8);
    c.save(); c.globalAlpha = .2; poly(c, [[580, 280], [700, 280], [1000, 600], [280, 600]], '#fff3dc'); c.restore();
    fillR(c, '#efe8da', 330, 440, 620, 170, 2); c.save(); c.globalAlpha = .85; negative(c, 7, 340, 450, 600, 150); c.restore();
    const hx = 640 + Math.sin(t * 2.2) * 120, hy = 380 + Math.cos(t * 1.7) * 30;
    c.save(); c.globalAlpha = .55; ell(c, hx + 60, 520, 90, 40, '#000'); c.restore(); hand(c, hx, hy, 1.4, C.skinA, -.3);
    safelight(c, .7);
  } },
{ sc: 12, grow: 2, cam: 'Insert: ภาพทดลองหลายแผ่น ค่อยๆ ชัดขึ้นทีละใบ', amb: { drone: .3, drip: .25 },
  seq: [{ w: .5 }, { a: 'sfx_tray', g: .4 }, { w: 4 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.12, ease(p)), 640, 360);
    fillR(c, '#2b231c', -300, -300, W + 600, H + 600);
    [.25, .45, .7, 1].forEach((d, i) => { if (p * 4.2 > i) print(c, 7, 110 + i * 270, 220 + (i % 2) * 30, 250, 170, d, (rnd(i) - .5) * .1); });
    safelight(c);
  } },
{ grow: 1, sc: 12, cam: 'Macro → Split Screen: กระจกหน้าต่าง | กระจกกรอบรูป', amb: { drone: .3, room: .15 },
  seq: [{ a: 'sfx_enlarger', g: .7 }, { w: .8 }, { v: 'n12_1' }, { w: .6 }, { v: 'n12_2', m: 'split' }], tail: .6,
  draw(c, t, p, S) {
    fillR(c, '#0c0a08', 0, 0, W, H);
    if (t < S.m.split) { cam(c, lerp(1, 1.15, ease(p)), 640, 360); photoCrop(c, 7, 380, 40, 300, 260, 240, 20, 800, 690); enlarger(c, 120, 720, .8, (Math.sin(t * 3) > 0) ? 1 : .2); }
    else { photoCrop(c, 7, 420, 60, 220, 220, 40, 60, 580, 580); photoCrop(c, 7, 110, 90, 180, 220, 660, 60, 580, 580); ln(c, 640, 40, 640, 680, '#e8dcc0', 4); txt(c, 'กระจกหน้าต่าง', 330, 680, 22, '#e8dcc0'); txt(c, 'กระจกกรอบรูป', 950, 680, 22, '#e8dcc0'); }
    safelight(c, .6);
  } },
{ grow: 2, sc: 12, cam: 'Slow Zoom In: เงาสะท้อนจิ๋วในกระจกกรอบรูป', amb: { drone: .4 },
  seq: [{ w: .6 }, { v: 'n12_3' }], tail: 1.6,
  draw(c, t, p) {
    const k = ease(p); fillR(c, '#0c0a08', 0, 0, W, H);
    const sw = lerp(180, 34, k), sh = sw * 1.1, cx = lerp(200, 246, k), cy = lerp(200, 160, k);
    photoCrop(c, 7, cx - sw / 2, cy - sh / 2, sw, sh, 340, 20, 600, 660);
    safelight(c, .5); vignette(c, .7);
  } },
// ===== Scene 13 =====
{ sc: 12, grow: 1.5, cam: 'Close-up: อานนท์จ้องภาพ ลมหายใจช้าลง', amb: { drone: .35 },
  seq: [{ a: 'sfx_breath', g: .4 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1.2, 1.35, ease(p)), 640, 330);
    blurLayer(c, 5, c2 => darkroom(c2, t, { prints: [[7, 560, 1]] }));
    bust(c, 'anon', 640, 320, 1.4, { blink: blink(t, 1), wide: 1, brow: -2, look: 0 });
    safelight(c);
  } },
{ grow: 1, sc: 13, cam: 'Close-up: ภาพที่ 9 ในถาดน้ำยา', amb: { drip: .3 },
  seq: [{ a: 'sfx_tray', g: .5 }, { w: 1.2 }, { kill: 1 }, { a: 'sfx_heart', g: .9 }, { w: 4.6 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1.1, 1.6, ease(p)), 640, 330);
    fillR(c, '#2b201b', 0, 0, W, H); tray(c, 160, 80, 960, 560, '#2b201b', t);
    print(c, 9, 300, 120, 680, 460, ease(seg(t, .2, 5)), .01);
    safelight(c);
  } },
{ sc: 13, grow: 2, noMus: 1, cam: 'ECU: ใบหน้าเด็กหนุ่ม ตาเบิกกว้าง แผลเป็นเฉียงผ่านคิ้วซ้าย', amb: {},
  seq: [{ w: 3.5 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0a0806', 0, 0, W, H); const k = ease(p);
    const s = lerp(300, 110, k), cx = lerp(360, 329, k), cy = lerp(220, 173, k);
    photoCrop(c, 9, cx - s / 2, cy - s * .35, s, s * .7, 220, 60, 840, 588);
    safelight(c, .55); vignette(c, .7);
  } },
{ sc: 13, cam: 'Match Cut: ภาพพ่อบนผนัง แผลเป็นเดียวกัน', amb: { drone: .25 },
  seq: [{ w: .8 }, { v: 'n13_1' }, { w: .6 }, { v: 'n13_2' }], tail: .6,
  draw(c, t, p) {
    cam(c, lerp(1.25, 1.05, ease(p)), 640, 360);
    fillR(c, '#3a332b', 0, 0, W, H); fillR(c, '#2a211a', 300, 80, 680, 520, 4); c.drawImage(photoCanvas('father'), 320, 100, 640, 480);
    if (t < 1.2) { c.globalAlpha = 1 - seg(t, .2, 1.2); print(c, 9, 300, 80, 680, 520, 1, 0, { shadow: false }); c.globalAlpha = 1; }
    safelight(c, .7);
  } },
{ sc: 13, grow: 2, cam: 'Split: แผลเป็นสองภาพ — เด็กหนุ่มปี 1976 | พ่อของอานนท์', amb: { drone: .25 },
  seq: [{ w: 4 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0c0a08', 0, 0, W, H); const a = ease(seg(p, 0, .3)), b = ease(seg(p, .25, .55));
    c.globalAlpha = a; photoCrop(c, 9, 270, 110, 180, 150, 40, 80, 580, 484); c.globalAlpha = b; photoCrop(c, 'father', 290, 180, 140, 117, 660, 80, 580, 484); c.globalAlpha = 1;
    ln(c, 640, 60, 640, 600, '#e8dcc0', 4);
    if (p > .6) { c.globalAlpha = seg(p, .6, .8); c.strokeStyle = 'rgba(220,60,40,.9)'; c.lineWidth = 4; c.beginPath(); c.ellipse(40 + (329 - 270) * 580 / 180, 80 + (173 - 110) * 484 / 150, 60, 50, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(660 + (339 - 290) * 580 / 140, 80 + (227 - 180) * 484 / 117, 60, 50, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    txt(c, 'ภาพที่ 9 · ปี 1976', 330, 640, 24, '#e8dcc0'); txt(c, 'พ่อ · ร้านศรีสวัสดิ์ภาพสี', 950, 640, 24, '#e8dcc0');
    safelight(c, .45);
  } },
{ grow: 1.5, sc: 13, cam: 'Medium: อานนท์ (ฉากหลังเบลอ)', amb: { drone: .3, wind: .15 },
  seq: [{ w: .5 }, { v: 'n13_3' }], tail: 1.6,
  draw(c, t, p) {
    blurLayer(c, 5, c2 => darkroom(c2, t, { prints: [[9, 520, 1], [8, 400, 1]] }));
    bust(c, 'anon', 640, 320, 1.4, { blink: blink(t, 2), sad: 1, look: -.2, tear: seg(t, 3, 8) });
    safelight(c);
  } },
// ===== Scene 14 =====
{ grow: 0.5, sc: 14, cam: 'ประตูเปิด: คุณหมอยืนในกรอบประตู', amb: { drone: .3 },
  seq: [{ a: 'sfx_door', g: .9 }, { w: 2.6 }, { a: 'sfx_match', g: 1, m: 'match' }, { w: 2.6 }], tail: 0,
  draw(c, t, p, S) {
    fillR(c, '#1a1512', 0, 0, W, H); const o = ease(seg(t, 0, 2));
    fillR(c, '#0a0807', 470, 60, 340, 640); body(c, 'doc', 640, 760, .82, { blink: blink(t), glare: .9, glareCol: '#ff3b2a', armR: t > S.m.match ? [60, -470] : undefined });
    poly(c, [[470, 60], [470 + 340 * (1 - o), 60 + 30 * o], [470 + 340 * (1 - o), 700 - 30 * o], [470, 700]], '#4a3a2c');
    safelight(c);
    if (t > S.m.match) { circ(c, 700, 390, 6, C.orange); glow(c, 700, 390, 90 * (t < S.m.match + .6 ? 1.6 : 1), 'rgba(255,138,42,.6)'); }
  } },
{ sc: 14, grow: 2, cam: 'Close-up: บุหรี่ติดไฟห่างชั้นวางขวดน้ำยาและม้วนฟิล์มไม่ถึงศอก', amb: { drone: .35 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1, 1.12, ease(p)), 640, 360);
    fillR(c, '#1a1512', -300, -300, W + 600, H + 600);
    for (let r = 0; r < 3; r++) { fillR(c, '#3b2f25', 60, 180 + r * 170, 620, 16); for (let i = 0; i < 6; i++) { const x = 90 + i * 98; if ((i + r) % 3 === 2) { fillR(c, '#2a2420', x, 110 + r * 170, 70, 70, 30); fillR(c, '#c98b3e', x + 8, 130 + r * 170, 54, 14); } else { fillR(c, '#4a3a2c', x + 10, 80 + r * 170, 50, 100, 8); fillR(c, '#5e4a38', x + 22, 60 + r * 170, 26, 24, 4); fillR(c, '#d8cdb5', x + 14, 120 + r * 170, 42, 30); } } }
    hand(c, 880, 420, 1.6, C.skinD, Math.PI * .9); fillR(c, LOOK.doc.suit, 920, 380, 400, 90, 20);
    cig(c, 760, 400, 1.6, t); glow(c, 760, 400, 220, 'rgba(255,138,42,.15)');
    for (let i = 0; i < 6; i++) { const y = 380 - ((t * 30 + i * 40) % 260); c.globalAlpha = .25 * (1 - (380 - y) / 260); circ(c, 838 + Math.sin(y * .05 + i) * 16, y, 14 + (380 - y) * .06, '#cfc8bc'); } c.globalAlpha = 1;
    safelight(c);
  } },
{ sc: 14, cam: 'Reverse OTS: จากด้านหลังคุณหมอ มองไปที่อานนท์', amb: { drone: .3 },
  seq: [{ w: .3 }, { v: 'd14_1', lip: 'doc' }, { w: .5 }, { v: 'd14_2', lip: 'anon', m: 'a' }], tail: .6,
  draw(c, t, p, S) {
    const anonTalk = t > S.m.a;
    blurLayer(c, 3, c2 => darkroom(c2, t, { prints: [[9, 760, 1]] }));
    bust(c, 'anon', 700, 320, 1.15, { mouth: LIP.anon, blink: blink(t), brow: anonTalk ? 8 : 2, sad: anonTalk ? .6 : 0 });
    print(c, 9, 960, 170, 180, 126, 1, .03);
    safelight(c);
    backOf(c, 'doc', 290, 450, 1.6);
    if (LIP.doc > .1) glow(c, 160, 420, 30, 'rgba(255,138,42,.3)');
  } },
{ sc: 14, cam: 'Close-up: คุณหมอพ่นควัน แว่นสะท้อนไฟแดง', amb: { drone: .35 },
  seq: [{ w: .3 }, { v: 'd14_3', lip: 'doc' }, { w: .5 }, { v: 'd14_4', lip: 'doc' }], tail: .4,
  draw(c, t, p) {
    cam(c, 1 + p * .06, 640, 330);
    blurLayer(c, 5, c2 => { fillR(c2, '#1a1512', 0, 0, W, H); fillR(c2, '#0a0807', 470, 0, 340, H); });
    bust(c, 'doc', 640, 300, 1.45, { mouth: LIP.doc, blink: blink(t, 4), smile: .4, glare: .55, glareCol: '#ff3b2a' });
    safelight(c);
    cig(c, 760, 430, 1.2, t);
  } },
{ sc: 14, cam: 'Two Shot: "พ่อผมตายเพราะรถชน" / "คืนนั้นผมเป็นแพทย์เวรครับ"', amb: { drone: .35 },
  seq: [{ w: .3 }, { v: 'd14_5', lip: 'anon' }, { w: 1.2 }, { v: 'd14_6', lip: 'doc', m: 'k' }, { w: 1.6 }], tail: 0,
  draw(c, t, p, S) {
    fillR(c, '#1a1512', 0, 0, W, H); fillR(c, '#2b231c', 0, 520, W, 300); glow(c, 900, 520, 300, 'rgba(255,255,255,.08)');
    bust(c, 'anon', 380, 300, 1.15, { mouth: LIP.anon, blink: blink(t), sad: 1, brow: 6, wide: t > S.m.k });
    bust(c, 'doc', 900, 300, 1.15, { mouth: LIP.doc, blink: blink(t, 5), look: -.6, glare: .5, glareCol: '#ff3b2a' });
    safelight(c);
    cig(c, 1010, 430, 1, t);
  } },
{ grow: 2, sc: 14, cam: 'บุหรี่บนขอบโต๊ะไฟ คุณหมอเดินออกไป', amb: { drone: .3 },
  seq: [{ a: 'sfx_steps', g: .25 }, { w: 1.2 }, { v: 'd14_7', fx: 'far' }], tail: 2,
  draw(c, t, p) {
    cam(c, 1.2, 640, 400);
    fillR(c, '#0e0b09', 0, 0, W, H); fillR(c, '#e9ecef', 100, 300, 1100, 420, 6); glow(c, 640, 500, 600, 'rgba(255,255,255,.2)');
    filmStrip(c, 160, 380, 960, 120, [3, 5, 6, 8, 9], {});
    fillR(c, '#6b4a32', 100, 280, 1100, 24); cig(c, 640, 290, 1.3, t);
    c.globalAlpha = 1 - seg(t, 0, 2.5); body(c, 'doc', 1000 + t * 60, 900, .5, { walk: t * 4 }); c.globalAlpha = 1;
  } },
// ===== Scene 15 =====
{ sc: 14, grow: 1.5, cam: 'Medium: อานนท์ยืนลำพัง ควันบุหรี่ยังลอยค้าง', amb: { drone: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    blurLayer(c, 4, c2 => darkroom(c2, t, { prints: [[9, 760, 1]] }));
    bust(c, 'anon', 640, 320, 1.3, { blink: blink(t, 2), sad: 1, brow: 5, look: .4 });
    for (let i = 0; i < 8; i++) { const y = 700 - ((t * 20 + i * 60) % 600); c.globalAlpha = .12; circ(c, 940 + Math.sin(y * .02 + i) * 30, y, 20 + (700 - y) * .05, '#cfc8bc'); } c.globalAlpha = 1;
    safelight(c);
  } },
{ sc: 15, grow: 1.5, cam: 'Close-up: อานนท์ดับบุหรี่ที่เหลือ', amb: { drip: .3, clock: .3 },
  seq: [{ w: 3 }], tail: 0,
  draw(c, t, p) {
    cam(c, 1.3, 640, 360);
    fillR(c, '#0e0b09', -300, -300, W + 600, H + 600); fillR(c, '#e9ecef', 100, 400, 1100, 420, 6); fillR(c, '#6b4a32', 100, 380, 1100, 24);
    const k = ease(seg(p, .2, .6));
    ln(c, 560, 390, 620, 388, '#e8e0d2', 8); circ(c, 622, 388, 6 * (1 - k), C.orange); glow(c, 622, 388, 60 * (1 - k), 'rgba(255,138,42,.6)');
    hand(c, lerp(760, 640, k), lerp(240, 360, k), 1.5, C.skinA, -2);
    if (k > .9) for (let i = 0; i < 4; i++) { const y = 370 - ((t * 25 + i * 30) % 120); c.globalAlpha = .2 * (1 - (370 - y) / 120); circ(c, 630 + Math.sin(y * .1 + i) * 8, y, 8, '#cfc8bc'); } c.globalAlpha = 1;
  } },
{ grow: 1.5, sc: 15, cam: 'Close-up: ปลายม้วน เลข 36', amb: { drip: .3, clock: .35 },
  seq: [{ w: 3.4 }], tail: 0,
  draw(c, t, p) {
    cam(c, lerp(1.6, 2.2, ease(p)), 591, 170);
    lightTable(c, t, [{ f: [7, 4, 36], o: { nums: [7, 4, 36], burn: 7 } }]);
  } },
{ sc: 15, grow: 2, cam: 'Close-up: มือสั่นจุ่มกระดาษอัดภาพลงถาด', amb: { drip: .3, clock: .3, drone: .15 },
  seq: [{ w: .8 }, { a: 'sfx_tray', g: .6 }, { w: 3 }], tail: 0,
  draw(c, t, p) {
    const [sx, sy] = shake(t, 4, 9);
    cam(c, 1.25, 640, 380);
    fillR(c, '#2b201b', -300, -300, W + 600, H + 600); tray(c, 200, 220, 880, 420, '#2b201b', t);
    const k = ease(seg(t, .2, 1));
    print(c, 36, 400 + sx, lerp(120, 300, k) + sy, 480, 320, 0, .02);
    hand(c, 560 + sx, lerp(120, 300, k) + sy, 1.4, C.skinA, -1.4);
    safelight(c);
  } },
{ grow: 1, sc: 15, cam: 'Top Shot → ECU: ภาพที่ 36 ปรากฏ', amb: { drip: .3, clock: .3, drone: .2 },
  seq: [{ w: 1.2 }, { v: 'n15_1' }, { w: 1.2 }, { v: 'n15_2', m: 'b' }, { w: 1.4 }, { v: 'n15_3' }], tail: 1.4,
  draw(c, t, p, S) {
    cam(c, lerp(1.05, 1.5, ease(p)), 640, 330);
    fillR(c, '#2b201b', 0, 0, W, H); tray(c, 160, 80, 960, 560, '#2b201b', t);
    print(c, 36, 300, 120, 680, 460, ease(seg(t, .5, S.m.b + .5)), -.02);
    safelight(c);
  } },
// ===== Scene 16 =====
{ sc: 15, grow: 2, cam: 'ECU: ภาพที่ 36 — อานนท์ในเสื้อตัวเดียวกับที่ใส่อยู่ตอนนี้', amb: { drip: .25, clock: .25, drone: .3 },
  seq: [{ w: 3.5 }], tail: 0,
  draw(c, t, p) {
    fillR(c, '#0a0806', 0, 0, W, H); const k = ease(p);
    const s = lerp(380, 150, k); photoCrop(c, 36, 370 - s / 2, 260 - s * .35, s, s * .7, 220, 60, 840, 588);
    safelight(c, .55); vignette(c, .7);
  } },
{ grow: 0, sc: 16, cam: 'Static Medium: อานนท์หันหลังให้หน้าต่าง → แฟลช → ตัดดำ', amb: { drone: .2, clock: .3 },
  seq: [{ w: 4.6, grow: 1 }, { kill: 1, m: 'flash' }, { a: 'sfx_shutter', g: 1 }, { w: .9 }, { a: 'sfx_advance', g: .8 }, { w: 1.3 }], tail: 0,
  draw(c, t, p, S) {
    if (t > S.m.flash + .15) { fillR(c, '#000', 0, 0, W, H); return; }
    fillR(c, '#3a332b', 0, 0, W, H); for (let i = 0; i < 14; i++) fillR(c, i % 2 ? '#352e27' : '#3d362e', i * 100 - 50, 0, 100, H);
    fillR(c, '#1a1612', 760, 60, 360, 300); c.save(); c.beginPath(); c.rect(760, 60, 360, 300); c.clip(); fillR(c, '#050403', 760, 60, 360, 300); tallShadow(c, 950, 420, 1.1, seg(t, 1.2, S.m.flash - 1)); c.restore();
    ln(c, 940, 60, 940, 360, '#1a1612', 8); ln(c, 760, 210, 1120, 210, '#1a1612', 8);
    fillR(c, '#2b231c', 0, 520, W, 300); tray(c, 260, 540, 300, 110, '#2b201b', t);
    bust(c, 'anon', 420, 330, 1.1, { blink: blink(t), look: .2, sad: .4 });
    safelight(c);
    if (t > S.m.flash) fillR(c, '#fff', 0, 0, W, H);
  } },
{ sc: 16, cam: 'จอดำ', amb: {},
  seq: [{ w: .8 }, { v: 'n16_1' }, { w: 3 }, { v: 'n16_2' }], tail: 3.4,
  draw(c, t, p, S) { fillR(c, '#000', 0, 0, W, H); if (t > S.d - 2.6) { c.globalAlpha = seg(t, S.d - 2.6, S.d - 1.2); txt(c, 'ภาพถ่ายครอบครัวที่หายไปหนึ่งคน', 640, 360, 40, '#8b8579', 'center', 400); c.globalAlpha = 1; } } },
];
