import {
  el, makamBilgi, perdeAdı, komaAdı, seyirNotaları, seçiliMakam, makamSeç, kıyasOku, kıyasYaz,
  aralıkHarfi, rol, makamSeçici, notaÇal, lejant, merdivenÇiz, çeşniYerleri,
} from "../ortak.js";
import { sıraÇal, sus, çalanıDinle } from "../ses.js";
import { tasfiye, çeşniYazısı, bulunmaEki, trSirala } from "../nazariyat.js";

export const MAKAM_NOTU = {
  Çargah: { mana: "Farsça “dördüncü yer”.", tasnif: "Basit", kullanım: "Halk mûsikisinde kullanılır, klasik mûsikide pek kullanılmaz. Dinî mûsikide [Çârgâh] denen dizi, {çârgâh}ta [Zirgüleli Hicaz]'dır.", geçki: "{çârgâh} üstünde <Hicaz> göstermek âdettir." },
  Buselik: { mana: "Şair Ebû Selîk'in adından.", tasnif: "Basit", kullanım: "İlahi." },
  Kürdi: { mana: "“Kürtlere ait”.", tasnif: "Basit", kullanım: "Kendi yeri olan {dügâh}ta çok az kullanılmıştır, dinî mûsikide de nadirdir.", geçki: "{rast}ta <Bûselik> çeşnili asma karar, küçük bir [Nihavend] geçkisidir. {çârgâh}ta da kalınır." },
  Rast: { mana: "Farsça “doğru, düz”.", tasnif: "Basit", kullanım: "İkindi ezanı. Kıraat ve ilahi. Itrî'nin Na't-ı Şerîf'i bu makamdadır.", duygu: "Ağırbaşlı, ihtişamlı, dinî.", geçki: "{dügâh}ta <Uşşak>, {segâh}ta <Segâh> yahut <Ferahnâk> çeşnisiyle asma karar." },
  Uşşak: { mana: "Arapça “âşıklar”.", tasnif: "Basit", kullanım: "Öğle ezanı. Kıraat. İlahi, şarkı ve türküde çok yaygın.", duygu: "Ağırbaşlı, dinî ve coşkulu.", geçki: "En mühim asma kararı {segâh}ta, sonra {rast}ta. {çârgâh}ta sık kalınırsa Uşşak-Hûzî olur." },
  Hüseyni: { mana: "Hüseyin adından. Arapça hüseyn “küçük güzel” demektir.", tasnif: "Basit", kullanım: "Selâ, çoğu zaman [Dilkeşhâverân] geçkisiyle; cenaze selâsı. Kıraat, ilahi ve Enderun usulü teravih.", geçki: "En mühim asma kararı {çârgâh}ta, sonra {segâh}ta." },
  Neva: { mana: "Farsça “nağme, ses, âhenk”.", tasnif: "Basit", kullanım: "İlahi, Mevlevî âyini (Dede Efendi).", duygu: "Lirik, dinî ve tasavvufî.", geçki: "{eviç}te ve {segâh}ta <Segâh>, {rast}ta <Rast> çeşnisiyle kalışlar." },
  Hicaz: { mana: "Hicaz bölgesinin adından.", tasnif: "Basit", kullanım: "Yatsı ezanı. Kıraat, aşr, ilahi ve Mevlevî âyini.", geçki: "[Hicaz] ailesi içinde: [Hümâyun], [Uzzâl], [Zirgüleli Hicaz]. {rast}ta <Nikriz> çeşnisiyle kalış." },
  Hümayun: { mana: "Farsça “kutlu; padişaha ait”.", tasnif: "Basit", kullanım: "İlahi.", geçki: "[Hicaz] ailesi içinde: [Hicaz], [Uzzâl], [Zirgüleli Hicaz]. {rast}ta <Nikriz> çeşnisiyle kalış." },
  Uzzal: { tasnif: "Basit", geçki: "{nevâ}da <Bûselik> çeşnisiyle [Hümâyun]'a, {nevâ}da <Rast> çeşnisiyle [Hicaz]'a, {hüseynî}de <Hicaz> çeşnisiyle [Zirgüleli Hicaz]'a." },
  ZirgüleliHicaz: { mana: "Zirgüle, Farsça zengûleden: “küçük çıngırak, def”.", tasnif: "Basit", kullanım: "Kendi yeri olan {dügâh}ta pek az kullanılmıştır.", geçki: "{nevâ}da <Rast> çeşnisiyle [Hicaz]'a, {nevâ}da <Bûselik> çeşnisiyle [Hümâyun]'a, {hüseynî}de <Uşşak> çeşnisiyle [Uzzâl]'a." },
  Karcığar: { mana: "Kökü bilinmiyor.", tasnif: "Basit", kullanım: "Köçekçe, şarkı, türkü ve ilahi.", duygu: "Hareketli, coşkun.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar. {rast}a inilirse [Sûzinâk]'a geçilir." },
  Acemaşiran: { mana: "{acemaşiran} perdesinin adından.", tasnif: "Arel'e göre şed ([Çârgâh]'ın {acemaşiran}a göçürülmüşü), TDV'ye göre mürekkeb", kullanım: "Sabah ezanında geçki. İlahi, Mevlevî âyini, Enderun usulü teravih.", geçki: "Meyanda çoğu zaman [Sabâ]." },
  Saba: { mana: "Arapça “tan yeli”.", tasnif: "Mürekkeb", kullanım: "Sabah ezanı, onunla özdeşleşmiştir. Kıraat, ilahi, Mevlevî âyini, Enderun usulü teravih.", duygu: "Hüzünlü.", geçki: "{çârgâh} üstünde <Zirgüleli Hicaz>. {segâh} ve {rast}ta kalışlar. {gerdâniye}de <Hicaz> da yapılır, fazla ısrar edilmez." },
  Segah: { mana: "Farsça “üçüncü yer”.", tasnif: "Mürekkeb", kullanım: "Akşam ezanı. Bayram tekbiri ve salavat (Itrî). Kıraat, ilahi ve Mevlevî âyini (Itrî).", geçki: "Araya <Müstear> çeşnisi katılırsa [Müstear] olur." },
  Nihavend: { mana: "İran'daki Nihâvend şehrinin adından.", tasnif: "Şed ([Bûselik]'in {rast}a göçürülmüşü)", kullanım: "Ara sıra ikindi yahut sabah ezanı. Kıraat.", geçki: "Kısa bir [Neveser] geçkisi." },
  Suzinak: { mana: "Farsça “ateşli, yakıcı”.", tasnif: "Basit", kullanım: "İlahi.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar. {dügâh}ta kalınırsa [Karcığar]'a, üst çeşni değişirse [Rast]'a geçilir." },
  Bayati: { mana: "Oğuzların Bayat boyunun adından geldiği söylenir.", tasnif: "[Uşşak]'la aynı dizi, seyirde ayrılır", kullanım: "İlahi, Mevlevî âyini.", duygu: "[Uşşak]'tan daha berrak ve renkli.", geçki: "En çok [Karcığar]. Meyanda [Acem], [Karcığar], [Gerdâniye] yahut [Muhayyer]." },
  Isfahan: { mana: "İran'daki İsfahan şehrinin adından.", tasnif: "TDV'ye göre iki çeşit: basit ve mürekkeb", kullanım: "Enderun usulü teravih ilahileri.", duygu: "Tasavvufî, lirik.", geçki: "{segâh}ta sık kalınır. Mürekkebinde {dügâh}ta ara ara <Rast> dörtlüsü yapılır." },
  Tahir: { mana: "Arapça “temiz”. Makamın eski adı Baba Tâhir'dir.", tasnif: "TDV'ye göre basit ([Nevâ]'nın inici şekli)", kullanım: "Çoğu türkü.", geçki: "{muhayyer}de <Uşşak>, {nevâ}da <Rast> çeşnisiyle kalışlar. [Muhayyer] makamına benzemesin diye {hüseynî}de kalınmaz." },
  Muhayyer: { mana: "Arapça “seçmekte serbest”.", tasnif: "TDV'ye göre basit ([Hüseynî]'nin inici şekli)", kullanım: "İlahi.", geçki: "{muhayyer}de ve {hüseynî}de <Uşşak> çeşnisiyle kalışlar." },
  Gülizar: { mana: "“Gül yanaklı”.", tasnif: "TDV'ye göre iki çeşit: basit ([Hüseynî]'nin inici şekli) ve mürekkeb", kullanım: "Halk mûsikisi ve ilahi.", geçki: "Mürekkebinde sona doğru [Karcığar]." },
  Sultaniyegah: { mana: "“Sultana ait [Yegâh]”. Dede Efendi'nin II. Mahmud'a ithafen koyduğu ad.", tasnif: "Şed ([Bûselik]'in {yegâh}a göçürülmüş inici şekli)", kullanım: "Çoğu şarkı.", geçki: "{rast}ta küçük bir [Nihavend] geçkisi." },
  Mahur: { tasnif: "Şed ([Çârgâh]'ın {rast}a göçürülmüş inici şekli). TDV'ye göre büyük eserlerde mürekkebdir", kullanım: "Çoğu şarkı.", geçki: "Büyük eserlerde [Rast], [Hüseynî] ve [Bayâtî]." },
  Hicazkar: { mana: "[Hicaz] adına Farsça -kâr eki getirilmiştir.", tasnif: "Şed ([Zirgüleli Hicaz]'ın {rast}a göçürülmüş inici şekli)", kullanım: "Çoğu şarkı; köçekçe de vardır.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar. {acem} perdesi kullanılırsa {çârgâh}ta <Bûselik>." },
  Kürdilihicazkar: { mana: "[Kürdî] ve [Hicazkâr] adlarından.", tasnif: "Arel'e göre şed ([Kürdî]'nin {rast}a göçürülmüş inici şekli). TDV'ye göre hem şed hem mürekkeb kullanılır", kullanım: "Çoğu şarkı.", geçki: "Mürekkeb şekillerinde [Hicazkâr] yahut [Arazbâr]'dan sonra {rast}ta <Kürdî> ile karar." },
  Şedaraban: { mana: "“Araban'ın şeddi”, yani göçürülmüşü. Araban, Farsça “def”ten gelir.", tasnif: "Arel'e göre şed ([Zirgüleli Hicaz]'ın {yegâh}a göçürülmüşü). TDV'ye göre klasik eserlerde mürekkebdir", geçki: "{rast}ta [Neveser]." },
  Suzidil: { mana: "Farsça “gönül ateşi”.", tasnif: "Şed ([Zirgüleli Hicaz]'ın {hüseynî aşiran}a göçürülmüşü). TDV'ye göre tizde [Hümâyun] dizisiyle genişlerse mürekkeb olur", kullanım: "Çoğu şarkı." },
  Evcara: { mana: "“Doruğu süsleyen”.", tasnif: "Arel'e göre şed ([Zirgüleli Hicaz]'ın {ırağ}a göçürülmüşü). TDV mürekkeb saymayı daha uygun bulur", geçki: "{eviç}te <Segâh> ve <Müstear> çeşnileri." },
  Müstear: { mana: "Arapça “ödünç, eğreti”. [Segâh] seyrine katılan çeşniden dolayı.", tasnif: "Mürekkeb", geçki: "[Segâh] seyrine ara ara <Müstear> çeşnisi katılır." },
  Hüzzam: { mana: "Kökü şüphelidir.", tasnif: "Mürekkeb", kullanım: "İlahi, Mevlevî âyini (Dede Efendi).", geçki: "{rast}ta kalınırsa [Sûzinâk], {dügâh}ta kalınırsa [Karcığar]." },
  Nikriz: { tasnif: "Mürekkeb", kullanım: "Türkü, zeybek, şarkı.", duygu: "Yiğitlik, kahramanlık.", geçki: "[Hicaz], [Uzzâl] ve [Hümâyun]. [Rast] ve [Uşşak]'a da kolayca geçilir." },
  Neveser: { mana: "“Yeni eser”.", tasnif: "Mürekkeb", geçki: "Pestte {yegâh}ta [Şedaraban], tizde {nevâ}da [Hümâyun] dizisiyle genişler." },
  Eviç: { mana: "Arapça “doruk, en yüksek nokta”.", tasnif: "Mürekkeb. Ezgi'ye göre [Segâh]'ın şeddi", kullanım: "Kıraat, ramazan ilahisi, Enderun usulü teravih.", geçki: "{dügâh}ta <Uşşak> kalışı belirgindir. {nevâ}da <Rast> ve <Bûselik> çeşnisiyle de kalınır." },
  Irak: { mana: "Irak ülkesinin adından.", tasnif: "Mürekkeb. Ezgi'ye göre [Segâh]'ın şeddi", kullanım: "Ramazan gecelerinin temcidi. İlahi.", duygu: "Ağırbaşlı, dinî.", geçki: "Daha çok pestte gezinir. {nevâ}da <Bûselik>, {segâh}ta <Segâh>, {dügâh}ta <Hicaz> çeşnisiyle asma karar." },
  Bestenigar: { mana: "Farsça beste “bağlanmış” ve nigâr “resim gibi güzel sevgili”den.", tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Dede Efendi). Şarkıda çok yaygın.", geçki: "[Sabâ]'dan sonra {ırak}ta <Segâh> dörtlüsüyle karar." },
  Muhayyerkürdi: { mana: "[Muhayyer] ve [Kürdî] adlarından.", tasnif: "TDV'ye göre mürekkeb; bugün çoğu zaman yalnız inici [Kürdî] dizisi olarak kullanılır", kullanım: "Çoğu şarkı; türkü de vardır.", geçki: "Mürekkebinde [Muhayyer]'den sonra {dügâh}ta <Kürdî> ile karar." },
  Gerdaniye: { mana: "Farsça gerden, yani “boyun”dan.", tasnif: "Mürekkeb", kullanım: "Çoğu türkü.", geçki: "{gerdâniye}den inen [Rast], ardından {dügâh}ta [Hüseynî]." },
  Pençgah: { mana: "Farsça “beşinci yer”.", tasnif: "Mürekkeb", kullanım: "Az kullanılmıştır. En eski Mevlevî âyinlerinden biri bu makamdadır.", geçki: "[Isfahan], [Bayâtî], [Nevâ] ve [Rast] karışık kullanılır, [Rast]'la karar verilir." },
  Sazkar: { mana: "Farsça “uygun”.", tasnif: "Mürekkeb", geçki: "[Rast] seyri içinde {segâh}ta <Segâh>, {dügâh}ta <Uşşak> çeşnisiyle sık kalışlar." },
  Rehavi: { mana: "“Urfa'ya ait”.", tasnif: "Mürekkeb. Basit denen çeşidi, TDV'ye göre [Rast]'tan ibarettir", geçki: "[Rast] ile [Bayâtî] birlikte kullanılır. Karara giderken {yegâh}a inmek âdettir." },
  Zavil: { mana: "Zâbul ülkesinin adından.", tasnif: "Mürekkeb", geçki: "[Mahur]'la başlar, ortada ve sonda [Nikriz]'e geçer." },
  Yegah: { mana: "Farsça “birinci yer”.", tasnif: "Mürekkeb", kullanım: "Çoğu şarkı.", geçki: "[Nevâ]'dan sonra {yegâh}ta <Rast> ile karar." },
  Nişaburek: { mana: "“Küçük Nişâbur”; Nişâbur İran'da bir şehirdir.", tasnif: "Mürekkeb; şed sayanlar da vardır", kullanım: "Çoğu şarkı.", geçki: "En mühim asma kararı {nîm hicaz}da. {bûselik}te Nişâbur, {hüseynî}de <Rast> çeşnisiyle de kalınır." },
  Ferahfeza: { mana: "“Ferah arttıran”.", tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Dede Efendi).", geçki: "[Acemaşîran]'dan sonra {yegâh}ta <Bûselik> ile karar. {nevâ}da <Bûselik> kalışı belirgindir." },
  Acem: { mana: "“İranlı; Arap olmayan”. Makam, adını muhtemelen {acem} perdesinden alır.", tasnif: "Mürekkeb", kullanım: "İlahi.", geçki: "Güçlüleri {acem} ve {nevâ}dır." },
  Arazbar: { tasnif: "Mürekkeb", geçki: "Güçlüleri {gerdâniye} ve {çârgâh}tır. [Karcığar]lı karar geçki değil, makamın aslındandır." },
  Bayatiaraban: { mana: "[Bayâtî] ve Araban adlarından. Araban, Farsça “def”ten gelir.", tasnif: "Mürekkeb", duygu: "[Karcığar]'dan daha parlak ve neşeli.", geçki: "Meyanda [Muhayyer], [Acem], [Arazbâr] yahut tiz durakta [Sabâ]." },
  Dilkeside: { mana: "Farsça dil “gönül” ve keşîde “çekilmiş”ten.", kullanım: "Mevlevî âyini (Ahmet Avni Konuk)." },
  Dügah: { mana: "Farsça “ikinci yer”.", tasnif: "Mürekkeb", kullanım: "Tevşih, ilahi (Dede Efendi).", geçki: "Güçlüsü {çârgâh}tır. [Sabâ]'dan [Zirgüleli Hicaz]'a geçilirken {dügâh}ta kalınır." },
  Ferahnak: { mana: "“Ferah dolu”.", tasnif: "Mürekkeb", kullanım: "Mevlevî âyini (Rifat Bey), ilahi, şarkı.", geçki: "{nevâ}da <Rast> çeşnisiyle yarım karar. {hüseynî}de <Bûselik>, {nîm hicaz}da <Hicaz>, {segâh}ta <Ferahnâk>, {dügâh}ta ve {yegâh}ta <Rast> çeşnisiyle kalışlar." },
  Hisar: { mana: "Arapça “kale”.", tasnif: "Mürekkeb", kullanım: "İlahi (Dede Efendi). Klasik beste ve semâi.", geçki: "{hüseynî}de <Zirgüleli Hicaz> çeşnisiyle yarım karar. Sonra [Hüseynî]'nin kalışları: {nevâ}da <Rast> ve <Bûselik>, {çârgâh}ta <Çârgâh>, {segâh}ta <Segâh>." },
  Maye: { mana: "Farsça “asıl, öz”.", tasnif: "Mürekkeb", kullanım: "Çok az kullanılmıştır. Mevlevî âyini (Zekâi Dede).", geçki: "{nevâ}da yarım karar. Bugün [Rast], [Uşşak], [Segâh], [Mâhur] ve [Bayâtî] içinde kısa geçki olarak yaşar." },
  Şehnaz: { tasnif: "Mürekkeb", kullanım: "Şarkı, tevşih, ilahi.", geçki: "{muhayyer}de <Bûselik> çeşnisiyle yarım karar, {hüseynî}de <Hicaz> çeşnisiyle kalış. {nevâ}da <Nikriz>, <Bûselik> ve <Rast>, {rast}ta <Nikriz> çeşnisiyle de kalınır." },
  Şevkefza: { mana: "“Şevk arttıran”.", tasnif: "Mürekkeb", geçki: "{gerdâniye}de <Hicaz> çeşnisiyle yarım karar, {çârgâh}ta <Zirgüleli Hicaz> çeşnisiyle kalış. {acem}de ve {kürdî}de <Nikriz> çeşnisi de gösterilir." },
  Dilkeşhaveran: { mana: "Farsça dilkeş “gönül çeken” ve hâverân “doğu ile batı”dan. Hâverân, Horasan'da bir yer adı da olabilir.", tasnif: "Mürekkeb", kullanım: "Selâda [Hüseynî] içinde geçki olarak çok yaygın. TDV misalleri arasında meşhur sabâ selâsını da sayar.", geçki: "{hüseynî}de <Uşşak> çeşnisiyle yarım karar, {dügâh}ta <Hüseynî> çeşnisiyle kalış. [Hüseynî]'nin öteki kalışları da yapılır: {nevâ}da <Rast> yahut <Bûselik>, {çârgâh}ta <Çârgâh>, {segâh}ta <Segâh> yahut <Ferahnâk>. Girişte ara ara {nîm hicaz} karışır. Sonunda {ırak}ta <Segâh> dörtlüsüyle karar." },
  Revnaknüma: { mana: "“Parlaklık gösteren”." },
};
const ÇEŞNİ_YERİ = {
  çargah: ["çargah,5", "çargah"], buselik: ["buselik,5", "dügâh"], kürdi: ["kürdi,4", "dügâh"], rast: ["rast,5", "rast"],
  uşşak: ["uşşak,4", "dügâh"], bayati: ["uşşak,4", "dügâh"], hüseyni: ["hüseyni,5", "dügâh"], hicaz: ["hicaz,4", "dügâh"],
  zirgülelihicaz: ["hicaz,5", "dügâh"], segah: ["segah,5", "segâh"], hüzzam: ["hüzzam,5", "segâh"], nikriz: ["nikriz,5", "rast"],
  ferahnak: ["ferahnak,5", "ırak"], müstear: ["mustear,5", "segâh"],
};
const ÇEŞNİLER = new Map(Object.entries(ÇEŞNİ_YERİ).map(([k, v]) => [tasfiye(k), v]));
export function metinÇiz(naz, metin, { kendi = null, serHarf = false } = {}) {
  if (!metin) return null;
  const perdeBul = ad => { const t = tasfiye(ad.replace("ırağ", "ırak")); return [...naz.komadanIsme.values()].map(a => String(a).trim()).find(a => tasfiye(a) === t); };
  const makamBul = ad => { const t = tasfiye(ad.replace(/^(Segâh|Dügâh) (?=Mâye)/, "")); return [...naz.dizi.map(r => r.isim), ...naz.hazırlanan].find(i => tasfiye(i) === t); };
  let yer = null, baş = serHarf;
  const yaz = s => {
    if (!baş || !s) return s;
    baş = false;
    return [el("span", { sınıf: "ser-harf" }, s[0].toLocaleUpperCase("tr")), s.slice(1)];
  };
  const bağ = (tür, adres, s) => (adres ? el("a", { sınıf: "ad " + tür, href: adres }, yaz(s)) : el("span", { sınıf: "ad " + tür }, yaz(s)));
  return metin.split(/(\[[^\]]*\]|<[^>]*>|\{[^}]*\})/).map((p, i, l) => {
    if (!/^[[<{]/.test(p)) { if (/[.;]/.test(p)) yer = null; return yaz(p); }
    const [s, açık] = p.slice(1, -1).split(":");
    if (p[0] === "{") {
      yer = perdeBul(s);
      return bağ("ad-perde", yer && "#/perdeler/" + encodeURIComponent(yer), s);
    }
    if (p[0] === "[") {
      const m = makamBul(s);
      return bağ("ad-makam", m && m !== kendi && "#/rehber/" + encodeURIComponent(m), s);
    }
    const [ç, doğal] = ÇEŞNİLER.get(tasfiye(s)) ?? [];
    const sayı = /^ dörtlü/.test(l[i + 1]) ? 4 : /^ beşli/.test(l[i + 1]) ? 5 : null;
    return bağ("ad-çeşni", ç && "#/cesni/" + encodeURIComponent((sayı ? ç.replace(/\d$/, sayı) : ç) + ":" + ((açık && perdeBul(açık)) ?? yer ?? doğal)), s);
  });
}
export const notÇiz = (naz, isim) => {
  const n = MAKAM_NOTU[isim];
  return n ? el("dl", { sınıf: "makam-notu" }, [["Mana", n.mana], ["Tasnif", n.tasnif], ["Kullanım", n.kullanım], ["Duygu", n.duygu], ["Geçki ve kalışlar", n.geçki]]
    .filter(([, d]) => d).map(([b, d]) => el("div", {}, el("dt", {}, b), el("dd", {}, metinÇiz(naz, /[.]$/.test(d) ? d : d + ".", { kendi: isim }))))) : null;
};

export const BEKLEYEN_NOT = {
  Acem: "{acem} perdesindeki <Çârgâh> beşlisiyle başlar, [Bayâtî] seyriyle inip {dügâh}ta karar verir. Seyri inicidir.",
  Arazbar: "{çârgâh}ta <Rast> beşlisiyle başlar, [Karcığar] gibi inip {dügâh}ta karar verir. Seyri inicidir.",
  Bayatiaraban: "Araban dizisiyle, {nevâ}daki <Hicaz>'la başlar, <Bayâtî:dügâh> çeşnisiyle {dügâh}ta karar verir. Seyri inicidir.",
  Dilkeside: "Ahmet Avni Konuk'un icat ettiği makamdır, {yegâh}ta karar verir. Tarifini veren bir nazariyat kaynağına henüz rastlanmadı.",
  Dügah: "[Sabâ]'ya [Zirgüleli Hicaz]'ın pest tarafı karışır, karar {dügâh}ta mutlaka [Zirgüleli Hicaz]'la verilir. Rauf Yektâ'ya göre ise [Sabâ]'dan sonra {dügâh}ta <Segâh> yapmaktır. Seyri inicidir.",
  Ferahnak: "{nevâ}da <Rast>, {nîm hicaz}da <Hicaz>, {segâh}ta <Ferahnâk>, {dügâh}ta <Rast> çeşnilerinden inip {ırak}ta <Ferahnâk> beşlisiyle karar verir. Seyri inicidir.",
  Hisar: "{hüseynî}deki [Zirgüleli Hicaz]'la başlar, [Hüseynî] dizisine geçip {dügâh}ta karar verir. Güçlüsü {hüseynî}, seyri inici-çıkıcıdır.",
  Maye: "[Segâh] ile [Uşşak]'ın birbirine geçkili kullanılmasıdır, iki çeşittir. [Segâh Mâye] [Segâh]'la başlar, [Uşşak]'a geçer, {segâh}ta karar verir. [Dügâh Mâye] bunun tersidir, {dügâh}ta karar verir. Yalnız [Mâye] denince ilki anlaşılır. Seyri çıkıcıdır.",
  Revnaknüma: "Elde Ahmet Avni Konuk'un bir eseri vardır, orada {ırak}ta karar verir. Tarifini veren bir nazariyat kaynağına henüz rastlanmadı.",
  Şehnaz: "{hüseynî}deki [Hümâyun]'la başlar, {dügâh}taki [Hicaz] ailesine ([Hümâyun], [Hicaz], [Uzzâl], daha az [Zirgüleli Hicaz]) iner ve <Hicaz> çeşnisiyle {dügâh}ta karar verir. Güçlüleri {muhayyer} ve {hüseynî}, seyri inicidir.",
  Şevkefza: "{çârgâh}taki [Zirgüleli Hicaz]'la başlar, [Acemaşîran] dizisine iner ve {acemaşîran}da <Nikriz> beşlisiyle karar verir. Bazı eserlerde bu son iki parçadan biri bulunmaz. Seyri inicidir.",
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
        BEKLEYEN_NOT[bekleyen] ? el("p", {}, metinÇiz(naz, BEKLEYEN_NOT[bekleyen], { kendi: bekleyen })) : "", notÇiz(naz, bekleyen) ?? "", el("p", { sınıf: "ipucu" }, HAZIRLANIYOR));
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
      notÇiz(naz, isim),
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
