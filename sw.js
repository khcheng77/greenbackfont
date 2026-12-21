// Offline support for the reading page. The page and its files are served
// from the cache at once and refreshed from the network in the background,
// so a new version shows up on the next launch.
const CACHE = 'gbf-v10';
const FONTS = 'gbf-fonts-huninn';
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Google Fonts (the 粉圓 font): keep each piece once fetched, so it works offline.
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(req.url)) {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' && new URL(req.url).pathname === new URL('./', location).pathname;
  // Shared text arrives as ./?text=..., which is the same page: use one cache entry for it.
  const key = isPage ? './' : req;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key, { ignoreSearch: isPage });
    const net = fetch(req).then(res => {
      if (res.ok && (isPage || SHELL.some(s => req.url.endsWith(s)))) c.put(key, res.clone());
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
