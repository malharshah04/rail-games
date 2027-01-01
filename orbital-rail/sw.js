// Keeps the game on the device, so it opens without the internet.
const CACHE_NAME = 'orbital-rail-v2';
const ASSETS = ['./', './index.html', './style.css', './game.js', './rules.js', './shrikhand.woff2', './albert.woff2', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

// Install: cache all core assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    }).catch(err => {
      console.warn('[SW] Cache addAll partial failure:', err);
    })
  );
  self.skipWaiting();
});

// Activate: remove old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// The newest version when online, the saved one when not.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(fetch(event.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(event.request, copy)); }
    return res;
  }).catch(() => caches.match(event.request)));
});
