/* Tech Guide: search across every section. Runs on the phone, no internet needed. */
(function () {
  'use strict';
  var TG = window.TG;
  var index = [];

  function build() {
    index = [];
    var C = TG.content;
    TG.SYSTEMS.forEach(function (s) {
      var c = C[s.id];
      if (!c) return;
      var add = function (type, title, text, target, boost) {
        index.push({ sys: s, type: type, title: TG.plain(title), text: TG.plain(text), target: target, page: s.id, boost: boost || 0 });
      };
      add('Overview', s.name + ' overview', [c.overview.lead].concat(c.overview.paragraphs).join(' '), s.id + '-overview', 0);
      c.equipment.forEach(function (e) {
        add('Equipment', e.name + ' (' + e.tag + ')', e.what + ' ' + e.where + ' ' + e.check.join('. ') + (((window.TG_WIRING || {}).byEquipment || {})[s.id + '/' + e.id] ? ' wiring diagram' : ''), 'eq-' + s.id + '-' + e.id, 1);
      });
      c.guides.forEach(function (g) {
        add('Fix it', g.title, g.symptom + ' ' + g.steps.join(' ') + ' ' + g.stopIf.join('. '), 'g-' + s.id + '-' + g.id, 8);
      });
      c.safety.warnings.forEach(function (w) { add('Safety', w.title, w.text, s.id + '-safety', 1); });
      add('Safety', c.safety.loto.title || 'Lockout / tagout (LOTO)', c.safety.loto.intro + ' ' + c.safety.loto.steps.join(' '), s.id + '-loto', 2);
    });
    TG.GLOSS.forEach(function (g, i) {
      var s = TG.sys(g.sys);
      index.push({ sys: s, type: 'Word', title: g.term, text: g.def + ' ' + g.match.join(' '), target: 'gl-' + i, page: g.sys, boost: 1 });
    });
    var R = window.TG_ROUNDS || {};
    Object.keys(R).forEach(function (sid) {
      R[sid].forEach(function (r, i) {
        index.push({ sys: TG.sys(sid), type: 'Daily rounds', title: r.text, text: r.why, target: 'r-' + sid + '-' + i, page: 'rounds', boost: 0 });
      });
    });
    var BR = window.TG_BRANDS;
    if (BR) {
      BR.list.forEach(function (b) {
        index.push({ sys: TG.sys((b.trades || ['hvac'])[0] === 'electrical' ? 'electrical' : ((b.trades || ['hvac'])[0] === 'plumbing' ? 'plumbing' : 'hvac')), type: 'Brand', title: b.name, text: (b.aka || '') + ' ' + (b.search || '') + ' ' + b.makesText + ' ' + b.phones.map(function (p) { return p.label + ' ' + p.number; }).join(' '), target: 'brand-' + b.id, page: 'brands', boost: 6 });
      });
    }
    if (TG.building) TG.building.searchItems().forEach(function (b) { b.sys = null; b.target = null; index.push(b); });
    if (TG.plans) TG.plans.searchItems().forEach(function (b) { index.push(b); });
    var E = window.TG_ESCALATION;
    if (E) {
      E.universal.forEach(function (u, i) {
        index.push({ sys: null, type: 'Stop & call', title: u.title, text: u.text, target: 'esc-u-' + i, page: 'escalate', boost: 2 });
      });
    }
  }

  // Words that say nothing about the problem, so they never block a match.
  var SKIP = ' the an is are was my in on at of to it its and or from with for this that there has have not no like get got getting keep keeps kept wont dont doesnt cant isnt '
    .split(' ');
  // "tripping", "tripped" and "trips" all become "trip", which matches any form of the word.
  function stem(t) {
    var m = t.match(/^(.{3,}?)(ing|ed)$/);
    if (m) return m[1].replace(/([bdgmnprt])\1$/, '$1');
    return /[^s]s$/.test(t) && t.length > 4 ? t.slice(0, -1) : t;
  }
  function tokens(q) {
    var all = q.toLowerCase().replace(/['’]/g, '').replace(/[^\w\s/-]/g, ' ').split(/\s+/)
      .filter(function (t) { return t.length > 1 || /\d/.test(t); });
    // "no" matters in "no hot water", but only as part of the phrase, which run() scores separately.
    var useful = all.filter(function (t) { return SKIP.indexOf(t) === -1; });
    return (useful.length ? useful : all).map(stem);
  }

  // Emergencies always come first, however the tech words it. Titles match content/escalation.js.
  var URGENT = [
    { title: 'You smell gas', test: function (q) { return /rotten egg/.test(q) || (/\bgas\b/.test(q) && /smell|odou?r|leak|hiss/.test(q)); } },
    { title: 'Smoke, fire or sparks', test: function (q) {
      return /spark|arcing|on fire|flames?\b|burning/.test(q) || (/smok(e|ing)/.test(q) && !/detector|alarm|head/.test(q)); } },
    { title: 'Someone is hurt', test: function (q) { return /shocked|electrocut|\bhurt\b|injur|bleeding|unconscious|passed out/.test(q); } },
    { title: 'Water near electricity', test: function (q) { return /water|leak|flood|wet/.test(q) && /electric|outlet|breaker|panel|switchgear|transformer/.test(q); } }
  ];
  function urgent(q) {
    var hits = URGENT.filter(function (u) { return u.test(q); }).map(function (u) { return u.title; });
    return index.filter(function (it) { return it.page === 'escalate' && hits.indexOf(it.title) !== -1; });
  }

  // Returns { list, exact }. exact is false when nothing had every word and these are only the closest.
  function run(q) {
    var toks = tokens(q);
    if (!toks.length) return { list: [], exact: true };
    var ql = q.toLowerCase().trim();
    var first = urgent(ql);
    var scored = [];
    index.forEach(function (it) {
      if (first.indexOf(it) !== -1) return;
      var title = it.title.toLowerCase(), hay = title + ' ' + it.text.toLowerCase();
      var found = toks.filter(function (t) { return hay.indexOf(t) !== -1; });
      if (!found.length) return;
      var score = it.boost;
      if (title.indexOf(ql) !== -1) score += 10;
      found.forEach(function (t) { if (title.indexOf(t) !== -1) score += 3; });
      scored.push({ it: it, score: score, n: found.length });
    });
    var full = scored.filter(function (o) { return o.n === toks.length; });
    var best = scored.reduce(function (m, o) { return Math.max(m, o.n); }, 0);
    var use = full.length ? full : scored.filter(function (o) { return o.n === best; });
    use.sort(function (a, b) { return b.score - a.score; });
    return {
      list: first.concat(use.map(function (o) { return o.it; })).slice(0, full.length ? 25 : 8),
      exact: !!(full.length || first.length)
    };
  }

  function highlight(str, toks) {
    var h = TG.esc(str);
    toks.forEach(function (t) {
      var re = new RegExp('(' + TG.esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      h = h.replace(/(<[^>]+>)|([^<]+)/g, function (m, tag, txt) { return tag || txt.replace(re, '<mark>$1</mark>'); });
    });
    return h;
  }

  function snippet(text, toks) {
    var lower = text.toLowerCase(), pos = -1;
    toks.forEach(function (t) { var p = lower.indexOf(t); if (p !== -1 && (pos === -1 || p < pos)) pos = p; });
    if (pos === -1) pos = 0;
    var start = Math.max(0, pos - 40), end = Math.min(text.length, start + 130);
    return (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
  }

  TG.search = {
    refresh: function () { build(); },
    init: function () {
      build();
      var input = document.getElementById('q');
      var panel = document.getElementById('results');
      var clear = document.getElementById('q-clear');
      var current = [];

      function close() { panel.hidden = true; }
      function show() {
        var q = input.value;
        clear.hidden = !q;
        if (!q.trim()) { close(); return; }
        var toks = tokens(q);
        var found = run(q);
        current = found.list;
        var h = '<div class="wrap"><div class="results-head label">' + (current.length && !found.exact ? 'No exact match. Closest guides:' :
          current.length + (current.length === 1 ? ' match' : ' matches')) + '</div>';
        if (!current.length) {
          h += '<p class="empty-results">Nothing found for “' + TG.esc(q) + '”. Try a simpler word, like <strong>leak</strong>, <strong>filter</strong> or <strong>boiler</strong>.</p>';
        } else {
          current.forEach(function (it, i) {
            h += '<button type="button" class="result" data-i="' + i + '" style="--sys:' + (it.sys ? it.sys.color : it.place ? 'var(--accent)' : 'var(--danger)') + '">' +
              '<span class="result-meta label">' + TG.esc(it.place || (it.sys ? it.sys.name : 'All systems')) + ' · ' + TG.esc(it.type) + '</span>' +
              '<span class="result-title">' + highlight(it.title, toks) + '</span>' +
              '<span class="result-snip">' + highlight(snippet(it.text, toks), toks) + '</span></button>';
          });
        }
        panel.innerHTML = h + '</div>';
        panel.hidden = false;
      }

      input.addEventListener('input', show);
      input.addEventListener('focus', function () { if (input.value.trim()) show(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { input.value = ''; show(); input.blur(); }
        if (e.key === 'Enter' && current.length) { e.preventDefault(); pick(0); }
      });
      clear.addEventListener('click', function () { input.value = ''; show(); input.focus(); });
      panel.addEventListener('click', function (e) {
        var b = e.target.closest('.result'); if (b) pick(+b.getAttribute('data-i'));
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.search') && !e.target.closest('#results') && !e.target.closest('[data-action="search"]')) close();
      });
      document.querySelectorAll('[data-action="search"]').forEach(function (b) {
        b.addEventListener('click', function () { window.scrollTo(0, 0); input.focus(); if (input.value.trim()) show(); });
      });

      function pick(i) {
        var it = current[i]; if (!it) return;
        close(); input.blur();
        TG.go(it.page, it.target);
      }
    }
  };
})();
