# Gymfit

Vardiyalı çalışanlar için spor takip uygulaması. Kurulum ya da derleme gerekmez: dosyalar olduğu gibi yayınlanır.

Kayıtlar yalnızca uygulamanın açıldığı cihazda (IndexedDB) durur, bu depoya veya bir sunucuya gitmez. Yedek alma ve yükleme Gelişim sekmesindedir.

- `index.html`: uygulamanın tamamı
- `sw.js`: internetsiz açılış
- `manifest.webmanifest` ve simgeler: ana ekran görünümü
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

## Şehir fotoğrafları

`sehir/` içindeki fotoğraflar Wikimedia Commons'tan alınıp kırpıldı ve küçültüldü. Her birinin sahibi ve lisansı `index.html` içindeki `SEHIR` listesinde ve uygulamada Gelişim sekmesinin sonunda yazar. CC BY-SA fotoğrafların kırpılmış halleri de aynı lisansla paylaşılır.
