export function yin(buf, sr, eşik = 0.12, fmin = 60, fmax = 1500) {
  const yarım = Math.floor(buf.length / 2);
  const tmin = Math.max(2, Math.floor(sr / fmax));
  const tmax = Math.min(yarım - 2, Math.ceil(sr / fmin));
  const d = new Float32Array(tmax + 2);
  for (let t = 1; t <= tmax + 1; t++) {
    let s = 0;
    for (let i = 0; i < yarım; i++) { const x = buf[i] - buf[i + t]; s += x * x; }
    d[t] = s;
  }
  d[0] = 1;
  let top = 0;
  for (let t = 1; t <= tmax + 1; t++) { top += d[t]; d[t] = top ? d[t] * t / top : 1; }
  let tau = -1;
  for (let t = tmin; t <= tmax; t++) {
    if (d[t] < eşik) { while (t + 1 <= tmax && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  const a = d[tau - 1], b = d[tau], c = d[tau + 1];
  const böl = a + c - 2 * b;
  const kay = böl ? (a - c) / (2 * böl) : 0;
  return { f: sr / (tau + kay), netlik: 1 - b };
}

export async function mikrofonAç(geri) {
  const akış = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const kaynak = ctx.createMediaStreamSource(akış);
  const çözücü = ctx.createAnalyser();
  çözücü.fftSize = 2048;
  kaynak.connect(çözücü);
  const buf = new Float32Array(çözücü.fftSize);
  let açık = true;
  const döngü = () => {
    if (!açık) return;
    çözücü.getFloatTimeDomainData(buf);
    let e = 0;
    for (const x of buf) e += x * x;
    const rms = Math.sqrt(e / buf.length);
    const s = rms > 0.008 ? yin(buf, ctx.sampleRate) : null;
    geri(s && s.netlik > 0.85 ? { f: s.f, netlik: s.netlik, rms } : { f: null, rms });
    requestAnimationFrame(döngü);
  };
  döngü();
  return () => { açık = false; akış.getTracks().forEach(t => t.stop()); ctx.close(); };
}
