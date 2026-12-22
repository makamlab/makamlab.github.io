import { nazariyatYükle } from "./nazariyat.js";
import { el } from "./ortak.js";
import { sesDüzeyi, sesDüzeyiOku, sus } from "./ses.js";
import * as rehber from "./sayfa/rehber.js";
import * as klavye from "./sayfa/klavye.js";
import * as cesni from "./sayfa/cesni.js";
import * as deneme from "./sayfa/deneme.js";
import * as perdeler from "./sayfa/perdeler.js";
import * as kulak from "./sayfa/kulak.js";
import * as akort from "./sayfa/akort.js";
import * as yRehber from "./sayfa/yazma/rehber.js";
import * as yKlavye from "./sayfa/yazma/klavye.js";
import * as yCesni from "./sayfa/yazma/cesni.js";
import * as yKulak from "./sayfa/yazma/kulak.js";

const SAYFALAR = {
  rehber: { ad: "Makamlar", modül: rehber, yazma: yRehber, tema: "rehber" },
  cesni: { ad: "Çeşniler", modül: cesni, yazma: yCesni, tema: "cesni" },
  perdeler: { ad: "Perdeler", modül: perdeler },
  tezgah: { ad: "Tezgâh", modül: deneme },
  klavye: { ad: "Klavye", modül: klavye, yazma: yKlavye, tema: "klavye" },
  kulak: { ad: "Eğitim", modül: kulak, yazma: yKulak, tema: "kulak", beta: true },
  akort: { ad: "Akort", modül: akort, beta: true },
};
const ESKİ_ADRES = { deneme: "tezgah", makamlar: "rehber", cesniler: "cesni" };

const SİMGELER = {
  rehber: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H10c1.1 0 2 .9 2 2v14c0-.8-.7-1.5-1.5-1.5h-5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v14c0-.8.7-1.5 1.5-1.5h5c.8 0 1.5-.7 1.5-1.5z"/>',
  klavye: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M12 5v14M16 5v14"/><path d="M8 5v8M12 5v8" stroke-width="3.2"/>',
  akort: '<path d="M4 18a8 8 0 0 1 16 0"/><path d="M12 18l4-7"/><circle cx="12" cy="18" r="1.3" fill="currentColor"/>',
  cesni: '<path d="M5 19l4-6 4 3 6-9"/><circle cx="5" cy="19" r="1.3" fill="currentColor"/><circle cx="9" cy="13" r="1.3" fill="currentColor"/><circle cx="13" cy="16" r="1.3" fill="currentColor"/><circle cx="19" cy="7" r="1.3" fill="currentColor"/>',
  kulak: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.6"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.2-1.2 1.6-1.6 2.6"/>',
  tezgah: '<path d="M3 19h18M6 19v-8M12 19V7M18 19v-5"/><circle cx="6" cy="9" r="2" fill="currentColor"/><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="18" cy="12" r="2" fill="currentColor"/>',
  perdeler: '<path d="M3 12h18M6 7v10M10 9.500v5M14 7v10M18 9.500v5"/>',
};

const BETA = (() => {
  for (const a of ["beta", "tasarim", "tasarimSecici"]) localStorage.removeItem("makamlab." + a);
  const p = new URLSearchParams(location.search);
  if (p.has("beta")) {
    if (p.get("beta") === "0") for (const a of ["beta", "tasarim", "tasarimSecici"]) sessionStorage.removeItem("makamlab." + a);
    else sessionStorage.setItem("makamlab.beta", "1");
  }
  return sessionStorage.getItem("makamlab.beta") === "1";
})();
const açık = k => SAYFALAR[k] && (BETA || !SAYFALAR[k].beta);

const TASARIMLAR = { yazma: "Yazma eser", klasik: "Klasik", sade: "Sade", panel: "Panel", cetvel: "Cetvel", mesk: "Meşk" };
const TEMA_MODÜLÜ = { cetvel: () => import("./tema/cetvel.js"), mesk: () => import("./tema/mesk.js") };
const temaSayfaları = {};
const VARSAYILAN_TASARIM = "yazma";
function tasarımKur() {
  if (!BETA) return;
  const p = new URLSearchParams(location.search);
  if (p.has("tasarim")) {
    const t = p.get("tasarim");
    if (t === "0") { sessionStorage.removeItem("makamlab.tasarim"); sessionStorage.setItem("makamlab.tasarimSecici", "0"); }
    else { sessionStorage.removeItem("makamlab.tasarimSecici"); if (TASARIMLAR[t]) sessionStorage.setItem("makamlab.tasarim", t); }
  }
  const uygula = t => {
    if (!TASARIMLAR[t]) t = VARSAYILAN_TASARIM;
    const eski = document.getElementById("tasarım-stil");
    const yol = t === "klasik" ? null : `css/tasarim-${t}.css`;
    if (eski?.getAttribute("href") !== yol) {
      eski?.remove();
      if (yol) document.head.append(el("link", { rel: "stylesheet", id: "tasarım-stil", href: yol }));
    }
    document.documentElement.dataset.tasarim = t;
    if (t === VARSAYILAN_TASARIM) sessionStorage.removeItem("makamlab.tasarim");
    else sessionStorage.setItem("makamlab.tasarim", t);
    seçici?.querySelectorAll("button").forEach(b => b.classList.toggle("seçili", b.dataset.t === t));
    if (naz) yönlen();
  };
  let seçici = null;
  if (sessionStorage.getItem("makamlab.tasarimSecici") !== "0") {
    seçici = el("div", { sınıf: "tasarım-seçici", role: "group", "aria-label": "Tasarım" },
      el("span", {}, "Tasarım"),
      Object.entries(TASARIMLAR).map(([t, a]) => el("button", { "data-t": t, onclick: () => uygula(t) }, a)),
      el("button", { sınıf: "kapat", title: "Seçiciyi gizle", "aria-label": "Seçiciyi gizle", onclick: () => { sessionStorage.setItem("makamlab.tasarimSecici", "0"); seçici.remove(); } }, "✕"));
    document.body.append(seçici);
  }
  uygula(sessionStorage.getItem("makamlab.tasarim"));
}
let naz = null, etkin = null;
tasarımKur();

const kap = document.getElementById("sayfa");
const gezinti = document.getElementById("gezinti");

function gezintiKur() {
  gezinti.replaceChildren(...Object.entries(SAYFALAR).filter(([k]) => açık(k)).map(([k, s]) => {
    const simge = el("span", { sınıf: "nav-simge", "aria-hidden": "true" });
    simge.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SİMGELER[k]}</svg>`;
    return el("a", { href: "#/" + k, "data-sayfa": k }, simge, el("span", {}, s.ad),
      s.beta ? el("sup", { sınıf: "beta-im" }, "beta") : null);
  }));
  const düzey = el("input", { type: "range", min: "0", max: "1.5", step: "0.05", value: String(sesDüzeyiOku()), "aria-label": "Ses düzeyi" });
  düzey.addEventListener("input", () => sesDüzeyi(Number(düzey.value)));
  const sesKap = document.getElementById("ses-ayar");
  const hoparlör = el("button", { sınıf: "hoparlör", title: "Ses düzeyi", "aria-label": "Ses düzeyi", "aria-expanded": "false",
    onclick: e => { e.stopPropagation(); const a = sesKap.classList.toggle("açık"); hoparlör.setAttribute("aria-expanded", String(a)); } }, "🔊");
  document.addEventListener("click", e => { if (!sesKap.contains(e.target)) { sesKap.classList.remove("açık"); hoparlör.setAttribute("aria-expanded", "false"); } });
  sesKap.replaceChildren(
    hoparlör,
    el("label", { sınıf: "düzey", title: "Ses düzeyi" }, el("span", { "aria-hidden": "true" }, "🔊"), düzey),
    el("button", { sınıf: "sus", onclick: sus, title: "Sus (Esc)", "aria-label": "Sus" }, "■"));
}

async function temaYükle() {
  const t = document.documentElement.dataset.tasarim;
  if (TEMA_MODÜLÜ[t] && !temaSayfaları[t]) temaSayfaları[t] = await TEMA_MODÜLÜ[t]();
}

let sefer = 0;
async function yönlen() {
  const bu = ++sefer;
  try { await temaYükle(); } catch (e) { console.error(e); }
  if (bu !== sefer) return;
  let [ad, ...kalan] = location.hash.replace(/^#\/?/, "").split("/");
  ad = ESKİ_ADRES[ad] ?? ad;
  const sayfa = açık(ad) ? ad : "rehber";
  try { etkin?.kapat?.(); } catch (e) { console.error(e); }
  document.getElementById("ses-ayar").classList.remove("açık");
  sus();
  kap.replaceChildren();
  const arg = kalan.length ? decodeURIComponent(kalan.join("/")) : "";
  try {
    const s = SAYFALAR[sayfa];
    const t = document.documentElement.dataset.tasarim;
    const modül = (t === "yazma" && s.yazma) || temaSayfaları[t]?.[s.tema] || s.modül;
    etkin = modül.aç(kap, naz, arg) || null;
  } catch (e) {
    console.error(e);
    kap.append(el("p", { sınıf: "hata" }, "Bu sayfa açılırken bir hata oldu: " + e.message));
  }
  gezinti.querySelectorAll("a").forEach(a => a.toggleAttribute("aria-current", a.dataset.sayfa === sayfa));
  document.title = SAYFALAR[sayfa].ad + " · MakamLab";
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") sus();
});

async function başla() {
  gezintiKur();
  try {
    naz = await nazariyatYükle(".");
  } catch (e) {
    kap.replaceChildren(el("p", { sınıf: "hata" }, "Veri dosyaları okunamadı. Site bir sunucu üzerinden açılmalı (dosyayı doğrudan açmak çalışmaz)."));
    console.error(e);
    return;
  }
  window.addEventListener("hashchange", yönlen);
  yönlen();
}

başla();
