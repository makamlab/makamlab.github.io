import { el, makamBilgi, komaAdı, seçiliMakam, makamSeçici, rastHz, rastHzYaz, frekansKoma, enYakın, rol, notaÇal } from "../ortak.js";
import { mikrofonAç } from "../perde-bul.js";
import { MESHUR_PERDELER } from "../nazariyat.js";

const PENCERE = 8000;

export function aç(kap, naz) {
  let makam = localStorage.getItem("makamlab.akortMakam") ?? seçiliMakam();
  if (makam && !naz.dizi.some(r => r.isim === makam)) makam = "";
  let kapat = null, geçmiş = [], b = null, hedefler = [], hedef = null;
  const perdeSeçimi = el("div", { sınıf: "hedef-seçimi", role: "group", "aria-label": "Hedef perde" });

  const ad = el("div", { sınıf: "akort-ad" }, "—");
  const ayrıntı = el("div", { sınıf: "akort-ayrıntı" }, "Mikrofonu açıp bir perde çalın yahut söyleyin.");
  const iğne = el("div", { sınıf: "iğne" });
  const gösterge = el("div", { sınıf: "gösterge", "aria-hidden": "true" },
    el("div", { sınıf: "ölçek" }, el("span", {}, "−50"), el("span", {}, "−25"), el("span", {}, "0"), el("span", {}, "+25"), el("span", {}, "+50")), iğne);
  const tuval = el("canvas", { sınıf: "iz", height: "280", "aria-label": "Perde izi" });
  const durum = el("p", { sınıf: "durum", "aria-live": "polite" });
  const düğme = el("button", { sınıf: "birincil büyük-düğme", onclick: () => (kapat ? durdur() : başlat()) }, "🎤 Mikrofonu aç");
  const rast = el("input", { type: "number", min: "200", max: "600", step: "0.01", value: rastHz().toFixed(2), "aria-label": "Rast perdesinin frekansı" });
  rast.addEventListener("change", () => { const f = Number(rast.value); if (f > 100 && f < 1000) rastHzYaz(f); });
  const seçici = makamSeçici(naz, makam, v => { makam = v; localStorage.setItem("makamlab.akortMakam", v); hedefKur(); }, "Bütün perdeler");

  kap.append(el("div", { sınıf: "akort" },
    el("div", { sınıf: "araç-çubuğu" },
      el("label", {}, "Makam ", seçici),
      el("label", { title: "Rast perdesinin frekansı. Klavyedeki ney rastı 392 Hz'de çalar." }, "Rast (Hz) ", rast),
      düğme),
    perdeSeçimi,
    el("div", { sınıf: "akort-kart" }, ad, gösterge, ayrıntı),
    tuval, durum,
    el("p", { sınıf: "ipucu" }, "Sapma, seçtiğiniz hedef perdeden; hedef seçilmemişse en yakın perdeden sent cinsindendir (bir koma ≈ 22,6 sent). Oktav fark etmez. Ses kaydedilmez, cihazınızdan çıkmaz.")));

  function hedefKur() {
    if (makam) {
      b = makamBilgi(naz, makam);
      hedefler = [...b.komalar, ...(b.yedenK != null ? [b.yedenK] : [])];
    } else {
      b = null;
      hedefler = [...naz.komadanIsme.keys()];
    }
    if (hedef != null && !hedefler.includes(hedef)) hedef = null;
    seçimÇiz();
    çiz();
  }

  function hedefSeç(k) {
    hedef = k;
    seçimÇiz();
    if (k != null) {
      ad.textContent = komaAdı(naz, k);
      ayrıntı.textContent = "Hedef perde seçildi; çalın yahut söyleyin.";
    }
    çiz();
  }

  function seçimÇiz() {
    const dinle = el("button", { sınıf: "dinle", disabled: hedef == null, onclick: () => hedef != null && notaÇal(hedef, 1.6), title: "Hedef perdeyi ney sesiyle dinle" }, "▶ Dinle");
    if (b) {
      const sıralı = [...new Set(hedefler)].sort((x, y) => x - y);
      perdeSeçimi.replaceChildren(el("span", { sınıf: "etiket" }, "Hedef perde"),
        el("button", { sınıf: "çip-perde" + (hedef == null ? " sıradaki" : ""), "aria-pressed": hedef == null ? "true" : "false", onclick: () => hedefSeç(null) }, "En yakın"),
        ...sıralı.map(k => el("button", {
          sınıf: "çip-perde " + rol(b, k) + (hedef === k ? " sıradaki" : ""), "aria-pressed": hedef === k ? "true" : "false", onclick: () => hedefSeç(k),
        }, komaAdı(naz, k))),
        dinle);
    } else {
      const s = el("select", { "aria-label": "Hedef perde" }, el("option", { value: "" }, "En yakın perde"),
        [...naz.komadanIsme.entries()].sort((x, y) => x[0] - y[0]).map(([k, a]) => el("option", { value: k }, String(a).trim())));
      s.value = hedef == null ? "" : String(hedef);
      s.addEventListener("change", () => hedefSeç(s.value === "" ? null : Number(s.value)));
      perdeSeçimi.replaceChildren(el("label", {}, el("span", { sınıf: "etiket" }, "Hedef perde"), s), dinle);
    }
  }

  async function başlat() {
    durum.textContent = "";
    try {
      kapat = await mikrofonAç(ölç);
      düğme.textContent = "■ Durdur";
    } catch (e) {
      durum.textContent = "Mikrofon açılamadı: tarayıcıdan izin verin. (" + e.name + ")";
    }
  }

  function durdur() {
    kapat?.(); kapat = null;
    düğme.textContent = "🎤 Mikrofonu aç";
  }

  function ölç(s) {
    const şimdi = performance.now();
    if (s.f) {
      const k = frekansKoma(s.f);
      const y = enYakın(k, hedef != null ? [hedef] : hedefler);
      const sent = y.fark * 1200 / 53;
      ad.textContent = komaAdı(naz, y.t);
      ayrıntı.textContent = `${s.f.toFixed(1)} Hz · ${sent >= 0 ? "+" : "−"}${Math.abs(sent).toFixed(0)} sent`;
      iğne.style.left = (50 + Math.max(-50, Math.min(50, sent))) + "%";
      gösterge.classList.toggle("isabet", Math.abs(sent) < 8);
      geçmiş.push({ t: şimdi, k });
    } else {
      geçmiş.push({ t: şimdi, k: null });
    }
    while (geçmiş.length && şimdi - geçmiş[0].t > PENCERE) geçmiş.shift();
    çiz();
  }

  function çiz() {
    const dpr = window.devicePixelRatio || 1;
    const g = tuval.clientWidth || 600, y = 280;
    if (tuval.width !== Math.round(g * dpr)) { tuval.width = Math.round(g * dpr); tuval.height = Math.round(y * dpr); }
    const c = tuval.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const st = getComputedStyle(tuval);
    const renk = n => st.getPropertyValue(n).trim();
    c.clearRect(0, 0, g, y);
    const alt = b ? b.durakK - 9 : -4, üst = b ? b.durakK + b.cevrim + 4 : 57;
    const orta = (alt + üst) / 2;
    const yk = k => y - ((k - alt) / (üst - alt)) * y;
    c.font = "12px system-ui, sans-serif";
    c.textBaseline = "middle";
    for (const h of hedefler) {
      for (const kk of [h - 53, h, h + 53]) {
        if (kk < alt || kk > üst) continue;
        const ad = String(naz.komadanIsme.get(((kk % 53) + 53) % 53) ?? "").trim();
        const seçili = hedef != null && ((kk - hedef) % 53 + 53) % 53 === 0;
        const önemli = seçili || b || MESHUR_PERDELER.includes(ad);
        c.strokeStyle = renk(seçili ? "--güçlü" : önemli ? "--çizgi-koyu" : "--çizgi");
        c.lineWidth = seçili ? 3 : önemli ? 1 : 0.5;
        c.beginPath(); c.moveTo(70, yk(kk)); c.lineTo(g, yk(kk)); c.stroke();
        if (önemli) { c.fillStyle = renk("--soluk"); c.fillText(komaAdı(naz, kk), 4, yk(kk)); }
      }
    }
    const şimdi = performance.now();
    c.strokeStyle = renk("--vurgu");
    c.lineWidth = 2.5;
    c.beginPath();
    let açık = false, önceki = null;
    const katla = k => {
      const taban = k - 53 * Math.round((k - orta) / 53);
      const adaylar = [taban - 53, taban, taban + 53].filter(x => x >= alt - 2 && x <= üst + 2);
      if (!adaylar.length) return taban;
      const ref = önceki ?? hedef ?? (b ? b.durakK : 0);
      return adaylar.reduce((a, x) => (Math.abs(x - ref) < Math.abs(a - ref) ? x : a));
    };
    for (const n of geçmiş) {
      if (n.k == null) { açık = false; continue; }
      const kk = katla(n.k);
      önceki = kk;
      const x = 70 + (g - 70) * (1 - (şimdi - n.t) / PENCERE);
      if (açık) c.lineTo(x, yk(kk)); else c.moveTo(x, yk(kk));
      açık = true;
    }
    c.stroke();
  }

  hedefKur();
  const yeniden = () => çiz();
  window.addEventListener("resize", yeniden);
  return { kapat() { durdur(); window.removeEventListener("resize", yeniden); } };
}
