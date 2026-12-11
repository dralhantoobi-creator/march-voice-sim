// MARCH Voice Simulator service worker. Bump VERSION whenever you change any file.
const VERSION = 'march-v1.0.0b';
const CORE = ['./', './index.html', './app.js', './app.css', './visual.js', './assets/human.bin', './vendor/three.min.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // App pages: network first so updates arrive, cache when offline.
  if (req.mode === 'navigate') {
    // Weak signal in the field: wait at most 2.5 s for the network, then open from the cache (the update still lands for next time).
    const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); } return r; });
    e.respondWith(caches.match('./index.html').then(hit => {
      if (!hit) return net.catch(() => Response.error());
      const slow = new Promise(res => setTimeout(() => res(hit), 2500));
      return Promise.race([net.catch(() => hit), slow]);
    }));
    e.waitUntil(net.catch(() => {}));
    return;
  }
  // Fonts and own files: cache first, refresh in the background.
  if (url.origin === location.origin || url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
