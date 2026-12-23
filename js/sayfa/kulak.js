import {
  el, makamBilgi, komaAdı, seyirNotaları, seçiliMakam, makamSeçici, rastgele, karıştır, ARALIK_ADI,
  frekansKoma, notaÇal,
} from "../ortak.js";
import { sıraÇal, sus, tuşÇalıyor } from "../ses.js";
import { tasfiye, perdeMidi } from "../nazariyat.js";
import { mikrofonAç } from "../perde-bul.js";

function skorOku(ad) {
  try { return JSON.parse(localStorage.getItem("makamlab.skor." + ad)) || { doğru: 0, toplam: 0 }; } catch { return { doğru: 0, toplam: 0 }; }
}
function skorArt(ad, doğru) {
  const s = skorOku(ad);
  s.toplam++; if (doğru) s.doğru++;
  localStorage.setItem("makamlab.skor." + ad, JSON.stringify(s));
  return s;
}
const skorYazısı = s => (s.toplam ? `${s.doğru} / ${s.toplam} doğru` : "Henüz soru yok");

function farklıSeç(liste, önceki) {
  const aday = liste.length > 1 ? liste.filter(x => x !== önceki) : liste;
  return rastgele(aday);
}

function serp(kap) {
  const r = kap.getBoundingClientRect();
  const işaretler = ["♪", "♫", "♩", "♬", "✦"];
  const renkler = ["var(--doğru)", "var(--vurgu)", "#d6a85c", "var(--güçlü)"];
  for (let i = 0; i < 18; i++) {
    const p = el("span", { sınıf: "serpinti", "aria-hidden": "true" }, işaretler[i % işaretler.length]);
    p.style.left = r.left + r.width / 2 + "px";
    p.style.top = r.top + r.height / 2 + "px";
    p.style.color = renkler[i % renkler.length];
    document.body.append(p);
    const a = Math.PI * 2 * i / 18 + Math.random() * .4, d = 90 + Math.random() * 110;
    const dx = Math.cos(a) * d * 1.6, dy = Math.sin(a) * d * .8 - 40;
    p.animate([
      { transform: "translate(-50%,-50%) scale(.4) rotate(0)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.2) rotate(${(Math.random() - .5) * 120}deg)`, opacity: 1, offset: .55 },
      { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 70}px)) scale(.9) rotate(${(Math.random() - .5) * 200}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 400, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => p.remove();
  }
}

function geriBildirim() {
  const öğe = el("div", { sınıf: "geri-bildirim", role: "status", "aria-live": "assertive", hidden: true });
  return {
    öğe,
    göster(doğru) {
      öğe.hidden = false;
      öğe.className = "geri-bildirim " + (doğru ? "tebrik" : "düşün");
      öğe.textContent = doğru ? "Tebrikler!" : "Tekrar düşün";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (doğru) {
        öğe.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: .6 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1.2)" });
        serp(öğe);
      } else {
        öğe.animate([0, -10, 9, -7, 5, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: "ease-out" });
      }
    },
    gizle() { öğe.hidden = true; },
  };
}

const KOLAY =["rast", "ussak", "hicaz", "huseyni", "kurdi", "saba", "segah", "nihavend", "huzzam", "bayati", "karcigar", "hicazkar", "muhayyer", "neva"];

function makamBul(kap, naz, olay) {
  const temsil = [...naz.makamAileleri().keys()];
  let seviye = localStorage.getItem("makamlab.seviye") || "kolay";
  const havuz = () => {
    if (seviye === "kolay") { const h = temsil.filter(i => KOLAY.includes(tasfiye(i))); if (h.length >= 4) return h; }
    return temsil;
  };
  let soru = null, cevaplandı = false, denendi = false;
  const skor = el("span", { sınıf: "skor" }, skorYazısı(skorOku("makam")));
  const şıklar = el("div", { sınıf: "şıklar" });
  const durum = el("p", { sınıf: "durum", "aria-live": "polite" }, "Bir makamın seyri çalınacak; hangisi olduğunu bulun. Perdece ikiz makamlar tek sayılır.");
  const bildirim = geriBildirim();
  const seviyeSeç = el("select", { "aria-label": "Seviye" },
    el("option", { value: "kolay" }, "Bilinen makamlar"), el("option", { value: "hepsi" }, "Bütün makamlar"));
  seviyeSeç.value = seviye;
  seviyeSeç.addEventListener("change", () => { seviye = seviyeSeç.value; localStorage.setItem("makamlab.seviye", seviye); });
  const dinle = () => soru && sıraÇal(seyirNotaları(naz, makamBilgi(naz, soru), "seyir"), "soru");
  const ileri = el("button", { sınıf: "birincil", onclick: () => yeni() }, "▶ Soruyu dinle");
  const tekrar = el("button", { onclick: () => (tuşÇalıyor("soru") ? sus() : dinle()), "data-cal": "soru", disabled: true }, "↺ Tekrar dinle");

  function yeni() {
    const h = havuz();
    soru = farklıSeç(h, soru);
    olay?.({ tür: "makam", hâl: "soru", soru });
    cevaplandı = false; denendi = false;
    bildirim.gizle();
    tekrar.disabled = false;
    ileri.textContent = "Sonraki soru →";
    durum.textContent = "Dinleyin ve makamı seçin.";
    şıklar.replaceChildren(...karıştır([soru, ...karıştır(h.filter(x => x !== soru)).slice(0, 3)])
      .map(ş => el("button", { sınıf: "şık", onclick: e => cevap(ş, e.currentTarget) }, ş)));
    dinle();
  }

  function cevap(ş, düğme) {
    if (cevaplandı || düğme.disabled) return;
    const doğru = ş === soru;
    olay?.({ tür: "makam", hâl: "cevap", soru, seçilen: ş, doğru });
    if (!denendi) skor.textContent = skorYazısı(skorArt("makam", doğru));
    denendi = true;
    if (!doğru) {
      düğme.classList.add("yanlış");
      düğme.disabled = true;
      bildirim.göster(false);
      durum.textContent = "Seyri bir daha dinleyip kalan şıklardan seçin.";
      return;
    }
    cevaplandı = true;
    düğme.classList.add("doğru");
    bildirim.göster(true);
    const ikiz = naz.dizİkizleri(soru);
    durum.replaceChildren(ikiz.length ? `Perdece ikizi: ${ikiz.join(", ")}. ` : "",
      el("a", { href: "#/rehber/" + encodeURIComponent(soru) }, soru + " makamını incele"));
  }

  kap.append(el("div", { sınıf: "araç-çubuğu" }, el("label", {}, "Seviye ", seviyeSeç), skor),
    el("div", { sınıf: "düğmeler" }, ileri, tekrar), şıklar, bildirim.öğe, durum);
}

const ARALIKLAR = [["b", 4], ["s", 5], ["k", 8], ["t", 9], ["a", 12]];

function aralıkTanı(kap, naz, olay) {
  let soru = null, cevaplandı = false, denendi = false;
  const skor = el("span", { sınıf: "skor" }, skorYazısı(skorOku("aralık")));
  const durum = el("p", { sınıf: "durum", "aria-live": "polite" }, "İki perde ardarda çalınacak; aralarındaki aralığı bulun.");
  const bildirim = geriBildirim();
  const dinle = () => soru && sıraÇal([
    { midi: perdeMidi(soru.taban), süre: 0.9 }, { midi: null, süre: 0.15 },
    { midi: perdeMidi(soru.taban + soru.koma), süre: 1.1, legato: 0.97 }], "soru");
  const şıklar = el("div", { sınıf: "şıklar" }, ARALIKLAR.map(([h, k]) =>
    el("button", { sınıf: "şık", "data-koma": k, onclick: e => cevap(k, e.currentTarget) }, ARALIK_ADI[h])));
  const ileri = el("button", { sınıf: "birincil", onclick: () => yeni() }, "▶ Soruyu dinle");
  const tekrar = el("button", { onclick: () => (tuşÇalıyor("soru") ? sus() : dinle()), "data-cal": "soru", disabled: true }, "↺ Tekrar dinle");

  function yeni() {
    const koma = farklıSeç(ARALIKLAR.map(([, k]) => k), soru?.koma);
    soru = { taban: Math.floor(Math.random() * 32), koma };
    olay?.({ tür: "aralık", hâl: "soru", soru });
    cevaplandı = false; denendi = false;
    bildirim.gizle();
    tekrar.disabled = false;
    ileri.textContent = "Sonraki soru →";
    şıklar.querySelectorAll(".şık").forEach(x => { x.classList.remove("doğru", "yanlış"); x.disabled = false; });
    durum.textContent = "Dinleyin ve aralığı seçin.";
    dinle();
  }

  function cevap(k, düğme) {
    if (!soru || cevaplandı || düğme.disabled) return;
    const doğru = k === soru.koma;
    olay?.({ tür: "aralık", hâl: "cevap", soru, seçilen: k, doğru });
    if (!denendi) skor.textContent = skorYazısı(skorArt("aralık", doğru));
    denendi = true;
    if (!doğru) {
      düğme.classList.add("yanlış");
      düğme.disabled = true;
      bildirim.göster(false);
      durum.textContent = "Bir daha dinleyip kalan şıklardan seçin.";
      return;
    }
    cevaplandı = true;
    düğme.classList.add("doğru");
    bildirim.göster(true);
    durum.textContent = `İki perde arası ${soru.koma} koma.`;
  }

  kap.append(el("div", { sınıf: "araç-çubuğu" }, skor), el("div", { sınıf: "düğmeler" }, ileri, tekrar), şıklar, bildirim.öğe, durum);
}

function solfej(kap, naz) {
  let makam = naz.dizi.some(r => r.isim === seçiliMakam()) ? seçiliMakam() : "Rast", sıra = [], i = 0, tutma = 0, önceki = 0, kapat = null;
  const çipler = el("div", { sınıf: "solfej-dizi" });
  const durum = el("p", { sınıf: "durum", "aria-live": "polite" });
  const canlı = el("div", { sınıf: "solfej-canlı" }, "—");
  const mikDüğme = el("button", { sınıf: "birincil", onclick: () => (kapat ? durdur() : başlat()) }, "🎤 Başla");
  const seçici = makamSeçici(naz, makam, v => { makam = v; kur(); });

  function kur() {
    const b = makamBilgi(naz, makam);
    sıra = [...b.komalar, ...b.komalar.slice(0, -1).reverse()];
    i = 0; tutma = 0;
    çipler.replaceChildren(...sıra.map((k, j) => el("button", { sınıf: "çip-perde", onclick: () => { i = j; işaretle(); notaÇal(k); } }, komaAdı(naz, k))));
    işaretle();
  }

  function işaretle() {
    çipler.querySelectorAll(".çip-perde").forEach((x, j) => {
      x.classList.toggle("tamam", j < i);
      x.classList.toggle("sıradaki", j === i);
    });
    durum.textContent = i >= sıra.length ? "Tebrikler, diziyi bitirdiniz!" : `Sıradaki perde: ${komaAdı(naz, sıra[i])}`;
  }

  async function başlat() {
    try {
      kapat = await mikrofonAç(ölç);
      mikDüğme.textContent = "■ Durdur";
      önceki = performance.now();
    } catch (e) {
      durum.textContent = "Mikrofon açılamadı: tarayıcıdan izin verin. (" + e.name + ")";
    }
  }
  function durdur() { kapat?.(); kapat = null; mikDüğme.textContent = "🎤 Başla"; }

  function ölç(s) {
    const şimdi = performance.now(), dt = şimdi - önceki;
    önceki = şimdi;
    if (i >= sıra.length) return;
    if (!s.f) { tutma = 0; canlı.textContent = "…"; canlı.className = "solfej-canlı"; return; }
    const k = frekansKoma(s.f), h = sıra[i];
    const fark = k - (h + 53 * Math.round((k - h) / 53));
    const sent = fark * 1200 / 53;
    canlı.textContent = `${sent >= 0 ? "+" : "−"}${Math.abs(sent).toFixed(0)} sent`;
    const iyi = Math.abs(sent) < 25;
    canlı.className = "solfej-canlı " + (iyi ? "iyi" : Math.abs(sent) < 60 ? "yakın" : "uzak");
    tutma = iyi ? tutma + dt : 0;
    if (tutma > 400) { i++; tutma = 0; işaretle(); }
  }

  kap.append(
    el("div", { sınıf: "araç-çubuğu" }, el("label", {}, "Makam ", seçici), mikDüğme,
      el("button", { onclick: () => i < sıra.length && notaÇal(sıra[i]) }, "▶ Perdeyi çal"),
      el("button", { onclick: () => { i = 0; işaretle(); } }, "↺ Baştan")),
    çipler, canlı, durum,
    el("p", { sınıf: "ipucu" }, "Dizi önce çıkılır, sonra inilir. Perdeyi 25 sent içinde kısa bir süre tutunca sıradakine geçilir; hangi oktavda söylediğiniz fark etmez. Rast frekansı Akort sayfasından ayarlanır."));
  kur();
  return () => durdur();
}

export function aç(kap, naz, arg, olay = null) {
  let sekme = sessionStorage.getItem("makamlab.kulak") || "makam";
  let kapatıcı = null;
  const çubuk = el("div", { sınıf: "sekmeler", role: "tablist" });
  const içerik = el("div", { sınıf: "kulak-içerik" });
  kap.append(el("div", { sınıf: "kulak" }, el("h2", {}, "Kulak eğitimi"), çubuk, içerik));
  const SEKMELER = { makam: ["Makam bul", makamBul], aralık: ["Aralık tanı", aralıkTanı], solfej: ["Solfej", solfej] };
  if (!SEKMELER[sekme]) sekme = "makam";

  function çiz() {
    if (kapatıcı) kapatıcı();
    kapatıcı = null;
    sus();
    çubuk.replaceChildren(...Object.entries(SEKMELER).map(([k, [ad]]) => el("button", {
      role: "tab", "aria-selected": sekme === k ? "true" : "false", sınıf: sekme === k ? "seçili" : "",
      onclick: () => { sekme = k; sessionStorage.setItem("makamlab.kulak", k); çiz(); },
    }, ad)));
    içerik.replaceChildren();
    olay?.({ tür: sekme, hâl: "boş" });
    kapatıcı = SEKMELER[sekme][1](içerik, naz, olay) || null;
  }
  çiz();
  return { kapat() { if (kapatıcı) kapatıcı(); } };
}
