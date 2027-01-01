# PixelGym

Eski adı Gymfit'ti. Kayıt alanı (`gymfit` veritabanı), `localStorage` anahtarları, yedek içindeki `gymfit` alanı ve `sw.js` sürüm öneki bilerek eski adla kaldı. Değişirse kayıtlar ve eski yedekler açılmaz.

Vardiyalı çalışanlar için spor takip uygulaması. Kurulum ya da derleme gerekmez: dosyalar olduğu gibi yayınlanır.

Kayıtlar yalnızca uygulamanın açıldığı cihazda (IndexedDB) durur, bu depoya veya bir sunucuya gitmez. Yedek alma ve yükleme Gelişim sekmesindedir.

- `index.html`: uygulamanın tamamı
- `sw.js`: internetsiz açılış
- `manifest.webmanifest` ve simgeler: ana ekran görünümü
- `fonts/`: Barlow ve Jersey 25 yazı tipleri (ikisi de SIL Open Font License)

## Yayın

Site `gh-pages` dalından yayınlanır: https://caferemiryilmaz.github.io/gymfiyit/
Güncellemeleri iki dala birden gönder: `git push origin main main:gh-pages`
Her yayında `sw.js` içindeki `SURUM` artırılmalı, telefondaki uygulama yeni sürümü bununla fark eder.

## Akıllı antrenman

Kilo önerisi (`advise`) o hareketin son kayıtlarına bakar. Kayıtlara ek bir şey yazılmaz, öneri her seferinde geçmişten hesaplanır.

- Önce tekrar çıkar: bütün setler alt sınırı tuttuysa hedef bir tekrar artar (süreli hareketlerde 5 saniye). Üst sınırda kilo artar, tekrar alt sınıra döner
- Aralık programdaki `6-10` gibi yazımdan gelir. Programda tek sayı varsa o sayı alt sınırdır, genişlik hareketin listedeki aralığından alınır
- Kilo artışı listedeki türe göredir: `B` 40 kg ve üstünde 5 kg, `H` 2,5 kg, `D` (dambıl, tek el) 2 kg, hepsinde 10 kg altında 1 kg
- Üç antrenman üst üste alt sınır tutulmadıysa ya da hareket 21 gündür yapılmadıysa kilo yaklaşık %10 iner

Hareket listesi `LIB` metnidir, diğer adlar elle yazılmış hareketleri tanımak içindir. Aramayı `find` yapar: yazım hatalarını affeder, Türkçe ve İngilizce adları tanır. Kullanıcının kendi yazdığı ad değiştirilmez, aynı hareketin farklı yazımları geçmişte `sameEx` ile birleşir. Otomatik program `SPLIT` günlerini `SLOT` hareketleriyle doldurur ve kaydedilmeden önce düzenleme ekranında açılır.

Düzenlenen program kaydedilene ya da vazgeçilene kadar `localStorage` içindeki `gymfit-program-taslak` anahtarında durur, uygulama kapansa da kaybolmaz.

Dinlenme sayacı set işaretlenince başlar: 6 tekrara kadar 3 dakika, 9 tekrara kadar 2 dakika, üstünde 1,5 dakika. ±15 ile seçilen süre antrenman kaydedilince o hareket için `/profile` içindeki `rest` alanında saklanır. iPhone'da uygulama arka plandayken ses çalınamaz, bu yüzden dinlenirken ekran açık tutulur. Telefonda çalan müzik durmasın diye ses türü (`navigator.audioSession`) sayfanın en başında `ambient` yapılır, ses kanalı yalnızca sayaç işlerken açık kalır. Bu türde iPhone sessizdeyken uyarı sesi duyulmaz.

## Kardiyo

Kayıtlar `/lists/kardiyo/<id>` altında durur: tür, dakika, istenirse kilometre ve tempo. Türler ve MET değerleri `CARD` listesindedir, kaynağı 2024 Compendium of Physical Activities (pacompendium.com).

- Kalori = MET × kilo × saat. Dinlenirken de yakılacak kısmı içerir. Kayda yazılmaz, o tarihteki son tartıyla hesaplanır
- Koşu, yürüyüş ve bisiklette mesafe girilirse MET ortalama hızdan, girilmezse seçilen tempodan gelir. Eğim hesaba katılmaz
- Kalori hedefine eklenmez: hedefteki hareketlilik çarpanı sporu zaten sayıyor

## Haftalık karne

Gelişim sekmesinden açılır (`karne`). Kayda bir şey yazmaz, her seferinde kayıtlardan hesaplanır. Hafta pazartesi başlar.

- Süren hafta, geçen haftanın aynı gününe kadarki kısmıyla karşılaştırılır
- Kilo farkı, haftanın son tartısı ile önceki haftalardan kalan son tartı arasındadır
- Kalori ortalamasına yalnızca yemek yazılan ve bitmiş günler girer, hedef şimdiki hedeftir
- Vardiya karşılaştırması (`duzen`) son 60 günde antrenman ya da kardiyo yapılan günlerin oranıdır, yalnızca vardiyalı çalışanlara görünür. En az iki vardiyada beşer gün geçmeden sonuç söylemez

## Kalori hesabı

Kalori, gram ve metre `numB` ile okunur: `1.200` bin iki yüzdür. Yiyecek araması birebir sonuç bulamazsa yazım hatalarını affeder.

Kalori hedefi Mifflin-St Jeor formülüyle hesaplanır. Yiyecek listesi `index.html` içindeki `FOOD` metnidir, her satırın sonunda kaynağı yazar:

- `t`: Health Canada, "Nutrient Value of Some Common Foods" (Open Government Licence – Canada) ve birkaç satırda USDA Home and Garden Bulletin 72
- `r`: aynı tablolardaki malzemelerden, tipik bir ev tarifiyle hesaplandı
- `y`: yaklaşık değer, resmi bir tabloyla doğrulanmadı
- `e`: paketli ürünün etiketi (Migros ürün sayfası, Aralık 2026), adet gramı yaklaşık

Gramı `0` olan satırlar fast food ürünleridir. Değerler 100 gram için değil, 1 adet (ya da kutu, dilim, menü) içindir. Aralık 2026'da alındı:

- `m`: McDonald's Türkiye, "Enerji ve besin öğeleri" listesi (16.12.2026)
- `b`: Burger King Almanya, NutriScan'in aktardığı liste. Chicken Royale için Almanya'daki Long Chicken kullanıldı
- `k`: KFC İngiltere, 2021 besin değerleri PDF'i
- `x`: Popeyes ABD, 2026 rehberi, NutriScan'in aktardığı liste
- `d`: Domino's ABD besin rehberindeki orta boy hamur, sos, peynir ve pepperoni değerlerinin toplamı

Menüler, aynı ülkenin orta boy patatesi ve 400 ml kola ile toplandı.

## Görünüm

Bütün ekranlar piksel oyun tarzındadır. Renkler dosyanın başındaki değişkenlerden gelir ve o günkü vardiyaya göre değişir (`:root[data-sky=…]`). Paneller `section`, açık renkli görev paneli `.kr`, karakterin durduğu alan `.sahne` sınıfını kullanır. Başlıklar ve rakamlar Jersey 25, diğer yazılar Barlow'dur.

- Seviye (`seviye`): antrenman ve kardiyo kayıtları sayılır. 1. seviyeyi geçmek 3, 2. seviyeyi geçmek 4 kayıt ister, her seviyede bir artar.
- Rozetler (`rozet`) ve seviye ayrıca saklanmaz, her açılışta kayıtlardan hesaplanır. Bir kayıt silinirse geri gidebilir.
- Cinsiyet (`cins`) Bugün ya da Gelişim ekranından seçilir, `/profile` içinde `c` olarak durur. Karakter ve günlük kalori hesabı aynı seçimi kullanır.
- Antrenman ekranındaki karakter hareketi yapar. Hangi adın hangi hareketi oynattığı `harOf` içindedir.

## Piksel salon

Bugün ekranındaki spor salonunun resim dosyası yoktur, `index.html` içindeki `salon` bölümü her şeyi tuvale çizer. Karakterler `KISI`, saçlar `SAC`, hareketler `HAR`, aletlerin yerleri `IST`, konuşma balonları `SOZ` listesindedir. Turuncu tişörtlü karakter kullanıcının kendisidir ve kayıtlı antrenman sayısı arttıkça kaslanır.
