// ===== มนุษย์ที่ไม่มีกระดูก — shot list =====
// Four parts at the script's timecodes (0:00–1:30, 1:30–4:00, 4:00–7:00, 7:00–9:00).
// seq: {w:sec} wait · {s:text, who} subtitle (time is estimated; real voice clips will replace it later)
//      {a:sfx, g, fx} sound effect · {m:name} time mark · grow = share of the part's spare time
const PARTS = [
  { n: 1, name: 'กฎของเสียง', dur: 90 },
  { n: 2, name: 'ช่องแคบและร่องรอย', dur: 150 },
  { n: 3, name: 'การพับงอในความมืด', dur: 180 },
  { n: 4, name: 'ความสยองปิดฉาก', dur: 120, gap: .25 }, // tighter pauses: the climax runs on the script's 2 minutes
];
const TALK = { kan: 0, thing: 0 };
const KAN = 'กานต์', IT = 'สิ่งนั้น';

// ---------- shared sets ----------
function basement(c, x0, x1, t) { // long concrete wall, pipes, floor at y=600
  c.rect(x0 - 400, -400, x1 - x0 + 800, 1000, P.conc2);
  stains(c, x0 - 400, 80, x1 - x0 + 800, 460, 11, Math.round((x1 - x0) / 60));
  c.rect(x0 - 400, 60, x1 - x0 + 800, 16, P.pipe); c.rect(x0 - 400, 96, x1 - x0 + 800, 10, P.rust);
  for (let x = Math.floor(x0 / 300) * 300; x < x1 + 400; x += 300) { c.rect(x, 50, 14, 60, '#3d4245'); c.rect(x + 140, 0, 46, 600, 'rgba(0,0,0,.08)'); }
  c.rect(x0 - 400, 600, x1 - x0 + 800, 300, P.conc3);
  for (let i = 0; i < 8; i++) { const x = x0 + rnd(i + 3) * (x1 - x0); ell(c, x, 640 + rnd(i) * 40, 60 + rnd(i * 2) * 90, 8 + rnd(i) * 6, 'rgba(120,130,135,.28)'); }
}
function slimeTrail(c, xa, xb, y, t, glint = 1) {
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(xa, xb, u), y - 8 + Math.sin(u * 19) * 6 + Math.sin(u * 7) * 5]); }
  c.curve(pts, 'rgba(160,175,150,.55)', 34); c.curve(pts, 'rgba(195,208,176,.5)', 16);
  c.push(); c.alpha = .55 * glint; c.curve(pts.map(([x, y2], i) => [x, y2 - 6 + Math.sin(i + t * 2) * 1.5]), '#eef3e2', 3); c.pop();
}
function landing(c, t) { // stairwell, 2nd floor: back wall, ceiling, landing at y=560, flight going down-left, flight going up-right
  c.rect(-600, -600, 2600, 1600, P.wall);
  stains(c, -400, 0, 2000, 560, 31, 30);
  c.rect(-600, -600, 2600, 640, P.ceil); c.rect(-600, 34, 2600, 10, 'rgba(0,0,0,.25)');
  c.rect(-600, 560, 2600, 400, P.conc2); c.rect(-600, 560, 2600, 8, P.conc);
  // flight down (left) and up (right)
  c.poly([[-600, 820], [-80, 560], [-80, 960], [-600, 960]], P.conc3);
  for (let i = 0; i < 12; i++) c.rect(-80 - i * 44, 560 + i * 22, 44, 4, P.conc);
  stairs(c, 980, 560, 12, 44, 22, P.conc3, P.conc);
  railing(c, -80, 560, -600, 820, 90, '#2e3133'); railing(c, 980, 560, 1508, 296, 90, '#2e3133');
}
function storeroom(c) { // top-floor store room, front elevation, floor at y=620, door at x=260..460
  c.rect(-400, -300, 2100, 1200, P.plaster); stains(c, -300, 0, 1900, 600, 71, 26, 'rgba(0,0,0,.06)');
  c.rect(-400, 620, 2100, 400, P.tile);
  for (let x = -400; x < 1700; x += 70) c.line(x, 620, x + (x - 640) * .5, 1000, 'rgba(0,0,0,.18)', 2);
  for (let y = 640; y < 1000; y += 26 + (y - 620) * .3) c.line(-400, y, 1700, y, 'rgba(0,0,0,.14)', 2);
  c.rect(-400, 612, 2100, 10, '#4b4a42');
}
function storeBoxes(c) { box(c, 680, 620, 150, 125, 1); box(c, 695, 495, 115, 85, 3); box(c, 1060, 620, 150, 150, 2); box(c, 1075, 470, 110, 70, 5); box(c, 1200, 620, 130, 100, 4); }

// ---------- shots ----------
const SHOTS = [
// ===== PART 1 · 00:00–01:30 =====
{ pt: 1, cam: 'ดำสนิท เสียงฝน ชื่อเรื่องค่อยๆ ปรากฏ', amb: { rain_ext: .35, drone: .5 }, grow: .3,
  seq: [{ w: 2 }, { a: 'hit', g: .35 }, { w: 6 }],
  draw(c, t, p, M, d) {
    c.rect(0, 0, W, H, '#020203'); rain(c, t, 0, 0, W, H, 70, 'rgba(120,130,140,.10)');
    const a = seg(t, 2, 4.5) * (1 - seg(t, d - 2, d - .3));
    c.push(); c.alpha = a; c.text('มนุษย์ที่ไม่มีกระดูก', 640, 340, 66, '#d9d3c4', 'center', 300);
    c.alpha = a * .7; c.text('เรื่องเล่าจากตึกแถวร้าง คืนสุดท้ายก่อนรื้อถอน', 640, 410, 20, '#8a8f96'); c.pop();
  } },
{ pt: 1, cam: 'Extreme close-up ระดับพื้น: รองเท้าบูทเดินผ่านแสงหลอดไฟดวงเดียว ส้นเท้ากระทบพื้นเปียก', amb: { rain_int: .5, drip: .6, drone: .35 }, grow: 1,
  seq: [{ a: 'step_boot', g: .9, at: .5 }, { a: 'step_boot', g: .85, at: 4.22 }, { a: 'step_boot', g: .85, at: 7.94 }, { w: 1 }, { s: 'ปกติเวลาคนเดิน... เราจะได้ยินเสียงส้นเท้ากระทบพื้น ได้ยินเสียงเสื้อผ้าเสียดสี' }, { s: 'หรือถ้าล้มแรงๆ ก็จะได้ยินเสียงกระดูกกับข้อต่อที่รับน้ำหนักไม่ไหว' }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 640, 470, 1);
    c.rect(-200, -200, 1700, 800, P.conc2); stains(c, -200, 100, 1700, 450, 5, 20);
    c.rect(-200, 560, 1700, 400, P.conc3); ell(c, 700, 600, 260, 16, 'rgba(140,150,155,.3)');
    const x = lerp(-150, 1180, seg(t, 0, 11.4)), walk = (t - .5) * Math.PI / .93; // heel strikes land on the footstep clip (every 0.93 s)
    const k = kan(c, { x, y: 590, s: 2.9, dir: 1, walk, amp: .85, armA: 1.2, torch: false });
    // reflection of the boots in the puddle
    c.push(); c.alpha = .18; c.move(0, 1180); c.zoom(1, -1); kan(c, { x, y: 590, s: 2.9, dir: 1, walk, amp: .85, armA: 1.2, torch: false }); c.pop();
    pool(c, 640, 330, 520, { k: .95, ry: 380, col: '#e9d9a8' });
    c.pop(); darkness(c, .93);
  } },
{ pt: 1, cam: 'Wide: ทางเดินยาวมืด ปลายทางมีหลอดไฟกะพริบ มีร่างผอมสูงยืนนิ่ง หัวเอียง', amb: { duct: .45, drone: .6 }, grow: 1,
  seq: [{ w: 1 }, { s: 'แต่ลองนึกภาพตามสิครับ... ถ้ามีบางอย่างที่ดูเหมือนคน ยืนอยู่ตรงปลายทางเดิน' }, { w: .6 }, { s: 'แต่ไม่มีกระดูกแม้แต่ชิ้นเดียว' }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 640, 360, lerp(1, 1.16, ease(p)));
    const vx = 640, vy = 330, fw = 120, fh = 150; // far end rectangle
    c.rect(-100, -100, 1500, 900, P.wall2);
    c.poly([[-100, -100], [1380, -100], [vx + fw, vy - fh], [vx - fw, vy - fh]], P.ceil);
    c.poly([[-100, 820], [1380, 820], [vx + fw, vy + fh], [vx - fw, vy + fh]], P.conc3);
    c.poly([[-100, -100], [vx - fw, vy - fh], [vx - fw, vy + fh], [-100, 820]], P.wall);
    c.poly([[1380, -100], [vx + fw, vy - fh], [vx + fw, vy + fh], [1380, 820]], P.wall2);
    for (const u of [.25, .5, .72]) { const xl = lerp(-100, vx - fw, u), yt = lerp(-100, vy - fh, u) + 60 * (1 - u), yb = lerp(820, vy + fh, u); c.poly([[xl, yt + 80 * (1 - u)], [xl + 70 * (1 - u) + 12, yt + 90 * (1 - u)], [xl + 70 * (1 - u) + 12, yb - 10], [xl, yb]], P.wood2); }
    c.rect(vx - fw, vy - fh, fw * 2, fh * 2, P.plaster);
    const fl = flick(t * .8, .8);
    c.rect(vx - 40, vy - fh + 6, 80, 6, fl > .5 ? '#e8eedf' : '#666');
    silhouette(c, vx + 6, vy + fh - 4, .5, t, '#07080a');
    pool(c, vx, vy - 40, 230, { k: .9 * fl, col: '#d8e3d6', haze: .12 });
    pool(c, vx, vy + fh + 60, 300, { k: .35 * fl, ry: 120, col: '#d8e3d6' });
    c.pop(); darkness(c, .95);
  } },
{ pt: 1, cam: 'Extreme close-up: มือเปียกบิดผ้าสีเข้ม น้ำหยด แล้วมือหายไป ผ้ายังบิดค้างก่อนคลายออกเองในความมืด', amb: { drip: .7, drone: .55 }, grow: 1,
  seq: [{ a: 'wring', g: .9 }, { w: 1.2 }, { s: 'ไม่มีกะโหลกศีรษะที่แข็งพอจะกันแรงกระแทก ไม่มีซี่โครงที่กั้นช่องอก' }, { s: 'ไม่มีข้อเข่าที่จะงอได้แค่ทางเดียว มันพับได้ทุกทิศ...' }, { m: 'gone' }, { s: 'เหมือนผ้าขี้ริ้วชุ่มน้ำที่ถูกมือมองไม่เห็นบิดค้างไว้ แล้วค่อยๆ คลี่ออกในความมืด' }, { m: 'open' }, { w: 2.5, grow: 1 }],
  draw(c, t, p, M, d) {
    c.rect(0, 0, W, H, '#1a1b1c');
    const gone = M.gone ?? 99, open = ease(seg(t, gone + 2.5, (M.open ?? 99) + 2)), y0 = 360;
    const twist = Math.min(t, gone + 1) * 1.7 - Math.max(0, t - gone - 2.5) * .5; // hands twist, then the cloth slowly unwinds
    const th = lerp(96, 230, open), tw = 1 - open, x0 = 120, x1 = 1160;
    // cloth body: a twisted rope that relaxes into a hanging, wavy rag
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20, x = lerp(x0, x1, u), sag = Math.sin(u * Math.PI) * 50 * open, wv = Math.sin(u * 9 + t * .7) * 10 * open;
      top.push([x, y0 - th / 2 * (1 - .25 * Math.sin(u * Math.PI) * tw) + sag + wv]); bot.push([x, y0 + th / 2 + sag * 1.4 + wv * 1.6 + Math.sin(u * 13 + 1) * 8 * open]); }
    c.curve([...top, ...bot.reverse()], 'none', 0, '#2c3038', true);
    // spiral bands of the twist, fading as it unwinds
    c.push(); c.clipRect(x0, y0 - th, x1 - x0, th * 2 + 80);
    for (let i = 0; i < 30; i++) {
      const x = x0 + ((i * 40 + twist * 70) % 1200 + 1200) % 1200 - 40, sl = th * .9 * tw;
      c.push(); c.alpha = .6 * tw + .12; c.poly([[x, y0 - th / 2], [x + 16, y0 - th / 2], [x + 16 - sl, y0 + th / 2], [x - sl, y0 + th / 2]], '#1b1e24'); c.pop();
      if (tw > .2) { c.push(); c.alpha = .25 * tw; c.line(x + 18, y0 - th / 2 + 6, x + 18 - sl * .6, y0 + th * .2, '#5a6170', 3); c.pop(); }
    }
    c.pop();
    if (open > .05) for (let i = 0; i < 5; i++) c.curve(Array.from({ length: 9 }, (_, j) => [lerp(x0 + 20, x1 - 20, j / 8), y0 - th * .3 + i * th * .16 + Math.sin(j * 1.3 + i + t * .7) * 12 * open + Math.sin(j / 8 * Math.PI) * 50 * open]), 'rgba(0,0,0,.25)', 3);
    // two fists gripping the rope and turning in opposite directions
    const hk = 1 - seg(t, gone, gone + 2);
    if (hk > 0) for (const sx of [-1, 1]) {
      c.push(); c.alpha = hk; c.move(640 + sx * 330, y0); c.turn(sx * Math.sin(t * 1.7) * .22);
      c.push(); c.turn(-sx * .35); c.rect(-52, 30, 104, 520, P.skinD, 44); c.rect(-58, 250, 116, 300, '#2a3140', 20); c.pop(); // forearm and sleeve running out of frame
      ell(c, 0, 8, 100, 84, P.skin);
      for (let f = 0; f < 4; f++) { ell(c, -54 + f * 36, -42, 22, 30, P.skin); c.line(-54 + f * 36 + 18, -60, -54 + f * 36 + 18, 20, P.skinD, 3); ell(c, -54 + f * 36, -60, 12, 7, 'rgba(255,255,255,.18)'); }
      c.path(`M${-sx * 70} 30 Q${-sx * 20} -10 ${sx * 30} 40 Q${-sx * 20} 60 ${-sx * 80} 60 Z`, P.skinD); // thumb over the knuckles
      c.pop();
    }
    // water wrung out, dripping and running
    for (let i = 0; i < 14; i++) { const ph = (t * (.8 + rnd(i) * .5) + rnd(i * 5)) % 1, x = 640 + (rnd(i * 3) - .5) * 760; c.push(); c.alpha = (hk * .9 + .1) * (1 - ph) * (1 - open * .7); drop(c, x, y0 + th / 2 + ph * 300, 1.7, '#a7b9c4'); c.pop(); }
    if (hk > 0) { c.push(); c.alpha = hk * .5; c.line(640 + Math.sin(t * 3) * 4, y0 + 50, 640, 720, 'rgba(170,190,200,.5)', 3); c.pop(); }
    pool(c, 640, 330, 700, { k: .95, ry: 380, col: '#d9d1bd' });
    darkness(c, .9);
  } },
{ pt: 1, cam: 'Wide: ตึกแถวสามชั้นกลางสายฝน ใต้แสงไฟถนนสีเหลืองหม่น ป้ายรื้อถอน รถแบคโฮจอดรอ', amb: { rain_ext: .95, drone: .3 }, grow: 1,
  seq: [{ w: 1.5 }, { s: 'คืนนั้น... ผมรับงานตรวจสภาพท่อลมและช่องเซอร์วิสในตึกแถวสามชั้นที่ถูกปล่อยร้างมาเกือบสิบปี' }, { s: 'ก่อนที่รถแบคโฮจะเข้ามาทุบในเช้าวันรุ่งขึ้น' }, { s: 'ผมคิดว่าสิ่งที่น่ากลัวที่สุดในตึกเก่ามีแค่ปลวก สายไฟเปลือย แล้วก็ความเงียบ' }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, lerp(640, 600, p), lerp(380, 360, p), lerp(1, 1.12, ease(p)));
    c.rect(-200, -200, 1700, 800, P.night);
    // row of shophouses
    for (let i = 0; i < 4; i++) {
      const x = -60 + i * 340, main = i === 1;
      c.rect(x, 60, 330, 520, main ? '#4c4a43' : '#3a3a36');
      for (let f = 0; f < 3; f++) { const y = 90 + f * 150; c.rect(x + 20, y, 290, 10, 'rgba(0,0,0,.3)'); if (f < 2) for (let w = 0; w < 3; w++) c.rect(x + 40 + w * 95, y + 30, 60, 90, main ? '#141618' : '#1b1d1f'); }
      c.rect(x + 18, 420, 294, 160, main ? '#55544d' : '#41413b');
      for (let k = 0; k < 14; k++) c.rect(x + 18, 424 + k * 11, 294, 3, 'rgba(0,0,0,.25)');
      if (main) { c.rect(x + 80, 360, 170, 46, '#b7a77d'); c.text('ประกาศรื้อถอน', x + 165, 383, 22, '#4b1d17', 'center', 600); c.rect(x + 40, 574, 40, 18, '#151515'); }
    }
    c.rect(-200, 580, 1700, 400, '#16191b');
    for (let i = 0; i < 6; i++) c.rect(-200 + i * 300, 660, 160, 8, 'rgba(160,150,120,.25)');
    // backhoe silhouette
    c.push(); c.move(1100, 600); c.rect(-120, -90, 200, 70, '#0e0f10'); c.rect(-40, -150, 90, 64, '#0e0f10'); ell(c, -80, -14, 36, 36, '#0a0a0a'); ell(c, 40, -14, 36, 36, '#0a0a0a');
    c.pl([[60, -110], [150, -220], [230, -150]], '#0e0f10', 18); c.poly([[220, -160], [270, -120], [230, -96]], '#0e0f10'); c.pop();
    // lamp post
    c.rect(210, 30, 10, 560, '#151719'); c.pl([[215, 34], [270, 30]], '#151719', 8); c.rect(258, 30, 30, 10, '#ffd58a');
    rain(c, t, -200, -200, 1700, 1000, 220, 'rgba(200,190,160,.28)');
    for (let i = 0; i < 14; i++) { const ph = (t * 1.3 + rnd(i)) % 1; c.push(); c.alpha = 1 - ph; c.ring(rnd(i * 4) * 1300, 600 + rnd(i * 7) * 120, 6 + ph * 22, 2 + ph * 5, 'rgba(200,200,190,.5)', 1.5); c.pop(); }
    pool(c, 300, 280, 420, { k: .9, col: P.sodium, ry: 520, haze: .18 });
    pool(c, 300, 640, 380, { k: .6, ry: 90, col: P.sodium });
    pool(c, 470, 520, 360, { k: .5, col: P.sodium });
    c.pop(); darkness(c, .82, '#030407');
  } },
{ pt: 1, cam: 'Push in: ช่องลมแคบระดับพื้นบนผนังตึกที่เปียกฝน กล้องดันเข้าไปจนภาพมืดสนิท', amb: { rain_ext: .55, duct: .5, drone: .6 }, grow: 1,
  seq: [{ w: 1.2 }, { s: 'ผมคิดผิดครับ...' }, { w: 1.4, grow: 1 }, { s: 'ความเงียบมันมีเสียงแทรกอยู่เสมอ ถ้าคุณตั้งใจฟังมากพอ' }, { w: 1.2 }],
  draw(c, t, p, M, d) {
    const z = lerp(1, 5.5, Math.pow(p, 2.2));
    c.push(); cam(c, 640, 452, z);
    c.rect(-100, -100, 1500, 900, '#45463f'); stains(c, -100, 0, 1500, 560, 41, 30);
    for (let y = 30; y < 560; y += 46) c.rect(-100, y, 1500, 3, 'rgba(0,0,0,.18)');
    c.rect(-100, 560, 1500, 300, '#202325');
    vent(c, 580, 480, 120, 56, .5);
    rain(c, t, -100, -100, 1500, 900, 120, 'rgba(200,190,160,.25)');
    pool(c, 300, 300, 700, { k: .7, col: P.sodium, ry: 500 });
    c.pop(); darkness(c, .85, '#030407'); fadeBlack(c, seg(t, d - 1.5, d - .2));
  } },

// ===== PART 2 · 01:30–04:00 =====
{ pt: 2, cam: 'ความมืดสนิท เสียงคลิกไฟฉาย ลำแสงกวาด กานต์เดินลงบันไดสู่ชั้นใต้ดิน', amb: { rain_int: .45, drip: .7, drone: .45 }, grow: 1,
  seq: [{ w: 1.4 }, { m: 'on' }, { a: 'click', g: .9 }, { a: 'step_boot', g: .6, fx: 'room', at: 2.6 }, { a: 'step_boot', g: .7, fx: 'room', at: 6.32 }, { a: 'step_boot', g: .7, fx: 'room', at: 10.04 }, { a: 'step_boot', g: .6, fx: 'room', at: 13.76 }, { w: 1.2 }, { s: 'ชั้นใต้ดินของตึกนี้มีช่องระบายอากาศกว้างแค่ยี่สิบห้าเซนติเมตร' }, { s: 'เอาไว้ให้ลมผ่าน ไม่ใช่ให้คนมุด' }],
  draw(c, t, p, M, d) {
    const on = t > (M.on ?? 1.4);
    c.push(); cam(c, lerp(520, 760, p), 440, 1.05);
    basement(c, 0, 1400, t);
    c.poly([[0, 330], [300, 330], ...Array.from({ length: 11 }, (_, i) => [[300 + i * 46, 330 + i * 23], [300 + (i + 1) * 46, 330 + i * 23]]).flat(), [806, 600], [0, 600]], P.conc3);
    for (let i = 0; i < 11; i++) c.rect(300 + i * 46, 330 + i * 23, 46, 4, P.conc);
    railing(c, 300, 330, 806, 583, 90, '#2b2e30');
    const u = seg(t, 2.6, 17.3), x = lerp(220, 860, u), y = x < 300 ? 330 : Math.min(600, 330 + (x - 300) / 2);
    const k = kan(c, { x, y, s: 1.05, walk: (t - 2.6) * Math.PI / .93, amp: u > 0 && u < 1 ? .55 : 0, armA: .55 + nz(t * .8) * .35 });
    if (on) { beam(c, ...k.tip, k.ang, { len: 760, k: .97 }); pool(c, k.head[0], k.head[1] + 30, 90, { k: .25 }); }
    c.pop(); darkness(c, on ? .97 : 1);
  } },
{ pt: 2, cam: 'Tracking shot ตามลำแสงไฟฉายบนผนังคอนกรีตเปียก เจอคราบเมือกมันวาวลากจากมุมห้องถึงปากช่องลม', amb: { rain_int: .4, drip: .7, duct: .3, drone: .55 }, grow: 1,
  seq: [{ w: 2 }, { s: 'แต่ไฟฉายของผมกลับส่องไปเจอคราบมันวาวลากยาวจากมุมห้องไปจนถึงปากช่องนั้น' }, { w: 1.5 }],
  draw(c, t, p, M, d) {
    const cx = lerp(380, 1820, eio(p));
    c.push(); cam(c, cx, 420, 1.15);
    basement(c, 0, 2300, t);
    c.rect(560, 60, 30, 540, 'rgba(0,0,0,.25)'); // room corner
    slimeTrail(c, 600, 1780, 596, t, 1);
    vent(c, 1780, 598, 96, 92, 1);
    c.poly([[1760, 600], [1700, 640], [1740, 640]], 'rgba(150,160,140,.4)');
    const tx = cx + nz(t * .7) * 40, ty = 470 + nz(t * .6, 2) * 40;
    beam(c, cx - 760, 900, Math.atan2(ty - 900, tx - (cx - 760)), { len: 1100, sp: .2, k: .97 });
    pool(c, tx, ty, 200, { k: .6 });
    c.pop(); darkness(c, .97);
  } },
{ pt: 2, cam: 'Medium shot ระดับสายตา: กานต์ย่อตัวข้างคราบเมือก พึมพำกับตัวเอง', amb: { rain_int: .35, drip: .6, duct: .35, drone: .5 }, grow: .6,
  seq: [{ w: 1.2 }, { s: 'บ้าเอ๊ย... สัตว์อะไรวะเนี่ย ตัวใหญ่ขนาดนี้มุดเข้าไปได้ไง...', who: KAN }, { w: 1 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 760, 440, 1.75);
    basement(c, 300, 1500, t); slimeTrail(c, 300, 1000, 596, t, 1); vent(c, 1000, 598, 96, 92, 1);
    const cr = ease(seg(t, 0, 1.4));
    const k = kan(c, { x: 700, y: 600, s: 1, crouch: cr, armA: lerp(.4, .5, cr) + nz(t) * .05, headUp: .15, mouth: TALK.kan });
    beam(c, ...k.tip, k.ang, { len: 700, k: .97 });
    pool(c, k.head[0] + 20, k.head[1], 70, { k: .35 });
    c.pop(); darkness(c, .96);
  } },
{ pt: 2, cam: 'มุมมองกานต์ (POV): ส่องไฟเข้าไปในช่องลมมืด เห็นก้อนสีซีดเหมือนหนังเปื่อย แล้วมันไถลหนีลึกเข้าไป', amb: { duct: .7, drip: .3, drone: .6 }, grow: 1,
  seq: [{ w: 1 }, { s: 'ผมก้มลงเอาไฟฉายส่องเข้าไปในช่องมืดๆ' }, { s: 'แสงไฟกระทบกับบางอย่างที่สีซีดเหมือนเนื้อหนังเปื่อยยุ่ย... แล้วมันก็ขยับ' }, { m: 'mv' }, { a: 'wet_slide', g: 1, fx: 'duct' }, { w: 4 }],
  draw(c, t, p, M, d) {
    const vx = 640 + nz(t * .5) * 8, vy = 380 + nz(t * .4, 3) * 6;
    c.rect(0, 0, W, H, '#3d403f');
    for (let i = 0; i < 12; i++) { const k = Math.pow(.78, i), w = 900 * k, h = 640 * k; c.box(vx - w / 2, vy - h / 2, w, h, `rgba(0,0,0,${f2(.25 + i * .05)})`, 3); }
    for (const [a, b] of [[[0, 0], [vx - 4, vy - 3]], [[W, 0], [vx + 4, vy - 3]], [[0, H], [vx - 4, vy + 3]], [[W, H], [vx + 4, vy + 3]]]) c.line(...a, ...b, 'rgba(0,0,0,.35)', 3);
    const mv = M.mv ?? 99, u = ease(seg(t, mv, mv + 3.5)), sc = lerp(.42, .05, u);
    const bx = vx + 40 * (1 - u), by = vy + 70 * sc;
    c.push(); c.move(bx, by); c.zoom(sc * lerp(1, .6, u), sc * lerp(1, .35, u));
    // a heap of loose folded skin: overlapping slack folds, creases, a limp arm with long fingers
    const br = Math.sin(t * 1.3) * 4;
    c.curve([[-250, 80], [-230, -10], [-120, -70 - br], [20, -60], [150, -80 + br], [250, -10], [240, 90]], 'none', 0, P.thingD, true);
    c.curve([[-200, 40], [-150, -40], [-40, -55 - br], [40, -20], [10, 50], [-120, 70]], 'none', 0, P.thing, true);
    c.curve([[30, 60], [60, -30], [160, -60 + br], [220, 0], [180, 70]], 'none', 0, P.thing, true);
    for (const cr of [[[-170, 10], [-90, -10], [-20, 20]], [[60, 10], [120, -10], [190, 20]], [[-60, 60], [0, 30], [60, 70]]]) c.curve(cr, 'rgba(70,64,54,.7)', 6);
    c.curve([[-80, -30], [-40, -45], [10, -35]], 'rgba(250,248,240,.45)', 6);
    c.curve([[200, 40], [280, 90], [360, 70], [430, 110]], P.thing, 26);
    for (let i = 0; i < 5; i++) c.curve([[430, 110], [470 + i * 4, 100 + i * 12], [520 + i * 6, 90 + i * 22 + Math.sin(t * 2 + i) * 4]], P.thing, 8);
    ell(c, -150, 10, 9, 7, 'rgba(90,60,55,.5)'); ell(c, 90, -30, 7, 5, 'rgba(90,60,55,.45)');
    c.pop();
    const ang = Math.atan2(vy - 900, vx - 700);
    beam(c, 700, 900, ang, { len: 900, sp: .3, k: .97 });
    pool(c, vx, vy + 30, 260 * (1 - u * .5), { k: .7 });
    darkness(c, .97);
  } },
{ pt: 2, cam: 'ภาพตัดขวางท่อลม: ก้อนเนื้อซีดไถลไปตามท่อแคบ แบนตัวผ่านช่วงที่บีบแคบโดยไม่ติดขัด', amb: { duct: .65, drone: .6 }, grow: 1,
  seq: [{ w: .8 }, { s: 'ไม่ใช่การกระโดดหนี ไม่ใช่เสียงข่วนกรงเล็บ' }, { a: 'wet_slide', g: .9, fx: 'duct' }, { s: 'แต่มันคือเสียงเนื้อนุ่มๆ ไถลไปกับคอนกรีตแบบไร้แรงต้าน' }, { a: 'squish', g: .7, fx: 'duct' }, { s: 'เหมือนถุงใส่น้ำหนักหลายสิบกิโลกรัมที่ถูกลากผ่านร่องแคบๆ โดยไม่ติดขัดเลยสักนิด' }, { a: 'wet_slide', g: .7, fx: 'duct' }],
  draw(c, t, p, M, d) {
    c.rect(0, 0, W, H, P.conc3); stains(c, 0, 0, W, H, 55, 30);
    const tubeH = x => x > 560 && x < 840 ? 52 : 110; // narrow section in the middle
    c.poly([[-10, 300], [560, 300], [600, 329], [800, 329], [840, 300], [W + 10, 300], [W + 10, 410], [840, 410], [800, 381], [600, 381], [560, 410], [-10, 410]], '#0c0d0d');
    c.line(-10, 300, 560, 300, '#585c5c', 4); c.line(-10, 410, 560, 410, '#585c5c', 4); c.line(840, 300, W + 10, 300, '#585c5c', 4); c.line(840, 410, W + 10, 410, '#585c5c', 4);
    // the mass: a chain of soft blobs, each squashed to the tube height where it is
    const head = lerp(150, 1500, eio(p));
    const len = 300, n = 24, top = [], bot = [], hl = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = head - u * len, prof = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .6 * (1 - u * .25) + .08; // fat body, tapering tail
      const room = (tubeH(x) / 2 - 3), hh = Math.min(room, 50 * prof) + Math.sin(u * 12 + t * 4) * 1.5, cy = 355 + (room > 40 ? 50 - hh : 0); // rests on the duct floor, pressed flat in the narrow part
      top.push([x, cy - hh]); bot.push([x, cy + hh]); hl.push([x, cy - hh * .55]);
    }
    c.curve([...top, ...bot.reverse()], 'none', 0, P.thing, true);
    c.curve(bot.slice().reverse().map(([x, y]) => [x, y - 6]), 'rgba(110,104,92,.55)', 10);
    c.push(); c.alpha = .45; c.curve(hl.slice(2, n - 4), '#f4f1e8', 3); c.pop();
    slimeTrail(c, 0, Math.max(0, head - 260), 404, t, .7);
    beam(c, -40, 355, 0, { len: 900, sp: .09, k: .9 });
    pool(c, head - 100, 355, 300, { k: .35 });
    darkness(c, .9);
  } },
{ pt: 2, cam: 'Close-up: ใบหน้ากานต์ หายใจถี่ ตะโกนใส่ช่องลม แสงไฟฉายส่องจากด้านล่าง', amb: { duct: .5, drip: .4, drone: .55 }, grow: .5,
  seq: [{ a: 'breath_kan', g: .8 }, { w: 2.2 }, { s: 'มีคนอยู่ข้างใน... เฮ้ย! ข้างในนั้นมันทางตันนะเว้ย!', who: KAN }, { w: 1.2 }],
  draw(c, t, p, M, d) {
    c.rect(0, 0, W, H, '#232526');
    kanFace(c, 640, 380, 1.3, { fear: lerp(.45, .75, p), look: [.4, .5], mouth: TALK.kan * .9, t, sweat: .8, shake: .4 });
    pool(c, 640, 700, 560, { k: .9, ry: 420 }); pool(c, 900, 500, 260, { k: .3 });
    darkness(c, .93);
  } },
{ pt: 2, cam: 'ปากช่องลมมืดสนิท แสงไฟฉายสั่น เสียงถุงพลาสติกถูกบีบดังก้องออกมาจากข้างใน', amb: { duct: .75, drip: .4, drone: .7 }, grow: 1,
  seq: [{ w: 2 }, { s: 'ไม่มีเสียงตอบรับ' }, { w: 1, grow: .6 }, { a: 'plastic', g: 1, fx: 'duct' }, { s: 'มีเพียงเสียงแผ่วเบาคล้ายถุงพลาสติกถูกบีบช้าๆ ดังสะท้อนออกมาจากความมืดลึกเข้าไปในท่อ' }, { w: 2 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 1048, 552, lerp(2.4, 3.1, ease(p)));
    basement(c, 700, 1400, t); slimeTrail(c, 700, 1000, 596, t, 1); vent(c, 1000, 598, 96, 92, 1);
    const [jx, jy] = shk(t, 12, 5);
    beam(c, 760 + jx, 760 + jy, Math.atan2(552 - 760, 1048 - 760), { len: 500, sp: .2, k: .95 });
    c.pop(); darkness(c, .97);
  } },
{ pt: 2, cam: 'Wide: ห้องใต้ดินเงียบ เมือกหยดจากขอบช่องลม กานต์ค่อยๆ ถอยหลังออกห่าง', amb: { drip: .8, duct: .45, rain_int: .3, drone: .6 }, grow: .8,
  seq: [{ w: 2 }, { a: 'heart', g: .8 }, { w: 4 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 760, 430, 1.1);
    basement(c, 0, 1500, t); slimeTrail(c, 400, 1000, 596, t, 1); vent(c, 1000, 598, 96, 92, 1);
    const ph = (t * .5) % 1; drop(c, 1004, 508 + ph * ph * 90, 1.2, P.slime);
    const back = ease(seg(t, 2, d)), x = lerp(640, 380, back);
    const k = kan(c, { x, y: 600, s: 1.05, armA: .42 + nz(t * .6) * .05, walk: back > 0 && back < 1 ? -t * 3.2 : 0, amp: back > 0 && back < 1 ? .35 : 0, back: 1 });
    beam(c, ...k.tip, Math.atan2(560 - k.tip[1], 1040 - k.tip[0]), { len: 900, k: .95 });
    c.pop(); darkness(c, .96);
  } },

// ===== PART 3 · 04:00–07:00 =====
{ pt: 3, cam: 'กานต์ถอยหลังขึ้นบันไดสู่โถงชั้นสอง ไฟฉายเริ่มกะพริบถี่เพราะแบตใกล้หมด', amb: { rain_int: .35, drone: .55 }, grow: 1,
  seq: [{ a: 'step_boot', g: .5, fx: 'room' }, { w: 1 }, { s: 'ผมถอยหลังออกมาที่โถงบันไดชั้นสอง ไฟฉายในมือเริ่มกระพริบถี่เพราะแบตใกล้หมด' }, { a: 'flicker', g: .8 }, { w: 2 }],
  draw(c, t, p, M, d) {
    const u = ease(seg(t, 0, d - 1)), x = lerp(-420, 60, u), y = x < -80 ? 560 + (-80 - x) / 2 : 560;
    c.push(); cam(c, lerp(-200, 120, u), 470, 1.2);
    landing(c, t);
    const k = kan(c, { x, y, s: 1.05, dir: -1, back: 1, walk: -t * 3, amp: u < 1 ? .4 : 0, armA: .5 + nz(t * .7) * .12 });
    const fl = flick(t, seg(t, 2, d));
    beam(c, ...k.tip, k.ang, { len: 760, k: .96 * fl });
    c.pop(); darkness(c, .97);
  } },
{ pt: 3, cam: 'กานต์หยุดนิ่งบนชานพัก ได้ยินเสียงเหนือหัว กล้องค่อยๆ แพนขึ้นไปที่มุมผนังกับฝ้าเพดานที่มืดสนิท', amb: { rain_int: .3, drone: .7 }, grow: 1,
  seq: [{ w: 1.2 }, { s: 'แล้วผมก็ได้ยินเสียงบางอย่างอยู่เหนือหัว...' }, { a: 'squish', g: .35, fx: 'room' }, { w: .8 }, { s: 'ไม่ใช่บนเพดาน แต่เป็นตรงมุมที่ผนังกับฝ้าเพดานมาบรรจบกัน' }, { w: 1.5 }],
  draw(c, t, p, M, d) {
    const u = eio(seg(t, 2, d - .5));
    c.push(); cam(c, lerp(80, -20, u), lerp(470, 120, u), lerp(1.2, 1.5, u));
    landing(c, t);
    c.rect(-600, -600, 60, 1160, 'rgba(0,0,0,.25)'); // the corner where wall meets wall
    const k = kan(c, { x: 60, y: 560, s: 1.05, dir: -1, armA: .55, headUp: -lerp(0, .5, u), shake: .3, t });
    beam(c, ...k.tip, k.ang, { len: 700, k: .95 * flick(t, .6) });
    // pale fingertips curling over the edge where the wall meets the ceiling, barely caught by stray light
    const fk = seg(u, .55, 1);
    if (fk > 0) {
      for (let i = 0; i < 4; i++) { const x = -70 + i * 15, L = 22 + i % 2 * 8 + Math.sin(t * 1.4 + i) * 5 * fk; c.curve([[x, 34], [x + 3, 40 + L * .5], [x - 2 + Math.sin(t + i) * 3, 40 + L]], P.thing, 6); }
      pool(c, -40, 60, 120, { k: .28 * fk, haze: 0 });
    }
    c.pop(); darkness(c, .97);
  } },
{ pt: 3, cam: 'Low angle จากด้านหลัง: กานต์เงยหน้าขึ้น ยกไฟฉายส่องไปที่มุมเพดาน', amb: { drone: .8 }, grow: .6,
  seq: [{ a: 'heart', g: .75 }, { w: 1 }, { s: 'ผมเงยหน้าขึ้นส่องไฟ... แล้วเลือดในตัวแทบหยุดไหล' }, { w: 1.5 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 500, 380, 1, -.06);
    landing(c, t);
    const r = ease(seg(t, .5, 3));
    const k = kan(c, { x: 300, y: 860, s: 2.6, dir: 1, armA: lerp(.4, -1.05, r), headUp: lerp(0, -.75, r), shake: .5, t });
    beam(c, ...k.tip, k.ang, { len: 1100, k: .96 * flick(t, .45) });
    c.pop(); darkness(c, .97);
  } },
{ pt: 3, cam: 'Low angle เปิดเผยร่าง: สิ่งนั้นเกาะพับตัวซ้อนเป็นชั้นอยู่ในมุมอับใต้ฝ้าเพดาน คอพับย้อนไปด้านหลัง', amb: { drone: .85 }, grow: 1,
  seq: [{ a: 'hit', g: .65 }, { w: 1.6 }, { s: 'ไม่... แขนมัน...', who: KAN }, { w: 1 }, { s: 'ร่างนั้นเกาะอยู่ตรงมุมอับ แขนยาวผิดสัดส่วนพับงอซ้อนกันเป็นชั้นๆ เหมือนกระดาษที่ถูกพับทบไปมา' }, { a: 'breath_dry', g: .45, fx: 'room' }, { s: 'หัวเอียงตกมาแนบกับหัวไหล่จนคอพับย้อนไปด้านหลังโดยไม่หัก' }, { w: 1.5 }],
  draw(c, t, p, M, d) {
    const z = lerp(1, 1.12, ease(p)), vx = 640, vy = 250;
    c.push(); cam(c, vx, vy + 60, z, .05);
    c.poly([[-300, -400], [1600, -400], [vx, vy]], P.ceil);                 // ceiling
    c.poly([[-300, -400], [vx, vy], [vx, 1200], [-300, 1200]], P.wall);     // left wall
    c.poly([[1600, -400], [vx, vy], [vx, 1200], [1600, 1200]], P.wall2);    // right wall
    stains(c, -200, 320, 820, 500, 77, 10); stains(c, 660, 320, 820, 500, 79, 10);
    for (const [ax, ay] of [[-300, -400], [1600, -400], [vx, 1200]]) c.line(vx, vy, ax, ay, 'rgba(0,0,0,.45)', 4);
    c.push(); c.move(vx, vy); c.zoom(2.5); c.turn(.78); c.move(-60, -40); thing(c, wobble(POSE.fold, t, 1.6)); c.pop();
    const fl = flick(t, .5);
    beam(c, vx - 40, 980, -Math.PI / 2 + .04 + nz(t * .5) * .05, { len: 950, sp: .2, k: .97 * fl, spill: 0 });
    pool(c, vx, vy + 80, 240, { k: .55 * fl });
    c.pop(); darkness(c, .97);
  } },
{ pt: 3, cam: 'Extreme close-up: ใบหน้าซีดขาวไม่มีคิ้ว ดวงตาเบิกกว้างจ้องลงมา มุมปากค่อยๆ ฉีกกว้างเกินขากรรไกร', amb: { drone: .9 }, grow: .8,
  seq: [{ w: 1 }, { s: 'ใบหน้าซีดขาวไม่มีคิ้ว ไม่มีจมูกที่คมชัด มีเพียงดวงตาเบิกกว้างที่จ้องตรงลงมาที่ผม...' }, { m: 'g0' }, { a: 'squish', g: .4 }, { s: 'และมุมปากที่ค่อยๆ แยกออกกว้างเกินกว่าขากรรไกรปกติจะอ้าได้' }, { m: 'g1' }, { w: 2.5 }],
  draw(c, t, p, M, d) {
    c.rect(0, 0, W, H, P.ceil);
    const g = ease(seg(t, M.g0 ?? 99, (M.g1 ?? 99) + 1.5));
    const pose = { body: [520, -300, 10, 10, 0], neck: [[700, -200], [680, -100], [660, 0]], head: [640, 360, 260, 1.8 + nz(t * .3) * .05], gape: g, nw: 70, eyes: 1.15, limbs: [] };
    c.push(); c.move(0, 0); thing(c, pose, { lookX: 0 }); c.pop();
    const fl = flick(t, .4);
    pool(c, 640, 520, 640, { k: .93 * fl, ry: 520 });
    darkness(c, .96);
  } },
{ pt: 3, cam: 'Dutch angle: ร่างนั้นปล่อยตัวไหลย้วยลงมาตามผนังเหมือนเทียนละลาย แล้วตั้งหลักยืนบนพื้นในพริบตาโดยไม่มีเสียง', amb: { drone: .85 }, grow: 1,
  seq: [{ a: 'squish', g: .7, fx: 'room' }, { w: .6 }, { s: 'มันไม่ได้กระโดดลงมา มันแค่ปล่อยให้น้ำหนักตัวไหลลงมาตามผนัง...' }, { a: 'wet_slide', g: .8, fx: 'room' }, { s: 'ย้วยลงมาช้าๆ เหมือนเทียนไขที่ละลาย' }, { w: 1.2, grow: 1 }, { m: 'stand' }, { w: 1.4 }, { s: 'แล้วตั้งหลักยืนบนพื้นได้ในเสี้ยววินาทีโดยไม่มีเสียงเท้ากระแทกพื้นเลยแม้แต่น้อย' }, { w: 1.5 }],
  draw(c, t, p, M, d) {
    const st = M.stand ?? 99;
    c.push(); cam(c, 230, 300, 1.02, .2);
    c.rect(-400, -300, 1200, 1100, P.wall); stains(c, -400, 0, 1200, 560, 13, 18);
    c.poly([[-400, -300], [800, -300], [800, 6], [0, 0], [-400, 10]], P.ceil);
    c.rect(-400, 0, 400, 560, P.wall2); c.rect(-400, 560, 1200, 400, P.conc2);
    let pose;
    if (t < st) pose = lerpPose(POSE.fold, POSE.drip, eio(seg(t, .4, st - .3)));
    else pose = lerpPose(POSE.drip, POSE.stand, eio(seg(t, st, st + .45)));
    // wet trail left on the wall
    const trail = clamp(t / Math.max(1, st)); c.push(); c.alpha = .35; c.rect(20, 40, 40, 520 * trail, P.slime, 18); c.pop();
    thing(c, wobble(pose, t, t < st ? 2.2 : 1.2));
    const fl = flick(t, .5);
    beam(c, 640, 700, Math.atan2(300 - 700, 120 - 640) + nz(t * .6) * .08, { len: 1000, sp: .26, k: .96 * fl });
    c.pop(); darkness(c, .96);
  } },
{ pt: 3, cam: 'แสงไฟฉายส่องย้อนจากด้านล่าง: ร่างไร้กระดูกยืนในเงามืด เงาประหลาดขนาดใหญ่ทาบบนผนัง มันกระซิบ', amb: { drone: .8 }, grow: .8,
  seq: [{ w: 1.2 }, { a: 'breath_dry', g: .5, fx: 'room' }, { w: .8 }, { s: '...แคบ... เกินไป...', who: IT }, { w: 2.2 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 180, 330, 1.25 + p * .1);
    c.rect(-500, -300, 1400, 1000, P.wall); stains(c, -500, 0, 1400, 560, 19, 20); c.rect(-500, 560, 1400, 400, P.conc2);
    // giant shadow cast on the wall by the low light
    c.push(); c.alpha = .7; c.move(170, 560); c.zoom(1.55, 1.75); c.move(-150, -560); thing(c, wobble(POSE.stand, t, 2), { mono: '#121212' }); c.pop();
    const pose = wobble({ ...POSE.stand, gape: .1 + TALK.thing * .35, head: [208, 206, 26, .55 + Math.sin(t * .5) * .25] }, t, 1.6);
    thing(c, pose);
    beam(c, 230, 720, -Math.PI / 2 - .25, { len: 760, sp: .3, k: .92 * flick(t, .55) });
    c.pop(); darkness(c, .96);
  } },
{ pt: 3, cam: 'กานต์ถอยหลังไปชนราวบันได ตะโกนอย่างตื่นตระหนก แล้วหันหลังวิ่งหนี', amb: { drone: .75 },
  grow: .05, seq: [{ a: 'breath_kan', g: .8 }, { w: 1.4 }, { w: 1, grow: 1 }, { s: 'อย่าเข้ามานะ! แกเป็นตัวอะไร!', who: KAN }, { m: 'run' }, { a: 'run_stairs', g: 1, fx: 'room' }, { w: 2.5 }],
  draw(c, t, p, M, d) {
    const rn = M.run ?? 99;
    const rr = ease(seg(t, rn, rn + 2.4));
    c.push(); cam(c, lerp(560, 1000, rr), lerp(420, 330, rr), 1.05, -.04);
    landing(c, t);
    const bk = ease(seg(t, 0, 1.6)), running = seg(t, rn + .2, rn + 2.2);
    const kx = running > 0 ? lerp(760, 1250, running) : lerp(470, 760, bk), ky = kx > 980 ? 560 - (kx - 980) / 2 : 560;
    const k = kan(c, running > 0 ? { x: kx, y: ky, s: 1.05, dir: 1, run: 1, walk: t * 9, amp: 1, armA: .6 + Math.sin(t * 9) * .5, t } : { x: kx, y: 560, s: 1.05, dir: -1, back: 1, armA: .05 + nz(t * 2) * .1, shake: .7, t, mouth: TALK.kan, headUp: -.15, walk: -t * 4, amp: bk < 1 ? .4 : 0 });
    c.push(); c.move(lerp(-60, 60, ease(seg(t, 0, rn))), 0); c.zoom(.82, .82); c.move(0, 122); thing(c, wobble(POSE.stand, t, 1.8)); c.pop();
    beam(c, ...k.tip, k.ang, { len: 800, k: .94 * flick(t, .6) });
    c.pop(); darkness(c, .96);
  } },
{ pt: 3, cam: 'วิ่งหนีขึ้นบันได ลำแสงไฟฉายสะบัดไปมา ร่างไร้กระดูกไหลยืดตัวไล่ตามมาตามขั้นบันได', amb: { drone: .75 }, grow: .5,
  seq: [{ a: 'run_stairs', g: .9, fx: 'room' }, { w: 2 }, { a: 'wet_slide', g: .7, fx: 'room' }, { a: 'heart', g: .6 }, { w: 3.5 }],
  draw(c, t, p, M, d) {
    const u = seg(t, 0, d - .5), kx = lerp(980, 1500, u), ky = 560 - (kx - 980) / 2;
    c.push(); cam(c, kx - 60, ky - 80, 1.25, -.1);
    landing(c, t);
    // it flows up the steps behind him, stretched flat along the stairs, gaining
    const sx = kx - lerp(560, 230, ease(seg(t, .5, d))), sy = sx > 980 ? 560 - (sx - 980) / 2 : 560;
    c.push(); c.move(sx, sy); c.turn(1.12 + Math.sin(t * 3) * .05); c.zoom(.85, .85); c.move(-170, -560); thing(c, wobble(POSE.stand, t * 1.6, 6)); c.pop();
    pool(c, sx + 60, sy - 60, 170, { k: .38, haze: 0 });
    const k = kan(c, { x: kx, y: ky, s: 1.05, dir: 1, run: 1, walk: t * 10, amp: 1, armA: Math.sin(t * 6) * 1.1, t });
    beam(c, ...k.tip, k.ang, { len: 800, k: .95 * flick(t, .7) });
    c.pop(); darkness(c, .97);
  } },

// ===== PART 4 · 07:00–09:00 =====
{ pt: 4, cam: 'ห้องเก็บของชั้นบนสุด: กานต์กระแทกปิดประตู ลงกลอน ยันเก้าอี้เหล็กใต้ลูกบิด แล้วหลบหลังกองลังกระดาษ', amb: { rain_int: .3, drone: .5 }, grow: .6,
  tail: .6, seq: [{ a: 'door_lock', g: .9, fx: 'room', at: .5 }, { a: 'chair', g: .9, fx: 'room', at: 2.1 }, { a: 'boxes', g: .8, fx: 'room', at: 5.2 }, { w: .8 }, { s: 'ผมวิ่งหนีเข้าไปขังตัวเองในห้องเก็บของเล็กๆ ชั้นบนสุด' }, { a: 'breath_kan', g: .4 }, { s: 'ล็อกกลอนประตูแน่นหนา ยันเก้าอี้เหล็กไว้ใต้ลูกบิด แล้วนั่งตัวสั่นอยู่หลังกองลังกระดาษ' }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 640, 400, 1);
    storeroom(c);
    const shut = ease(seg(t, .1, .6));
    if (shut < 1) { c.rect(260, 400, 200, 220, '#050505'); c.rect(260, 400, lerp(30, 200, shut), 216, P.wood); }
    else door(c, 260, 620, 200, 220, { boltX: ease(seg(t, 1.9, 2.1)) }); // bolt slides home with the clip's second clack
    const ch = ease(seg(t, 2.4, 4.1)); // matches the scrape in the chair clip chair(c, lerp(620, 470, ch), 620, 1, lerp(0, -.42, ch));
    const go = seg(t, 3.5, 5.6), sitT = seg(t, 5.2, 6.2);
    const kx = lerp(520, 920, ease(go));
    const k = sitT > .5
      ? kan(c, { x: 920, y: 620, s: 1.05, dir: -1, sit: 1, hug: 1, torch: false, shake: .6, t })
      : kan(c, { x: t < 3.5 ? lerp(330, 520, seg(t, 0, 2)) : kx, y: 620, s: 1.05, dir: t < 3.5 ? -1 : 1, walk: t * 6, amp: go > 0 && go < 1 ? .6 : 0, armA: .35 + nz(t * 2) * .3, crouch: t > 1 && t < 3.5 ? .3 : 0 });
    storeBoxes(c);
    if (sitT > .5) { c.rect(612, 604, 30, 12, '#2f3336', 3); pool(c, 920, 520, 170, { k: .45 }); beam(c, 612, 610, Math.PI - .05, { len: 700, sp: .3, k: .9 * flick(t, .2) }); pool(c, 360, 520, 180, { k: .45 }); }
    else beam(c, ...k.tip, k.ang, { len: 760, k: .92 * flick(t, .4) });
    c.pop(); darkness(c, .96);
  } },
{ pt: 4, cam: 'ความเงียบ: กานต์นั่งตัวสั่นหลังกองลัง ไฟฉายวางบนพื้นส่องไปที่ประตู', amb: { rain_int: .25, drone: .45 }, grow: 1,
  tail: .6, seq: [{ w: .8 }, { s: 'ข้างนอกเงียบสนิท... นานเกือบนาทีที่ผมคิดว่าตัวเองรอดแล้ว' }, { a: 'heart', g: .45 }, { w: 1.5, grow: 1 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, lerp(700, 880, ease(p)), lerp(470, 510, p), lerp(1.3, 1.9, ease(p)));
    storeroom(c); door(c, 260, 620, 200, 220); chair(c, 470, 620, 1, -.42);
    kan(c, { x: 920, y: 620, s: 1.05, dir: -1, sit: 1, hug: 1, torch: false, shake: .5, t, headUp: .1 });
    storeBoxes(c);
    c.rect(612, 604, 30, 12, '#2f3336', 3);
    beam(c, 612, 610, Math.PI - .05, { len: 700, sp: .3, k: .9 }); pool(c, 360, 520, 180, { k: .45 }); pool(c, 920, 520, 170, { k: .5 });
    c.pop(); darkness(c, .96);
  } },
{ pt: 4, cam: 'กานต์เหลือบมองลงไปที่ช่องว่างใต้บานประตูสูงราวสามเซนติเมตร แล้วกระซิบทั้งน้ำตา', amb: { rain_int: .2, drone: .6 }, grow: .8,
  tail: .6, seq: [{ w: .6 }, { s: 'จนกระทั่งผมเหลือบไปมองที่ "ช่องว่างใต้บานประตู" สูงจากพื้นแค่ราวๆ สามเซนติเมตร' }, { m: 'k' }, { a: 'breath_kan', g: .4 }, { w: .3 }, { s: 'ไม่จริง... มันลอดมาไม่ได้... มันไม่มีทางลอดมาได้...', who: KAN }, { w: .5 }],
  draw(c, t, p, M, d) {
    const k = M.k ?? 99, gapShot = t > 3.2 && t < k + .2;
    if (!gapShot) {
      c.rect(0, 0, W, H, '#262626');
      kanFace(c, 640, 400, 1.3, { fear: t > k ? .9 : .6, look: [-.8, .9], mouth: TALK.kan * .5, t, sweat: .7, shake: .35, tear: seg(t, k, k + 3) });
      pool(c, 300, 700, 600, { k: .75, ry: 380 });
      darkness(c, .94);
    } else {
      c.push(); cam(c, 640, 560, 1);
      c.rect(-100, -100, 1500, 700, P.wood); for (let i = 0; i < 6; i++) c.rect(-100, 40 + i * 90, 1500, 5, 'rgba(0,0,0,.18)');
      c.rect(-100, 586, 1500, 16, '#030303');
      c.rect(-100, 602, 1500, 300, P.tile); for (let x = -100; x < 1500; x += 140) c.line(x, 602, x + (x - 640) * .8, 900, 'rgba(0,0,0,.2)', 2);
      beam(c, 1300, 760, Math.PI + .2, { len: 1400, sp: .35, k: .9 });
      c.pop(); darkness(c, .95);
    }
  } },
{ pt: 4, cam: 'Top-down: นิ้วสีซีดเรียวยาวสอดผ่านช่องใต้ประตู แบนราบไปกับพื้นกระเบื้อง ตามด้วยฝ่ามือและข้อมือที่บิดแบน', amb: { drone: .75 }, grow: 1,
  tail: .6, seq: [{ w: .6 }, { m: 'f0' }, { a: 'wet_slide', g: .8, fx: 'room' }, { s: 'ปลายนิ้วสีซีดเรียวยาวค่อยๆ สอดแทรกผ่านช่องว่างใต้บานประตูเข้ามาทีละนิ้ว...' }, { s: 'แบนราบไปกับพื้นกระเบื้องเหมือนแผ่นยางบางๆ' }, { m: 'palm' }, { a: 'squish', g: .6, fx: 'room' }, { s: 'ตามมาด้วยฝ่ามือที่แผ่กว้างออก และข้อมือที่บิดแบนจนลอดผ่านร่องแคบๆ นั้นเข้ามาได้ทั้งท่อน' }, { w: .8 }],
  draw(c, t, p, M, d) {
    c.push(); cam(c, 640, 360, lerp(1.05, 1.18, p));
    c.rect(-100, -100, 1500, 900, P.tile);
    for (let x = -100; x < 1400; x += 110) c.line(x, 180, x, 900, 'rgba(0,0,0,.2)', 2);
    for (let y = 180; y < 900; y += 110) c.line(-100, y, 1400, y, 'rgba(0,0,0,.2)', 2);
    c.rect(-100, -100, 1500, 270, P.wood2); c.rect(-100, 150, 1500, 22, P.wood); c.rect(-100, 172, 1500, 6, '#050505');
    const f0 = M.f0 ?? 99, fu = ease(seg(t, f0, (M.palm ?? 99) - .5)), pu = ease(seg(t, M.palm ?? 99, (M.palm ?? 99) + 6));
    // palm and wrist (flat, spread)
    if (pu > 0) { // the wrist squeezes flat out of the gap and the palm spreads like a sheet of rubber
      const by = 176 + 150 * pu;
      c.curve([[598, 172], [590, 176 + 50 * pu], [552, 176 + 110 * pu], [575, by], [640, by + 18 * pu], [705, by], [728, 176 + 110 * pu], [690, 176 + 50 * pu], [682, 172]], 'none', 0, P.thing, true);
      c.curve([[612, 178], [618, 176 + 60 * pu], [640, 176 + 90 * pu], [662, 176 + 60 * pu], [668, 178]], 'rgba(110,104,92,.4)', 5);
      ell(c, 615, 176 + 95 * pu, 26 * pu, 10 * pu, 'rgba(255,255,255,.14)');
    }
    for (let i = 0; i < 5; i++) {
      const x0 = 570 + i * 35, len = (i === 0 || i === 4 ? 150 : 200) * fu * (1 + .02 * Math.sin(t * 2 + i));
      if (len < 2) continue;
      const base = 176 + 140 * pu * (i === 0 || i === 4 ? .7 : 1);
      const sp = (i - 2) * 26 * pu;
      c.curve([[x0, base - 6], [x0 + sp * .5, base + len * .5], [x0 + sp + Math.sin(t + i) * 6, base + len]], P.thing, 16);
      ell(c, x0 + sp + Math.sin(t + i) * 6, base + len - 4, 6, 9, '#b9b19f');
    }
    beam(c, 1240, 820, Math.atan2(240 - 820, 640 - 1240), { len: 1100, sp: .3, k: .9 });
    c.pop(); darkness(c, .95);
  } },
{ pt: 4, cam: 'ร่างทั้งร่างไหลแบนลอดใต้ประตู ศีรษะแบนลู่กับพื้น แล้วค่อยๆ พองขยายคืนรูปทรงมนุษย์ที่บิดเบี้ยว', amb: { drone: .85 }, grow: 1,
  tail: .6, seq: [{ w: .5 }, { s: 'ประตูไม้หนาไม่เคยถูกเปิดออกเลยครับ... กลอนยังล็อกอยู่ เก้าอี้ยังยันอยู่' }, { a: 'wet_slide', g: .9, fx: 'room' }, { s: 'แต่ร่างทั้งร่างค่อยๆ ไหลแทรกผ่านรอยต่อและช่องว่างใต้บานประตูเข้ามาทีละส่วน' }, { m: 'inf' }, { a: 'squish', g: .9, fx: 'room' }, { s: 'ศีรษะแบนลู่ลงกับพื้นก่อนจะค่อยๆ พองขยายกลับคืนรูปทรงมนุษย์ที่บิดเบี้ยวอยู่ตรงหน้าผมในห้องมืด' }, { w: 1.2 }],
  draw(c, t, p, M, d) {
    const inf = M.inf ?? 99;
    c.push(); cam(c, 520, 440, lerp(1.25, 1.4, p));
    storeroom(c); door(c, 260, 620, 200, 220); chair(c, 470, 620, 1, -.42);
    // puddle pouring out from under the door
    const pour = ease(seg(t, 1.5, inf + 1)), rise = eio(seg(t, inf + .5, inf + 7));
    if (rise < .2) {
      const n = 14, pts = []; for (let i = 0; i < n; i++) { const a = Math.PI * i / (n - 1); pts.push([360 + Math.cos(a) * 160 * pour + nz(t + i) * 6, 622 + Math.sin(a) * 60 * pour + nz(t * 1.3 + i, 2) * 3]); }
      if (pour > .02) { c.curve([[200, 620], ...pts, [520, 620]], 'none', 0, P.thing, false); ell(c, 360, 640 * 1 + 0, 40 * pour, 10 * pour, P.thingD); }
      if (pour > .5) { const e = (pour - .5) * 2; ell(c, 330, 636, 7 * e, 4 * e, P.eye); ell(c, 390, 636, 7 * e, 4 * e, P.eye); ell(c, 330, 636, 2, 2, '#000'); ell(c, 390, 636, 2, 2, '#000'); }
    }
    if (rise >= .2 || t > inf + 1.5) {
      const r = clamp((rise - .0) / 1), sy = lerp(.06, 1, r);
      c.push(); c.move(380, 620); c.zoom(lerp(1.6, .95, r), sy * .95); c.move(-170, -560);
      thing(c, wobble({ ...POSE.stand, head: [208, 206, 26, .55 + (1 - r) * 1.2] }, t, 3 * (1 - r) + 1.2)); c.pop();
    }
    kan(c, { x: 920, y: 620, s: 1.05, dir: -1, sit: 1, hug: 1, torch: false, shake: .8, t });
    storeBoxes(c);
    c.rect(612, 604, 30, 12, '#2f3336', 3);
    beam(c, 612, 610, Math.PI - .05, { len: 700, sp: .3, k: .9 * flick(t, .35) }); pool(c, 380, 560, 200, { k: .45 }); pool(c, 920, 520, 170, { k: .4 });
    c.pop(); darkness(c, .96);
  } },
{ pt: 4, cam: 'ระดับพื้น ระยะประชิด: หัวของมันเอียงจนแก้มแนบพื้น จ้องหน้ากานต์ใกล้ๆ กระซิบจบ กานต์กรีดร้องสุดเสียง แล้วตัดมืดสนิท', amb: { drone: .9 }, grow: .3,
  tail: .4, seq: [{ w: .6 }, { a: 'breath_dry', g: .55 }, { w: .3 }, { s: '...ข้างในนี้... อุ่นดีนะ...', who: IT }, { w: .35 }, { m: 'sc' }, { a: 'scream', g: 1, fx: 'room' }, { w: 1.5 }, { m: 'bo' }, { a: 'squish', g: .8 }, { w: 2.1 }],
  draw(c, t, p, M, d) {
    const bo = M.bo ?? 99;
    if (t > bo) { c.rect(0, 0, W, H, '#000'); return; }
    c.rect(0, 0, W, H, P.plaster); c.rect(0, 520, W, 200, P.tile);
    const sc = M.sc ?? 99, scr = t > sc ? clamp((t - sc) / .15) : 0; // the scream: mouth wide, whole body jolts
    kan(c, { x: 1180 + scr * nz(t * 9) * 14, y: 560, s: 2.2, dir: -1, sit: 1, hug: 1, torch: false, shake: .9 + scr * 2, t, mouth: scr * (.85 + .15 * Math.sin(t * 23)), headUp: scr * .25 });
    const pose = { body: [300, 700, 260, 90, 0], neck: [[300, 640], [380, 560], [520, 500]], head: [600, 400, 190, Math.PI / 2 + .1 + nz(t * .4) * .03], gape: .12 + TALK.thing * .4, nw: 60, eyes: 1.2, limbs: [{ p: [[260, 640], [500, 690], [800, 670], [1000, 700], [1080, 690]], w: 30, f: 70, sp: 1.2 }] };
    thing(c, pose, { lookX: 1 });
    pool(c, 520, 560, 560, { k: .8, ry: 300, col: P.beam });
    if (scr) pool(c, 1090, 440, 230, { k: .4 * scr, ry: 240, col: P.beam }); // spill catches Kan's face as he screams
    darkness(c, .93);
  } },
{ pt: 4, cam: 'เช้าวันรุ่งขึ้น: คนงานงัดประตูเข้ามา แสงเช้าส่องเข้าห้อง กองเสื้อผ้าทำงานพับเรียบร้อยกลางห้อง รองเท้าบูทหัวเหล็กวางข้างประตู', amb: { morning: .7 }, grow: 1,
  seq: [{ w: 1 }, { a: 'crowbar', g: 1.1, fx: 'room' }, { w: 2.4 }, { s: 'เช้าวันรุ่งขึ้น คนงานรื้อถอนงัดประตูห้องเก็บของเข้าไป...' }, { s: 'พวกเขาพบแค่กองเสื้อผ้าทำงานของผมพับซ้อนกันเป็นระเบียบอยู่กลางห้อง' }, { s: 'ส่วนรองเท้าบูทหัวเหล็กวางเรียงอยู่ข้างประตู...' }, { s: 'โดยไม่มีร่องรอยการต่อสู้ และไม่มีใครหาตัวผมเจออีกเลย' }, { w: .6 }],
  draw(c, t, p, M, d) {
    const op = ease(seg(t, 4.3, 5.1)); // door bursts open on the crowbar clip's bang (≈3.5 s into it)
    c.push(); cam(c, lerp(600, 640, p), 430, lerp(1.05, 1.15, p));
    storeroom(c);
    c.rect(260, 400, 200, 220, '#c9cfd1'); c.rect(260, 400, lerp(200, 24, op), 216, P.wood);
    if (op > .3) { c.push(); c.alpha = op; c.move(380, 620); c.rect(-22, -170, 44, 120, '#2c2a26'); ell(c, 0, -190, 20, 22, '#2c2a26'); c.path('M-24 -200 Q0 -232 24 -200 Z', '#7d6a2f'); c.rect(-20, -50, 16, 50, '#2c2a26'); c.rect(6, -50, 16, 50, '#2c2a26'); c.pl([[20, -120], [50, -40]], '#3a3a3a', 6); c.pop(); }
    chair(c, 560, 620, 1, .9);
    // folded clothes in the middle of the room, boots by the door
    c.rect(620, 588, 150, 30, P.suit, 4); c.rect(630, 566, 130, 24, P.suitD, 4); c.rect(640, 548, 110, 20, P.vest, 4); c.rect(640, 556, 110, 5, P.stripe); c.path('M660 548 Q695 520 730 548 Z', P.cap);
    c.rect(480, 596, 34, 24, P.boot, 4); c.rect(518, 596, 34, 24, P.boot, 4); c.rect(480, 610, 46, 10, P.boot, 3); c.rect(518, 610, 46, 10, P.boot, 3);
    storeBoxes(c);
    for (let i = 0; i < 26; i++) { const x = 300 + rnd(i) * 400 + Math.sin(t * .3 + i) * 20, y = 300 + ((rnd(i * 3) * 300 + t * 6) % 320); c.push(); c.alpha = .35 * op; ell(c, x, y, 1.6, 1.6, '#fff'); c.pop(); }
    if (op > 0) { slab(c, [[260, 400], [460, 400], [900, 760], [200, 760]], { k: .85 * op, col: P.day, haze: .14 }); pool(c, 640, 560, 520, { k: .55 * op, col: P.day }); }
    c.pop(); darkness(c, .9);
  } },
{ pt: 4, cam: 'มุมต่ำระดับพื้น: ประตูปิดในห้องมืด แสงลอดช่องใต้บานประตู มีบางอย่างไถลผ่าน — ตัดดำ ชื่อเรื่อง', amb: { drone: .7, rain_int: .2 }, grow: 1,
  tail: .5, seq: [{ w: .8 }, { s: 'แต่ถ้าคืนไหนคุณอยู่ในห้องปิดตาย แล้วได้ยินเสียงเหมือนผ้าเปียกไถลอยู่ใต้บานประตู...' }, { m: 'pass' }, { a: 'wet_slide', g: .8, fx: 'room' }, { s: 'อย่าก้มลงไปมองช่องว่างข้างล่างเด็ดขาดครับ' }, { s: 'เพราะบางอย่าง... ไม่ต้องการเปิดประตู เพื่อเข้ามาอยู่กับคุณ' }, { m: 'end' }, { w: 4.5 }],
  draw(c, t, p, M, d) {
    const end = M.end ?? 99, ps = M.pass ?? 99;
    c.push(); cam(c, 640, 560, lerp(1, 1.6, ease(seg(t, 0, end))));
    c.rect(-200, -200, 1700, 800, P.wood2); c.rect(340, 120, 600, 466, P.wood); c.rect(370, 150, 540, 180, 'rgba(0,0,0,.15)'); c.rect(370, 360, 540, 200, 'rgba(0,0,0,.15)');
    c.rect(-200, 590, 1700, 300, P.tile);
    // light under the door, interrupted by something passing on the other side
    const sx = lerp(300, 1000, seg(t, ps, ps + 3));
    c.rect(340, 586, 600, 6, '#e9d7a4');
    if (t > ps && t < ps + 3) c.rect(sx - 90, 585, 180, 8, '#050505');
    pool(c, 640, 592, 330, { k: t > ps && t < ps + 3 ? .3 : .6, ry: 40, col: '#e9d7a4', haze: .2 }); pool(c, 640, 420, 520, { k: .22, ry: 260 });
    c.pop(); darkness(c, .95);
    const tk = seg(t, end + .5, end + 2);
    if (tk > 0) { fadeBlack(c, tk); c.push(); c.alpha = seg(t, end + 1.8, end + 3.2) * (1 - seg(t, d - 1, d)); c.text('มนุษย์ที่ไม่มีกระดูก', 640, 340, 54, '#d9d3c4', 'center', 300); c.alpha *= .6; c.text('จบ', 640, 408, 22, '#8a8f96'); c.pop(); }
  } },
];
