/* Service worker de Mini Weather — hors-ligne minimal.
 * - Pages : réseau d'abord, repli sur la coquille de l'application en cache.
 * - Fichiers statiques (assets, icônes, fonds) : cache d'abord.
 * - API météo : réseau d'abord, repli sur la dernière réponse en cache.
 * Incrémentez VERSION pour invalider les caches. */
const VERSION = 'v2';
const STATIC = `mw-static-${VERSION}`;
const API = `mw-api-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.add('/')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC, API].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = (await cache.match(request)) || (fallbackUrl ? await cache.match(fallbackUrl) : undefined);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.pathname.startsWith('/api/')) {
    // API sur une autre origine (Worker Cloudflare) ou sur la même
    event.respondWith(networkFirst(request, API));
    return;
  }
  if (url.origin !== self.location.origin) {
    if (/\/api\/(weather|geocode|air-quality)$/.test(url.pathname)) event.respondWith(networkFirst(request, API));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, STATIC, '/'));
    return;
  }
  if (/\.(?:js|css|svg|png|webp|avif|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
