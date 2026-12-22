import {
  el, makamBilgi, perdeAdı, komaAdı, seyirNotaları, seçiliMakam, makamSeç, kıyasOku, kıyasYaz,
  aralıkHarfi, rol, makamSeçici, notaÇal, çeşniYerleri, büyük,
} from "../../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../../ses.js";
import { tasfiye, çeşniYazısı, bulunmaEki, trSirala, MAKAM_ONCELIK } from "../../nazariyat.js";
import { OKUYUŞ, BEKLEYEN_NOT, HAZIRLANIYOR } from "../rehber.js";

const SEYİR = s => {
  const t = tasfiye(s || "");
  if (t.includes("inici") && t.includes("cikici")) return "inici-çıkıcı";
  if (t.includes("inici")) return "inici";
  if (t.includes("cikici")) return "çıkıcı";
  return s || "";
};

export function tezhip() {
  const s = el("div", { sınıf: "tezhip", "aria-hidden": "true" });
  s.innerHTML = `<svg viewBox="0 0 240 18" width="240" height="18"><path d="M0 9h92M148 9h92" stroke="currentColor" stroke-width="1"/><path d="M0 12h86M154 12h86" stroke="currentColor" stroke-width=".5"/><path d="M120 1l7 8-7 8-7-8z" fill="currentColor"/><circle cx="102" cy="9" r="2.2" fill="currentColor"/><circle cx="138" cy="9" r="2.2" fill="currentColor"/></svg>`;
  return s;
}

export function cetvelÇiz(noktalar, durakK) {
  const ilk = noktalar[0].k, son = noktalar[noktalar.length - 1].k, boy = Math.max(1, son - ilk);
  const yer = k => 3 + (k - ilk) / boy * 94;
  const sap = el("div", { sınıf: "cetvel", role: "list", "aria-label": "Perde cetveli" }, el("div", { sınıf: "sap" }));
  noktalar.forEach((n, i) => {
    sap.append(el("button", {
      sınıf: "bağ " + (n.r || ""), style: `left:${yer(n.k)}%`, "data-koma": n.k, role: "listitem",
      title: `${n.ad} · ${n.k - durakK} koma · çalmak için basın`, onclick: () => notaÇal(n.k),
    }, el("span", { sınıf: "bağ-ad" }, n.ad), el("span", { sınıf: "bağ-iz" }), el("span", { sınıf: "bağ-koma" }, n.k - durakK)));
    const s = noktalar[i + 1];
    if (s) sap.append(el("span", { sınıf: "aralık-im", style: `left:${(yer(n.k) + yer(s.k)) / 2}%` }, aralıkHarfi(n.harf || "") || "", el("small", {}, s.k - n.k)));
  });
  return el("div", { sınıf: "cetvel-kap" }, sap);
}

export function perdeCetveli(naz, b) {
  const noktalar = [];
  if (b.yedenK != null) noktalar.push({ k: b.yedenK, ad: perdeAdı(naz, b.yedenP), r: "yeden" });
  b.m.perdeler.forEach((p, i) => noktalar.push({ k: b.komalar[i], ad: perdeAdı(naz, p), r: rol(b, b.komalar[i]), harf: b.m.aralık[i] }));
  return cetvelÇiz(noktalar, b.durakK);
}

export function fihristKur(naz, { seçili, seç, kıyas = null, bekleyenler = [] }) {
  const ara = el("input", { type: "search", placeholder: "Fihristte ara…", "aria-label": "Makam ara", sınıf: "arama" });
  let düzen = localStorage.getItem("makamlab.rehberDüzen") === "aile" ? "aile" : "alfabe";
  const düzenSeçici = el("select", { "aria-label": "Sırala" },
    el("option", { value: "alfabe" }, "Harf sırası"), el("option", { value: "aile" }, "Ailelere göre"));
  düzenSeçici.value = düzen;
  const liste = el("div", { sınıf: "fihrist-gövde" });
  const öbekler = () => {
    const ek = kıyas?.() ? [] : bekleyenler;
    if (düzen === "aile") return ek.length ? new Map([...naz.gövdeAileleri(), ["Hazırlananlar", trSirala(ek)]]) : naz.gövdeAileleri();
    const isimler = [...naz.dizi.map(r => r.isim), ...ek];
    const m = new Map([["Başlıca makamlar", MAKAM_ONCELIK.filter(i => isimler.includes(i))]]);
    for (const i of trSirala(isimler)) {
      const h = büyük(i[0]);
      if (!m.has(h)) m.set(h, []);
      m.get(h).push(i);
    }
    return m;
  };
  function çiz() {
    const süz = tasfiye(ara.value);
    const kl = kıyas?.();
    const k = kl ? new Set(kl) : null;
    liste.replaceChildren();
    for (const [baş, üyeler] of öbekler()) {
      const görünür = üyeler.filter(u => !süz || tasfiye(u).includes(süz));
      if (!görünür.length) continue;
      const harf = baş.length === 1;
      liste.append(el("div", { sınıf: "fihrist-öbek" + (harf ? " harfli" : "") },
        el("h3", {}, düzen === "aile" && baş !== "Diğer" && baş !== "Hazırlananlar" ? baş + " ailesi" : baş),
        el("ul", {}, görünür.map(u => {
          const etkin = k ? k.has(u) : u === seçili();
          return el("li", {}, el("button", { sınıf: "fihrist-ad" + (etkin ? " etkin" : ""), "aria-pressed": String(etkin), onclick: () => seç(u) },
            k ? (etkin ? "✓ " : "+ ") : "", u, bekleyenler.includes(u) ? el("small", { sınıf: "fihrist-şifre" }, "hazırlanıyor") : null));
        }))));
    }
    if (!liste.children.length) liste.append(el("p", { sınıf: "ipucu" }, "Eşleşen makam yok."));
  }
  ara.addEventListener("input", çiz);
  düzenSeçici.addEventListener("change", () => { düzen = düzenSeçici.value; localStorage.setItem("makamlab.rehberDüzen", düzen); çiz(); });
  return { öğe: el("div", { sınıf: "fihrist-iç" }, ara, el("label", { sınıf: "fihrist-düzen" }, "Sıra ", düzenSeçici), liste), çiz };
}

export function aç(kap, naz, arg) {
  let bekleyen = naz.hazırlanan.includes(arg) ? arg : null;
  let sekme = sessionStorage.getItem("makamlab.rehberSekme") || "makam";
  if (arg.startsWith("karşılaştır")) {
    sekme = "kıyas";
    const l = arg.split(":")[1]?.split(",").filter(i => naz.dizi.some(r => r.isim === i));
    if (l?.length) kıyasYaz(l);
  } else if (arg && naz.dizi.some(r => r.isim === arg)) {
    makamSeç(arg);
    sekme = "makam";
  }
  if (bekleyen) sekme = "makam";
  if (!naz.dizi.some(r => r.isim === seçiliMakam())) makamSeç("Rast");

  const çekmeceKapat = () => { yan.classList.remove("açık"); perde.classList.remove("açık"); document.body.classList.remove("çekmece-açık"); };
  const çekmeceAç = () => { yan.classList.add("açık"); perde.classList.add("açık"); document.body.classList.add("çekmece-açık"); };
  const fihrist = fihristKur(naz, { seçili: () => bekleyen ?? seçiliMakam(), bekleyenler: naz.hazırlanan, seç: u => seç(u), kıyas: () => (sekme === "kıyas" ? kıyasOku() : null) });
  const yan = el("aside", { sınıf: "yan fihrist", "aria-label": "Fihrist" },
    el("div", { sınıf: "çekmece-baş" }, el("span", {}, "Fihrist"),
      el("button", { sınıf: "çekmece-kapat", onclick: çekmeceKapat, "aria-label": "Kapat" }, "✕")),
    el("h2", { sınıf: "fihrist-başlık" }, "Fihrist"), fihrist.öğe);
  const perde = el("div", { sınıf: "çekmece-perde", onclick: çekmeceKapat });
  const açıcı = el("button", { sınıf: "çekmece-açıcı", onclick: çekmeceAç });
  const bablar = el("nav", { sınıf: "bablar", "aria-label": "Bölüm" });
  const içerik = el("div", { sınıf: "varak-içerik" });
  kap.append(el("div", { sınıf: "varak" }, yan, perde, el("section", { sınıf: "varak-metin" }, açıcı, bablar, içerik)));
  const kaçış = e => { if (e.key === "Escape") çekmeceKapat(); };
  document.addEventListener("keydown", kaçış);

  function seç(u) {
    if (sekme === "kıyas") {
      const l = kıyasOku();
      kıyasYaz(l.includes(u) ? l.filter(x => x !== u) : [...l, u]);
    } else {
      bekleyen = naz.hazırlanan.includes(u) ? u : null;
      if (!bekleyen) makamSeç(u);
      çekmeceKapat();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    çiz();
  }

  function babÇiz() {
    bablar.replaceChildren(...[["makam", "Makam"], ["kıyas", "Mukayese"]].map(([k, a], i) => [
      i ? el("span", { sınıf: "ayraç", "aria-hidden": "true" }, "❖") : null,
      el("button", { sınıf: sekme === k ? "seçili" : "", "aria-pressed": String(sekme === k),
        onclick: () => { sekme = k; sessionStorage.setItem("makamlab.rehberSekme", k); çiz(); } }, a)]).flat().filter(Boolean));
  }

  function makamÇiz() {
    if (bekleyen) {
      history.replaceState(null, "", "#/rehber/" + encodeURIComponent(bekleyen));
      const n = BEKLEYEN_NOT[bekleyen];
      içerik.replaceChildren(el("header", { sınıf: "serlevha" }, el("p", { sınıf: "serlevha-üst" }, "Makam"), el("h2", {}, bekleyen), tezhip()),
        n ? el("p", { sınıf: "tarif" }, el("span", { sınıf: "ser-harf" }, n[0]), n.slice(1)) : "", el("p", { sınıf: "tarif-alt" }, HAZIRLANIYOR));
      return;
    }
    const isim = seçiliMakam();
    history.replaceState(null, "", "#/rehber/" + encodeURIComponent(isim));
    const b = makamBilgi(naz, isim), m = b.m;
    const ikiz = naz.dizİkizleri(isim);
    const yerler = (() => { try { return çeşniYerleri(naz, naz.satır(isim)); } catch { return []; } })();
    const çeşniBağı = y => {
      const yer = komaAdı(naz, y.koma);
      return el("a", { sınıf: "bağlantı", href: "#/cesni/" + encodeURIComponent(y.isim + ":" + yer), title: "Çeşni sayfasında aç" }, çeşniYazısı(y.isim));
    };
    const çeşniCümlesi = alan => {
      const l = yerler.filter(y => y.alan === alan);
      if (!l.length) return [el("i", {}, (alan === "alt" ? naz.çeşniler(isim)[0] : naz.çeşniler(isim)[1]) || "—")];
      return l.flatMap((y, i) => [i ? ", ardından " : "", el("span", { sınıf: "perde-adı" }, komaAdı(naz, y.koma)), " perdesinde ", çeşniBağı(y)]);
    };
    const rub = (s, r) => el("span", { sınıf: "rubrik " + r }, s);
    const seyir = SEYİR(m.seyir);
    const tiz = m.tiz || perdeAdı(naz, m.perdeler[m.perdeler.length - 1]);

    const serlevha = el("header", { sınıf: "serlevha" },
      el("p", { sınıf: "serlevha-üst" }, "Makam"),
      el("h2", {}, isim), tezhip(),
      m.aile ? el("p", { sınıf: "serlevha-alt" }, m.aile.split(",").map(a => a.trim()).join(" ve ") + " ailesinden") : null);

    const tarif = el("p", { sınıf: "tarif" },
      el("span", { sınıf: "ser-harf" }, isim[0]), isim.slice(1), ", ", rub(m.durak, "durak"), " perdesinde karar kılan",
      seyir ? [" ", el("em", {}, seyir), " seyirli"] : "", " bir makamdır. Dizisi iki çeşniden kurulur: alt çeşni ",
      ...çeşniCümlesi("alt"), "; üst çeşni ", ...çeşniCümlesi("üst"), ". ",
      m.güçlü ? ["Güçlüsü ", rub(m.güçlü, "güçlü"), " perdesidir", m.yeden ? ["; yedeni ", rub(m.yeden, "yeden"), "."] : "."] : "",
      " Tiz durağı ", el("span", { sınıf: "perde-adı" }, tiz), ".");

    const amel = el("div", { sınıf: "amel" },
      el("button", { sınıf: "birincil", onclick: () => sıraÇal(seyirNotaları(naz, b, "seyir")) }, "▸ Seyri dinle"),
      el("button", { onclick: () => sıraÇal(seyirNotaları(naz, b, "çık")) }, "Çıkış"),
      el("button", { onclick: () => sıraÇal(seyirNotaları(naz, b, "in")) }, "İniş"),
      el("button", { onclick: sus }, "Sus"),
      el("a", { href: "#/klavye/" + encodeURIComponent(isim) }, "Klavyede çal ›"));

    const son = m.perdeler.length - 1;
    const tablo = el("table", { sınıf: "perde-tablo" },
      el("thead", {}, el("tr", {}, ["Derece", "Perde", "Yazım", "Duraktan koma", "Sent", "Sonraki aralık"].map(x => el("th", { scope: "col" }, x)))),
      el("tbody", {}, m.perdeler.map((p, i) => {
        const k = b.komalar[i];
        const sonraki = i < son ? b.komalar[i + 1] - k : null;
        return el("tr", { sınıf: rol(b, k), "data-koma": k, onclick: () => notaÇal(k) },
          el("td", {}, i + 1), el("td", { sınıf: "perde-ad" }, perdeAdı(naz, p)), el("td", { sınıf: "yazım" }, p),
          el("td", {}, k - b.durakK), el("td", {}, Math.round((k - b.durakK) * 1200 / 53)),
          el("td", {}, sonraki == null ? "" : `${aralıkHarfi(m.aralık[i]) || "·"} · ${sonraki} koma`));
      })));

    const not = (baş, ...değer) => el("div", { sınıf: "hâşiye-not" }, el("dt", {}, baş), el("dd", {}, ...değer));
    const hâşiye = el("aside", { sınıf: "hâşiye", "aria-label": "Künye" }, el("dl", {},
      not("Durak", rub(m.durak, "durak")),
      m.güçlü ? not("Güçlü", rub(m.güçlü, "güçlü")) : null,
      m.yeden ? not("Yeden", rub(m.yeden, "yeden")) : null,
      not("Tiz durak", tiz),
      seyir ? not("Seyir", seyir) : null,
      not("Aralıklar", el("span", { sınıf: "harfler" }, [...m.aralık].map(aralıkHarfi).map(h => h || "·").join(" "))),
      OKUYUŞ[isim] ? not("Okunduğu yer", OKUYUŞ[isim]) : null,
      ikiz.length ? not("Perdece ikizi", ikiz.flatMap((i, n) => [n ? ", " : "", el("button", { sınıf: "bağlantı", onclick: () => seç(i) }, i)])) : null,
      not("Bk.", el("button", { sınıf: "bağlantı", onclick: () => { kıyasYaz([...new Set([...kıyasOku(), isim])]); sekme = "kıyas"; sessionStorage.setItem("makamlab.rehberSekme", "kıyas"); çiz(); } }, "mukayeseye ekle"))));

    içerik.replaceChildren(el("div", { sınıf: "sayfa-düzen" },
      el("div", { sınıf: "ana-metin" },
        serlevha, tarif, amel,
        el("h3", { sınıf: "bölüm-başı" }, "Perde cetveli"), perdeCetveli(naz, b),
        el("p", { sınıf: "lejant-yazı" }, rub("durak", "durak"), " · ", rub("güçlü", "güçlü"), " · ", rub("yeden", "yeden"),
          b.ayrık.length ? [" · ", el("span", { sınıf: "rubrik alternatif" }, "alternatif"), " (ikinci çeşniden: ", b.ayrık.map(p => perdeAdı(naz, p)).join(", "), ")"] : "",
          ". Perdeler koma oranında dizilmiştir; basınca çalar."),
        el("details", { sınıf: "tablo-ayrıntı" }, el("summary", {}, "Perde tablosu"), el("div", { sınıf: "tablo-kap" }, tablo))),
      hâşiye));
  }

  function kıyasÇiz() {
    const seçili = kıyasOku().filter(i => naz.dizi.some(r => r.isim === i));
    history.replaceState(null, "", "#/rehber/" + encodeURIComponent("karşılaştır:" + seçili.join(",")));
    const ekle = makamSeçici(naz, "", v => { if (v && !seçili.includes(v)) { kıyasYaz([...seçili, v]); çiz(); } }, "+ Makam ekle");
    const baş = el("header", { sınıf: "serlevha" }, el("p", { sınıf: "serlevha-üst" }, "Bâb"), el("h2", {}, "Mukayese"), tezhip(),
      el("p", { sınıf: "serlevha-alt" }, "Seçilen makamların perdeleri yan yana"));
    const çipler = el("p", { sınıf: "mukayese-seçim" },
      seçili.flatMap((i, n) => [n ? " · " : "", el("span", { sınıf: "seçilen" }, i,
        el("button", { sınıf: "çıkar", "aria-label": i + " makamını çıkar", onclick: () => { kıyasYaz(seçili.filter(x => x !== i)); çiz(); } }, "×"))]),
      " ", ekle, seçili.length ? el("button", { sınıf: "bağlantı", onclick: () => { kıyasYaz([]); çiz(); } }, "temizle") : null);
    if (!seçili.length) {
      içerik.replaceChildren(baş, çipler, el("p", { sınıf: "tarif-alt" }, "Fihristten yahut yukarıdan makam seçerek mukayeseye ekleyin."));
      return;
    }
    const bil = seçili.map(i => makamBilgi(naz, i));
    const komalar = [...new Set(bil.flatMap(b => b.komalar))].sort((a, b) => b - a);
    const thead = el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Perde"), bil.map(b =>
      el("th", { scope: "col" }, el("button", { sınıf: "sütun-baş", title: b.isim + " seyrini dinle", onclick: () => sıraÇal(seyirNotaları(naz, b, "seyir")) }, "▸ ", b.isim)))));
    const tbody = el("tbody", {}, komalar.map(k => {
      const var_ = bil.map(b => b.komalar.includes(k));
      return el("tr", { sınıf: var_.every(Boolean) ? "ortak" : "ayrışan", "data-koma": k },
        el("th", { scope: "row" }, el("button", { sınıf: "satır-ad", onclick: () => notaÇal(k) }, komaAdı(naz, k))),
        bil.map((b, j) => el("td", { sınıf: var_[j] ? "var " + rol(b, k) : "" },
          var_[j] ? el("button", { sınıf: "nokta", onclick: () => notaÇal(k), "aria-label": komaAdı(naz, k) }, "◆") : "")));
    }));
    const tfoot = el("tfoot", {}, [
      ["Alt çeşni", b => naz.çeşniler(b.isim)[0]],
      ["Üst çeşni", b => naz.çeşniler(b.isim)[1]],
      ["Aralıklar", b => [...b.m.aralık].map(aralıkHarfi).map(h => h || "·").join(" ")],
    ].map(([a, f]) => el("tr", {}, el("th", { scope: "row" }, a), bil.map(b => el("td", {}, f(b))))));
    içerik.replaceChildren(baş, çipler,
      el("div", { sınıf: "tablo-kap" }, el("table", { sınıf: "kıyas" }, thead, tbody, tfoot)),
      el("p", { sınıf: "tarif-alt" }, "Gölgeli satırlar yalnız bazı makamlarda bulunan perdelerdir; ◆ işaretine basınca perde çalar."));
  }

  function çiz() {
    babÇiz();
    fihrist.çiz();
    açıcı.replaceChildren(sekme === "kıyas"
      ? el("span", {}, "Fihrist · makam ekle / çıkar")
      : el("span", {}, el("small", {}, "Makam"), " ", el("b", {}, bekleyen ?? seçiliMakam())), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
    (sekme === "kıyas" ? kıyasÇiz : makamÇiz)();
  }

  const dinlemeyiBırak = çalanıDinle(n => {
    içerik.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) içerik.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat() { dinlemeyiBırak(); çekmeceKapat(); document.removeEventListener("keydown", kaçış); } };
}
