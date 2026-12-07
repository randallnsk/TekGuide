/* Tech Guide loader.
   The app's public files hold no guides or data. This file fetches the content bundle,
   then loads the app code in order and starts it.
   Phase 3 (see PAID-VERSION.md) replaces getContent() with: check login, check the
   subscription and the one-device rule, then fetch the bundle from the protected store. */
(function () {
  'use strict';
  window.TG_LOADER = true;
  var APP_FILES = ['app.js', 'equipment.js', 'brandsui.js', 'search.js', 'checklist.js'];
  var CONTENT_URL = 'build/content.json';
  var view = document.getElementById('view');

  function say(title, text) {
    if (!view) return;
    view.innerHTML = '<section class="wrap" style="padding-block:40px"><h1 class="page-title">' + title + '</h1>' +
      '<p class="hero-sub">' + text + '</p></section>';
  }

  function getContent() {
    if (window.TG_PRELOADED) return Promise.resolve(window.TG_PRELOADED); // single-file preview
    return fetch(CONTENT_URL, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('content ' + r.status);
      return r.json();
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('could not load ' + src)); };
      document.body.appendChild(s);
    });
  }

  say('Loading…', 'Getting the guides ready.');
  getContent().then(function (data) {
    Object.keys(data).forEach(function (k) { if (k.indexOf('TG_') === 0) window[k] = data[k]; });
    return APP_FILES.reduce(function (p, f) { return p.then(function () { return loadScript(f); }); }, Promise.resolve());
  }).then(function () {
    window.TG.start();
  }).catch(function (err) {
    say('Could not load', 'Check your signal and try again. If this keeps happening, close the app and reopen it.');
    if (window.console) console.error(err);
  });
})();
