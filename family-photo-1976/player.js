// ===== Player: layout from real clip lengths, Web Audio mix + lip-sync, subtitles =====
{
// the stage is an <svg>: static defs (filters + the 1976 photos as symbols) and one <g> rebuilt every frame
const stage = document.getElementById('cv'), frameG = document.getElementById('frame'), pen = new Pen();
document.getElementById('sdefs').innerHTML = STATIC_DEFS + PHOTO_DEFS() + '<clipPath id="stageclip"><rect width="1280" height="720"/></clipPath>';
const $ = id => document.getElementById(id);
const AMB_SRC = { clock: 'sfx_clock', drip: 'sfx_drip', blinds: 'sfx_blinds', wind: 'sfx_wind', drone: '#drone', room: '#room' };
let AC, master, musBus, buffers = {}, chains = {}, active = new Set(), ambs = {}, lipNodes = {}, talking = 0;
const DEF_GROW = .25; // share of a scene's spare time that an unmarked shot's tail takes
let idx = 0, shotStart = 0, evPtr = 0, playing = false, started = false, ended = false, total = 0;

// ---------- audio graph ----------
const node = (type, props = {}) => { const n = AC['create' + type](); for (const k in props) { if (n[k] instanceof AudioParam) n[k].value = props[k]; else n[k] = props[k]; } return n; };
const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n; };
function curve(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }
function ir(sec, decay) { const r = AC.sampleRate, len = Math.floor(sec * r), b = AC.createBuffer(2, len, r); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); } return b; }
function buildAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  master = node('Gain', { gain: .95 }); chain(master, node('DynamicsCompressor', { threshold: -16, ratio: 3.5, attack: .005, release: .25 }), AC.destination);
  const room = node('Convolver', { buffer: ir(1.6, 4) }), roomRet = node('Gain', { gain: .3 }); chain(room, roomRet, master);
  const hall = node('Convolver', { buffer: ir(2.8, 3) }), hallRet = node('Gain', { gain: .6 }); chain(hall, hallRet, master);
  const dry = node('Gain'); dry.connect(master); const ds = node('Gain', { gain: .16 }); dry.connect(ds); ds.connect(room);
  musBus = node('Gain', { gain: 1 }); musBus.connect(master);
  const vo = node('Gain', { gain: 1.05 }); chain(vo, node('BiquadFilter', { type: 'highpass', frequency: 70 }), master); // narrator: close & dry
  const ph = node('Gain'); chain(ph, node('BiquadFilter', { type: 'highpass', frequency: 380 }), node('BiquadFilter', { type: 'lowpass', frequency: 3200 }), node('WaveShaper', { curve: curve(2.2) }), node('Gain', { gain: .75 }), master);
  const far = node('Gain'), flp = node('BiquadFilter', { type: 'lowpass', frequency: 2400 }); chain(far, flp, node('Gain', { gain: .5 }), master); const fs = node('Gain', { gain: .8 }); flp.connect(fs); fs.connect(hall);
  chains = { dry, vo, phone: ph, far };
  // synthetic beds: low drone (all partials on a 1/8 Hz grid → loops seamlessly) and room tone
  const r = AC.sampleRate, L = r * 8;
  const drone = AC.createBuffer(2, L, r);
  for (let ch = 0; ch < 2; ch++) { const d = drone.getChannelData(ch); for (let i = 0; i < L; i++) { const t = i / r; d[i] = .22 * Math.sin(2 * Math.PI * 55 * t) + .16 * Math.sin(2 * Math.PI * (55.375 + ch * .125) * t) + .07 * Math.sin(2 * Math.PI * 82.5 * t) * (.6 + .4 * Math.sin(2 * Math.PI * .125 * t)) + .03 * Math.sin(2 * Math.PI * 110.25 * t); } }
  buffers['#drone'] = drone;
  const rm = AC.createBuffer(2, r * 4, r); for (let ch = 0; ch < 2; ch++) { const d = rm.getChannelData(ch); let b = 0; for (let i = 0; i < d.length; i++) { b = .985 * b + (Math.random() * 2 - 1) * .02; d[i] = b; } }
  buffers['#room'] = rm;
}
async function loadAll(onProg) {
  const names = new Set(Object.values(AMB_SRC).filter(n => n[0] !== '#'));
  SCENES.forEach(S => S.mus && names.add(S.mus));
  SHOTS.forEach(s => s.seq.forEach(e => { if (e.v) names.add(e.v); if (e.a) names.add(e.a); }));
  const list = [...names]; let done = 0;
  await Promise.all(list.map(async n => { const r = await fetch(`audio/${n}.mp3`); if (!r.ok) throw new Error(n); buffers[n] = await AC.decodeAudioData(await r.arrayBuffer()); onProg(++done, list.length); }));
}
// ---------- timeline layout from real durations ----------
function walk(s, unit) {
  let cur = 0; const ev = [], m = {};
  s.seq.forEach(e => {
    if (e.w !== undefined) { if (e.m) m[e.m] = cur; cur += e.w + (e.grow ? e.grow * unit : 0); return; }
    const at = cur; if (e.m) m[e.m] = at;
    if (e.v) { ev.push({ ...e, t: at, fx: e.fx || (e.lip ? 'dry' : 'vo') }); cur = at + buffers[e.v].duration; if (e.m) m[e.m + '_end'] = cur; }
    else ev.push({ ...e, t: at });
  });
  s.ev = ev; s.m = m; s.d = Math.max(s.min || 0, cur + (s.tail ?? 1) + (s.grow ?? DEF_GROW) * unit);
  return s.d;
}
function layout() {
  // pass 1: natural length from the clips; pass 2: share each scene's spare time (script timecode − natural) by grow weight
  SCENES.forEach(S => {
    const shots = SHOTS.filter(s => s.sc === S.n);
    const nat = shots.reduce((a, s) => a + walk(s, 0), 0);
    const wsum = shots.reduce((a, s) => a + (s.grow ?? DEF_GROW) + s.seq.reduce((b, e) => b + (e.w !== undefined && e.grow ? e.grow : 0), 0), 0);
    const unit = S.dur && wsum ? Math.max(0, S.dur - nat) / wsum : 0;
    shots.forEach(s => walk(s, unit));
  });
  total = 0; SHOTS.forEach(s => { s.start = total; total += s.d; });
}
function playClip(e) {
  const buf = buffers[e.v || e.a]; if (!buf) return 0;
  const src = AC.createBufferSource(); src.buffer = buf; const g = AC.createGain(); g.gain.value = e.g ?? 1;
  src.connect(g); g.connect(chains[e.fx || 'dry']);
  if (e.lip) { const an = AC.createAnalyser(); an.fftSize = 512; g.connect(an); lipNodes[e.lip] = { an, data: new Float32Array(512), src }; }
  if (e.v) duck(1);
  src.start(); const rec = { src, g }; active.add(rec); src.onended = () => { active.delete(rec); if (e.v) duck(-1); if (e.lip && lipNodes[e.lip]?.src === src) delete lipNodes[e.lip]; };
  return buf.duration;
}
function duck(d) {
  talking = Math.max(0, talking + d); const now = AC.currentTime, g = musBus.gain;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(talking ? .4 : 1, now + (talking ? .35 : 1.4));
}
function setAmb(name, gain, fade = .6) {
  const now = AC.currentTime; let a = ambs[name];
  if (!a && gain <= .0001) return;
  const isMus = name.startsWith('m_');
  if (!a) { const src = AC.createBufferSource(); src.buffer = buffers[isMus ? name : AMB_SRC[name]]; src.loop = true; const g = AC.createGain(); g.gain.value = 0; src.connect(g); g.connect(isMus ? musBus : master); src.start(now, isMus ? 0 : Math.random() * (src.buffer.duration - .5)); a = ambs[name] = { src, g }; }
  a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(gain, now + Math.max(.02, fade));
  if (gain <= .0001) { const old = a; setTimeout(() => { if (ambs[name] === old) { try { old.src.stop(); } catch (e) { } delete ambs[name]; } }, (fade + .2) * 1000); }
}
function applyAmb(s) { const want = { ...(s.amb || {}) }, S = SCENES[s.sc - 1]; if (S.mus && !s.noMus) want[S.mus] = S.mg ?? .55; Object.keys(ambs).forEach(n => { if (!(n in want)) setAmb(n, 0, .7); }); for (const n in want) setAmb(n, want[n], n.startsWith('m_') ? 2.5 : 1); }
function killAll() {
  const now = AC.currentTime;
  active.forEach(r => { r.g.gain.cancelScheduledValues(now); r.g.gain.setValueAtTime(r.g.gain.value, now); r.g.gain.linearRampToValueAtTime(0, now + .03); try { r.src.stop(now + .05); } catch (e) { } });
  active.clear(); lipNodes = {}; talking = 0; musBus.gain.cancelScheduledValues(now); musBus.gain.setValueAtTime(1, now);
  for (const n in ambs) { const a = ambs[n]; a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(0, now + .03); try { a.src.stop(now + .06); } catch (e) { } delete ambs[n]; }
  clearSubs();
}
function updateLips() {
  for (const k of ['anon', 'doc']) {
    const n = lipNodes[k]; let v = 0;
    if (n) { n.an.getFloatTimeDomainData(n.data); let s = 0; for (const x of n.data) s += x * x; v = clamp((Math.sqrt(s / n.data.length) - .015) * 9); }
    LIP[k] = LIP[k] * .45 + v * .55;
  }
}
// ---------- subtitles ----------
let subs = [];
function addSub(text, dur, dialogue) {
  const el = document.createElement('span'); el.className = 'sub'; el.textContent = dialogue ? `“${text}”` : text;
  $('subs').appendChild(el); subs.push({ el, until: AC.currentTime + dur }); while (subs.length > 2) subs.shift().el.remove();
}
function clearSubs() { subs.forEach(s => s.el.remove()); subs = []; }
function tickSubs() { const now = AC.currentTime; subs = subs.filter(s => now > s.until ? (s.el.remove(), false) : true); }
// ---------- transport ----------
function fire(e) {
  if (e.kill) { killAll(); return; }
  if (e.amb) { setAmb(e.amb, e.g, e.f); return; }
  const d = playClip(e);
  if (e.v && $('subTog').checked) addSub(LINE_TEXT[e.v], d + .3, !!e.lip);
}
function goTo(i, off = 0, hard = true) {
  idx = clamp(i, 0, SHOTS.length - 1); if (hard) killAll();
  shotStart = AC.currentTime - off; const s = SHOTS[idx];
  applyAmb(s); evPtr = 0;
  while (evPtr < s.ev.length && s.ev[evPtr].t < off - .05) { const e = s.ev[evPtr++]; if (e.amb) setAmb(e.amb, e.g, .2); if (e.kill) killAll(); }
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
    const d = document.createElement('div'); d.className = 'seg' + (i && SHOTS[i - 1].sc !== s.sc ? ' scStart' : ''); d.style.flexGrow = s.d || 1; d.title = `ฉาก ${s.sc}: ${s.cam}`;
    d.innerHTML = '<div class="fill"></div>'; d.onclick = ev => { if (!started) return; const r = d.getBoundingClientRect(); goTo(i, (ev.clientX - r.left) / r.width * s.d); }; tl.appendChild(d);
  });
  const sc = $('scenes'); sc.innerHTML = '';
  SCENES.forEach(S => { const b = document.createElement('button'); b.textContent = S.n; b.title = `${S.act} · ฉาก ${S.n}: ${S.name}`; b.onclick = () => started && goTo(SHOTS.findIndex(s => s.sc === S.n)); sc.appendChild(b); });
}
function updateUI() {
  const segs = $('timeline').children;
  for (let i = 0; i < segs.length; i++) { segs[i].classList.toggle('done', i < idx); segs[i].classList.toggle('act', i === idx); if (i !== idx) segs[i].firstChild.style.width = ''; }
  [...$('scenes').children].forEach((b, i) => b.classList.toggle('act', SCENES[i].n === SHOTS[idx].sc));
  const s = SHOTS[idx], S = SCENES[s.sc - 1];
  $('shotTag').textContent = `${S.act} · ฉาก ${S.n}: ${S.name}`; $('desc').textContent = s.cam;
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
  requestAnimationFrame(frame);
  if (started) { step(); tickSubs(); updateLips(); }
  const s = SHOTS[idx], d = s.d || 6, t = started ? Math.max(0, AC.currentTime - shotStart) : 1.5, p = clamp(t / d);
  const c = pen.reset(); c.rect(0, 0, W, H, '#000');
  c.push(); try { s.draw(c, t, p, { m: s.m || {}, d }); } catch (err) { console.error(err); } while (c.st.length) c.pop();
  vignette(c, .55); // film grain is a CSS overlay
  const nx = SHOTS[idx + 1];
  if (nx && nx.sc !== s.sc && d - t < .4) c.rect(0, 0, W, H, `rgba(0,0,0,${f2(1 - (d - t) / .4)})`);
  if (idx > 0 && SHOTS[idx - 1].sc !== s.sc && t < .4) c.rect(0, 0, W, H, `rgba(0,0,0,${f2(1 - t / .4)})`);
  frameG.innerHTML = c.svg();
  if (started) { const sg = $('timeline').children[idx]; if (sg) sg.firstChild.style.width = p * 100 + '%'; $('clock').textContent = `${fmt(s.start + t)} / ${fmt(total)}`; }
}
buildUI(); updateUI(); requestAnimationFrame(frame);
window.__dbg = { goTo: (i, o) => goTo(i, o), get started() { return started; }, SHOTS };
}
