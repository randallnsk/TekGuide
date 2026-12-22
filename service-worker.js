/* Saves the app on the phone so it works with no signal.
   When you change any file, bump VERSION so phones pick up the new copy. */
var VERSION = 'tech-guide-paid-v11';
var FILES = [
  './', './index.html', './manifest.json',
  './styles.css', './config.js', './loader.js',
  './app.js', './guide.js', './equipment.js', './brandsui.js', './mybuilding.js', './plans.js', './search.js', './checklist.js',
  // The guides are not here: they come from the server after sign-in and are saved by loader.js.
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
  if (new URL(e.request.url).origin !== self.location.origin) return; // never cache sign-in or server calls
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
