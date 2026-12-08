import { nazariyatYükle } from "./nazariyat.js";
import { el } from "./ortak.js";
import { sesDüzeyi, sesDüzeyiOku, sus } from "./ses.js";
import * as rehber from "./sayfa/rehber.js";
import * as klavye from "./sayfa/klavye.js";
import * as akort from "./sayfa/akort.js";
import * as kulak from "./sayfa/kulak.js";

const SAYFALAR = {
  rehber: { ad: "Makam Rehberi", kısa: "Rehber", modül: rehber },
  klavye: { ad: "Klavye", kısa: "Klavye", modül: klavye },
  akort: { ad: "Akort", kısa: "Akort", modül: akort, beta: true },
  kulak: { ad: "Kulak Eğitimi", kısa: "Kulak", modül: kulak },
};

const BETA = (() => {
  const p = new URLSearchParams(location.search);
  if (p.has("beta")) {
    if (p.get("beta") === "0") localStorage.removeItem("makamlab.beta");
    else localStorage.setItem("makamlab.beta", "1");
  }
  return localStorage.getItem("makamlab.beta") === "1";
})();
const açık = k => SAYFALAR[k] && (BETA || !SAYFALAR[k].beta);

let naz = null, etkin = null;
const kap = document.getElementById("sayfa");
const gezinti = document.getElementById("gezinti");

function gezintiKur() {
  gezinti.replaceChildren(...Object.entries(SAYFALAR).filter(([k]) => açık(k)).map(([k, s]) =>
    el("a", { href: "#/" + k, "data-sayfa": k }, el("span", { sınıf: "uzun" }, s.ad), el("span", { sınıf: "kısa" }, s.kısa),
      s.beta ? el("sup", { sınıf: "beta-im" }, "beta") : null)));
  const düzey = el("input", { type: "range", min: "0", max: "1.5", step: "0.05", value: String(sesDüzeyiOku()), "aria-label": "Ses düzeyi" });
  düzey.addEventListener("input", () => sesDüzeyi(Number(düzey.value)));
  document.getElementById("ses-ayar").replaceChildren(
    el("label", { sınıf: "düzey", title: "Ses düzeyi" }, el("span", { "aria-hidden": "true" }, "🔊"), düzey),
    el("button", { sınıf: "sus", onclick: sus, title: "Sus (Esc)", "aria-label": "Sus" }, "■"));
}

function yönlen() {
  const [ad, ...kalan] = location.hash.replace(/^#\/?/, "").split("/");
  const sayfa = açık(ad) ? ad : "rehber";
  try { etkin?.kapat?.(); } catch (e) { console.error(e); }
  sus();
  kap.replaceChildren();
  const arg = kalan.length ? decodeURIComponent(kalan.join("/")) : "";
  try {
    etkin = SAYFALAR[sayfa].modül.aç(kap, naz, arg) || null;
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
