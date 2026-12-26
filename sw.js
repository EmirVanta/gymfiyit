// Uygulamayı internetsiz açar: önce telefondaki kopya, arka planda yenisi.
// Dosya eklenince ya da silinince SURUM'u artır.
const SURUM = 'gymfit-3';
const F = ['barlow-latin-400', 'barlow-latin-ext-400', 'barlow-latin-500', 'barlow-latin-ext-500', 'barlow-latin-600', 'barlow-latin-ext-600',
  'barlow-condensed-latin-600', 'barlow-condensed-latin-ext-600', 'barlow-condensed-latin-700', 'barlow-condensed-latin-ext-700'];
const DOSYALAR = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...F.map(f => `fonts/${f}-normal.woff2`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gymfit-') && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const anahtar = r.mode === 'navigate' ? new URL('./', self.registration.scope).href : r.url;
  const taze = fetch(anahtar, { cache: 'no-cache' }).then(async y => {
    if (y.ok) await (await caches.open(SURUM)).put(anahtar, y.clone());
    return y;
  });
  e.waitUntil(taze.catch(() => {}));
  e.respondWith(caches.open(SURUM).then(c => c.match(anahtar)).then(k => k || taze));
});
