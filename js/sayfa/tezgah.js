import {
  el, makamBilgi, perdeAdı, seyirNotaları, merdivenÇiz, lejant, büyük, TEZGAH_ADI, tezgâhSatırı, tezgâhKodu,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";

const UZUNLUK = { 4: "dörtlüsü", 5: "beşlisi" };
const uzunluk = isim => Number(String(isim).split(",")[1]);
const çeşniAdı = isim => büyük(String(isim).split(",")[0]) + " " + (UZUNLUK[uzunluk(isim)] ?? "");
const VARSAYILAN = "rast:rast,5:rast,4:orta";

export function aç(kap, naz, arg) {
  const duraklar = [...new Map(naz.dizi.flatMap(r => {
    try { return [[naz.mutlakKoma(naz.isimdenPerdeye(r.durak)), String(r.durak).trim()]]; } catch { return []; }
  })).entries()].sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const çeşniler = naz.çeşni.map(r => ({ isim: String(r.isim).trim(), şifre: String(r["çeşni"]).trim() }))
    .filter(ç => UZUNLUK[uzunluk(ç.isim)]);

  const çöz = kod => {
    const [durak, alt, üst, yer] = String(kod || "").split(":");
    return { durak: durak || null, alt: alt || null, üst: üst || null, yer: yer === "tiz" ? "tiz" : "orta" };
  };
  let s = çöz(arg || localStorage.getItem("makamlab.tezgah") || VARSAYILAN);
  if (!duraklar.includes(s.durak)) s.durak = duraklar.includes("rast") ? "rast" : duraklar[0];
  if (s.alt && !çeşniler.some(ç => ç.isim === s.alt)) s.alt = null;
  if (s.üst && (!s.alt || !çeşniler.some(ç => ç.isim === s.üst) || uzunluk(s.üst) + uzunluk(s.alt) !== 9)) s.üst = null;

  const adımlar = el("div", { sınıf: "tezgâh-adımlar" });
  const netice = el("section", { sınıf: "tezgâh-netice", "aria-live": "polite" });
  kap.append(el("div", { sınıf: "tezgâh" },
    el("header", { sınıf: "tezgâh-baş" },
      el("h2", {}, "Tezgâh"),
      el("p", {}, "Bir durak, güçlünün yeri ve iki çeşni seçin; makamınız tezgâhta kurulsun, sesini dinleyin, mevcut makamlarla kıyaslayın.")),
    el("div", { sınıf: "tezgâh-gövde" }, adımlar, netice)));

  const değiş = yama => {
    s = { ...s, ...yama };
    if (s.alt && s.üst && uzunluk(s.alt) + uzunluk(s.üst) !== 9) s.üst = null;
    çiz();
  };

  const çip = (seçili, onclick, ...içerik) => el("button", {
    sınıf: "tezgâh-çip" + (seçili ? " seçili" : ""), "aria-pressed": seçili ? "true" : "false", onclick,
  }, ...içerik);

  const adım = (no, başlık, açıklama, ...içerik) => el("div", { sınıf: "tezgâh-adım" },
    el("h3", {}, el("span", { sınıf: "adım-no" }, no), başlık),
    açıklama ? el("p", { sınıf: "ipucu" }, açıklama) : null,
    el("div", { sınıf: "tezgâh-çipler" }, ...içerik));

  const çeşniÇipi = (ç, alan) => çip(s[alan] === ç.isim, () => değiş({ [alan]: ç.isim }),
    el("span", {}, çeşniAdı(ç.isim)), el("small", {}, ç.şifre.split("").join(" ")));

  function adımlarıÇiz() {
    const üstUzun = s.alt ? 9 - uzunluk(s.alt) : null;
    adımlar.replaceChildren(
      adım("1", "Durak", "Makamın karar kıldığı perde.",
        ...duraklar.map(d => çip(s.durak === d, () => değiş({ durak: d }), perdeAdı(naz, naz.isimdenPerdeye(d))))),
      adım("2", "Güçlü", "Seyrin ikinci merkezi.",
        el("button", { sınıf: "tezgâh-kart" + (s.yer === "orta" ? " seçili" : ""), "aria-pressed": String(s.yer === "orta"), onclick: () => değiş({ yer: "orta" }) },
          el("b", {}, "Orta güçlü"), el("span", {}, "Çeşnilerin birleştiği perde. Seyir duraktan çıkar.")),
        el("button", { sınıf: "tezgâh-kart" + (s.yer === "tiz" ? " seçili" : ""), "aria-pressed": String(s.yer === "tiz"), onclick: () => değiş({ yer: "tiz" }) },
          el("b", {}, "Tiz güçlü"), el("span", {}, "Durağın oktavı. Seyir tepeden iner."))),
      adım("3", "Alt çeşni", "Duraktan başlar. Dörtlü de olur, beşli de.",
        ...çeşniler.map(ç => çeşniÇipi(ç, "alt"))),
      adım("4", "Üst çeşni", s.alt ? `Alt çeşninin tepesinden başlar; diziyi oktava kapatmak için ${UZUNLUK[üstUzun].replace(/sü$|si$/, "")}ler listelenir.` : "Önce alt çeşniyi seçin.",
        ...(s.alt ? çeşniler.filter(ç => uzunluk(ç.isim) === üstUzun).map(ç => çeşniÇipi(ç, "üst")) : [])));
  }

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
    if (!s.alt || !s.üst) {
      netice.replaceChildren(el("div", { sınıf: "tezgâh-boş" },
        el("p", {}, s.alt ? "Şimdi üst çeşniyi seçin." : "Alt ve üst çeşniyi seçin; makamınız burada belirecek.")));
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
    netice.replaceChildren(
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
      el("div", { sınıf: "merdiven-kap" }, merdivenÇiz(ö, b)),
      lejant(),
      toplam !== 53 ? el("p", { sınıf: "ipucu" }, `Dizi ${toplam} koma tutuyor; tam sekizli 53 komadır.`) : null);
  }

  function çiz() {
    adımlarıÇiz();
    neticeÇiz();
  }

  const dinlemeyiBırak = çalanıDinle(n => {
    netice.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) netice.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat: dinlemeyiBırak };
}
