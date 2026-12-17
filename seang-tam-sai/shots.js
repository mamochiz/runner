// ===== Shot list: 10 ฉาก 44 ช็อต =====
// d = วินาทีตามสตอรี่บอร์ด, cd = วินาทีฉบับย่อ
// ev: {t, a:clip, fx:'dry'|'speaker'|'phone'|'far'|'whisper'|'radio', g, off, who, txt}  |  {t, kill:1}  |  {t, amb, g, f}
// amb: [[name, gain], ...] ambience beds for the shot
const V = (t, a, fx, who, txt, g = 1, o = {}) => ({ t, a, fx, who, txt, g, ...o });
const X = (t, a, g = 1, cap, o = {}) => ({ t, a, fx: 'dry', g, cap, ...o });
const KILL = t => ({ t, kill: 1 });
const AMB = (t, amb, g, f = .4) => ({ t, amb, g, f });

const SCENES = [
  { n: 1, name: 'ชื่อสุดท้าย', place: 'ห้องประกาศ กลางคืน สามปีก่อน', act: 'องก์ 1: เข้าหมู่บ้าน' },
  { n: 2, name: 'ป้ายทางเข้า', place: 'ถนนลูกรังและบ้านยายแก้ว เย็น', act: 'องก์ 1: เข้าหมู่บ้าน' },
  { n: 3, name: 'สายที่ขาด', place: 'หอกระจายข่าวและห้องประกาศ พลบค่ำ', act: 'องก์ 1: เข้าหมู่บ้าน' },
  { n: 4, name: 'คืนแรก', place: 'บ้านยายแก้วและถนนกลางหมู่บ้าน 02.40 น.', act: 'องก์ 2: เสียงเรียกชื่อ' },
  { n: 5, name: 'ไม่เคยมีคนชื่อนี้', place: 'บ้านลุงชมและทางเข้าหมู่บ้าน เช้า', act: 'องก์ 2: เสียงเรียกชื่อ' },
  { n: 6, name: 'เสียงในช่องว่าง', place: 'ในรถตู้ บ่ายแก่ รถสตาร์ตไม่ติด', act: 'องก์ 2: เสียงเรียกชื่อ' },
  { n: 7, name: 'คืนที่สอง', place: 'บ้านยายแก้วและทุ่งหลังบ้าน 02.40 น.', act: 'องก์ 2: เสียงเรียกชื่อ' },
  { n: 8, name: 'ห้องประกาศ', place: 'ต่อเนื่องจากฉาก 7', act: 'องก์ 3: ครบจำนวน' },
  { n: 9, name: 'รถเที่ยวเช้า', place: 'ถนนใหญ่หน้าหมู่บ้าน เช้า', act: 'องก์ 3: ครบจำนวน' },
  { n: 10, name: 'ช่างคนใหม่', place: 'ทางเข้าหมู่บ้าน ไม่ระบุเวลา', act: 'องก์ 3: ครบจำนวน' },
];

const N = PAL.night, D = PAL.day, K = PAL.dusk, A = PAL.aft, L = PAL.limbo;
const ROOM = '#0a101c', ROOM2 = '#060a12';
const NAMES = ['นางบุญมา', 'นายสี', 'นางคำปุน', 'นายแดง', 'นางสมศรี', 'ด.ช.ต้อม', 'นายเคน', 'นางจันทร์', 'นายพร', 'นางทองใบ', 'นายสาย', 'นางอ่อน'];

// shared interior: the announcement room
function roomBg(c, p, lamp = .5, winInner) {
  fill(c, ROOM);
  windowFrame(c, 820, 90, 300, 230, '#04060b', winInner || (() => { sky(c, N, 320); stars(c, 30, 0); speakerPole(c, 990, 330, 200, .6, N.sil); }));
  glow(c, 400, 420, 520, `rgba(90,115,160,${.18 * lamp})`);
}

const SHOTS = [
// ---------------- ฉาก 1 ----------------
{ id: '1.1', sc: 1, d: 15, cd: 7, desc: 'ระยะใกล้มาก: ไมค์เก่า ไฟแดงติด มือสั่นถือรายชื่อ',
  amb: [['hiss', .05], ['night', .12]],
  ev: [V(.6, 'l_1_1a', 'dry', 'ผู้ใหญ่ทอง', 'นางบุญมา…'), V(4.2, 'l_1_1b', 'dry', 'ผู้ใหญ่ทอง', 'นายสี…')],
  draw(c, t, p) {
    cam(c, 1 + p * .08, 640, 380);
    roomBg(c, p, .6); table(c, 560, ROOM2);
    micStand(c, 470, 560, 2.1, true, -.25);
    const [sx, sy] = shake(t, 2.2, 14);
    hand(c, 1060 + sx, 470 + sy, 1.5, '#2e3a55', -.15);
    paper(c, 930 + sx, 360 + sy, 300, 380, -.08, [{ t: 'รายชื่อลูกบ้าน', w: 600 }, ...NAMES.slice(0, 7).map((n, i) => ({ t: `${i + 1}. ${n}`, hl: (t < 4 ? 0 : 1) === i }))], { bg: '#8e97a8' });
  } },
{ id: '1.2', sc: 1, d: 15, cd: 9, desc: 'ระยะกลางจากด้านหลัง: ผู้ใหญ่ทองนั่งคนเดียว — หลังทุกชื่อมีเสียงตอบจากที่ไกล',
  amb: [['hiss', .05], ['night', .14]],
  ev: [V(.3, 'l_far_1', 'far', 'เสียงจากที่ไกล', 'อยู่'), V(2.8, 'l_1_1c', 'dry', 'ผู้ใหญ่ทอง', 'นางคำปุน…'), V(5.4, 'l_far_3', 'far', 'เสียงจากที่ไกล', 'อยู่')],
  draw(c, t, p) {
    cam(c, 1.02 - p * .02, 640, 360);
    roomBg(c, p, .5); table(c, 470, ROOM2);
    micStand(c, 640, 470, 1, true, -.1);
    chair(c, 640, 700, 1.2, 0, '#030509');
    person(c, 640, 700, { s: 2.2, col: '#030509', sitting: true, hunch: -.08 });
    glow(c, 640, 380, 220, 'rgba(120,140,180,.08)');
  } },
{ id: '1.3', sc: 1, d: 20, cd: 9, desc: 'ระยะใกล้: เขาวางกระดาษและปิดสวิตช์ ไฟดับ แต่ลำโพงยังดัง',
  amb: [['hiss', .05], ['night', .12]],
  ev: [X(1.0, 'sfx_switch', .9, '[เสียงสวิตช์]'), AMB(1.05, 'hiss', 0, .02), X(1.6, 'sfx_hum', .5, '[ลำโพงฮัม]'),
       V(2.6, 'l_1_3_call', 'speaker', 'ลำโพง (เสียงผู้ใหญ่ทองเอง)', 'นายทอง…', 1.1),
       V(6.3, 'l_1_3_ans', 'dry', 'ผู้ใหญ่ทอง', 'อยู่', .9), KILL(7.9)],
  draw(c, t, p) {
    cam(c, 1.1, 640, 400);
    const on = t < 1.0;
    roomBg(c, p, on ? .6 : .15); table(c, 520, ROOM2);
    if (!on) fill(c, 'rgba(0,0,0,.35)');
    micStand(c, 380, 520, 1.6, on, -.2);
    paper(c, 820, lerp(380, 560, ease(seg(t, 0, 1))), 260, 160, .12, NAMES.slice(0, 3).map(n => ({ t: n })), { bg: '#7c8597', fs: 20 });
    // switch panel
    c.fillStyle = '#121722'; rr(c, 1000, 400, 120, 160, 6); c.fill();
    c.fillStyle = '#2a3242'; rr(c, 1045, on ? 430 : 480, 30, 50, 4); c.fill();
    hand(c, 1150, on ? 450 : 500, 1, '#26314a', Math.PI * .95);
    if (t > 2.6 && t < 6) glow(c, 970, 180, 80, 'rgba(150,170,210,.15)'); // speaker outside "breathing"
  } },
{ id: '1.4', sc: 1, d: 10, cd: 7, desc: 'ระยะไกล: เก้าอี้ว่าง ยังหมุนอยู่ ตัดดำ ขึ้นชื่อเรื่อง — เงียบสนิท',
  amb: [], ev: [X(0, 'sfx_chair', .35)],
  draw(c, t, p) {
    if (p < .5) {
      roomBg(c, p, .1); table(c, 430, ROOM2); fill(c, 'rgba(0,0,0,.4)');
      micStand(c, 640, 430, .8, false, -.1);
      chair(c, 640, 640, 1, t * 2.5 * (1 - p * 1.6), '#020408');
    } else {
      blackCard(c);
      c.globalAlpha = ease(seg(p, .55, .75)) * (1 - seg(p, .93, 1));
      txt(c, 'เสียงตามสาย', 640, 340, 96, '#e2dfd3', 'center', 300);
      txt(c, 'หนังสั้นสยองขวัญ', 640, 430, 22, '#6f7888');
      c.globalAlpha = 1;
    }
  }, post: { grain: .05 } },

// ---------------- ฉาก 2 ----------------
{ id: '2.1', sc: 2, d: 20, cd: 8, desc: 'ระยะไกล: รถตู้ผ่านทุ่งแห้ง เสาลำโพงเรียงริมทาง — เพลงวิทยุค่อยๆ กลายเป็นซ่า',
  amb: [['insects', .18], ['hiss', .0]],
  ev: [V(0, 'sfx_radio', 'radio', null, null, .55, { cap: '[เพลงลูกทุ่งจากวิทยุ]', fadeTo: [0, 7] }), AMB(2, 'hiss', .2, 5)],
  draw(c, t, p) {
    sky(c, D, 420); ground(c, D, 420);
    c.fillStyle = D.far; c.fillRect(-200, 400, W + 400, 25);
    for (let i = 0; i < 7; i++) { const x = 120 + i * 210 - p * 60; speakerPole(c, x, 470, 150 - i * 5, .55, D.mid); }
    wires(c, [...Array(7)].map((_, i) => [120 + i * 210 - p * 60, 320 + i * 5]), D.mid, 12);
    c.fillStyle = '#b4a36a'; c.fillRect(-200, 480, W + 400, 50);
    grass(c, 560, D.mid, t, 140, 26, 3); grass(c, 720, D.far, t, 160, 40, 7);
    van(c, lerp(-200, 1450, p), 520, .9, '#d6d0bd', '#8d8872', t * 8);
    glow(c, 640, 200, 600, 'rgba(255,245,210,.1)');
  }, post: { vig: .45 } },
{ id: '2.2', sc: 2, d: 25, cd: 6, desc: 'ในรถ: ต้นคุยโทรศัพท์ บอยขับ',
  amb: [['engine', .28], ['insects', .08]],
  ev: [V(.4, 'l_2_2_thong', 'phone', 'ผู้ใหญ่ทอง (ในสาย)', 'เสร็จแล้ว ผมจะขานชื่อจ่ายเงินเองครับ'), V(3.6, 'l_2_2_ton', 'dry', 'ต้น', 'ครับ ครับ')],
  draw(c, t, p) {
    const [sx, sy] = shake(t, 1.6, 5); cam(c, 1, 640, 360, sx, sy);
    sky(c, D, 400); ground(c, D, 400);
    for (let i = 0; i < 5; i++) { const x = ((i * 420 - t * 260) % 1700 + 1700) % 1700 - 200; speakerPole(c, x, 420, 130, .5, D.mid); }
    // cabin
    c.fillStyle = '#2f2a1e'; c.fillRect(-200, -200, W + 400, 130); c.fillRect(-200, 470, W + 400, 400);
    c.fillRect(-200, -100, 120, 700); c.fillRect(1360, -100, 120, 700); c.fillRect(600, -100, 60, 600);
    person(c, 330, 720, { s: 2.6, col: '#3c3524' }); // Boy driving
    c.strokeStyle = '#1e1a12'; c.lineWidth = 18; c.beginPath(); c.ellipse(330, 520, 120, 40, 0, 0, Math.PI * 2); c.stroke();
    person(c, 960, 740, { s: 2.8, col: '#3c3524', cap: true, armUp: [16, -105] }); // Ton on phone
    rr(c, 975, 410, 18, 50, 4); c.fillStyle = '#1b1812'; c.fill();
  }, post: { vig: .5 } },
{ id: '2.3', sc: 2, d: 35, cd: 9, desc: 'แพนจากรถไปหยุดที่ป้าย "บ้านหนองเงียบ ประชากร 47 คน" เลข 7 สียังใหม่',
  amb: [['insects', .3]],
  ev: [X(0, 'sfx_gravel', .6, '[ล้อบดกรวด]'), AMB(6.2, 'insects', 0, .05), { t: 6.2, cap: '[เสียงแมลงหยุดพร้อมกัน]' }],
  draw(c, t, p) {
    const k = ease(p); cam(c, lerp(1, 2.1, ease(seg(p, .55, 1))), lerp(420, 1020, k), lerp(380, 330, k));
    sky(c, D, 400); ground(c, D, 400);
    c.fillStyle = '#b6a46b'; c.fillRect(-400, 470, W + 800, 60);
    grass(c, 470, D.mid, t, 150, 24, 4); grass(c, 640, D.far, t, 150, 30, 8);
    van(c, lerp(80, 420, ease(seg(t, 0, 5))), 520, .8, '#d6d0bd', '#8d8872', lerp(0, 12, ease(seg(t, 0, 5))));
    sign(c, 1020, 470, 1, 47, D, { fresh: true });
  }, post: { vig: .45 } },
{ id: '2.4', sc: 2, d: 25, cd: 6, desc: 'ระยะกลาง: ต้นเรียกหน้าบ้าน ยายแก้วโผล่มา เคาะเสาสองครั้ง',
  amb: [['insects', 0]],
  ev: [V(.6, 'l_2_4', 'dry', 'ต้น', 'ยายแก้ว ใช่ไหมครับ'), X(4.3, 'sfx_knock2', 1, '[ก๊อก ก๊อก]')],
  draw(c, t, p) {
    sky(c, D, 470); ground(c, D, 470);
    house(c, 760, 520, 1.5, D.mid, '#2b2618');
    person(c, 330, 640, { s: 1.7, col: D.sil, cap: true, face: 1, armUp: t < 3 ? [30, -95] : undefined });
    const peek = ease(seg(t, 2.4, 3.6));
    const knock = (t > 4.3 && t < 4.42) || (t > 4.57 && t < 4.69);
    if (peek > 0) person(c, lerp(900, 840, peek), 520, { s: 1.3, col: '#2a2418', bun: true, hunch: -.15, armUp: [knock ? -46 : -40, knock ? -55 : -40] });
    line(c, 790, 520, 790, 380, D.mid, 9);
  }, post: { vig: .45 } },
{ id: '2.5', sc: 2, d: 15, cd: 5.5, desc: 'ระยะใกล้: กระดานเขียนว่า "กลางคืน ใครเรียก อย่าขาน"',
  amb: [],
  ev: [V(2.6, 'l_2_5', 'dry', 'บอย', 'รับน้องเหรอพี่', .9)],
  draw(c, t, p) {
    cam(c, 1 + p * .05, 640, 360);
    fill(c, '#5f5640');
    c.fillStyle = '#2b2a24'; rr(c, 300, 100, 680, 480, 10); c.fill();
    c.strokeStyle = '#6d5a3a'; c.lineWidth = 22; c.stroke();
    ['กลางคืน', 'ใครเรียก', 'อย่าขาน'].forEach((s, i) => txt(c, s, 640, 220 + i * 120, 92, '#d9d6c8', 'center', 300));
    hand(c, 230, 560, 1.4, '#7a6b4b', 0); hand(c, 1050, 560, 1.4, '#7a6b4b', Math.PI);
  }, post: { vig: .55 } },

// ---------------- ฉาก 3 ----------------
{ id: '3.1', sc: 3, d: 20, cd: 5.5, desc: 'มุมเงย: ต้นปีนเสา ลำโพงสี่ดอกหันสี่ทิศ — ลมผ่านปากลำโพงคล้ายเสียงหายใจ',
  amb: [['wind', .55]],
  ev: [X(0, 'sfx_climb', .6), { t: 1.2, cap: '[ลมผ่านปากลำโพง… คล้ายเสียงหายใจ]' }],
  draw(c, t, p) {
    sky(c, K, H);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(30,32,40,.35)'; c.beginPath(); c.ellipse(((i * 380 + t * 12) % 1700) - 200, 120 + i * 60, 220, 30, 0, 0, Math.PI * 2); c.fill(); }
    c.save(); c.translate(640, 760); c.scale(1, 1);
    line(c, 0, 0, 0, -620, K.sil, 22);
    for (let i = 0; i < 12; i++) line(c, -18, -40 - i * 48, 18, -40 - i * 48, K.sil, 5);
    c.restore();
    speakerPole(c, 640, 760, 640, 2.4, K.sil, Math.sin(t * 1.1), 'rgba(140,130,110,.25)');
    person(c, 655, lerp(720, 420, ease(p)), { s: 1.3, col: K.sil, cap: true, armUp: [10, -150] });
  } },
{ id: '3.2', sc: 3, d: 30, cd: 4.5, desc: 'ระยะใกล้: ปลายสายขาด สนิมเขียว มีใยแมงมุมเกาะ',
  amb: [['wind', .3]],
  ev: [V(1.6, 'l_3_2', 'dry', 'ต้น', 'ขาดมาเป็นปีแล้ว')],
  draw(c, t, p) {
    cam(c, 1 + p * .1, 640, 360);
    sky(c, K, H);
    c.strokeStyle = '#141310'; c.lineWidth = 30; c.beginPath(); c.moveTo(-100, 500); c.quadraticCurveTo(300, 420, 640, 380); c.stroke();
    // frayed end + verdigris
    for (let i = 0; i < 9; i++) line(c, 640, 380, 690 + rnd(i) * 70, 340 + rnd(i + 3) * 90, i % 2 ? '#4e7a64' : '#6b8f6a', 4);
    circle(c, 650, 380, 14, '#3e5e4c');
    c.strokeStyle = 'rgba(210,210,200,.35)'; c.lineWidth = 1;
    for (let r = 1; r < 6; r++) { c.beginPath(); for (let a = 0; a <= 8; a++) { const an = a / 8 * Math.PI * 1.4 - 1.2; const x = 720 + Math.cos(an) * r * 26, y = 380 + Math.sin(an) * r * 26; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let a = 0; a < 8; a++) { const an = a / 8 * Math.PI * 1.4 - 1.2; line(c, 720, 380, 720 + Math.cos(an) * 150, 380 + Math.sin(an) * 150, 'rgba(210,210,200,.3)', 1); }
    hand(c, 470, 470, 1.6, '#2c2a22', -.2);
  } },
{ id: '3.3', sc: 3, d: 30, cd: 7.5, desc: 'ห้องประกาศ: ต้นเสียบเครื่องของตัวเอง ทดสอบไมค์ บอยฟังข้างนอก',
  amb: [['hiss', .03], ['insects', .1]],
  ev: [V(.8, 'l_3_3_ton', 'dry', 'ต้น', 'ทดสอบ หนึ่ง สอง สาม… บอย ได้ยินไหม'), V(.85, 'l_3_3_ton', 'speaker', null, null, .35),
       V(5.6, 'l_3_3_boy', 'far', 'บอย (ข้างนอก)', 'ได้ยินครับพี่!', 1.6)],
  draw(c, t, p) {
    roomBg(c, p, .7, () => { sky(c, K, 320); person(c, 1000, 330, { s: .9, col: K.sil, armUp: t > 5.6 ? [26, -110] : undefined }); speakerPole(c, 900, 330, 200, .5, K.sil); });
    table(c, 500, ROOM2);
    micStand(c, 420, 500, 1.3, true, -.15);
    // Ton's own gear (laptop with cool screen)
    c.fillStyle = '#0d121c'; rr(c, 560, 390, 220, 110, 6); c.fill(); c.fillStyle = '#3d5878'; c.fillRect(572, 400, 196, 80);
    waveform(c, 580, 410, 180, 60, t, { blocks: 3, col: '#a9c4e0' });
    person(c, 700, 760, { s: 2.6, col: '#06090f', cap: true, back: true });
    line(c, 560, 470, 470, 495, '#1d2533', 3);
  } },
{ id: '3.4', sc: 3, d: 25, cd: 6, desc: 'ระยะกลาง: ลุงชมยืนถือขวดเหล้าที่ประตู',
  amb: [['insects', .14]],
  ev: [V(1.0, 'l_3_4', 'dry', 'ลุงชม', 'เมียลุงเรียกทุกคืนเลย… เสียงยังหวานเหมือนเดิม')],
  draw(c, t, p) {
    fill(c, ROOM);
    c.fillStyle = K.s2; c.fillRect(430, 120, 420, 600);
    const g = c.createLinearGradient(0, 120, 0, 720); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(430, 120, 420, 600);
    person(c, 640 + Math.sin(t * .9) * 8, 720, { s: 2.8, col: '#0a0b0e', hunch: Math.sin(t * .9) * .05, bottle: true });
    c.fillStyle = '#05070c'; c.fillRect(380, 80, 50, 700); c.fillRect(850, 80, 50, 700); c.fillRect(380, 80, 520, 40);
  } },
{ id: '3.5', sc: 3, d: 15, cd: 4.5, desc: 'ระยะใกล้: ต้นถอดปลั๊กแล้วเดินออก ไฟแดงที่ไมค์ยังติด — ซ่าเบาๆ แบบเดียวกับฉาก 1',
  amb: [['hiss', .06], ['insects', .06]],
  ev: [{ t: .9, cap: '[ถอดปลั๊ก]' }],
  draw(c, t, p) {
    cam(c, 1.15, 560, 420);
    roomBg(c, p, lerp(.6, .1, seg(t, 1, 3))); table(c, 520, ROOM2);
    fill(c, `rgba(0,0,0,${.4 * seg(t, 1, 3)})`);
    micStand(c, 520, 520, 1.6, true, -.15);
    const pull = ease(seg(t, .4, 1.2));
    line(c, 700, 520, lerp(760, 900, pull), 500, '#1d2533', 4);
    hand(c, lerp(820, 960, pull), 500, 1.1, '#26314a', Math.PI);
    if (t > 1.5) person(c, lerp(400, 1500, seg(t, 1.5, 3.8)), 900, { s: 3.4, col: '#020307', walk: t * 7 });
  } },

// ---------------- ฉาก 4 ----------------
{ id: '4.1', sc: 4, d: 20, cd: 7, desc: 'ระยะใกล้: นาฬิกาเปลี่ยนเป็น 02:40 ต้นลืมตา',
  amb: [['night', .2]],
  ev: [X(1.5, 'sfx_clock', .4), X(2.3, 'sfx_hum', .6, '[ลำโพงฮัม]'), V(3.4, 'l_4_1', 'speaker', 'ลำโพง (เสียงชาย)', 'ขานชื่อลูกบ้าน', 1.1)],
  draw(c, t, p) {
    fill(c, '#03050a');
    c.fillStyle = '#0a0f1a'; rr(c, 160, 300, 300, 140, 12); c.fill();
    txt(c, t < 1.5 ? '02:39' : '02:40', 310, 372, 86, '#7fb0c8', 'center', 600, 'Chakra Petch');
    glow(c, 310, 370, 220, 'rgba(110,160,190,.15)');
    face(c, 900, 420, 1.1, { col: '#0d1424', eyes: ease(seg(t, 2.0, 2.6)), look: -10, rim: 'rgba(110,160,190,.4)' });
    c.fillStyle = '#05080f'; c.fillRect(560, 560, 800, 300);
  } },
{ id: '4.2', sc: 4, d: 25, cd: 11.5, desc: 'ตัดสลับบ้านสามหลัง: ชาวบ้านนั่งมืดๆ มือปิดปากลูก — เรียกทีละชื่อ ทุกบ้านตอบด้วยเสียงเคาะสองครั้ง',
  amb: [['night', .15], ['hiss', .03]],
  ev: [V(.4, 'l_4_2a', 'speaker', 'ลำโพง', 'นายแดง…'), X(3.6, 'sfx_knock2', .9, '[ก๊อก ก๊อก]'),
       V(4.6, 'l_4_2b', 'speaker', 'ลำโพง', 'นางสมศรี…'), X(6.9, 'sfx_knock2', .8, '[ก๊อก ก๊อก]'),
       V(8.1, 'l_4_2c', 'speaker', 'ลำโพง', 'เด็กชายต้อม…'), X(10.0, 'sfx_knock2', .9, '[ก๊อก ก๊อก]')],
  draw(c, t, p) {
    const h = t < 4.4 ? 0 : t < 7.9 ? 1 : 2, k0 = [3.6, 6.9, 10][h];
    fill(c, '#03050b');
    windowFrame(c, [900, 120, 520][h], 110, 220, 200, '#010205', () => { sky(c, N, 320); moon(c, [980, 200, 600][h], 170, 18); });
    glow(c, [1010, 230, 630][h], 210, 400, 'rgba(110,140,190,.08)');
    const kx = [420, 820, 300][h];
    const knock = (t > k0 && t < k0 + .1) || (t > k0 + .27 && t < k0 + .37);
    if (h === 0) { person(c, 380, 700, { s: 1.9, col: '#010205', sitting: true, armUp: [knock ? 40 : 35, knock ? 10 : -10] }); person(c, 640, 700, { s: 1.4, col: '#010205', sitting: true, armUp: [-20, -95] }); person(c, 600, 700, { s: 1, col: '#010205', sitting: true }); }
    if (h === 1) { person(c, 780, 700, { s: 2.2, col: '#010205', sitting: true, hunch: .1, armUp: [knock ? 40 : 35, knock ? 10 : -10] }); }
    if (h === 2) { person(c, 340, 700, { s: 2, col: '#010205', sitting: true, armUp: [knock ? 40 : 35, knock ? 10 : -10] }); person(c, 700, 700, { s: 2, col: '#010205', sitting: true, bun: true, armUp: [-30, -110] }); person(c, 660, 700, { s: 1.2, col: '#010205', sitting: true }); }
    c.fillStyle = '#060a13'; c.fillRect(-200, 690, W + 400, 200);
    line(c, kx + 70, 600, kx + 80, 695, '#0c1220', 7);
  } },
{ id: '4.3', sc: 4, d: 30, cd: 6.5, desc: 'ผ่านหน้าต่าง: ลุงชมเดินออกมากลางถนน ยิ้ม น้ำตาคลอ',
  amb: [['night', .2], ['hiss', .03]],
  ev: [V(1.6, 'l_4_3', 'speaker', 'ลำโพง (เสียงหญิงแก่)', 'พี่ชม… อยู่ไหม', 1.1)],
  draw(c, t, p) {
    fill(c, '#010205');
    windowFrame(c, 220, 80, 840, 560, '#010205', () => {
      sky(c, N, 470); stars(c, 40, t); ground(c, N, 470);
      house(c, 1000, 480, .9, N.far, 'rgba(0,0,0,0)');
      speakerPole(c, 360, 500, 320, .9, N.sil);
      streetLamp(c, 820, 520, 260, N.sil, true);
      c.fillStyle = '#0a1120'; c.fillRect(-200, 520, W + 400, 140);
      const k = ease(seg(t, 0, 5));
      person(c, lerp(1050, 680, k), 600, { s: 1, col: '#000', walk: k < 1 ? t * 5 : undefined, hunch: -.15 * seg(t, 4, 6) });
      if (t > 5) glow(c, 690, 485, 8, 'rgba(190,215,250,.7)');
    });
  } },
{ id: '4.4', sc: 4, d: 35, cd: 7, desc: 'ระยะไกล นิ่ง: ลุงชมอ้าปากตอบ ไฟถนนกะพริบหนึ่งครั้ง ถนนว่างเปล่า',
  amb: [['night', .2]],
  ev: [V(1.0, 'l_4_4', 'far', 'ลุงชม', 'อยู่จ้ะ', 1.8), KILL(3.0), X(3.2, 'sfx_bottle', .7, '[เสียงขวดกลิ้ง]')],
  draw(c, t, p) {
    sky(c, N, 470); stars(c, 50, t); ground(c, N, 470);
    house(c, 1050, 480, .7, N.far, 'rgba(0,0,0,0)'); house(c, 180, 480, .6, N.far, 'rgba(0,0,0,0)');
    speakerPole(c, 330, 510, 330, .9, N.sil);
    c.fillStyle = '#0a1120'; c.fillRect(-200, 510, W + 400, 150);
    const off = t > 3.0 && t < 3.18;
    streetLamp(c, 760, 520, 280, N.sil, !off);
    if (t < 3.0) person(c, 690, 600, { s: .9, col: '#000', hunch: -.2, bottle: true });
    else { c.save(); c.translate(690 + Math.min(60, (t - 3.2) * 40) * (t > 3.2 ? 1 : 0), 595); c.rotate(1.57 + (t - 3) * 2); c.fillStyle = '#000'; rr(c, -5, -12, 10, 24, 3); c.fill(); c.restore(); }
    if (off) fill(c, 'rgba(0,0,0,.6)');
  } },
{ id: '4.5', sc: 4, d: 25, cd: 5, desc: 'ระยะใกล้: ต้นจะร้อง ยายแก้วเอามือปิดปากเขาจากข้างหลัง',
  amb: [['night', .15]],
  ev: [V(1.9, 'l_4_5', 'speaker', 'ลำโพง', 'ครบแล้ว', 1.1), KILL(3.4)],
  draw(c, t, p) {
    fill(c, '#03050a');
    glow(c, 1000, 200, 500, 'rgba(110,140,190,.12)');
    face(c, 620, 420, 1.15, { col: '#0d1424', eyes: 1.2, mouth: ease(seg(t, .1, .6)) * .8, brow: -12, rim: 'rgba(130,160,210,.45)' });
    const k = ease(seg(t, .55, .9));
    if (k > 0) hand(c, lerp(260, 560, k), 525, 2.2, '#1a2236', 0);
  } },

// ---------------- ฉาก 5 ----------------
{ id: '5.1', sc: 5, d: 20, cd: 4.5, desc: 'ต้นผลักประตูบ้านลุงชม ฝุ่นหนา เหมือนร้างมาหลายปี — บานพับร้อง',
  amb: [['insects', .1]],
  ev: [X(.3, 'sfx_hinge', .8, '[บานพับร้อง]')],
  draw(c, t, p) {
    fill(c, '#2c281d');
    const o = ease(seg(t, .3, 2.4));
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(380, 0, 900, 720); g.addColorStop(0, 'rgba(255,240,190,.35)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(380, 80); c.lineTo(380 + 420 * o, 80); c.lineTo(1100 * o + 380, 720); c.lineTo(380, 720); c.fill(); c.restore();
    dust(c, t, 120, '#efe2b6', [380, 80, 700 * o + 10, 640]);
    c.strokeStyle = 'rgba(230,220,190,.25)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1000, 80); c.lineTo(1000 + i * 30, 80 + 150 - i * 20); c.stroke(); }
    c.fillStyle = '#3d3424'; c.beginPath(); c.moveTo(380, 80); c.lineTo(380 + 400 * (1 - o) + 30, 80 + 40 * o); c.lineTo(380 + 400 * (1 - o) + 30, 720 - 40 * o); c.lineTo(380, 720); c.fill();
    c.fillStyle = '#16130d'; c.fillRect(0, 0, 380, H); c.fillRect(900, 0, 380, H); c.fillRect(0, 0, W, 80);
    hand(c, lerp(680, 820, o), 400, 1.4, '#6e6044', Math.PI);
  }, post: { vig: .55 } },
{ id: '5.2', sc: 5, d: 35, cd: 8.5, desc: 'ระยะกลาง: ต้นถามแม่ค้า เธอไม่สบตา — แต่มือเธอสั่น',
  amb: [['insects', .14]],
  ev: [V(.5, 'l_5_2_ton', 'dry', 'ต้น', 'ป้าครับ ลุงชมบ้านนั้น ไปไหนครับ'), V(3.8, 'l_5_2', 'dry', 'แม่ค้า', 'บ้านนั้น… ไม่เคยมีคนอยู่')],
  draw(c, t, p) {
    sky(c, D, 500); ground(c, D, 500);
    c.fillStyle = D.mid; c.fillRect(600, 260, 560, 30); c.fillRect(620, 290, 12, 260); c.fillRect(1130, 290, 12, 260);
    c.fillStyle = '#8a7b52'; c.fillRect(640, 440, 500, 110);
    for (let i = 0; i < 6; i++) circle(c, 680 + i * 70, 430, 22, '#6f6242');
    person(c, 880, 560, { s: 1.6, col: D.sil, bun: true, hunch: .3 });
    const [hx, hy] = shake(t, t > 3.8 ? 3 : 1, 18); hand(c, 960 + hx, 445 + hy, .9, '#5e5236', Math.PI);
    person(c, 380, 640, { s: 2.2, col: '#3a3324', cap: true });
  }, post: { vig: .45 } },
{ id: '5.3', sc: 5, d: 25, cd: 5, desc: 'ระยะใกล้: ขวดเหล้ายังอยู่กลางถนน บอยหยิบขึ้นมา',
  amb: [['insects', .14]],
  ev: [V(2.2, 'l_5_3', 'dry', 'บอย', 'พี่… กลับกันเถอะ')],
  draw(c, t, p) {
    fill(c, '#b7a670');
    for (let i = 0; i < 300; i++) circle(c, rnd(i) * W, rnd(i + 4) * H, rnd(i + 2) * 3 + 1, i % 2 ? '#9e8e5c' : '#c8b884');
    const k = ease(seg(t, .8, 2));
    c.save(); c.translate(640, lerp(470, 300, k)); c.rotate(lerp(1.5, .2, k));
    c.fillStyle = 'rgba(70,90,70,.85)'; rr(c, -40, -110, 80, 200, 20); c.fill(); c.fillRect(-16, -170, 32, 70);
    c.fillStyle = 'rgba(255,255,230,.3)'; c.fillRect(-28, -90, 10, 150); c.restore();
    hand(c, lerp(1100, 760, ease(seg(t, .2, .9))), lerp(470, 300, k), 1.8, '#5e5236', Math.PI);
  }, post: { vig: .5 } },
{ id: '5.4', sc: 5, d: 25, cd: 6.5, desc: 'ต้นเดินถึงป้าย เอานิ้วแตะ สีติดนิ้ว เลขเป็น 48',
  amb: [['insects', .3]],
  ev: [AMB(4.6, 'insects', 0, .05), { t: 4.6, cap: '[เสียงแมลงหยุดอีกครั้ง]' }],
  draw(c, t, p) {
    cam(c, 2.2, 640, 380);
    sky(c, D, 470); ground(c, D, 470);
    const s = sign(c, 640, 470, 1, 48, D, { fresh: true });
    const k = ease(seg(t, .8, 2.2)) - ease(seg(t, 3, 4));
    hand(c, lerp(900, s.digitX + 70, k), s.digitY + 10, .45, '#6e6044', Math.PI);
    if (t > 3) circle(c, lerp(900, s.digitX + 70, k) - 30, s.digitY + 6, 3, '#0f1820');
  }, post: { vig: .5 } },

// ---------------- ฉาก 6 ----------------
{ id: '6.1', sc: 6, d: 25, cd: 6, desc: 'ระยะใกล้: จอคลื่นเสียงที่ต้นอัดไว้เมื่อคืน มีช่องเงียบหลังทุกชื่อ — บอยบิดกุญแจ เครื่องไม่ติด',
  amb: [['insects', .06]],
  ev: [X(1.4, 'sfx_ignition', .8, '[บิดกุญแจ… เครื่องไม่ติด]')],
  draw(c, t, p) {
    const [sx, sy] = t > 1.4 && t < 4.5 ? shake(t, 2, 20) : [0, 0]; cam(c, 1, 640, 360, sx, sy);
    fill(c, '#2a2519'); glow(c, 1100, 100, 700, 'rgba(240,220,170,.15)');
    waveform(c, 160, 170, 960, 340, t, { blocks: 6, col: '#86a7c9' });
    ['นายแดง', 'นางสมศรี', 'ด.ช.ต้อม', 'นายเคน', 'นางจันทร์', 'นายพร'].forEach((n, i) => txt(c, n, 160 + i * 160 + 36, 196, 18, '#9fb4cc', 'center'));
  } },
{ id: '6.2', sc: 6, d: 35, cd: 9, desc: 'ใบหน้าต้นสะท้อนจอ เขาเร่งเสียงในช่องเงียบ — คนหลายสิบคนกระซิบพร้อมกัน',
  amb: [['hiss', .05]],
  ev: [V(2.0, 'l_w1', 'whisper', 'เสียงกระซิบหลายสิบคน', 'อยู่… อยู่…', 1), V(2.25, 'l_w2', 'whisper', null, null, .9), V(2.5, 'l_w3', 'whisper', null, null, .9),
       V(2.8, 'l_w4', 'whisper', null, null, .9), V(3.1, 'l_w5', 'whisper', null, null, .9), V(3.6, 'l_w2', 'whisper', null, null, .7), V(3.9, 'l_w1', 'whisper', null, null, .7),
       V(6.6, 'l_4_4', 'speaker', 'เสียงลุงชม (ในคลื่นเสียง)', 'อยู่จ้ะ', 1.2)],
  draw(c, t, p) {
    fill(c, '#0d1018');
    const boost = ease(seg(t, .5, 2.2));
    waveform(c, 160, 170, 960, 340, t, { blocks: 6, boost, col: '#86a7c9' });
    c.save(); c.globalAlpha = .18; face(c, 640, 380, .95, { col: '#cfd8e6', hair: '#cfd8e6', eyes: 1, white: '#0d1018', look: 0 }); c.restore();
    c.fillStyle = '#1b2232'; c.fillRect(1150, 180, 14, 320); c.fillStyle = '#9fb4cc'; c.fillRect(1140, lerp(470, 200, boost), 34, 18);
    txt(c, 'GAIN', 1157, 520, 14, '#7f8fa5', 'center', 400, 'Chakra Petch');
  } },
{ id: '6.3', sc: 6, d: 30, cd: 8.5, desc: 'ต้นโทรหาผู้ใหญ่ทอง ยายแก้วเคาะกระจก ชูรูปงานศพผู้ใหญ่ทอง',
  amb: [['insects', .08]],
  ev: [V(.4, 'l_6_3_ton', 'dry', 'ต้น', 'ผู้ใหญ่ทองครับ! เกิดอะไรขึ้นที่นี่'), X(3.0, 'sfx_knock2', .9, '[เคาะกระจก ก๊อก ก๊อก]'), V(4.6, 'l_6_3', 'phone', 'ผู้ใหญ่ทอง (ปลายสาย)', 'อยู่ให้ครบก่อนสิครับ… ช่างต้น')],
  draw(c, t, p) {
    fill(c, '#231f15');
    windowFrame(c, 560, 90, 620, 440, '#14110b', () => {
      sky(c, A, 530);
      const k = ease(seg(t, 2.2, 3.0));
      person(c, 900, lerp(900, 740, k), { s: 2.6, col: '#3a3324', bun: true });
      if (t > 3.4) {
        const y = lerp(560, 300, ease(seg(t, 3.4, 4.4)));
        c.fillStyle = '#1a1a1a'; c.fillRect(800, y - 120, 200, 240); c.fillStyle = '#9b9a94'; c.fillRect(815, y - 105, 170, 210);
        person(c, 900, y + 160, { s: 1.4, col: '#3c3c3a' });
        c.fillStyle = '#111'; c.beginPath(); c.moveTo(800, y - 120); c.lineTo(850, y - 120); c.lineTo(800, y - 70); c.fill(); c.beginPath(); c.moveTo(1000, y - 120); c.lineTo(950, y - 120); c.lineTo(1000, y - 70); c.fill();
      }
    });
    person(c, 300, 780, { s: 3, col: '#0c0b08', cap: true, armUp: [16, -105] });
    c.fillStyle = '#05050a'; rr(c, 318, 395, 22, 58, 4); c.fill();
  }, post: { vig: .5 } },
{ id: '6.4', sc: 6, d: 15, cd: 5.5, desc: 'ระยะใกล้: ในคลื่นเสียง ต้นเจอเสียงตัวเองที่ทดสอบไมค์ — "บอย… ได้ยินไหม" ซ้ำสองรอบ',
  amb: [['hiss', .04]],
  ev: [V(.6, 'l_3_3_ton', 'speaker', 'เสียงต้น (ในคลื่นเสียง)', 'บอย… ได้ยินไหม', 1, { off: 3.0 }), V(2.9, 'l_3_3_ton', 'speaker', 'เสียงต้น (ในคลื่นเสียง)', 'บอย… ได้ยินไหม', 1, { off: 3.0 })],
  draw(c, t, p) {
    fill(c, '#0d1018');
    const cur = .55 + ((t - .6) % 2.3) / 2.3 * .17;
    waveform(c, 160, 170, 960, 340, t, { blocks: 4, col: '#86a7c9', loop: [.55, .72], cursor: t > .6 && t < 5.2 ? cur : .55 });
    txt(c, 'LOOP ×2', 860, 545, 16, '#9fb4cc', 'center', 400, 'Chakra Petch');
  } },

// ---------------- ฉาก 7 ----------------
{ id: '7.1', sc: 7, d: 25, cd: 5, desc: 'ต้นกับบอยอุดหู มัดข้อมือติดกันด้วยสายไฟ — ได้ยินแต่หัวใจเต้น',
  amb: [['heart', .7]],
  ev: [{ t: .5, cap: '[เสียงหัวใจเต้น]' }],
  draw(c, t, p) {
    fill(c, '#03050a'); glow(c, 900, 150, 500, 'rgba(100,130,180,.1)');
    c.fillStyle = '#070b14'; c.fillRect(-200, 470, W + 400, 400);
    c.save(); c.translate(380, 430); c.rotate(-.05);
    circle(c, 0, 0, 52, '#0b1222'); c.fillStyle = '#0b1222'; rr(c, 40, -40, 380, 90, 30); c.fill(); cottonBall(c, -6, -8, 12); c.restore();
    c.save(); c.translate(900, 440); c.rotate(.04);
    circle(c, 0, 0, 46, '#0b1222'); c.fillStyle = '#0b1222'; rr(c, -360, -36, 330, 80, 28); c.fill(); cottonBall(c, 4, -8, 11); c.restore();
    c.strokeStyle = '#252f44'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 470); c.bezierCurveTo(600, 560, 680, 560, 720, 470); c.stroke();
    const beat = Math.pow(Math.max(0, Math.sin(t * 6.1)), 12);
    fill(c, `rgba(0,0,0,${.25 * beat})`);
  }, post: { vig: .8 } },
{ id: '7.2', sc: 7, d: 30, cd: 6, desc: 'ระยะใกล้: ต้นสะดุ้งตื่น ปลายสายไฟว่างเปล่า สำลีของบอยตกที่พื้น — ลำโพงฮัม',
  amb: [['night', .12]],
  ev: [X(1.0, 'sfx_hum', .7, '[ลำโพงฮัม]')],
  draw(c, t, p) {
    const [sx, sy] = t < .6 ? shake(t, 8, 30) : [0, 0]; cam(c, 1.3, 640, 420, sx, sy);
    fill(c, '#03050a'); c.fillStyle = '#080c16'; c.fillRect(-200, 400, W + 400, 500);
    c.strokeStyle = '#252f44'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 460); c.bezierCurveTo(500, 520, 640, 420, 780, 480); c.stroke();
    for (let i = 0; i < 5; i++) line(c, 780, 480, 800 + i * 6, 470 + i * 6, '#556380', 2);
    cottonBall(c, 900, 520, 14);
    hand(c, 140, 470, 1.4, '#1a2236', 0);
  } },
{ id: '7.3', sc: 7, d: 35, cd: 6, desc: 'ตามหลังบอย: เขาถือไฟฉายเดินเข้าทุ่ง ไปหาเสาลำโพง',
  amb: [['night', .2], ['hiss', .03]],
  ev: [V(1.5, 'l_7_3', 'speaker', 'ลำโพง (เสียงต้น)', 'บอย… พี่อยู่นี่ ได้ยินไหม', 1.2)],
  draw(c, t, p) {
    sky(c, N, 400); stars(c, 60, t); ground(c, N, 400);
    speakerPole(c, 820, 410, 190, .55, '#02040a');
    grass(c, 430, '#0a1222', t, 180, 20, 2, 1, t * 20); grass(c, 560, '#081020', t, 180, 34, 5, 1, t * 40); grass(c, 740, '#050a14', t, 160, 70, 9, 1, t * 80);
    person(c, 640, 640, { s: 1.6, col: '#010205', walk: t * 4, flash: { x: 160, y: -230 } });
  } },
{ id: '7.4', sc: 7, d: 30, cd: 8, desc: 'ต้นตัวจริงวิ่งมาด้านหลัง ตะโกนห้าม แต่เสียงถูกลำโพงกลบ — สองเสียงของต้นซ้อนกัน แยกไม่ออก',
  amb: [['night', .15]],
  ev: [X(0, 'sfx_run', .8), V(1.4, 'l_7_4', 'dry', 'ต้น (ตะโกน)', 'บอย! อย่าตอบ! บอย!', .75), V(1.3, 'l_7_3', 'speaker', 'ลำโพง (เสียงต้น)', 'บอย… พี่อยู่นี่ ได้ยินไหม', 1.45),
       V(4.4, 'l_7_3', 'speaker', null, null, 1.2)],
  draw(c, t, p) {
    const [sx, sy] = shake(t, 5, 8); cam(c, 1, 640, 360, sx, sy);
    sky(c, N, 400); stars(c, 60, t); ground(c, N, 400);
    speakerPole(c, 1000, 410, 200, .6, '#02040a');
    grass(c, 440, '#0a1222', t, 180, 20, 2); grass(c, 600, '#081020', t, 180, 34, 5, 1, t * 60);
    person(c, 900, 460, { s: .6, col: '#010205', walk: t * 3, flash: { x: 160, y: -60 } });
    person(c, lerp(200, 480, p), 780, { s: 2.6, col: '#000', walk: t * 9, cap: true, armUp: [60, -120] });
    grass(c, 760, '#050a14', t, 160, 70, 9, 1, t * 120);
  } },
{ id: '7.5', sc: 7, d: 30, cd: 6.5, desc: 'ระยะไกลมาก: บอยหันไปทางเสา ไฟฉายตกพื้น ไม่มีคนถือ',
  amb: [['night', .2]],
  ev: [V(1.0, 'l_7_5', 'far', 'บอย', 'ได้ยินครับพี่', 1.8), KILL(2.7), X(2.9, 'sfx_flashlight', .7, '[ไฟฉายตกพื้น]')],
  draw(c, t, p) {
    sky(c, N, 430); stars(c, 90, t); moon(c, 220, 120, 14); ground(c, N, 430);
    speakerPole(c, 900, 440, 230, .5, '#02040a');
    grass(c, 450, '#0a1222', t, 240, 12, 2, .4);
    if (t < 2.9) person(c, 760, 470, { s: .42, col: '#010205', flash: { x: 160, y: -100 } });
    else {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(760, 466, 930, 480); g.addColorStop(0, 'rgba(200,215,240,.5)'); g.addColorStop(1, 'rgba(200,215,240,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(760, 466); c.lineTo(940, 450); c.lineTo(940, 490); c.fill(); c.restore();
      circle(c, 760, 467, 3, '#cfd8e8');
    }
    grass(c, 720, '#04080f', t, 200, 60, 9, .4);
  } },

// ---------------- ฉาก 8 ----------------
{ id: '8.1', sc: 8, d: 25, cd: 5, desc: 'กล้องถือตาม: ต้นพังประตูเข้าไป ไฟแดงติด ไมค์หันหาเขา — ซ่าดังขึ้นตามทุกก้าว',
  amb: [['hiss', .05]],
  ev: [X(.3, 'sfx_door', 1, '[พังประตู]'), AMB(.6, 'hiss', .32, 5)],
  draw(c, t, p) {
    const [sx, sy] = shake(t, 7, 6); cam(c, lerp(1, 1.35, ease(p)), 560, 420, sx, sy, Math.sin(t * 2) * .02);
    fill(c, ROOM); table(c, 520, ROOM2);
    windowFrame(c, 820, 90, 300, 230, '#04060b', () => { sky(c, N, 320); speakerPole(c, 990, 330, 200, .6, N.sil); });
    micStand(c, 560, 520, 1.8, true, lerp(-.5, .15, ease(seg(t, .8, 4))));
    amp(c, 760, 430, 1);
    if (t < .6) fill(c, 'rgba(0,0,0,.8)');
  } },
{ id: '8.2', sc: 8, d: 35, cd: 6, desc: 'ระยะใกล้: รายชื่อ 49 ชื่อบนโต๊ะ สองชื่อท้ายคือลุงชมกับบอย หมึกยังเปียก — ปากกากลิ้งเอง',
  amb: [['hiss', .2]],
  ev: [X(2.0, 'sfx_pen', .9, '[ปากกากลิ้งเอง]')],
  draw(c, t, p) {
    cam(c, 1 + p * .1, 640, 400);
    fill(c, '#070b14'); glow(c, 400, 300, 500, 'rgba(255,40,30,.06)');
    const rows = [];
    for (let i = 38; i <= 47; i++) rows.push({ t: `${i}. ${NAMES[i % NAMES.length]}` });
    rows.push({ t: '48. นายชม', wet: true, w: 600 }, { t: '49. นายบอย', wet: true, w: 600 });
    paper(c, 600, 380, 520, 520, -.04, rows, { bg: '#7d8698', top: 50, lh: 40, fs: 26 });
    const k = ease(seg(t, 2, 4.6));
    c.save(); c.translate(lerp(960, 760, k), 610); c.rotate(-.2 + k * 0); c.fillStyle = '#10141c'; rr(c, -110, -8, 220, 16, 8); c.fill();
    c.strokeStyle = 'rgba(150,170,200,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-100 + ((k * 400) % 30), -6); c.lineTo(-100 + ((k * 400) % 30), 6); c.stroke(); c.restore();
  } },
{ id: '8.3', sc: 8, d: 40, cd: 9.5, desc: 'ระยะใกล้มาก: หน้าต้น น้ำตาไหล กัดมือตัวเองไว้',
  amb: [['hiss', .18]],
  ev: [V(1.0, 'l_8_3_boy', 'speaker', 'ลำโพง (เสียงบอย)', 'พี่ต้น… ผมหนาว… พี่อยู่ไหม', 1.2), V(5.0, 'l_8_3_mom', 'speaker', 'ลำโพง (เสียงแม่)', 'ต้น… กินข้าวหรือยังลูก', 1.2)],
  draw(c, t, p) {
    const [sx, sy] = shake(t, 1.5, 12); cam(c, 1.25 + p * .15, 640, 360, sx, sy);
    fill(c, '#04060c'); glow(c, 160, 600, 420, 'rgba(255,40,30,.09)');
    face(c, 640, 360, 1.4, { col: '#0f1626', eyes: .7, look: 0, brow: 10, tears: ease(seg(t, .5, 9)), rim: 'rgba(130,160,210,.35)' });
    hand(c, 690, 505, 2, '#161e30', Math.PI * 1.05);
  }, post: { vig: .8 } },
{ id: '8.4', sc: 8, d: 30, cd: 6.5, desc: 'ต้นเคาะโต๊ะสองครั้ง แล้วฟาดเครื่องจนแหลก ไฟแดงดับ — เสียงทั้งหมดขาดกลางคำ',
  amb: [['hiss', .2]],
  ev: [X(.4, 'sfx_tableknock', 1, '[เคาะโต๊ะ ก๊อก ก๊อก]'), V(1.5, 'l_8_3_mom', 'speaker', 'ลำโพง (เสียงแม่)', 'ต้น… กินข้าว—', 1.2), V(1.5, 'l_w3', 'whisper', null, null, .8),
       KILL(2.95), X(3.0, 'sfx_smash', 1, '[ฟาดเครื่องจนแหลก]')],
  draw(c, t, p) {
    const sm = t >= 3;
    const [sx, sy] = sm && t < 3.6 ? shake(t, 14, 30) : [0, 0]; cam(c, 1, 640, 360, sx, sy);
    fill(c, ROOM); table(c, 500, ROOM2);
    if (!sm) { micStand(c, 380, 500, 1.4, true, .1); amp(c, 600, 410, 1.2); }
    else {
      for (let i = 0; i < 40; i++) { const k = Math.min(1, (t - 3) * 2); const a = rnd(i) * Math.PI * 2, r = rnd(i + 3) * 400 * k; c.fillStyle = i % 3 ? '#121722' : '#2a3242'; c.fillRect(700 + Math.cos(a) * r, 450 + Math.sin(a) * r * .5 + k * k * 120 * rnd(i + 5), 10 + rnd(i) * 30, 6 + rnd(i + 1) * 18); }
      micStand(c, 380, 500, 1.4, false, 1.3);
      if (t < 3.15) fill(c, 'rgba(200,215,240,.5)');
    }
    const kn = (t > .4 && t < .5) || (t > .64 && t < .74);
    const raise = !sm && t > 2.2 ? -150 * ease(seg(t, 2.2, 2.9)) : 0;
    hand(c, 1080, (kn ? 505 : 470) + raise, 1.7, '#161e30', Math.PI);
  } },
{ id: '8.5', sc: 8, d: 20, cd: 6, desc: 'ระยะไกล: ต้นทรุดนั่งในความมืด แสงเช้าค่อยๆ เข้ามา — นกร้องเป็นครั้งแรกในเรื่อง',
  amb: [['birds', 0]],
  ev: [AMB(2.0, 'birds', .55, 3), { t: 2.4, cap: '[นกร้อง]' }],
  draw(c, t, p) {
    fill(c, '#03050a');
    const l = ease(seg(t, .8, 5.5));
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(900, 80, 600, 720); g.addColorStop(0, `rgba(255,240,195,${.35 * l})`); g.addColorStop(1, 'rgba(255,240,195,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(860, 90); c.lineTo(1080, 90); c.lineTo(900, 720); c.lineTo(420, 720); c.fill(); c.restore();
    c.strokeStyle = '#020306'; c.lineWidth = 14; c.strokeRect(860, 90, 220, 170);
    dust(c, t, 50, `rgba(255,240,200,${l})`, [500, 200, 500, 500]);
    for (let i = 0; i < 20; i++) c.fillStyle = '#0a0e16', c.fillRect(300 + rnd(i) * 600, 610 + rnd(i + 2) * 40, 20, 8);
    person(c, 640, 640, { s: 1.3, col: '#010205', sitting: true, hunch: .45 });
  }, post: { vig: .8 } },

// ---------------- ฉาก 9 ----------------
{ id: '9.1', sc: 9, d: 20, cd: 4.5, desc: 'ต้นเดินผ่านป้าย ไม่ได้หันมอง คนดูเห็นเลข 49 — ลมและนก ฟังดูปลอดภัย',
  amb: [['birds', .5]],
  ev: [],
  draw(c, t, p) {
    sky(c, D, 470); ground(c, D, 470);
    for (let i = 0; i < 5; i++) { const bx = ((i * 260 + t * 40) % 1500) - 100, by = 120 + rnd(i) * 80; c.strokeStyle = D.mid; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 10, by - 4 + Math.sin(t * 8 + i) * 3); c.lineTo(bx, by); c.lineTo(bx + 10, by - 4 + Math.sin(t * 8 + i) * 3); c.stroke(); }
    c.fillStyle = '#b6a46b'; c.fillRect(-200, 520, W + 400, 60);
    grass(c, 520, D.mid, t, 120, 22, 4);
    sign(c, 360, 540, 1.1, 49, D, { fresh: true });
    person(c, lerp(120, 1150, p), 600, { s: 1.4, col: D.sil, cap: true, walk: t * 4.5 });
    grass(c, 700, D.far, t, 150, 40, 8);
  }, post: { vig: .4 } },
{ id: '9.2', sc: 9, d: 25, cd: 5.5, desc: 'รถสองแถวจอด ต้นขึ้นไปนั่ง พิงหัว หลับตา — เครื่องยนต์เดินเบา',
  amb: [['birds', .2], ['engine', .3]],
  ev: [],
  draw(c, t, p) {
    sky(c, D, 470); ground(c, D, 470); c.fillStyle = '#b6a46b'; c.fillRect(-200, 520, W + 400, 70);
    const k = ease(seg(t, 0, 2.2));
    songthaew(c, lerp(1500, 700, k), 600, 1.6, '#cfc7ac', '#7b745d');
    if (t < 4) person(c, lerp(380, 520, seg(t, 2.2, 4)), 610, { s: 1.4, col: D.sil, cap: true, walk: t * 4 });
    else { c.save(); c.beginPath(); c.rect(476, 427, 288, 64); c.clip(); c.fillStyle = '#2e2a1f'; c.fillRect(476, 427, 288, 64); person(c, 620, 600, { s: 1, col: '#0f0d09', cap: true, sitting: true, hunch: -.3 }); c.restore(); }
  }, post: { vig: .45 } },
{ id: '9.3', sc: 9, d: 25, cd: 6, desc: 'จากด้านหลังคนขับ ไม่เห็นหน้า เขาก้มดูกระดาษ',
  amb: [['engine', .3]],
  ev: [V(2.0, 'l_9_3', 'dry', 'คนขับ', 'คุณต้น ใช่ไหม', .9)],
  draw(c, t, p) {
    const [sx, sy] = shake(t, 1.2, 6); cam(c, 1, 640, 360, sx, sy);
    sky(c, D, 430); ground(c, D, 430);
    c.fillStyle = '#2a2519'; c.fillRect(-200, -200, W + 400, 200); c.fillRect(-200, 470, W + 400, 400); c.fillRect(-200, -200, 160, 900); c.fillRect(1320, -200, 160, 900);
    c.fillStyle = '#16130d'; c.beginPath(); c.ellipse(640, 720, 300, 260, 0, Math.PI, 0); c.fill();
    c.save(); c.translate(640, 360); c.rotate(.12); circle(c, 0, 0, 110, '#16130d'); c.restore();
    paper(c, 760, 560, 160, 110, .3, [{ t: 'ต้น' }], { bg: '#a59b80', fs: 30, top: 40 });
  }, post: { vig: .55 } },
{ id: '9.4', sc: 9, d: 20, cd: 5.5, desc: 'ระยะใกล้: ต้นตอบทั้งที่ตายังปิด แล้วลืมตาโพลง — เสียงเครื่องยนต์กลายเป็นซ่า ตัดดำ',
  amb: [['engine', .3]],
  ev: [V(.8, 'l_9_4', 'dry', 'ต้น', 'ครับ', 1), AMB(2.4, 'engine', 0, .3), AMB(2.4, 'hiss', .45, .3), KILL(4.2)],
  draw(c, t, p) {
    if (t > 4.2) { blackCard(c); return; }
    fill(c, '#3a3424'); glow(c, 900, 200, 500, 'rgba(255,240,200,.15)');
    face(c, 640, 380, 1.3, { col: '#4a4230', hair: '#16130d', white: '#d8d0b8', eyes: t < 2.6 ? 0 : 1.3, mouth: t > .8 && t < 1.4 ? .4 : 0, look: 0, rim: 'rgba(255,240,200,.3)' });
  },
  postFn: t => ({ vig: .6, static: t > 2.6 && t < 4.2 ? .35 * seg(t, 2.6, 4) : 0 }) },

// ---------------- ฉาก 10 ----------------
{ id: '10.1', sc: 10, d: 20, cd: 6, desc: 'รถกระบะของช่างหญิงแล่นเข้ามา เธอเปิดลำโพงโทรศัพท์',
  amb: [['insects', .1]],
  ev: [X(0, 'sfx_pickup', .6), V(2.0, 'l_10_1', 'phone', 'เสียงต้น (ในสาย)', 'สายมันขาดน่ะครับ มาซ่อมให้หน่อย', 1.1)],
  draw(c, t, p) {
    sky(c, L, 460); ground(c, L, 460);
    for (let i = 0; i < 6; i++) speakerPole(c, 150 + i * 230, 480, 140, .5, L.mid);
    c.fillStyle = '#6a675a'; c.fillRect(-200, 520, W + 400, 60);
    grass(c, 520, L.mid, t, 120, 20, 3);
    const x = lerp(-150, 760, ease(seg(t, 0, 4)));
    pickup(c, x, 590, 1.5, '#3b3c3f', '#7a7f88', t * 6);
    c.save(); c.beginPath(); c.rect(x + 3, 590 - 132, 93, 42); c.clip(); person(c, x + 50, 590 - 20, { s: .9, col: '#1c1c1d', ponytail: true }); c.restore();
    if (t > 1.8) glow(c, x + 70, 590 - 100, 30, 'rgba(190,215,240,.6)');
  }, post: { vig: .5 } },
{ id: '10.2', sc: 10, d: 15, cd: 6, desc: 'รถผ่านป้าย กล้องหยุดที่ "ประชากร 50 คน" สียังหยด',
  amb: [['insects', .1]],
  ev: [V(1.0, 'l_10_2', 'dry', 'ช่างหญิง', 'ได้ค่ะ ได้ค่ะ'), X(0, 'sfx_pickup', .4)],
  draw(c, t, p) {
    const k = ease(seg(p, .3, 1)); cam(c, lerp(1, 2.3, k), lerp(640, 640, k), lerp(360, 390, k));
    sky(c, L, 470); ground(c, L, 470);
    c.fillStyle = '#6a675a'; c.fillRect(-200, 540, W + 400, 60);
    const s = sign(c, 640, 470, 1, 50, L, { fresh: true, drip: seg(t, 1, 6) });
    pickup(c, lerp(200, 1600, seg(t, 0, 3)), 600, 1.4, '#3b3c3f', '#7a7f88', t * 6);
  }, post: { vig: .55 } },
{ id: '10.3', sc: 10, d: 10, cd: 10, desc: 'จอดำ',
  amb: [],
  ev: [V(1.0, 'l_10_3', 'speaker', 'เสียงต้น', 'ทดสอบ หนึ่ง สอง สาม… คนที่ดูอยู่… ได้ยินไหม', 1.2)],
  draw(c, t, p) {
    blackCard(c);
    if (t > 8.2) { c.globalAlpha = seg(t, 8.2, 9.4); txt(c, 'เสียงตามสาย', 640, 360, 54, '#8b8f98', 'center', 300); c.globalAlpha = 1; }
  }, post: { grain: .05, vig: 0 } },
];
