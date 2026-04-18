// Tore på tur – Service Worker
// Caches all game files for offline play

const CACHE = 'tore-paa-tur-v1';
const FILES = [
  './tore-spel.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap'
];

// Install: cache everything
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      // Cache what we can (font may fail offline, that's ok)
      return Promise.allSettled(
        FILES.map(f => cache.add(f).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: serve from cache, fall back to network
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      return cached || fetch(e.request).catch(() => {
        // If offline and not cached, return a minimal fallback
        if(e.request.destination === 'document'){
          return caches.match('./tore-spel.html');
        }
      });
    })
  );
});
