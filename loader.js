/* TekGuide loader: sign in, check the subscription and the one-device rule, then load the app.
   The guides are never in the public files. They come from the server only for a signed-in,
   paid-up user on their current device, and are saved on the phone for use with no signal. */
(function () {
  'use strict';
  window.TG_LOADER = true;
  var C = window.TG_CONFIG || {};
  var APP_FILES = ['app.js', 'guide.js', 'equipment.js', 'brandsui.js', 'mybuilding.js', 'plans.js', 'search.js', 'checklist.js'];
  var KEY_SESSION = 'tg.session', KEY_CONTENT = 'tg.content';
  var GRACE_MS = (C.offlineGraceDays || 3) * 864e5;
  var view = document.getElementById('view');
  var started = false;

  // ---------- small helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  function screen(html) {
    document.documentElement.classList.add('gated');
    view.innerHTML = '<section class="wrap auth">' + html + '</section>';
  }
  function err(text) { return '<p class="auth-error" role="alert">' + esc(text) + '</p>'; }

  // ---------- Supabase Auth (plain REST, no library) ----------
  function api(path, body, token, method) {
    var h = { apikey: C.supabaseAnonKey, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    return fetch(C.supabaseUrl + path, { method: method || 'POST', headers: h, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
  }
  function keepSession(s) {
    var sess = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || (Date.now() / 1000 + (s.expires_in || 3600)), email: s.user && s.user.email };
    save(KEY_SESSION, sess);
    return sess;
  }
  var refreshing = null; // the guides check and the My Building backup can ask at the same moment
  function freshSession() {
    if (!refreshing) refreshing = renewSession().then(function (s) { refreshing = null; return s; }, function (e) { refreshing = null; throw e; });
    return refreshing;
  }
  function renewSession() {
    var s = load(KEY_SESSION);
    if (!s) return Promise.resolve(null);
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s);
    return api('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (j) {
      if (j.access_token) return keepSession(j);
      if (j._status >= 400 && j._status < 500 && j._status !== 429) { drop(KEY_SESSION); return null; } // refresh token no longer valid
      throw new Error('offline');
    });
  }
  function fn(name, body) {
    return freshSession().then(function (s) {
      if (!s) return { _status: 401, code: 'not_signed_in' };
      return api('/functions/v1/' + name, body, s.access_token);
    });
  }
  // Takes the guides, and any backed-up My Building data, off this phone.
  // Building entries still waiting to be backed up stay for the same person's next sign-in.
  function wipe() {
    drop(KEY_CONTENT);
    var b = load('tg.building');
    if (!b || b.dirty) return;
    try { indexedDB.deleteDatabase(b.db); drop('tg.building'); } catch (e) { /* storage blocked: nothing was kept */ }
  }
  window.TG_ACCOUNT = {
    call: fn,
    userId: function () {
      try { return JSON.parse(atob(load(KEY_SESSION).access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch (e) { return 'unknown'; }
    }
  };
  function signOut(message) {
    var s = load(KEY_SESSION);
    drop(KEY_SESSION); wipe();
    if (s) api('/auth/v1/logout', {}, s.access_token).catch(function () {});
    if (started) { location.hash = ''; location.reload(); return; }
    showLogin(message);
  }

  // ---------- screens ----------
  function showLogin(message, mode) {
    mode = mode || 'in';
    var up = mode === 'up';
    screen(
      '<h1 class="page-title">' + (up ? 'Create account' : 'Sign in') + '</h1>' +
      '<p class="hero-sub">TekGuide: plain-language guides for building maintenance techs.</p>' +
      (message ? '<p class="auth-note">' + esc(message) + '</p>' : '') +
      '<form class="auth-form" novalidate>' +
        '<label class="label" for="a-email">Email</label>' +
        '<input id="a-email" type="email" autocomplete="email" required>' +
        '<label class="label" for="a-pass">Password</label>' +
        '<input id="a-pass" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" minlength="8" required>' +
        '<div id="a-msg"></div>' +
        '<button class="btn" type="submit">' + (up ? 'Create account' : 'Sign in') + '</button>' +
      '</form>' +
      '<p class="auth-links">' +
        (up ? '<a href="#" data-mode="in">I already have an account</a>'
            : '<a href="#" data-mode="up">Create an account</a> · <a href="#" data-mode="reset">Forgot password?</a>') +
      '</p>' +
      '<p class="auth-fine">One account works on one phone at a time. Signing in on a new phone signs out the old one.</p>');
    var form = view.querySelector('form'), msg = view.querySelector('#a-msg');
    view.querySelectorAll('[data-mode]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var m = a.getAttribute('data-mode');
        if (m === 'reset') return showReset();
        showLogin(null, m);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('#a-email').value.trim(), pass = form.querySelector('#a-pass').value;
      if (!email || pass.length < 8) { msg.innerHTML = err('Enter your email and a password of at least 8 characters.'); return; }
      form.querySelector('button').disabled = true;
      msg.innerHTML = '';
      var call = up ? api('/auth/v1/signup', { email: email, password: pass })
                    : api('/auth/v1/token?grant_type=password', { email: email, password: pass });
      call.then(function (j) {
        if (j.access_token) {
          keepSession(j);
          return fn('claim-device').then(function () { return check(); });
        }
        form.querySelector('button').disabled = false;
        if (up && j._status < 300) { showLogin('Check your email and tap the link to confirm your account, then sign in.'); return; }
        msg.innerHTML = err(up ? (j.msg || j.error_description || 'Could not create the account. Try a different email or a longer password.')
                               : 'Email or password is wrong, or the email is not confirmed yet.');
      }).catch(function () {
        form.querySelector('button').disabled = false;
        msg.innerHTML = err('No connection. Check your signal and try again.');
      });
    });
  }

  function showReset() {
    screen('<h1 class="page-title">Reset password</h1>' +
      '<form class="auth-form"><label class="label" for="r-email">Email</label><input id="r-email" type="email" autocomplete="email" required>' +
      '<div id="r-msg"></div><button class="btn" type="submit">Send reset link</button></form>' +
      '<p class="auth-links"><a href="#" id="r-back">Back to sign in</a></p>');
    view.querySelector('#r-back').addEventListener('click', function (e) { e.preventDefault(); showLogin(); });
    view.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      api('/auth/v1/recover', { email: view.querySelector('#r-email').value.trim() }).then(function () {
        showLogin('If that email has an account, a reset link is on its way.');
      }).catch(function () { view.querySelector('#r-msg').innerHTML = err('No connection. Try again.'); });
    });
  }

  // Reached from the link in the reset email, which signs the person in for this one job.
  function showNewPassword() {
    screen('<h1 class="page-title">New password</h1>' +
      '<form class="auth-form" novalidate><label class="label" for="p-new">New password</label>' +
      '<input id="p-new" type="password" autocomplete="new-password" minlength="8" required>' +
      '<div id="p-msg"></div><button class="btn" type="submit">Save password</button></form>');
    var form = view.querySelector('form'), msg = view.querySelector('#p-msg'), btn = form.querySelector('button');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var pass = form.querySelector('#p-new').value;
      if (pass.length < 8) { msg.innerHTML = err('Use at least 8 characters.'); return; }
      btn.disabled = true; msg.innerHTML = '';
      api('/auth/v1/user', { password: pass }, (load(KEY_SESSION) || {}).access_token, 'PUT').then(function (j) {
        if (j._status < 300) return fn('claim-device').then(check);
        btn.disabled = false;
        msg.innerHTML = err(j._status === 401 || j._status === 403 ? 'This link has expired. Go back to sign in and ask for a new one.'
          : (j.msg || 'Could not save that password. Try a different one.'));
      }).catch(function () { btn.disabled = false; msg.innerHTML = err('No connection. Try again.'); });
    });
  }

  // Links in Supabase emails come back as #access_token=...&type=recovery|signup, or #error=...
  function emailLink() {
    var h = new URLSearchParams(location.hash.slice(1));
    if (!h.get('access_token') && !h.get('error')) return false;
    history.replaceState(null, '', location.pathname); // keep the token out of the address bar and history
    if (h.get('error')) { showLogin('That email link has expired or was already used. Sign in, or ask for a new link.'); return true; }
    var email = '';
    try { email = JSON.parse(atob(h.get('access_token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch (e) { /* only used for display */ }
    keepSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, user: { email: email } });
    if (h.get('type') === 'recovery') showNewPassword();
    else fn('claim-device').then(check, check);
    return true;
  }

  function showSubscribe(note) {
    var s = load(KEY_SESSION) || {};
    screen('<h1 class="page-title">Subscribe</h1>' +
      '<p class="hero-sub">Your account is ready. Start a subscription to unlock every guide, flowchart and the brand directory.</p>' +
      (note ? '<p class="auth-note">' + esc(note) + '</p>' : '') +
      '<div id="s-msg"></div>' +
      '<button class="btn" type="button" id="s-go">Subscribe</button>' +
      '<p class="auth-links"><a href="#" id="s-check">I already paid, check again</a> · <a href="#" id="s-out">Sign out</a></p>' +
      '<p class="auth-fine">Signed in as ' + esc(s.email || '') + '. Payments are handled by Stripe. You can cancel any time.</p>');
    view.querySelector('#s-go').addEventListener('click', function (e) {
      e.target.disabled = true;
      fn('create-checkout').then(function (j) {
        if (j.url) { location.href = j.url; return; }
        if (j.code === 'already_subscribed') return check();
        e.target.disabled = false;
        view.querySelector('#s-msg').innerHTML = err('Could not open the payment page. Try again in a minute.');
      }).catch(function () { e.target.disabled = false; view.querySelector('#s-msg').innerHTML = err('No connection. Try again.'); });
    });
    view.querySelector('#s-check').addEventListener('click', function (e) { e.preventDefault(); check(); });
    view.querySelector('#s-out').addEventListener('click', function (e) { e.preventDefault(); signOut(); });
  }

  function showNoSignal() {
    screen('<h1 class="page-title">Need a signal</h1>' +
      '<p class="hero-sub">TekGuide needs to check your subscription at least every ' + (C.offlineGraceDays || 3) + ' days. Connect to Wi-Fi or cell data, then try again.</p>' +
      '<button class="btn" type="button" id="n-retry">Try again</button>');
    view.querySelector('#n-retry').addEventListener('click', check);
  }

  // ---------- start the app with content ----------
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('could not load ' + src)); };
      document.body.appendChild(s);
    });
  }
  function startApp(data) {
    if (started) return;
    started = true;
    document.documentElement.classList.remove('gated');
    Object.keys(data).forEach(function (k) { if (k.indexOf('TG_') === 0) window[k] = data[k]; });
    APP_FILES.reduce(function (p, f) { return p.then(function () { return loadScript(f); }); }, Promise.resolve())
      .then(function () { window.TG.start(); addAccountButton(); })
      .catch(function () { started = false; showNoSignal(); });
  }

  function addAccountButton() {
    var bar = document.querySelector('.topbar .wrap');
    if (!bar || document.getElementById('acct')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'acct'; b.className = 'acct-btn'; b.setAttribute('aria-label', 'Account'); b.textContent = '👤';
    bar.appendChild(b);
    b.addEventListener('click', function () {
      var s = load(KEY_SESSION) || {};
      var box = document.createElement('div');
      box.className = 'acct-menu'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Account');
      box.innerHTML = '<p class="label">Signed in as</p><p class="acct-email">' + esc(s.email || '') + '</p>' +
        '<button type="button" class="btn ghost sm" data-a="manage">Manage subscription</button>' +
        '<button type="button" class="btn ghost sm" data-a="out">Sign out</button>' +
        '<button type="button" class="btn ghost sm" data-a="close">Close</button>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var a = e.target.getAttribute('data-a');
        if (a === 'close') box.remove();
        if (a === 'out') {
          var B = window.TG && TG.building;
          if (B && B.waiting()) B.sync().then(function () { signOut(); }); else signOut(); // back up first when there's a signal
        }
        if (a === 'manage') fn('customer-portal').then(function (j) { if (j.url) location.href = j.url; else { if (window.TG && TG.toast) TG.toast('Could not open billing. Try again later.'); } });
      });
    });
  }

  // ---------- the main check ----------
  function useCacheOr(fallback) {
    var c = load(KEY_CONTENT);
    if (c && Date.now() - c.checkedAt < GRACE_MS) startApp(c.data);
    else fallback();
  }

  function check() {
    if (!load(KEY_SESSION)) {
      var why = null;
      try { why = sessionStorage.getItem('tg.why'); sessionStorage.removeItem('tg.why'); } catch (e) { /* ignore */ }
      wipe(); showLogin(why); return;
    }
    if (!load(KEY_CONTENT)) screen('<h1 class="page-title">Loading…</h1><p class="hero-sub">Checking your account.</p>');
    fn('get-content').then(function (j) {
      if (j.content) {
        save(KEY_CONTENT, { data: j.content, checkedAt: Date.now() });
        if (!started) startApp(j.content);
        return;
      }
      if (j.code === 'not_signed_in') { wipe(); showLogin('Please sign in again.'); return; }
      if (j.code === 'other_device') {
        var why = "You're signed in on another device. Sign in here to use TekGuide on this phone instead.";
        drop(KEY_SESSION); wipe();
        if (started) { try { sessionStorage.setItem('tg.why', why); } catch (e) { /* ignore */ } location.reload(); } else showLogin(why);
        return;
      }
      if (j.code === 'no_subscription') { wipe(); if (started) location.reload(); else showSubscribe(); return; }
      if (!started) useCacheOr(showNoSignal); // server trouble: use the saved copy if it's recent
    }).catch(function () { if (!started) useCacheOr(showNoSignal); });
  }

  // ---------- go ----------
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && started) check(); });
  if (window.TG_PRELOADED) { startApp(window.TG_PRELOADED); return; } // single-file preview
  if (emailLink()) return;
  var params = new URLSearchParams(location.search);
  if (params.get('checkout')) history.replaceState(null, '', location.pathname + location.hash);

  if (params.get('checkout') === 'success') {
    // Stripe's payment notice can take a few seconds to arrive. Check a few times.
    screen('<h1 class="page-title">Activating…</h1><p class="hero-sub">Thanks! Turning on your subscription.</p>');
    var tries = 0;
    (function poll() {
      fn('get-content').then(function (j) {
        if (j.content) { save(KEY_CONTENT, { data: j.content, checkedAt: Date.now() }); startApp(j.content); }
        else if (j.code === 'no_subscription' && ++tries < 8) setTimeout(poll, 2500);
        else check();
      }).catch(function () { check(); });
    })();
  } else {
    // Open right away from the saved copy (works with no signal), then re-check in the background.
    var cached = load(KEY_CONTENT);
    if (load(KEY_SESSION) && cached && Date.now() - cached.checkedAt < GRACE_MS) startApp(cached.data);
    check();
  }
})();
