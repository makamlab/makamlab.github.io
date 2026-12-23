export const NEY_OKTAV = 12;

let bağlam = null, düğüm = null, ana = null, hazır = null;
let basılı = [];
let zamanlayıcılar = [];
const dinleyiciler = new Set();
let çalan = null, sıraNo = 0;

export const çalanTuş = () => çalan;
export const tuşÇalıyor = a => çalan != null && (a === "*" || a === çalan);
function tuşla(anahtar) {
  çalan = anahtar;
  document.querySelectorAll("[data-cal]").forEach(d => d.classList.toggle("çalan", tuşÇalıyor(d.dataset.cal)));
}

function yankıTepkisi(ctx) {
  const o = ctx.sampleRate, boy = Math.round(0.5 * o);
  const ham = new Float32Array(boy);
  for (let i = 0; i < boy; i++) {
    let u = 0; while (u === 0) u = Math.random();
    const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
    const c = Math.cos((Math.PI / 2) * (i / (boy - 1)));
    ham[i] = g * Math.exp(-i / (0.12 * o)) * c * c;
  }
  const n = Math.max(1, Math.round(o / 6000));
  const t = new Float32Array(boy);
  let top = 0;
  for (let i = 0; i < boy; i++) { top += ham[i] - (i >= n ? ham[i - n] : 0); t[i] = top / n; }
  t[0] = 0;
  let e = 0; for (const x of t) e += x * x;
  e = Math.sqrt(e) || 1;
  for (let i = 0; i < boy; i++) t[i] /= e;
  const tampon = ctx.createBuffer(1, boy, o);
  tampon.copyToChannel(t, 0);
  return tampon;
}

export function sesAç() {
  if (hazır) { if (bağlam.state !== "running") bağlam.resume(); return hazır; }
  bağlam = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
  hazır = (async () => {
    await bağlam.audioWorklet.addModule(new URL("./ney-islemci.js", import.meta.url));
    düğüm = new AudioWorkletNode(bağlam, "ney", { numberOfInputs: 0, outputChannelCount: [1] });
    ana = bağlam.createGain();
    ana.gain.value = sesDüzeyiOku();
    const sınır = bağlam.createDynamicsCompressor();
    sınır.threshold.value = -3; sınır.ratio.value = 20; sınır.attack.value = 0.002; sınır.release.value = 0.1;
    const yankı = bağlam.createConvolver();
    yankı.normalize = false;
    yankı.buffer = yankıTepkisi(bağlam);
    const ıslak = bağlam.createGain();
    ıslak.gain.value = 0.25;
    düğüm.connect(ana);
    düğüm.connect(yankı).connect(ıslak).connect(ana);
    ana.connect(sınır).connect(bağlam.destination);
    if (bağlam.state !== "running") bağlam.resume().catch(() => { });
  })();
  return hazır;
}

export function sesDüzeyi(d) {
  localStorage.setItem("makamlab.ses", d);
  if (ana) ana.gain.value = d;
}

export function sesDüzeyiOku() {
  return Number(localStorage.getItem("makamlab.ses") ?? 0.8);
}

function gönder(midi) {
  düğüm?.port.postMessage({ midi });
}

export async function bas(anahtar, midi) {
  basılı = basılı.filter(([a]) => a !== anahtar);
  basılı.push([anahtar, midi]);
  await sesAç();
  if (basılı.length && basılı[basılı.length - 1][0] === anahtar) gönder(midi + NEY_OKTAV);
}

export function bırak(anahtar) {
  const üstte = basılı.length && basılı[basılı.length - 1][0] === anahtar;
  basılı = basılı.filter(([a]) => a !== anahtar);
  if (!basılı.length) gönder(null);
  else if (üstte) gönder(basılı[basılı.length - 1][1] + NEY_OKTAV);
}

export function sus() {
  sıraNo++;
  tuşla(null);
  zamanlayıcılar.forEach(clearTimeout);
  zamanlayıcılar = [];
  basılı = [];
  gönder(null);
  dinleyiciler.forEach(f => f(null));
}

export function çalanıDinle(f) { dinleyiciler.add(f); return () => dinleyiciler.delete(f); }

export async function sıraÇal(notalar, anahtar = null) {
  sus();
  const no = sıraNo;
  tuşla(anahtar);
  await sesAç();
  if (no !== sıraNo) return;
  return new Promise(bitti => {
    let t = 0;
    for (const n of notalar) {
      if (n.midi == null) { t += n.süre; continue; }
      const başla = t, bit = t + n.süre * (n.legato ?? 0.92);
      zamanlayıcılar.push(setTimeout(() => { bas("sıra", n.midi); dinleyiciler.forEach(f => f(n)); }, başla * 1000));
      zamanlayıcılar.push(setTimeout(() => { bırak("sıra"); dinleyiciler.forEach(f => f(null)); }, bit * 1000));
      t += n.süre;
    }
    zamanlayıcılar.push(setTimeout(() => { tuşla(null); bitti(); }, t * 1000 + 50));
  });
}
