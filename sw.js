var C = 'lh-v54';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Network first, always. The cache is only a fallback for offline. */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf('http') !== 0) return;
  e.respondWith(fetch(req, { cache: 'no-store' }).then(function (r) {
    if (r && r.ok && req.url.indexOf(location.origin) === 0) {
      var cp = r.clone();
      caches.open(C).then(function (c) { c.put(req, cp); });
    }
    return r;
  }).catch(function () {
    return caches.match(req).then(function (m) {
      return m || (req.mode === 'navigate' ? caches.match('./index.html') : undefined);
    });
  }));
});
