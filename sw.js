/* إيلاف — service worker (phase 1) */
const VERSION = 'elaf-v7-2026-12-14';
const CORE = ['./', './index.html', './2-index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png', './icon-48.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // audio, fonts, APIs: leave to the network

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req,{cache:'no-store'});
        const c = await caches.open(VERSION);
        c.put('./index.html', res.clone());
        return res;
      } catch (err) {
        const c = await caches.open(VERSION);
        return (await c.match('./index.html')) || (await c.match('./2-index.html')) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req,{cache:'no-store'});
      if (res && res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
