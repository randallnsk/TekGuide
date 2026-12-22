/* Tech Guide: app shell, page switching and page rendering. */
(function () {
  'use strict';

  var TG = window.TG = window.TG || {};
  var CONTENT = window.TG_CONTENT || {};

  TG.SYSTEMS = [
    { id: 'hvac', name: 'HVAC', full: 'Heating, ventilation and air conditioning', color: 'var(--c-hvac)', icon: 'air', blurb: 'Keeps the air comfortable, fresh and moving.' },
    { id: 'plumbing', name: 'Plumbing', full: 'Water in, waste out', color: 'var(--c-plumb)', icon: 'drop', blurb: 'Brings clean water in and takes waste out.' },
    { id: 'electrical', name: 'Electrical', full: 'Power for the whole building', color: 'var(--c-elec)', icon: 'bolt', blurb: 'Powers everything. Treat it with respect.' },
    { id: 'fire', name: 'Fire & Life Safety', short: 'Fire & Safety', full: 'Alarms, sprinklers and exits', color: 'var(--c-fire)', icon: 'flame', blurb: 'Alarms, sprinklers and exits that protect people.' }
  ];
  TG.sys = function (id) { return TG.SYSTEMS.filter(function (s) { return s.id === id; })[0]; };
  TG.content = CONTENT;

  /* ---------- helpers ---------- */
  var ICONS = {
    air: '<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"/>',
    home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="m9 13 2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    stop: '<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path d="M12 7v6"/><path d="M12 17h.01"/>',
    back: '<path d="M15 6l-6 6 6 6"/>'
  };
  TG.icon = function (name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  };
  TG.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  TG.store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: app still works */ } }
  };
  TG.toast = function (msg) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  };

  /* ---------- glossary linking ---------- */
  // Every glossary term becomes tappable the first time it appears in a card.
  var GLOSS = [];
  TG.SYSTEMS.forEach(function (s) {
    var c = CONTENT[s.id];
    if (c && c.glossary) c.glossary.forEach(function (g) { GLOSS.push({ term: g.term, def: g.def, match: g.match || [g.term], sys: s.id }); });
  });
  TG.GLOSS = GLOSS;
  var keyMap = {};
  var acronyms = {};
  var termRe = null;
  (function () {
    var keys = [];
    GLOSS.forEach(function (g, i) { g.match.forEach(function (k) { keyMap[k.toLowerCase()] = i; keys.push(k); if (/^[A-Z0-9&]+$/.test(k)) acronyms[k.toLowerCase()] = k; }); });
    if (!keys.length) return;
    keys.sort(function (a, b) { return b.length - a.length; });
    termRe = new RegExp('\\b(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\b', 'gi');
  })();

  // Turn plain content text into safe HTML: **bold** + tappable glossary terms.
  TG.fmt = function (text, seen) {
    text = String(text);
    var out = '', last = 0, m;
    if (termRe && seen) {
      termRe.lastIndex = 0;
      while ((m = termRe.exec(text))) {
        var i = keyMap[m[0].toLowerCase()];
        if (i == null || seen.has(i)) continue;
        var ac = acronyms[m[0].toLowerCase()];
        if (ac && m[0] !== ac) continue;
        seen.add(i);
        out += TG.esc(text.slice(last, m.index)) + '<button type="button" class="term" data-g="' + i + '">' + TG.esc(m[0]) + '</button>';
        last = m.index + m[0].length;
      }
    }
    out += TG.esc(text.slice(last));
    return out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  };
  TG.plain = function (text) { return String(text).replace(/\*\*/g, ''); };

  /* ---------- shared bits ---------- */
  var DISCLAIMER = '<p class="disclaimer">General training guide for new technicians. Always follow your building\'s written procedures, the equipment maker\'s instructions and your supervisor. Have a senior tech or safety lead review this guide before relying on it.</p>';

  TG.DISCLAIMER = DISCLAIMER;

  // The colored band that opens every page. The top bar and phone status area take the same color.
  TG.band = function (o) {
    return '<header class="band ' + (o.cls || '') + '"><div class="wrap">' +
      (o.back ? '<a class="back" href="#' + o.back + '">' + TG.icon('back') + TG.esc(o.backText || 'Home') + '</a>' : '') +
      '<h1 class="page-title">' + o.title + '</h1>' + (o.sub ? '<p class="hero-sub">' + o.sub + '</p>' : '') + (o.more || '') + '</div></header>';
  };

  // A cut-away building. Each trade is drawn in the same color as its button.
  var CUTAWAY = '<svg class="cutaway" viewBox="0 0 200 300" aria-hidden="true">' +
    '<rect class="k-ground" x="0" y="238" width="200" height="62"/>' +
    '<rect class="k-wall" x="14" y="60" width="172" height="232"/>' +
    '<path class="k-shade" d="M150 60h36v232h-36z"/>' +
    '<g class="k-ink"><rect x="10" y="56" width="180" height="7"/><rect x="14" y="114" width="172" height="5"/><rect x="14" y="174" width="172" height="5"/><rect x="0" y="234" width="200" height="6"/>' +
      '<rect x="14" y="60" width="5" height="232"/><rect x="181" y="60" width="5" height="232"/><rect x="10" y="290" width="180" height="6"/></g>' +
    // electrical: panel, conduit, lights
    '<g class="k-elec"><path d="M31 262V70M31 86h22M31 128h22M31 188h22" fill="none" stroke-width="4"/><rect x="24" y="252" width="26" height="32" rx="2"/></g>' +
    '<g class="k-glow"><path d="M53 88h26l9 25H44zM53 130h26l9 43H44zM53 190h26l9 43H44z"/></g>' +
    '<g class="k-ink"><rect x="51" y="84" width="30" height="5" rx="1"/><rect x="51" y="126" width="30" height="5" rx="1"/><rect x="51" y="186" width="30" height="5" rx="1"/><path d="M32 260h10v3H32zM32 267h10v3H32zM32 274h10v3H32z"/></g>' +
    // HVAC: rooftop unit, duct, diffusers
    '<g class="k-hvac"><rect x="42" y="26" width="72" height="30" rx="3"/><rect x="96" y="54" width="13" height="80"/><rect x="60" y="67" width="96" height="11" rx="2"/><rect x="92" y="123" width="62" height="10" rx="2"/><path d="M136 78h14l4 6h-22zM132 133h14l4 6h-22z"/></g>' +
    '<g class="k-lite"><circle cx="62" cy="41" r="10"/><path d="M84 33h22v3H84zM84 40h22v3H84zM84 47h22v3H84z"/></g><path class="k-hvac" d="M55 39.500h14v3H55zM60.500 34h3v14h-3z"/>' +
    // plumbing: water heater, riser, sink, toilet, vent
    '<g class="k-plumb"><rect x="66" y="250" width="26" height="38" rx="6"/><path d="M79 250v-10h41M120 284V42M120 160h16M120 156h-14" fill="none" stroke-width="5"/><path d="M134 150h18c0 11-4 15-9 16v8h-7v-8c-3-3-2-9-2-16z"/><rect x="149" y="139" width="6" height="17" rx="2"/><path d="M92 150h18l-3 9H95z"/></g>' +
    '<path class="k-ink" d="M100 150v-7h7v3h-4v4z"/>' +
    // fire: riser, heads, valve wheel, extinguisher
    '<g class="k-fire"><path d="M171 286V70M171 70h-8M171 124h-10M171 184h-60" fill="none" stroke-width="5"/><path d="M160 68h6v5h3l-6 5-6-5h3zM158 122h6v5h3l-6 5-6-5h3zM110 182h6v5h3l-6 5-6-5h3zM138 182h6v5h3l-6 5-6-5h3z"/><circle cx="171" cy="262" r="9"/><rect x="146" y="214" width="8" height="19" rx="3"/></g><circle class="k-wall" cx="171" cy="262" r="4"/>' +
    '<g class="k-ink"><rect x="96" y="203" width="20" height="31" rx="1"/><path d="M52 104h34v3H82v7h-3v-7H60v7h-3v-7h-5zM60 94h14v10H60z"/><rect x="147" y="211" width="6" height="4"/></g></svg>';

  // The calls a tech gets most, straight to the guide.
  var COMMON = [
    ['hvac', 'hot-cold', 'Too hot or cold'], ['plumbing', 'pipe-leak', 'Leaking pipe'], ['plumbing', 'clog', 'Clogged toilet'], ['electrical', 'breaker', 'Breaker tripped'],
    ['hvac', 'leak', 'Ceiling leak'], ['plumbing', 'hot-water', 'No hot water'], ['electrical', 'lights-out', 'Lights out'], ['fire', 'trouble', 'Fire panel trouble']
  ];

  /* ---------- pages ---------- */
  function renderHome() {
    var p = TG.rounds ? TG.rounds.progress() : { done: 0, total: 0 };
    var pct = p.total ? Math.round(p.done / p.total * 100) : 0;
    return TG.band({
      cls: 'band-home', title: 'TekGuide', sub: 'Tap a system, or search what is wrong.',
      more: '<div class="pick">' + CUTAWAY + '<nav class="systems" aria-label="Systems">' + TG.SYSTEMS.map(function (s) {
        return '<a class="sys-tile sys-' + s.id + '" href="#' + s.id + '">' + TG.icon(s.icon) + '<span>' + TG.esc(s.short || s.name) + '</span></a>';
      }).join('') + '</nav></div>'
    }) +
      '<section class="wrap">' +
        '<div class="section-head"><h2>Common calls</h2></div>' +
        '<div class="common">' + COMMON.filter(function (c) {
          return CONTENT[c[0]] && CONTENT[c[0]].guides.some(function (g) { return g.id === c[1]; });
        }).map(function (c) {
          var s = TG.sys(c[0]);
          return '<button type="button" data-go="' + c[0] + '" data-target="g-' + c[0] + '-' + c[1] + '" style="--sys:' + s.color + '">' + TG.icon(s.icon) + '<span>' + c[2] + '</span></button>';
        }).join('') + '</div>' +
        '<div class="section-head"><h2>On the job</h2></div>' +
        '<a class="plate" href="#rounds">' +
          '<div><div class="plate-title">Daily rounds</div><div class="plate-sub">' + (p.done === 0 ? 'Not started today' : p.done === p.total ? 'All done today' : 'Keep going') + '</div></div>' +
          '<div class="plate-count" id="home-count">' + p.done + '/' + p.total + '</div>' +
          '<div class="plate-bar"><i style="width:' + pct + '%"></i></div>' +
        '</a>' +
        (TG.building ? TG.building.homeTile() : '') +
        '<a class="brand-tile" href="#brands"><span class="brand-tile-mark">A–Z</span>' +
          '<div><strong>Brand directory</strong><span>Tech support numbers and manuals for ' + ((window.TG_BRANDS && window.TG_BRANDS.list.length) || '') + ' makers.</span></div></a>' +
        (TG.plans ? TG.plans.homeTile() : '') +
        '<a class="stop-tile" href="#escalate"><span class="octagon">STOP</span>' +
          '<div><strong>Stop &amp; call</strong><span>When to stop and get a senior tech.</span></div></a>' +
        DISCLAIMER +
      '</section>';
  }

  // Which tab each system page was left on, so Back returns to the same place.
  var tabOf = TG.tabOf = {};
  function showTab(name) {
    var body = view.querySelector('.sys-body'); if (!body) return;
    var id = body.getAttribute('data-sys'); tabOf[id] = name;
    body.querySelectorAll('.block').forEach(function (b) { b.hidden = b.id !== id + '-' + name; });
    view.querySelectorAll('[data-tab]').forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-tab') === name); });
  }

  function renderSystem(s) {
    var c = CONTENT[s.id];
    if (!c) return renderHome();
    var id = s.id;
    var h = '';

    var tabs = [['fix', 'Fix it'], ['equipment', 'Equipment'], ['safety', 'Safety'], ['overview', 'Basics'], ['words', 'Words']];
    var open = tabOf[id] || 'fix';
    h += TG.band({ back: 'home', title: TG.esc(s.short || s.name), sub: TG.esc(s.full) }) +
      '<nav class="tabs" aria-label="Sections"><div class="wrap">' + tabs.map(function (t) {
        return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === open) + '">' + t[1] + '</button>';
      }).join('') + '</div></nav>';

    h += '<div class="wrap sys-body" data-sys="' + id + '" style="--sys:' + s.color + '">';

    // Overview
    var o = c.overview, seen = new Set();
    h += '<section class="block" id="' + id + '-overview"' + (open === 'overview' ? '' : ' hidden') + '>' +
      '<div class="prose"><p class="lead">' + TG.fmt(o.lead, seen) + '</p>' +
      o.paragraphs.map(function (p) { return '<p>' + TG.fmt(p, seen) + '</p>'; }).join('') + '</div>';
    if (o.flow) {
      h += '<div class="flow"><span class="label">' + TG.esc(o.flowLabel || 'How it flows') + '</span><ol>' +
        o.flow.map(function (f) { return '<li><span>' + TG.esc(f) + '</span></li>'; }).join('') +
        '</ol><p>' + TG.esc(o.flowNote || '') + '</p></div>';
    }
    h += '</section>';

    // Equipment
    h += '<section class="block" id="' + id + '-equipment"' + (open === 'equipment' ? '' : ' hidden') + '><p class="tab-note">Tap one for pictures, what to check and manuals.</p><div class="equip">';
    c.equipment.forEach(function (e) {
      var key = id + '/' + e.id;
      h += '<button type="button" class="eq eq-open" id="eq-' + id + '-' + e.id + '" data-eq="' + key + '">' +
        '<span class="eq-pic">' + (TG.equip ? TG.equip.thumb(key) : '') + '</span>' +
        '<span class="eq-name">' + TG.esc(e.name) + '</span><span class="eq-tag">' + TG.esc(e.tag) + '</span></button>';
    });
    h += '</div></section>';

    // Troubleshooting guides
    h += '<section class="block" id="' + id + '-fix"' + (open === 'fix' ? '' : ' hidden') + '><div class="guides">';
    c.guides.forEach(function (g) {
      h += '<a class="guide" id="g-' + id + '-' + g.id + '" href="#' + id + '/' + g.id + '"><span class="guide-title">' + TG.esc(g.title) + '</span>' +
        '<span class="guide-sym">' + TG.esc(g.symptom) + '</span>' + TG.icon('back') + '</a>';
    });
    h += '</div></section>';

    // Safety
    h += '<section class="block" id="' + id + '-safety"' + (open === 'safety' ? '' : ' hidden') + '><div class="warnings">';
    c.safety.warnings.forEach(function (w) {
      h += '<article class="warning ' + (w.level === 'danger' ? 'danger' : '') + '"><span class="label">' + (w.level === 'danger' ? 'Danger' : 'Caution') + '</span>' +
        '<h3>' + TG.esc(w.title) + '</h3><p>' + TG.fmt(w.text, new Set()) + '</p></article>';
    });
    h += '</div>';
    var l = c.safety.loto;
    h += '<div class="hazard loto" id="' + id + '-loto"><div class="loto-body"><span class="label">' + TG.esc(l.label || 'Before hands-on work') + '</span><h3>' + TG.esc(l.title || 'Lockout / Tagout') + '</h3>' +
      '<p>' + TG.fmt(l.intro, new Set()) + '</p>' +
      '<ol class="steps-list">' + l.steps.map(function (st) { return '<li><div>' + TG.fmt(st, null) + '</div></li>'; }).join('') + '</ol></div></div>';
    h += '</section>';

    // Glossary
    h += '<section class="block" id="' + id + '-words"' + (open === 'words' ? '' : ' hidden') + '><dl class="glossary">';
    GLOSS.forEach(function (g, i) {
      if (g.sys !== id) return;
      var sn = new Set([i]);
      h += '<div class="gl" id="gl-' + i + '"><dt>' + TG.esc(g.term) + '</dt><dd>' + TG.fmt(g.def, sn) + '</dd></div>';
    });
    h += '</dl></section>' + DISCLAIMER + '</div>';
    return h;
  }

  function renderEscalate() {
    var E = window.TG_ESCALATION || { universal: [], whoToCall: [], systems: {} };
    var h = TG.band({ back: 'home', title: 'Stop &amp; call', sub: 'Senior techs would much rather get a call than fix a mistake.' });
    h += '<section class="wrap">' + (TG.building ? TG.building.callList() : '') + '<div class="section-head"><h2>Stop right away if</h2></div><div class="stops">' +
      E.universal.map(function (u, i) {
        return '<article class="stop" id="esc-u-' + i + '"><span class="octagon"></span><div><h3>' + TG.esc(u.title) + '</h3><p>' + TG.fmt(u.text, null) + '</p></div></article>';
      }).join('') + '</div>';
    h += '<div class="section-head"><h2>Who to call</h2></div><div class="calls">' +
      E.whoToCall.map(function (w) { return '<div class="call"><strong>' + TG.esc(w.who) + '</strong><span>' + TG.esc(w.when) + '</span></div>'; }).join('') +
      '<div class="call"><strong>Manufacturer tech support</strong><span>Questions about a specific unit, usually made by your senior tech. <a href="#brands">Open the brand directory</a>.</span></div>' +
      '</div><p class="note">' + TG.esc(E.whoToCallNote || '') + '</p>';
    h += '<div class="section-head"><h2>Stop by system</h2></div>';
    TG.SYSTEMS.forEach(function (s) {
      var list = E.systems[s.id];
      h += '<details class="sys-list" id="esc-' + s.id + '" style="--sys:' + s.color + '"><summary>' + TG.icon(s.icon) + TG.esc(s.name) + '</summary>' +
        (list ? '<ul>' + list.map(function (x) { return '<li>' + TG.fmt(x, null) + '</li>'; }).join('') + '</ul>'
              : '<p class="note">Coming with the ' + TG.esc(s.name) + ' section.</p>') + '</details>';
    });
    h += DISCLAIMER + '</section>';
    return h;
  }

  /* ---------- router ---------- */
  var view = document.getElementById('view');
  var pendingFocus = null;

  TG.focusTarget = function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    var block = el.closest('.block');
    if (block && block.hidden) showTab(block.id.split('-').pop());
    if (el.classList.contains('eq-open') && TG.equip) TG.equip.open(el.getAttribute('data-eq'), el);
    if (el.closest('[data-plgroup][hidden]')) TG.plans.show('all');
    var parent = el.parentElement && el.parentElement.closest('details');
    if (parent) parent.open = true;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };

  // Go to a page, then optionally scroll to something on it.
  TG.go = function (page, targetId) {
    // A guide has its own page: g-hvac-no-run opens #hvac/no-run.
    var g = targetId && targetId.indexOf('g-' + page + '-') === 0 && page + '/' + targetId.slice(page.length + 3);
    if (g && TG.guide && TG.guide.find(g)) { location.hash = g; return; }
    var current = (location.hash || '#home').slice(1);
    if (current === page) { if (targetId) TG.focusTarget(targetId); return; }
    pendingFocus = targetId || null;
    location.hash = page;
  };

  function route() {
    var page = (location.hash || '').slice(1) || 'home';
    var gd = TG.guide && TG.guide.find(page);
    var s = gd ? gd.sys : TG.sys(page);
    var html;
    if (gd) html = TG.guide.render(page);
    else if (s) html = renderSystem(s);
    else if (page === 'rounds' && TG.rounds) html = TG.rounds.render();
    else if (page === 'brands' && TG.brands) html = TG.brands.render();
    else if (page === 'plans' && TG.plans) html = TG.plans.render();
    else if (page === 'escalate') html = renderEscalate();
    else if (page.split('/')[0] === 'building' && TG.building) html = TG.building.render(page);
    else { page = 'home'; html = renderHome(); }
    view.innerHTML = html;
    var root = document.documentElement, top = page.split('/')[0];
    root.setAttribute('data-page', gd ? 'guide' : s ? 'sys' : top); root.setAttribute('data-sys', s ? s.id : '');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--band').trim());
    document.querySelectorAll('.bottomnav [data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === page.split('/')[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (TG.building) TG.building.showNav();
    var titles = { building: 'My Building · TekGuide', home: 'TekGuide', rounds: 'Daily Rounds · TekGuide', escalate: 'Stop & Call · TekGuide', brands: 'Brands · TekGuide', plans: 'Blueprints · TekGuide' };
    document.title = gd ? gd.g.title + ' · TekGuide' : s ? s.name + ' · TekGuide' : (titles[page.split('/')[0]] || 'TekGuide');
    if (page === 'rounds' && TG.rounds) TG.rounds.bind();
    if (page === 'brands' && TG.brands) TG.brands.bind();
    if (page.split('/')[0] === 'building' && TG.building) TG.building.bind();
    if (pendingFocus) { var t = pendingFocus; pendingFocus = null; setTimeout(function () { TG.focusTarget(t); }, 30); }
    else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- clicks: jump links, glossary terms ---------- */
  var sheet = document.getElementById('term-sheet');
  function openTerm(i) {
    var g = GLOSS[i]; if (!g) return;
    var s = TG.sys(g.sys);
    sheet.querySelector('h3').textContent = g.term;
    sheet.querySelector('p').textContent = g.def;
    sheet.querySelector('.label').textContent = s.name + ' · Words to know';
    sheet.setAttribute('data-g', i);
    sheet.hidden = false;
    sheet.querySelector('.sheet-close').focus();
  }
  function closeTerm() { sheet.hidden = true; }
  sheet.querySelector('.sheet-close').addEventListener('click', closeTerm);
  sheet.querySelector('.sheet-link').addEventListener('click', function () {
    var i = +sheet.getAttribute('data-g'); closeTerm(); if (TG.equip) TG.equip.close(); TG.go(GLOSS[i].sys, 'gl-' + i);
  });

  document.addEventListener('click', function (e) {
    var term = e.target.closest('.term');
    if (term) { e.preventDefault(); openTerm(+term.getAttribute('data-g')); return; }
    var eqBtn = e.target.closest('.eq-open');
    if (eqBtn && TG.equip) { e.preventDefault(); TG.equip.open(eqBtn.getAttribute('data-eq'), eqBtn); return; }
    var tab = e.target.closest('[data-tab]');
    if (tab) {
      showTab(tab.getAttribute('data-tab'));
      var bar = view.querySelector('.tabs'), top = document.querySelector('.topbar');
      window.scrollTo(0, Math.min(window.scrollY, bar.previousElementSibling.offsetTop + bar.previousElementSibling.offsetHeight - top.offsetHeight));
      return;
    }
    var go = e.target.closest('[data-go]');
    if (go) { TG.go(go.getAttribute('data-go'), go.getAttribute('data-target')); return; }
    var jump = e.target.closest('[data-jump]');
    if (jump) { e.preventDefault(); TG.focusTarget(jump.getAttribute('data-jump')); return; }
    if (!sheet.hidden && !e.target.closest('.sheet')) closeTerm();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeTerm(); });

  /* ---------- offline support (only works when hosted as a normal website) ---------- */
  try {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('service-worker.js').catch(function () {});
    }
  } catch (e) { /* not available here; the app still works online */ }

  // Redraw the current page in place (after saved data changes).
  TG.refresh = function () { var y = window.scrollY; route(); window.scrollTo(0, y); };
  TG.start = function () {
    var go = function () { if (TG.search) TG.search.init(); route(); };
    if (TG.building) TG.building.init().then(go, go); else go();
  };
  // loader.js starts the app itself once the content and every app file have loaded.
  if (!window.TG_LOADER) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', TG.start);
    else setTimeout(TG.start, 0);
  }
})();
