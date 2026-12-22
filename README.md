# MakamLab

Türk makam müziğini 53 eşit koma (AEU) üzerinden modelleyen, çalan ve
dinleyerek tahlil eden bir atölye. Tarayıcıda çalışır:
**[makamlab.github.io](https://makamlab.github.io)**

## Özellikler

- **Makamlar** — dizi, durak, güçlü, yeden, tiz durak, seyir, alt ve
  üst çeşniler; seyri ney sesiyle çalar, makamları yan yana karşılaştırır
- **Çeşniler** — dörtlü ve beşlileri istenen perdede çalar, kullanıldığı
  makamları gösterir
- **Perdeler** — iki sekizlinin bütün perdeleri tek tel üzerinde; her
  perdenin nota yazımı, aralıkları, durak yahut güçlü olduğu makamlar
- **Tezgâh** — perde kaydırarak, çeşni takarak, güçlü ve seyir
  değiştirerek dizi kurar; çıkan makamın adını anında söyler
- **Klavye** — Türkçe Q üzerinde izomorfik ızgara; ara perdeler, oktav
  kaydırma, dokunmatik ekran desteği
- **53-TET nazariyat motoru** — perde, çeşni ve makam dizileri; her perde
  `mutlak_koma` üzerinden tek hesapla seslendirilir. Diziler TDV İslâm
  Ansiklopedisi'yle teyitlidir; gövde aileleri için bkz.
  [`aileler.md`](aileler.md)

Ses, tarayıcıda Web Audio ile sentezlenen neydir; bir şey indirilmez,
mikrofon sesi cihazdan çıkmaz.

## Yerelde çalıştırma

Site derleme istemez; veri dosyaları `fetch` ile okunduğu için bir sunucu
gerekir:

```bash
python -m http.server 8000
```

ve tarayıcıda `http://localhost:8000` açılır.

## Python sürümü (eski)

Eski PySide6 uygulamaları ve Python kütüphanesi `deprecated/` altındadır;
veri dosyalarını depo kökünden okur. Aşağıdaki klavye ve kullanım notları
bu sürüme aittir.

## Klavye

Satır = oktav, sütun = derece. Ana satırda `A` yeden, `S` durak; her makamda
aynı. `Q` satırı ara perdelerdir: her tuş, fizikî klavyede altına düşen iki
ana tuşun arasındaki perdeyi çalar (`W` = `A`–`S` arası). Normal modda ana
satır ve üstünde yalnız ara perdesi olan küçük tuşlar; `F11` tam ekranda
rakamlar +1 oktav, `Q` ara perdeler, `A` ana, `Z` −1 oktav.

| Tuş | İşlev |
|---|---|
| `F11` | Tam ekran / normal |
| `<` / `>` | Izgarayı bir oktav aşağı / yukarı |
| `Shift` (basılı) | Tuş, sağındaki ara perdeyi çalar (üst şeritte gösterilen); ara perde yoksa +5 koma |
| `Ctrl` (basılı) | Bütün perdeler −5 koma |
| `Alt+M` / `Alt+I` | Makam / saz seçimi |
| `Alt+D` | Çapraz / düz düzen |

Yeden yeşil, durak mavi, güçlü turuncu gösterilir.

## Kullanım

```python
from nazariyat import Nazariyat, Makam, seslendir

naz = Nazariyat()
rast = Makam(isim="Rast", nazariyat=naz)
print(rast.perdeler)
rast.seslendir()

seslendir("sol,-1,0", duration=1.5, nazariyat=naz)
```

## Perde formatı

`"esas,koma,oktav"` — örn. `"sol,0,0"` (rast), `"si,-1,0"` (segâh),
`"la,0,1"` (muhayyer). Rast = sol = 0 koma; naturaller
`la=9, si=18, do=22, re=31, mi=40, fa=44`.

```python
midi = 55 + nazariyat.mutlak_koma(perde) * 12 / 53
```

## Dosyalar

| Dosya | İçerik |
|---|---|
| `nazariyat.py` | `Nazariyat`, `Makam`, `seslendir`, `nota_baslat` |
| `klavye.py`, `akort.py`, `tahlil.py` | Uygulamalar |
| `tema.py` | Renk temaları |
| `dizi.txt` | Makamlar: alt/üst çeşni, durak, yeden, seyir, güçlü, tiz |
| `perde.txt` | Perde adları ve koma değerleri |
| `çeşni.txt` | Çeşni aralık şifreleri (`b=4 s=5 k=8 t=9 a=12`) |
| `aileler.md` | Makam aileleri, TDV kaynaklı |

## Kurulum

```bash
pip install -r requirements.txt
```

Ses için önerilen kütüphane GeneralUser GS'dir:
[GeneralUser-GS.sf2](https://github.com/mrbumpy409/GeneralUser-GS) dosyasını
`data/sf2/` altına koyun; yoksa scamp'ın varsayılan kütüphanesi kullanılır.

## Lisans

—
