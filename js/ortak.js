import { trBuyukBas, tasfiye, perdeMidi, KOMA } from "./nazariyat.js";
import { sıraÇal, sus, tuşÇalıyor } from "./ses.js";

export const büyük = trBuyukBas;

export function el(etiket, öz = {}, ...çocuklar) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(öz)) {
    if (v == null || v === false) continue;
    if (k === "sınıf") e.className = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of çocuklar.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : String(c));
  }
  return e;
}

export const ARALIK_ADI = {
  b: "bakiye (4 koma)", s: "küçük mücenneb (5 koma)", m: "6 koma", k: "büyük mücenneb (8 koma)",
  t: "tanînî (9 koma)", a: "artık ikili (12 koma)", "*": "artık ikili (13 koma)",
};
const HARFLER = new Set(["b", "s", "m", "k", "t", "a", "*"]);
export const aralıkHarfi = h => (HARFLER.has(h) ? (h === "*" ? "A" : h.toUpperCase()) : "");

export const mod53 = k => ((k % 53) + 53) % 53;

export function komaAdı(naz, k) {
  const ad = naz.komadanIsme.get(k);
  if (ad) return ad;
  for (const s of [1, -1, 2, -2, 3, -3]) {
    const a = naz.komadanIsme.get(k - 53 * s);
    if (a) return a + " " + (s > 0 ? "↑".repeat(s) : "↓".repeat(-s));
  }
  return `${k} koma`;
}

export function perdeAdı(naz, p) {
  try { return String(naz.perdedenIsme(p)).trim(); } catch { return komaAdı(naz, naz.mutlakKoma(p)); }
}

const bilgiBellek = new WeakMap();
export function makamBilgi(naz, isim) {
  if (!bilgiBellek.has(naz)) bilgiBellek.set(naz, new Map());
  const bellek = bilgiBellek.get(naz);
  if (bellek.has(isim)) return bellek.get(isim);
  const m = naz.makam(isim);
  const komalar = m.perdeler.map(p => naz.mutlakKoma(p));
  const durakK = komalar[0];
  let güçlüK = null;
  try { güçlüK = naz.mutlakKoma(naz.isimdenPerdeye(m.güçlü)); } catch { }
  const güçlüİ = güçlüK == null ? -1 : komalar.findIndex((k, i) => i > 0 && k === güçlüK);
  let yedenP = null, yedenK = null;
  try {
    yedenP = naz.isimdenPerdeye(m.yeden);
    yedenK = naz.mutlakKoma(yedenP);
    let n = 0;
    while (yedenK >= durakK) { yedenK -= 53; n++; }
    if (n) yedenP = naz.komaEkle(yedenP, -53 * n);
  } catch { yedenP = null; yedenK = null; }
  const son = komalar[komalar.length - 1];
  const cevrim = m.tiz ? son - durakK : 53;
  const [ana, ayrık] = naz.diziAyır(isim);
  const b = {
    isim, m, komalar, durakK, güçlüK, güçlüİ, yedenP, yedenK, cevrim, ana, ayrık,
    ayrıkK: new Set(ayrık.map(p => naz.mutlakKoma(p))),
  };
  bellek.set(isim, b);
  return b;
}

export function rol(b, k) {
  const r = [];
  if (mod53(k) === mod53(b.durakK)) r.push("durak");
  else if (b.güçlüK != null && mod53(k) === mod53(b.güçlüK)) r.push("güçlü");
  else if (b.yedenK != null && mod53(k) === mod53(b.yedenK)) r.push("yeden");
  if (b.ayrıkK.has(k)) r.push("alternatif");
  return r.join(" ");
}

export function seyirNotaları(naz, b, kip = "seyir") {
  const n = b.komalar.length, g = b.güçlüİ;
  const yukarı = [...Array(n).keys()], aşağı = [...yukarı].reverse();
  const durakla = (dizi, at) => {
    const i = dizi.indexOf(at);
    return at > 0 && at < n - 1 && i > 0 && i < dizi.length - 1 ? [...dizi.slice(0, i + 1), "dur", ...dizi.slice(i)] : dizi;
  };
  const yedenli = kip === "seyir" && b.yedenK != null;
  if (kip === "seyir") {
    const s = tasfiye(b.m.seyir || "");
    kip = s.includes("inici") && s.includes("cikici") && g > 0 ? "inçık" : s.includes("inici") ? "in" : "çıkdön";
  }
  let sıra;
  if (kip === "in") sıra = durakla(aşağı, g);
  else if (kip === "inçık") sıra = [...yukarı.slice(g), ...aşağı.slice(1)];
  else if (kip === "çıkdön") sıra = [...durakla(yukarı, g), ...aşağı.slice(1)];
  else sıra = durakla(yukarı, g);
  const notalar = sıra.map(i => (i === "dur" ? { midi: null, süre: 0.3 } : { midi: perdeMidi(b.komalar[i]), koma: b.komalar[i], süre: 0.42 }));
  if (yedenli) for (const [k, süre] of [[b.yedenK, 0.21], [b.durakK, 0.42]]) notalar.push({ midi: perdeMidi(k), koma: k, süre });
  const son = notalar[notalar.length - 1];
  son.süre = 1.2; son.legato = 0.97;
  return notalar;
}

export function notaÇal(k, süre = 1.0, anahtar = null) {
  return sıraÇal([{ midi: perdeMidi(k), koma: k, süre, legato: 0.95 }], anahtar);
}

export function çalTuşu(anahtar, çal, etiket, { sınıf = "", ...öz } = {}) {
  return el("button", {
    ...öz, sınıf: `${sınıf} çal-tuş${tuşÇalıyor(anahtar) ? " çalan" : ""}`.trim(), "data-cal": anahtar,
    onclick: () => (tuşÇalıyor(anahtar) ? sus() : çal(anahtar)),
  }, el("span", { sınıf: "çal-im", "aria-hidden": "true" }), etiket);
}

export function seçiliMakam() { return localStorage.getItem("makamlab.makam") || "Rast"; }
export function makamSeç(isim) { localStorage.setItem("makamlab.makam", isim); }

export function kıyasOku() {
  try {
    const l = JSON.parse(localStorage.getItem("makamlab.kiyas"));
    if (Array.isArray(l)) return l;
  } catch { }
  return ["Rast", "Uşşak", "Hicaz"];
}
export function kıyasYaz(l) { localStorage.setItem("makamlab.kiyas", JSON.stringify(l)); }

export function rastHz() { return Number(localStorage.getItem("makamlab.rast") || 392); }
export function rastHzYaz(f) { localStorage.setItem("makamlab.rast", f); }
export const frekansKoma = f => 53 * Math.log2(f / rastHz());

export function enYakın(k, hedefler) {
  let en = null;
  for (const h of hedefler) {
    const t = h + 53 * Math.round((k - h) / 53);
    const f = k - t;
    if (!en || Math.abs(f) < Math.abs(en.fark)) en = { t, fark: f };
  }
  return en;
}

export function makamSeçici(naz, değer, değişti, ilk = null) {
  const s = el("select", { "aria-label": "Makam" });
  if (ilk) s.append(el("option", { value: "" }, ilk));
  for (const [aile, üyeler] of naz.gövdeAileleri()) {
    const g = el("optgroup", { label: aile === "Diğer" ? "Diğer" : aile + " ailesi" });
    for (const u of üyeler) g.append(el("option", { value: u }, u));
    s.append(g);
  }
  s.value = değer;
  s.addEventListener("change", () => değişti(s.value));
  return s;
}

export const rastgele = l => l[Math.floor(Math.random() * l.length)];
export function karıştır(l) {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function aralıkKutusu(fark, harf) {
  harf = harf || { 4: "b", 5: "s", 8: "k", 9: "t", 12: "a" }[fark] || "";
  const h = aralıkHarfi(harf);
  return el("span", { sınıf: "aralık", style: `--k:${fark}`, title: ARALIK_ADI[harf] || fark + " koma" },
    el("b", {}, h || "·"), el("small", {}, fark));
}

export function merdivenÇiz(naz, b) {
  const m = b.m, son = m.perdeler.length - 1;
  const merdiven = el("div", { sınıf: "merdiven", role: "list", "aria-label": "Dizi" });
  const basamak = (k, ad, r) => el("button", {
    sınıf: "basamak " + r, "data-koma": k, role: "listitem", title: `${ad} · çalmak için basın`, onclick: () => notaÇal(k),
  }, el("span", { sınıf: "ad" }, ad), el("span", { sınıf: "koma" }, (k - b.durakK) + " k"));
  if (b.yedenK != null) merdiven.append(basamak(b.yedenK, perdeAdı(naz, b.yedenP), "yeden"), aralıkKutusu(b.durakK - b.yedenK, null));
  m.perdeler.forEach((p, i) => {
    const k = b.komalar[i];
    merdiven.append(basamak(k, perdeAdı(naz, p), rol(b, k)));
    if (i < son) merdiven.append(aralıkKutusu(b.komalar[i + 1] - k, m.aralık[i]));
  });
  return merdiven;
}

export function çeşniYerleri(naz, r) {
  let d;
  try { d = naz.mutlakKoma(naz.isimdenPerdeye(r.durak)); } catch { return []; }
  let l = [d];
  const sonuç = [];
  for (const [alan, hücre] of [["alt", r.alt], ["üst", r["üst"]]]) {
    for (const parça of String(hücre ?? "").split("+").map(s => s.trim()).filter(Boolean)) {
      const at = parça.lastIndexOf("@");
      const isim = (at >= 0 ? parça.slice(0, at) : parça).trim();
      const demir = at >= 0 ? parseInt(parça.slice(at + 1)) : 0;
      let şifre;
      try { şifre = String(naz.çeşniBul(isim)).trim(); } catch { continue; }
      const baş = demir ? l[demir - 1] : l[l.length - 1];
      if (baş == null) continue;
      sonuç.push({ alan, isim, demir, koma: baş });
      let k = baş;
      for (const h of şifre) { k += KOMA[h.toLowerCase()] ?? 0; l.push(k); }
      l = [...new Set(l)].sort((a, b) => a - b);
    }
  }
  return sonuç;
}

export const TEZGAH_ADI = "Tezgâh makamı";

export function tezgâhSatırı(naz, kod) {
  const [durak, alt, üst, yer] = String(kod).split(":");
  if (!durak || !alt || !üst) return null;
  try {
    naz.isimdenPerdeye(durak);
    const çeşniler = naz.çeşniÇöz(alt + "+" + üst);
    const perdeler = naz.aralıklardanPerdelere(naz.isimdenPerdeye(durak), çeşniler)[1];
    const altUzun = naz.çeşniBul(alt).length;
    const güçlüP = yer === "tiz" ? perdeler[perdeler.length - 1] : perdeler[altUzun];
    let güçlü = "";
    try { güçlü = String(naz.perdedenIsme(güçlüP)).trim(); } catch { }
    return {
      isim: TEZGAH_ADI, alt, "üst": üst, durak, yeden: "", seyir: yer === "tiz" ? "inici" : "çıkıcı",
      "güçlü": güçlü, tiz: "", aile: "Tezgâh", yer: yer === "tiz" ? "tiz" : "orta",
    };
  } catch { return null; }
}

export function lejant() {
  return el("p", { sınıf: "lejant" },
    el("span", { sınıf: "durak" }, "durak"), el("span", { sınıf: "güçlü" }, "güçlü"),
    el("span", { sınıf: "yeden" }, "yeden"), el("span", { sınıf: "alternatif" }, "alternatif perde"));
}
