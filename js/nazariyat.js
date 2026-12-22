export const MAKAM_ONCELIK = ["Saba", "Uşşak", "Rast", "Segah", "Hicaz"];
export const AILE_ONCELIK = [...MAKAM_ONCELIK, "Hüseyni", "Kürdi", "Sultaniyegah"];
export const HAZIRLANAN = ["Acem", "Arazbar", "Bayatiaraban", "Dilkeside", "Dügah", "Ferahnak", "Hisar", "Maye", "Revnaknüma", "Şehnaz", "Şevkefza", "Zinciran"];
export const MESHUR_PERDELER = ["acem", "kürdi", "hicaz", "hisar", "zirgüle", "çargah", "segâh", "buselik",
  "evic", "neva", "hüseyni", "dügâh", "rast", "gerdaniye", "şehnaz", "mahur"];
const TR_ALFABE = "abcçdefgğhıijklmnoöprsştuüvyzqwx";
const ÇEŞNİ_TÜRÜ = { "3": "üçlüsü", "4": "dörtlüsü", "5": "beşlisi" };
const FITRI = ["sol", "la", "si", "do", "re", "mi", "fa"];
const YARIM = [["si", "mi"], ["do", "fa"]];
export const KOMA = { b: 4, s: 5, m: 6, k: 8, t: 9, a: 12, "!": 0, "%": 1, "&": 2, "/": 3, "(": 7, ")": 10, "=": 11, "*": 13 };
const KOMA_DEGER = { sol: 0, la: 9, si: 18, do: 22, re: 31, mi: 40, fa: 44 };

const TEBDIL = { "â": "a", "î": "i", "û": "u", "ı": "i", "ü": "u", "ö": "o", "ş": "s", "ğ": "g", "ç": "c" };

export function tasfiye(ibare) {
  if (!ibare) return "";
  return [...String(ibare).toLowerCase()].map(h => TEBDIL[h] ?? h).join("").trim().replaceAll(" ", "");
}

export function trAnahtar(ibare) {
  return [...String(ibare).toLowerCase()].map(h => {
    const i = TR_ALFABE.indexOf(h);
    return i >= 0 ? i : TR_ALFABE.length;
  });
}

function listeKiyas(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

export function trSirala(isimler) {
  return [...isimler].sort((a, b) => listeKiyas(trAnahtar(a), trAnahtar(b)));
}

export function trBuyukBas(ibare) {
  ibare = String(ibare).trim();
  if (!ibare) return ibare;
  const bas = { i: "İ", "ı": "I" }[ibare[0]] ?? ibare[0].toUpperCase();
  return bas + ibare.slice(1);
}

export function bulunmaEki(ad) {
  ad = String(ad).trim();
  let ince = null;
  for (const h of [...ad.toLowerCase()].reverse()) {
    if ("aıouâû".includes(h)) { ince = false; break; }
    if ("eiöüî".includes(h)) { ince = true; break; }
  }
  const sert = ad.length > 0 && "fstkçşhp".includes(ad.slice(-1).toLowerCase());
  return "'" + (sert ? "t" : "d") + (ince ? "e" : "a");
}

function bos(h) {
  return h == null || ["", "nan"].includes(String(h).trim().toLowerCase());
}

export function çeşniYazısı(hücre, dereceAdı = null) {
  if (bos(hücre)) return "—";
  const parçalar = [];
  for (let parça of String(hücre).split("+")) {
    parça = parça.trim();
    if (!parça) continue;
    const [ad, ...dm] = parça.split("@");
    const demir = dm.join("@").trim();
    const [isim, ...by] = ad.split(",");
    const boy = by.join(",").trim();
    let metin = trBuyukBas(isim);
    if (boy) metin += " " + (ÇEŞNİ_TÜRÜ[boy] ?? boy + "'li");
    if (demir) {
      const yer = dereceAdı && /^\d+$/.test(demir) ? dereceAdı(parseInt(demir)) : null;
      metin += yer ? ` (${yer}${bulunmaEki(yer)})` : ` (${demir}. derecede)`;
    }
    parçalar.push(metin);
  }
  return parçalar.join(" + ") || "—";
}

export function tabloOku(metin) {
  const satırlar = metin.replace(/^﻿/, "").split(/\r?\n/).filter(s => s.trim());
  const başlık = satırlar[0].split(":").map(s => s.trim());
  return satırlar.slice(1).map(s => {
    const h = s.split(":");
    const r = {};
    başlık.forEach((b, i) => { const d = (h[i] ?? "").trim(); r[b] = d === "" ? null : d; });
    return r;
  });
}

export function perdeMidi(k) {
  return 55 + k * 12 / 53;
}

export class Nazariyat {
  constructor({ perde, çeşni, dizi }) {
    this.perde = tabloOku(perde);
    this.çeşni = tabloOku(çeşni);
    const satırlar = tabloOku(dizi);
    this.dizi = satırlar.filter(r => !HAZIRLANAN.includes(r.isim));
    this.hazırlanan = satırlar.filter(r => HAZIRLANAN.includes(r.isim)).map(r => r.isim);
    this.komadanIsme = new Map();
    for (const r of this.perde) {
      try {
        const k = this.mutlakKoma(r.perde);
        if (!this.komadanIsme.has(k)) this.komadanIsme.set(k, r.isim);
      } catch { }
    }
    this._makam = new Map();
    this._aileler = null;
    this._çeşni = new Map();
  }

  mutlakKoma(perde) {
    const [esas, koma, oktav] = String(perde).split(",");
    const d = KOMA_DEGER[esas.trim().toLowerCase()];
    if (d === undefined) throw new Error("perde: " + perde);
    return d + parseInt(koma) + parseInt(oktav) * 53;
  }

  midi(perde) {
    return perdeMidi(this.mutlakKoma(perde));
  }

  perdedenIsme(perde) {
    const r = this.perde.find(r => r.perde === perde);
    if (r) return r.isim;
    let ad;
    try { ad = this.komadanIsme.get(this.mutlakKoma(perde)); } catch { }
    if (ad != null) return ad;
    throw new Error("Perde bulunamadı: " + perde);
  }

  ad(perde) {
    try { return this.perdedenIsme(perde); } catch { return perde; }
  }

  isimdenPerdeye(isim) {
    const t = tasfiye(isim);
    const r = this.perde.find(r => tasfiye(r.isim) === t);
    if (r) return r.perde;
    throw new Error("İsim bulunamadı: " + isim);
  }

  komaEkle(perde, ek) {
    if (ek === 0) return perde;
    const [esas, ks, os] = perde.split(",");
    const koma = parseInt(ks), oktav = parseInt(os);
    const i = FITRI.indexOf(esas);
    const tam = YARIM[ek > 0 ? 0 : 1].includes(esas) ? 4 : 9;
    let yEsas, yOktav, yKoma;
    if (ek + koma >= tam / 2) {
      if (i === 6) { yEsas = FITRI[0]; yOktav = oktav + 1; }
      else { yEsas = FITRI[i + 1]; yOktav = oktav; }
      yKoma = ek + koma - tam;
    } else if (ek + koma >= tam / -2) {
      yOktav = oktav; yEsas = esas; yKoma = ek + koma;
    } else {
      if (i === 0) { yEsas = FITRI[6]; yOktav = oktav - 1; }
      else { yEsas = FITRI[i - 1]; yOktav = oktav; }
      yKoma = ek + koma + tam;
    }
    const yTam = YARIM[ek > 0 ? 0 : 1].includes(yEsas) ? 4 : 9;
    if (yKoma > yTam / 2 || yKoma < yTam / -2) return this.komaEkle(`${yEsas},0,${yOktav}`, yKoma);
    return `${yEsas},${yKoma},${yOktav}`;
  }

  komaFark(p1, p2) {
    const [e1, k1, o1] = p1.split(","), [e2, k2, o2] = p2.split(",");
    const i1 = FITRI.indexOf(e1), i2 = FITRI.indexOf(e2);
    let fark = 0;
    if (i1 > i2) for (let i = i2; i < i1; i++) fark += YARIM[0].includes(FITRI[i]) ? 4 : 9;
    else if (i1 < i2) for (let i = i2; i > i1; i--) fark += YARIM[1].includes(FITRI[i]) ? -4 : -9;
    return 53 * (parseInt(o1) - parseInt(o2)) + fark + parseInt(k1) - parseInt(k2);
  }

  çeşniBul(isim) {
    const t = tasfiye(isim);
    const r = this.çeşni.find(r => tasfiye(r.isim) === t);
    if (!r) throw new Error("Çeşni bulunamadı: " + isim);
    return r["çeşni"];
  }

  çeşniÇöz(hücre) {
    const çözüm = [];
    if (bos(hücre)) return çözüm;
    for (let parça of String(hücre).split("+")) {
      parça = parça.trim();
      if (!parça) continue;
      const at = parça.lastIndexOf("@");
      if (at >= 0) çözüm.push([this.çeşniBul(parça.slice(0, at).trim()), parseInt(parça.slice(at + 1))]);
      else çözüm.push([this.çeşniBul(parça), 0]);
    }
    return çözüm;
  }

  adlıyaÇek(perde) {
    const k = this.mutlakKoma(perde);
    if (this.komadanIsme.has(k)) return perde;
    let en = null;
    for (const a of this.komadanIsme.keys()) {
      if (en === null || Math.abs(a - k) < Math.abs(en - k) || (Math.abs(a - k) === Math.abs(en - k) && a < en)) en = a;
    }
    return this.isimdenPerdeye(this.komadanIsme.get(en));
  }

  _sırala(liste) {
    const tekil = new Map();
    for (const p of liste) { const k = this.mutlakKoma(p); if (!tekil.has(k)) tekil.set(k, p); }
    return [...tekil.keys()].sort((a, b) => a - b).map(k => tekil.get(k));
  }

  aralıklardanPerdelere(durak, çeşniler, tiz = null) {
    let perdeler = [durak];
    let güçlü = null;
    for (const [şifre, demir] of çeşniler) {
      let perde = demir ? perdeler[demir - 1] : perdeler[perdeler.length - 1];
      for (const k of şifre) {
        perde = this.komaEkle(perde, KOMA[k.toLowerCase()]);
        perdeler.push(perde);
      }
      perdeler = this._sırala(perdeler);
      if (güçlü === null) güçlü = perdeler[perdeler.length - 1];
    }
    perdeler = this._sırala(perdeler.map(p => this.adlıyaÇek(p)));
    if (tiz !== null) {
      const sınır = this.mutlakKoma(tiz);
      perdeler = perdeler.filter(p => this.mutlakKoma(p) <= sınır);
      if (this.mutlakKoma(perdeler[perdeler.length - 1]) < sınır) perdeler.push(tiz);
    }
    return [güçlü, perdeler];
  }

  perdelerdenAralıklara(perdeler) {
    const sonuç = [];
    for (let i = 1; i < perdeler.length; i++) {
      const f = Math.abs(this.komaFark(perdeler[i], perdeler[i - 1]));
      sonuç.push(Object.keys(KOMA).find(k => KOMA[k] === f) ?? "?");
    }
    return sonuç.join("");
  }

  satır(isim) {
    const t = tasfiye(isim);
    const r = this.dizi.find(r => tasfiye(r.isim) === t);
    if (!r) throw new Error(isim + " makamı bulunamadı.");
    return r;
  }

  makam(isim) {
    if (this._makam.has(isim)) return this._makam.get(isim);
    const r = this.satır(isim);
    const çeşniler = [...this.çeşniÇöz(r.alt), ...this.çeşniÇöz(r["üst"])];
    const tiz = bos(r.tiz) ? null : this.isimdenPerdeye(r.tiz);
    const perdeler = this.aralıklardanPerdelere(this.isimdenPerdeye(r.durak), çeşniler, tiz)[1];
    const m = {
      isim: r.isim, perdeler, aralık: this.perdelerdenAralıklara(perdeler),
      durak: r.durak, yeden: r.yeden, güçlü: r["güçlü"], seyir: r.seyir, tiz: r.tiz,
      alt: r.alt, üst: r["üst"], aile: r.aile,
    };
    this._makam.set(isim, m);
    return m;
  }

  diziAyır(isim) {
    const r = this.satır(isim);
    const çeşniler = [...this.çeşniÇöz(r.alt), ...this.çeşniÇöz(r["üst"])];
    const durak = this.isimdenPerdeye(r.durak);
    const başlar = new Set(), ana = new Set([this.mutlakKoma(durak)]), alternatif = new Set();
    çeşniler.forEach(([şifre, demir], i) => {
      const önceki = this.aralıklardanPerdelere(durak, çeşniler.slice(0, i))[1];
      let perde = demir ? önceki[demir - 1] : önceki[önceki.length - 1];
      const baş = this.mutlakKoma(perde);
      const komalar = [];
      for (const k of şifre) {
        perde = this.komaEkle(perde, KOMA[k.toLowerCase()]);
        komalar.push(this.mutlakKoma(this.adlıyaÇek(perde)));
      }
      const hedef = başlar.has(baş) ? alternatif : ana;
      komalar.forEach(k => hedef.add(k));
      başlar.add(baş);
    });
    const perdeler = this.makam(isim).perdeler;
    const ayrık = perdeler.filter(p => { const k = this.mutlakKoma(p); return alternatif.has(k) && !ana.has(k); });
    return [perdeler.filter(p => !ayrık.includes(p)), ayrık];
  }

  araPerde(alt, üst, alternatif = []) {
    const k1 = this.mutlakKoma(alt), k2 = this.mutlakKoma(üst);
    if (alternatif.length) {
      for (const p of alternatif) {
        const k = this.mutlakKoma(p);
        const j = Math.floor((k1 - k) / 53) + 1;
        if (k + 53 * j < k2) return this.komaEkle(p, 53 * j);
      }
      return null;
    }
    if (k2 - k1 < 8) return null;
    const orta = (k1 + k2) / 2;
    const ün = a => { const i = MESHUR_PERDELER.indexOf(String(this.komadanIsme.get(a)).trim()); return i >= 0 ? i : MESHUR_PERDELER.length; };
    const anahtar = (a, kay) => [String(this.komadanIsme.get(a)).trim().match(/^(dik |nim )/) ? 1 : 0, Math.abs(a - orta - kay), ün(a)];
    for (const kay of [0, -53, 53, -106, 106]) {
      let en = null, enA = null;
      for (const a of this.komadanIsme.keys()) {
        if (!(k1 + kay < a && a < k2 + kay)) continue;
        const ak = anahtar(a, kay);
        if (en === null || listeKiyas(ak, enA) < 0) { en = a; enA = ak; }
      }
      if (en !== null) return this.komaEkle(this.isimdenPerdeye(this.komadanIsme.get(en)), -kay);
    }
    return null;
  }

  çeşniler(isim) {
    if (this._çeşni.has(isim)) return this._çeşni.get(isim);
    let r;
    try { r = this.satır(isim); } catch { return ["—", "—"]; }
    let perdeler = [];
    try { perdeler = this.makam(isim).perdeler; } catch { }
    const dereceAdı = d => {
      if (!(d >= 1 && d <= perdeler.length)) return null;
      try { return String(this.perdedenIsme(perdeler[d - 1])).trim(); } catch { return null; }
    };
    const s = [çeşniYazısı(r.alt, dereceAdı), çeşniYazısı(r["üst"], dereceAdı)];
    this._çeşni.set(isim, s);
    return s;
  }

  özel(satır) {
    const ö = Object.create(this);
    ö.dizi = [...this.dizi.filter(r => r.isim !== satır.isim), satır];
    ö._makam = new Map();
    ö._çeşni = new Map();
    ö._aileler = null;
    return ö;
  }

  makamSırası() {
    const isimler = this.dizi.map(r => r.isim);
    const öncelik = MAKAM_ONCELIK.filter(i => isimler.includes(i));
    return [...öncelik, ...trSirala(isimler.filter(i => !öncelik.includes(i)))];
  }

  diziİmzası(isim) {
    return this.makam(isim).perdeler.map(p => this.mutlakKoma(p)).join(",");
  }

  makamAileleri() {
    if (this._aileler) return this._aileler;
    const öncelik = new Map(AILE_ONCELIK.map((i, n) => [i, n]));
    const imzalar = new Map();
    for (const isim of this.makamSırası()) {
      let imza;
      try { imza = this.diziİmzası(isim); } catch { imza = "#" + isim; }
      if (!imzalar.has(imza)) imzalar.set(imza, []);
      imzalar.get(imza).push(isim);
    }
    const kıyas = (a, b) => ((öncelik.get(a) ?? öncelik.size) - (öncelik.get(b) ?? öncelik.size)) || listeKiyas(trAnahtar(a), trAnahtar(b));
    this._aileler = new Map();
    for (const üyeler of imzalar.values()) {
      const s = [...üyeler].sort(kıyas);
      this._aileler.set(s[0], s);
    }
    return this._aileler;
  }

  dizİkizleri(isim) {
    for (const üyeler of this.makamAileleri().values()) if (üyeler.includes(isim)) return üyeler.filter(u => u !== isim);
    return [];
  }

  gövdeAileleri() {
    const sıra = this.makamSırası();
    const aileler = new Map();
    for (const r of this.dizi) {
      for (let a of String(r.aile ?? "Diğer").split(",")) {
        a = a.trim();
        if (!aileler.has(a)) aileler.set(a, []);
        aileler.get(a).push(r.isim);
      }
    }
    const konum = a => [a === "Diğer" ? 1 : 0, sıra.includes(a) ? sıra.indexOf(a) : sıra.length];
    const sonuç = new Map();
    [...aileler.entries()].sort((x, y) => listeKiyas(konum(x[0]), konum(y[0]))).forEach(([a, üyeler]) => {
      sonuç.set(a, [...üyeler].sort((x, y) => ((x !== a) - (y !== a)) || sıra.indexOf(x) - sıra.indexOf(y)));
    });
    return sonuç;
  }
}

export async function nazariyatYükle(kök = ".") {
  const oku = async ad => {
    const c = await fetch(`${kök}/${encodeURIComponent(ad)}`, { cache: "no-cache" });
    if (!c.ok) throw new Error(ad + " okunamadı");
    return c.text();
  };
  const [perde, çeşni, dizi] = await Promise.all([oku("perde.txt"), oku("çeşni.txt"), oku("dizi.txt")]);
  return new Nazariyat({ perde, çeşni, dizi });
}
