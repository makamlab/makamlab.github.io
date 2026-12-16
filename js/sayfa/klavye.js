import { el, makamBilgi, komaAdı, seçiliMakam, makamSeç, makamSeçici, rol, lejant, TEZGAH_ADI, tezgâhSatırı } from "../ortak.js";
import { bas, bırak } from "../ses.js";
import { perdeMidi } from "../nazariyat.js";

const SATIRLAR = [
  { ad: "tiz", tür: "ana", oktav: 1, kaydır: 0,
    kodlar: ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"],
    harf: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"] },
  { ad: "ara", tür: "ara", oktav: 0, kaydır: 0.5,
    kodlar: ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight"],
    harf: ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"] },
  { ad: "ana", tür: "ana", oktav: 0, kaydır: 1,
    kodlar: ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
    harf: ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"] },
  { ad: "pes", tür: "ana", oktav: -1, kaydır: 1.5,
    kodlar: ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period"],
    harf: ["Z", "X", "C", "V", "B", "N", "M", "Ö", "Ç"] },
];

const DAR = matchMedia("(max-width: 700px)");

export function aç(kap, naz, arg) {
  let tezgâh = null;
  if (arg?.startsWith("tezgâh:")) {
    const satır = tezgâhSatırı(naz, arg.slice(7));
    if (satır) { naz = naz.özel(satır); tezgâh = arg.slice(7); makamSeç(TEZGAH_ADI); }
  } else if (seçiliMakam() === TEZGAH_ADI) makamSeç("Rast");
  if (arg && naz.dizi.some(r => r.isim === arg)) makamSeç(arg);
  if (!naz.dizi.some(r => r.isim === seçiliMakam())) makamSeç("Rast");
  let oktav = Number(sessionStorage.getItem("makamlab.oktav") || 0);
  let b, baz, düzen = new Map();
  const basık = new Map();

  const şimdi = el("div", { sınıf: "şimdi", "aria-live": "polite" }, el("span", { sınıf: "şimdi-ipucu" }, "Bir tuşa basın"));
  const oktavYazı = el("span", { sınıf: "oktav-yazı" });
  const rehberBağı = el("a", { sınıf: "düğme" }, "Rehberde aç");
  const seçici = makamSeçici(naz, seçiliMakam(), v => {
    makamSeç(v);
    history.replaceState(null, "", "#/klavye/" + encodeURIComponent(v === TEZGAH_ADI && tezgâh ? "tezgâh:" + tezgâh : v));
    hepsiniBırak();
    kur();
    seçici.blur();
  });
  const ızgara = el("div", { sınıf: "ızgara", role: "group", "aria-label": "Klavye" });

  kap.append(el("div", { sınıf: "klavye" },
    el("div", { sınıf: "araç-çubuğu" },
      el("label", {}, "Makam ", seçici),
      el("div", { sınıf: "oktav", role: "group", "aria-label": "Oktav" },
        el("button", { onclick: () => oktavDeğiş(-1), "aria-label": "Bir oktav pes" }, "−"), oktavYazı,
        el("button", { onclick: () => oktavDeğiş(1), "aria-label": "Bir oktav tiz" }, "+")),
      rehberBağı),
    şimdi, ızgara, lejant(),
    el("details", { sınıf: "yardım" }, el("summary", {}, "Nasıl çalınır?"),
      el("ul", {},
        el("li", {}, "Orta sıra (A S D F …) makamın dizisidir: A yeden, S durak, sonra dereceler sırayla."),
        el("li", {}, "Üstteki Q sırası ara perdelerdir: her tuş altındaki iki tuşun arasındaki perdeyi çalar (W, A ile S arası)."),
        el("li", {}, "Rakamlar bir oktav tiz, Z sırası bir oktav pes çalar."),
        el("li", {}, "Shift basılıyken bir tuş, sağındaki ara perdeyi çalar; ara perde yoksa 5 koma tiz."),
        el("li", {}, "< tuşu bir oktav pese, Shift ile > bir oktav tize kaydırır. Esc susturur."),
        el("li", {}, "Dokunmatik ekranda tuşlara parmakla basılır; birden çok parmak bağlı çalar.")))));

  function sütun(c) {
    if (c < 0) return null;
    if (c === 0) return b.yedenK != null ? { k: b.yedenK, p: b.yedenP } : null;
    const i = c - 1, n = baz.length, j = Math.floor(i / n), p = baz[i % n];
    return { k: naz.mutlakKoma(p) + j * b.cevrim, p: j ? naz.komaEkle(p, j * b.cevrim) : p };
  }

  function araK(c1, c2) {
    const a = sütun(c1), ü = sütun(c2);
    if (!a || !ü) return null;
    try {
      const p = naz.araPerde(a.p, ü.p, b.ayrık);
      return p ? naz.mutlakKoma(p) : null;
    } catch { return null; }
  }

  function kur() {
    b = makamBilgi(naz, seçiliMakam());
    baz = b.ana.filter(p => naz.mutlakKoma(p) < b.durakK + b.cevrim);
    const tezgâhta = b.isim === TEZGAH_ADI;
    rehberBağı.href = tezgâhta ? "#/tezgah/" + encodeURIComponent(tezgâh) : "#/rehber/" + encodeURIComponent(b.isim);
    rehberBağı.textContent = tezgâhta ? "Tezgâh'a dön" : "Rehberde aç";
    düzen = new Map();
    ızgara.replaceChildren();
    const kay = oktav * b.cevrim;
    const tuşYap = (s, i) => {
      const kod = s.kodlar[i];
      let k = null, sağ = null;
      if (s.tür === "ara") k = i ? araK(i - 1, i) : null;
      else {
        const c = sütun(i);
        if (c) {
          k = c.k + s.oktav * b.cevrim;
          const sa = araK(i, i + 1);
          sağ = sa != null ? sa + s.oktav * b.cevrim : k + 5;
        }
      }
      if (k != null) k += kay;
      if (sağ != null) sağ += kay;
      const tuş = el("button", {
        sınıf: "tuş " + (k == null ? "boş" : rol(b, k)), "data-koma": k ?? "", tabindex: "-1",
        disabled: k == null, "aria-label": k == null ? null : `${s.harf[i]}: ${komaAdı(naz, k)}`,
      }, el("span", { sınıf: "harf" }, s.harf[i]), el("span", { sınıf: "ad" }, k == null ? "" : komaAdı(naz, k)));
      if (k != null) {
        const d = düzen.get(kod);
        if (d) d.tuşlar.push(tuş); else düzen.set(kod, { k, sağ, tuşlar: [tuş] });
        tuş.addEventListener("pointerdown", e => {
          e.preventDefault();
          try { tuş.setPointerCapture(e.pointerId); } catch { }
          çal("p" + e.pointerId, kod, e.shiftKey);
        });
        const bitir = e => kaldır("p" + e.pointerId);
        tuş.addEventListener("pointerup", bitir);
        tuş.addEventListener("pointercancel", bitir);
        tuş.addEventListener("lostpointercapture", bitir);
        tuş.addEventListener("contextmenu", e => e.preventDefault());
      }
      return tuş;
    };
    const [, ARA, ANA] = SATIRLAR;
    ızgara.classList.toggle("dar", DAR.matches);
    if (DAR.matches) {
      for (const [ilk, son] of [[5, 10], [0, 5]]) {
        const ara = el("div", { sınıf: "tuş-satırı ara" });
        for (let i = ilk + 1; i <= son; i++) ara.append(tuşYap(ARA, i));
        const ana = el("div", { sınıf: "tuş-satırı ana" });
        for (let i = ilk; i <= son; i++) ana.append(tuşYap(ANA, i));
        ızgara.append(el("div", { sınıf: "blok" + (ilk ? " üst" : "") }, ara, ana));
      }
    } else {
      for (const s of SATIRLAR) {
        const satır = el("div", { sınıf: "tuş-satırı " + s.ad, style: `--kaydır:${s.kaydır}` });
        s.kodlar.forEach((_, i) => satır.append(tuşYap(s, i)));
        ızgara.append(satır);
      }
    }
    oktavYazı.textContent = oktav === 0 ? "orta" : (oktav > 0 ? "+" : "−") + Math.abs(oktav) + " oktav";
  }

  function oktavDeğiş(d) {
    oktav = Math.max(-2, Math.min(2, oktav + d));
    sessionStorage.setItem("makamlab.oktav", oktav);
    hepsiniBırak();
    kur();
  }

  function çal(anahtar, kod, shift) {
    const d = düzen.get(kod);
    if (!d) return;
    const k = shift && d.sağ != null ? d.sağ : d.k;
    basık.set(anahtar, kod);
    d.tuşlar.forEach(t => t.classList.add("basık"));
    bas(anahtar, perdeMidi(k));
    şimdi.textContent = komaAdı(naz, k);
  }

  function kaldır(anahtar) {
    const kod = basık.get(anahtar);
    if (kod == null) return;
    basık.delete(anahtar);
    if (![...basık.values()].includes(kod)) düzen.get(kod)?.tuşlar.forEach(t => t.classList.remove("basık"));
    bırak(anahtar);
  }

  function hepsiniBırak() { for (const a of [...basık.keys()]) kaldır(a); }

  const yazıda = e => e.target.closest?.("input, select, textarea");
  const aşağı = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || yazıda(e)) return;
    if (e.code === "IntlBackslash") { e.preventDefault(); if (!e.repeat) oktavDeğiş(e.shiftKey ? 1 : -1); return; }
    if (!düzen.has(e.code)) return;
    e.preventDefault();
    if (e.repeat || basık.has("k" + e.code)) return;
    çal("k" + e.code, e.code, e.shiftKey);
  };
  const yukarı = e => kaldır("k" + e.code);
  document.addEventListener("keydown", aşağı);
  document.addEventListener("keyup", yukarı);
  window.addEventListener("blur", hepsiniBırak);
  const daralınca = () => { hepsiniBırak(); kur(); };
  DAR.addEventListener("change", daralınca);

  kur();
  return {
    kapat() {
      document.removeEventListener("keydown", aşağı);
      document.removeEventListener("keyup", yukarı);
      window.removeEventListener("blur", hepsiniBırak);
      DAR.removeEventListener("change", daralınca);
      hepsiniBırak();
    },
  };
}
