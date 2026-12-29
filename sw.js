const CACHE_NAME = 'marlen-casa-v3';
const PRECACHE_URLS = [
  './',
  './manifest.webmanifest',
  './marlen/marlen-3d.webp',
  './marlen/marlen-3d-avatar.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.includes('/api/')) return;

  if (url.pathname.includes('/marlen/') || url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((resp) => {
            if (resp.ok) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((c) => c.put(request, copy));
            }
            return resp;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((resp) => {
        if (resp.ok && request.mode === 'navigate') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(request).then((c) => c || caches.match('./')))
  );
});
