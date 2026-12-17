// ===== Player: timeline, Web Audio dubbing/mixing, subtitles =====
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
let mode = 'short';
const AMB_SRC = { insects: 'sfx_insects', night: 'sfx_night', engine: 'sfx_engine', wind: 'sfx_wind', heart: 'sfx_heart', birds: 'sfx_birds', hiss: '#hiss', hum: '#hum' };
SHOTS.forEach(s => s.ev.sort((a, b) => a.t - b.t));
const durOf = s => mode === 'full' ? s.d : s.cd;
const total = () => SHOTS.reduce((a, s) => a + durOf(s), 0);
const startOf = i => SHOTS.slice(0, i).reduce((a, s) => a + durOf(s), 0);

// ---------- audio ----------
let AC, master, buffers = {}, chains = {}, active = new Set(), ambs = {};
function curve(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }
function ir(sec, decay, pre = 0) {
  const r = AC.sampleRate, len = Math.floor(sec * r), b = AC.createBuffer(2, len, r);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = i < pre * r ? 0 : (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
function node(type, props = {}) { const n = AC['create' + type](); for (const k in props) { if (n[k] instanceof AudioParam) n[k].value = props[k]; else n[k] = props[k]; } return n; }
function chainOf(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes; }
function buildAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const comp = node('DynamicsCompressor', { threshold: -14, ratio: 4, attack: .005, release: .2 });
  master = node('Gain', { gain: .9 }); chainOf(master, comp, AC.destination);
  const outdoor = node('Convolver', { buffer: ir(3.2, 3, .02) }); const outRet = node('Gain', { gain: .55 }); chainOf(outdoor, outRet, master);
  const room = node('Convolver', { buffer: ir(1.4, 4) }); const roomRet = node('Gain', { gain: .35 }); chainOf(room, roomRet, master);
  // dry voice: a touch of room
  const dry = node('Gain'); dry.connect(master); const drySend = node('Gain', { gain: .18 }); dry.connect(drySend); drySend.connect(room);
  // village loudspeaker: band-limited, overdriven horn + slap echo + outdoor tail
  const sIn = node('Gain'), hp = node('BiquadFilter', { type: 'highpass', frequency: 420 }), lp = node('BiquadFilter', { type: 'lowpass', frequency: 3600 }),
    pk = node('BiquadFilter', { type: 'peaking', frequency: 1700, gain: 7, Q: 1.1 }), sh = node('WaveShaper', { curve: curve(7), oversample: '2x' }), sOut = node('Gain', { gain: .55 });
  chainOf(sIn, hp, lp, pk, sh, sOut, master);
  const dl = node('Delay', { delayTime: .29 }), fb = node('Gain', { gain: .32 }), dlOut = node('Gain', { gain: .4 });
  sh.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dlOut); dlOut.connect(master);
  const sSend = node('Gain', { gain: .55 }); sh.connect(sSend); sSend.connect(outdoor);
  // phone
  const pIn = node('Gain'); chainOf(pIn, node('BiquadFilter', { type: 'highpass', frequency: 380 }), node('BiquadFilter', { type: 'lowpass', frequency: 3100 }), node('WaveShaper', { curve: curve(2.5) }), node('Gain', { gain: .7 }), master);
  // far away (outside, distant)
  const fIn = node('Gain'), flp = node('BiquadFilter', { type: 'lowpass', frequency: 1900 }), fg = node('Gain', { gain: .45 }), fs = node('Gain', { gain: .9 });
  chainOf(fIn, flp, fg, master); flp.connect(fs); fs.connect(outdoor);
  // whispers
  const wIn = node('Gain'), whp = node('BiquadFilter', { type: 'highpass', frequency: 250 }), wg = node('Gain', { gain: .8 }), ws = node('Gain', { gain: .6 });
  chainOf(wIn, whp, wg, master); whp.connect(ws); ws.connect(room);
  // old radio
  const rIn = node('Gain'); chainOf(rIn, node('BiquadFilter', { type: 'bandpass', frequency: 1300, Q: .7 }), node('WaveShaper', { curve: curve(3) }), node('Gain', { gain: .8 }), master);
  chains = { dry, speaker: sIn, phone: pIn, far: fIn, whisper: wIn, radio: rIn };
  // synthetic beds
  const r = AC.sampleRate;
  const hiss = AC.createBuffer(2, r * 4, r);
  for (let ch = 0; ch < 2; ch++) { const d = hiss.getChannelData(ch); let b0 = 0, b1 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = .97 * b0 + w * .3; b1 = w - b0 * .5; d[i] = (b1 * .5 + (Math.random() < .0004 ? (Math.random() - .5) * 3 : 0)) * .5; } }
  buffers['#hiss'] = hiss;
  const hum = AC.createBuffer(1, r * 2, r), hd = hum.getChannelData(0);
  for (let i = 0; i < hd.length; i++) { const t = i / r; hd[i] = .35 * Math.sin(2 * Math.PI * 50 * t) + .2 * Math.sin(2 * Math.PI * 100 * t) + .1 * Math.sin(2 * Math.PI * 150 * t) + (Math.random() - .5) * .04; }
  buffers['#hum'] = hum;
}
async function loadAll(onProg) {
  const names = new Set();
  SHOTS.forEach(s => { s.ev.forEach(e => e.a && names.add(e.a)); s.amb.forEach(([n]) => AMB_SRC[n][0] !== '#' && names.add(AMB_SRC[n])); s.ev.forEach(e => e.amb && AMB_SRC[e.amb][0] !== '#' && names.add(AMB_SRC[e.amb])); });
  let done = 0; const list = [...names];
  await Promise.all(list.map(async n => {
    const r = await fetch(`audio/${n}.mp3`); const ab = await r.arrayBuffer();
    buffers[n] = await AC.decodeAudioData(ab); onProg(++done, list.length);
  }));
}
function playClip(e) {
  const buf = buffers[e.a]; if (!buf) return 0;
  const src = AC.createBufferSource(); src.buffer = buf;
  const g = AC.createGain(); g.gain.value = e.g ?? 1;
  let out = g;
  if (e.fx === 'whisper') { const p = AC.createStereoPanner(); p.pan.value = Math.sin(e.t * 7.3 + (e.a.length)) * .8; g.connect(p); out = p; }
  src.connect(g); out.connect(chains[e.fx || 'dry']);
  if (e.fadeTo) { const now = AC.currentTime; g.gain.setValueAtTime(e.g ?? 1, now + e.fadeTo[1] * .3); g.gain.linearRampToValueAtTime(e.fadeTo[0], now + e.fadeTo[1]); }
  const off = e.off || 0; src.start(AC.currentTime, off);
  const rec = { src, g }; active.add(rec); src.onended = () => active.delete(rec);
  return buf.duration - off;
}
function setAmb(name, gain, fade = .5) {
  const now = AC.currentTime; let a = ambs[name];
  if (!a && gain <= 0.0001) return;
  if (!a) {
    const src = AC.createBufferSource(); src.buffer = buffers[AMB_SRC[name]]; src.loop = true;
    const g = AC.createGain(); g.gain.value = 0; src.connect(g); g.connect(name === 'hiss' ? chains.speaker : master);
    src.start(now, Math.random() * Math.max(0, src.buffer.duration - 1)); a = ambs[name] = { src, g };
  }
  a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now);
  a.g.gain.linearRampToValueAtTime(gain, now + Math.max(.02, fade));
  if (gain <= 0.0001) { const old = a; setTimeout(() => { if (ambs[name] === old && old.g.gain.value < .001) { try { old.src.stop(); } catch (e) { } delete ambs[name]; } }, (fade + .2) * 1000); }
}
function applyAmb(shot) {
  const want = Object.fromEntries(shot.amb);
  Object.keys(ambs).forEach(n => { if (!(n in want)) setAmb(n, 0, .6); });
  for (const n in want) setAmb(n, want[n], .8);
}
function killAll(hard = true) {
  const now = AC.currentTime;
  active.forEach(r => { r.g.gain.cancelScheduledValues(now); r.g.gain.setValueAtTime(r.g.gain.value, now); r.g.gain.linearRampToValueAtTime(0, now + .02); try { r.src.stop(now + .03); } catch (e) { } });
  active.clear();
  for (const n in ambs) { const a = ambs[n]; a.g.gain.cancelScheduledValues(now); a.g.gain.setValueAtTime(a.g.gain.value, now); a.g.gain.linearRampToValueAtTime(0, now + .02); try { a.src.stop(now + .05); } catch (e) { } delete ambs[n]; }
  clearSubs();
}

// ---------- subtitles ----------
let subs = [];
function addSub(who, text, dur, cls = '') {
  const el = document.createElement('span'); el.className = 'sub ' + cls;
  el.innerHTML = (who ? `<span class="who">${who}</span>` : '') + text;
  $('subs').appendChild(el); subs.push({ el, until: AC.currentTime + dur });
  while (subs.length > 3) subs.shift().el.remove();
}
function clearSubs() { subs.forEach(s => s.el.remove()); subs = []; }
function tickSubs() { const now = AC.currentTime; subs = subs.filter(s => { if (now > s.until) { s.el.remove(); return false; } return true; }); }

// ---------- timeline ----------
let idx = 0, shotStart = 0, evPtr = 0, playing = false, started = false, ended = false;
function fire(e) {
  if (e.kill) { killAll(); return; }
  if (e.amb) { setAmb(e.amb, e.g, e.f); }
  let dur = 2.2;
  if (e.a) dur = playClip(e) + .4;
  if (e.txt && $('subTog').checked) addSub(e.who, e.txt, Math.max(1.6, dur), e.fx === 'speaker' ? 'spk' : '');
  if (e.cap && $('subTog').checked) addSub('', e.cap, Math.min(3, Math.max(1.8, dur)), 'cap');
}
function goTo(i, off = 0, hard = true) {
  idx = clamp(i, 0, SHOTS.length - 1);
  if (hard) killAll();
  shotStart = AC.currentTime - off;
  const s = SHOTS[idx];
  evPtr = 0; while (evPtr < s.ev.length && s.ev[evPtr].t < off - .05) { const e = s.ev[evPtr]; if (e.amb) setAmb(e.amb, e.g, .3); evPtr++; }
  applyAmb(s);
  // events that set amb before offset should override base amb
  s.ev.slice(0, evPtr).forEach(e => { if (e.amb) setAmb(e.amb, e.g, .3); if (e.kill) killAll(); });
  updateUI();
}
function step() {
  if (!started) return;
  const s = SHOTS[idx], t = AC.currentTime - shotStart;
  while (evPtr < s.ev.length && s.ev[evPtr].t <= t) fire(s.ev[evPtr++]);
  if (t >= durOf(s)) {
    if (idx < SHOTS.length - 1) goTo(idx + 1, t - durOf(s), false);
    else finish();
  }
}
function finish() {
  ended = true; playing = false; AC.suspend();
  $('intro').style.display = 'flex'; $('startBtn').textContent = '▶ ดูอีกครั้ง'; $('playBtn').textContent = '▶';
}

// ---------- UI ----------
function buildUI() {
  const tl = $('timeline'); tl.innerHTML = '';
  SHOTS.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'seg' + (i && SHOTS[i - 1].sc !== s.sc ? ' scStart' : '');
    d.style.flexGrow = durOf(s); d.title = `ช็อต ${s.id}: ${s.desc}`;
    d.innerHTML = '<div class="fill"></div>';
    d.onclick = ev => { if (!started) return; const r = d.getBoundingClientRect(); goTo(i, (ev.clientX - r.left) / r.width * durOf(s)); };
    tl.appendChild(d);
  });
  const sc = $('scenes'); sc.innerHTML = '';
  SCENES.forEach(S => {
    const b = document.createElement('button'); b.textContent = `${S.n}. ${S.name}`; b.title = S.place;
    b.onclick = () => started && goTo(SHOTS.findIndex(s => s.sc === S.n)); sc.appendChild(b);
  });
}
function fmt(x) { x = Math.max(0, Math.floor(x)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; }
function updateUI() {
  const segs = $('timeline').children;
  for (let i = 0; i < segs.length; i++) { segs[i].classList.toggle('done', i < idx); segs[i].classList.toggle('act', i === idx); if (i !== idx) segs[i].firstChild.style.width = ''; }
  [...$('scenes').children].forEach((b, i) => b.classList.toggle('act', SCENES[i].n === SHOTS[idx].sc));
  const s = SHOTS[idx], S = SCENES[s.sc - 1];
  $('shotTag').textContent = `${S.act}  ·  ฉาก ${S.n}: ${S.name}  ·  ช็อต ${s.id}`;
  $('desc').innerHTML = `<b>${S.place}</b><br>${s.desc}`;
}
function setMode(m) {
  const frac = started ? (AC.currentTime - shotStart) / durOf(SHOTS[idx]) : 0;
  mode = m; $('modeSel').value = m; document.querySelector(`input[name=mode][value=${m}]`).checked = true;
  buildUI(); if (started) { shotStart = AC.currentTime - frac * durOf(SHOTS[idx]); updateUI(); }
}
function togglePlay() {
  if (!started) return;
  if (playing) { AC.suspend(); playing = false; $('playBtn').textContent = '▶'; }
  else { AC.resume(); playing = true; $('playBtn').textContent = '⏸'; }
}
$('playBtn').onclick = togglePlay;
$('prevBtn').onclick = () => started && goTo(AC.currentTime - shotStart > 1.5 ? idx : idx - 1);
$('nextBtn').onclick = () => started && goTo(idx + 1);
$('modeSel').onchange = e => setMode(e.target.value);
document.querySelectorAll('input[name=mode]').forEach(r => r.onchange = e => setMode(e.target.value));
$('descTog').onchange = e => $('desc').style.display = e.target.checked ? 'block' : 'none';
$('subTog').onchange = e => { if (!e.target.checked) clearSubs(); };
document.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') $('nextBtn').onclick();
  if (e.code === 'ArrowLeft') $('prevBtn').onclick();
});
$('startBtn').onclick = async () => {
  if (ended) { ended = false; $('intro').style.display = 'none'; await AC.resume(); playing = true; $('playBtn').textContent = '⏸'; goTo(0); return; }
  $('startBtn').disabled = true;
  try {
    buildAudio();
    await loadAll((d, n) => $('loadMsg').textContent = `กำลังโหลดเสียงพากย์… ${d}/${n}`);
  } catch (err) { $('loadMsg').textContent = 'โหลดเสียงไม่สำเร็จ: ' + err.message + ' (ต้องเปิดผ่านเว็บเซิร์ฟเวอร์ ไม่ใช่ file://)'; $('startBtn').disabled = false; return; }
  await AC.resume();
  $('intro').style.display = 'none'; started = playing = true; $('playBtn').textContent = '⏸';
  goTo(0);
};

// ---------- render loop ----------
function frame() {
  requestAnimationFrame(frame);
  if (started) { step(); tickSubs(); }
  const s = SHOTS[idx];
  const t = started ? Math.max(0, AC.currentTime - shotStart) : 0, d = durOf(s), p = clamp(t / d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t, p); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  post(ctx, s.postFn ? s.postFn(t) : (s.post || {}));
  // fade in/out at shot boundaries (cuts mostly; tiny dip for scene changes)
  const next = SHOTS[idx + 1];
  if (next && next.sc !== s.sc && d - t < .35) { ctx.fillStyle = `rgba(0,0,0,${1 - (d - t) / .35})`; ctx.fillRect(0, 0, W, H); }
  if (idx > 0 && SHOTS[idx - 1].sc !== s.sc && t < .35) { ctx.fillStyle = `rgba(0,0,0,${1 - t / .35})`; ctx.fillRect(0, 0, W, H); }
  if (started) {
    const segs = $('timeline').children; if (segs[idx]) segs[idx].firstChild.style.width = (p * 100) + '%';
    $('clock').textContent = `${fmt(startOf(idx) + t)} / ${fmt(total())}`;
  }
}
buildUI(); updateUI(); requestAnimationFrame(frame);
