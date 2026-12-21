import { el, makamBilgi, komaAdı, seçiliMakam, TEZGAH_ADI, tezgâhSatırı, aralıkHarfi } from "../../ortak.js";
import * as klasik from "../klavye.js";
import { perdeCetveli, tezhip } from "./rehber.js";

export function aç(kap, naz, arg) {
  let n = naz;
  if (arg?.startsWith("tezgâh:")) {
    const satır = tezgâhSatırı(naz, arg.slice(7));
    if (satır) n = naz.özel(satır);
  }
  const geçici = el("div");
  const kl = klasik.aç(geçici, naz, arg);
  const kök = geçici.querySelector(".klavye");
  const araç = kök.querySelector(".araç-çubuğu");
  const şimdi = kök.querySelector(".şimdi");
  const ızgara = kök.querySelector(".ızgara");
  const yardım = kök.querySelector(".yardım");
  const seçici = araç.querySelector("select");

  const başAd = el("h2", {});
  const başAlt = el("p", { sınıf: "serlevha-alt" });
  const serlevha = el("header", { sınıf: "serlevha" }, el("p", { sınıf: "serlevha-üst" }, "Klavye"), başAd, tezhip(), başAlt);
  const cetvelKap = el("div", { sınıf: "klavye-cetvel" });
  const izYazı = el("p", { sınıf: "iz-yazı", "aria-live": "off" });
  let iz = [];
  let b = null;

  function makamıÇiz() {
    const isim = seçiliMakam();
    b = makamBilgi(n, isim);
    başAd.textContent = isim === TEZGAH_ADI ? "Tezgâh makamı" : isim;
    başAlt.textContent = "Aralıklar: " + [...b.m.aralık].map(aralıkHarfi).map(h => h || "·").join(" ");
    cetvelKap.replaceChildren(perdeCetveli(n, b));
    iz = [];
    izÇiz();
  }
  function izÇiz() {
    izYazı.replaceChildren(...(iz.length
      ? [el("span", { sınıf: "iz-baş" }, "Çalınanlar: "), ...iz.flatMap((a, i) => [i ? " · " : "", el("span", {}, a)])]
      : [el("span", { sınıf: "iz-baş" }, "Çalınan perdeler burada satır satır yazılır.")]));
  }

  let önceki = new Set();
  const gözcü = new MutationObserver(() => {
    const şimdiki = new Set([...ızgara.querySelectorAll(".tuş.basık")].map(t => Number(t.dataset.koma)));
    for (const k of şimdiki) if (!önceki.has(k)) { iz.push(komaAdı(n, k)); if (iz.length > 24) iz.shift(); }
    if ([...şimdiki].some(k => !önceki.has(k))) izÇiz();
    önceki = şimdiki;
    cetvelKap.querySelectorAll(".bağ").forEach(x => {
      const c = Number(x.dataset.koma);
      x.classList.toggle("çalıyor", [...şimdiki].some(k => b && ((k - c) % b.cevrim + b.cevrim) % b.cevrim === 0));
    });
  });
  gözcü.observe(ızgara, { subtree: true, attributes: true, attributeFilter: ["class"] });
  seçici.addEventListener("change", () => setTimeout(makamıÇiz));

  yardım.querySelector("summary").textContent = "Usûl: nasıl çalınır?";
  kök.classList.add("y-klavye");
  kök.replaceChildren(serlevha, el("div", { sınıf: "amel klavye-amel" }, ...araç.childNodes), el("div", { sınıf: "şimdi-çerçeve" }, şimdi), ızgara,
    el("h3", { sınıf: "bölüm-başı" }, "Perde cetveli"), cetvelKap, izYazı,
    el("button", { sınıf: "bağlantı iz-sil", onclick: () => { iz = []; izÇiz(); } }, "satırı sil"), yardım);
  kap.append(kök);
  makamıÇiz();
  return { kapat() { gözcü.disconnect(); kl?.kapat?.(); } };
}
