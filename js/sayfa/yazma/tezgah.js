import { el, makamBilgi, TEZGAH_ADI, tezgâhSatırı } from "../../ortak.js";
import * as klasik from "../tezgah.js";
import { perdeCetveli, tezhip } from "./rehber.js";

export function aç(kap, naz, arg) {
  const geçici = el("div");
  const kl = klasik.aç(geçici, naz, arg);
  const kök = geçici.querySelector(".tezgâh");
  kök.classList.add("y-tezgâh");
  const baş = kök.querySelector(".tezgâh-baş");
  baş.replaceWith(el("header", { sınıf: "serlevha" },
    el("p", { sınıf: "serlevha-üst" }, "Terkîb"), el("h2", {}, "Tezgâh"), tezhip(),
    el("p", { sınıf: "serlevha-alt" }, "Durak, orta, tiz ve iki çeşniden üçünü seçin; kalanı kendiliğinden gelir.")));
  const [dizi, güçlü] = kök.querySelectorAll(".tezgâh-adım");
  dizi.querySelector("h3").textContent = "Dizinin terkîbi";
  güçlü.querySelector("h3").textContent = "Güçlü";
  dizi.querySelector(".ipucu").textContent = "Soldaki sütun perdeler, sağdaki kollar çeşnilerdir. Seçtiğiniz kutu kilitlenir; en çok üç kilit.";

  const netice = kök.querySelector(".tezgâh-netice");
  const düzelt = () => {
    const kap2 = netice.querySelector(".netice-sağ .merdiven-kap");
    if (!kap2) return;
    const kod = decodeURIComponent(location.hash.replace(/^#\/tezgah\/?/, ""));
    const satır = tezgâhSatırı(naz, kod);
    if (!satır) return;
    const ö = naz.özel(satır);
    const b = makamBilgi(ö, TEZGAH_ADI);
    kap2.replaceWith(el("h4", { sınıf: "bölüm-başı" }, "Perde cetveli"), perdeCetveli(ö, b));
    netice.querySelector(".netice-sağ .lejant")?.remove();
    const nb = netice.querySelector(".netice-baş");
    if (nb) nb.replaceWith(el("header", { sınıf: "serlevha netice-serlevha" }, el("p", { sınıf: "serlevha-üst" }, "Netice"), el("h3", {}, "Tezgâh makamı"), tezhip()));
  };
  const gözcü = new MutationObserver(düzelt);
  gözcü.observe(netice, { childList: true });
  düzelt();
  kap.append(kök);
  return { kapat() { gözcü.disconnect(); kl?.kapat?.(); } };
}
