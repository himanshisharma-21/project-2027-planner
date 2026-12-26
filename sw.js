/* =========================================================
   LUMA — FAST, NEVER-STALE OFFLINE SERVICE WORKER (v6)
   - Tiny critical shell (~240 KB) pre-caches in <1s so PWA
     install ALWAYS succeeds immediately on Android & iOS.
   - Network-first for HTML / JS / CSS / manifest so updates
     never get stuck on an old cached screen.
   - Wallpapers & icons cached automatically for offline use.
   ========================================================= */

const CACHE_NAME = 'luma-offline-v6';

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './js/bundle.js',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

const OPTIONAL_WALLPAPERS = [
  './wallpapers/blush-clouds.jpg',
  './wallpapers/matcha-cat.jpg',
  './wallpapers/lavender-sky.jpg',
  './wallpapers/peach-picnic.jpg',
  './wallpapers/midnight-kitty.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => {
        // Warm-cache cartoon wallpapers in the background without blocking install/activate
        caches.open(CACHE_NAME).then((cache) => {
          OPTIONAL_WALLPAPERS.forEach((url) => {
            cache.match(url).then((hit) => {
              if (!hit) cache.add(url).catch(() => {});
            });
          });
        });
      })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCore =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.webmanifest');

  if (isCore) {
    // Network-first so users never get stuck on an old cached version
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then((cached) => cached || (req.mode === 'navigate' ? caches.match('./index.html') : new Response('', { status: 503 })))
        )
    );
    return;
  }

  // Cache-first for images, wallpapers & icons (instant offline rendering)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => new Response('', { status: 503 }));
    })
  );
});

// Handle click on native OS / phone notification banner
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './index.html#/today';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
