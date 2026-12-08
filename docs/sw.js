importScripts("./offline-assets.js?v=__QUACKIE_BUILD__");

const scope = new URL(self.registration.scope);
const cachePrefix = `quackie:${scope.pathname}:`;
const cacheName = `${cachePrefix}__QUACKIE_BUILD__`;
const offlineShell = new URL("./index.html?v=__QUACKIE_BUILD__", scope);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(self.QUACKIE_ASSETS.map((path) =>
      new Request(new URL(path, scope), { cache: "reload" })
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  event.respondWith(serve(request));
});

async function serve(request) {
  const cache = await caches.open(cacheName);

  if (request.mode === "navigate") {
    try {
      return await fetch(request);
    } catch {
      return (await cache.match(offlineShell)) ?? Response.error();
    }
  }

  return (await cache.match(request)) ?? fetch(request);
}
