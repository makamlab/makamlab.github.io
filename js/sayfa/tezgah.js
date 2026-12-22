import {
  el, makamBilgi, perdeAdı, seyirNotaları, merdivenÇiz, lejant, TEZGAH_ADI, tezgâhSatırı, tezgâhKodu,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { KUTULAR, çeşniAdı, çeşniMi, tezgâhHesabı, eşleştir } from "../tema/hesap.js";

export function aç(kap, naz, arg) {
  const hesap = tezgâhHesabı(naz, arg);

  const kutular = el("div", { sınıf: "tezgâh-kutular" });
  const güçlüKutusu = el("div", { sınıf: "tezgâh-çipler" });
  const netice = el("section", { sınıf: "tezgâh-netice", "aria-live": "polite" });
  kap.append(el("div", { sınıf: "tezgâh" },
    el("header", { sınıf: "tezgâh-baş" },
      el("h2", {}, "Tezgâh"),
      el("p", {}, "Durak, orta, tiz ve iki çeşniden üçünü seçin; kalanlar kendiliğinden gelsin. Makamınızı dinleyin, mevcut makamlarla kıyaslayın.")),
    el("div", { sınıf: "tezgâh-gövde" },
      el("div", { sınıf: "tezgâh-adımlar" },
        el("div", { sınıf: "tezgâh-adım" },
          el("h3", {}, "Dizi"),
          el("p", { sınıf: "ipucu" }, "Seçtiğiniz kutu kilitlenir (🔒), en çok üç kilit. Birden çok seçenek kalan kutu boş durur; açıp seçin."),
          kutular),
        el("div", { sınıf: "tezgâh-adım" },
          el("h3", {}, "Güçlü"),
          el("p", { sınıf: "ipucu" }, "Seyrin ikinci merkezi."),
          güçlüKutusu)),
      netice)));

  function seç(k, v) { hesap.seç(k, v); çiz(); }
  function kilitDeğiş(k) { hesap.kilitDeğiş(k); çiz(); }

  function kutularıÇiz(sonuç) {
    kutular.replaceChildren(...KUTULAR.map(([k, başlık, sınıf]) => {
      const kilitli = hesap.kilitli(k), v = sonuç[k];
      const seçenekler = hesap.seçenekler(k);
      const s = el("select", { "aria-label": başlık },
        v == null ? el("option", { value: "" }, `seçin (${seçenekler.length})`) : null,
        ...seçenekler.map(x => el("option", { value: String(x) }, hesap.yazı(k, x))));
      s.value = v == null ? "" : String(v);
      s.addEventListener("change", () => s.value && seç(k, çeşniMi(k) ? s.value : Number(s.value)));
      const dolu = hesap.kilitDolu();
      const düğme = el("button", {
        sınıf: "kilit", "aria-pressed": String(kilitli), onclick: () => kilitDeğiş(k),
        disabled: !kilitli && (dolu || v == null),
        title: kilitli ? "Kilidi aç" : dolu ? "Önce bir kilidi açın" : "Kilitle",
        "aria-label": (kilitli ? "Kilidi aç: " : "Kilitle: ") + başlık,
      }, kilitli ? "🔒" : "🔓");
      return el("div", { sınıf: `tezgâh-kutu kutu-${sınıf}` + (kilitli ? " kilitli" : v == null ? " boş" : " hesap") },
        el("div", { sınıf: "kutu-baş" }, el("span", { sınıf: "kutu-ad" }, başlık), düğme), s);
    }));
  }

  function güçlüÇiz() {
    const kart = (k, başlık, izah) => el("button", {
      sınıf: "tezgâh-kart" + (hesap.yer === k ? " seçili" : ""), "aria-pressed": String(hesap.yer === k), onclick: () => { hesap.yer = k; çiz(); },
    }, el("b", {}, başlık), el("span", {}, izah));
    güçlüKutusu.replaceChildren(
      kart("orta", "Orta güçlü", "Çeşnilerin birleştiği perde. Seyir duraktan çıkar."),
      kart("tiz", "Tiz güçlü", "Durağın oktavı. Seyir tepeden iner."));
  }

  let s = {};

  const bağ = isim => el("a", { href: "#/rehber/" + encodeURIComponent(isim) }, isim);
  const virgüllü = l => l.flatMap((x, i) => (i ? [", ", x] : [x]));

  function eşleşmeKutusu(b, e) {
    if (e.aynı.length) {
      if (e.tam.length) return el("div", { sınıf: "tezgâh-eşleşme tebrik" },
        el("b", {}, "Tebrikler! "), "Bu dizi ve güçlü ", virgüllü(e.tam.map(o => bağ(o.isim))), " makamının aynısı.");
      return el("div", { sınıf: "tezgâh-eşleşme bilinen" },
        "Bu dizi ", virgüllü(e.aynı.map(o => bağ(o.isim))), " makamının dizisi; ama onun güçlüsü ",
        virgüllü(e.aynı.map(o => o.m.güçlü || "—")), ". Güçlü farkıyla yeni bir seyir kurdunuz.");
    }
    if (e.göçük.length) return el("div", { sınıf: "tezgâh-eşleşme bilinen" },
      "Aynı aralıklar ", virgüllü(e.göçük.map(o => el("span", {}, bağ(o.isim), ` (durağı ${o.m.durak})`))),
      " makamında var; siz onu başka bir durağa göçürdünüz.");
    return el("div", { sınıf: "tezgâh-eşleşme yeni" },
      el("b", {}, "Yeni bir dizi! "), "Mevcut makamlardan hiçbiri tutmuyor. En yakınlar: ",
      virgüllü(e.yakın.map(x => el("span", {}, bağ(x.o.isim), ` (${x.fark} perde farklı)`))), ".");
  }

  function neticeÇiz() {
    if (!s.durak || !s.alt || !s.üst) {
      netice.replaceChildren(el("div", { sınıf: "tezgâh-boş" },
        el("p", {}, "Boş kutuları seçin; makamınız burada belirecek.")));
      return;
    }
    const kod = tezgâhKodu(s);
    localStorage.setItem("makamlab.tezgah", kod);
    history.replaceState(null, "", "#/tezgah/" + encodeURIComponent(kod));
    const satır = tezgâhSatırı(naz, kod);
    if (!satır) { netice.replaceChildren(el("p", { sınıf: "hata" }, "Bu seçimle dizi kurulamadı.")); return; }
    const ö = naz.özel(satır);
    const b = makamBilgi(ö, TEZGAH_ADI), m = b.m;
    const son = b.komalar.length - 1, toplam = b.komalar[son] - b.durakK;
    const e = eşleştir(naz, b);
    netice.replaceChildren(el("div", { sınıf: "netice-sol" },
      el("h3", { sınıf: "netice-baş" }, "Kurduğunuz makam"),
      eşleşmeKutusu(b, e),
      el("dl", { sınıf: "künye" }, [
        ["Durak", m.durak, "durak"], ["Güçlü", m.güçlü || "—", "güçlü"],
        ["Tiz durak", perdeAdı(ö, m.perdeler[son]), ""], ["Seyir", m.seyir, ""],
        ["Alt çeşni", çeşniAdı(s.alt), "geniş"], ["Üst çeşni", çeşniAdı(s.üst), "geniş"],
      ].map(([a, d, r]) => el("div", { sınıf: "künye-öğe " + r }, el("dt", {}, a), el("dd", {}, d)))),
      el("div", { sınıf: "düğmeler" },
        el("button", { sınıf: "birincil", onclick: () => sıraÇal(seyirNotaları(ö, b, "seyir")) }, "▶ Seyri çal"),
        el("button", { onclick: () => sıraÇal(seyirNotaları(ö, b, "çık")) }, "↗ Çıkış"),
        el("button", { onclick: () => sıraÇal(seyirNotaları(ö, b, "in")) }, "↘ İniş"),
        el("button", { onclick: sus }, "■ Sus"),
        el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent("tezgâh:" + kod) }, "⌨ Klavyede çal")),
      toplam !== 53 ? el("p", { sınıf: "ipucu" }, `Dizi ${toplam} koma tutuyor; tam sekizli 53 komadır.`) : ""),
    el("div", { sınıf: "netice-sağ" },
      el("div", { sınıf: "merdiven-kap" }, merdivenÇiz(ö, b)),
      lejant()));
  }

  function çiz() {
    const sonuç = hesap.çözümle();
    kutularıÇiz(sonuç);
    güçlüÇiz();
    s = hesap.bütün(sonuç);
    neticeÇiz();
  }

  const dinlemeyiBırak = çalanıDinle(n => {
    netice.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) netice.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat: dinlemeyiBırak };
}
