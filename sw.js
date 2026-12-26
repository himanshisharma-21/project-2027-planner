/* =========================================================
   LUMA — COMPLETE OFFLINE SERVICE WORKER (v3)
   Caches every asset + all 5 local cartoon wallpapers
   ========================================================= */

const CACHE_NAME = 'luma-offline-v5';

const APP_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './js/bundle.js',
  './js/app.js',
  './js/db.js',
  './js/doodles.js',
  './js/notifications.js',
  './js/seed.js',
  './js/state.js',
  './js/dates.js',
  './js/backup.js',
  './js/icons.js',
  './js/charts.js',
  './js/views/dashboard.js',
  './js/views/today.js',
  './js/views/habits.js',
  './js/views/energy.js',
  './js/views/balance.js',
  './js/views/calendar.js',
  './js/views/goals.js',
  './js/views/modals.js',
  './icons/favicon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './wallpapers/blush-clouds.jpg',
  './wallpapers/matcha-cat.jpg',
  './wallpapers/lavender-sky.jpg',
  './wallpapers/peach-picnic.jpg',
  './wallpapers/midnight-kitty.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 503, statusText: 'Offline' });
        });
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
