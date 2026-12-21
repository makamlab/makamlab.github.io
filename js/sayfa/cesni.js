import { el, büyük, komaAdı, aralıkKutusu } from "../ortak.js";
import { sıraÇal, çalanıDinle } from "../ses.js";
import { KOMA, tasfiye, perdeMidi } from "../nazariyat.js";

const UZUNLUK = { 3: "üçlüsü", 4: "dörtlüsü", 5: "beşlisi", 6: "altılısı" };
const çeşniAdı = isim => {
  const [ad, n] = String(isim).split(",");
  return büyük(ad) + (n ? " " + (UZUNLUK[n] ?? n + "'lü") : "");
};
const parçalar = h => String(h ?? "").split("+").map(p => p.trim()).filter(Boolean).map(p => {
  const at = p.lastIndexOf("@");
  return at >= 0 ? { isim: p.slice(0, at).trim(), demir: parseInt(p.slice(at + 1)) } : { isim: p, demir: 0 };
});

export function aç(kap, naz, arg) {
  const kur = (isim, şifre, türetilmiş = false) => ({
    isim, şifre, türetilmiş, kök: tasfiye(isim.split(",")[0]), ad: çeşniAdı(isim), adımlar: [...şifre].map(h => KOMA[h.toLowerCase()] ?? 0),
  });
  const tümü = naz.çeşni.map(r => [String(r.isim).trim(), String(r["çeşni"]).trim()]).filter(([i, ş]) => i && ş).map(([i, ş]) => kur(i, ş));
  const çeşniler = [...new Set(tümü.map(ç => ç.kök))].map(kök => {
    const aynı = tümü.filter(ç => ç.kök === kök);
    const beşli = aynı.find(ç => ç.adımlar.length === 4);
    if (beşli) return beşli;
    const dörtlü = aynı.find(ç => ç.adımlar.length === 3);
    if (!dörtlü || kök === "saba") return dörtlü ?? aynı[0];
    return kur(dörtlü.isim.split(",")[0] + ",5", dörtlü.şifre + "T", true);
  }).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  const bul = isim => {
    const t = tasfiye(isim);
    return çeşniler.find(ç => tasfiye(ç.isim) === t) ?? çeşniler.find(ç => ç.kök === tasfiye(String(isim).split(",")[0]));
  };
  const tamBul = isim => tümü.find(ç => tasfiye(ç.isim) === tasfiye(isim));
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
    seçili = ç;
    çekmeceKapat();
    çiz();
  }

  function listeÇiz() {
    const süz = tasfiye(ara.value);
    const görünür = çeşniler.filter(ç => !süz || tasfiye(ç.ad).includes(süz) || tasfiye(ç.isim).includes(süz));
    liste.replaceChildren(görünür.length ? el("ul", {}, görünür.map(ç => el("li", {}, el("button", {
      sınıf: "makam-düğme" + (ç === seçili ? " etkin" : ""), "aria-pressed": ç === seçili ? "true" : "false", onclick: () => seç(ç),
    }, ç.ad, el("small", { sınıf: "şifre" }, harfler(ç)))))) : el("p", { sınıf: "ipucu" }, "Eşleşen çeşni yok."));
  }

  function kullanımlar(ç) {
    const makamlar = [], duraklar = new Map();
    for (const r of naz.dizi) {
      const alt = parçalar(r.alt), üst = parçalar(r["üst"]);
      const aynı = p => p && tasfiye(p.isim.split(",")[0]) === ç.kök;
      const altVar = alt.some(aynı), üstVar = üst.some(aynı);
      if (!altVar && !üstVar) continue;
      makamlar.push(String(r.isim).trim());
      const d = kGüvenli(r.durak);
      if (d == null) continue;
      if (aynı(alt[0])) duraklar.set(d, (duraklar.get(d) ?? 0) + 1);
      const ilkÜst = üst[0], ilkAlt = alt[0] && tamBul(alt[0].isim);
      if (üstVar && ilkÜst && !ilkÜst.demir && aynı(ilkÜst) && ilkAlt) {
        const k = d + boy(ilkAlt);
        duraklar.set(k, (duraklar.get(k) ?? 0) + 1);
      }
    }
    return {
      makamlar: [...new Set(makamlar)].sort((a, b) => a.localeCompare(b, "tr")),
      duraklar: [...duraklar.entries()].filter(([k]) => naz.komadanIsme.has(k)).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(x => x[0]),
    };
  }

  function çiz() {
    kaydet();
    listeÇiz();
    açıcı.replaceChildren(el("span", {}, el("small", {}, "Çeşni"), " ", el("b", {}, seçili.ad)), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
    const komalar = seçili.adımlar.reduce((l, x) => [...l, l[l.length - 1] + x], [durakK]);
    const notalar = ks => ks.map((k, i) => ({ midi: perdeMidi(k), koma: k, süre: i === ks.length - 1 ? 1.1 : 0.6 }));
    const { makamlar, duraklar } = kullanımlar(seçili);
    const ikizler = çeşniler.filter(ç => ç !== seçili && ç.şifre.toLowerCase() === seçili.şifre.toLowerCase());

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
      el("div", { sınıf: "makam-baş" }, el("h2", {}, seçili.ad),
        el("p", { sınıf: "ipucu" }, el("b", { sınıf: "şifre" }, harfler(seçili)), ` · ${komalar.length} perde, ${boy(seçili)} koma`,
          seçili.türetilmiş ? " · dörtlüsüne tanini eklenerek" : "")),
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
      makamlar.length ? el("div", {}, el("h3", { sınıf: "ara-başlık" }, "Kullanıldığı makamlar"),
        el("p", { sınıf: "ikizler" }, makamlar.map(m => el("a", { sınıf: "rozet", href: "#/rehber/" + encodeURIComponent(m) }, m)))) : null,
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
