import {
  el, makamBilgi, perdeAdı, komaAdı, seyirNotaları, seçiliMakam, makamSeç, kıyasOku, kıyasYaz,
  aralıkHarfi, rol, makamSeçici, notaÇal, çalTuşu, lejant, merdivenÇiz, çeşniYerleri,
} from "../ortak.js";
import { sıraÇal, çalanıDinle } from "../ses.js";
import { tasfiye, çeşniYazısı, bulunmaEki, trSirala } from "../nazariyat.js";
import { denemeHesabı } from "./deneme-hesap.js";

export const MAKAM_NOTU = {
  Çargah: { tür: "basit", mana: "Adı Farsça “dördüncü yer” demektir.", kullanım: "Halk mûsikisinde kullanılır, klasik mûsikide pek kullanılmaz. Dinî mûsikide [Çârgâh] denen dizi, {çârgâh}ta [Zirgüleli Hicaz]'dır.", geçki: "{çârgâh} üstünde <Hicaz> göstermek âdettir." },
  Buselik: { tür: "basit", mana: "Adını şair Ebû Selîk'ten alır.", kullanım: "İlahilerde kullanılır." },
  Kürdi: { tür: "basit", mana: "Adı “Kürtlere ait” demektir.", kullanım: "Kendi yeri olan {dügâh}ta çok az kullanılmıştır, dinî mûsikide de nadirdir.", geçki: "{rast}ta <Bûselik> çeşnili asma karar, küçük bir [Nihavend] geçkisidir. {çârgâh}ta da kalınır." },
  Rast: { tür: "basit", mana: "Adı Farsça “doğru, düz” demektir.", kullanım: "İkindi ezanı bununla okunur; kıraatte ve ilahilerde de kullanılır. Itrî'nin Na't-ı Şerîf'i bu makamdadır.", duygu: "Ağırbaşlı, ihtişamlı ve dinî bir havası vardır.", geçki: "{dügâh}ta <Uşşak>, {segâh}ta <Segâh> yahut <Ferahnâk> çeşnisiyle asma karar verilir." },
  Uşşak: { tür: "basit", mana: "Adı Arapça “âşıklar” demektir.", kullanım: "Öğle ezanı bununla okunur. Kıraatte kullanılır; ilahi, şarkı ve türküde çok yaygındır.", duygu: "Ağırbaşlı, dinî ve coşkulu bir havası vardır.", geçki: "En mühim asma kararı {segâh}ta, sonra {rast}tadır. {çârgâh}ta sık kalınırsa Uşşak-Hûzî olur." },
  Hüseyni: { tür: "basit", mana: "Adı Hüseyin'den gelir; Arapça hüseyn “küçük güzel” demektir.", kullanım: "Selâ, çoğu zaman [Dilkeşhâverân] geçkisiyle bununla okunur; cenaze selâsı da böyledir. Kıraatte, ilahilerde ve Enderun usulü teravihte de kullanılır.", geçki: "En mühim asma kararı {çârgâh}ta, sonra {segâh}tadır." },
  Neva: { tür: "basit", mana: "Adı Farsça “nağme, ses, âhenk” demektir.", kullanım: "İlahilerde ve Mevlevî âyininde (Dede Efendi) kullanılır.", duygu: "Lirik, dinî ve tasavvufî bir havası vardır.", geçki: "{eviç}te ve {segâh}ta <Segâh>, {rast}ta <Rast> çeşnisiyle kalınır." },
  Hicaz: { tür: "basit", mana: "Adını Hicaz bölgesinden alır.", kullanım: "Yatsı ezanı bununla okunur. Kıraatte, aşirde, ilahilerde ve Mevlevî âyininde de kullanılır.", geçki: "[Hicaz] ailesi içinde [Hümâyun], [Uzzâl] ve [Zirgüleli Hicaz]'a geçilir. {rast}ta <Nikriz> çeşnisiyle kalınır." },
  Hümayun: { tür: "basit", mana: "Adı Farsça “kutlu; padişaha ait” demektir.", kullanım: "İlahilerde kullanılır.", geçki: "[Hicaz] ailesi içinde [Hicaz], [Uzzâl] ve [Zirgüleli Hicaz]'a geçilir. {rast}ta <Nikriz> çeşnisiyle kalınır." },
  Uzzal: { tür: "basit", geçki: "{nevâ}da <Bûselik> çeşnisiyle [Hümâyun]'a, {nevâ}da <Rast> çeşnisiyle [Hicaz]'a, {hüseynî}de <Hicaz> çeşnisiyle [Zirgüleli Hicaz]'a geçilir." },
  ZirgüleliHicaz: { tür: "basit", mana: "Zirgüle, Farsça zengûleden gelir, “küçük çıngırak, def” demektir.", kullanım: "Kendi yeri olan {dügâh}ta pek az kullanılmıştır.", geçki: "{nevâ}da <Rast> çeşnisiyle [Hicaz]'a, {nevâ}da <Bûselik> çeşnisiyle [Hümâyun]'a, {hüseynî}de <Uşşak> çeşnisiyle [Uzzâl]'a geçilir." },
  Karcığar: { tür: "basit", mana: "Adının kökü bilinmiyor.", kullanım: "Köçekçe, şarkı, türkü ve ilahilerde kullanılır.", duygu: "Hareketli ve coşkundur.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar verilir. {rast}a inilirse [Sûzinâk]'a geçilir." },
  Acemaşiran: { mana: "Adını {acemaşiran} perdesinden alır.", tasnif: "Arel'e göre şeddir ([Çârgâh]'ın {acemaşiran}a göçürülmüşü), TDV'ye göre mürekkebdir.", kullanım: "Sabah ezanında geçki olarak yapılır. İlahilerde, Mevlevî âyininde ve Enderun usulü teravihte kullanılır.", geçki: "Meyanda çoğu zaman [Sabâ]'ya geçilir." },
  Saba: { tür: "mürekkeb", mana: "Adı Arapça “tan yeli” demektir.", kullanım: "Sabah ezanı bununla okunur, onunla özdeşleşmiştir. Kıraatte, ilahilerde, Mevlevî âyininde ve Enderun usulü teravihte de kullanılır.", duygu: "Hüzünlü bir havası vardır.", geçki: "{çârgâh} üstünde <Zirgüleli Hicaz> yapılır. {segâh} ve {rast}ta kalınır. {gerdâniye}de <Hicaz> da yapılır, fazla ısrar edilmez." },
  Segah: { tür: "mürekkeb", mana: "Adı Farsça “üçüncü yer” demektir.", kullanım: "Akşam ezanı bununla okunur. Itrî'nin bayram tekbiri, salavatı ve Mevlevî âyini bu makamdadır. Kıraatte ve ilahilerde de kullanılır.", geçki: "Araya <Müstear> çeşnisi katılırsa [Müstear] olur." },
  Nihavend: { tür: "şed", mana: "Adını İran'daki Nihâvend şehrinden alır.", tasnif: "[Bûselik]'in {rast}a göçürülmüşüdür.", kullanım: "Ara sıra ikindi yahut sabah ezanı bununla okunur; kıraatte de kullanılır.", geçki: "Kısa bir [Neveser] geçkisi yapılır." },
  Suzinak: { tür: "basit", mana: "Adı Farsça “ateşli, yakıcı” demektir.", kullanım: "İlahilerde kullanılır.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar verilir. {dügâh}ta kalınırsa [Karcığar]'a, üst çeşni değişirse [Rast]'a geçilir." },
  Bayati: { mana: "Adının Oğuzların Bayat boyundan geldiği söylenir.", tasnif: "Dizisi [Uşşak]'la aynıdır, seyirde ayrılır.", kullanım: "İlahilerde ve Mevlevî âyininde kullanılır.", duygu: "[Uşşak]'tan daha berrak ve renklidir.", geçki: "En çok [Karcığar]'a geçilir. Meyanda [Acem], [Karcığar], [Gerdâniye] yahut [Muhayyer] yapılır." },
  Isfahan: { mana: "Adını İran'daki İsfahan şehrinden alır.", tasnif: "TDV'ye göre basit ve mürekkeb iki çeşidi vardır.", kullanım: "Enderun usulü teravih ilahilerinde kullanılır.", duygu: "Tasavvufî ve lirik bir havası vardır.", geçki: "{segâh}ta sık kalınır. Mürekkebinde {dügâh}ta ara ara <Rast> dörtlüsü yapılır." },
  Tahir: { mana: "Adı Arapça “temiz” demektir; eskiden Baba Tâhir denirdi.", tasnif: "TDV'ye göre basittir, [Nevâ]'nın inici şeklidir.", kullanım: "Eserlerinin çoğu türküdür.", geçki: "{muhayyer}de <Uşşak>, {nevâ}da <Rast> çeşnisiyle kalınır. [Muhayyer] makamına benzemesin diye {hüseynî}de kalınmaz." },
  Muhayyer: { mana: "Adı Arapça “seçmekte serbest” demektir.", tasnif: "TDV'ye göre basittir, [Hüseynî]'nin inici şeklidir.", kullanım: "İlahilerde kullanılır.", geçki: "{muhayyer}de ve {hüseynî}de <Uşşak> çeşnisiyle kalınır." },
  Gülizar: { mana: "Adı “gül yanaklı” demektir.", tasnif: "TDV'ye göre iki çeşidi vardır: basiti [Hüseynî]'nin inici şeklidir, öteki mürekkebdir.", kullanım: "Halk mûsikisinde ve ilahilerde kullanılır.", geçki: "Mürekkebinde sona doğru [Karcığar] yapılır." },
  Sultaniyegah: { tür: "şed", mana: "Adı “sultana ait [Yegâh]” demektir; Dede Efendi, II. Mahmud'a ithafen koymuştur.", tasnif: "[Bûselik]'in {yegâh}a göçürülmüş inici şeklidir.", kullanım: "Eserlerinin çoğu şarkıdır.", geçki: "{rast}ta küçük bir [Nihavend] geçkisi yapılır." },
  Mahur: { tür: "şed", tasnif: "[Çârgâh]'ın {rast}a göçürülmüş inici şeklidir. TDV'ye göre büyük eserlerde mürekkebdir.", kullanım: "Eserlerinin çoğu şarkıdır.", geçki: "Büyük eserlerde [Rast], [Hüseynî] ve [Bayâtî]'ye geçilir." },
  Hicazkar: { tür: "şed", mana: "Adı, [Hicaz]'a Farsça -kâr eki getirilerek yapılmıştır.", tasnif: "[Zirgüleli Hicaz]'ın {rast}a göçürülmüş inici şeklidir.", kullanım: "Eserlerinin çoğu şarkıdır, köçekçe de vardır.", geçki: "{çârgâh}ta <Nikriz>, {segâh}ta <Hüzzam> çeşnisiyle asma karar verilir. {acem} perdesi kullanılırsa {çârgâh}ta <Bûselik> yapılır." },
  Kürdilihicazkar: { mana: "Adı [Kürdî] ile [Hicazkâr]'dan gelir.", tasnif: "Arel'e göre şeddir ([Kürdî]'nin {rast}a göçürülmüş inici şekli). TDV'ye göre hem şed hem mürekkeb kullanılır.", kullanım: "Eserlerinin çoğu şarkıdır.", geçki: "Mürekkeb şekillerinde [Hicazkâr] yahut [Arazbâr]'dan sonra {rast}ta <Kürdî> ile karar verilir." },
  Şedaraban: { mana: "Adı “Araban'ın şeddi”, yani göçürülmüşü demektir. Araban, Farsça “def”ten gelir.", tasnif: "Arel'e göre şeddir ([Zirgüleli Hicaz]'ın {yegâh}a göçürülmüşü). TDV'ye göre klasik eserlerde mürekkebdir.", geçki: "{rast}ta [Neveser] yapılır." },
  Suzidil: { tür: "şed", mana: "Adı Farsça “gönül ateşi” demektir.", tasnif: "[Zirgüleli Hicaz]'ın {hüseynî aşiran}a göçürülmüşüdür. TDV'ye göre tizde [Hümâyun] dizisiyle genişlerse mürekkeb olur.", kullanım: "Eserlerinin çoğu şarkıdır." },
  Evcara: { mana: "Adı “doruğu süsleyen” demektir.", tasnif: "Arel'e göre şeddir ([Zirgüleli Hicaz]'ın {ırağ}a göçürülmüşü). TDV mürekkeb saymayı daha uygun bulur.", geçki: "{eviç}te <Segâh> ve <Müstear> çeşnileri yapılır." },
  Müstear: { tür: "mürekkeb", mana: "Adı Arapça “ödünç, eğreti” demektir; [Segâh] seyrine katılan çeşniden dolayı verilmiştir.", geçki: "[Segâh] seyrine ara ara <Müstear> çeşnisi katılır." },
  Hüzzam: { tür: "mürekkeb", mana: "Adının kökü şüphelidir.", kullanım: "İlahilerde ve Mevlevî âyininde (Dede Efendi) kullanılır.", geçki: "{rast}ta kalınırsa [Sûzinâk]'a, {dügâh}ta kalınırsa [Karcığar]'a geçilir." },
  Nikriz: { tür: "mürekkeb", kullanım: "Türkü, zeybek ve şarkılarda kullanılır.", duygu: "Yiğitlik ve kahramanlık duygusu verir.", geçki: "[Hicaz], [Uzzâl] ve [Hümâyun]'a geçilir. [Rast] ve [Uşşak]'a da kolayca geçilir." },
  Neveser: { tür: "mürekkeb", mana: "Adı “yeni eser” demektir.", geçki: "Pestte {yegâh}ta [Şedaraban], tizde {nevâ}da [Hümâyun] dizisiyle genişler." },
  Eviç: { tür: "mürekkeb", mana: "Adı Arapça “doruk, en yüksek nokta” demektir.", tasnif: "Ezgi'ye göre [Segâh]'ın şeddidir.", kullanım: "Kıraatte, ramazan ilahilerinde ve Enderun usulü teravihte kullanılır.", geçki: "{dügâh}ta <Uşşak> kalışı belirgindir. {nevâ}da <Rast> ve <Bûselik> çeşnisiyle de kalınır." },
  Irak: { tür: "mürekkeb", mana: "Adını Irak ülkesinden alır.", tasnif: "Ezgi'ye göre [Segâh]'ın şeddidir.", kullanım: "Ramazan gecelerinin temcidi bununla okunur; ilahilerde de kullanılır.", duygu: "Ağırbaşlı ve dinî bir havası vardır.", geçki: "Daha çok pestte gezinir. {nevâ}da <Bûselik>, {segâh}ta <Segâh>, {dügâh}ta <Hicaz> çeşnisiyle asma karar verilir." },
  Bestenigar: { tür: "mürekkeb", mana: "Adı Farsça beste “bağlanmış” ile nigâr “resim gibi güzel sevgili”den gelir.", kullanım: "Dede Efendi'nin bu makamda Mevlevî âyini vardır. Şarkıda çok yaygındır.", geçki: "[Sabâ]'dan sonra {ırak}ta <Segâh> dörtlüsüyle karar verilir." },
  Muhayyerkürdi: { mana: "Adı [Muhayyer] ile [Kürdî]'den gelir.", tasnif: "TDV'ye göre mürekkebdir; bugün çoğu zaman yalnız inici [Kürdî] dizisi olarak kullanılır.", kullanım: "Eserlerinin çoğu şarkıdır, türkü de vardır.", geçki: "Mürekkebinde [Muhayyer]'den sonra {dügâh}ta <Kürdî> ile karar verilir." },
  Gerdaniye: { tür: "mürekkeb", mana: "Adı Farsça gerden, yani “boyun”dan gelir.", kullanım: "Eserlerinin çoğu türküdür.", geçki: "{gerdâniye}den [Rast]'la inilir, ardından {dügâh}ta [Hüseynî] yapılır." },
  Pençgah: { tür: "mürekkeb", mana: "Adı Farsça “beşinci yer” demektir.", kullanım: "Az kullanılmıştır. En eski Mevlevî âyinlerinden biri bu makamdadır.", geçki: "[Isfahan], [Bayâtî], [Nevâ] ve [Rast] karışık kullanılır, [Rast]'la karar verilir." },
  Sazkar: { tür: "mürekkeb", mana: "Adı Farsça “uygun” demektir.", geçki: "[Rast] seyri içinde {segâh}ta <Segâh>, {dügâh}ta <Uşşak> çeşnisiyle sık kalınır." },
  Rehavi: { tür: "mürekkeb", mana: "Adı “Urfa'ya ait” demektir.", tasnif: "Basit denen çeşidi, TDV'ye göre [Rast]'tan ibarettir.", geçki: "[Rast] ile [Bayâtî] birlikte kullanılır. Karara giderken {yegâh}a inmek âdettir." },
  Zavil: { tür: "mürekkeb", mana: "Adını Zâbul ülkesinden alır.", geçki: "[Mahur]'la başlar, ortada ve sonda [Nikriz]'e geçer." },
  Yegah: { tür: "mürekkeb", mana: "Adı Farsça “birinci yer” demektir.", kullanım: "Eserlerinin çoğu şarkıdır.", geçki: "[Nevâ]'dan sonra {yegâh}ta <Rast> ile karar verilir." },
  Nişaburek: { tür: "mürekkeb", mana: "Adı “küçük Nişâbur” demektir; Nişâbur İran'da bir şehirdir.", tasnif: "Şed sayanlar da vardır.", kullanım: "Eserlerinin çoğu şarkıdır.", geçki: "En mühim asma kararı {nîm hicaz}dadır. {bûselik}te Nişâbur, {hüseynî}de <Rast> çeşnisiyle de kalınır." },
  Ferahfeza: { tür: "mürekkeb", mana: "Adı “ferah arttıran” demektir.", kullanım: "Dede Efendi'nin bu makamda Mevlevî âyini vardır.", geçki: "[Acemaşîran]'dan sonra {yegâh}ta <Bûselik> ile karar verilir. {nevâ}da <Bûselik> kalışı belirgindir." },
  Acem: { tür: "mürekkeb", mana: "Acem “İranlı; Arap olmayan” demektir; makam adını muhtemelen {acem} perdesinden alır.", kullanım: "İlahilerde kullanılır.", geçki: "Güçlüleri {acem} ve {nevâ}dır." },
  Arazbar: { tür: "mürekkeb", geçki: "Güçlüleri {gerdâniye} ve {çârgâh}tır. [Karcığar]lı karar geçki değil, makamın aslındandır." },
  Bayatiaraban: { tür: "mürekkeb", mana: "Adı [Bayâtî] ile Araban'dan gelir. Araban, Farsça “def”ten gelir.", duygu: "[Karcığar]'dan daha parlak ve neşelidir.", geçki: "Meyanda [Muhayyer], [Acem], [Arazbâr] yahut tiz durakta [Sabâ] yapılır." },
  Dilkeside: { mana: "Adı Farsça dil “gönül” ile keşîde “çekilmiş”ten gelir.", kullanım: "Ahmet Avni Konuk'un bu makamda Mevlevî âyini vardır." },
  Dügah: { tür: "mürekkeb", mana: "Adı Farsça “ikinci yer” demektir.", kullanım: "Tevşih ve ilahilerde (Dede Efendi) kullanılır.", geçki: "Güçlüsü {çârgâh}tır. [Sabâ]'dan [Zirgüleli Hicaz]'a geçilirken {dügâh}ta kalınır." },
  Ferahnak: { tür: "mürekkeb", mana: "Adı “ferah dolu” demektir.", kullanım: "Mevlevî âyininde (Rifat Bey), ilahilerde ve şarkılarda kullanılır.", geçki: "{nevâ}da <Rast> çeşnisiyle yarım karar verilir. {hüseynî}de <Bûselik>, {nîm hicaz}da <Hicaz>, {segâh}ta <Ferahnâk>, {dügâh}ta ve {yegâh}ta <Rast> çeşnisiyle kalınır." },
  Hisar: { tür: "mürekkeb", mana: "Adı Arapça “kale” demektir.", kullanım: "İlahilerde (Dede Efendi), klasik beste ve semâilerde kullanılır.", geçki: "{hüseynî}de <Zirgüleli Hicaz> çeşnisiyle yarım karar verilir. Sonra [Hüseynî]'nin kalışları: {nevâ}da <Rast> ve <Bûselik>, {çârgâh}ta <Çârgâh>, {segâh}ta <Segâh>." },
  Maye: { tür: "mürekkeb", mana: "Adı Farsça “asıl, öz” demektir.", kullanım: "Çok az kullanılmıştır. Zekâi Dede'nin bu makamda Mevlevî âyini vardır.", geçki: "{nevâ}da yarım karar verilir. Bugün [Rast], [Uşşak], [Segâh], [Mâhur] ve [Bayâtî] içinde kısa geçki olarak yaşar." },
  Şehnaz: { tür: "mürekkeb", kullanım: "Şarkı, tevşih ve ilahilerde kullanılır.", geçki: "{muhayyer}de <Bûselik> çeşnisiyle yarım karar verilir, {hüseynî}de <Hicaz> çeşnisiyle kalınır. {nevâ}da <Nikriz>, <Bûselik> ve <Rast>, {rast}ta <Nikriz> çeşnisiyle de kalınır." },
  Şevkefza: { tür: "mürekkeb", mana: "Adı “şevk arttıran” demektir.", geçki: "{gerdâniye}de <Hicaz> çeşnisiyle yarım karar verilir, {çârgâh}ta <Zirgüleli Hicaz> çeşnisiyle kalınır. {acem}de ve {kürdî}de <Nikriz> çeşnisi de gösterilir." },
  Dilkeşhaveran: { tür: "mürekkeb", mana: "Adı Farsça dilkeş “gönül çeken” ile hâverân “doğu ile batı”dan gelir. Hâverân, Horasan'da bir yer adı da olabilir.", kullanım: "Selâda [Hüseynî] içinde geçki olarak çok yaygındır. TDV misalleri arasında meşhur sabâ selâsını da sayar.", geçki: "{hüseynî}de <Uşşak> çeşnisiyle yarım karar verilir, {dügâh}ta <Hüseynî> çeşnisiyle kalınır. [Hüseynî]'nin öteki kalışları da yapılır: {nevâ}da <Rast> yahut <Bûselik>, {çârgâh}ta <Çârgâh>, {segâh}ta <Segâh> yahut <Ferahnâk>. Girişte ara ara {nîm hicaz} karışır. Sonunda {ırak}ta <Segâh> dörtlüsüyle karar verilir." },
  Revnaknüma: { mana: "Adı “parlaklık gösteren” demektir." },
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
      return bağ("ad-perde", yer && "#/perdeler/" + encodeURIComponent(yer), !l[i - 1] || /\. $/.test(l[i - 1]) ? s[0].toLocaleUpperCase("tr") + s.slice(1) : s);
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
export const makamTürü = isim => MAKAM_NOTU[isim]?.tür;
export const notÇiz = (naz, isim, { türlü = true } = {}) => {
  const n = MAKAM_NOTU[isim];
  const tür = türlü && n?.tür ? n.tür[0].toLocaleUpperCase("tr") + n.tür.slice(1) + " makamdır." : null;
  return n ? el("p", { sınıf: "makam-notu" }, metinÇiz(naz, [n.mana, tür, n.tasnif, n.kullanım, n.duygu, n.geçki].filter(Boolean).join(" "), { kendi: isim })) : null;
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
      çalTuşu("seyir", a => sıraÇal(seyirNotaları(naz, b, "seyir"), a), "Seyri çal", { sınıf: "birincil" }),
      çalTuşu("çık", a => sıraÇal(seyirNotaları(naz, b, "çık"), a), "Çıkış"),
      çalTuşu("in", a => sıraÇal(seyirNotaları(naz, b, "in"), a), "İniş"),
      denemeHesabı(naz).makamBul(isim) ? el("a", { sınıf: "düğme", href: "#/tezgah/" + encodeURIComponent(isim) }, "Tezgâh'ta dene") : null,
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
      b.ayrık.length ? el("p", { sınıf: "ipucu" }, "Çeşni değişince basılan perdeler: ", b.ayrık.map(p => perdeAdı(naz, p)).join(", "), ".") : null,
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
      el("th", { scope: "col" }, çalTuşu("seyir:" + b.isim, a => sıraÇal(seyirNotaları(naz, b, "seyir"), a), b.isim, { sınıf: "sütun-baş", title: b.isim + " seyrini çal" })))));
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
