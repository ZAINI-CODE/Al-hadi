// Only the application shell and static assets may be served from disk.
const CACHE_PREFIX = 'venuehub-farmhouse-';
const CACHE_VERSION = CACHE_PREFIX + 'v8';
const APP_SHELL = ['/', '/manifest.json', '/mark.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_VERSION);
      await cache.addAll(APP_SHELL);
    } catch {
      // Still activate the privacy update if storage is unavailable or full.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Older versions could cache API responses. Remove only this app's old caches.
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('al-hadi-farmhouse-') || (key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION))
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function serveStatic(request) {
  const cached = await caches.match(request, { cacheName: CACHE_VERSION });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.status === 200 && response.type === 'basic' && !response.redirected) {
    const copy = response.clone();
    try {
      const cache = await caches.open(CACHE_VERSION);
      await cache.put(request, copy);
    } catch {
      // A cache failure must not prevent an online visit.
    }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const { origin, pathname } = new URL(request.url);
  if (origin !== self.location.origin || pathname === '/api' || pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.match('/', { cacheName: CACHE_VERSION })) || Response.error()
    ));
  } else if (pathname.startsWith('/assets/') || pathname === '/mark.svg' || pathname === '/manifest.json') {
    event.respondWith(serveStatic(request));
  }
});
