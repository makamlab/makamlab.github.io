import { büyük, makamBilgi, çeşniYerleri, mod53 } from "../ortak.js";
import { KOMA, tasfiye, perdeMidi } from "../nazariyat.js";

const ÇEŞNİ_BOYU = { 3: "üçlüsü", 4: "dörtlüsü", 5: "beşlisi", 6: "altılısı" };
const UZUNLUK = { 4: "dörtlüsü", 5: "beşlisi" };
export const KUTULAR = [["D", "Durak", "d"], ["O", "Orta", "o"], ["T", "Tiz", "t"], ["A", "Alt çeşni", "a"], ["Ü", "Üst çeşni", "u"]];
export const KİLİT_SINIRI = 3;
const TEZGAH_VARSAYILAN = "rast:rast,5:rast,4:orta";

export const uzunluk = isim => Number(String(isim).split(",")[1]);
export const çeşniAdı = isim => {
  const [ad, n] = String(isim).split(",");
  return büyük(ad) + (n ? " " + (ÇEŞNİ_BOYU[n] ?? n + "'lü") : "");
};
export const kısaÇeşni = v => büyük(String(v).split(",")[0]) + (uzunluk(v) === 4 ? " 4'lü" : " 5'li");
export const çeşniMi = k => k === "A" || k === "Ü";

export function çeşniHesabı(naz) {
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
  const komalar = (ç, durakK) => ç.adımlar.reduce((l, x) => [...l, l[l.length - 1] + x], [durakK]);
  const notalar = ks => ks.map((k, i) => ({ midi: perdeMidi(k), koma: k, süre: i === ks.length - 1 ? 1.1 : 0.6 }));
  const ikizler = ç => tümü.filter(x => x !== ç && x.şifre.toLowerCase() === ç.şifre.toLowerCase());
  const perdeler = [...naz.komadanIsme.entries()].sort((a, b) => a[0] - b[0]).map(([k, a]) => [k, String(a).trim()]);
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
  return { tümü, çeşniler, bul, kardeşler, harfler, boy, komalar, notalar, ikizler, perdeler, kullanımlar };
}

export function tezgâhHesabı(naz, arg) {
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

  const [durak, alt, üst, ilkYer] = String(arg || localStorage.getItem("makamlab.tezgah") || TEZGAH_VARSAYILAN).split(":");
  let yer = ilkYer === "tiz" ? "tiz" : "orta";
  const değer = { D: kGüvenli(durak || null) ?? kOf(duraklar.includes("rast") ? "rast" : duraklar[0]), O: null, T: null, A: alt || null, Ü: üst || null };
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
  const sakla = () => localStorage.setItem("makamlab.tezgahKilit", JSON.stringify(kilit));

  return {
    ad, çözümle,
    kilitli: k => kilit.includes(k),
    kilitDolu: () => kilit.length >= KİLİT_SINIRI,
    get yer() { return yer; },
    set yer(v) { yer = v; },
    yazı: (k, v) => (çeşniMi(k) ? kısaÇeşni(v) : ad(v)),
    seçenekler: k => [...new Set(kilitliler(kilit.includes(k) ? k : null).map(x => x[k]))]
      .sort((x, y) => (çeşniMi(k) ? çeşniSırası.get(x) - çeşniSırası.get(y) : x - y)),
    seç(k, v) {
      değer[k] = v;
      tercih = [k, ...tercih.filter(x => x !== k)];
      if (!kilit.includes(k) && kilit.length < KİLİT_SINIRI) kilit.push(k);
      sakla();
    },
    kilitDeğiş(k) {
      if (kilit.includes(k)) {
        kilit = kilit.filter(x => x !== k);
        tercih = [k, ...tercih.filter(x => x !== k)];
      } else if (kilit.length < KİLİT_SINIRI && değer[k] != null) kilit.push(k);
      sakla();
    },
    bütün: sonuç => ({ durak: sonuç.D == null ? null : ad(sonuç.D), alt: sonuç.A, üst: sonuç.Ü, yer }),
  };
}

export function eşleştir(naz, b) {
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
  const tam = aynı.filter(o => o.güçlüK != null && b.güçlüK != null && mod53(o.güçlüK) === mod53(b.güçlüK));
  return { aynı, tam, göçük, yakın: yakın.slice(0, 3) };
}
