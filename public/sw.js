// StreamX service worker.
//
// Root-cause fix for the blank-screen production incident:
// The previous worker (streamx-shell-v2..v5) was cache-first for EVERY
// same-origin GET, including the '/' document. After a redeploy it served
// the stale cached HTML, which references hashed JS/CSS assets that no
// longer exist on the server. The missing module came back as HTML/404,
// the browser rejected it ("Expected a JavaScript module but the server
// responded with text/html"), React never mounted, and returning users
// saw a completely blank page.
//
// Strategy now:
// - Documents (navigations): network-first. A fresh HTML shell is fetched
//   on every load and only used as an offline fallback from cache.
// - Hashed assets (/assets/*): cache-first is safe because the URL hash
//   changes with content; a cache hit can never be stale across deploys.
// - Everything else same-origin: network-first, cache fallback.
// - Only successful (200) responses are cached, and a failed asset request
//   NEVER falls back to the HTML document.

const CACHE_NAME = 'streamx-shell-v6';

self.addEventListener('install', () => {
  // Activate immediately so poisoned v2-v5 caches stop serving pages.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function networkFirst(request, { fallbackToShell = false } = {}) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackToShell) {
      const shell = await cache.match('/');
      if (shell) return shell;
    }
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api')) return;

  const isNavigation = event.request.mode === 'navigate';
  const isHashedAsset = url.pathname.startsWith('/assets/');

  event.respondWith(
    isHashedAsset
      ? cacheFirst(event.request)
      : networkFirst(event.request, { fallbackToShell: isNavigation }),
  );
});
