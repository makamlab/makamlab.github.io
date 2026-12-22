import {
  el, makamBilgi, komaAdı, rol, notaÇal, seçiliMakam, makamSeç, kıyasOku, kıyasYaz, aralıkHarfi, ARALIK_ADI,
  TEZGAH_ADI, tezgâhSatırı, tezgâhKodu,
} from "../ortak.js";
import { sıraÇal, sus } from "../ses.js";
import { tasfiye } from "../nazariyat.js";
import { çeşniHesabı, tezgâhHesabı, çeşniAdı } from "./hesap.js";
import {
  çalanıBoya, makamKur, adresYaz, makamSüzgeci, aileBaşı, çeşniParçaları, seyirDüğmeleri, künyeÇiz, kutuÇiz, güçlüSeçici,
  eşleşmeYazısı, klavyeSar, kulakSar, sürükle, enYakını, makamBağı,
} from "./parca.js";

const DAR = matchMedia("(max-width: 700px)");
const ANA_PERDELER = [-22, -13, -5, 0, 9, 17, 22, 31, 40, 48, 53, 62, 75];
const SEYREK = new Set([-22, 0, 22, 31, 53, 75]);

let genişlik = null;
function genelAralık(naz) {
  if (genişlik) return genişlik;
  let min = Infinity, max = -Infinity;
  for (const isim of naz.makamSırası()) {
    try { const b = makamBilgi(naz, isim); min = Math.min(min, b.yedenK ?? b.durakK, b.durakK); max = Math.max(max, ...b.komalar); } catch { }
  }
  return (genişlik = [min - 3, max + 3]);
}

const yer = (k, öz = {}) => ({ ...öz, style: `--k:${k};` + (öz.style ?? "") });
const eksen = (sınıf, kay, ...ç) => el("div", { sınıf: "cv-eksen " + sınıf, style: `--kay:${kay}` }, ç);

function cetvelBaşı(naz, yafta) {
  const ad = el("div", { sınıf: "cv-yafta" }, yafta);
  const alan = el("div", { sınıf: "cv-eksen cv-derece", style: "--kay:0" });
  const imleç = el("span", { sınıf: "cv-imleç", "aria-hidden": "true" });
  const öğe = el("div", { sınıf: "cv-baş" }, ad, alan);
  let göreli = false;
  return {
    öğe, ad,
    kur(min, max, duraktan = false) {
      göreli = duraktan;
      const çizgiler = [];
      for (let k = Math.ceil(min); k <= max; k++) {
        const ana = göreli ? k % 53 === 0 : k % 53 === 0, orta = göreli ? k % 10 === 0 : ANA_PERDELER.includes(k);
        çizgiler.push(el("i", yer(k, { sınıf: ana ? "ana" : orta ? "orta" : "" })));
        if (göreli ? k % 10 === 0 || k === 53 : ANA_PERDELER.includes(k))
          çizgiler.push(el("span", yer(k, { sınıf: "cv-derece-ad" + (göreli ? (k === 50 ? " gizli" : "") : SEYREK.has(k) ? "" : " seyrek") }), göreli ? String(k) : komaAdı(naz, k)));
      }
      alan.replaceChildren(...çizgiler, imleç);
    },
    göster(k, durakK = 0) {
      imleç.classList.toggle("var", k != null);
      if (k == null) return;
      imleç.style.setProperty("--k", göreli ? k - durakK : k);
      imleç.textContent = komaAdı(naz, k);
    },
  };
}

function diziÇubuğu(naz, b, { büyük: iri = false } = {}) {
  const ilk = b.komalar[0], son = b.komalar[b.komalar.length - 1];
  const ç = [el("span", yer(ilk, { sınıf: "cv-hat", style: `--son:${son}` }))];
  const perdeler = [...new Set([...b.komalar])];
  if (iri && b.yedenK != null) perdeler.unshift(b.yedenK);
  perdeler.forEach((k, i) => {
    const r = i === 0 && iri && b.yedenK != null ? "yeden" : rol(b, k), ad = komaAdı(naz, k);
    ç.push(iri
      ? el("button", yer(k, { sınıf: "cv-perde " + r + (i % 2 ? " alçak" : ""), "data-koma": k, title: ad + ": çal", onclick: e => { e.stopPropagation(); notaÇal(k); } }), el("i"), el("span", {}, ad))
      : el("i", yer(k, { sınıf: "cv-im " + r, "data-koma": k })));
    if (iri && i) {
      const önce = perdeler[i - 1];
      ç.push(el("small", yer((önce + k) / 2, { sınıf: "cv-fark" }), k - önce));
    }
  });
  return ç;
}

function ayraçlar(parçalar) {
  return parçalar.map(p => el("a", yer(p.baş, { sınıf: "cv-ayraç " + (p.alan === "alt" ? "alt" : "üst"), style: `--son:${p.son};--kat:${p.kat}`, href: p.adres, title: p.izah, onclick: e => e.stopPropagation() }), el("span", {}, p.ad)));
}

export const rehber = {
  aç(kap, naz, arg) {
    let yalnızİğneli = makamKur(naz, arg);
    let açık = yalnızİğneli ? null : seçiliMakam();
    let hiza = localStorage.getItem("makamlab.cetvelHiza") ?? (DAR.matches ? "durak" : "perde");
    const süzgeç = makamSüzgeci(() => çiz());
    const kıyasDüğme = el("button", { onclick: () => { yalnızİğneli = !yalnızİğneli; if (yalnızİğneli) açık = null; çiz(); } });
    const hizaKutu = el("div", { sınıf: "t-ikili", role: "group", "aria-label": "Hizalama" });
    const baş = cetvelBaşı(naz, "Perde");
    const liste = el("div", { sınıf: "cv-liste" });
    const kök = el("div", { sınıf: "cv cv-rehber" }, el("div", { sınıf: "cv-araç" }, süzgeç.ara, süzgeç.sıra, hizaKutu, kıyasDüğme), baş.öğe, liste);
    kap.append(kök);
    const varOlan = i => naz.dizi.some(r => r.isim === i);

    function git(isim) { yalnızİğneli = false; süzgeç.ara.value = ""; aç_(isim); }
    function aç_(isim) {
      açık = açık === isim ? null : isim;
      if (açık) makamSeç(açık);
      çiz();
      if (açık) requestAnimationFrame(() => {
        const s = liste.querySelector(".cv-satır.açık"); if (!s) return;
        const üst = s.getBoundingClientRect().top - baş.öğe.getBoundingClientRect().bottom;
        if (üst < 0 || üst > innerHeight * .55) window.scrollBy({ top: üst - 8, behavior: "smooth" });
      });
    }
    function satır(isim, iğneli) {
      const b = makamBilgi(naz, isim), kay = hiza === "durak" ? b.durakK : 0, bu = isim === açık;
      const parçalar = bu ? çeşniParçaları(naz, isim) : [];
      return el("div", { sınıf: "cv-satır" + (bu ? " açık" : ""), "data-makam": isim },
        el("div", { sınıf: "cv-kol" },
          el("button", { sınıf: "cv-iğne", "aria-pressed": String(iğneli), title: iğneli ? "Kıyastan çıkar" : "Kıyasa ekle", "aria-label": `${isim}: ${iğneli ? "kıyastan çıkar" : "kıyasa ekle"}`,
            onclick: () => { const l = kıyasOku(); kıyasYaz(iğneli ? l.filter(x => x !== isim) : [...l, isim]); çiz(); } }),
          el("button", { sınıf: "cv-ad", "aria-expanded": String(bu), onclick: () => aç_(isim) }, isim)),
        el("div", { sınıf: "cv-gövde", onclick: bu ? null : () => aç_(isim) },
          bu ? eksen("cv-ayraçlar", kay, ayraçlar(parçalar)) : null,
          eksen(bu ? "cv-iri" : "cv-ince", kay, diziÇubuğu(naz, b, { büyük: bu }))),
        bu ? el("div", { sınıf: "cv-ayrıntı" },
          seyirDüğmeleri(naz, b, el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent(isim) }, "Klavyede çal")), künyeÇiz(naz, isim, git)) : null);
    }
    function çiz() {
      const [min, max] = hiza === "durak" ? [-11, 56] : genelAralık(naz);
      kök.style.setProperty("--min", min); kök.style.setProperty("--boy", max - min);
      kök.dataset.hiza = hiza;
      baş.kur(min, max, hiza === "durak");
      baş.ad.textContent = hiza === "durak" ? "Koma" : "Perde";
      hizaKutu.replaceChildren(el("span", {}, "Hizala"), ...[["perde", "Perdeye"], ["durak", "Durağa"]].map(([k, a]) =>
        el("button", { sınıf: hiza === k ? "seçili" : "", "aria-pressed": String(hiza === k), onclick: () => { hiza = k; localStorage.setItem("makamlab.cetvelHiza", k); çiz(); } }, a)));
      const iğneliler = kıyasOku().filter(varOlan), küme = new Set(iğneliler);
      kıyasDüğme.textContent = yalnızİğneli ? "Bütün makamlar" : `Kıyasla (${iğneliler.length})`;
      kıyasDüğme.classList.toggle("birincil", yalnızİğneli);
      const öbekler = yalnızİğneli ? [[null, iğneliler]] : süzgeç.öbekler(naz);
      liste.replaceChildren(...öbekler.flatMap(([aile, l]) => [aile ? el("h3", { sınıf: "cv-aile" }, aileBaşı(aile)) : null, ...l.map(i => satır(i, küme.has(i)))]).filter(Boolean));
      if (!liste.children.length) liste.append(el("p", { sınıf: "ipucu" }, yalnızİğneli ? "Kıyas için makam adının solundaki kutuyu işaretleyin." : "Eşleşen makam yok."));
      adresYaz("rehber", yalnızİğneli ? "karşılaştır:" + iğneliler.join(",") : açık ?? seçiliMakam());
    }
    const dinleme = çalanıBoya(liste, n => baş.göster(n?.koma ?? null, açık ? makamBilgi(naz, açık).durakK : 0));
    çiz();
    return { kapat: dinleme };
  },
};

export const klavye = {
  aç(kap, naz, arg) {
    let b = null, baş = null;
    const kök = el("div", { sınıf: "cv cv-klavye" });
    const sar = klavyeSar(naz, arg, {
      kurulunca(bilgi, ad) {
        b = bilgi;
        baş.ad.textContent = ad;
        const dar = sar.ızgara.classList.contains("dar");
        const satırlar = dar ? [...sar.ızgara.querySelectorAll(".blok")] : [...sar.ızgara.querySelectorAll(".tuş-satırı")];
        const komalar = kap_ => [...kap_.querySelectorAll(".tuş")].filter(t => t.dataset.koma !== "").map(t => Number(t.dataset.koma));
        const kayma = Math.max(...[...sar.ızgara.querySelectorAll(".tuş-satırı.ana .tuş")].filter(t => t.dataset.koma !== "").map(t => Number(t.dataset.koma)));
        const anaK = komalar(dar ? sar.ızgara : sar.ızgara.querySelector(".tuş-satırı.ana"));
        const min = Math.min(...anaK), max = kayma + 9;
        kök.style.setProperty("--min", min - .5); kök.style.setProperty("--boy", max - min + 1);
        baş.kur(min, max);
        for (const s of satırlar) {
          const ana = [...s.querySelectorAll(dar ? ".ana .tuş" : ".tuş")].filter(t => t.dataset.koma !== "");
          const kd = dar ? 0 : s.classList.contains("tiz") ? b.cevrim : s.classList.contains("pes") ? -b.cevrim : 0;
          if (dar) {
            const kl = ana.map(t => Number(t.dataset.koma)), alt = Math.min(...kl), üst = Math.max(...kl) + 9;
            s.style.setProperty("--min", alt - .5); s.style.setProperty("--boy", üst - alt + 1);
          }
          const araMı = !dar && s.classList.contains("ara");
          ana.forEach((t, i) => {
            const k = Number(t.dataset.koma) - kd, sonraki = ana[i + 1] ? Number(ana[i + 1].dataset.koma) - kd : k + 9;
            t.style.setProperty("--k", k);
            t.style.setProperty("--en", araMı ? 4 : sonraki - k);
          });
          if (dar) s.querySelectorAll(".ara .tuş").forEach(t => { t.style.setProperty("--k", t.dataset.koma); t.style.setProperty("--en", 4); });
        }
      },
      basılınca: k => {
        const min = Number(kök.style.getPropertyValue("--min")), boy = Number(kök.style.getPropertyValue("--boy"));
        let y = k; while (y > min + boy) y -= b.cevrim; while (y < min) y += b.cevrim;
        baş.göster(k); baş.öğe.querySelector(".cv-imleç").style.setProperty("--k", y);
      },
    });
    baş = cetvelBaşı(sar.naz, "");
    kök.append(sar.araç, el("div", { sınıf: "cv-tuşluk" }, baş.öğe, sar.ızgara), el("div", { sınıf: "cv-dip" }, sar.şimdi, sar.lejant), sar.yardım);
    kap.append(kök);
    sar.başlat();
    return { kapat: sar.kapat };
  },
};

export const kulak = {
  aç(kap, naz, arg) {
    const kök = el("div", { sınıf: "cv cv-kulak" });
    const baş = cetvelBaşı(naz, "Koma");
    const satırlar = el("div", { sınıf: "cv-liste" });
    const levha = el("section", { sınıf: "cv-levha", "aria-label": "Cevap cetveli" }, baş.öğe, satırlar);
    let denenen = [];
    const aralık = (min, max) => { kök.style.setProperty("--min", min); kök.style.setProperty("--boy", max - min); baş.kur(min, max, true); };
    const makamSatırı = (isim, doğru, asıl) => {
      const b = makamBilgi(naz, isim), var_ = asıl && new Set(asıl.komalar.map(k => k - asıl.durakK));
      const çubuk = diziÇubuğu(naz, b);
      if (var_) çubuk.forEach(x => { if (x.dataset.koma && !var_.has(Number(x.dataset.koma) - b.durakK)) x.classList.add("ayrık"); });
      return el("div", { sınıf: "cv-satır " + (doğru ? "doğru" : "yanlış") }, el("div", { sınıf: "cv-kol" }, el("span", { sınıf: "cv-ad" }, isim)),
        el("div", { sınıf: "cv-gövde" }, eksen("cv-ince", b.durakK, çubuk)));
    };
    const aralıkSatırı = (k, doğru) => el("div", { sınıf: "cv-satır " + (doğru ? "doğru" : "yanlış") }, el("div", { sınıf: "cv-kol" }, el("span", { sınıf: "cv-ad" }, k + " koma")),
      el("div", { sınıf: "cv-gövde" }, eksen("cv-ince", 0, el("span", yer(0, { sınıf: "cv-hat", style: `--son:${k}` })), el("i", yer(0, { sınıf: "cv-im durak" })), el("i", yer(k, { sınıf: "cv-im" })))));
    const sar = kulakSar(naz, arg, o => {
      if (o.tür === "aralık") aralık(-1, 14); else aralık(-11, 56);
      if (o.hâl !== "cevap") {
        denenen = [];
        satırlar.replaceChildren(el("p", { sınıf: "ipucu" }, o.hâl === "soru" ? "Cevabınız burada cetvele konacak." : "Soruyu dinleyip seçin; yanıldığınız yeri cetvelde göreceksiniz."));
        return;
      }
      denenen.push(o.seçilen);
      const makam = o.tür === "makam", asıl = makam && o.doğru ? makamBilgi(naz, o.soru) : null;
      const sıra = o.doğru ? [...denenen.slice(0, -1), o.seçilen] : denenen;
      satırlar.replaceChildren(...sıra.map(x => {
        const doğru = o.doğru && x === o.seçilen;
        return makam ? makamSatırı(x, doğru, doğru ? null : asıl) : aralıkSatırı(x, doğru);
      }), el("p", { sınıf: "ipucu" }, !o.doğru ? "Bu değil. Bir daha dinleyin." : denenen.length < 2 ? "İlk seferde bildiniz."
        : makam ? "Kırmızı işaretler, seçtiğiniz makamın çalandan ayrıldığı perdelerdir." : "Aralıkların boyunu cetvelde kıyaslayın."));
    });
    kök.append(el("div", { sınıf: "cv-sınav" }, sar.sekmeler, sar.içerik), levha);
    kap.append(kök);
    return { kapat: sar.kapat };
  },
};

export const tezgah = {
  aç(kap, naz, arg) {
    const hesap = tezgâhHesabı(naz, arg);
    const baş = cetvelBaşı(naz, "Tezgâh");
    const masa = el("div", { sınıf: "cv-masa" }), kutular = el("div", { sınıf: "cv-kutular" }), netice = el("div", { sınıf: "cv-netice", "aria-live": "polite" });
    const kök = el("div", { sınıf: "cv cv-tezgâh" },
      el("p", { sınıf: "ipucu" }, "Tutamakları cetvelde kaydırın yahut kutulardan seçin. Seçilen kilitlenir, en çok üç kilit; kalanı kendiliğinden gelir."),
      kutular, baş.öğe, masa, netice);
    kap.append(kök);
    let min = -25, max = 88, naz_ = naz;

    function çiz() {
      const s = hesap.çözümle(), tam = hesap.bütün(s);
      const orta = [s.D, s.O, s.T].filter(k => k != null);
      if (DAR.matches && orta.length) { min = Math.min(...orta) - 14; max = min + 81; } else { min = -25; max = 109; }
      kök.style.setProperty("--min", min); kök.style.setProperty("--boy", max - min);
      baş.kur(min, max);
      kutular.replaceChildren(...["D", "O", "T", "A", "Ü"].map(k => kutuÇiz(hesap, k, s, çiz)), güçlüSeçici(hesap, çiz));
      const alan = eksen("cv-tutamaklar", 0);
      if (s.D != null && s.T != null) alan.append(el("span", yer(s.D, { sınıf: "cv-hat", style: `--son:${s.T}` })));
      for (const [k, ad, r] of [["D", "Durak", "durak"], ["O", "Orta", "orta"], ["T", "Tiz", "tiz"]]) {
        const v = s[k]; if (v == null) continue;
        const seçenek = hesap.seçenekler(k);
        const t = el("button", yer(v, { sınıf: `cv-tutamak ${r}` + (hesap.kilitli(k) ? " kilitli" : ""), role: "slider", "aria-label": ad, "aria-valuenow": v, "aria-valuetext": hesap.ad(v), "aria-valuemin": seçenek[0], "aria-valuemax": seçenek[seçenek.length - 1] }), el("i"), el("span", {}, hesap.ad(v)));
        t.addEventListener("keydown", e => {
          const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
          e.preventDefault();
          const y = seçenek[seçenek.indexOf(v) + d]; if (y == null) return;
          hesap.seç(k, y); çiz(); masa.querySelector(".cv-tutamak." + r)?.focus();
        });
        sürükle(t, (e, bitti) => {
          const kutu = alan.getBoundingClientRect();
          const y = enYakını(min + (e.clientX - kutu.left) / kutu.width * (max - min), seçenek);
          t.style.setProperty("--k", y); t.lastChild.textContent = hesap.ad(y); baş.göster(y);
          if (bitti) { baş.göster(null); if (y !== v) { hesap.seç(k, y); çiz(); notaÇal(y, .5); } }
        });
        alan.append(t);
      }
      const kol = s.A && s.Ü && s.D != null && s.O != null ? [[s.A, s.D, s.O, "alt"], [s.Ü, s.O, null, "üst"]] : [];
      let b = null;
      netice.replaceChildren();
      if (tam.durak && tam.alt && tam.üst) {
        const kod = tezgâhKodu(tam), satır = tezgâhSatırı(naz, kod);
        localStorage.setItem("makamlab.tezgah", kod);
        adresYaz("tezgah", kod);
        if (satır) { naz_ = naz.özel(satır); b = makamBilgi(naz_, TEZGAH_ADI); }
        if (b) {
          const son = b.komalar[b.komalar.length - 1], e = eşleşmeYazısı(naz, b), toplam = son - b.durakK;
          netice.append(e.öğe, seyirDüğmeleri(naz_, b, el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent("tezgâh:" + kod) }, "Klavyede çal")),
            toplam !== 53 ? el("p", { sınıf: "ipucu" }, `Dizi ${toplam} koma tutuyor; tam sekizli 53 komadır.`) : "",
            el("h3", { sınıf: "cv-aile" }, "Yanına konan makamlar"),
            el("div", { sınıf: "cv-liste" }, e.komşu.map(o => el("div", { sınıf: "cv-satır" }, el("div", { sınıf: "cv-kol" }, el("span", { sınıf: "cv-ad" }, makamBağı(o.isim))),
              el("div", { sınıf: "cv-gövde" }, eksen("cv-ince", o.durakK - b.durakK, diziÇubuğu(naz, o)))))));
        }
      } else netice.append(el("p", { sınıf: "ipucu" }, "Boş kutuları seçin; makamınız burada belirecek."));
      const üstSon = b ? b.komalar[b.komalar.length - 1] : s.T;
      masa.replaceChildren(
        satırla("", eksen("cv-ayraçlar", 0, kol.map(([ç, a, z, t]) => el("span", yer(a, { sınıf: "cv-ayraç " + t, style: `--son:${z ?? üstSon};--kat:0` }), el("span", {}, çeşniAdı(ç)))))),
        satırla("", alan), b ? satırla("Dizi", eksen("cv-iri", 0, diziÇubuğu(naz_, b, { büyük: true }))) : "");
    }
    const satırla = (ad, ...x) => el("div", { sınıf: "cv-satır düz" }, el("div", { sınıf: "cv-kol" }, ad), el("div", { sınıf: "cv-gövde" }, x));
    const dinleme = çalanıBoya(kök, n => baş.göster(n?.koma ?? null));
    DAR.addEventListener("change", çiz);
    çiz();
    return { kapat() { dinleme(); DAR.removeEventListener("change", çiz); } };
  },
};

export const cesni = {
  aç(kap, naz, arg) {
    const h = çeşniHesabı(naz);
    const kG = isim => { try { return naz.mutlakKoma(naz.isimdenPerdeye(isim)); } catch { return null; } };
    const [aİsim, aDurak] = String(arg || "").split(":");
    let seçili = h.bul(aİsim || localStorage.getItem("makamlab.cesni") || "") ?? h.bul("rast,4") ?? h.çeşniler[0];
    let durakK = kG(aDurak || localStorage.getItem("makamlab.cesniDurak") || "") ?? kG("dügâh") ?? h.perdeler[0][0];
    const ara = el("input", { type: "search", placeholder: "Çeşni ara…", "aria-label": "Çeşni ara", sınıf: "arama" });
    const durakSeç = el("select", { "aria-label": "Durak" }, h.perdeler.map(([k, a]) => el("option", { value: String(k) }, a)));
    const baş = cetvelBaşı(naz, "Çeşni");
    const sol = el("section", {}), sağ = el("section", {});
    const üst = el("div", { sınıf: "cv-seçili" }), liste = el("div", { sınıf: "cv-liste" }), makamlar = el("div", { sınıf: "cv-liste cv-makamlar" });
    const kök = el("div", { sınıf: "cv cv-çeşni" }, el("div", { sınıf: "cv-araç" }, el("label", {}, "Durak ", durakSeç), ara), baş.öğe, üst, el("div", { sınıf: "cv-iki" }, sol, sağ));
    sol.append(el("h3", { sınıf: "cv-aile" }, "Çeşniler"), liste);
    sağ.append(el("h3", { sınıf: "cv-aile" }, "Kullanan makamlar"), makamlar);
    kap.append(kök);
    const uçlar = h.perdeler.map(x => x[0]);

    const çubuk = (ç, d) => {
      const ks = h.komalar(ç, d);
      return [el("span", yer(ks[0], { sınıf: "cv-ayraç alt", style: `--son:${ks[ks.length - 1]};--kat:0` })), ...ks.map((k, i) => el("i", yer(k, { sınıf: "cv-im" + (i ? "" : " durak"), "data-koma": k })))];
    };
    const satır = (ad, seçik, tık, içi) => el("div", { sınıf: "cv-satır" + (seçik ? " seçik" : "") }, el("div", { sınıf: "cv-kol" }, ad), el("div", { sınıf: "cv-gövde", onclick: tık }, içi));

    function çiz() {
      localStorage.setItem("makamlab.cesni", seçili.isim);
      const d = naz.komadanIsme.get(durakK), dAd = d ? String(d).trim() : "";
      if (dAd) localStorage.setItem("makamlab.cesniDurak", dAd);
      adresYaz("cesni", seçili.isim + ":" + dAd);
      durakSeç.value = String(durakK);
      const [gMin, gMax] = genelAralık(naz);
      const min = DAR.matches ? durakK - 12 : gMin, max = DAR.matches ? durakK + 50 : Math.max(gMax, 88);
      kök.style.setProperty("--min", min); kök.style.setProperty("--boy", max - min);
      baş.kur(min, max);
      sol.style.setProperty("--min", durakK - 3); sol.style.setProperty("--boy", 37);
      sağ.style.setProperty("--min", DAR.matches ? min : gMin); sağ.style.setProperty("--boy", DAR.matches ? max - min : gMax - gMin);
      const ks = h.komalar(seçili, durakK), öbekler = h.kullanımlar(seçili), boylar = h.kardeşler(seçili), ikiz = h.ikizler(seçili);
      const çal = l => () => sıraÇal(h.notalar(l));
      const alan = eksen("cv-iri cv-kayar", 0);
      const ayraç = el("button", yer(durakK, { sınıf: "cv-ayraç alt tut", style: `--son:${ks[ks.length - 1]};--kat:0`, title: "Kaydırıp başka perdeye oturtun", "aria-label": "Durağı kaydır" }), el("span", {}, seçili.ad));
      ayraç.addEventListener("keydown", e => {
        const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!y) return;
        e.preventDefault(); const k = uçlar[uçlar.indexOf(durakK) + y];
        if (k != null) { durakK = k; çiz(); üst.querySelector(".cv-ayraç.tut")?.focus(); }
      });
      let tutuş = null;
      ayraç.addEventListener("pointerdown", e => { tutuş = e.clientX; });
      sürükle(ayraç, (e, bitti) => {
        const y = enYakını(durakK + (e.clientX - tutuş) / alan.getBoundingClientRect().width * (max - min), uçlar);
        alan.style.setProperty("--kay", durakK - y); baş.göster(y);
        if (bitti) { baş.göster(null); alan.style.setProperty("--kay", 0); if (y !== durakK) { durakK = y; çiz(); sıraÇal(h.notalar(h.komalar(seçili, durakK))); } }
      });
      alan.append(ayraç, ...ks.map((k, i) => el("button", yer(k, { sınıf: "cv-perde" + (i ? "" : " durak") + (i % 2 ? " alçak" : ""), "data-koma": k, onclick: () => notaÇal(k) }), el("i"), el("span", {}, komaAdı(naz, k)))),
        ...seçili.adımlar.map((x, i) => el("small", yer(ks[i] + x / 2, { sınıf: "cv-fark", title: ARALIK_ADI[seçili.şifre[i].toLowerCase()] }), `${aralıkHarfi(seçili.şifre[i].toLowerCase())} ${x}`)));
      üst.replaceChildren(el("div", { sınıf: "cv-satır açık" },
        el("div", { sınıf: "cv-kol cv-kol-dik" }, el("h2", {}, seçili.ad),
          boylar.length > 1 ? el("div", { sınıf: "t-ikili", role: "group", "aria-label": "Boy" }, boylar.map(ç => el("button", { sınıf: ç === seçili ? "seçili" : "", "aria-pressed": String(ç === seçili), onclick: () => { seçili = ç; çiz(); } }, { 4: "Dörtlü", 5: "Beşli" }[ç.adımlar.length + 1] ?? ç.ad))) : null),
        el("div", { sınıf: "cv-gövde" }, alan),
        el("div", { sınıf: "cv-ayrıntı" }, el("div", { sınıf: "düğmeler" },
          el("button", { sınıf: "birincil", onclick: çal([...ks, ...ks.slice(0, -1).reverse()]) }, "▶ Çık ve in"), el("button", { onclick: çal(ks) }, "Çık"), el("button", { onclick: çal([...ks].reverse()) }, "İn"), el("button", { onclick: sus, "aria-label": "Sus" }, "■"),
          el("span", { sınıf: "ipucu" }, `${ks.length} perde, ${h.boy(seçili)} koma`),
          ikiz.length ? el("span", { sınıf: "ipucu" }, "Aynı aralıklı: ", ikiz.map(ç => el("button", { sınıf: "metin-düğme", onclick: () => { seçili = ç; çiz(); } }, ç.ad))) : null))));
      const süz = tasfiye(ara.value);
      liste.replaceChildren(...h.çeşniler.filter(ç => !süz || tasfiye(ç.ad).includes(süz)).map(ham => {
        const ç = h.kardeşler(ham).find(x => x.adımlar.length === seçili.adımlar.length) ?? ham, seç = () => { seçili = ç; çiz(); window.scrollTo({ top: 0, behavior: "smooth" }); };
        return satır(el("button", { sınıf: "cv-ad", onclick: seç }, ham.ad.replace(/ \S+$/, "")), ç.kök === seçili.kök, seç, eksen("cv-ince", 0, çubuk(ç, durakK)));
      }));
      const sıralı = [...öbekler.filter(ö => ö.koma === durakK), ...öbekler.filter(ö => ö.koma !== durakK)];
      makamlar.replaceChildren(...sıralı.flatMap(ö => [
        el("h4", {}, ö.koma === durakK ? komaAdı(naz, ö.koma) + " üzerinde, seçili durak" : el("button", { sınıf: "metin-düğme", onclick: () => { durakK = ö.koma; çiz(); } }, komaAdı(naz, ö.koma) + " üzerinde")),
        ...ö.makamlar.map(([m]) => {
          const b = makamBilgi(naz, m), son = h.komalar(seçili, ö.koma).pop();
          return satır(el("span", { sınıf: "cv-ad" }, makamBağı(m)), false, () => { location.hash = "#/rehber/" + encodeURIComponent(m); },
            eksen("cv-ince", DAR.matches ? ö.koma - durakK : 0, el("span", yer(ö.koma, { sınıf: "cv-ayraç alt", style: `--son:${son};--kat:0` })), diziÇubuğu(naz, b)));
        })]));
      if (!sıralı.length) makamlar.append(el("p", { sınıf: "ipucu" }, "Bu çeşniyi kullanan makam yok."));
      else if (sıralı[0].koma !== durakK) makamlar.prepend(el("p", { sınıf: "ipucu" }, `${komaAdı(naz, durakK)} üzerinde kullanan makam yok; başka perdelerde:`));
    }
    durakSeç.addEventListener("change", () => { durakK = Number(durakSeç.value); çiz(); });
    ara.addEventListener("input", çiz);
    DAR.addEventListener("change", çiz);
    const dinleme = çalanıBoya(üst, n => baş.göster(n?.koma ?? null));
    çiz();
    return { kapat() { dinleme(); DAR.removeEventListener("change", çiz); } };
  },
};
