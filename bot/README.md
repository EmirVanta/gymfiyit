# Gymfit botu

"2 lahmacun yedim, 1 ayran içtim" yazısından kaloriyi tahmin eden küçük sunucu. Cloudflare Workers'ın ücretsiz planında çalışır, tahmini Claude API yapar ve API kredisinden harcar.

## Kurulum

1. Gymfit'te Beslenme > Ekle > Bota yaz ekranını aç, bot şifresini kopyala.
2. Şu düğmeye bas, Cloudflare ve GitHub hesabınla giriş yap: [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/caferemiryilmaz/gymfiyit/tree/main/bot)
3. `BOT_SIFRE` alanına Gymfit'ten kopyaladığın şifreyi, `ANTHROPIC_API_KEY` alanına [platform.claude.com](https://platform.claude.com/settings/keys) adresinde oluşturduğun anahtarı yapıştır. Anahtarı başka hiçbir yere yazma.
4. Kurulum bitince çıkan `https://gymfit-bot.….workers.dev` adresini Gymfit'teki "Bot adresi" alanına yapıştır, Bağlan'a bas.

Uygulamayı kendi adresinde yayınlıyorsan `IZINLI_ADRES` değerini o adresle değiştir (sonunda `/` olmadan).

## Ayarlar

- `GUNLUK_SINIR`: günde en çok kaç soru (Türkiye saatine göre gece yarısı yenilenir).
- `MODEL`: kullanılan Claude modeli.
- Aylık harcamaya kesin üst sınır koymak için Claude Console'da harcama sınırı belirle.

## Güvenlik

- API anahtarı ve şifre Cloudflare'de gizli ayar olarak durur, bu depoda ve uygulamanın kodunda yoktur.
- Şifresi doğru olmayan istek Claude'a ulaşmaz. Yemek metni sunucuda saklanmaz.

## Geliştirme

`npm install && npm test`
