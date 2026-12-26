# Gymfit

Vardiyalı çalışanlar için spor takip uygulaması. Kurulum ya da derleme gerekmez: dosyalar olduğu gibi yayınlanır.

Kayıtlar yalnızca uygulamanın açıldığı cihazda (IndexedDB) durur, bu depoya veya bir sunucuya gitmez. Tek istisna: isteğe bağlı yapay zeka botu kullanılırsa oraya yazılan yemek metni, kullanıcının kendi sunucusu üzerinden Claude'a gönderilir. Yedek alma ve yükleme Gelişim sekmesindedir.

- `index.html`: uygulamanın tamamı
- `sw.js`: internetsiz açılış
- `manifest.webmanifest` ve simgeler: ana ekran görünümü
- `bot/`: isteğe bağlı yemek botunun sunucusu, kurulumu kendi README'sinde
- `fonts/`: Barlow yazı tipi (SIL Open Font License)

## Yayın

Site `gh-pages` dalından yayınlanır: https://caferemiryilmaz.github.io/gymfiyit/
Güncellemeleri iki dala birden gönder: `git push origin main main:gh-pages`
Her yayında `sw.js` içindeki `SURUM` artırılmalı, telefondaki uygulama yeni sürümü bununla fark eder.

## Kalori hesabı

Kalori hedefi Mifflin-St Jeor formülüyle hesaplanır. Yiyecek listesi `index.html` içindeki `FOOD` metnidir, her satırın sonunda kaynağı yazar:

- `t`: Health Canada, "Nutrient Value of Some Common Foods" (Open Government Licence – Canada) ve birkaç satırda USDA Home and Garden Bulletin 72
- `r`: aynı tablolardaki malzemelerden, tipik bir ev tarifiyle hesaplandı
- `y`: yaklaşık değer, resmi bir tabloyla doğrulanmadı

Gramı `0` olan satırlar fast food ürünleridir. Değerler 100 gram için değil, 1 adet (ya da kutu, dilim, menü) içindir. Aralık 2026'da alındı:

- `m`: McDonald's Türkiye, "Enerji ve besin öğeleri" listesi (16.12.2026)
- `b`: Burger King Almanya, NutriScan'in aktardığı liste. Chicken Royale için Almanya'daki Long Chicken kullanıldı
- `k`: KFC İngiltere, 2021 besin değerleri PDF'i
- `x`: Popeyes ABD, 2026 rehberi, NutriScan'in aktardığı liste
- `d`: Domino's ABD besin rehberindeki orta boy hamur, sos, peynir ve pepperoni değerlerinin toplamı

Menüler, aynı ülkenin orta boy patatesi ve 400 ml kola ile toplandı.

## Şehir fotoğrafları

`sehir/` içindeki fotoğraflar Wikimedia Commons'tan alınıp kırpıldı ve küçültüldü. Her birinin sahibi ve lisansı `index.html` içindeki `SEHIR` listesinde ve uygulamada Gelişim sekmesinin sonunda yazar. CC BY-SA fotoğrafların kırpılmış halleri de aynı lisansla paylaşılır.
