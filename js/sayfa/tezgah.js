import {
  el, makamBilgi, perdeAdı, seyirNotaları, merdivenÇiz, lejant, büyük, TEZGAH_ADI, tezgâhSatırı, tezgâhKodu,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { KOMA } from "../nazariyat.js";

const UZUNLUK = { 4: "dörtlüsü", 5: "beşlisi" };
const uzunluk = isim => Number(String(isim).split(",")[1]);
const çeşniAdı = isim => büyük(String(isim).split(",")[0]) + " " + (UZUNLUK[uzunluk(isim)] ?? "");
const VARSAYILAN = "rast:rast,5:rast,4:orta";
const KUTULAR = [["D", "Durak", "d"], ["O", "Orta", "o"], ["T", "Tiz", "t"], ["A", "Alt çeşni", "a"], ["Ü", "Üst çeşni", "u"]];
const KİLİT_SINIRI = 3;
const ÇEŞNİ = k => k === "A" || k === "Ü";

export function aç(kap, naz, arg) {
  const duraklar = [...new Map(naz.dizi.flatMap(r => {
    try { return [[naz.mutlakKoma(naz.isimdenPerdeye(r.durak)), String(r.durak).trim()]]; } catch { return []; }
  })).entries()].sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const çeşniler = naz.çeşni.map(r => ({ isim: String(r.isim).trim(), şifre: String(r["çeşni"]).trim() }))
    .filter(ç => UZUNLUK[uzunluk(ç.isim)])
    .map(ç => ({ ...ç, boy: [...ç.şifre].reduce((t, h) => t + (KOMA[h.toLowerCase()] ?? 0), 0) }));
  const çeşniSırası = new Map(çeşniler.map((ç, i) => [ç.isim, i]));
  const ad = k => { const a = naz.komadanIsme.get(k); return a == null ? null : String(a).trim(); };
  const kOf = isim => naz.mutlakKoma(naz.isimdenPerdeye(isim));
  const kGüvenli = isim => { try { return kOf(isim); } catch { return null; } };

  const dK = duraklar.map(kOf);
  const perdeler = [...naz.komadanIsme.keys()].filter(k => k >= Math.min(...dK) && k <= Math.max(...dK));
  const çiftler = çeşniler.flatMap(a => çeşniler.filter(ü => uzunluk(a.isim) + uzunluk(ü.isim) === 9).map(ü => [a, ü]));
  const evren = perdeler.flatMap(d => (ad(d + 53) ? çiftler.flatMap(([a, ü]) =>
    (ad(d + a.boy) ? [{ D: d, O: d + a.boy, T: d + 53, A: a.isim, Ü: ü.isim }] : [])) : []));

  const çöz = kod => {
    const [durak, alt, üst, yer] = String(kod || "").split(":");
    return { durak: durak || null, alt: alt || null, üst: üst || null, yer: yer === "tiz" ? "tiz" : "orta" };
  };
  const ilk = çöz(arg || localStorage.getItem("makamlab.tezgah") || VARSAYILAN);
  let yer = ilk.yer;
  let değer = { D: kGüvenli(ilk.durak) ?? kOf(duraklar.includes("rast") ? "rast" : duraklar[0]), O: null, T: null, A: ilk.alt, Ü: ilk.üst };
  let tercih = ["D", "A", "Ü"];
  let kilit = [];
  const kilitliler = (hariç = null) => evren.filter(x => kilit.every(k => k === hariç || x[k] === değer[k]));

  function çözümle() {
    let l = kilitliler();
    for (const k of tercih) {
      if (kilit.includes(k) || değer[k] == null) continue;
      const n = l.filter(x => x[k] === değer[k]);
      if (n.length) l = n; else değer[k] = null;
    }
    const sonuç = {};
    for (const [k] of KUTULAR) {
      const v = [...new Set(l.map(x => x[k]))];
      sonuç[k] = v.length === 1 ? v[0] : null;
      if (v.length === 1) değer[k] = v[0];
    }
    return sonuç;
  }

  çözümle();
  try {
    const saklı = JSON.parse(localStorage.getItem("makamlab.tezgahKilit"));
    if (Array.isArray(saklı)) kilit = saklı.filter(k => KUTULAR.some(x => x[0] === k) && değer[k] != null).slice(0, KİLİT_SINIRI);
  } catch { }
  if (!kilitliler().length) kilit = [];
  if (!kilit.length) kilit = ["D"];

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

  const sakla = () => localStorage.setItem("makamlab.tezgahKilit", JSON.stringify(kilit));

  function seç(k, v) {
    değer[k] = v;
    tercih = [k, ...tercih.filter(x => x !== k)];
    if (!kilit.includes(k) && kilit.length < KİLİT_SINIRI) kilit.push(k);
    sakla();
    çiz();
  }

  function kilitDeğiş(k) {
    if (kilit.includes(k)) {
      kilit = kilit.filter(x => x !== k);
      tercih = [k, ...tercih.filter(x => x !== k)];
    } else if (kilit.length < KİLİT_SINIRI && değer[k] != null) kilit.push(k);
    sakla();
    çiz();
  }

  const kısaÇeşni = v => büyük(String(v).split(",")[0]) + (uzunluk(v) === 4 ? " 4'lü" : " 5'li");
  const yazı = (k, v) => (ÇEŞNİ(k) ? kısaÇeşni(v) : ad(v));
  const sırala = (k, l) => l.sort((x, y) => (ÇEŞNİ(k) ? çeşniSırası.get(x) - çeşniSırası.get(y) : x - y));

  function kutularıÇiz(sonuç) {
    kutular.replaceChildren(...KUTULAR.map(([k, başlık, sınıf]) => {
      const kilitli = kilit.includes(k), v = sonuç[k];
      const seçenekler = sırala(k, [...new Set(kilitliler(kilitli ? k : null).map(x => x[k]))]);
      const s = el("select", { "aria-label": başlık },
        v == null ? el("option", { value: "" }, `seçin (${seçenekler.length})`) : null,
        ...seçenekler.map(x => el("option", { value: String(x) }, yazı(k, x))));
      s.value = v == null ? "" : String(v);
      s.addEventListener("change", () => s.value && seç(k, ÇEŞNİ(k) ? s.value : Number(s.value)));
      const dolu = kilit.length >= KİLİT_SINIRI;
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
      sınıf: "tezgâh-kart" + (yer === k ? " seçili" : ""), "aria-pressed": String(yer === k), onclick: () => { yer = k; çiz(); },
    }, el("b", {}, başlık), el("span", {}, izah));
    güçlüKutusu.replaceChildren(
      kart("orta", "Orta güçlü", "Çeşnilerin birleştiği perde. Seyir duraktan çıkar."),
      kart("tiz", "Tiz güçlü", "Durağın oktavı. Seyir tepeden iner."));
  }

  let s = {};

  function eşleştir(b) {
    const göreli = b.komalar.map(k => k - b.durakK);
    const imza = göreli.join(",");
    const aynı = [], göçük = [], yakın = [];
    for (const isim of naz.makamSırası()) {
      let o;
      try { o = makamBilgi(naz, isim); } catch { continue; }
      const og = o.komalar.map(k => k - o.durakK);
      if (og.join(",") === imza) (o.durakK === b.durakK ? aynı : göçük).push(o);
      else {
        const a = new Set(göreli), c = new Set(og);
        const fark = [...a].filter(x => !c.has(x)).length + [...c].filter(x => !a.has(x)).length;
        yakın.push({ o, fark });
      }
    }
    yakın.sort((x, y) => x.fark - y.fark);
    return { aynı, göçük, yakın: yakın.slice(0, 3) };
  }

  const bağ = isim => el("a", { href: "#/rehber/" + encodeURIComponent(isim) }, isim);
  const virgüllü = l => l.flatMap((x, i) => (i ? [", ", x] : [x]));

  function eşleşmeKutusu(b, e) {
    const mod = k => ((k % 53) + 53) % 53;
    if (e.aynı.length) {
      const tam = e.aynı.filter(o => o.güçlüK != null && b.güçlüK != null && mod(o.güçlüK) === mod(b.güçlüK));
      if (tam.length) return el("div", { sınıf: "tezgâh-eşleşme tebrik" },
        el("b", {}, "Tebrikler! "), "Bu dizi ve güçlü ", virgüllü(tam.map(o => bağ(o.isim))), " makamının aynısı.");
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
    const e = eşleştir(b);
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
    const sonuç = çözümle();
    kutularıÇiz(sonuç);
    güçlüÇiz();
    s = { durak: sonuç.D == null ? null : ad(sonuç.D), alt: sonuç.A, üst: sonuç.Ü, yer };
    neticeÇiz();
  }

  const dinlemeyiBırak = çalanıDinle(n => {
    netice.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) netice.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat: dinlemeyiBırak };
}
