import { el, büyük, notaÇal, çalTuşu } from "../ortak.js";
import { bas, bırak, sus, sıraÇal, çalanıDinle, tuşÇalıyor } from "../ses.js";
import { perdeMidi, bulunmaEki } from "../nazariyat.js";
import { çeşniAdı } from "../tema/hesap.js";
import { denemeHesabı, görünürAd, seyirYolu, SEYİRLER } from "./deneme-hesap.js";

const DAR = matchMedia("(max-width: 700px)");
const TUŞLAR = {
  0: [["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"], ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"]],
  1: [["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"]],
  "-1": [["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period"]],
};
const ARALIK = {
  4: ["B", "bakiye", "Dizideki en dar adım."],
  5: ["S", "küçük mücenneb", "Bakiyeden bir koma geniş; hicazın iki kenarı da bu adımdır."],
  8: ["K", "büyük mücenneb", "Tanînîden bir koma dar. Rast ile uşşakta segâh perdesine bu adımla varılır."],
  9: ["T", "tanînî", "Tam ses: en çok rastlanan adım."],
  12: ["A", "artık ikili", "İki perde arasındaki geniş boşluk; hicaz rengini bu verir."],
  13: ["A", "artık ikili (13 koma)", "Aslı 12 komadır; üstteki perde adı olan en yakın perdeye oturduğu için 13'e çıkar."],
};
const SEYİR_İZAHI = {
  "çıkıcı": "Ezgi durak civarından başlar, güçlüye doğru tırmanır, sonunda iner, yedene değip durakta kalır.",
  "inici-çıkıcı": "Ezgi ortadan, güçlü civarından başlar; iki yana açılır, sonunda iner, yedene değip durakta kalır.",
  "inici": "Ezgi yukarıdan, tiz durak civarından başlar; güçlüde soluklanıp durağa iner, yedene değip durakta kalır.",
};
const DERECE = ["Durak", "2. derece", "3. derece", "4. derece", "5. derece", "6. derece", "7. derece", "Tiz durak"];

const koma = (sınıf, ...x) => el("b", { sınıf: "dn-r " + sınıf }, x);
const yanyana = (l, son = " ile ") => l.flatMap((x, i) => (i ? [i === l.length - 1 ? son : ", ", x] : [x]));
const hecele = s => s.replace("gerdaniye", "gerda\u00ADniye").replace("muhayyer", "muhay\u00ADyer").replace("sümbüle", "süm\u00ADbüle");
const yön = f => `${Math.abs(f)} koma ${f < 0 ? "pes" : "tiz"}`;

const KAYIT = "makamlab.tezgahKayit";
const KENDİ_ÇAL = "makamlab.tezgahKendiÇal";
function kayıtOku() {
  try {
    const l = JSON.parse(localStorage.getItem(KAYIT));
    return Array.isArray(l) ? l.filter(x => typeof x?.ad === "string" && typeof x?.kod === "string") : [];
  } catch { return []; }
}
function kayıtYaz(l) { try { localStorage.setItem(KAYIT, JSON.stringify(l)); return true; } catch { return false; } }

function biçimYükle() {
  if (document.getElementById("deneme-stil")) return null;
  const l = el("link", { rel: "stylesheet", id: "deneme-stil", href: "css/deneme.css" });
  const s = new Promise(r => { l.addEventListener("load", r); l.addEventListener("error", r); });
  document.head.append(l);
  return s;
}

function seyirResmi(s, g) {
  const yol = seyirYolu(s, g).filter(x => x !== "dur"), n = yol.length - 1;
  const x = i => 3 + (i / n) * 58, y = k => 18.5 - (k / 7) * 15.5;
  const gi = yol.lastIndexOf(g);
  const kap = el("span", { sınıf: "dn-seyir-resim", "aria-hidden": "true" });
  kap.innerHTML = `<svg viewBox="0 0 64 24" width="64" height="24"><polyline points="${yol.map((k, i) => x(i).toFixed(1) + "," + y(k).toFixed(1)).join(" ")}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(gi)}" cy="${y(g)}" r="3" class="g"/><circle cx="${x(n)}" cy="${y(0)}" r="3" class="d"/></svg>`;
  return kap;
}

export function aç(kap, naz, arg) {
  const H = denemeHesabı(naz), N = H.N;
  let h = H.çöz(arg);
  let dokun = { tür: "genel" }, tutulan = null, sonAd = null, yankı = null;
  const geçmiş = [], ileri = [];
  const kP = i => h.d + (i < 0 ? h.y : h.r[i]);
  const perde = i => H.perdeYaz(kP(i));
  const rolü = i => (i === 0 ? "durak" : i === h.g ? "güçlü" : i === N - 1 ? "durak tiz" : "");

  const kök = el("div", { sınıf: "dn" });
  const hazır = biçimYükle();
  if (hazır) { kök.style.visibility = "hidden"; hazır.then(() => { kök.style.visibility = ""; şeritYokla(); }); }
  kap.append(kök);

  const rozet = el("span", { sınıf: "dn-rozet" }), ad = el("h2"), izahat = el("p", { sınıf: "dn-hüküm-söz" }), çareler = el("div", { sınıf: "dn-çareler" });
  const seçici = el("select", { "aria-label": "Başlangıç makamı", onchange: () => {
    const v = seçici.value;
    if (v.startsWith("kayıt:")) kayıtAç(kayıtOku().find(x => x.ad === v.slice(6)));
    else uygula(H.baştan(v), { tür: "genel" });
    seçici.blur();
  } });
  function seçiciKur() {
    const l = kayıtOku(), m = H.makamlar.map(m => el("option", { value: m.isim }, görünürAd(m.isim)));
    seçici.replaceChildren(...(l.length ? [el("optgroup", { label: "Kaydettiklerim" }, l.map(x => el("option", { value: "kayıt:" + x.ad }, x.ad))), el("optgroup", { label: "Makamlar" }, m)] : m));
    seçici.value = h.kök;
  }
  const kayıtlıMı = () => kayıtOku().find(x => H.eşit(H.çöz(x.kod), h));
  const kayıtAç = x => { if (x) uygula(H.çöz(x.kod), { tür: "genel" }); };
  function kayıtPaneli() {
    dokunuldu({ tür: "kayıt" });
    if (DAR.matches) izah.scrollIntoView({ block: "start", behavior: "smooth" });
    izah.querySelector("input")?.select();
  }
  const kayıtD = el("button", { onclick: kayıtPaneli, title: "Kurduğunuz makamı bu tarayıcıda sakla", "aria-label": "Kaydet" }, el("span", { sınıf: "dn-uzun" }, "Kaydet"), el("span", { sınıf: "dn-kısa", "aria-hidden": "true" }, "★"));
  const kayıtAd = el("span", { sınıf: "dn-kayıt-ad" });
  const geriD = el("button", { onclick: () => geriAl(), title: "Geri al (Ctrl+Z)", "aria-label": "Geri al" }, "↶");
  const ileriD = el("button", { onclick: () => yinele(), title: "Yinele (Ctrl+Y)", "aria-label": "Yinele" }, "↷");
  const başaD = el("button", { onclick: () => uygula(H.baştan(h.kök), { tür: "genel" }), title: "Başlangıç makamına dön", "aria-label": "Başa dön" }, el("span", { sınıf: "dn-uzun" }, "Başa dön"), el("span", { sınıf: "dn-kısa", "aria-hidden": "true" }, "⟲"));
  const bağD = el("button", { onclick: bağlantıVer, title: "Kurduğunuz hâlin adresini kopyala", "aria-label": "Bağlantıyı kopyala" });
  const bağYaz = (uzun, kısa) => bağD.replaceChildren(el("span", { sınıf: "dn-uzun" }, uzun), el("span", { sınıf: "dn-kısa", "aria-hidden": "true" }, kısa));
  bağYaz("Bağlantı", "⧉");
  let kendiÇal = true;
  try { kendiÇal = localStorage.getItem(KENDİ_ÇAL) !== "0"; } catch {}
  const kendiK = el("input", { type: "checkbox", onchange: () => {
    kendiÇal = kendiK.checked;
    if (!kendiÇal) sus();
    try { localStorage.setItem(KENDİ_ÇAL, kendiÇal ? "1" : "0"); } catch {}
  } });
  kendiK.checked = kendiÇal;
  const çalD = çalTuşu("*", () => seyriÇal(), "Çal", { sınıf: "birincil" });

  const ray = el("div", { sınıf: "dn-ray" });
  const bayraklar = el("div", { sınıf: "dn-katman dn-bayraklar" }), bantlar = el("div", { sınıf: "dn-katman dn-bantlar" });
  const çentikler = el("div", { sınıf: "dn-katman dn-çentikler", "aria-hidden": "true" }), hayaletler = el("div", { sınıf: "dn-katman dn-hayaletler" });
  const aralar = [...Array(N - 1)].map((_, i) => el("button", {
    sınıf: "dn-ara", onclick: () => { dokunuldu({ tür: "aralık", i }); sıraÇal([i, i + 1].map(j => ({ midi: perdeMidi(kP(j)), koma: kP(j), süre: .55 }))); },
  }, el("b"), el("small")));
  const taşlar = [...Array(N)].map((_, i) => el("div", { sınıf: "dn-taş", tabindex: "0", role: i ? "slider" : "button" }, el("span", { sınıf: "ad" }), el("small")));
  const noktalar = [...Array(N - 1)].map((_, j) => el("button", { sınıf: "dn-nokta", onclick: () => güçlüYap(j + 1) }));
  ray.append(bantlar, bayraklar, çentikler, ...aralar, hayaletler, ...taşlar, el("span", { sınıf: "dn-nokta-ad", "aria-hidden": "true" }, "güçlü"), ...noktalar);
  taşlar.forEach(tutamak);

  const durakS = el("select", { "aria-label": "Durak", onchange: () => uygula(H.durakTaşı(h, Number(durakS.value)), { tür: "durak" }) },
    H.duraklar.map(d => el("option", { value: String(d) }, H.perdeYaz(d))));
  const çeşniS = Object.fromEntries([["alt", "Alt çeşni"], ["üst", "Üst çeşni"]].map(([alan, a]) => {
    const s = el("select", { "aria-label": a, onchange: () => { const ç = H.çeşniler.find(x => x.isim === s.value); if (ç) çeşniSeç(alan, ç); } });
    return [alan, s];
  }));
  function çeşniSeç(alan, ç) {
    const ek = H.parçalar(h).find(p => p.alan === "alt")?.son, yeni = H.çeşniTak(h, alan, ç);
    if (h.g === ek) yeni.g = alan === "alt" ? ç.adet - 1 : N - ç.adet;
    uygula(yeni, { tür: "çeşni", alan });
  }
  const güçlüS = el("select", { "aria-label": "Güçlü", onchange: () => güçlüYap(Number(güçlüS.value)) });
  const kutu = (sınıf, a, s) => el("label", { sınıf }, el("span", {}, a), s);
  const seçmece = el("div", { sınıf: "dn-seçmece", role: "group", "aria-label": "Makamı seçerek kur", onchange: e => e.target.blur() },
    kutu("durak", "Durak", durakS), kutu("alt", "Alt çeşni", çeşniS.alt), kutu("güçlü", "Güçlü", güçlüS), kutu("üst", "Üst çeşni", çeşniS.üst));
  function seçmeceÇiz(parçalar) {
    durakS.value = String(h.d);
    güçlüS.replaceChildren(...h.r.slice(1).map((_, j) => el("option", { value: String(j + 1) }, perde(j + 1))));
    güçlüS.value = String(h.g);
    for (const [alan, s] of Object.entries(çeşniS)) {
      const p = parçalar.find(x => x.alan === alan);
      s.replaceChildren(...(p?.ç ? [] : [el("option", { value: "", disabled: true }, "adsız parça")]),
        ...[[4, "Dörtlüler"], [5, "Beşliler"]].map(([adet, a]) => el("optgroup", { label: a }, H.çeşniler.filter(ç => ç.adet === adet)
          .map(ç => el("option", { value: ç.isim }, çeşniAdı(ç === p?.ç ? p.isim : ç.isim))))));
      s.value = p?.ç?.isim ?? "";
    }
  }
  const şeritAd = el("b"), şeritRozet = el("span", { sınıf: "dn-rozet" });
  const şerit = el("div", { sınıf: "dn-künye", "aria-hidden": "true" }, el("div", {}, şeritAd, şeritRozet));
  const üstBaş = document.querySelector(".baş");
  function şeritYokla() {
    const alt = üstBaş ? Math.max(0, üstBaş.getBoundingClientRect().bottom) : 0;
    şerit.style.top = alt + "px";
    şerit.classList.toggle("açık", DAR.matches && ad.getBoundingClientRect().bottom < alt + 4);
  }
  const seyirler = el("div", { sınıf: "dn-seyirler", role: "group", "aria-label": "Seyir" });
  const izah = el("aside", { sınıf: "dn-izah", "aria-live": "polite" });
  const tuşlar = el("div", { sınıf: "dn-tuşlar", role: "group", "aria-label": "Klavye" });

  kök.append(
    şerit,
    el("header", { sınıf: "dn-baş" },
      el("div", { sınıf: "dn-hüküm", "aria-live": "polite" }, el("div", { sınıf: "dn-ad" }, ad, rozet, kayıtAd), izahat, çareler),
      el("div", { sınıf: "dn-araç" }, el("label", {}, el("span", {}, "Başlangıç"), seçici), el("div", { sınıf: "dn-düğmeler" }, geriD, ileriD, başaD, kayıtD, bağD, çalD),
        el("label", { sınıf: "dn-kendi", title: "Durak, güçlü, çeşni yahut seyir değişince kendiliğinden çalar" }, kendiK, "Değişince çal"))),
    seçmece,
    el("div", { sınıf: "dn-gövde" },
      el("section", { sınıf: "dn-sahne", "aria-label": "Dizi" }, ray,
        el("div", { sınıf: "dn-ayar" }, el("div", { sınıf: "dn-seyir-kap" }, el("span", {}, "Seyir"), seyirler))),
      izah),
    tuşlar);

  function uygula(yeni, d = dokun, { sesli = true } = {}) {
    if (H.eşit(yeni, h) && yeni.kök === h.kök) { h = yeni; dokunuldu(d); return; }
    geçmiş.push(h);
    if (geçmiş.length > 200) geçmiş.shift();
    ileri.length = 0;
    const eski = h;
    h = yeni;
    dokun = d;
    çiz();
    if (sesli && (kendiÇal || d.tür === "perde")) değişeniÇal(eski);
    else if (sesli) sus();
  }
  function değişeniÇal(eski) {
    const l = h.r.map((k, i) => i).filter(i => kP(i) !== eski.d + eski.r[i]);
    if (eski.d !== h.d || !l.length) { if (eski.s !== h.s || eski.g !== h.g) seyriÇal(); else if (eski.d !== h.d) diziÇal([...Array(N).keys()]); return; }
    diziÇal(l.length === 1 ? l : [...Array(l[l.length - 1] - Math.max(0, l[0] - 1) + 1)].map((_, j) => Math.max(0, l[0] - 1) + j));
  }
  const diziÇal = (l, anahtar = "dizi") => sıraÇal(l.map((i, j) => ({ midi: perdeMidi(kP(i)), koma: kP(i), süre: j === l.length - 1 ? .8 : .32, legato: .97 })), anahtar);
  function seyriÇal() {
    const y = seyirYolu(h.s, h.g);
    sıraÇal(y.map((x, j) => (x === "dur" ? { midi: null, süre: .3 } : { midi: perdeMidi(kP(x)), koma: kP(x), süre: j === y.length - 1 ? 1.3 : y[j + 1] === "dur" ? .8 : x < 0 ? .18 : .36, legato: .97 })), "seyir:" + h.s);
  }
  function geriAl() { if (geçmiş.length) { ileri.push(h); h = geçmiş.pop(); dokun = { tür: "genel" }; çiz(); } }
  function yinele() { if (ileri.length) { geçmiş.push(h); h = ileri.pop(); dokun = { tür: "genel" }; çiz(); } }
  function güçlüYap(i) { uygula({ ...h, g: i }, { tür: "güçlü" }); }
  function dokunuldu(d) { dokun = d; çiz(); }

  async function bağlantıVer() {
    const u = `${location.origin}${location.pathname}#/tezgah/${encodeURIComponent(H.yaz(h))}`;
    try { await navigator.clipboard.writeText(u); bağYaz("Kopyalandı", "✓"); } catch { bağYaz("Kopyalanamadı", "✕"); }
    clearTimeout(yankı);
    yankı = setTimeout(() => { bağYaz("Bağlantı", "⧉"); }, 1600);
  }

  function tutamak(t, i) {
    t.addEventListener("pointerdown", e => {
      if (e.button || tutulan) return;
      e.preventDefault();
      t.focus({ preventScroll: true });
      t.setPointerCapture(e.pointerId);
      const dik = DAR.matches, kutu = ray.getBoundingClientRect();
      const birim = (dik ? kutu.height : kutu.width) / Number(ray.dataset.boy);
      const baş = dik ? e.clientY : e.clientX, k0 = h.r[i], ilk = h;
      let oynadı = false;
      tutulan = { i };
      sus();
      dokun = { tür: "perde", i };
      çiz();
      notaÇal(kP(i), .45);
      const kıpırda = x => {
        if (x.pointerId !== e.pointerId || !i) return;
        const fark = ((dik ? baş - x.clientY : x.clientX - baş)) / birim;
        if (!oynadı && Math.abs(fark) < .6) return;
        oynadı = true;
        t.classList.add("tutuldu");
        const [a, b] = H.sınır(h, i), k = Math.max(a, Math.min(b, k0 + Math.round(fark)));
        if (k === h.r[i]) return;
        h = H.kaydır(h, i, k);
        çiz();
      };
      const bitir = x => {
        if (x.pointerId !== e.pointerId) return;
        t.removeEventListener("pointermove", kıpırda);
        for (const o of ["pointerup", "pointercancel", "lostpointercapture"]) t.removeEventListener(o, bitir);
        t.classList.remove("tutuldu");
        tutulan = null;
        if (!H.eşit(h, ilk)) { geçmiş.push(ilk); ileri.length = 0; }
        çiz();
        if (oynadı) notaÇal(kP(i), .7);
      };
      t.addEventListener("pointermove", kıpırda);
      for (const o of ["pointerup", "pointercancel", "lostpointercapture"]) t.addEventListener(o, bitir);
    });
    t.addEventListener("contextmenu", e => e.preventDefault());
    t.addEventListener("keydown", e => {
      const f = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dokunuldu({ tür: "perde", i }); notaÇal(kP(i), .7); return; }
      if (!f || !i || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      const [a, b] = H.sınır(h, i), k = h.r[i] + f;
      if (k >= a && k <= b) uygula(H.kaydır(h, i, k), { tür: "perde", i });
    });
  }

  function yerleştir(ö, k, en = null) { ö.style.setProperty("--k", k); if (en != null) ö.style.setProperty("--en", en); }

  function sahneÇiz(t, parçalar) {
    const min = -5, boy = h.r[N - 1] + 5 - min;
    if (!tutulan || !ray.dataset.boy) {
      ray.dataset.boy = boy;
      ray.style.setProperty("--min", min);
      ray.style.setProperty("--boy", boy);
      çentikler.replaceChildren(...[...Array(boy + 1)].map((_, j) => {
        const k = min + j, c = el("i", { sınıf: naz.komadanIsme.has(h.d + k) ? "adlı" : "" });
        yerleştir(c, k);
        return c;
      }));
    }
    taşlar.forEach((ö, i) => {
      yerleştir(ö, h.r[i]);
      ö.className = "dn-taş " + rolü(i) + (dokun.tür === "perde" && dokun.i === i ? " seçili" : "") + (tutulan?.i === i && ö.classList.contains("tutuldu") ? " tutuldu" : "") + (i ? "" : " sabit");
      ö.dataset.koma = kP(i);
      ö.classList.toggle("uzun-ad", perde(i).length > 12);
      ö.firstChild.textContent = DAR.matches ? perde(i) : hecele(perde(i));
      ö.lastChild.textContent = i ? h.r[i] : "durak";
      ö.setAttribute("aria-label", `${DERECE[i]}: ${perde(i)}`);
      if (i) {
        const [a, b] = H.sınır(h, i);
        for (const [n, v] of [["valuemin", a], ["valuemax", b], ["valuenow", h.r[i]], ["valuetext", `${perde(i)}, duraktan ${h.r[i]} koma`]]) ö.setAttribute("aria-" + n, v);
      }
    });
    aralar.forEach((ö, i) => {
      const f = h.r[i + 1] - h.r[i];
      yerleştir(ö, h.r[i], f);
      ö.className = "dn-ara a" + f + (dokun.tür === "aralık" && dokun.i === i ? " seçili" : "");
      ö.firstChild.textContent = ARALIK[f]?.[0] ?? "";
      ö.lastChild.textContent = f;
      ö.setAttribute("aria-label", `${perde(i)} ile ${perde(i + 1)} arası ${f} koma`);
    });
    noktalar.forEach((ö, j) => {
      const i = j + 1, s = i === h.g ? null : H.sonuç({ ...h, g: i });
      yerleştir(ö, h.r[i]);
      ö.className = "dn-nokta" + (i === h.g ? " seçili" : s?.tam ? " vaat" : "");
      ö.title = i === h.g ? "Güçlü burada" : `Güçlüyü ${perde(i)} yap` + (s?.tam ? `: ${s.adlar.map(görünürAd).join(", ")}` : "");
      ö.setAttribute("aria-label", ö.title);
      ö.setAttribute("aria-pressed", String(i === h.g));
    });
    bantlar.replaceChildren(...parçalar.map(p => {
      const seçili = dokun.tür === "çeşni" && dokun.alan === p.alan;
      const b = el("button", {
        sınıf: `dn-bant ${p.alan}` + (p.ç ? "" : " adsız") + (seçili ? " seçili" : ""),
        title: "Çıkarıp yerine başkasını tak", onclick: () => { const a = `çeşni:${p.alan}:${p.bas}`; if (tuşÇalıyor(a)) { sus(); return; } dokunuldu({ tür: "çeşni", alan: p.alan, bas: p.bas }); diziÇal([...Array(p.son - p.bas + 1)].map((_, j) => p.bas + j), a); if (DAR.matches) izah.scrollIntoView({ block: "start", behavior: "smooth" }); },
      }, el("span", {}, p.isim ? çeşniAdı(p.isim) : "adsız parça"), el("em", { "aria-hidden": "true" }, "⇄"));
      yerleştir(b, h.r[p.bas], h.r[p.son] - h.r[p.bas]);
      return b;
    }));
    const m = t.tam[0];
    hayaletler.replaceChildren(...(m?.ayrık ?? []).filter(k => !h.r.includes(k)).map(k => {
      const b = el("button", { sınıf: "dn-hayalet", "data-koma": h.d + k, title: `${H.perdeYaz(h.d + k)}: ${görünürAd(m.isim)} makamının alternatif perdesi`, onclick: () => notaÇal(h.d + k, .7) });
      yerleştir(b, k);
      return b;
    }));
    const i = dokun.tür === "perde" ? dokun.i : null;
    const öbek = [];
    for (const x of i ? H.perdeHedefleri(h, i) : []) {
      const s = öbek[öbek.length - 1];
      if (s && x.k - s.k === 1 && s.adlar.join() === x.adlar.join()) continue;
      öbek.push(x);
    }
    bayraklar.replaceChildren(...öbek.map((x, j) => {
      const b = el("button", { sınıf: "dn-bayrak" + (x.tam ? "" : " yarım") + (j % 2 ? " iki" : ""), title: x.tam ? "" : "Dizisi olur; güçlüsü yahut seyri ayrıdır", onclick: () => uygula(x.yeni, dokun) },
        görünürAd(x.adlar[0]), x.adlar.length > 1 ? el("small", {}, " +" + (x.adlar.length - 1)) : null);
      yerleştir(b, x.k);
      return b;
    }));
  }

  const ayrı = m => [m.g !== h.g ? `güçlü ${H.perdeYaz(h.d + h.r[m.g])}` : null, m.s !== h.s ? `seyir ${m.s}` : null].filter(Boolean).join(", ");
  const çip = (isim, söz, f) => el("button", { sınıf: "dn-çip", onclick: f }, el("b", {}, görünürAd(isim)), söz ? el("small", {}, söz) : null);

  function hükümÇiz(t, parçalar) {
    let durum, yazı, söz, çare = [];
    const m = t.tam[0];
    if (m) {
      durum = ["makam", "makam"];
      yazı = görünürAd(m.isim);
      const p = alan => parçalar.filter(x => x.alan === alan).map(x => koma(alan, x.isim ? çeşniAdı(x.isim) : "adsız parça"));
      const öteki = t.tam.slice(1).map(x => x.isim), eksik = t.eksik.map(x => x.isim);
      söz = ["Altta ", yanyana(p("alt")), ", üstte ", yanyana(p("üst")), "; güçlü ", koma("güçlü", perde(h.g)), ", seyir ", h.s, ".",
        öteki.length ? [" ", yanyana(öteki.map(x => el("b", {}, görünürAd(x)))), " da buradaki künyesiyle aynı; ayrılıkları geçkide ve seyrin inceliğinde."] : null,
        eksik.length ? [" ", yanyana(eksik.map(x => el("b", {}, görünürAd(x)))), " bu diziye alternatif perde de katar."] : null, " ",
        el("a", { href: "#/rehber/" + encodeURIComponent(m.isim) }, "Makamı incele")];
      if (!tutulan) sonAd = m.isim;
      h.y = m.y;
    } else if (t.aynı.length) {
      const a = t.aynı[0];
      durum = ["dizi", "yalnız dizisi"];
      yazı = görünürAd(a.isim) + " dizisi";
      söz = ["Perdeler tanıdık, künye değil: güçlü ", koma("güçlü", perde(h.g)), ", seyir ", h.s, " olunca bilinen bir makam çıkmıyor. Şunlardan biri olabilir:"];
      çare = t.aynı.slice(0, 5).map(x => çip(x.isim, ayrı(x), () => uygula({ ...h, g: x.g, s: x.s }, { tür: x.g !== h.g ? "güçlü" : "seyir" })));
      h.y = a.y;
    } else if (t.göçük.length) {
      const l = [...t.göçük].sort((a, b) => (b.g === h.g) + (b.s === h.s) - (a.g === h.g) - (a.s === h.s));
      durum = ["göçük", "göçürülmüş"];
      yazı = görünürAd(l[0].isim) + " dizisi";
      söz = ["Aralıklar aynı, yeri başka: ", koma("durak", perde(0)), " üstünde bu dizinin kendi adı yok. Yerine taşıyın:"];
      çare = l.slice(0, 5).map(x => çip(x.isim, `durak ${H.perdeYaz(x.d)}`, () => uygula(H.durakTaşı(h, x.d), { tür: "durak" })));
      h.y = l[0].y;
    } else {
      durum = ["adsız", "adı yok"];
      yazı = "Adsız dizi";
      söz = [sonAd ? ["Az evvel ", el("b", {}, görünürAd(sonAd)), " idi; şimdi hiçbir makama uymuyor. "] : "Hiçbir makama uymuyor. ", "En yakınları:"];
      çare = H.yakınlar(h).map(x => çip(x.m.isim,
        x.farklar.length <= 2 ? x.farklar.map(f => `${perde(f.i)}: ${yön(f.fark)}`).join(", ") : `${x.farklar.length} perde ayrı`,
        () => uygula({ ...h, r: [...x.r] }, { tür: "genel" })));
    }
    ad.textContent = yazı;
    rozet.textContent = durum[1];
    şeritAd.textContent = yazı;
    şeritRozet.textContent = durum[1];
    kök.dataset.durum = durum[0];
    izahat.replaceChildren(...[söz].flat(Infinity).filter(x => x != null));
    çareler.replaceChildren(...çare);
  }

  function hamleSözü(x) {
    if (x.tür === "perde") return `${perde(x.i)}: ${yön(x.fark)}`;
    if (x.tür === "çeşni") return `${x.alan === "alt" ? "altta" : "üstte"} ${çeşniAdı(x.ç.isim).toLocaleLowerCase("tr")}`;
    if (x.tür === "güçlü") return `güçlü ${perde(x.i)}`;
    if (x.tür === "seyir") return `seyir ${x.s}`;
    return `durak ${H.perdeYaz(x.d)}`;
  }
  const hamleYeri = x => (x.tür === "perde" ? { tür: "perde", i: x.i } : x.tür === "çeşni" ? { tür: "çeşni", alan: x.alan } : { tür: x.tür });

  let silinen = null;
  function kayıtGövdesi() {
    const l = kayıtOku(), bu = l.find(x => H.eşit(H.çöz(x.kod), h));
    const girdi = el("input", { type: "text", maxlength: "40", "aria-label": "Ad", placeholder: "Makama bir ad verin", autocomplete: "off" });
    girdi.value = bu?.ad ?? ad.textContent;
    const düğme = el("button", { sınıf: "birincil", type: "submit" }), haber = el("p", { sınıf: "dn-sönük" });
    const yokla = () => {
      const a = girdi.value.trim(), eski = l.find(x => x.ad === a);
      düğme.textContent = eski && eski !== bu ? "Üzerine yaz" : "Kaydet";
      düğme.disabled = !a || (eski && eski === bu);
      haber.textContent = eski && eski !== bu ? "Bu adla başka bir kaydınız var." : eski ? "Bu hâl kayıtlı." : "";
    };
    girdi.addEventListener("input", yokla);
    yokla();
    const form = el("form", { sınıf: "dn-kayıt-form", onsubmit: e => {
      e.preventDefault();
      const a = girdi.value.trim();
      if (!a || düğme.disabled) return;
      silinen = null;
      if (!kayıtYaz([{ ad: a, kod: H.yaz(h) }, ...l.filter(x => x.ad !== a)])) { haber.textContent = "Kaydedilemedi: tarayıcı saklamaya izin vermiyor."; return; }
      seçiciKur();
      çiz();
    } }, girdi, düğme);
    const satır = x => el("li", { sınıf: x === bu ? "seçili" : "" },
      el("button", { sınıf: "dn-kayıt-aç", title: "Tezgâha al", onclick: () => { silinen = null; uygula(H.çöz(x.kod), { tür: "kayıt" }); } }, x.ad),
      el("button", { sınıf: "dn-kayıt-sil", "aria-label": x.ad + " kaydını sil", onclick: () => { silinen = { x, i: l.indexOf(x) }; kayıtYaz(l.filter(y => y !== x)); seçiciKur(); çiz(); } }, "Sil"));
    return [form, haber,
      silinen ? el("p", {}, `${silinen.x.ad} silindi. `, el("button", { sınıf: "dn-çip", onclick: () => { const g = kayıtOku().filter(y => y.ad !== silinen.x.ad); g.splice(silinen.i, 0, silinen.x); kayıtYaz(g); silinen = null; seçiciKur(); çiz(); } }, "Geri getir")) : null,
      l.length ? el("ul", { sınıf: "dn-kayıtlar" }, l.map(satır)) : null,
      el("p", { sınıf: "dn-sönük" }, "Kayıtlar yalnız bu tarayıcıda durur. Başka cihaza yahut birine göndermek için Bağlantı düğmesini kullanın.")];
  }

  const izahlar = {
    kayıt: () => ["Kaydettiklerim", kayıtGövdesi()],
    genel: () => ["Oynayın", [el("p", {}, "Durağı, çeşnileri ve güçlüyü yukarıdan seçin yahut perdeleri tutup kaydırın: makamın adı o anda değişir. Dokunduğunuz şeyin izahı burada çıkar.")]],
    perde(d) {
      const i = d.i, s = [];
      s.push(el("p", {}, koma(rolü(i) || "tut", perde(i)), i ? `, duraktan ${h.r[i]} koma tizde (yaklaşık ${Math.round(h.r[i] * 1200 / 53)} sent).` : ", dizinin başladığı perde."));
      if (!i) s.push(el("p", {}, "Ezgi burada karar verir; bütün dizi bundan ölçülür. Bu yüzden tutup kaydırılmaz, yukarıdaki ", koma("durak", "Durak"), " seçimiyle bütün dizi birden taşınır."));
      else if (i === N - 1) s.push(el("p", {}, h.r[i] === 53 ? "Durağın sekizlisi: aynı perdenin tizi, 53 koma yukarısı." : `Tam sekizli 53 komadır; burada ${h.r[i]}. Sabâ'da da böyledir: dizi sekizliye varmadan kapanır.`));
      if (i && i === h.g) s.push(el("p", {}, "Şimdi ", koma("güçlü", "güçlü"), " bu: duraktan sonra en çok üstünde durulan perde."));
      if (i) {
        const l = H.perdeHedefleri(h, i).filter((x, j, a) => !j || a[j - 1].adlar.join() !== x.adlar.join() || x.k - a[j - 1].k > 1);
        s.push(l.length ? el("p", {}, "Yalnız bu perdeyi oynatarak:") : el("p", { sınıf: "dn-sönük" }, "Yalnız bu perdeyi oynatarak bilinen başka bir diziye varılmıyor. Yine de deneyin: ne kadar kayınca rengi bozuluyor?"));
        s.push(el("div", { sınıf: "dn-çipler" }, l.map(x => çip(x.adlar[0], `${yön(x.k - h.r[i])}${x.tam ? "" : ", yalnız dizisi"}`, () => uygula(x.yeni, d)))));
      }
      return [DERECE[i], s];
    },
    aralık(d) {
      const f = h.r[d.i + 1] - h.r[d.i], a = ARALIK[f];
      const kaç = h.r.slice(1).filter((k, i) => k - h.r[i] === f).length;
      return [a ? büyük(a[1]) : "Adsız aralık", [
        el("p", {}, koma("tut", perde(d.i)), " ile ", koma("tut", perde(d.i + 1)), ` arası ${f} koma (yaklaşık ${Math.round(f * 1200 / 53)} sent).`),
        el("p", {}, a ? a[2] : "Arel-Ezgi-Uzdilek sisteminde bu genişliğin adı yoktur; bilinen çeşniler 4, 5, 8, 9 ve 12 komalık adımlardan kurulur."),
        el("p", { sınıf: "dn-sönük" }, kaç > 1 ? `Bu dizide ${kaç} tane var.` : "Bu dizide bir tane var.", " Batı'nın yarım sesi yaklaşık 4,4 koma, tam sesi 8,8 komadır.")]];
    },
    çeşni(d, t, parçalar) {
      const p = parçalar.find(x => x.alan === d.alan && x.bas === d.bas) ?? parçalar.find(x => x.alan === d.alan);
      const adım = [...Array(p.son - p.bas)].map((_, j) => h.r[p.bas + j + 1] - h.r[p.bas + j]);
      const boy = adım.reduce((a, b) => a + b, 0), yer = perde(p.bas), tamBoy = { 3: 22, 4: 31 }[adım.length];
      const s = [el("p", {}, koma(d.alan, p.isim ? çeşniAdı(p.isim) : "Adsız parça"), `, ${yer}${bulunmaEki(yer)}: ${adım.join(" + ")} = ${boy} koma.`,
        p.eksik ? " Dizi bitince çeşni de yarıda kalır." : !p.ç ? " Bilinen bir çeşni değil." : tamBoy && boy === tamBoy ? ` Tam ${adım.length === 3 ? "dörtlü" : "beşli"}.` : tamBoy && boy < tamBoy ? ` Tam ${adım.length === 3 ? "dörtlü" : "beşli"} ${tamBoy} komadır; bu eksiktir.` : ""),
      el("p", {}, d.alan === "alt" ? "Alt çeşni makamın karar bölgesidir. " : "Üst çeşni dizinin tiz tarafıdır. ", "Yerine başkasını takın:")];
      for (const [adet, başlık] of [[4, "Dörtlüler"], [5, "Beşliler"]]) {
        s.push(el("h4", {}, başlık), el("div", { sınıf: "dn-takas" }, H.çeşniler.filter(ç => ç.adet === adet).map(ç => {
          const yeni = H.çeşniTak(h, d.alan, ç), aynı = H.eşit(yeni, h), r = aynı ? null : H.sonuç(yeni);
          return el("button", { sınıf: "dn-ç " + d.alan + (aynı ? " seçili" : "") + (r ? "" : " kuru"), "aria-pressed": String(aynı), onclick: () => uygula(yeni, { tür: "çeşni", alan: d.alan }) },
            el("b", {}, büyük(ç.isim.split(",")[0])), el("span", { sınıf: "dn-şerit", "aria-hidden": "true" }, ç.adımlar.map(a => el("i", { style: `flex:${a}`, sınıf: "a" + a }))),
            el("small", {}, aynı ? "takılı" : r ? "→ " + görünürAd(r.adlar[0]) + (r.tam ? "" : " dizisi") : "→ adsız"));
        })));
      }
      return [d.alan === "alt" ? "Alt çeşni" : "Üst çeşni", s];
    },
    güçlü: () => ["Güçlü", [el("p", {}, koma("güçlü", perde(h.g)), ": duraktan sonra en mühim perde. Ezgi burada soluklanır, yarım karar burada verilir."),
      el("p", {}, "Diziyi değiştirmez, ağırlığı değiştirir. Aynı perdelerden başka makam çıkmasının bir sebebi budur."), aynıDizi()]],
    seyir: () => ["Seyir: " + h.s, [el("p", {}, SEYİR_İZAHI[h.s]), el("p", {}, "Perdeler aynı kalır, dolaşma yolu değişir; makamı diziden ayıran da budur."), aynıDizi()]],
    durak: () => ["Durak", [el("p", {}, "Bütün dizi ", koma("durak", perde(0)), " üstüne taşındı; aralıklar aynı kaldı."),
      el("p", {}, "Bir dizinin başka perdeye göçürülmüşüne şed denir. Bazı şedlerin kendi adı vardır: Buselik rasta taşınınca Nihavend dizisi olur.")]],
  };
  function aynıDizi() {
    const l = H.tanı(h).aynı;
    if (l.length < 2) return null;
    return el("div", {}, el("p", {}, "Bu diziyi paylaşanlar:"), el("div", { sınıf: "dn-çipler" }, l.slice(0, 8).map(m =>
      el("button", { sınıf: "dn-çip" + (m.g === h.g && m.s === h.s ? " seçili" : ""), onclick: () => uygula({ ...h, g: m.g, s: m.s }, dokun) },
        el("b", {}, görünürAd(m.isim)), el("small", {}, `${H.perdeYaz(h.d + h.r[m.g])}, ${m.s}`)))));
  }

  function izahÇiz(t, parçalar) {
    const [başlık, gövde] = izahlar[dokun.tür](dokun, t, parçalar);
    const l = dokun.tür === "çeşni" || dokun.tür === "kayıt" || tutulan ? [] : H.komşular(h).filter(x => dokun.tür !== "perde" || x.tür !== "perde" || x.i !== dokun.i);
    izah.replaceChildren(el("div", { sınıf: "dn-izah-gövde" }, el("h3", {}, başlık), gövde),
      l.length ? el("div", { sınıf: "dn-hamle" }, el("h3", {}, "Bir hamle ötede"), el("div", { sınıf: "dn-çipler" },
        l.map(x => çip(x.isim, hamleSözü(x) + (x.tam ? "" : "; yalnız dizisi"), () => uygula(x.yeni, hamleYeri(x)))))) : "");
  }

  function seyirÇiz() {
    seyirler.replaceChildren(...SEYİRLER.map(s => {
      const r = s === h.s ? null : H.sonuç({ ...h, s });
      return el("button", { sınıf: (s === h.s ? "seçili" : "") + (r?.tam ? " vaat" : "") + (tuşÇalıyor("seyir:" + s) ? " çalan" : ""), "data-cal": "seyir:" + s, "aria-pressed": String(s === h.s), title: r?.tam ? r.adlar.map(görünürAd).join(", ") : "", onclick: () => { if (tuşÇalıyor("seyir:" + s)) sus(); else if (s === h.s) { dokunuldu({ tür: "seyir" }); seyriÇal(); } else uygula({ ...h, s }, { tür: "seyir" }); } },
        seyirResmi(s, h.g), el("span", {}, s));
    }));
  }

  const basılı = new Map();
  const tuşKoma = (c, oktav = 0) => {
    const ç = h.r[N - 1];
    if (c === 0) return h.d + h.y + oktav * ç;
    const j = Math.floor((c - 1) / (N - 1));
    return h.d + h.r[(c - 1) % (N - 1)] + (j + oktav) * ç;
  };
  function tuşÇal(anahtar, c, oktav = 0) {
    basılı.set(anahtar, { c, oktav });
    const k = tuşKoma(c, oktav);
    bas("dn-" + anahtar, perdeMidi(k));
    işaretle();
  }
  function tuşBırak(anahtar) { if (basılı.delete(anahtar)) { bırak("dn-" + anahtar); işaretle(); } }
  function işaretle() {
    const açık = [...basılı.values()], ks = new Set(açık.map(x => tuşKoma(x.c, x.oktav)));
    [...tuşlar.children].forEach((t, c) => t.classList.toggle("basık", açık.some(x => x.c === c && !x.oktav)));
    taşlar.forEach((t, i) => t.classList.toggle("çalıyor", ks.has(kP(i))));
  }
  function tuşlarıKur() {
    const [, harf] = TUŞLAR[0];
    tuşlar.replaceChildren(...harf.slice(0, DAR.matches ? 9 : 11).map((x, c) => {
      const t = el("button", { sınıf: "dn-tuş", tabindex: "-1" }, el("kbd", {}, x), el("span", { sınıf: "ad" }));
      t.addEventListener("pointerdown", e => { e.preventDefault(); try { t.setPointerCapture(e.pointerId); } catch { } tuşÇal("p" + e.pointerId, c); });
      for (const o of ["pointerup", "pointercancel", "lostpointercapture"]) t.addEventListener(o, e => tuşBırak("p" + e.pointerId));
      t.addEventListener("contextmenu", e => e.preventDefault());
      return t;
    }));
  }
  function tuşlarıYaz() {
    [...tuşlar.children].forEach((t, c) => {
      const k = tuşKoma(c), i = (c - 1) % (N - 1);
      t.className = "dn-tuş " + (c === 0 ? "yeden" : i === 0 ? "durak" : i === h.g || (h.g === N - 1 && i === 0) ? "güçlü" : "") + (t.classList.contains("basık") ? " basık" : "");
      t.dataset.koma = k;
      t.lastChild.textContent = hecele(H.perdeYaz(k));
      t.setAttribute("aria-label", H.perdeYaz(k));
    });
  }

  function çiz() {
    const t = H.tanı(h), parçalar = H.parçalar(h, t);
    hükümÇiz(t, parçalar);
    sahneÇiz(t, parçalar);
    izahÇiz(t, parçalar);
    seyirÇiz();
    tuşlarıYaz();
    işaretle();
    seçici.value = h.kök;
    const kayıtlı = tutulan ? null : kayıtlıMı();
    kayıtAd.textContent = kayıtlı ? "★ " + kayıtlı.ad : "";
    seçmeceÇiz(parçalar);
    geriD.disabled = !geçmiş.length;
    ileriD.disabled = !ileri.length;
    başaD.disabled = H.eşit(h, H.baştan(h.kök));
    şeritYokla();
    if (!tutulan) history.replaceState(null, "", "#/tezgah/" + encodeURIComponent(H.yaz(h)));
  }

  const kodlar = new Map(Object.entries(TUŞLAR).flatMap(([o, [l]]) => l.map((kod, c) => [kod, [c, Number(o)]])));
  const aşağı = e => {
    if (e.target.closest?.("input, select, textarea")) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const z = e.key.toLowerCase();
      if (z === "z") { e.preventDefault(); if (e.shiftKey) yinele(); else geriAl(); } else if (z === "y") { e.preventDefault(); yinele(); }
      return;
    }
    const x = kodlar.get(e.code);
    if (!x || e.altKey) return;
    e.preventDefault();
    if (!e.repeat && !basılı.has("k" + e.code)) tuşÇal("k" + e.code, ...x);
  };
  const yukarı = e => tuşBırak("k" + e.code);
  const hepsiniBırak = () => { for (const a of [...basılı.keys()]) tuşBırak(a); };
  const daralınca = () => { hepsiniBırak(); tuşlarıKur(); çiz(); };
  document.addEventListener("keydown", aşağı);
  document.addEventListener("keyup", yukarı);
  window.addEventListener("blur", hepsiniBırak);
  DAR.addEventListener("change", daralınca);
  window.addEventListener("scroll", şeritYokla, { passive: true });
  const dinlemeBitir = çalanıDinle(n => {
    kök.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) kök.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });

  tuşlarıKur();
  seçiciKur();
  çiz();
  return {
    kapat() {
      hepsiniBırak();
      clearTimeout(yankı);
      dinlemeBitir();
      document.removeEventListener("keydown", aşağı);
      document.removeEventListener("keyup", yukarı);
      window.removeEventListener("blur", hepsiniBırak);
      DAR.removeEventListener("change", daralınca);
      window.removeEventListener("scroll", şeritYokla);
    },
  };
}
