// Zombie Killer offline cache: everything the game loads is kept after the first visit
const CACHE = 'zk-v104';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest']))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.location.origin)) return;
  const isPage = r.mode === 'navigate';
  e.respondWith(isPage
    ? fetch(r).then((res) => { const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); return res; }).catch(() => caches.match(r).then((m) => m || caches.match('index.html')))
    : Promise.race([caches.match(r).catch(() => null), new Promise((ok) => setTimeout(ok, 2500))]).then((m) => m || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); } return res; })));
});
