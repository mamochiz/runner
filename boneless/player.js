// ===== Player: timeline layout to the script's timecodes, Web Audio SFX mix, subtitles =====
{
const frameG = document.getElementById('frame'), pen = new Pen();
document.getElementById('sdefs').innerHTML = STATIC_DEFS + '<clipPath id="stageclip"><rect width="1280" height="720"/></clipPath>';
const $ = id => document.getElementById(id);
const AMB_SRC = { rain_ext: 'rain_ext', rain_int: 'rain_int', drip: 'drip', duct: 'duct', morning: 'morning', drone: '#drone' };
const est = s => Math.max(1.8, s.length / 16 + .5); // fallback only
// voice clips v01..v57, numbered in story order; lengths (s) so the layout is exact before the audio loads
const VDUR = [6.16,4.05,4.94,2.19,5.98,5.41,6.30,7.39,3.21,5.72,1.70,3.97,5.33,2.43,6.01,4.28,2.93,5.80,3.06,4.13,5.56,4.28,1.72,7.00,5.33,3.32,4.83,3.71,2.35,6.82,4.41,6.48,4.78,5.15,3.13,6.77,2.35,2.04,3.32,5.09,4.52,5.98,5.38,6.43,3.37,6.03,5.20,5.46,7.37,2.32,3.66,4.47,2.98,4.00,5.04,2.35,4.70];
{ let n = 0; SHOTS.forEach(s => s.seq.forEach(e => { if (e.s) e.v = 'v' + String(++n).padStart(2, '0'); })); }
const vlen = e => buffers[e.v]?.duration ?? VDUR[+e.v.slice(1) - 1] ?? est(e.s);
const GAP = .35;
let AC, master, bed, voiceBus, an = {}, duckUntil = 0, buffers = {}, chains = {}, active = new Set(), ambs = {};
let idx = 0, shotStart = 0, evPtr = 0, playing = false, started = false, ended = false, total = 0;

// ---------- audio graph ----------
const node = (type, props = {}) => { const n = AC['create' + type](); for (const k in props) { if (n[k] instanceof AudioParam) n[k].value = props[k]; else n[k] = props[k]; } return n; };
const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n; };
function ir(sec, decay) { const r = AC.sampleRate, len = Math.floor(sec * r), b = AC.createBuffer(2, len, r); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); } return b; }
function buildAudio(ctx) {
  AC = ctx || new (window.AudioContext || window.webkitAudioContext)();
  master = node('Gain', { gain: .85 }); chain(master, node('DynamicsCompressor', { threshold: -14, ratio: 3, attack: .005, release: .3 }), AC.destination);
  bed = node('Gain'); bed.connect(master);
  const room = node('Convolver', { buffer: ir(1.8, 3.5) }), roomRet = node('Gain', { gain: .45 }); chain(room, roomRet, master);
  const dry = node('Gain'); dry.connect(bed);
  const rm = node('Gain'); rm.connect(bed); const rs = node('Gain', { gain: .5 }); rm.connect(rs); rs.connect(room);
  // inside the duct: dull, hollow, with a metallic slap-back
  const duct = node('Gain'), dlp = node('BiquadFilter', { type: 'lowpass', frequency: 1800 }), dpk = node('BiquadFilter', { type: 'peaking', frequency: 420, Q: 4, gain: 7 });
  chain(duct, dlp, dpk, node('Gain', { gain: .8 }), bed);
  const dl = node('Delay', { delayTime: .11 }), fb = node('Gain', { gain: .42 }); dpk.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(bed); dpk.connect(room);
  // voices: narrator close and dry, Kan with a touch of the room, the thing close with a longer tail
  voiceBus = node('Gain', { gain: 1 }); chain(voiceBus, node('BiquadFilter', { type: 'highpass', frequency: 80 }), master);
  const vsend = n => { const g = node('Gain', { gain: n }); g.connect(room); return g; };
  chains = { dry, room: rm, duct, vo: voiceBus, kan: voiceBus, thing: voiceBus, sendKan: vsend(.18), sendThing: vsend(.3) };
  an.kan = node('Analyser', { fftSize: 512 }); an.thing = node('Analyser', { fftSize: 512 });
  const sink = node('Gain', { gain: 0 }); sink.connect(master); an.kan.connect(sink); an.thing.connect(sink); // keep analysers pulled
  const r = AC.sampleRate, L = r * 8, drone = AC.createBuffer(2, L, r);
  for (let ch = 0; ch < 2; ch++) { const d = drone.getChannelData(ch); for (let i = 0; i < L; i++) { const t = i / r; d[i] = .3 * (.2 * Math.sin(2 * Math.PI * 41.25 * t) + .14 * Math.sin(2 * Math.PI * (41.5 + ch * .125) * t) + .06 * Math.sin(2 * Math.PI * 61.875 * t) * (.6 + .4 * Math.sin(2 * Math.PI * .125 * t)) + .025 * Math.sin(2 * Math.PI * 123.75 * t) * (.5 + .5 * Math.sin(2 * Math.PI * .25 * t))); } } // ~-25 dB bed under the SFX
  buffers['#drone'] = drone;
}
async function loadAll(onProg) {
  const names = new Set(Object.values(AMB_SRC).filter(n => n[0] !== '#'));
  SHOTS.forEach(s => s.seq.forEach(e => { if (e.a) names.add(e.a); if (e.v) names.add(e.v); }));
  const list = [...names]; let done = 0;
  await Promise.all(list.map(async n => { const r = await fetch(`audio/${n}.mp3`); if (!r.ok) throw new Error(n); buffers[n] = await AC.decodeAudioData(await r.arrayBuffer()); onProg(++done, list.length); }));
}
// ---------- timeline layout: each part fills its script timecode ----------
function walk(s, unit) {
  const gap = PARTS[s.pt - 1].gap ?? GAP; let cur = 0; const ev = [], m = {};
  s.seq.forEach(e => {
    if (e.w !== undefined) { if (e.m) m[e.m] = cur; cur += e.w + (e.grow ? e.grow * unit : 0); return; }
    if (e.at !== undefined) { ev.push({ ...e, t: e.at }); return; }
    if (e.m) m[e.m] = cur;
    if (e.s) { const d = vlen(e); ev.push({ ...e, t: cur, d }); cur += d + gap; }
    else if (!e.m || e.a || e.amb) ev.push({ ...e, t: cur });
  });
  ev.sort((a, b) => a.t - b.t); s.ev = ev; s.m = m; s.nat = cur + (s.tail ?? 1); s.d = s.nat + (s.grow ?? .5) * unit;
  return s.d;
}
function layout() {
  PARTS.forEach(P_ => {
    const shots = SHOTS.filter(s => s.pt === P_.n);
    const nat = shots.reduce((a, s) => a + walk(s, 0), 0);
    const wsum = shots.reduce((a, s) => a + (s.grow ?? .5) + s.seq.reduce((b, e) => b + (e.w !== undefined && e.grow ? e.grow : 0), 0), 0);
    P_.nat = nat; P_.unit = Math.max(0, P_.dur - nat) / wsum;
    shots.forEach(s => walk(s, P_.unit));
  });
  total = 0; SHOTS.forEach(s => { s.start = total; total += s.d; });
}
function playClip(e) {
  const buf = buffers[e.a]; if (!buf) return 0;
  const src = AC.createBufferSource(); src.buffer = buf; const g = AC.createGain(); g.gain.value = e.g ?? 1;
  src.connect(g); g.connect(chains[e.fx || 'dry']);
  src.start(); const rec = { src, g }; active.add(rec); src.onended = () => active.delete(rec);
  return buf.duration;
}
function playVoice(e) {
  const buf = buffers[e.v]; if (!buf) return;
  const src = AC.createBufferSource(); src.buffer = buf; const g = AC.createGain(); g.gain.value = 1;
  src.connect(g); g.connect(voiceBus);
  if (e.who === KAN) { g.connect(chains.sendKan); g.connect(an.kan); } else if (e.who === IT) { g.connect(chains.sendThing); g.connect(an.thing); }
  src.start(); const rec = { src, g }; active.add(rec); src.onended = () => active.delete(rec);
  duck(buf.duration);
}
// SFX and ambience dip ~5 dB while someone speaks, then come back
function duck(dur) {
  const now = AC.currentTime, p = bed.gain; duckUntil = Math.max(duckUntil, now + dur);
  p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(.56, now + .15);
  p.setValueAtTime(.56, duckUntil); p.linearRampToValueAtTime(1, duckUntil + .6);
}
function setAmb(name, gain, fade = .6) {
  const now = AC.currentTime; let a = ambs[name];
  if (!a && gain <= .0001) return;
  if (!a) { const src = AC.createBufferSource(); src.buffer = buffers[AMB_SRC[name]]; src.loop = true; const g = AC.createGain(); g.gain.value = 0; src.connect(g); g.connect(name === 'duct' ? chains.duct : bed); src.start(now, name === 'drone' ? 0 : Math.random() * (src.buffer.duration - .5)); a = ambs[name] = { src, g }; }
  a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(gain, now + Math.max(.02, fade));
  if (gain <= .0001) { const old = a; setTimeout(() => { if (ambs[name] === old) { try { old.src.stop(); } catch (e) { } delete ambs[name]; } }, (fade + .2) * 1000); }
}
function applyAmb(s) { const want = s.amb || {}; Object.keys(ambs).forEach(n => { if (!(n in want)) setAmb(n, 0, 1.2); }); for (const n in want) setAmb(n, want[n], 1.5); }
function killAll() {
  const now = AC.currentTime;
  active.forEach(r => { r.g.gain.cancelScheduledValues(now); r.g.gain.setValueAtTime(r.g.gain.value, now); r.g.gain.linearRampToValueAtTime(0, now + .03); try { r.src.stop(now + .05); } catch (e) { } });
  active.clear();
  for (const n in ambs) { const a = ambs[n]; a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(0, now + .03); try { a.src.stop(now + .06); } catch (e) { } delete ambs[n]; }
  bed.gain.cancelScheduledValues(now); bed.gain.setValueAtTime(1, now); duckUntil = 0;
  clearSubs();
}
// ---------- subtitles (+ mouth movement for whoever is speaking) ----------
let subs = [];
function addSub(e) {
  const el = document.createElement('span'); el.className = 'sub' + (e.who ? ' spk' : '');
  if (e.who) { const w = document.createElement('span'); w.className = 'who'; w.textContent = e.who; el.appendChild(w); }
  el.appendChild(document.createTextNode(e.who ? `“${e.s}”` : e.s));
  $('subs').appendChild(el); subs.push({ el, until: AC.currentTime + e.d, who: e.who }); while (subs.length > 2) subs.shift().el.remove();
}
const lvBuf = new Float32Array(512);
function level(a) { if (!a) return 0; a.getFloatTimeDomainData(lvBuf); let s = 0; for (let i = 0; i < 512; i++) s += lvBuf[i] * lvBuf[i]; return clamp(Math.sqrt(s / 512)); }
function clearSubs() { subs.forEach(s => s.el.remove()); subs = []; }
function tickSubs() {
  const now = AC.currentTime; subs = subs.filter(s => now > s.until ? (s.el.remove(), false) : true);
  TALK.kan = Math.max(clamp(level(an.kan) * 7), TALK.kan * .7);
  TALK.thing = Math.max(clamp(level(an.thing) * 6), TALK.thing * .85);
}
// ---------- transport ----------
function fire(e) {
  if (e.amb) { setAmb(e.amb, e.g, e.f); return; }
  if (e.a) playClip(e);
  if (e.v) playVoice(e);
  if (e.s && $('subTog').checked) addSub(e);
}
function goTo(i, off = 0, hard = true) {
  idx = clamp(i, 0, SHOTS.length - 1); if (hard) killAll();
  shotStart = AC.currentTime - off; const s = SHOTS[idx];
  applyAmb(s); evPtr = 0;
  while (evPtr < s.ev.length && s.ev[evPtr].t < off - .05) { const e = s.ev[evPtr++]; if (e.amb) setAmb(e.amb, e.g, .2); }
  updateUI();
}
function step() {
  const s = SHOTS[idx], t = AC.currentTime - shotStart;
  while (evPtr < s.ev.length && s.ev[evPtr].t <= t) fire(s.ev[evPtr++]);
  if (t >= s.d) { if (idx < SHOTS.length - 1) goTo(idx + 1, t - s.d, false); else finish(); }
}
function finish() { ended = true; playing = false; AC.suspend(); $('intro').style.display = 'flex'; $('startBtn').textContent = '▶ ดูอีกครั้ง'; $('playBtn').textContent = '▶'; }
// ---------- UI ----------
function fmt(x) { x = Math.max(0, Math.floor(x)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; }
function buildUI() {
  const tl = $('timeline'); tl.innerHTML = '';
  SHOTS.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'seg' + (i && SHOTS[i - 1].pt !== s.pt ? ' scStart' : ''); d.style.flexGrow = s.d || 1; d.title = `ช่วงที่ ${s.pt} · ช็อต ${i + 1}: ${s.cam}`;
    d.innerHTML = '<div class="fill"></div>'; d.onclick = ev => { if (!started) return; const r = d.getBoundingClientRect(); goTo(i, (ev.clientX - r.left) / r.width * s.d); }; tl.appendChild(d);
  });
  const sc = $('scenes'); sc.innerHTML = '';
  PARTS.forEach(P_ => { const b = document.createElement('button'); b.textContent = `${P_.n} · ${P_.name}`; b.onclick = () => started && goTo(SHOTS.findIndex(s => s.pt === P_.n)); sc.appendChild(b); });
}
function updateUI() {
  const segs = $('timeline').children;
  for (let i = 0; i < segs.length; i++) { segs[i].classList.toggle('done', i < idx); segs[i].classList.toggle('act', i === idx); if (i !== idx) segs[i].firstChild.style.width = ''; }
  [...$('scenes').children].forEach((b, i) => b.classList.toggle('act', PARTS[i].n === SHOTS[idx].pt));
  const s = SHOTS[idx], P_ = PARTS[s.pt - 1];
  $('shotTag').textContent = `ช่วงที่ ${P_.n}: ${P_.name} · ช็อต ${idx + 1}/${SHOTS.length}`; $('desc').textContent = s.cam;
}
function togglePlay() { if (!started) return; if (playing) { AC.suspend(); playing = false; $('playBtn').textContent = '▶'; } else { AC.resume(); playing = true; $('playBtn').textContent = '⏸'; } }
$('playBtn').onclick = togglePlay;
$('prevBtn').onclick = () => started && goTo(AC.currentTime - shotStart > 1.5 ? idx : idx - 1);
$('nextBtn').onclick = () => started && goTo(idx + 1);
$('descTog').onchange = e => $('desc').style.display = e.target.checked ? 'block' : 'none';
$('subTog').onchange = e => { if (!e.target.checked) clearSubs(); };
document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); togglePlay(); } if (e.code === 'ArrowRight') $('nextBtn').onclick(); if (e.code === 'ArrowLeft') $('prevBtn').onclick(); });
$('startBtn').onclick = async () => {
  if (ended) { ended = false; $('intro').style.display = 'none'; await AC.resume(); playing = true; $('playBtn').textContent = '⏸'; goTo(0); return; }
  $('startBtn').disabled = true;
  try { buildAudio(); await loadAll((d, n) => $('loadMsg').textContent = `กำลังโหลดเสียง… ${d}/${n}`); }
  catch (err) { $('loadMsg').textContent = 'โหลดเสียงไม่สำเร็จ (' + err.message + ') — ต้องเปิดผ่านเว็บเซิร์ฟเวอร์'; $('startBtn').disabled = false; return; }
  layout(); buildUI(); await AC.resume();
  $('intro').style.display = 'none'; started = playing = true; $('playBtn').textContent = '⏸'; goTo(0);
};
// ---------- render ----------
function frame() {
  requestAnimationFrame(frame); if (window.__freeze) return;
  if (started) { step(); tickSubs(); }
  const s = SHOTS[idx], d = s.d || 8, t = started ? Math.max(0, AC.currentTime - shotStart) : 3.5, p = clamp(t / d);
  drawShot(idx, t);
  if (started) { const sg = $('timeline').children[idx]; if (sg) sg.firstChild.style.width = p * 100 + '%'; $('clock').textContent = `${fmt(s.start + t)} / ${fmt(total)}`; }
}
function drawShot(idx, t) {
  const s = SHOTS[idx], d = s.d || 8, p = clamp(t / d);
  const c = pen.reset(); LIGHTS = []; c.rect(0, 0, W, H, '#000');
  c.push(); try { s.draw(c, t, p, s.m || {}, d); } catch (err) { console.error(err); } while (c.st.length) c.pop();
  // vignette + cuts between parts dip to black
  c.rect(0, 0, W, H, c.rad(640, 360, 820, [[.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]));
  const nx = SHOTS[idx + 1];
  if (nx && nx.pt !== s.pt && d - t < .6) fadeBlack(c, 1 - (d - t) / .6);
  if (idx > 0 && SHOTS[idx - 1].pt !== s.pt && t < .6) fadeBlack(c, 1 - t / .6);
  frameG.innerHTML = c.svg();
}
layout(); buildUI(); updateUI(); requestAnimationFrame(frame);
// hooks for rendering the film to video offline (same drawing, same audio graph on an OfflineAudioContext)
const exportApi = { buildAudio, loadAll, drawShot, get AC() { return AC; }, get buffers() { return buffers; }, get chains() { return chains; }, get bed() { return bed; }, get voiceBus() { return voiceBus; }, get total() { return total; }, AMB_SRC };
window.__dbg = { exp: exportApi, goTo: (i, o) => goTo(i, o), layout, get started() { return started; }, SHOTS, PARTS, est, render(i, t) { idx = i; const s = SHOTS[i]; const c = pen.reset(); LIGHTS = []; c.rect(0, 0, W, H, '#000'); c.push(); s.draw(c, t, clamp(t / s.d), s.m, s.d); while (c.st.length) c.pop(); c.rect(0, 0, W, H, c.rad(640, 360, 820, [[.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']])); frameG.innerHTML = c.svg(); } };
}
