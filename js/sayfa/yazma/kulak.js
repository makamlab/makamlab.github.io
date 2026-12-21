import { el } from "../../ortak.js";
import * as klasik from "../kulak.js";
import { tezhip } from "./rehber.js";

const sicilOku = ad => {
  try { return JSON.parse(localStorage.getItem("makamlab.skor." + ad)) || { doğru: 0, toplam: 0 }; } catch { return { doğru: 0, toplam: 0 }; }
};

export function aç(kap, naz, arg) {
  const geçici = el("div");
  const kl = klasik.aç(geçici, naz, arg);
  const kök = geçici.querySelector(".kulak");
  kök.classList.add("y-kulak");
  kök.querySelector("h2").replaceWith(el("header", { sınıf: "serlevha" },
    el("p", { sınıf: "serlevha-üst" }, "İmtihan"), el("h2", {}, "Kulak eğitimi"), tezhip(),
    el("p", { sınıf: "serlevha-alt" }, "Dinleyin, tanıyın, sicilinize yazılsın.")));

  const sicil = el("dl", {});
  const sicilÇiz = () => sicil.replaceChildren(...[["makam", "Makam bulma"], ["aralık", "Aralık tanıma"]].map(([k, a]) => {
    const s = sicilOku(k);
    const oran = s.toplam ? Math.round(s.doğru * 100 / s.toplam) : null;
    return el("div", { sınıf: "hâşiye-not" }, el("dt", {}, a),
      el("dd", {}, s.toplam ? [el("b", {}, `${s.doğru} / ${s.toplam}`), ` doğru (%${oran})`] : el("i", {}, "henüz kayıt yok")));
  }));
  const usul = el("div", { sınıf: "hâşiye-not" }, el("dt", {}, "Usûl"),
    el("dd", {}, "Soruyu dinleyin, şıklardan birini seçin. İlk cevabınız sicile yazılır; yanlışta kalan şıklardan seçmeye devam edebilirsiniz."));
  const hâşiye = el("aside", { sınıf: "hâşiye", "aria-label": "Sicil" }, el("p", { sınıf: "hâşiye-başlık" }, "Sicil"), sicil, el("dl", {}, usul));

  const gövde = el("div", { sınıf: "ana-metin" }, ...[...kök.childNodes]);
  kök.replaceChildren(el("div", { sınıf: "sayfa-düzen" }, gövde, hâşiye));
  const gözcü = new MutationObserver(sicilÇiz);
  gözcü.observe(gövde, { subtree: true, characterData: true, childList: true });
  sicilÇiz();
  kap.append(kök);
  return { kapat() { gözcü.disconnect(); kl?.kapat?.(); } };
}
