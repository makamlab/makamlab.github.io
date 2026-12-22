import {
  el, makamBilgi, komaAdı, rol, notaÇal, seyirNotaları, seçiliMakam, makamSeç, kıyasOku, kıyasYaz, TEZGAH_ADI, tezgâhSatırı, tezgâhKodu,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { perdeMidi, tasfiye } from "../nazariyat.js";
import { çeşniHesabı, tezgâhHesabı, çeşniAdı } from "./hesap.js";
import {
  svg, çalanıBoya, makamKur, adresYaz, makamSüzgeci, aileBaşı, çeşniParçaları, künyeÇiz, kutuÇiz, güçlüSeçici, eşleşmeYazısı,
  klavyeSar, kulakSar, sürükle, enYakını, makamBağı,
} from "./parca.js";

const RENKLER = ["#5ce1e6", "#ff9d5c", "#b79cff", "#6ee7a0", "#ff7ab8", "#ffe066", "#7aa8ff", "#d0d7de"];
const DAR = matchMedia("(max-width: 700px)");

function yolÇiz(notalar, min, boy) {
  const toplam = notalar.reduce((t, n) => t + n.süre, 0) || 1;
  const Y = k => 100 - (k - min) / boy * 100;
  let t = 0, d = "", önce = false;
  for (const n of notalar) {
    const x0 = t / toplam * 100, x1 = (t + n.süre) / toplam * 100, kay = Math.min(1.2, (x1 - x0) * .2);
    if (n.midi != null) { d += `${önce ? "L" : "M"}${(x0 + (önce ? kay : 0)).toFixed(2)} ${Y(n.koma).toFixed(2)}L${(x1 - kay).toFixed(2)} ${Y(n.koma).toFixed(2)}`; önce = true; }
    t += n.süre;
  }
  return d;
}
const yolÖğesi = (notalar, min, boy, öz = {}) => svg("path", { d: yolÇiz(notalar, min, boy), "vector-effect": "non-scaling-stroke", ...öz });
const tuval = (...ç) => svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, ç);

function rulo(naz, { yafta = "Seyir çizgisi" } = {}) {
  const adlar = el("div", { sınıf: "ms-adlar" }), saha = el("div", { sınıf: "ms-saha" });
  const ibre = el("span", { sınıf: "ms-ibre", "aria-hidden": "true" });
  const öğe = el("div", { sınıf: "ms-rulo", role: "group", "aria-label": yafta }, adlar, saha);
  let notalar = [], min = 0, boy = 53;
  const kapat = çalanıDinle(n => {
    const i = n ? notalar.indexOf(n) : -1;
    öğe.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) öğe.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
    if (i < 0) { if (!n) ibre.classList.remove("var"); return; }
    const toplam = notalar.reduce((t, x) => t + x.süre, 0), baş = notalar.slice(0, i).reduce((t, x) => t + x.süre, 0);
    ibre.style.transition = "none"; ibre.style.left = baş / toplam * 100 + "%"; ibre.classList.add("var");
    ibre.getBoundingClientRect();
    ibre.style.transition = `left ${n.süre}s linear`; ibre.style.left = (baş + n.süre) / toplam * 100 + "%";
  });
  return {
    öğe, adlar, saha, kapat,
    get min() { return min; }, get boy() { return boy; },
    kur({ aralık, çizgiler, bantlar = [], yollar = [], çal = null }) {
      [min, boy] = [aralık[0], aralık[1] - aralık[0]];
      öğe.style.setProperty("--min", min); öğe.style.setProperty("--boy", boy);
      let önceki = -Infinity;
      const sıralı = [...çizgiler].sort((a, b) => a.k - b.k);
      adlar.replaceChildren(...sıralı.map(ç => {
        const sık = ç.k - önceki < boy / (öğe.clientHeight || 340) * 15; if (!sık) önceki = ç.k;
        return el("button", { sınıf: "ms-perde " + (ç.r ?? "") + (sık ? " sık" : ""), style: `--k:${ç.k}`, "data-koma": ç.k, title: ç.ad + ": çal", onclick: ç.tık ?? (() => notaÇal(ç.k)) }, ç.ad);
      }));
      saha.replaceChildren(...bantlar, ...sıralı.map(ç => el("i", { sınıf: "ms-hat " + (ç.r ?? ""), style: `--k:${ç.k}`, "data-koma": ç.k })),
        tuval(yollar.map(y => yolÖğesi(y.notalar, min, boy, { sınıf: "ms-yol " + (y.sınıf ?? ""), style: y.renk ? `stroke:${y.renk}` : null }))), ibre);
      notalar = çal ?? yollar[0]?.notalar ?? [];
    },
    çal() { return sıraÇal(notalar); },
  };
}

const bant = (p, sınıf, içerik, öz = {}) => el(öz.href ? "a" : "div", { ...öz, sınıf: "ms-bant " + sınıf, style: `--k:${p.baş};--son:${p.son};--kat:${p.kat ?? 0}` }, içerik ? el("span", {}, içerik) : null);
const diziÇizgileri = (naz, b) => [...(b.yedenK != null ? [{ k: b.yedenK, r: "yeden" }] : []), ...b.komalar.map(k => ({ k, r: rol(b, k) }))]
  .map(x => ({ ...x, ad: komaAdı(naz, x.k) }));
const sınır = (b, pay = 4) => [Math.min(b.yedenK ?? b.durakK, b.durakK) - pay, Math.max(...b.komalar) + pay];
const küçükResim = (naz, b, bantı = null) => {
  const min = b.durakK - 5, boy = 63;
  return el("div", { sınıf: "ms-küçük", style: `--min:${min};--boy:${boy}` }, bantı ? bant(bantı, "alt", null) : null,
    el("i", { sınıf: "ms-hat durak", style: `--k:${b.durakK}` }), b.güçlüİ > 0 ? el("i", { sınıf: "ms-hat güçlü", style: `--k:${b.güçlüK}` }) : null,
    tuval(yolÖğesi(seyirNotaları(naz, b, "seyir"), min, boy, { sınıf: "ms-yol" })));
};
const seyirTürü = b => { const s = tasfiye(b.m.seyir || ""); return s.includes("inici") && s.includes("cikici") ? "inici-çıkıcı" : s.includes("inici") ? "inici" : "çıkıcı"; };

export const rehber = {
  aç(kap, naz, arg) {
    let üstÜste = makamKur(naz, arg), kip = "seyir", tür = "";
    const süz = makamSüzgeci(() => kartlar());
    const r = rulo(naz);
    const başlık = el("h2", {}), düğmeler = el("div", { sınıf: "düğmeler" }), künye = el("div", {}), çipler = el("div", { sınıf: "ms-çipler" });
    const türler = el("div", { sınıf: "t-ikili", role: "group", "aria-label": "Seyir" }), ızgara = el("div", { sınıf: "ms-ızgara" });
    const kök = el("div", { sınıf: "ms ms-rehber" }, el("section", { sınıf: "ms-sahne" }, el("header", {}, başlık, düğmeler), çipler, r.öğe, künye),
      el("div", { sınıf: "ms-araç" }, süz.ara, süz.sıra, türler), ızgara);
    kap.append(kök);
    const varOlan = i => naz.dizi.some(x => x.isim === i);

    function git(isim) { makamSeç(isim); üstÜste = false; kip = "seyir"; sus(); sahne(); kartlar(); kök.scrollIntoView({ behavior: "smooth", block: "start" }); }
    function sahne() {
      const isim = seçiliMakam(), b = makamBilgi(naz, isim);
      const l = kıyasOku().filter(varOlan);
      adresYaz("rehber", üstÜste ? "karşılaştır:" + l.join(",") : isim);
      const hepsi = üstÜste && l.length ? l : [isim];
      const bl = hepsi.map(i => makamBilgi(naz, i));
      başlık.textContent = üstÜste ? "Üst üste" : isim;
      const aralık = [Math.min(...bl.map(x => sınır(x)[0])), Math.max(...bl.map(x => sınır(x)[1]))];
      const çizgi = new Map();
      for (const x of bl) for (const ç of diziÇizgileri(naz, x)) if (!üstÜste || !ç.r.includes("yeden")) çizgi.set(ç.k, üstÜste ? { ...ç, r: "" } : çizgi.get(ç.k) ?? ç);
      r.kur({
        aralık, çizgiler: [...çizgi.values()],
        bantlar: üstÜste ? [] : çeşniParçaları(naz, isim).map(p => bant(p, p.alan === "alt" ? "alt" : "üst", p.ad, { href: p.adres, title: p.izah })),
        yollar: bl.map((x, i) => ({ notalar: seyirNotaları(naz, x, kip), renk: üstÜste ? RENKLER[i % RENKLER.length] : null })),
      });
      const çal = k => () => { kip = k; sahne(); r.çal(); };
      düğmeler.replaceChildren(...(üstÜste
        ? [el("button", { onclick: () => { üstÜste = false; sahne(); kartlar(); } }, "Tek makama dön")]
        : [el("button", { sınıf: "birincil", onclick: çal("seyir") }, "▶ Seyri çal"), el("button", { onclick: çal("çık") }, "Çıkış"), el("button", { onclick: çal("in") }, "İniş"), el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent(isim) }, "Klavyede çal"),
          el("button", { onclick: () => { üstÜste = true; sahne(); kartlar(); } }, `Üst üste koy (${l.length})`)]),
      el("button", { onclick: sus, "aria-label": "Sus" }, "■"));
      çipler.replaceChildren(...(üstÜste ? l.map((i, n) => el("span", { sınıf: "ms-çip", style: `--renk:${RENKLER[n % RENKLER.length]}` },
        el("button", { title: i + " seyrini çal", onclick: () => sıraÇal(seyirNotaları(naz, makamBilgi(naz, i), "seyir")) }, i),
        el("button", { "aria-label": i + ": çıkar", onclick: () => { kıyasYaz(l.filter(x => x !== i)); sahne(); kartlar(); } }, "×"))) : []));
      if (üstÜste && !l.length) çipler.append(el("p", { sınıf: "ipucu" }, "Aşağıdaki kartlardan + ile makam ekleyin."));
      künye.replaceChildren(...(üstÜste ? [] : [künyeÇiz(naz, isim, git)]));
    }
    function kartlar() {
      türler.replaceChildren(el("span", {}, "Seyir"), ...[["", "Hepsi"], ["çıkıcı", "Çıkıcı"], ["inici", "İnici"], ["inici-çıkıcı", "İnici-çıkıcı"]].map(([k, a]) =>
        el("button", { sınıf: tür === k ? "seçili" : "", "aria-pressed": String(tür === k), onclick: () => { tür = k; kartlar(); } }, a)));
      const l = kıyasOku();
      ızgara.replaceChildren(...süz.öbekler(naz).flatMap(([aile, üye]) => {
        const g = üye.filter(i => !tür || seyirTürü(makamBilgi(naz, i)) === tür);
        return g.length ? [aile ? el("h3", {}, aileBaşı(aile)) : null, ...g.map(i => {
          const ekli = l.includes(i);
          return el("div", { sınıf: "ms-kart" + (!üstÜste && i === seçiliMakam() ? " seçili" : "") }, el("button", { sınıf: "ms-kart-gövde", onclick: () => git(i) }, küçükResim(naz, makamBilgi(naz, i)), el("b", {}, i)),
            el("button", { sınıf: "ms-ekle", "aria-pressed": String(ekli), title: ekli ? "Üst üste koyma listesinden çıkar" : "Üst üste koyma listesine ekle", "aria-label": `${i}: ${ekli ? "listeden çıkar" : "listeye ekle"}`,
              onclick: () => { const s = kıyasOku(); kıyasYaz(ekli ? s.filter(x => x !== i) : [...s, i]); sahne(); kartlar(); } }, ekli ? "✓" : "+"));
        })] : [];
      }).filter(Boolean));
      if (!ızgara.children.length) ızgara.append(el("p", { sınıf: "ipucu" }, "Eşleşen makam yok."));
    }
    sahne(); kartlar();
    return { kapat: r.kapat };
  },
};

export const klavye = {
  aç(kap, naz, arg) {
    const PENCERE = 9;
    const tuvalÖ = el("canvas", { sınıf: "ms-iz", "aria-label": "Çaldığınızın çizgisi" }), c = tuvalÖ.getContext("2d");
    const kayıt = []; let b = null, aralık = [0, 60], çerçeve = 0, son = 0;
    const saat = () => performance.now() / 1000;
    const oynat = el("button", { disabled: true, onclick: () => {
      const l = kayıt.filter(x => x.bit); if (!l.length) return;
      const n = []; let t = l[0].bas;
      for (const x of l) { const bas = Math.max(x.bas, t), ara = Math.min(bas - t, 1.5); if (ara > .03) n.push({ midi: null, süre: ara }); const s = Math.max(.08, x.bit - bas); n.push({ midi: perdeMidi(x.k), koma: x.k, süre: s, legato: 1 }); t = Math.max(x.bit, bas); }
      sıraÇal(n);
    } }, "▶ Çaldığımı dinle");
    const sil = el("button", { onclick: () => { kayıt.length = 0; oynat.disabled = true; sus(); çiz(); } }, "Sil");
    const sar = klavyeSar(naz, arg, {
      kurulunca(bilgi) {
        b = bilgi;
        const k = [...sar.ızgara.querySelectorAll(".tuş")].filter(t => t.dataset.koma !== "").map(t => Number(t.dataset.koma));
        aralık = [Math.min(...k) - 3, Math.max(...k) + 3];
        çiz();
      },
      basılınca(k) { kayıt.push({ k, bas: saat(), bit: null }); if (kayıt.length > 400) kayıt.shift(); uyan(); },
      bırakılınca(k) { const x = kayıt.findLast(y => y.k === k && !y.bit); if (x) x.bit = saat(); oynat.disabled = false; },
    });
    const dinleme = çalanıDinle(n => {
      sar.ızgara.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
      if (n?.koma != null) sar.ızgara.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
    });
    function uyan() { son = saat(); if (!çerçeve) çerçeve = requestAnimationFrame(döngü); }
    function döngü() {
      çiz();
      const süren = kayıt.some(x => !x.bit);
      if (süren) son = saat();
      çerçeve = saat() - son < PENCERE + 1 ? requestAnimationFrame(döngü) : 0;
    }
    function çiz() {
      const g = tuvalÖ.clientWidth, y = tuvalÖ.clientHeight, o = devicePixelRatio || 1;
      if (!g || !b) return;
      if (tuvalÖ.width !== Math.round(g * o) || tuvalÖ.height !== Math.round(y * o)) { tuvalÖ.width = Math.round(g * o); tuvalÖ.height = Math.round(y * o); }
      c.setTransform(o, 0, 0, o, 0, 0); c.clearRect(0, 0, g, y);
      const Y = k => y - (k - aralık[0]) / (aralık[1] - aralık[0]) * y, sol = DAR.matches ? 82 : 100, şimdi = saat();
      c.font = `12px "Plex Sans", sans-serif`; c.textBaseline = "middle"; c.textAlign = "right";
      const anaK = new Set([...sar.ızgara.querySelectorAll(".tuş")].filter(t => t.dataset.koma !== "" && !t.closest(".ara")).map(t => Number(t.dataset.koma)));
      let önce = Infinity;
      for (const k of [...anaK].sort((p, q) => p - q)) {
        const r = rol(b, k), renk = r.includes("durak") ? "#ff5d5d" : r.includes("güçlü") ? "#ffb547" : "#2b343f", h = Y(k);
        c.strokeStyle = renk; c.globalAlpha = r.includes("durak") || r.includes("güçlü") ? .55 : 1; c.lineWidth = 1; c.beginPath(); c.moveTo(sol, h); c.lineTo(g, h); c.stroke(); c.globalAlpha = 1;
        if (önce - h >= 14) { c.fillStyle = r.includes("durak") || r.includes("güçlü") ? renk : "#a9b4bf"; c.fillText(komaAdı(sar.naz, k), sol - 8, h); önce = h; }
      }
      const X = t => g - 14 - (şimdi - t) / PENCERE * (g - 14 - sol);
      c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = "#5ce1e6";
      c.save(); c.beginPath(); c.rect(sol, 0, g - sol, y); c.clip();
      for (const x of kayıt) { const s = X(x.bit ?? şimdi); if (s < sol - 10) continue; c.beginPath(); c.moveTo(X(x.bas), Y(x.k)); c.lineTo(Math.max(s, X(x.bas) + .1), Y(x.k)); c.stroke(); }
      c.restore();
    }
    const göz = new ResizeObserver(çiz); göz.observe(tuvalÖ);
    sar.araç.append(oynat, sil);
    kap.append(el("div", { sınıf: "ms ms-klavye" }, sar.araç, el("div", { sınıf: "ms-ekran" }, tuvalÖ, sar.şimdi), sar.ızgara, sar.lejant, sar.yardım));
    sar.başlat();
    document.fonts?.ready.then(çiz);
    return { kapat() { cancelAnimationFrame(çerçeve); göz.disconnect(); dinleme(); sar.kapat(); } };
  },
};

export const kulak = {
  aç(kap, naz, arg) {
    const r = rulo(naz, { yafta: "Cevap çizgisi" }), örtü = el("p", { sınıf: "ms-örtü" });
    const sahne = el("div", { sınıf: "ms-kapalı" }, r.öğe, örtü);
    let denenen = [];
    const kaydır = (notalar, d) => notalar.map(n => (n.koma == null ? n : { ...n, koma: n.koma - d }));
    const gizle = yazı => { sahne.classList.add("örtük"); örtü.textContent = yazı; };
    const sar = kulakSar(naz, arg, o => {
      if (o.hâl !== "cevap") {
        denenen = [];
        r.kur({ aralık: [-4, 57], çizgiler: [] });
        gizle(o.hâl === "soru" ? "Çizgi, doğru cevapta açılacak." : "Soruyu dinleyin; seyrin çizgisi cevapta açılır.");
        return;
      }
      denenen.push(o.seçilen);
      if (!o.doğru) return gizle(`${o.tür === "makam" ? o.seçilen : o.seçilen + " koma"} değil. Bir daha dinleyin.`);
      sahne.classList.remove("örtük"); örtü.textContent = "";
      if (o.tür === "makam") {
        const b = makamBilgi(naz, o.soru);
        const yol = i => { const x = makamBilgi(naz, i); return kaydır(seyirNotaları(naz, x, "seyir"), x.durakK - b.durakK); };
        r.kur({ aralık: sınır(b), çizgiler: diziÇizgileri(naz, b), yollar: [{ notalar: yol(o.soru) }, ...denenen.slice(0, -1).map((i, n) => ({ notalar: yol(i), renk: RENKLER[n + 1], sınıf: "soluk" }))] });
        örtü.replaceChildren(...[o.soru, ...denenen.slice(0, -1)].map((i, n) => el("span", { sınıf: "ms-im", style: `--renk:${RENKLER[n]}` }, i)));
      } else {
        const { taban, koma } = o.soru;
        const iki = k => [{ midi: 1, koma: taban, süre: 1 }, { midi: 1, koma: taban + k, süre: 1 }];
        r.kur({ aralık: [taban - 5, taban + 18], çizgiler: [taban, taban + koma].map((k, i) => ({ k, ad: komaAdı(naz, k), r: i ? "" : "durak" })), yollar: [{ notalar: iki(koma) }, ...denenen.slice(0, -1).map((k, n) => ({ notalar: iki(k), renk: RENKLER[n + 1], sınıf: "soluk" }))] });
        örtü.replaceChildren(...[koma, ...denenen.slice(0, -1)].map((k, n) => el("span", { sınıf: "ms-im", style: `--renk:${RENKLER[n]}` }, k + " koma")));
      }
    });
    kap.append(el("div", { sınıf: "ms ms-kulak" }, sar.sekmeler, sahne, sar.içerik));
    return { kapat() { r.kapat(); sar.kapat(); } };
  },
};

export const tezgah = {
  aç(kap, naz, arg) {
    const hesap = tezgâhHesabı(naz, arg), r = rulo(naz, { yafta: "Tezgâh" });
    const sol = el("div", { sınıf: "ms-kutular" }), netice = el("div", { sınıf: "ms-netice", "aria-live": "polite" }), komşular = el("div", { sınıf: "ms-ızgara" });
    kap.append(el("div", { sınıf: "ms ms-tezgâh" }, el("div", { sınıf: "ms-iki" }, el("div", { sınıf: "ms-yan" }, el("p", { sınıf: "ipucu" }, "Üçünü seçin, kalanı kendiliğinden gelir. Durak, orta ve tizi çizgide yukarı aşağı kaydırabilirsiniz."), sol, netice), r.öğe), komşular));
    let kip = "seyir";
    function çiz() {
      const s = hesap.çözümle(), tam = hesap.bütün(s);
      sol.replaceChildren(...["T", "Ü", "O", "A", "D"].map(k => kutuÇiz(hesap, k, s, çiz)), güçlüSeçici(hesap, çiz));
      let b = null, naz_ = naz, kod = null;
      if (tam.durak && tam.alt && tam.üst) {
        kod = tezgâhKodu(tam); const satır = tezgâhSatırı(naz, kod);
        if (satır) { naz_ = naz.özel(satır); b = makamBilgi(naz_, TEZGAH_ADI); localStorage.setItem("makamlab.tezgah", kod); adresYaz("tezgah", kod); }
      }
      const uç = [s.D, s.O, s.T].filter(k => k != null), taban = s.D ?? (s.T != null ? s.T - 53 : (s.O ?? 22) - 26);
      const bantlar = [];
      if (s.D != null && s.O != null && s.A) bantlar.push(bant({ baş: s.D, son: s.O }, "alt", çeşniAdı(s.A)));
      if (s.O != null && s.T != null && s.Ü) bantlar.push(bant({ baş: s.O, son: b ? Math.max(...b.komalar) : s.T }, "üst", çeşniAdı(s.Ü)));
      const aralık = [taban - 14, taban + 67];
      const düzÇizgi = b ? diziÇizgileri(naz_, b).filter(x => x.r !== "yeden") : uç.map(k => ({ k, ad: komaAdı(naz, k), r: "" }));
      r.kur({ aralık, çizgiler: düzÇizgi, bantlar, yollar: b ? [{ notalar: seyirNotaları(naz_, b, kip) }] : [] });
      for (const [k, ad, sınıf] of [["D", "Durak", "durak"], ["O", "Orta", "güçlü"], ["T", "Tiz", "durak"]]) {
        const v = s[k]; if (v == null) continue;
        const l = hesap.seçenekler(k);
        const t = el("button", { sınıf: `ms-tutamak ${sınıf}` + (hesap.kilitli(k) ? " kilitli" : ""), style: `--k:${v}`, role: "slider", "aria-orientation": "vertical", "aria-label": ad, "aria-valuenow": v, "aria-valuetext": hesap.ad(v) }, ad);
        t.addEventListener("keydown", e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const y = l[l.indexOf(v) + d]; if (y != null) { hesap.seç(k, y); çiz(); [...r.saha.querySelectorAll(".ms-tutamak")].find(x => x.getAttribute("aria-label") === ad)?.focus(); } });
        sürükle(t, (e, bitti) => {
          const q = r.saha.getBoundingClientRect(), y = enYakını(aralık[0] + (q.bottom - e.clientY) / q.height * (aralık[1] - aralık[0]), l);
          t.style.setProperty("--k", y); t.textContent = hesap.ad(y);
          if (bitti) { t.textContent = ad; if (y !== v) { hesap.seç(k, y); çiz(); notaÇal(y, .5); } }
        });
        r.saha.append(t);
      }
      netice.replaceChildren(); komşular.replaceChildren();
      if (!b) { netice.append(el("p", { sınıf: "ipucu" }, "Boş kutuları seçin; çizgi belirecek.")); return; }
      const e = eşleşmeYazısı(naz, b), çal = k => () => { kip = k; çiz(); r.çal(); }, toplam = Math.max(...b.komalar) - b.durakK;
      netice.append(e.öğe, el("div", { sınıf: "düğmeler" }, el("button", { sınıf: "birincil", onclick: çal("seyir") }, "▶ Seyri çal"), el("button", { onclick: çal("çık") }, "Çıkış"), el("button", { onclick: çal("in") }, "İniş"), el("button", { onclick: sus, "aria-label": "Sus" }, "■"), el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent("tezgâh:" + kod) }, "Klavyede çal")),
        toplam !== 53 ? el("p", { sınıf: "ipucu" }, `Dizi ${toplam} koma tutuyor; tam sekizli 53 komadır.`) : "");
      komşular.append(el("h3", {}, "Yakın makamlar"), ...e.komşu.map(o => el("div", { sınıf: "ms-kart" }, el("a", { sınıf: "ms-kart-gövde", href: "#/rehber/" + encodeURIComponent(o.isim) }, küçükResim(naz, o), el("b", {}, o.isim)))));
    }
    çiz();
    return { kapat: r.kapat };
  },
};

export const cesni = {
  aç(kap, naz, arg) {
    const h = çeşniHesabı(naz), r = rulo(naz, { yafta: "Çeşni" });
    const kG = i => { try { return naz.mutlakKoma(naz.isimdenPerdeye(i)); } catch { return null; } };
    const [aİ, aD] = String(arg || "").split(":");
    let seçili = h.bul(aİ || localStorage.getItem("makamlab.cesni") || "") ?? h.bul("rast,4") ?? h.çeşniler[0];
    let durakK = kG(aD || localStorage.getItem("makamlab.cesniDurak") || "") ?? kG("dügâh") ?? h.perdeler[0][0], yön = "çıkin";
    const uçlar = h.perdeler.map(x => x[0]);
    const durakSeç = el("select", { "aria-label": "Durak" }, h.perdeler.map(([k, a]) => el("option", { value: String(k) }, a)));
    const baş = el("header", {}), alt = el("div", {}), raf = el("div", { sınıf: "ms-raf" }), makamlar = el("div", {});
    kap.append(el("div", { sınıf: "ms ms-çeşni" }, raf, el("div", { sınıf: "ms-sahne" }, baş, r.öğe, alt), makamlar));
    const merdiven = ç => {
      const ks = h.komalar(ç, 0), n = ks.length;
      return tuval(svg("path", { sınıf: "ms-yol", "vector-effect": "non-scaling-stroke", d: ks.map((k, i) => `${i ? "L" : "M"}${i / n * 100} ${96 - k / 33 * 92}L${(i + 1) / n * 100} ${96 - k / 33 * 92}`).join("") }));
    };
    const notalar = () => { const ks = h.komalar(seçili, durakK); return h.notalar(yön === "çık" ? ks : yön === "in" ? [...ks].reverse() : [...ks, ...ks.slice(0, -1).reverse()]); };
    function çiz() {
      localStorage.setItem("makamlab.cesni", seçili.isim);
      const dAd = String(naz.komadanIsme.get(durakK) ?? "").trim();
      if (dAd) localStorage.setItem("makamlab.cesniDurak", dAd);
      adresYaz("cesni", seçili.isim + ":" + dAd); durakSeç.value = String(durakK);
      const ks = h.komalar(seçili, durakK), son = ks[ks.length - 1], boylar = h.kardeşler(seçili), ikiz = h.ikizler(seçili);
      const aralık = [durakK - 14, durakK + 45];
      const tut = bant({ baş: durakK, son }, "alt tut", seçili.ad, { title: "Yukarı aşağı kaydırıp başka perdeye oturtun", tabindex: "0", role: "slider", "aria-orientation": "vertical", "aria-label": "Durak", "aria-valuenow": durakK, "aria-valuetext": dAd });
      r.kur({ aralık, çizgiler: ks.map((k, i) => ({ k, ad: komaAdı(naz, k), r: i ? "" : "durak" })), bantlar: [tut], yollar: [{ notalar: notalar() }] });
      const oturt = (y, ses) => { if (y == null || y === durakK) return; durakK = y; çiz(); if (ses) r.çal(); };
      tut.addEventListener("keydown", e => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); oturt(uçlar[uçlar.indexOf(durakK) + d]); r.saha.querySelector(".ms-bant.tut").focus(); });
      let ilk = 0; tut.addEventListener("pointerdown", e => { ilk = e.clientY; });
      sürükle(tut, (e, bitti) => {
        const y = enYakını(durakK + (ilk - e.clientY) / r.saha.clientHeight * (aralık[1] - aralık[0]), uçlar);
        tut.style.setProperty("--k", y); tut.style.setProperty("--son", y + son - durakK); tut.firstChild.textContent = komaAdı(naz, y);
        if (bitti) { tut.firstChild.textContent = seçili.ad; oturt(y, true); }
      });
      const çal = y => () => { yön = y; çiz(); r.çal(); };
      baş.replaceChildren(el("h2", {}, seçili.ad), ...(boylar.length > 1 ? [el("div", { sınıf: "t-ikili", role: "group", "aria-label": "Boy" }, boylar.map(ç => el("button", { sınıf: ç === seçili ? "seçili" : "", "aria-pressed": String(ç === seçili), onclick: () => { seçili = ç; çiz(); } }, { 4: "Dörtlü", 5: "Beşli" }[ç.adımlar.length + 1] ?? ç.ad)))] : []),
        el("label", {}, "Durak ", durakSeç), el("div", { sınıf: "düğmeler" }, el("button", { sınıf: "birincil", onclick: çal("çıkin") }, "▶ Çık ve in"), el("button", { onclick: çal("çık") }, "Çık"), el("button", { onclick: çal("in") }, "İn"), el("button", { onclick: sus, "aria-label": "Sus" }, "■")));
      alt.replaceChildren(el("p", { sınıf: "ipucu" }, h.harfler(seçili), ` · ${ks.length} perde, ${h.boy(seçili)} koma`, ikiz.length ? [" · Aynı aralıklı: ", ikiz.map(ç => el("button", { sınıf: "metin-düğme", onclick: () => { seçili = ç; çiz(); } }, ç.ad))] : null));
      raf.replaceChildren(...h.çeşniler.map(ham => {
        const ç = h.kardeşler(ham).find(x => x.adımlar.length === seçili.adımlar.length) ?? ham;
        return el("button", { sınıf: "ms-blok" + (ç.kök === seçili.kök ? " seçili" : ""), "aria-pressed": String(ç.kök === seçili.kök), onclick: () => { seçili = ç; çiz(); } }, merdiven(ç), el("b", {}, ham.ad.replace(/ \S+$/, "")));
      }));
      const seçik = raf.querySelector(".seçili"); if (seçik && DAR.matches) raf.scrollLeft = seçik.offsetLeft - 120;
      const ö = h.kullanımlar(seçili), sıralı = [...ö.filter(x => x.koma === durakK), ...ö.filter(x => x.koma !== durakK)];
      makamlar.replaceChildren(el("h3", {}, "Kullanan makamlar"), sıralı.length && sıralı[0].koma === durakK ? "" : el("p", { sınıf: "ipucu" }, sıralı.length ? `${komaAdı(naz, durakK)} üzerinde kullanan makam yok; başka perdelerde:` : "Bu çeşniyi kullanan makam yok."),
        ...sıralı.map(x => el("div", { sınıf: "ms-ızgara" }, el("h4", {}, x.koma === durakK ? komaAdı(naz, x.koma) + " üzerinde, seçili durak" : el("button", { sınıf: "metin-düğme", onclick: () => oturt(x.koma, false) }, komaAdı(naz, x.koma) + " üzerinde")),
          x.makamlar.map(([m]) => el("div", { sınıf: "ms-kart" }, el("a", { sınıf: "ms-kart-gövde", href: "#/rehber/" + encodeURIComponent(m) }, küçükResim(naz, makamBilgi(naz, m), { baş: x.koma, son: x.koma + h.boy(seçili) }), el("b", {}, m)))))));
    }
    durakSeç.addEventListener("change", () => { durakK = Number(durakSeç.value); çiz(); });
    çiz();
    return { kapat: r.kapat };
  },
};
