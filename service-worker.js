// Only the checkout app shell. Other projects under this path must stay independent.
const prefix = 'darts-checkout-shell-';
const cacheName = prefix + 'v3.0.0';
const root = new URL('./', self.location);
const shell = ['index.html','live.html','checkout.mjs','engine.mjs','visit.mjs','board.mjs','style.css',
  'manifest.webmanifest','icons/checkout.svg','icons/grain.png','icons/icon-180.png',
  'icons/icon-192.png','icons/icon-512.png','fonts/inter.woff','fonts/inter-bold.woff',
  'fonts/barlow.woff'].map(file => new URL(file, root).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== root.origin) return;
  url.search = '';
  if (url.href === root.href) url.pathname += 'index.html';
  if (!shell.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (url.pathname.endsWith('/live.html')) {
      try { const response = await fetch(event.request, {cache:'no-cache'}); if (response.ok) await cache.put(url.href,response.clone()); return response; }
      catch { return (await cache.match(url.href)) || Response.error(); }
    }
    return (await cache.match(url.href)) || fetch(event.request);
  }));
});

