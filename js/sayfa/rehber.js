import {
  el, makamBilgi, perdeAdı, komaAdı, seyirNotaları, seçiliMakam, makamSeç, kıyasOku, kıyasYaz,
  aralıkHarfi, rol, makamSeçici, notaÇal, lejant, merdivenÇiz, çeşniYerleri,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { tasfiye, çeşniYazısı, bulunmaEki, trSirala } from "../nazariyat.js";

export const MAKAM_NOTU = {
  Çargah: { tasnif: "Basit", kullanım: "Halk mûsikisinde kullanılır, klasik mûsikide pek kullanılmaz. Dinî mûsikide Çârgâh denen dizi, çârgâhta Zirgüleli Hicaz'dır.", geçki: "Çârgâh üstünde Hicaz göstermek âdettir." },
  Buselik: { tasnif: "Basit", kullanım: "İlahi." },
  Kürdi: { tasnif: "Basit", kullanım: "Kendi yeri olan dügâhta çok az kullanılmıştır, dinî mûsikide de nadirdir.", geçki: "Rastta Bûselik çeşnili asma karar, küçük bir Nihavend geçkisidir. Çârgâhta da kalınır." },
  Rast: { tasnif: "Basit", kullanım: "İkindi ezanı. Kıraat ve ilahi. Itrî'nin Na't-ı Şerîf'i bu makamdadır.", duygu: "Ağırbaşlı, ihtişamlı, dinî.", geçki: "Dügâhta Uşşak, segâhta Segâh yahut Ferahnâk çeşnisiyle asma karar." },
  Uşşak: { tasnif: "Basit", kullanım: "Öğle ezanı. Kıraat. İlahi, şarkı ve türküde çok yaygın.", duygu: "Ağırbaşlı, dinî ve coşkulu.", geçki: "En mühim asma kararı segâhta, sonra rastta. Çârgâhta sık kalınırsa Uşşak-Hûzî olur." },
  Hüseyni: { tasnif: "Basit", kullanım: "Selâ, çoğu zaman dilkeşhâverân geçkisiyle; cenaze selâsı. Kıraat, ilahi ve Enderun usulü teravih.", geçki: "En mühim asma kararı çârgâhta, sonra segâhta." },
  Neva: { tasnif: "Basit", kullanım: "İlahi, Mevlevî âyini (Dede Efendi).", duygu: "Lirik, dinî ve tasavvufî.", geçki: "Eviçte ve segâhta Segâh, rastta Rast çeşnisiyle kalışlar." },
  Hicaz: { tasnif: "Basit", kullanım: "Yatsı ezanı. Kıraat, aşr, ilahi ve Mevlevî âyini.", geçki: "Hicaz ailesi içinde: Hümâyun, Uzzâl, Zirgüleli Hicaz. Rastta Nikriz çeşnisiyle kalış." },
  Hümayun: { tasnif: "Basit", kullanım: "İlahi.", geçki: "Hicaz ailesi içinde: Hicaz, Uzzâl, Zirgüleli Hicaz. Rastta Nikriz çeşnisiyle kalış." },
  Uzzal: { tasnif: "Basit", geçki: "Nevâda Bûselik çeşnisiyle Hümâyun'a, nevâda Rast çeşnisiyle Hicaz'a, hüseynîde Hicaz çeşnisiyle Zirgüleli Hicaz'a." },
  ZirgüleliHicaz: { tasnif: "Basit", kullanım: "Kendi yeri olan dügâhta pek az kullanılmıştır.", geçki: "Nevâda Rast çeşnisiyle Hicaz'a, nevâda Bûselik çeşnisiyle Hümâyun'a, hüseynîde Uşşak çeşnisiyle Uzzâl'a." },
  Karcığar: { tasnif: "Basit", kullanım: "Köçekçe, şarkı, türkü ve ilahi.", duygu: "Hareketli, coşkun.", geçki: "Çârgâhta Nikriz, segâhta Hüzzam çeşnisiyle asma karar. Rasta inilirse Sûzinâk'a geçilir." },
  Acemaşiran: { tasnif: "Arel'e göre şed (Çârgâh'ın acemaşirana göçürülmüşü), TDV'ye göre mürekkeb", kullanım: "Sabah ezanında geçki. İlahi, Mevlevî âyini, Enderun usulü teravih.", geçki: "Meyanda çoğu zaman Sabâ." },
  Saba: { tasnif: "Mürekkeb", kullanım: "Sabah ezanı, onunla özdeşleşmiştir. Kıraat, ilahi, Mevlevî âyini, Enderun usulü teravih.", duygu: "Hüzünlü.", geçki: "Çârgâh üstünde Zirgüleli Hicaz. Segâh ve rastta kalışlar. Gerdâniyede Hicaz da yapılır, fazla ısrar edilmez." },
  Segah: { tasnif: "Mürekkeb", kullanım: "Akşam ezanı. Bayram tekbiri ve salavat (Itrî). Kıraat, ilahi ve Mevlevî âyini (Itrî).", geçki: "Araya Müstear çeşnisi katılırsa Müstear olur." },
  Nihavend: { tasnif: "Şed (Bûselik'in rasta göçürülmüşü)", kullanım: "Ara sıra ikindi yahut sabah ezanı. Kıraat.", geçki: "Kısa bir Neveser geçkisi." },
  Suzinak: { tasnif: "Basit", kullanım: "İlahi.", geçki: "Çârgâhta Nikriz, segâhta Hüzzam çeşnisiyle asma karar. Dügâhta kalınırsa Karcığar'a, üst çeşni değişirse Rast'a geçilir." },
  Bayati: { tasnif: "Uşşak'la aynı dizi, seyirde ayrılır", kullanım: "İlahi, Mevlevî âyini.", duygu: "Uşşak'tan daha berrak ve renkli.", geçki: "En çok Karcığar. Meyanda Acem, Karcığar, Gerdâniye yahut Muhayyer." },
  Isfahan: { tasnif: "TDV'ye göre iki çeşit: basit ve mürekkeb", kullanım: "Enderun usulü teravih ilahileri.", duygu: "Tasavvufî, lirik.", geçki: "Segâhta sık kalınır. Mürekkebinde dügâhta ara ara Rast dörtlüsü yapılır." },
  Tahir: { tasnif: "TDV'ye göre basit (Nevâ'nın inici şekli)", kullanım: "Çoğu türkü.", geçki: "Muhayyerde Uşşak, nevâda Rast çeşnisiyle kalışlar. Muhayyer makamına benzemesin diye hüseynîde kalınmaz." },
  Muhayyer: { tasnif: "TDV'ye göre basit (Hüseynî'nin inici şekli)", kullanım: "İlahi.", geçki: "Muhayyerde ve hüseynîde Uşşak çeşnisiyle kalışlar." },
  Gülizar: { tasnif: "TDV'ye göre iki çeşit: basit (Hüseynî'nin inici şekli) ve mürekkeb", kullanım: "Halk mûsikisi ve ilahi.", geçki: "Mürekkebinde sona doğru Karcığar." },
  Sultaniyegah: { tasnif: "Şed (Bûselik'in yegâha göçürülmüş inici şekli)", kullanım: "Çoğu şarkı.", geçki: "Rastta küçük bir Nihavend geçkisi." },
  Mahur: { tasnif: "Şed (Çârgâh'ın rasta göçürülmüş inici şekli). TDV'ye göre büyük eserlerde mürekkebdir", kullanım: "Çoğu şarkı.", geçki: "Büyük eserlerde Rast, Hüseynî ve Bayâtî." },
  Hicazkar: { tasnif: "Şed (Zirgüleli Hicaz'ın rasta göçürülmüş inici şekli)", kullanım: "Çoğu şarkı; köçekçe de vardır.", geçki: "Çârgâhta Nikriz, segâhta Hüzzam çeşnisiyle asma karar. Acem perdesi kullanılırsa çârgâhta Bûselik." },
  Kürdilihicazkar: { tasnif: "Arel'e göre şed (Kürdî'nin rasta göçürülmüş inici şekli). TDV'ye göre hem şed hem mürekkeb kullanılır", kullanım: "Çoğu şarkı.", geçki: "Mürekkeb şekillerinde Hicazkâr yahut Arazbâr'dan sonra rastta Kürdî ile karar." },
  Şedaraban: { tasnif: "Arel'e göre şed (Zirgüleli Hicaz'ın yegâha göçürülmüşü). TDV'ye göre klasik eserlerde mürekkebdir", geçki: "Rastta Neveser." },
  Suzidil: { tasnif: "Şed (Zirgüleli Hicaz'ın hüseynî aşirana göçürülmüşü). TDV'ye göre tizde Hümâyun dizisiyle genişlerse mürekkeb olur", kullanım: "Çoğu şarkı." },
  Evcara: { tasnif: "Arel'e göre şed (Zirgüleli Hicaz'ın ırağa göçürülmüşü). TDV mürekkeb saymayı daha uygun bulur", geçki: "Eviçte Segâh ve Müstear çeşnileri." },
  Müstear: { tasnif: "Mürekkeb", geçki: "Segâh seyrine ara ara Müstear çeşnisi katılır." },
  Hüzzam: { tasnif: "Mürekkeb", kullanım: "İlahi, Mevlevî âyini (Dede Efendi).", geçki: "Rastta kalınırsa Sûzinâk, dügâhta kalınırsa Karcığar." },
  Nikriz: { tasnif: "Mürekkeb", kullanım: "Türkü, zeybek, şarkı.", duygu: "Yiğitlik, kahramanlık.", geçki: "Hicaz, Uzzâl ve Hümâyun. Rast ve Uşşak'a da kolayca geçilir." },
  Neveser: { tasnif: "Mürekkeb", geçki: "Pestte yegâhta Şedaraban, tizde nevâda Hümâyun dizisiyle genişler." },
  Eviç: { tasnif: "Mürekkeb. Ezgi'ye göre Segâh'ın şeddi", kullanım: "Kıraat, ramazan ilahisi, Enderun usulü teravih.", geçki: "Dügâhta Uşşak kalışı belirgindir. Nevâda Rast ve Bûselik çeşnisiyle de kalınır." },
  Irak: { tasnif: "Mürekkeb. Ezgi'ye göre Segâh'ın şeddi", kullanım: "Ramazan gecelerinin temcidi. İlahi.", duygu: "Ağırbaşlı, dinî.", geçki: "Daha çok pestte gezinir. Nevâda Bûselik, segâhta Segâh, dügâhta Hicaz çeşnisiyle asma karar." },
  Bestenigar: { tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Dede Efendi). Şarkıda çok yaygın.", geçki: "Sabâ'dan sonra ırakta Segâh dörtlüsüyle karar." },
  Muhayyerkürdi: { tasnif: "TDV'ye göre mürekkeb; bugün çoğu zaman yalnız inici Kürdî dizisi olarak kullanılır", kullanım: "Çoğu şarkı; türkü de vardır.", geçki: "Mürekkebinde Muhayyer'den sonra dügâhta Kürdî ile karar." },
  Gerdaniye: { tasnif: "Mürekkeb", kullanım: "Çoğu türkü.", geçki: "Gerdâniyeden inen Rast, ardından dügâhta Hüseynî." },
  Pençgah: { tasnif: "Mürekkeb", kullanım: "Az kullanılmıştır. En eski Mevlevî âyinlerinden biri bu makamdadır.", geçki: "Isfahan, Bayâtî, Nevâ ve Rast karışık kullanılır, Rast'la karar verilir." },
  Sazkar: { tasnif: "Mürekkeb", geçki: "Rast seyri içinde segâhta Segâh, dügâhta Uşşak çeşnisiyle sık kalışlar." },
  Rehavi: { tasnif: "Mürekkeb. Basit denen çeşidi, TDV'ye göre Rast'tan ibarettir", geçki: "Rast ile Bayâtî birlikte kullanılır. Karara giderken yegâha inmek âdettir." },
  Zavil: { tasnif: "Mürekkeb", geçki: "Mahur'la başlar, ortada ve sonda Nikriz'e geçer." },
  Yegah: { tasnif: "Mürekkeb", kullanım: "Çoğu şarkı.", geçki: "Nevâ'dan sonra yegâhta Rast ile karar." },
  Nişaburek: { tasnif: "Mürekkeb; şed sayanlar da vardır", kullanım: "Çoğu şarkı.", geçki: "En mühim asma kararı nîm hicazda. Bûselikte Nişâbur, hüseynîde Rast çeşnisiyle de kalınır." },
  Ferahfeza: { tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Dede Efendi).", geçki: "Acemaşîran'dan sonra yegâhta Bûselik ile karar. Nevâda Bûselik kalışı belirgindir." },
  Acem: { tasnif: "Mürekkeb", kullanım: "İlahi.", geçki: "Güçlüleri acem ve nevâdır." },
  Arazbar: { tasnif: "Mürekkeb", geçki: "Güçlüleri gerdâniye ve çârgâhtır. Karcığarlı karar geçki değil, makamın aslındandır." },
  Bayatiaraban: { tasnif: "Mürekkeb", duygu: "Karcığar'dan daha parlak ve neşeli.", geçki: "Meyanda Muhayyer, Acem, Arazbâr yahut tiz durakta Sabâ." },
  Dilkeside: { kullanım: "Mevlevî âyini (Ahmet Avni Konuk)." },
  Dügah: { tasnif: "Mürekkeb", kullanım: "Tevşih, ilahi (Dede Efendi).", geçki: "Güçlüsü çârgâhtır. Sabâ'dan Zirgüleli Hicaz'a geçilirken dügâhta kalınır." },
  Ferahnak: { tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Rifat Bey), ilahi, şarkı.", geçki: "Nevâda Rast çeşnisiyle yarım karar. Hüseynîde Bûselik, nîm hicazda Hicaz, segâhta Ferahnâk, dügâhta ve yegâhta Rast çeşnisiyle kalışlar." },
  Hisar: { tasnif: "Mürekkeb", kullanım: "İlahi (Dede Efendi). Klasik beste ve semâi.", geçki: "Hüseynîde Zirgüleli Hicaz çeşnisiyle yarım karar. Sonra Hüseynî'nin kalışları: nevâda Rast ve Bûselik, çârgâhta Çârgâh, segâhta Segâh." },
  Maye: { tasnif: "Mürekkeb", kullanım: "Çok az kullanılmıştır. Mevlevî âyini (Zekâi Dede).", geçki: "Nevâda yarım karar. Bugün Rast, Uşşak, Segâh, Mâhur ve Bayâtî içinde kısa geçki olarak yaşar." },
  Şehnaz: { tasnif: "Mürekkeb", kullanım: "Şarkı, tevşih, ilahi.", geçki: "Muhayyerde Bûselik çeşnisiyle yarım karar, hüseynîde Hicaz çeşnisiyle kalış. Nevâda Nikriz, Bûselik ve Rast, rastta Nikriz çeşnisiyle de kalınır." },
  Şevkefza: { tasnif: "Mürekkeb", geçki: "Gerdâniyede Hicaz çeşnisiyle yarım karar, çârgâhta Zirgüleli Hicaz çeşnisiyle kalış. Acemde ve kürdîde Nikriz çeşnisi de gösterilir." },
};
export const notÇiz = isim => {
  const n = MAKAM_NOTU[isim];
  return n ? el("dl", { sınıf: "makam-notu" }, [["Tasnif", n.tasnif], ["Kullanım", n.kullanım], ["Duygu", n.duygu], ["Geçki ve kalışlar", n.geçki]]
    .filter(([, d]) => d).map(([b, d]) => el("div", {}, el("dt", {}, b), el("dd", {}, /[.]$/.test(d) ? d : d + ".")))) : null;
};

export const BEKLEYEN_NOT = {
  Acem: "Acem perdesindeki Çârgâh beşlisiyle başlar, Bayâtî seyriyle inip dügâhta karar verir. Seyri inicidir.",
  Arazbar: "Çârgâhta Rast beşlisiyle başlar, Karcığar gibi inip dügâhta karar verir. Seyri inicidir.",
  Bayatiaraban: "Araban dizisiyle, nevâdaki Hicaz'la başlar, Bayâtî çeşnisiyle dügâhta karar verir. Seyri inicidir.",
  Dilkeside: "Ahmet Avni Konuk'un icat ettiği makamdır, yegâhta karar verir. Tarifini veren bir nazariyat kaynağına henüz rastlanmadı.",
  Dügah: "Sabâ'ya Zirgüleli Hicaz'ın pest tarafı karışır, karar dügâhta mutlaka Zirgüleli Hicaz'la verilir. Rauf Yektâ'ya göre ise Sabâ'dan sonra dügâhta Segâh yapmaktır. Seyri inicidir.",
  Ferahnak: "Nevâda Rast, nîm hicazda Hicaz, segâhta Ferahnâk, dügâhta Rast çeşnilerinden inip ırakta Ferahnâk beşlisiyle karar verir. Seyri inicidir.",
  Hisar: "Hüseynîdeki Zirgüleli Hicaz'la başlar, Hüseynî dizisine geçip dügâhta karar verir. Güçlüsü hüseynî, seyri inici-çıkıcıdır.",
  Maye: "Segâh ile Uşşak'ın birbirine geçkili kullanılmasıdır, iki çeşittir. Segâh Mâye Segâh'la başlar, Uşşak'a geçer, segâhta karar verir. Dügâh Mâye bunun tersidir, dügâhta karar verir. Yalnız Mâye denince ilki anlaşılır. Seyri çıkıcıdır.",
  Revnaknüma: "Elde Ahmet Avni Konuk'un bir eseri vardır, orada ırakta karar verir. Tarifini veren bir nazariyat kaynağına henüz rastlanmadı.",
  Şehnaz: "Hüseynîdeki Hümâyun'la başlar, dügâhtaki Hicaz ailesine (Hümâyun, Hicaz, Uzzâl, daha az Zirgüleli Hicaz) iner ve Hicaz çeşnisiyle dügâhta karar verir. Güçlüleri muhayyer ve hüseynî, seyri inicidir.",
  Şevkefza: "Çârgâhtaki Zirgüleli Hicaz'la başlar, Acemaşîran dizisine iner ve acemaşîranda Nikriz beşlisiyle karar verir. Bazı eserlerde bu son iki parçadan biri bulunmaz. Seyri inicidir.",
  Zinciran: "Tarifini veren güvenilir bir kaynağa henüz rastlanmadı.",
};
export const HAZIRLANIYOR = "Bu makamın dizisi ve sesi hazırlanıyor.";

export function aç(kap, naz, arg) {
  let bekleyen = naz.hazırlanan.includes(arg) ? arg : null;
  let sekme = sessionStorage.getItem("makamlab.rehberSekme") || "makam";
  if (arg.startsWith("karşılaştır")) {
    sekme = "kıyas";
    const l = arg.split(":")[1]?.split(",").filter(i => naz.dizi.some(r => r.isim === i));
    if (l?.length) kıyasYaz(l);
  } else if (arg && naz.dizi.some(r => r.isim === arg)) {
    makamSeç(arg);
    sekme = "makam";
  }
  if (bekleyen) sekme = "makam";
  if (!naz.dizi.some(r => r.isim === seçiliMakam())) makamSeç("Rast");

  const ara = el("input", { type: "search", placeholder: "Makam ara…", "aria-label": "Makam ara", sınıf: "arama" });
  let düzen = localStorage.getItem("makamlab.rehberDüzen") === "aile" ? "aile" : "alfabe";
  const düzenSeçici = el("select", { "aria-label": "Sırala" },
    el("option", { value: "alfabe" }, "Alfabetik"), el("option", { value: "aile" }, "Ailelere göre"));
  düzenSeçici.value = düzen;
  düzenSeçici.addEventListener("change", () => { düzen = düzenSeçici.value; localStorage.setItem("makamlab.rehberDüzen", düzen); listeÇiz(); });
  const liste = el("div", { sınıf: "liste-gövde" });
  const çekmeceKapat = () => { yan.classList.remove("açık"); perde.classList.remove("açık"); document.body.classList.remove("çekmece-açık"); };
  const çekmeceAç = () => { yan.classList.add("açık"); perde.classList.add("açık"); document.body.classList.add("çekmece-açık"); };
  const yan = el("aside", { sınıf: "yan", "aria-label": "Makamlar" },
    el("div", { sınıf: "çekmece-baş" }, el("span", {}, "Makamlar"),
      el("button", { sınıf: "çekmece-kapat", onclick: çekmeceKapat, "aria-label": "Kapat" }, "✕")),
    ara, el("label", { sınıf: "liste-düzen" }, "Sırala ", düzenSeçici), liste);
  const perde = el("div", { sınıf: "çekmece-perde", onclick: çekmeceKapat });
  const açıcı = el("button", { sınıf: "çekmece-açıcı", onclick: çekmeceAç });
  const sekmeÇubuğu = el("div", { sınıf: "sekmeler", role: "tablist" });
  const içerik = el("div", { sınıf: "içerik" });
  kap.append(el("div", { sınıf: "rehber" }, yan, perde, el("section", { sınıf: "ana-bölme" }, açıcı, sekmeÇubuğu, içerik)));
  const kaçış = e => { if (e.key === "Escape") çekmeceKapat(); };
  document.addEventListener("keydown", kaçış);

  function seç(u) {
    if (sekme === "kıyas") {
      const l = kıyasOku();
      kıyasYaz(l.includes(u) ? l.filter(x => x !== u) : [...l, u]);
    } else {
      bekleyen = naz.hazırlanan.includes(u) ? u : null;
      if (!bekleyen) makamSeç(u);
      history.replaceState(null, "", "#/rehber/" + encodeURIComponent(u));
      çekmeceKapat();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    çiz();
  }

  function listeÇiz() {
    const süz = tasfiye(ara.value);
    const kıyas = new Set(kıyasOku());
    const seçili = bekleyen ?? seçiliMakam();
    liste.replaceChildren();
    const öbekler = new Map(düzen === "aile" ? naz.gövdeAileleri() : [[null, naz.makamSırası()]]);
    if (sekme !== "kıyas") öbekler.set("Hazırlananlar", trSirala(naz.hazırlanan));
    for (const [aile, üyeler] of öbekler) {
      const görünür = üyeler.filter(u => !süz || tasfiye(u).includes(süz));
      if (!görünür.length) continue;
      if (aile) liste.append(el("h3", {}, aile === "Diğer" || aile === "Hazırlananlar" ? aile : aile + " ailesi"));
      liste.append(el("ul", {}, görünür.map(u => {
        const etkin = sekme === "kıyas" ? kıyas.has(u) : u === seçili;
        return el("li", {}, el("button", {
          sınıf: "makam-düğme" + (etkin ? " etkin" : ""), "aria-pressed": etkin ? "true" : "false", onclick: () => seç(u),
        }, sekme === "kıyas" ? (etkin ? "✓ " : "+ ") : "", u));
      })));
    }
    if (!liste.children.length) liste.append(el("p", { sınıf: "ipucu" }, "Eşleşen makam yok."));
  }

  function sekmeÇiz() {
    sekmeÇubuğu.replaceChildren(...[["makam", "Makam"], ["kıyas", "Karşılaştır"]].map(([k, a]) =>
      el("button", {
        role: "tab", "aria-selected": sekme === k ? "true" : "false", sınıf: sekme === k ? "seçili" : "",
        onclick: () => { sekme = k; sessionStorage.setItem("makamlab.rehberSekme", k); çiz(); },
      }, a)));
  }

  function makamÇiz() {
    if (bekleyen) {
      history.replaceState(null, "", "#/rehber/" + encodeURIComponent(bekleyen));
      içerik.replaceChildren(el("header", { sınıf: "makam-baş" }, el("h2", {}, bekleyen)),
        BEKLEYEN_NOT[bekleyen] ? el("p", {}, BEKLEYEN_NOT[bekleyen]) : "", notÇiz(bekleyen) ?? "", el("p", { sınıf: "ipucu" }, HAZIRLANIYOR));
      return;
    }
    const isim = seçiliMakam();
    history.replaceState(null, "", "#/rehber/" + encodeURIComponent(isim));
    const b = makamBilgi(naz, isim), m = b.m;
    const [alt, üst] = naz.çeşniler(isim);
    const ikiz = naz.dizİkizleri(isim);
    const son = m.perdeler.length - 1;

    const başlık = el("header", { sınıf: "makam-baş" },
      el("h2", {}, isim),
      m.aile ? el("p", { sınıf: "aile" }, m.aile.split(",").map(a => a.trim()).join(" ve ") + " ailesinden") : null,
      notÇiz(isim),
      ikiz.length ? el("p", { sınıf: "ikizler" }, "Perdece ikizi: ", ikiz.map(i => el("button", { sınıf: "rozet", onclick: () => seç(i) }, i))) : null);

    const yerler = (() => { try { return çeşniYerleri(naz, naz.satır(isim)); } catch { return []; } })();
    const çeşniBağları = alan => {
      const l = yerler.filter(y => y.alan === alan);
      if (!l.length) return null;
      return l.flatMap((y, i) => {
        const yer = komaAdı(naz, y.koma);
        const metin = çeşniYazısı(y.isim) + (y.demir ? ` (${yer}${bulunmaEki(yer)})` : "");
        const bağ = el("a", { sınıf: "çeşni-bağ", href: "#/cesni/" + encodeURIComponent(y.isim + ":" + yer), title: `${yer} üzerinde çeşni sayfasında aç` }, metin);
        return i ? [" + ", bağ] : [bağ];
      });
    };
    const künye = el("dl", { sınıf: "künye" }, [
      ["Durak", m.durak, "durak"], ["Güçlü", m.güçlü, "güçlü"], ["Yeden", m.yeden, "yeden"],
      ["Tiz durak", m.tiz || perdeAdı(naz, m.perdeler[son]), ""], ["Seyir", m.seyir, ""],
    ].map(([a, d, r]) => el("div", { sınıf: "künye-öğe " + r }, el("dt", {}, a), el("dd", {}, d ?? "—"))),
      el("div", { sınıf: "künye-çeşniler" },
        el("div", { sınıf: "künye-öğe" }, el("dt", {}, "Alt çeşni"), el("dd", {}, çeşniBağları("alt") ?? alt)),
        el("div", { sınıf: "künye-öğe" }, el("dt", {}, "Üst çeşni"), el("dd", {}, çeşniBağları("üst") ?? üst))));

    const düğmeler = el("div", { sınıf: "düğmeler" },
      el("button", { sınıf: "birincil", onclick: () => sıraÇal(seyirNotaları(naz, b, "seyir")) }, "▶ Seyri çal"),
      el("button", { onclick: () => sıraÇal(seyirNotaları(naz, b, "çık")) }, "↗ Çıkış"),
      el("button", { onclick: () => sıraÇal(seyirNotaları(naz, b, "in")) }, "↘ İniş"),
      el("button", { onclick: sus }, "■ Sus"),
      el("a", { sınıf: "düğme", href: "#/klavye/" + encodeURIComponent(isim) }, "⌨ Klavyede çal"));

    const merdiven = merdivenÇiz(naz, b);

    const tablo = el("table", { sınıf: "perde-tablo" },
      el("thead", {}, el("tr", {}, ["Derece", "Perde", "Yazım", "Duraktan koma", "Sent", "Sonraki aralık"].map(x => el("th", { scope: "col" }, x)))),
      el("tbody", {}, m.perdeler.map((p, i) => {
        const k = b.komalar[i];
        const sonraki = i < son ? b.komalar[i + 1] - k : null;
        return el("tr", { sınıf: rol(b, k), "data-koma": k, onclick: () => notaÇal(k) },
          el("td", {}, i + 1), el("td", { sınıf: "perde-ad" }, perdeAdı(naz, p)), el("td", { sınıf: "yazım" }, p),
          el("td", {}, k - b.durakK), el("td", {}, Math.round((k - b.durakK) * 1200 / 53)),
          el("td", {}, sonraki == null ? "" : `${aralıkHarfi(m.aralık[i]) || "·"} · ${sonraki} koma`));
      })));

    içerik.replaceChildren(...[başlık, künye, düğmeler,
      el("h3", { sınıf: "ara-başlık" }, "Dizi"), el("div", { sınıf: "merdiven-kap" }, merdiven), lejant(),
      b.ayrık.length ? el("p", { sınıf: "ipucu" }, "Alternatif perdeler aynı dereceye düşen ikinci çeşniden gelir: ", b.ayrık.map(p => perdeAdı(naz, p)).join(", "), ".") : null,
      el("details", { sınıf: "tablo-ayrıntı" }, el("summary", {}, "Perde tablosu"), el("div", { sınıf: "tablo-kap" }, tablo))].filter(Boolean));
  }

  function kıyasÇiz() {
    const seçili = kıyasOku().filter(i => naz.dizi.some(r => r.isim === i));
    history.replaceState(null, "", "#/rehber/" + encodeURIComponent("karşılaştır:" + seçili.join(",")));
    const ekle = makamSeçici(naz, "", v => {
      if (v && !seçili.includes(v)) { kıyasYaz([...seçili, v]); çiz(); }
    }, "+ Makam ekle");
    const çipler = el("div", { sınıf: "çipler" },
      seçili.map(i => el("span", { sınıf: "çip" }, i,
        el("button", { "aria-label": i + " makamını çıkar", onclick: () => { kıyasYaz(seçili.filter(x => x !== i)); çiz(); } }, "×"))),
      ekle,
      seçili.length ? el("button", { sınıf: "metin-düğme", onclick: () => { kıyasYaz([]); çiz(); } }, "Temizle") : null);
    if (!seçili.length) {
      içerik.replaceChildren(çipler, el("p", { sınıf: "ipucu" }, "Soldaki listeden yahut yukarıdan makam seçerek karşılaştırmaya ekleyin."));
      return;
    }
    const bil = seçili.map(i => makamBilgi(naz, i));
    const komalar = [...new Set(bil.flatMap(b => b.komalar))].sort((a, b) => b - a);
    const thead = el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Perde"), bil.map(b =>
      el("th", { scope: "col" }, el("button", { sınıf: "sütun-baş", title: b.isim + " seyrini çal", onclick: () => sıraÇal(seyirNotaları(naz, b, "seyir")) }, "▶ ", b.isim)))));
    const tbody = el("tbody", {}, komalar.map(k => {
      const var_ = bil.map(b => b.komalar.includes(k));
      return el("tr", { sınıf: var_.every(Boolean) ? "ortak" : "ayrışan", "data-koma": k },
        el("th", { scope: "row" }, el("button", { sınıf: "satır-ad", onclick: () => notaÇal(k) }, komaAdı(naz, k))),
        bil.map((b, j) => el("td", { sınıf: var_[j] ? "var " + rol(b, k) : "" },
          var_[j] ? el("button", { sınıf: "nokta", onclick: () => notaÇal(k), "aria-label": komaAdı(naz, k) }, "●") : "")));
    }));
    const tfoot = el("tfoot", {}, [
      ["Alt çeşni", b => naz.çeşniler(b.isim)[0]],
      ["Üst çeşni", b => naz.çeşniler(b.isim)[1]],
      ["Aralıklar", b => [...b.m.aralık].map(aralıkHarfi).map(h => h || "·").join(" ")],
    ].map(([a, f]) => el("tr", {}, el("th", { scope: "row" }, a), bil.map(b => el("td", {}, f(b))))));
    içerik.replaceChildren(çipler,
      el("div", { sınıf: "tablo-kap" }, el("table", { sınıf: "kıyas" }, thead, tbody, tfoot)),
      lejant(),
      el("p", { sınıf: "ipucu" }, "Renkli satırlar yalnız bazı makamlarda bulunan perdelerdir. Seçimleriniz bu tarayıcıda saklanır."));
  }

  function çiz() {
    sekmeÇiz();
    listeÇiz();
    açıcı.replaceChildren(sekme === "kıyas"
      ? el("span", {}, "＋ Makam ekle / çıkar")
      : el("span", {}, el("small", {}, "Makam"), " ", el("b", {}, seçiliMakam())), el("span", { sınıf: "ok", "aria-hidden": "true" }, "▾"));
    (sekme === "kıyas" ? kıyasÇiz : makamÇiz)();
  }

  ara.addEventListener("input", listeÇiz);
  const dinlemeyiBırak = çalanıDinle(n => {
    içerik.querySelectorAll(".çalıyor").forEach(x => x.classList.remove("çalıyor"));
    if (n?.koma != null) içerik.querySelectorAll(`[data-koma="${n.koma}"]`).forEach(x => x.classList.add("çalıyor"));
  });
  çiz();
  return { kapat() { dinlemeyiBırak(); çekmeceKapat(); document.removeEventListener("keydown", kaçış); } };
}
