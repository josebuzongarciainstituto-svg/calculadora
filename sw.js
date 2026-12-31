var CACHE = 'calculadora-v2';
var PAGE_KEY = '___pagina___';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (cached) {
      var net = fetch(e.request).then(function (resp) {
        if (resp && resp.ok) {
          var copy = resp.clone();
          caches.open(CACHE).then(function (cache) {
            cache.put(e.request, copy);
            if (e.request.mode === 'navigate') cache.put(PAGE_KEY, resp.clone());
          });
        }
        return resp;
      }).catch(function () {
        if (cached) return cached;
        if (e.request.mode === 'navigate') return caches.match(PAGE_KEY);
        return Response.error();
      });
      return cached || net;
    })
  );
});
