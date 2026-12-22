import { el, büyük, makamBilgi, komaAdı, notaÇal, çeşniYerleri } from "../ortak.js";
import { sıraÇal, sus, bas, bırak, çalanıDinle, NEY_OKTAV } from "../ses.js";
import { perdeMidi, tasfiye, bulunmaEki } from "../nazariyat.js";
import { çeşniAdı } from "../tema/hesap.js";
import { tezhip } from "./yazma/rehber.js";

const NATÜREL = [["sol", 0], ["la", 9], ["si", 18], ["do", 22], ["re", 31], ["mi", 40], ["fa", 44], ["sol", 53]];
const ARIZA = { 1: "koma", 4: "bakiye", 5: "küçük mücenneb", 8: "büyük mücenneb" };
const ARALIKLAR = [
  [4, "Bakiye"], [5, "Küçük mücenneb"], [8, "Büyük mücenneb"], [9, "Tanînî"], [12, "Artık ikili"],
  [22, "Dörtlü"], [31, "Beşli"], [53, "Sekizli"],
];
const mod = k => ((k % 53) + 53) % 53;
const ara = ad => /(^| )(nim|dik) /.test(ad);

function biçimYükle() {
  if (document.getElementById("perdeler-stil")) return null;
  const l = el("link", { rel: "stylesheet", id: "perdeler-stil", href: "css/perdeler.css" });
  const s = new Promise(r => { l.addEventListener("load", r); l.addEventListener("error", r); });
  document.head.append(l);
  return s;
}

function notaYazımı(k) {
  const m = mod(k), i = NATÜREL.findIndex(([, n], j) => n <= m && NATÜREL[j + 1][1] > m);
  const [alt, a] = NATÜREL[i], [üst, ü] = NATÜREL[i + 1];
  if (m === a) return büyük(alt);
  const l = [];
  if (ARIZA[m - a]) l.push(`${alt} ${ARIZA[m - a]} diyezi`);
  if (ARIZA[ü - m]) l.push(`${üst} ${ARIZA[ü - m]} bemolü`);
  return büyük(l.join(" yahut "));
}

export function aç(kap, naz, arg) {
  const Y = document.documentElement.dataset.tasarim === "yazma";
  const perdeler = [...naz.komadanIsme.entries()].map(([k, a]) => ({ k, ad: String(a).trim() })).sort((a, b) => a.k - b.k);
  const adlar = new Map(perdeler.map(p => [p.k, p.ad]));
  const ilk = perdeler[0].k, son = perdeler[perdeler.length - 1].k;
  const bul = ad => { const t = tasfiye(ad); return t ? perdeler.find(p => tasfiye(p.ad) === t)?.k ?? null : null; };
  const kGüvenli = ad => { try { return naz.mutlakKoma(naz.isimdenPerdeye(ad)); } catch { return null; } };
  const makamlar = naz.makamSırası().flatMap(isim => {
    try {
      const b = makamBilgi(naz, isim);
      return [{ isim, b, güçlü: kGüvenli(b.m.güçlü), çeşniler: çeşniYerleri(naz, naz.satır(isim)) }];
    } catch { return []; }
  });
  let k = bul(arg) ?? bul(localStorage.getItem("makamlab.perde")) ?? bul("dügâh") ?? ilk;

  const arama = el("input", { type: "search", placeholder: "Perde ara…", "aria-label": "Perde ara", sınıf: "arama" });
  const liste = el("div", { sınıf: Y ? "fihrist-gövde" : "liste-gövde" });
  const çekmece = açık => { for (const x of [yan, örtü]) x.classList.toggle("açık", açık); document.body.classList.toggle("çekmece-açık", açık); };
  const yan = el("aside", { sınıf: Y ? "yan fihrist" : "yan", "aria-label": "Perdeler" },
    el("div", { sınıf: "çekmece-baş" }, el("span", {}, "Perdeler"),
      el("button", { sınıf: "çekmece-kapat", onclick: () => çekmece(false), "aria-label": "Kapat" }, "✕")),
    Y ? el("h2", { sınıf: "fihrist-başlık" }, "Perdeler") : null,
    Y ? el("div", { sınıf: "fihrist-iç" }, arama, liste) : [arama, liste]);
  const örtü = el("div", { sınıf: "çekmece-perde", onclick: () => çekmece(false) });
  const açıcı = el("button", { sınıf: "çekmece-açıcı", onclick: () => çekmece(true) });

  const baş = el("header", { sınıf: Y ? "serlevha pd-baş" : "makam-baş pd-baş" });
  const tel = el("div", { sınıf: "pd-tel", role: "slider", tabindex: "0", "aria-label": "Perde", "aria-valuemin": ilk, "aria-valuemax": son });
  const yer = x => 1.5 + (x - ilk) / (son - ilk) * 97;
  let sonAd = -Infinity;
  const çubuklar = new Map(perdeler.map(p => {
    const adlı = !ara(p.ad) && p.k - sonAd >= 3;
    if (adlı) sonAd = p.k;
    const ç = el("span", { sınıf: "pd-çubuk" + (ara(p.ad) ? " ara" : ""), "data-koma": p.k, style: `left:${yer(p.k)}%` }, adlı ? el("span", { sınıf: "pd-ad" }, p.ad) : null);
    return [p.k, ç];
  }));
  const imleç = el("span", { sınıf: "pd-imleç" });
  tel.append(el("span", { sınıf: "pd-kiriş" }), ...çubuklar.values(), imleç);
  const komşu = yön => { const i = perdeler.findIndex(p => p.k === k) + yön; if (perdeler[i]) seç(perdeler[i].k); };
  const geri = el("button", { onclick: () => komşu(-1), "aria-label": "Bir perde pes" }, "‹ Pes");
  const ileri = el("button", { onclick: () => komşu(1), "aria-label": "Bir perde tiz" }, "Tiz ›");
  const gövde = el("div", { sınıf: "pd-gövde" });
  const kök = el("div", { sınıf: "pd" }, baş, tel,
    el("div", { sınıf: Y ? "amel" : "düğmeler pd-düğmeler" }, geri, el("button", { sınıf: "birincil", onclick: () => notaÇal(k) }, "▸ Çal"), ileri, el("button", { onclick: sus }, "Sus")),
    gövde);
  const hazır = biçimYükle();
  if (hazır) { kök.style.visibility = "hidden"; hazır.then(() => { kök.style.visibility = ""; }); }
  kap.append(el("div", { sınıf: Y ? "varak" : "rehber" }, yan, örtü, el("section", { sınıf: Y ? "varak-metin" : "ana-bölme" }, açıcı, kök)));

  function listeÇiz() {
    const süz = tasfiye(arama.value);
    const öbek = [["Gerdaniyeden yukarı", p => p.k >= 53], ["Rasttan gerdaniyeye", p => p.k >= 0 && p.k < 53], ["Rastın altı", p => p.k < 0]];
    liste.replaceChildren(...öbek.flatMap(([a, f]) => {
      const l = perdeler.filter(p => f(p) && (!süz || tasfiye(p.ad).includes(süz))).reverse();
      return l.length ? [el("div", { sınıf: "fihrist-öbek" }, el("h3", {}, a), el("ul", {}, l.map(p => el("li", {}, el("button", {
        sınıf: (Y ? "fihrist-ad" : "makam-düğme") + (p.k === k ? " etkin" : "") + (ara(p.ad) ? " pd-soluk" : ""), "aria-pressed": String(p.k === k),
        onclick: () => { çekmece(false); seç(p.k); },
      }, p.ad)))))] : [];
    }));
    if (!liste.children.length) liste.append(el("p", { sınıf: "ipucu" }, "Eşleşen perde yok."));
  }

  function seç(yeni, { sesli = true } = {}) {
    k = yeni;
    çiz();
    if (sesli) notaÇal(k, .9);
  }

  const makamBağı = isim => el("a", { sınıf: Y ? "bağlantı" : "", href: "#/rehber/" + encodeURIComponent(isim) }, isim);
  const virgüllü = l => l.flatMap((x, i) => [i ? ", " : "", x]);
  const satır = (sınıf, a, l) => (l.length ? el("p", { sınıf: "pd-satır" }, el("b", { sınıf: "pd-rol " + sınıf }, a), " ", virgüllü(l.map(m => makamBağı(m.isim)))) : null);
  const başlık = a => el("h3", { sınıf: Y ? "bölüm-başı" : "ara-başlık" }, a);

  function ikiSes(b) {
    sıraÇal([k, b].map((x, i) => ({ midi: perdeMidi(x), koma: x, süre: i ? 1 : .6, legato: .97 })));
  }

  function telÇiz() {
    imleç.style.left = yer(k) + "%";
    imleç.textContent = adlar.get(k);
    imleç.style.setProperty("--kay", `${-yer(k)}%`);
    for (const [x, ç] of çubuklar) ç.classList.toggle("seçili", x === k);
    tel.setAttribute("aria-valuenow", k);
    tel.setAttribute("aria-valuetext", adlar.get(k));
  }

  function başÇiz() {
    const f = 440 * 2 ** ((perdeMidi(k) + NEY_OKTAV - 69) / 12);
    const alt = [notaYazımı(k), `${f.toFixed(1).replace(".", ",")} Hz`].join(" · ");
    baş.replaceChildren(...[Y ? el("p", { sınıf: "serlevha-üst" }, "Perde") : null, el("h2", {}, büyük(adlar.get(k))), Y ? tezhip() : null,
      el("p", { sınıf: Y ? "serlevha-alt" : "ipucu" }, alt)].filter(Boolean));
    açıcı.replaceChildren(el("span", {}, el("small", {}, "Perde"), " ", el("b", {}, büyük(adlar.get(k)))), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
  }

  function gövdeÇiz() {
    const ad = adlar.get(k), rast = bul("rast");
    const içinde = makamlar.filter(m => m.b.komalar.includes(k));
    const durak = makamlar.filter(m => m.b.durakK === k), güçlü = makamlar.filter(m => m.güçlü === k && m.b.durakK !== k);
    const yeden = makamlar.filter(m => m.b.yedenK === k);
    const rolsüz = içinde.filter(m => !durak.includes(m) && !güçlü.includes(m) && !yeden.includes(m));
    const alternatif = rolsüz.filter(m => m.b.ayrıkK.has(k)), düz = rolsüz.filter(m => !m.b.ayrıkK.has(k));
    const çeşni = new Map();
    for (const m of makamlar) for (const y of m.çeşniler) if (y.koma === k) {
      if (!çeşni.has(y.isim)) çeşni.set(y.isim, new Set());
      çeşni.get(y.isim).add(m.isim);
    }
    const eş = [k + 53, k - 53].filter(x => adlar.has(x));
    const uzak = k - rast;
    const söz = el("p", { sınıf: "pd-söz" },
      uzak ? `Rast perdesinden ${Math.abs(uzak)} koma ${uzak > 0 ? "tiz" : "pes"}. ` : "Koma hesabı bu perdeden başlar. ",
      eş.length ? ["Sekizlideki eşi ", virgüllü(eş.map(x => el("button", { sınıf: "pd-perde", onclick: () => seç(x) }, adlar.get(x)))), ". "] : null,
      durak.length || güçlü.length ? `${[durak.length && `${durak.length} makamın durağı`, güçlü.length && `${güçlü.length} makamın güçlüsü`].filter(Boolean).join(", ")}.`
        : içinde.length ? "Listedeki makamlardan hiçbirinin durağı yahut güçlüsü değil." : "Listedeki makamların dizisinde geçmiyor.");

    const hücre = x => el("td", {}, adlar.has(x) ? el("button", { sınıf: "pd-perde", "data-koma": x, title: "İkisini art arda çal", onclick: () => ikiSes(x) }, adlar.get(x)) : el("span", { sınıf: "pd-yok" }, "—"));
    const tablo = el("table", { sınıf: "pd-aralık" },
      el("thead", {}, el("tr", {}, ["Aralık", "Koma", "Pes yanı", "Tiz yanı"].map(x => el("th", { scope: "col" }, x)))),
      el("tbody", {}, ARALIKLAR.map(([n, a]) => el("tr", {}, el("th", { scope: "row" }, a), el("td", {}, n), hücre(k - n), hücre(k + n)))));

    const makamKap = [satır("durak", "Durak:", durak), satır("güçlü", "Güçlü:", güçlü), satır("yeden", "Yeden:", yeden), satır("alternatif", "Alternatif perde:", alternatif),
      düz.length > 24 ? el("details", {}, el("summary", {}, `Dizisinde geçtiği ${düz.length} makam daha`), el("p", { sınıf: "pd-satır" }, virgüllü(düz.map(m => makamBağı(m.isim))))) : satır("", "Dizisinde:", düz)].filter(Boolean);
    const çeşniler = [...çeşni].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0], "tr"));

    gövde.replaceChildren(...[söz,
      el("div", { sınıf: "pd-iki" },
        el("section", {}, başlık("Buradan aralıklar"), tablo, el("p", { sınıf: "pd-not" }, "Bir perdeye basınca ikisi art arda çalar.")),
        el("section", {},
          başlık("Makamlarda"), ...(makamKap.length ? makamKap : [el("p", { sınıf: "pd-not" }, "Bu perdeyi kullanan makam yok.")]),
          çeşniler.length ? başlık(`${büyük(ad)}${bulunmaEki(ad)} kurulan çeşniler`) : null,
          çeşniler.length ? el("p", { sınıf: "pd-satır" }, virgüllü(çeşniler.map(([isim, s]) => [
            el("a", { sınıf: Y ? "bağlantı" : "", href: "#/cesni/" + encodeURIComponent(isim + ":" + ad), title: [...s].join(", ") }, çeşniAdı(isim)), el("small", { sınıf: "pd-sayı" }, ` (${s.size})`)]))) : null))]);
  }

  function çiz({ hafif = false } = {}) {
    telÇiz();
    başÇiz();
    if (hafif) return;
    gövdeÇiz();
    listeÇiz();
    const etkin = liste.querySelector(".etkin");
    if (etkin) {
      const a = etkin.getBoundingClientRect(), b = liste.getBoundingClientRect();
      if (a.top < b.top || a.bottom > b.bottom) liste.scrollTop += a.top - b.top - b.height / 2;
    }
    localStorage.setItem("makamlab.perde", adlar.get(k));
    history.replaceState(null, "", "#/perdeler/" + encodeURIComponent(adlar.get(k)));
  }

  let tutulan = null;
  const oku = e => {
    const r = tel.getBoundingClientRect(), x = ilk + ((e.clientX - r.left) / r.width * 100 - 1.5) / 97 * (son - ilk);
    return perdeler.reduce((en, p) => (Math.abs(p.k - x) < Math.abs(en - x) ? p.k : en), ilk);
  };
  tel.addEventListener("pointerdown", e => {
    if (e.button || tutulan != null) return;
    e.preventDefault();
    tel.focus({ preventScroll: true });
    tel.setPointerCapture(e.pointerId);
    tutulan = e.pointerId;
    sus();
    k = oku(e);
    bas("pd", perdeMidi(k));
    çiz({ hafif: true });
  });
  tel.addEventListener("pointermove", e => {
    if (e.pointerId !== tutulan) return;
    const y = oku(e);
    if (y === k) return;
    k = y;
    bas("pd", perdeMidi(k));
    çiz({ hafif: true });
  });
  const bitir = e => {
    if (e.pointerId !== tutulan) return;
    tutulan = null;
    bırak("pd");
    çiz();
  };
  for (const o of ["pointerup", "pointercancel", "lostpointercapture"]) tel.addEventListener(o, bitir);
  tel.addEventListener("keydown", e => {
    const f = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); notaÇal(k); return; }
    if (!f || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    komşu(f);
  });
  arama.addEventListener("input", listeÇiz);
  const kaçış = e => { if (e.key === "Escape") çekmece(false); };
  document.addEventListener("keydown", kaçış);
  const dinlemeyiBırak = çalanıDinle(n => {
    kök.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) kök.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat() { bırak("pd"); dinlemeyiBırak(); çekmece(false); document.removeEventListener("keydown", kaçış); } };
}
