// AkaShiro V20 Service Worker — offline-first shell cache
const CACHE = 'akashiro-v20-v2';
const SHELL = [
  './',
  './index_v20_final.html',
  'https://unpkg.com/lucide@0.469.0',
  'https://cdn.jsdelivr.net/npm/marked/marked.min.js',
  'https://cdn.jsdelivr.net/npm/dompurify@3.0.6/dist/purify.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/v1/chat') || url.pathname.includes('chat/completions')) return; // never cache API calls
  e.respondWith(
    caches.match(req).then((hit) => {
      const fetchP = fetch(req).then((res) => {
        if (res.ok && (url.origin === location.origin || url.hostname.includes('cdn') || url.hostname.includes('unpkg') || url.hostname.includes('fonts'))) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || fetchP;
    })
  );
});
