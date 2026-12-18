// plays the 15 s scene with its sound (Web Audio), then offers a replay
{
const frameG = document.getElementById('frame'), btn = document.getElementById('play'), prog = document.getElementById('prog');
let AC, bufs = {}, t0 = 0, running = false, fired = 0, beds = [], cut = false;
async function load() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const names = [...new Set(CUES.map(c => c.a))];
  await Promise.all(names.map(async n => { const r = await fetch(`audio/${n}.mp3`); bufs[n] = await AC.decodeAudioData(await r.arrayBuffer()); }));
}
function play(c) { const s = AC.createBufferSource(); s.buffer = bufs[c.a]; const g = AC.createGain(); g.gain.value = c.g ?? 1; s.connect(g); g.connect(AC.destination); s.start(); if (c.loop) beds.push({ s, g }); }
function tick() {
  if (window.__freeze) return requestAnimationFrame(tick);
  const t = running ? Math.min(DUR, AC.currentTime - t0) : 2.2;
  if (running) {
    while (fired < CUES.length && CUES[fired].at <= t) play(CUES[fired++]);
    if (!cut && t >= 14.4) { cut = true; const n = AC.currentTime; beds.forEach(b => { b.g.gain.setValueAtTime(b.g.gain.value, n); b.g.gain.linearRampToValueAtTime(0, n + .6); b.s.stop(n + .65); }); } // beds fade out with the picture
    prog.style.width = t / DUR * 100 + '%';
  }
  frameG.innerHTML = render(t);
  if (running && t >= DUR) { running = false; btn.textContent = '↻ เล่นอีกครั้ง'; btn.style.display = ''; }
  requestAnimationFrame(tick);
}
btn.onclick = async () => {
  btn.disabled = true; if (!AC) { btn.textContent = 'กำลังโหลด…'; try { await load(); } catch (e) { btn.textContent = 'โหลดเสียงไม่สำเร็จ'; return; } }
  await AC.resume(); btn.disabled = false; btn.style.display = 'none'; t0 = AC.currentTime; fired = 0; beds = []; cut = false; running = true;
};
window.__render = t => { frameG.innerHTML = render(t); };
requestAnimationFrame(tick);
}
