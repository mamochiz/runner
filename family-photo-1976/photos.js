// ===== The 1976 roll: each frame is an SVG <symbol> (PW x PH), sepia/B&W =====
const PW = 720, PH = 480;
const S1 = '#efe3c6', S2 = '#cdbb98', S3 = '#9c8a6c', S4 = '#6c5c46', S5 = '#3e3326', S6 = '#1e1912';

// family members, flat, seated or standing; y = seat line / feet
function famHead(c, x, y, s, hair, o = {}) {
  ell(c, x, y, 26 * s, 32 * s, S2);
  if (o.kind === 'mom') { dome(c, x, y - 8 * s, 32 * s, 34 * s, hair); fillR(c, hair, x - 32 * s, y - 8 * s, 12 * s, 34 * s); fillR(c, hair, x + 20 * s, y - 8 * s, 12 * s, 34 * s); }
  else if (o.kind === 'girl') { dome(c, x, y - 10 * s, 28 * s, 26 * s, hair); circ(c, x - 30 * s, y + 4 * s, 9 * s, hair); circ(c, x + 30 * s, y + 4 * s, 9 * s, hair); }
  else dome(c, x, y - 14 * s, 27 * s, 22 * s, hair);
  if (o.kind === 'dad') fillR(c, S5, x - 12 * s, y + 10 * s, 24 * s, 5 * s, 2);
  const eo = o.eyesClosed ? 1 : 0;
  [-10, 10].forEach(ex => eo ? ln(c, x + ex * s - 4 * s, y - 2 * s, x + ex * s + 4 * s, y - 2 * s, S6, 2 * s) : circ(c, x + ex * s, y - 2 * s, 3 * s, S6));
  arcS(c, x, y + 12 * s, 8 * s, .2, Math.PI - .2, S6, 2 * s);
}
function famPerson(c, kind, x, y, s, o = {}) {
  const shirt = { dad: S4, mom: S3, girl: S2, boy: S4 }[kind], hair = S6;
  const k = kind === 'girl' || kind === 'boy' ? .75 : 1; s *= k;
  fillR(c, shirt, x - 34 * s, y - 90 * s, 68 * s, 90 * s, 14 * s);
  if (o.armUp) { ln(c, x + 28 * s, y - 80 * s, x + 50 * s, y - 130 * s, shirt, 14 * s); fillR(c, S1, x + 42 * s, y - 160 * s, 16 * s, 28 * s, 3); }
  if (o.doll) { circ(c, x - 10 * s, y - 50 * s, 12 * s, S1); fillR(c, S3, x - 20 * s, y - 40 * s, 20 * s, 26 * s, 6); }
  famHead(c, x, y - 120 * s, s, hair, { kind, eyesClosed: o.eyesClosed });
}
function frameWindow(c, x, y, w, h, inner) {
  fillR(c, S5, x - 10, y - 10, w + 20, h + 20); c.push(); c.clipRect(x, y, w, h); fillR(c, '#0f0c09', x, y, w, h); inner && inner(); c.pop();
  for (let i = 1; i < 6; i++) ln(c, x, y + i * h / 6, x + w, y + i * h / 6, 'rgba(120,100,80,.35)', 2); // louvres
  ln(c, x + w / 2, y, x + w / 2, y + h, S5, 6);
}
function tallShadow(c, x, y, s, a = .85, face = 0) { // the watcher outside (ไหล่ห่อ แขนแนบลำตัว)
  c.push(); c.alpha *= a; const a0 = c.alpha;
  ell(c, x, y - 220 * s, 20 * s, 25 * s, '#2a241d');
  poly(c, [[x - 26 * s, y - 196 * s], [x + 26 * s, y - 196 * s], [x + 22 * s, y - 60 * s], [x - 22 * s, y - 60 * s]], '#2a241d');
  ln(c, x - 12 * s, y - 60 * s, x - 12 * s, y, '#2a241d', 14 * s); ln(c, x + 12 * s, y - 60 * s, x + 12 * s, y, '#2a241d', 14 * s);
  if (face) { c.alpha = a0 * face; ell(c, x, y - 220 * s, 14 * s, 18 * s, '#5c5040'); }
  c.pop();
}
function room(c, wall = S3, floor = S4) { fillR(c, wall, 0, 0, PW, PH); fillR(c, floor, 0, PH * .72, PW, PH * .28); ln(c, 0, PH * .72, PW, PH * .72, S5, 3); }
function dinnerTable(c, plates) {
  fillR(c, S4, 80, 300, 560, 26, 6); fillR(c, S1, 90, 286, 540, 18, 4);
  plates.forEach(([x, y]) => { ell(c, x, y, 34, 9, S1); ell(c, x, y, 22, 5, S2); });
  fillR(c, S5, 110, 326, 14, 120); fillR(c, S5, 596, 326, 14, 120);
}

const PHOTOS = {
  1(c) { // dinner: four smiling, glass raised
    room(c, S3); frameWindow(c, 520, 60, 140, 150);
    fillR(c, '#8a7a5e', 70, 40, 130, 90, 3); // wall picture
    famPerson(c, 'dad', 200, 300, 1, { armUp: 1 }); famPerson(c, 'mom', 320, 300, 1); famPerson(c, 'girl', 440, 300, 1, { doll: 1 }); famPerson(c, 'boy', 540, 300, 1, { eyesClosed: 1 });
    dinnerTable(c, [[190, 292], [310, 292], [430, 292], [540, 292]]);
  },
  3(c) { // living room, kids play chess, watcher behind window
    room(c, S3); frameWindow(c, 250, 40, 230, 220, () => { fillR(c, '#16120d', 250, 40, 230, 220); tallShadow(c, 370, 268, .82, .75); });
    fillR(c, S4, 560, 200, 120, 150, 6); // cabinet
    fillR(c, S1, 290, 380, 140, 60, 3); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) fillR(c, S5, 290 + i * 17.5, 380 + j * 20, 17.5, 20);
    famPerson(c, 'girl', 250, 440, 1.05); famPerson(c, 'boy', 470, 440, 1.05);
  },
  4(c) { // after dinner: five plates, four people + an empty chair
    room(c, S3); frameWindow(c, 560, 60, 120, 140);
    famPerson(c, 'dad', 160, 300, 1); famPerson(c, 'mom', 270, 300, 1); famPerson(c, 'girl', 380, 300, 1); famPerson(c, 'boy', 470, 300, 1);
    fillR(c, S5, 548, 150, 70, 150, 8); fillR(c, S4, 556, 160, 54, 70, 6); // empty chair back
    dinnerTable(c, [[160, 292], [270, 292], [380, 292], [470, 292], [580, 292]]);
  },
  5(c) { // front porch: watcher on the steps
    fillR(c, '#20190f', 0, 0, PW, PH); fillR(c, S4, 0, 330, PW, 150);
    fillR(c, S3, 120, 60, 480, 270); fillR(c, '#d8c9a6', 200, 110, 140, 120); // lit window
    famPerson(c, 'mom', 250, 230, .8); famPerson(c, 'dad', 300, 230, .8);
    for (let i = 0; i < 3; i++) fillR(c, S5, 380 - i * 20, 330 + i * 30, 240 + i * 40, 30);
    tallShadow(c, 560, 420, .95, .85);
  },
  6(c) { // kitchen, back door ajar with a thin hand on the edge
    room(c, S3); fillR(c, '#0c0a07', 520, 70, 130, 270); poly(c, [[520, 70], [585, 90], [585, 330], [520, 340]], S4);
    for (let i = 0; i < 4; i++) fillR(c, S2, 575, 180 + i * 9, 22, 7, 3); // fingers
    fillR(c, S4, 60, 230, 300, 110, 4); famPerson(c, 'mom', 160, 330, 1); famPerson(c, 'boy', 290, 360, 1);
  },
  7(c) { // wall with wedding portrait (glass), window with cigarette burn
    room(c, S3); frameWindow(c, 420, 60, 220, 220, () => { fillR(c, '#15110c', 420, 60, 220, 220); });
    fillR(c, S5, 110, 90, 180, 220, 4); fillR(c, '#d6c7a4', 122, 102, 156, 196, 2); // frame + photo
    famPerson(c, 'dad', 175, 300, .6); famPerson(c, 'mom', 225, 300, .6);
    c.push(); c.alpha *= .28; fillR(c, '#fff', 122, 102, 60, 196); c.pop(); // glass sheen
    // tiny reflection in the frame glass: man in white shirt, thin glasses, camera at face
    c.push(); c.alpha *= .7; ell(c, 246, 150, 6, 7, '#efe8da'); fillR(c, '#f2ede2', 238, 158, 16, 18, 3); fillR(c, '#1b1612', 241, 146, 10, 6, 1);
    c.ring(244, 149, 2, 2, '#3a3128', .8); c.ring(249, 149, 2, 2, '#3a3128', .8); c.pop();
    famPerson(c, 'girl', 360, 440, 1.1);
  },
  8(c) { // hallway mirror: daughter smiling; mirror shows white sleeve, doctor's bag, watcher at the end
    fillR(c, S3, 0, 0, PW, PH); fillR(c, S4, 0, 380, PW, 100);
    fillR(c, S5, 330, 30, 220, 340, 4); c.push(); c.clipRect(342, 42, 196, 316);
    fillR(c, '#5f523f', 342, 42, 196, 316); poly(c, [[342, 300], [538, 300], [470, 200], [410, 200]], S4); fillR(c, '#100d09', 420, 120, 40, 80); // corridor end
    tallShadow(c, 440, 200, .38, .95, .25);
    ln(c, 520, 250, 470, 230, '#f4efe4', 20); ell(c, 462, 228, 10, 9, S2); // white sleeve + hand
    c.pop();
    fillR(c, S5, 580, 300, 90, 12); fillR(c, S5, 590, 312, 10, 70); fillR(c, S5, 650, 312, 10, 70); // chair
    fillR(c, '#15110c', 592, 252, 70, 50, 10); fillR(c, '#15110c', 612, 240, 30, 14, 6); // doctor's bag
    famPerson(c, 'girl', 220, 460, 1.3, { doll: 1 });
  },
  9(c) { // the watcher's face, caught in the porch light: teen, scar through left eyebrow
    fillR(c, '#0e0b08', 0, 0, PW, PH); glow(c, 520, 60, 380, 'rgba(240,225,190,.35)');
    fillR(c, '#2a2219', 250, 300, 220, 200, 30); ell(c, 360, 210, 86, 108, '#b3a07e');
    c.push(); c.clipEll(360, 210, 86, 108); fillR(c, 'rgba(0,0,0,.35)', 250, 90, 70, 260); c.pop();
    dome(c, 360, 150, 92, 60, '#16120d');
    [[-32], [32]].forEach(([ex]) => { ell(c, 360 + ex, 200, 15, 13, '#efe8da'); circ(c, 360 + ex, 200, 7, '#16120d'); });
    ln(c, 312, 172, 346, 166, '#2a2219', 6); ln(c, 374, 166, 408, 172, '#2a2219', 6);
    ln(c, 318, 158, 340, 188, '#efe6d4', 3); // scar (left eyebrow)
    ln(c, 362, 220, 356, 248, '#7a6a52', 4); ell(c, 360, 278, 16, 8, '#3e3326');
  },
  36(c) { // tonight: Anon's darkroom window from across the street
    fillR(c, '#0b0908', 0, 0, PW, PH); fillR(c, '#211b16', 0, 60, PW, 360);
    for (let i = 0; i < 9; i++) ln(c, 0, 80 + i * 40, PW, 80 + i * 40, 'rgba(0,0,0,.4)', 2);
    fillR(c, '#7a7068', 240, 130, 260, 200, 2); fillR(c, '#e2dcd2', 252, 142, 236, 176);
    ell(c, 370, 230, 26, 30, '#1c1814'); poly(c, [[320, 318], [330, 262], [410, 262], [420, 318]], '#1c1814');
    ln(c, 252, 230, 488, 230, '#7a7068', 4); fillR(c, '#0b0908', 0, 420, PW, 60);
  },
  father(c) { // faded colour snapshot (ink drawn warm): father in front of his shop, scar through left eyebrow
    fillR(c, '#c7b28f', 0, 0, PW, PH); fillR(c, '#7f6b52', 0, 0, PW, 150); txt(c, 'ศรีสวัสดิ์ภาพสี', 360, 78, 54, '#efe3c6', 'center', 600);
    fillR(c, '#a5947a', 80, 170, 560, 200, 4); fillR(c, '#d8cdb5', 100, 190, 220, 160);
    fillR(c, '#6c5c46', 290, 300, 140, 180, 26); ell(c, 360, 250, 58, 70, '#b9a383');
    dome(c, 360, 212, 62, 40, '#3a3026'); fillR(c, '#9b958a', 300, 206, 10, 20); fillR(c, '#9b958a', 410, 206, 10, 20);
    [[-22], [22]].forEach(([ex]) => circ(c, 360 + ex, 246, 6, '#2a2219'));
    ln(c, 328, 228, 350, 224, '#3a3026', 5); ln(c, 370, 224, 392, 228, '#3a3026', 5); ln(c, 332, 216, 346, 238, '#efe6d4', 3); // same scar
    arcS(c, 360, 270, 12, .3, Math.PI - .3, '#3e3326', 3);
  },
  paper(c) { // 1976 newspaper page on microfilm
    fillR(c, '#e9e3d1', 0, 0, PW, PH); txt(c, 'ไฟคลอกยกครัว บ้านพักบนเขา', 360, 56, 46, '#1b1612', 'center', 600);
    ln(c, 30, 92, 690, 92, '#1b1612', 3); txt(c, 'ฉบับวันที่ ๑๘ ตุลาคม ๒๕๑๙', 360, 110, 15, '#3a3128');
    for (let col = 0; col < 3; col++) for (let i = 0; i < 12; i++) fillR(c, '#9b9384', 40 + col * 220, 140 + i * 22, 190 - (i % 4 === 3 ? 60 : 0), 7);
    txt(c, '…ผลชันสูตรไม่พบเขม่าควันในปอด…', 140, 196, 14, '#1b1612');
    fillR(c, '#e9e3d1', 30, 410, 660, 60); txt(c, '"นายแพทย์ปรีชา แพทย์ประจำครอบครัว ผู้ไปเยี่ยมบ้านในช่วงบ่ายวันเกิดเหตุ"', 360, 440, 20, '#1b1612', 'center', 600);
  },
};
function arcS(c, x, y, r, a0, a1, col, w) { // stroked arc, clockwise from a0 to a1 (radians)
  const p = a => `${f2(x + Math.cos(a) * r)} ${f2(y + Math.sin(a) * r)}`;
  c.path(`M${p(a0)} A${f2(r)} ${f2(r)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`, 'none', col, w);
}
// every photo becomes an SVG <symbol id="ph-ID" viewBox="0 0 720 480">, built once
function photoSymbol(id) {
  const c = new Pen();
  PHOTOS[id](c);
  if (id !== 'father') c.rect(0, 0, PW, PH, c.rad(PW / 2, PH / 2, PW * .65, [[.46, 'rgba(0,0,0,0)'], [1, 'rgba(30,20,10,.45)']])); // age it
  c.push(); c.alpha = .25; for (let i = 0; i < 14; i++) ln(c, rnd(i + String(id).length) * PW, rnd(i * 3) * PH, rnd(i * 3) * PW + 20, rnd(i * 5 + 1) * PH, '#f6efe2', .8); c.pop();
  if (id === 7) burnHole(c, 530, 170, 34);
  return `<symbol id="ph-${id}" viewBox="0 0 ${PW} ${PH}" overflow="hidden">${c.svg().replace(/id="([cg]\d+)"/g, `id="ph${id}-$1"`).replace(/url\(#([cg]\d+)\)/g, `url(#ph${id}-$1)`)}</symbol>`;
}
const PHOTO_DEFS = () => Object.keys(PHOTOS).map(photoSymbol).join('');
// whole photo into a rectangle
const PH_SIZE = ` width="${PW}" height="${PH}"`;
function photoImg(c, id, x, y, w, h) { c.use('ph-' + id, x, y, w, h, [0, 0, PW, PH], PH_SIZE); }
// draw a print with white border; dev = develop amount 0..1 (image fades in from paper white)
function print(c, id, x, y, w, h, dev = 1, rot = 0, opt = {}) {
  c.push(); c.move(x + w / 2, y + h / 2); c.turn(rot); c.move(-w / 2, -h / 2);
  if (opt.shadow !== false) fillR(c, 'rgba(0,0,0,.35)', 8, 10, w, h);
  const b = w * .04; fillR(c, '#f3ecdd', 0, 0, w, h);
  const a0 = c.alpha; c.alpha = a0 * clamp(dev); photoImg(c, id, b, b, w - 2 * b, h - 2 * b);
  if (dev < 1) { c.alpha = a0 * (1 - dev) * .5; fillR(c, '#f3ecdd', b, b, w - 2 * b, h - 2 * b); }
  c.pop();
}
// zoomed crop of a photo region (sx,sy,sw,sh in photo pixels) into rect
function photoCrop(c, id, sx, sy, sw, sh, x, y, w, h) { c.use('ph-' + id, x, y, w, h, [sx, sy, sw, sh], PH_SIZE); }
// film negative: inverted and tinted orange by an SVG colour-matrix filter
function negative(c, id, x, y, w, h) { c.group('filter="url(#neg)"', () => photoImg(c, id, x, y, w, h)); }
