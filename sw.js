// Uygulamayı internetsiz açar. Sayfa önce ağdan istenir, 2 saniyede gelmezse telefondaki kopya açılır.
// HER YAYINDA SURUM'u artır: açık duran uygulama yeni sürümü bununla fark edip kendini yeniler.
const SURUM = 'gymfit-12';
const F = ['barlow-latin-400', 'barlow-latin-ext-400', 'barlow-latin-500', 'barlow-latin-ext-500', 'barlow-latin-600', 'barlow-latin-ext-600',
  'barlow-condensed-latin-600', 'barlow-condensed-latin-ext-600', 'barlow-condensed-latin-700', 'barlow-condensed-latin-ext-700'];
const DOSYALAR = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...F.map(f => `fonts/${f}-normal.woff2`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const eski = (await caches.keys()).filter(k => k.startsWith('gymfit-') && k !== SURUM);
  await Promise.all(eski.map(k => caches.delete(k)));
  await self.clients.claim();
  // 1-3 arası sürümler kendini yenileyemiyor, açık sayfayı buradan yenile. Beklenmez: yeni sayfa bu adımın bitmesini bekler.
  if (eski.some(k => /^gymfit-[123]$/.test(k)))
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(self.registration.scope + '?s=4').catch(() => {});
})()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // şehir fotoğrafları hiç değişmez: saklanan kopya yeter (sayfa hepsini 'sehir-1' içine koyar)
  if (r.url.includes('/sehir/')) return e.respondWith(caches.open('sehir-1').then(c => c.match(r.url).then(k => k || fetch(r).then(async y => { if (y.ok) await c.put(r.url, y.clone()); return y; }))));
  const anahtar = r.mode === 'navigate' ? new URL('./', self.registration.scope).href : r.url;
  const taze = fetch(anahtar, { cache: 'no-cache' }).then(async y => {
    if (y.ok) await (await caches.open(SURUM)).put(anahtar, y.clone());
    return y;
  });
  e.waitUntil(taze.catch(() => {}));
  const kopya = caches.open(SURUM).then(c => c.match(anahtar));
  if (r.mode !== 'navigate') return e.respondWith(kopya.then(k => k || taze));
  const sure = new Promise(ok => setTimeout(ok, 2000)).then(() => kopya).then(k => k || taze);
  e.respondWith(Promise.race([taze.then(async y => y.ok ? y : await kopya || y), sure]).catch(async h => { const k = await kopya; if (k) return k; throw h; }));
});
