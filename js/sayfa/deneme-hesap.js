import { makamBilgi, çeşniYerleri, komaAdı, mod53 } from "../ortak.js";
import { KOMA } from "../nazariyat.js";
import { uzunluk } from "../tema/hesap.js";

export const EN_DAR = 4;
export const SEYİRLER = ["çıkıcı", "inici-çıkıcı", "inici"];
const TERCİH = { KSTT: "hüseyni,5" };
const N = 8;

export const görünürAd = isim => String(isim).replace(/([a-zçğıöşü])([A-ZÇĞİÖŞÜ])/g, "$1 $2");
const seyirSadeleş = s => (/inici/.test(s) && /çıkıcı/.test(s) ? "inici-çıkıcı" : /inici/.test(s) ? "inici" : "çıkıcı");

export function seyirYolu(s, g) {
  const ara = (a, b) => (a <= b ? [...Array(b - a + 1)].map((_, i) => a + i) : [...Array(a - b + 1)].map((_, i) => a - i));
  if (s === "inici") return [...ara(N - 1, g), "dur", ...ara(g, -1), 0];
  if (s === "çıkıcı") return [...ara(0, g), "dur", ...ara(g, N - 1), ...ara(N - 2, -1), 0];
  const alt = Math.max(0, g - 2);
  return [...ara(g, alt), ...ara(alt + 1, N - 1), ...ara(N - 2, g), "dur", ...ara(g, -1), 0];
}

export function denemeHesabı(naz) {
  const adlı = [...naz.komadanIsme.keys()].sort((a, b) => a - b);
  const adlıMı = k => naz.komadanIsme.has(k);
  const çek = k => (adlıMı(k) ? k : adlıMı(k - 1) ? k - 1 : adlıMı(k + 1) ? k + 1 : k);

  function perdeYaz(k) {
    const ad = komaAdı(naz, k);
    if (!/^-?\d+ koma$/.test(ad)) return String(ad).trim();
    const alt = adlı.filter(x => x < k).pop();
    return alt == null || k - alt > 8 ? ad : `${String(naz.komadanIsme.get(alt)).trim()} +${k - alt}`;
  }

  const imza = (d, r) => {
    const x = [...r];
    for (let i = 1; i < x.length - 1; i++) {
      if (x[i] - x[i - 1] === 13 && x[i + 1] - x[i] === 4 && !adlıMı(d + x[i] - 1)) x[i]--;
    }
    return x.join(",");
  };

  const çeşniler = [];
  for (const satır of naz.çeşni) {
    const isim = String(satır.isim).trim(), şifre = String(satır["çeşni"]).trim();
    if (![4, 5].includes(uzunluk(isim))) continue;
    if (çeşniler.some(ç => ç.şifre === şifre)) continue;
    const adımlar = [...şifre].map(h => KOMA[h.toLowerCase()] ?? 0);
    çeşniler.push({ isim: TERCİH[şifre] ?? isim, şifre, adımlar, boy: adımlar.reduce((a, b) => a + b, 0), adet: adımlar.length + 1 });
  }
  const şifreden = şifre => çeşniler.find(ç => ç.şifre === şifre);
  const yerleştir = (k, ç) => {
    let t = k;
    return ç.adımlar.map(a => çek(t += a));
  };

  const makamlar = [], dışarıda = [];
  for (const isim of naz.makamSırası()) {
    let b;
    try { b = makamBilgi(naz, isim); } catch { continue; }
    const r = b.ana.map(p => naz.mutlakKoma(p) - b.durakK);
    const g = b.güçlüK == null ? -1 : r.findIndex((k, i) => i > 0 && mod53(k) === mod53(b.güçlüK - b.durakK));
    if (r.length !== N || g < 0) { dışarıda.push(isim); continue; }
    const ayrık = [...b.ayrıkK].map(k => k - b.durakK);
    const başka = [...r];
    for (const k of ayrık) {
      let en = -1;
      for (let i = 1; i < N - 1; i++) if (en < 0 || Math.abs(r[i] - k) < Math.abs(r[en] - k)) en = i;
      başka[en] = k;
    }
    const d = b.durakK;
    makamlar.push({
      isim, d, r, g, s: seyirSadeleş(b.m.seyir || ""), y: b.yedenK == null ? -9 : b.yedenK - d, ayrık,
      diziler: ayrık.length ? [r, başka] : [r], imzalar: new Set((ayrık.length ? [r, başka] : [r]).map(x => imza(d, x))),
    });
  }
  const dizin = new Map();
  for (const m of makamlar) for (const i of m.imzalar) { if (!dizin.has(i)) dizin.set(i, []); dizin.get(i).push(m); }
  const makamBul = isim => makamlar.find(m => m.isim === isim);
  const baştan = isim => {
    const m = makamBul(isim) ?? makamBul("Uşşak") ?? makamlar[0];
    return { kök: m.isim, d: m.d, r: [...m.r], g: m.g, s: m.s, y: m.y };
  };

  function tanı(h) {
    const l = dizin.get(imza(h.d, h.r)) ?? [];
    const kusur = m => (m.g !== h.g) + (m.s !== h.s);
    const sıra = (a, b) => (b.isim === h.kök) - (a.isim === h.kök) || kusur(a) - kusur(b) || (a.ayrık.length > 0) - (b.ayrık.length > 0);
    const aynı = l.filter(m => m.d === h.d).sort((a, b) => kusur(a) - kusur(b) || sıra(a, b));
    const uyan = aynı.filter(m => !kusur(m)).sort(sıra);
    const yalın = uyan.filter(m => !m.ayrık.length || m.isim === h.kök);
    return { tam: yalın.length ? yalın : uyan, eksik: yalın.length ? uyan.filter(m => !yalın.includes(m)) : [], aynı, göçük: l.filter(m => m.d !== h.d) };
  }

  function yakınlar(h, adet = 3) {
    return makamlar.filter(m => m.d === h.d).map(m => {
      let en = null;
      for (const r of m.diziler) {
        const farklar = r.map((k, i) => ({ i, fark: k - h.r[i] })).filter(x => x.fark);
        const toplam = farklar.reduce((t, x) => t + Math.abs(x.fark), 0);
        if (!en || toplam < en.toplam) en = { m, r, farklar, toplam };
      }
      return en;
    }).filter(x => x.toplam).sort((a, b) => a.toplam - b.toplam || a.farklar.length - b.farklar.length
      || (b.m.g === h.g) + (b.m.s === h.s) - (a.m.g === h.g) - (a.m.s === h.s))
      .filter((x, i, l) => l.findIndex(y => y.r.join() === x.r.join()) === i).slice(0, adet);
  }

  const kaydır = (h, i, k) => ({ ...h, r: h.r.map((x, j) => (j === i ? k : x)) });
  const sınır = (h, i) => [h.r[i - 1] + EN_DAR, i === N - 1 ? Math.min(h.r[i - 1] + 14, 57) : h.r[i + 1] - EN_DAR];

  function çeşniTak(h, alan, ç) {
    const r = [...h.r], bas = alan === "alt" ? 0 : N - ç.adet;
    yerleştir(h.d + r[bas], ç).forEach((k, j) => { r[bas + 1 + j] = k - h.d; });
    for (let i = bas + ç.adet; i < N; i++) if (r[i] - r[i - 1] < EN_DAR) r[i] = r[i - 1] + EN_DAR;
    return { ...h, r, tercih: { alan, ç } };
  }

  function durakTaşı(h, d) {
    const r = imza(h.d, h.r).split(",").map(Number);
    for (let i = 1; i < N - 1; i++) {
      if (r[i] - r[i - 1] === 12 && r[i + 1] - r[i] === 5 && !adlıMı(d + r[i]) && adlıMı(d + r[i] + 1)) r[i]++;
    }
    return { ...h, d, r };
  }

  const oturur = (h, bas, ç) => yerleştir(h.d + h.r[bas], ç).every((k, j) => k - h.d === h.r[bas + 1 + j]);
  const oku = (h, bas, adet) => çeşniler.find(ç => ç.adet === adet && oturur(h, bas, ç)) ?? null;

  function parçalar(h, t = tanı(h)) {
    const sec = h.tercih, secBas = sec?.alan === "üst" ? N - sec.ç.adet : 0;
    const geçerli = sec && oturur(h, secBas, sec.ç) ? sec : null;
    const m = t.tam[0] ?? (geçerli ? null : t.aynı[0]);
    if (m) {
      const l = [];
      for (const y of çeşniYerleri(naz, naz.satır(m.isim))) {
        const bas = h.r.indexOf(y.koma - h.d), şifre = String(naz.çeşniBul(y.isim)).trim(), ç = şifreden(şifre);
        if (bas < 0 || !ç) continue;
        const ks = yerleştir(h.d + h.r[bas], ç).map(k => k - h.d).filter(k => k <= h.r[N - 1]);
        if (ks.length < 2 || !ks.every((k, j) => k === h.r[bas + 1 + j])) continue;
        l.push({ alan: y.alan, bas, son: bas + ks.length, isim: y.isim, ç, eksik: ks.length < ç.adımlar.length });
      }
      if (l.some(p => p.alan === "alt") && l.some(p => p.alan === "üst")) return l;
    }
    const seçenek = [4, 5].map(a => {
      const alt = oku(h, 0, a), üst = oku(h, a - 1, 9 - a);
      return { a, alt, üst, puan: (alt ? 1 : 0) + (üst ? 1 : 0) };
    });
    const kökBoy = uzunluk(String(naz.satır(h.kök).alt).split("+")[0]);
    const s = seçenek.sort((x, y) => y.puan - x.puan || (y.a === kökBoy) - (x.a === kökBoy))[0];
    if (geçerli) {
      const a = sec.alan === "alt" ? sec.ç.adet : 9 - sec.ç.adet;
      Object.assign(s, seçenek.find(x => x.a === a));
      s[sec.alan] = sec.ç;
    }
    return [
      { alan: "alt", bas: 0, son: s.a - 1, isim: s.alt?.isim ?? null, ç: s.alt },
      { alan: "üst", bas: s.a - 1, son: N - 1, isim: s.üst?.isim ?? null, ç: s.üst },
    ];
  }

  const sonuç = h => {
    const t = tanı(h);
    if (t.tam.length) return { adlar: t.tam.map(m => m.isim), tam: true };
    if (t.aynı.length) return { adlar: t.aynı.map(m => m.isim), tam: false };
    return null;
  };

  function perdeHedefleri(h, i) {
    if (i < 1) return [];
    const [a, b] = sınır(h, i), l = [];
    for (let k = a; k <= b; k++) {
      if (k === h.r[i]) continue;
      const yeni = kaydır(h, i, k), s = sonuç(yeni);
      if (s) l.push({ k, yeni, ...s });
    }
    return l;
  }

  const duraklar = [...new Set(makamlar.map(m => m.d))].sort((a, b) => a - b);

  function komşular(h) {
    const şimdiki = new Set(tanı(h).tam.map(m => m.isim)), l = new Map();
    const ekle = (tür, yeni, bilgi, s = sonuç(yeni)) => {
      if (!s) return;
      const isim = s.adlar.find(a => !şimdiki.has(a) && !l.get(a)?.tam);
      if (!isim || (l.has(isim) && !s.tam)) return;
      l.set(isim, { isim, tür, yeni, tam: s.tam, ...bilgi });
    };
    for (let i = 1; i < N; i++) for (const x of perdeHedefleri(h, i)) ekle("perde", x.yeni, { i, fark: x.k - h.r[i] }, x);
    for (const alan of ["alt", "üst"]) for (const ç of çeşniler) ekle("çeşni", çeşniTak(h, alan, ç), { alan, ç });
    for (let i = 1; i < N; i++) if (i !== h.g) ekle("güçlü", { ...h, g: i }, { i });
    for (const s of SEYİRLER) if (s !== h.s) ekle("seyir", { ...h, s }, { s });
    for (const d of duraklar) if (d !== h.d) ekle("durak", durakTaşı(h, d), { d });
    const tümü = [...l.values()], tam = tümü.filter(x => x.tam);
    return tam.length >= 5 ? tam.slice(0, 9) : [...tam, ...tümü.filter(x => !x.tam)].slice(0, Math.max(5, tam.length));
  }

  const KISA = { "çıkıcı": "c", "inici-çıkıcı": "ic", "inici": "i" };
  const eşit = (a, b) => a.d === b.d && a.g === b.g && a.s === b.s && a.r.join() === b.r.join();
  const yaz = h => (eşit(h, baştan(h.kök)) ? h.kök : `${h.kök}:${h.d}:${h.r.slice(1).join(".")}:${h.g + 1}:${KISA[h.s]}`);
  function çöz(arg) {
    const [kök, d, r, g, s] = String(arg || "").split(":");
    const h = baştan(makamBul(kök) ? kök : "Uşşak");
    if (d == null) return h;
    const dizi = [0, ...String(r).split(".").map(Number)], dn = Number(d), gn = Number(g) - 1;
    const seyir = Object.keys(KISA).find(k => KISA[k] === s);
    const geçerli = duraklar.includes(dn) && dizi.length === N && dizi.every((k, i) => Number.isInteger(k) && (!i || k - dizi[i - 1] >= EN_DAR))
      && dizi[N - 1] <= 57 && Number.isInteger(gn) && gn > 0 && gn < N && seyir;
    return geçerli ? { ...h, d: dn, r: dizi, g: gn, s: seyir } : h;
  }

  return {
    N, makamlar, dışarıda, çeşniler, duraklar, perdeYaz, tanı, yakınlar, kaydır, sınır, çeşniTak, durakTaşı, parçalar,
    perdeHedefleri, komşular, sonuç, baştan, makamBul, eşit, yaz, çöz,
  };
}
