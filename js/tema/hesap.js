import { büyük, çeşniYerleri } from "../ortak.js";
import { KOMA, tasfiye, perdeMidi } from "../nazariyat.js";

const ÇEŞNİ_BOYU = { 3: "üçlüsü", 4: "dörtlüsü", 5: "beşlisi", 6: "altılısı" };

const ADAŞ_ÇEŞNİ = { çargah: ["Mahur", "Acem"], uşşak: ["Nişabur", "Bayati"], hicaz: ["Zirgüle"], segah: ["Ferahnüma", "Irak"] };
const ESKİ_ÇEŞNİ = new Map(Object.entries(ADAŞ_ÇEŞNİ).flatMap(([yeni, l]) => l.filter(a => a !== "Irak").map(a => [tasfiye(a), yeni])));
const ADAŞ_NOTU = new Map(Object.entries(ADAŞ_ÇEŞNİ).map(([yeni, l]) => [tasfiye(yeni), l.length > 1 ? `${l.join(" ve ")} çeşnileri de aynı perdelerden oluşur.` : `${l[0]} çeşnisi de aynı perdelerden oluşur.`]));

export const uzunluk = isim => Number(String(isim).split(",")[1]);
export const çeşniAdı = isim => {
  const [ad, n] = String(isim).split(",");
  return (ad === "irak" ? "Irak" : büyük(ad)) + (n ? " " + (ÇEŞNİ_BOYU[n] ?? n + "'lü") : "");
};

export function çeşniHesabı(naz) {
  const kur = (isim, şifre) => ({
    isim, şifre, kök: tasfiye(isim.split(",")[0]), ad: çeşniAdı(isim), adımlar: [...şifre].map(h => KOMA[h.toLowerCase()] ?? 0),
  });
  const tümü = naz.çeşni.map(r => [String(r.isim).trim(), String(r["çeşni"]).trim()]).filter(([i, ş]) => i && ş).map(([i, ş]) => kur(i, ş));
  const çeşniler = [...new Set(tümü.map(ç => ç.kök))].map(kök => {
    const aynı = tümü.filter(ç => ç.kök === kök);
    return aynı.find(ç => ç.adımlar.length === 4) ?? aynı[0];
  }).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  const bul = ad => {
    const [eski, n] = String(ad).split(","), yeni = ESKİ_ÇEŞNİ.get(tasfiye(eski));
    const isim = yeni ? `${yeni},${n || 5}` : ad, t = tasfiye(isim);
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
  const adaşNotu = ç => ADAŞ_NOTU.get(ç.kök) ?? null;
  return { adaşNotu, tümü, çeşniler, bul, kardeşler, harfler, boy, komalar, notalar, ikizler, perdeler, kullanımlar };
}
