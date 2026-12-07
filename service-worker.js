/* Saves the app on the phone so it works with no signal.
   When you change any file, bump VERSION so phones pick up the new copy. */
var VERSION = 'tech-guide-paid-v1';
var FILES = [
  './', './index.html', './manifest.json',
  './styles.css', './loader.js',
  './app.js', './equipment.js', './brandsui.js', './search.js', './checklist.js',
  // Phase 1: the content bundle is a plain file. Phase 3 moves it behind the login and
  // caches it only after a paid user signs in (see PAID-VERSION.md).
  './build/content.json',
  './photos/ex-plumbing-backflow.jpg', './photos/ex-plumbing-ball-valves.jpg', './photos/ex-plumbing-ejector.jpg', './photos/ex-plumbing-floor-drain.jpg', './photos/ex-plumbing-flush-valve.jpg', './photos/ex-plumbing-grease-trap.jpg', './photos/ex-plumbing-roof-drain.jpg', './photos/ex-plumbing-water-heater.jpg',
  './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Try the network first so updates show up; fall back to the saved copy when offline.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      if (res.ok) caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});
