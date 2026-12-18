// plays the 10 s scene with its sound effects (Web Audio), then offers a replay
{
const frameG = document.getElementById('frame'), btn = document.getElementById('play'), prog = document.getElementById('prog');
let AC, bufs = {}, t0 = 0, running = false, fired = 0;
async function load() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const names = [...new Set(CUES.map(c => c.a))];
  await Promise.all(names.map(async n => { const r = await fetch(`audio/${n}.mp3`); bufs[n] = await AC.decodeAudioData(await r.arrayBuffer()); }));
}
function play(n) { const s = AC.createBufferSource(); s.buffer = bufs[n]; const g = AC.createGain(); g.gain.value = .8; s.connect(g); g.connect(AC.destination); s.start(); }
function tick() {
  if (window.__freeze) return requestAnimationFrame(tick);
  const t = running ? Math.min(DUR, AC.currentTime - t0) : 1.95;
  if (running) { while (fired < CUES.length && CUES[fired].at <= t) play(CUES[fired++].a); prog.style.width = t / DUR * 100 + '%'; }
  frameG.innerHTML = render(t);
  if (running && t >= DUR) { running = false; btn.textContent = '↻ เล่นอีกครั้ง'; btn.style.display = ''; }
  requestAnimationFrame(tick);
}
btn.onclick = async () => {
  btn.disabled = true; if (!AC) { btn.textContent = 'กำลังโหลด…'; try { await load(); } catch (e) { btn.textContent = 'โหลดเสียงไม่สำเร็จ'; return; } }
  await AC.resume(); btn.disabled = false; btn.style.display = 'none'; t0 = AC.currentTime; fired = 0; running = true;
};
window.__render = t => { frameG.innerHTML = render(t); };
requestAnimationFrame(tick);
}
