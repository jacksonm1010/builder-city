// Keeps a copy of the app on the phone so it opens with no internet.
const CACHE = 'builder-city-v65';
const FILES = ['./', 'index.html', 'dec20.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('builder-city-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode !== 'navigate' ? e.request : new URL(e.request.url).pathname.endsWith('/dec20.html') ? 'dec20.html' : 'index.html';
  // Show the saved copy right away, then quietly fetch a newer one for next time.
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match(key);
    const fresh = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
