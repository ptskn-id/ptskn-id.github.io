// PS Sales SKN - service worker: app bisa dipasang & tampilan tetap terbuka saat sinyal lemah.
// Isi PS & jawaban TIDAK disimpan di sini (selalu dari server, supaya ID nonaktif langsung terblokir).
var VERSI = 'ps-sales-v1';
var BERKAS = ['./', 'index.html', 'manifest.json', 'ikon-192.png', 'ikon-512.png', 'ikon-180.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(BERKAS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Halaman: ambil yang terbaru dulu (perubahan langsung terasa), pakai simpanan kalau sedang offline.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    var salin = res.clone();
    caches.open(VERSI).then(function (c) { c.put(req, salin); });
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match('index.html'); });
  }));
});
