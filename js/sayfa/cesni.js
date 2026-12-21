import { el, büyük, komaAdı, aralıkKutusu, çeşniYerleri } from "../ortak.js";
import { sıraÇal, çalanıDinle } from "../ses.js";
import { KOMA, tasfiye, perdeMidi } from "../nazariyat.js";

const UZUNLUK = { 3: "üçlüsü", 4: "dörtlüsü", 5: "beşlisi", 6: "altılısı" };
const çeşniAdı = isim => {
  const [ad, n] = String(isim).split(",");
  return büyük(ad) + (n ? " " + (UZUNLUK[n] ?? n + "'lü") : "");
};
export function aç(kap, naz, arg) {
  const kur = (isim, şifre) => ({
    isim, şifre, kök: tasfiye(isim.split(",")[0]), ad: çeşniAdı(isim), adımlar: [...şifre].map(h => KOMA[h.toLowerCase()] ?? 0),
  });
  const tümü = naz.çeşni.map(r => [String(r.isim).trim(), String(r["çeşni"]).trim()]).filter(([i, ş]) => i && ş).map(([i, ş]) => kur(i, ş));
  const çeşniler = [...new Set(tümü.map(ç => ç.kök))].map(kök => {
    const aynı = tümü.filter(ç => ç.kök === kök);
    return aynı.find(ç => ç.adımlar.length === 4) ?? aynı[0];
  }).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  const bul = isim => {
    const t = tasfiye(isim);
    return tümü.find(ç => tasfiye(ç.isim) === t) ?? çeşniler.find(ç => ç.kök === tasfiye(String(isim).split(",")[0]));
  };
  const kardeşler = ç => tümü.filter(x => x.kök === ç.kök).sort((a, b) => a.adımlar.length - b.adımlar.length);
  const harfler = ç => [...ç.şifre].map(h => h.toUpperCase()).join(" ");
  const boy = ç => ç.adımlar.reduce((t, x) => t + x, 0);
  const kGüvenli = isim => { try { return naz.mutlakKoma(naz.isimdenPerdeye(isim)); } catch { return null; } };
  const perdeler = [...naz.komadanIsme.entries()].sort((a, b) => a[0] - b[0]).map(([k, a]) => [k, String(a).trim()]);

  const [aİsim, aDurak] = String(arg || "").split(":");
  let seçili = bul(aİsim || localStorage.getItem("makamlab.cesni") || "") ?? bul("rast,4") ?? çeşniler[0];
  let durakK = kGüvenli(aDurak || localStorage.getItem("makamlab.cesniDurak") || "") ?? kGüvenli("dügâh") ?? perdeler[0][0];

  const ara = el("input", { type: "search", placeholder: "Çeşni ara…", "aria-label": "Çeşni ara", sınıf: "arama" });
  const liste = el("div", { sınıf: "liste-gövde" });
  const çekmeceKapat = () => { yan.classList.remove("açık"); perde.classList.remove("açık"); document.body.classList.remove("çekmece-açık"); };
  const çekmeceAç = () => { yan.classList.add("açık"); perde.classList.add("açık"); document.body.classList.add("çekmece-açık"); };
  const yan = el("aside", { sınıf: "yan", "aria-label": "Çeşniler" },
    el("div", { sınıf: "çekmece-baş" }, el("span", {}, "Çeşniler"),
      el("button", { sınıf: "çekmece-kapat", onclick: çekmeceKapat, "aria-label": "Kapat" }, "✕")),
    ara, liste);
  const perde = el("div", { sınıf: "çekmece-perde", onclick: çekmeceKapat });
  const açıcı = el("button", { sınıf: "çekmece-açıcı", onclick: çekmeceAç });
  const içerik = el("div", { sınıf: "içerik" });
  kap.append(el("div", { sınıf: "rehber" }, yan, perde, el("section", { sınıf: "ana-bölme" }, açıcı, içerik)));
  const kaçış = e => { if (e.key === "Escape") çekmeceKapat(); };
  document.addEventListener("keydown", kaçış);

  function kaydet() {
    localStorage.setItem("makamlab.cesni", seçili.isim);
    const d = naz.komadanIsme.get(durakK);
    if (d) localStorage.setItem("makamlab.cesniDurak", String(d).trim());
    history.replaceState(null, "", "#/cesni/" + encodeURIComponent(seçili.isim + ":" + (d ? String(d).trim() : "")));
  }

  function seç(ç) {
    seçili = kardeşler(ç).find(x => x.adımlar.length === seçili.adımlar.length) ?? ç;
    çekmeceKapat();
    çiz();
  }

  function listeÇiz() {
    const süz = tasfiye(ara.value);
    const görünür = çeşniler.filter(ç => !süz || tasfiye(ç.ad).includes(süz) || tasfiye(ç.isim).includes(süz));
    liste.replaceChildren(görünür.length ? el("ul", {}, görünür.map(ç => el("li", {}, el("button", {
      sınıf: "makam-düğme" + (ç.kök === seçili.kök ? " etkin" : ""), "aria-pressed": ç.kök === seçili.kök ? "true" : "false", onclick: () => seç(ç),
    }, ç.ad, el("small", { sınıf: "şifre" }, harfler(ç)))))) : el("p", { sınıf: "ipucu" }, "Eşleşen çeşni yok."));
  }

  function kullanımlar(ç) {
    const öbek = new Map();
    for (const r of naz.dizi) {
      const makam = String(r.isim).trim();
      for (const y of çeşniYerleri(naz, r)) {
        if (tasfiye(y.isim.split(",")[0]) !== ç.kök) continue;
        if (!öbek.has(y.koma)) öbek.set(y.koma, new Map());
        const m = öbek.get(y.koma);
        m.set(makam, [...new Set([...(m.get(makam) ?? []), y.alan])]);
      }
    }
    return [...öbek.entries()].sort((a, b) => b[1].size - a[1].size || a[0] - b[0])
      .map(([koma, m]) => ({ koma, makamlar: [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "tr")) }));
  }

  function çiz() {
    kaydet();
    listeÇiz();
    açıcı.replaceChildren(el("span", {}, el("small", {}, "Çeşni"), " ", el("b", {}, seçili.ad)), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
    const komalar = seçili.adımlar.reduce((l, x) => [...l, l[l.length - 1] + x], [durakK]);
    const notalar = ks => ks.map((k, i) => ({ midi: perdeMidi(k), koma: k, süre: i === ks.length - 1 ? 1.1 : 0.6 }));
    const öbekler = kullanımlar(seçili);
    const duraklar = öbekler.map(ö => ö.koma).filter(k => naz.komadanIsme.has(k));
    const sıralı = [...öbekler.filter(ö => ö.koma === durakK), ...öbekler.filter(ö => ö.koma !== durakK)];
    const ALAN = { alt: "alt çeşni", "üst": "üst çeşni" };
    const öbekÇiz = ö => {
      const ad = komaAdı(naz, ö.koma), seçik = ö.koma === durakK;
      return el("div", { sınıf: "kullanım-öbek" + (seçik ? " seçik" : "") },
        el("h4", {}, seçik ? el("span", {}, ad) : el("button", { sınıf: "metin-düğme", title: "Durak yap", onclick: () => { durakK = ö.koma; çiz(); } }, ad),
          " üzerinde", seçik ? el("small", {}, " · seçili durak") : null),
        el("p", { sınıf: "ikizler" }, ö.makamlar.map(([m, alanlar]) =>
          el("a", { sınıf: "rozet", href: "#/rehber/" + encodeURIComponent(m), title: alanlar.map(a => ALAN[a]).join(", ") }, m))));
    };
    const ikizler = tümü.filter(ç => ç !== seçili && ç.şifre.toLowerCase() === seçili.şifre.toLowerCase());
    const boylar = kardeşler(seçili);
    const boySeçici = boylar.length > 1 ? el("div", { sınıf: "sekmeler boy-seçici", role: "tablist", "aria-label": "Dörtlü yahut beşli" },
      boylar.map(ç => el("button", {
        role: "tab", "aria-selected": ç === seçili ? "true" : "false", sınıf: ç === seçili ? "seçili" : "",
        onclick: () => { seçili = ç; çiz(); },
      }, { 4: "Dörtlü", 5: "Beşli" }[ç.adımlar.length + 1] ?? ç.ad))) : null;

    const durakSeçici = el("select", { "aria-label": "Durak" },
      perdeler.map(([k, a]) => el("option", { value: String(k) }, a)));
    durakSeçici.value = String(durakK);
    durakSeçici.addEventListener("change", () => { durakK = Number(durakSeçici.value); çiz(); });

    const merdiven = el("div", { sınıf: "merdiven", role: "list", "aria-label": "Çeşni perdeleri" });
    komalar.forEach((k, i) => {
      const ad = komaAdı(naz, k);
      merdiven.append(el("button", {
        sınıf: "basamak" + (i === 0 ? " durak" : ""), "data-koma": k, role: "listitem", title: `${ad} · çalmak için basın`,
        onclick: () => sıraÇal(notalar([k])),
      }, el("span", { sınıf: "ad" }, ad), el("span", { sınıf: "koma" }, (k - durakK) + " k")));
      if (i < komalar.length - 1) merdiven.append(aralıkKutusu(seçili.adımlar[i], seçili.şifre[i].toLowerCase()));
    });

    const rozet = (yazı, f, etkin = false) => el("button", { sınıf: "rozet" + (etkin ? " etkin" : ""), onclick: f }, yazı);
    içerik.replaceChildren(...[
      el("div", { sınıf: "makam-baş" }, el("h2", {}, seçili.ad), boySeçici,
        el("p", { sınıf: "ipucu" }, el("b", { sınıf: "şifre" }, harfler(seçili)), ` · ${komalar.length} perde, ${boy(seçili)} koma`)),
      el("div", { sınıf: "çeşni-durak" },
        el("label", {}, "Durak ", durakSeçici),
        duraklar.length ? el("p", { sınıf: "ikizler" }, "Makamlarda durduğu perdeler: ",
          duraklar.map(k => rozet(String(naz.komadanIsme.get(k)).trim(), () => { durakK = k; çiz(); }, k === durakK))) : null),
      el("div", { sınıf: "düğmeler" },
        el("button", { sınıf: "birincil", onclick: () => sıraÇal(notalar([...komalar, ...komalar.slice(0, -1).reverse()])) }, "▶ Çık ve in"),
        el("button", { onclick: () => sıraÇal(notalar(komalar)) }, "▶ Çık"),
        el("button", { onclick: () => sıraÇal(notalar([...komalar].reverse())) }, "▶ İn")),
      el("h3", { sınıf: "ara-başlık" }, "Perdeler"), el("div", { sınıf: "merdiven-kap" }, merdiven),
      ikizler.length ? el("p", { sınıf: "ikizler" }, "Aynı aralıklı: ", ikizler.map(ç => rozet(ç.ad, () => seç(ç)))) : null,
      sıralı.length ? el("div", {}, el("h3", { sınıf: "ara-başlık" }, "Kullanıldığı makamlar"),
        sıralı[0].koma === durakK ? null : el("p", { sınıf: "ipucu" }, `${komaAdı(naz, durakK)} üzerinde bu çeşniyi kullanan makam yok.`),
        el("div", { sınıf: "kullanım-ızgara" }, sıralı.map(öbekÇiz))) : null,
    ].filter(Boolean));
  }

  ara.addEventListener("input", listeÇiz);
  const dinlemeyiBırak = çalanıDinle(n => {
    içerik.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) içerik.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat() { dinlemeyiBırak(); çekmeceKapat(); document.removeEventListener("keydown", kaçış); } };
}
