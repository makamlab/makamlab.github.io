import {
  el, makamBilgi, perdeAdı, komaAdı, seyirNotaları, çeşniYerleri, seçiliMakam, makamSeç, kıyasYaz, TEZGAH_ADI, tezgâhSatırı,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { KOMA, bulunmaEki, tasfiye } from "../nazariyat.js";
import { OKUYUŞ } from "../sayfa/rehber.js";
import * as klasikKlavye from "../sayfa/klavye.js";
import * as klasikKulak from "../sayfa/kulak.js";
import { KUTULAR, çeşniAdı, çeşniMi, eşleştir } from "./hesap.js";

export const virgüllü = l => l.flatMap((x, i) => (i ? [", ", x] : [x]));
export const makamBağı = isim => el("a", { href: "#/rehber/" + encodeURIComponent(isim) }, isim);
export const çeşniAdresi = (isim, perde) => "#/cesni/" + encodeURIComponent(isim + ":" + perde);

export function svg(etiket, öz = {}, ...çocuklar) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", etiket);
  for (const [k, v] of Object.entries(öz)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k === "sınıf" ? "class" : k, v);
  }
  e.append(...çocuklar.flat(Infinity).filter(c => c != null && c !== false));
  return e;
}

export function çalanıBoya(kap, ek = null) {
  return çalanıDinle(n => {
    kap.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) kap.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
    ek?.(n);
  });
}

export function makamKur(naz, arg) {
  const var_ = i => naz.dizi.some(r => r.isim === i);
  let kıyas = false;
  if (arg.startsWith("karşılaştır")) {
    kıyas = true;
    const l = arg.split(":")[1]?.split(",").filter(var_);
    if (l?.length) kıyasYaz(l);
  } else if (arg && var_(arg)) makamSeç(arg);
  if (!var_(seçiliMakam())) makamSeç("Rast");
  return kıyas;
}
export const adresYaz = (sayfa, arg) => history.replaceState(null, "", `#/${sayfa}/` + encodeURIComponent(arg));

export function makamSüzgeci(değişti, { önek = "" } = {}) {
  let düzen = localStorage.getItem("makamlab.rehberDüzen") === "aile" ? "aile" : "alfabe";
  const ara = el("input", { type: "search", placeholder: "Makam ara…", "aria-label": "Makam ara", sınıf: "arama" });
  const sıra = el("select", { "aria-label": "Sırala", sınıf: önek }, el("option", { value: "alfabe" }, "Alfabetik"), el("option", { value: "aile" }, "Ailelere göre"));
  sıra.value = düzen;
  sıra.addEventListener("change", () => { düzen = sıra.value; localStorage.setItem("makamlab.rehberDüzen", düzen); değişti(); });
  ara.addEventListener("input", değişti);
  return {
    ara, sıra,
    öbekler(naz) {
      const süz = tasfiye(ara.value);
      const ham = düzen === "aile" ? [...naz.gövdeAileleri()] : [[null, naz.makamSırası()]];
      return ham.map(([aile, l]) => [aile, l.filter(u => !süz || tasfiye(u).includes(süz))]).filter(([, l]) => l.length);
    },
  };
}
export const aileBaşı = aile => (aile === "Diğer" ? "Diğer" : aile + " ailesi");

export function çeşniParçaları(naz, isim) {
  let l;
  try { l = çeşniYerleri(naz, naz.satır(isim)); } catch { return []; }
  const katlar = [];
  return l.map(y => {
    let boy = 0;
    try { for (const h of String(naz.çeşniBul(y.isim)).trim()) boy += KOMA[h.toLowerCase()] ?? 0; } catch { }
    const baş = y.koma, son = y.koma + boy, yer = komaAdı(naz, baş);
    let kat = katlar.findIndex(s => s <= baş);
    if (kat < 0) kat = katlar.length;
    katlar[kat] = son;
    return { ...y, baş, son, kat, yer, ad: çeşniAdı(y.isim), adres: çeşniAdresi(y.isim, yer), izah: `${çeşniAdı(y.isim)}, ${yer}${bulunmaEki(yer)}: çeşni sayfasında aç` };
  });
}

export function seyirDüğmeleri(naz, b, ...ek) {
  const çal = kip => () => sıraÇal(seyirNotaları(naz, b, kip));
  return el("div", { sınıf: "düğmeler" },
    el("button", { sınıf: "birincil", onclick: çal("seyir") }, "▶ Seyri çal"),
    el("button", { onclick: çal("çık") }, "Çıkış"), el("button", { onclick: çal("in") }, "İniş"),
    el("button", { onclick: sus, "aria-label": "Sus" }, "■"), ek);
}

export function künyeÇiz(naz, isim, git) {
  const b = makamBilgi(naz, isim), m = b.m, ikiz = naz.dizİkizleri(isim);
  const öğe = (a, d, r = "") => (d ? el("div", { sınıf: "t-künye-öğe " + r }, el("dt", {}, a), el("dd", {}, d)) : null);
  return el("dl", { sınıf: "t-künye" },
    öğe("Durak", m.durak, "durak"), öğe("Güçlü", m.güçlü, "güçlü"), öğe("Yeden", m.yeden, "yeden"),
    öğe("Tiz durak", m.tiz || perdeAdı(naz, m.perdeler[m.perdeler.length - 1])), öğe("Seyir", m.seyir),
    öğe("Aile", m.aile ? m.aile.split(",").map(a => a.trim()).join(", ") : null),
    öğe("Okunduğu yer", OKUYUŞ[isim]),
    öğe("Perdece ikizi", ikiz.length ? virgüllü(ikiz.map(i => el("button", { sınıf: "metin-düğme", onclick: () => git(i) }, i))) : null),
    öğe("Alternatif perde", b.ayrık.length ? b.ayrık.map(p => perdeAdı(naz, p)).join(", ") : null, "alternatif"));
}

export function kutuÇiz(hesap, k, sonuç, yenile) {
  const [, başlık, sınıf] = KUTULAR.find(x => x[0] === k);
  const kilitli = hesap.kilitli(k), v = sonuç[k], seçenekler = hesap.seçenekler(k), dolu = hesap.kilitDolu();
  const s = el("select", { "aria-label": başlık },
    v == null ? el("option", { value: "" }, `seçin (${seçenekler.length})`) : null,
    seçenekler.map(x => el("option", { value: String(x) }, hesap.yazı(k, x))));
  s.value = v == null ? "" : String(v);
  s.addEventListener("change", () => { if (s.value) { hesap.seç(k, çeşniMi(k) ? s.value : Number(s.value)); yenile(); } });
  return el("div", { sınıf: `t-kutu t-kutu-${sınıf}` + (kilitli ? " kilitli" : v == null ? " boş" : " hesaplı") },
    el("span", { sınıf: "t-kutu-ad" }, başlık), s,
    el("button", {
      sınıf: "t-kilit", "aria-pressed": String(kilitli), disabled: !kilitli && (dolu || v == null),
      title: kilitli ? "Kilidi aç" : dolu ? "Önce bir kilidi açın" : "Kilitle", "aria-label": (kilitli ? "Kilidi aç: " : "Kilitle: ") + başlık,
      onclick: () => { hesap.kilitDeğiş(k); yenile(); },
    }, kilitSimgesi(kilitli)));
}
function kilitSimgesi(kapalı) {
  return svg("svg", { viewBox: "0 0 16 16", width: 15, height: 15, fill: "none", stroke: "currentColor", "stroke-width": 1.5, "aria-hidden": "true" },
    svg("rect", { x: 3, y: 7, width: 10, height: 7, rx: 1.5, fill: kapalı ? "currentColor" : "none" }),
    svg("path", { d: kapalı ? "M5 7V5a3 3 0 0 1 6 0v2" : "M5 7V4.5a3 3 0 0 1 5.8-1" }));
}

export function güçlüSeçici(hesap, yenile) {
  return el("div", { sınıf: "t-ikili", role: "group", "aria-label": "Güçlü" }, el("span", {}, "Güçlü"),
    [["orta", "Orta"], ["tiz", "Tiz"]].map(([k, a]) => el("button", {
      sınıf: hesap.yer === k ? "seçili" : "", "aria-pressed": String(hesap.yer === k),
      title: k === "orta" ? "Çeşnilerin birleştiği perde; seyir duraktan çıkar" : "Durağın oktavı; seyir tepeden iner",
      onclick: () => { hesap.yer = k; yenile(); },
    }, a)));
}

export function eşleşmeYazısı(naz, b) {
  const e = eşleştir(naz, b);
  const kutu = (sınıf, ...x) => el("p", { sınıf: "t-eşleşme " + sınıf }, x);
  let öğe;
  if (e.tam.length) öğe = kutu("tebrik", el("b", {}, "Tebrikler! "), "Bu dizi ve güçlü ", virgüllü(e.tam.map(o => makamBağı(o.isim))), " makamının aynısı.");
  else if (e.aynı.length) öğe = kutu("bilinen", "Bu dizi ", virgüllü(e.aynı.map(o => makamBağı(o.isim))), " makamının dizisi; onun güçlüsü ",
    virgüllü(e.aynı.map(o => o.m.güçlü || "—")), ". Güçlü farkıyla yeni bir seyir kurdunuz.");
  else if (e.göçük.length) öğe = kutu("bilinen", "Aynı aralıklar ", virgüllü(e.göçük.map(o => el("span", {}, makamBağı(o.isim), ` (durağı ${o.m.durak})`))),
    " makamında var; siz onu başka bir durağa göçürdünüz.");
  else öğe = kutu("yeni", el("b", {}, "Yeni bir dizi! "), "En yakınlar: ", virgüllü(e.yakın.map(x => el("span", {}, makamBağı(x.o.isim), ` (${x.fark} perde farklı)`))), ".");
  const komşu = [...e.aynı, ...e.göçük, ...e.yakın.map(x => x.o)].slice(0, 4);
  return { öğe, komşu };
}

export function klavyeSar(naz, arg, { kurulunca, basılınca, bırakılınca }) {
  let n = naz;
  if (arg?.startsWith("tezgâh:")) {
    const satır = tezgâhSatırı(naz, arg.slice(7));
    if (satır) n = naz.özel(satır);
  }
  const geçici = el("div");
  const kl = klasikKlavye.aç(geçici, naz, arg);
  const kök = geçici.querySelector(".klavye");
  const parça = {
    naz: n, araç: kök.querySelector(".araç-çubuğu"), şimdi: kök.querySelector(".şimdi"), ızgara: kök.querySelector(".ızgara"),
    yardım: kök.querySelector(".yardım"), lejant: kök.querySelector(".lejant"),
  };
  const bilgi = () => makamBilgi(n, seçiliMakam());
  const ad = () => (seçiliMakam() === TEZGAH_ADI ? "Tezgâh makamı" : seçiliMakam());
  let önceki = new Set();
  const gözcü = new MutationObserver(kayıt => {
    if (kayıt.some(x => x.type === "childList" && x.target === parça.ızgara)) { önceki = new Set(); kurulunca?.(bilgi(), ad()); }
    const yeni = new Set([...parça.ızgara.querySelectorAll(".tuş.basık")].map(t => Number(t.dataset.koma)));
    for (const k of yeni) if (!önceki.has(k)) basılınca?.(k);
    for (const k of önceki) if (!yeni.has(k)) bırakılınca?.(k);
    önceki = yeni;
  });
  return {
    ...parça, bilgi, ad,
    başlat() { kurulunca?.(bilgi(), ad()); gözcü.observe(parça.ızgara, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] }); },
    kapat() { gözcü.disconnect(); kl?.kapat?.(); },
  };
}

export function kulakSar(naz, arg, olay) {
  const geçici = el("div");
  const kl = klasikKulak.aç(geçici, naz, arg, olay);
  const kök = geçici.querySelector(".kulak");
  return { sekmeler: kök.querySelector(".sekmeler"), içerik: kök.querySelector(".kulak-içerik"), kapat: () => kl?.kapat?.() };
}

export function sürükle(öğe, oku) {
  öğe.addEventListener("pointerdown", e => {
    if (e.button) return;
    e.preventDefault();
    öğe.setPointerCapture(e.pointerId);
    öğe.classList.add("tutuldu");
    const kıpırda = x => oku(x, false);
    const bitir = x => {
      öğe.removeEventListener("pointermove", kıpırda);
      öğe.removeEventListener("pointerup", bitir);
      öğe.removeEventListener("pointercancel", bitir);
      öğe.classList.remove("tutuldu");
      if (x.type === "pointerup") oku(x, true);
    };
    öğe.addEventListener("pointermove", kıpırda);
    öğe.addEventListener("pointerup", bitir);
    öğe.addEventListener("pointercancel", bitir);
  });
}

export const enYakını = (k, l) => l.reduce((en, x) => (en == null || Math.abs(x - k) < Math.abs(en - k) ? x : en), null);
