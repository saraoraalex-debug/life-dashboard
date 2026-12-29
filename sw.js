var C = 'lh-v43';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf('http') !== 0) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var cp = r.clone(); caches.open(C).then(function (c) { c.put(req, cp); });
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match('./index.html') || caches.match('./'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (m) {
    if (m) return m;
    return fetch(req).then(function (r) {
      var cp = r.clone(); caches.open(C).then(function (c) { c.put(req, cp); });
      return r;
    });
  }));
});
