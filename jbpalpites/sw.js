const CACHE = "palpite-do-le-shell-v1";
const OFFLINE = new URL("./offline.html", self.registration.scope).toString();

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([
    OFFLINE,
    new URL("./icon-192.png", self.registration.scope).toString(),
    new URL("./icon-512.png", self.registration.scope).toString(),
    new URL("./icon-512-maskable.png", self.registration.scope).toString()
  ])));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("palpite-do-le-") && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

// Network-first para sempre buscar a versão atual publicada no Vercel.
// A última cópia da tela fica como fallback se o aparelho estiver sem conexão.
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || request.mode !== "navigate" || url.origin !== self.location.origin) return;
  event.respondWith(fetch(request, { cache: "no-store" }).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(async () => {
    return (await caches.match(request)) || (await caches.match(OFFLINE)) || Response.error();
  }));
});
