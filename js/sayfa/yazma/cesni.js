import { el, komaAdı } from "../../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../../ses.js";
import { tasfiye, bulunmaEki } from "../../nazariyat.js";
import { çeşniHesabı } from "../../tema/hesap.js";
import { cetvelÇiz, tezhip } from "./rehber.js";

export function aç(kap, naz, arg) {
  const hesap = çeşniHesabı(naz);
  const { çeşniler, bul, kardeşler, harfler, boy, notalar, kullanımlar, perdeler } = hesap;
  const kGüvenli = isim => { try { return naz.mutlakKoma(naz.isimdenPerdeye(isim)); } catch { return null; } };


  const [aİsim, aDurak] = String(arg || "").split(":");
  let seçili = bul(aİsim || localStorage.getItem("makamlab.cesni") || "") ?? bul("rast,4") ?? çeşniler[0];
  let durakK = kGüvenli(aDurak || localStorage.getItem("makamlab.cesniDurak") || "") ?? kGüvenli("dügâh") ?? perdeler[0][0];

  const ara = el("input", { type: "search", placeholder: "Fihristte ara…", "aria-label": "Çeşni ara", sınıf: "arama" });
  const liste = el("div", { sınıf: "fihrist-gövde" });
  const çekmeceKapat = () => { yan.classList.remove("açık"); perde.classList.remove("açık"); document.body.classList.remove("çekmece-açık"); };
  const çekmeceAç = () => { yan.classList.add("açık"); perde.classList.add("açık"); document.body.classList.add("çekmece-açık"); };
  const yan = el("aside", { sınıf: "yan fihrist", "aria-label": "Çeşniler" },
    el("div", { sınıf: "çekmece-baş" }, el("span", {}, "Çeşniler"),
      el("button", { sınıf: "çekmece-kapat", onclick: çekmeceKapat, "aria-label": "Kapat" }, "✕")),
    el("h2", { sınıf: "fihrist-başlık" }, "Çeşniler"), el("div", { sınıf: "fihrist-iç" }, ara, liste));
  const perde = el("div", { sınıf: "çekmece-perde", onclick: çekmeceKapat });
  const açıcı = el("button", { sınıf: "çekmece-açıcı", onclick: çekmeceAç });
  const içerik = el("div", { sınıf: "varak-içerik" });
  kap.append(el("div", { sınıf: "varak" }, yan, perde, el("section", { sınıf: "varak-metin" }, açıcı, içerik)));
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
  const durakYap = k => { durakK = k; çiz(); };

  function listeÇiz() {
    const süz = tasfiye(ara.value);
    const görünür = çeşniler.filter(ç => !süz || tasfiye(ç.ad).includes(süz));
    liste.replaceChildren(görünür.length ? el("ul", {}, görünür.map(ç => el("li", {}, el("button", {
      sınıf: "fihrist-ad" + (ç.kök === seçili.kök ? " etkin" : ""), "aria-pressed": String(ç.kök === seçili.kök), onclick: () => seç(ç),
    }, ç.ad, el("small", { sınıf: "fihrist-şifre" }, harfler(ç)))))) : el("p", { sınıf: "ipucu" }, "Eşleşen çeşni yok."));
  }

  function çiz() {
    kaydet();
    listeÇiz();
    açıcı.replaceChildren(el("span", {}, el("small", {}, "Çeşni"), " ", el("b", {}, seçili.ad)), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
    const komalar = hesap.komalar(seçili, durakK);
    const öbekler = kullanımlar(seçili).map(ö => ({ ...ö, makamlar: ö.makamlar.map(([m]) => m) }));
    const sıralı = [...öbekler.filter(ö => ö.koma === durakK), ...öbekler.filter(ö => ö.koma !== durakK)];
    const ikizler = hesap.ikizler(seçili);
    const boylar = kardeşler(seçili);
    const durakAdı = komaAdı(naz, durakK);

    const durakSeçici = el("select", { "aria-label": "Durak", sınıf: "metin-seçici" }, perdeler.map(([k, a]) => el("option", { value: String(k) }, a)));
    durakSeçici.value = String(durakK);
    durakSeçici.addEventListener("change", () => durakYap(Number(durakSeçici.value)));

    const serlevha = el("header", { sınıf: "serlevha" },
      el("p", { sınıf: "serlevha-üst" }, "Çeşni"), el("h2", {}, seçili.ad), tezhip(),
      el("p", { sınıf: "serlevha-alt" }, el("span", { sınıf: "harfler" }, harfler(seçili)), ` · ${komalar.length} perde, ${boy(seçili)} koma`));
    const bablar = boylar.length > 1 ? el("nav", { sınıf: "bablar", "aria-label": "Dörtlü yahut beşli" },
      boylar.flatMap((ç, i) => [i ? el("span", { sınıf: "ayraç", "aria-hidden": "true" }, "❖") : null,
        el("button", { sınıf: ç === seçili ? "seçili" : "", "aria-pressed": String(ç === seçili), onclick: () => { seçili = ç; çiz(); } },
          { 4: "Dörtlü", 5: "Beşli" }[ç.adımlar.length + 1] ?? ç.ad)]).filter(Boolean)) : null;

    const perdeAdları = komalar.map(k => komaAdı(naz, k));
    const tarif = el("p", { sınıf: "tarif" },
      el("span", { sınıf: "ser-harf" }, seçili.ad[0]), seçili.ad.slice(1), ", ",
      el("span", { sınıf: "harfler" }, harfler(seçili)), " aralıklarıyla ", String(boy(seçili)), " koma tutar. ",
      el("label", { sınıf: "satır-içi" }, durakSeçici), " perdesine konunca ",
      ...perdeAdları.slice(1).flatMap((a, i) => [i ? (i === perdeAdları.length - 2 ? " ve " : ", ") : "", el("span", { sınıf: "perde-adı" }, a)]),
      " perdelerini verir.", hesap.adaşNotu(seçili) ? " " + hesap.adaşNotu(seçili) : "");

    const amel = el("div", { sınıf: "amel" },
      el("button", { sınıf: "birincil", onclick: () => sıraÇal(notalar([...komalar, ...komalar.slice(0, -1).reverse()])) }, "▸ Çık ve in"),
      el("button", { onclick: () => sıraÇal(notalar(komalar)) }, "Çık"),
      el("button", { onclick: () => sıraÇal(notalar([...komalar].reverse())) }, "İn"),
      el("button", { onclick: sus }, "Sus"));

    const cetvel = cetvelÇiz(komalar.map((k, i) => ({ k, ad: komaAdı(naz, k), r: i ? "" : "durak", harf: seçili.şifre[i]?.toLowerCase() })), durakK);

    const not = (baş, ...değer) => el("div", { sınıf: "hâşiye-not" }, el("dt", {}, baş), el("dd", {}, ...değer));
    const virgüllü = l => l.flatMap((x, i) => [i ? ", " : "", x]);
    const hâşiye = el("aside", { sınıf: "hâşiye", "aria-label": "Künye" }, el("dl", {},
      not("Aralıklar", el("span", { sınıf: "harfler" }, harfler(seçili))),
      not("Boyu", `${boy(seçili)} koma`),
      not("Durak", el("span", { sınıf: "rubrik durak" }, durakAdı)),
      sıralı.length ? not("Durduğu perdeler", virgüllü(sıralı.filter(ö => naz.komadanIsme.has(ö.koma)).map(ö =>
        el("button", { sınıf: "bağlantı" + (ö.koma === durakK ? " seçik" : ""), onclick: () => durakYap(ö.koma) }, komaAdı(naz, ö.koma))))) : null,
      ikizler.length ? not("Aynı aralıklı", virgüllü(ikizler.map(ç => el("button", { sınıf: "bağlantı", onclick: () => seç(ç) }, ç.ad)))) : null));

    const kullanım = sıralı.length ? [
      el("h3", { sınıf: "bölüm-başı" }, "Kullanıldığı makamlar"),
      sıralı[0].koma === durakK ? null : el("p", { sınıf: "tarif-alt" }, `${durakAdı} üzerinde bu çeşniyi kullanan makam yok.`),
      el("div", { sınıf: "kullanım-sütun" }, sıralı.map(ö => {
        const ad = komaAdı(naz, ö.koma), seçik = ö.koma === durakK;
        return el("p", { sınıf: "kullanım-satır" + (seçik ? " seçik" : "") },
          seçik ? el("span", { sınıf: "rubrik durak" }, ad + bulunmaEki(ad)) : el("button", { sınıf: "bağlantı perde-adı", title: "Durak yap", onclick: () => durakYap(ö.koma) }, ad + bulunmaEki(ad)),
          ": ", ...virgüllü(ö.makamlar.map(m => el("a", { sınıf: "bağlantı", href: "#/rehber/" + encodeURIComponent(m) }, m))), ".");
      }))] : [];

    içerik.replaceChildren(el("div", { sınıf: "sayfa-düzen" },
      el("div", { sınıf: "ana-metin" }, serlevha, bablar, tarif, amel,
        el("h3", { sınıf: "bölüm-başı" }, "Perde cetveli"), cetvel, ...kullanım), hâşiye));
  }

  ara.addEventListener("input", listeÇiz);
  const dinlemeyiBırak = çalanıDinle(n => {
    içerik.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) içerik.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat() { dinlemeyiBırak(); çekmeceKapat(); document.removeEventListener("keydown", kaçış); } };
}
