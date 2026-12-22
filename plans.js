/* TekGuide: "Read blueprints" page (#plans). Walkthrough, symbols, sheet numbers, abbreviations. */
(function () {
  'use strict';
  var TG = window.TG;
  var D = window.TG_PLANS;
  if (!D) return;
  var f = function (s) { return TG.fmt(s, null); };
  var filter = 'all';
  var F = D.floor, trade = 'hvac', picked = 0, solid = false, zoom = 0, ZOOMS = [1, 1.5, 2.2, 3.2]; // zoom 0 = the whole drawing
  var TABS = [['read', 'How to read'], ['floor', 'Practice'], ['symbols', 'Symbols'], ['sheets', 'Sheets'], ['abbr', 'Short words']].filter(function (t) { return F || t[0] !== 'floor'; }); // saved older guides have no practice sheet

  function head(t) { return '<div class="section-head"><h2>' + t + '</h2></div>'; }
  function rows(list) {
    return '<dl class="pl-rows">' + list.map(function (r) { return '<div><dt>' + TG.esc(r[0]) + '</dt><dd>' + TG.esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }

  function read() {
    var S = D.sheet;
    return '<p class="lead">' + f(D.lead) + '</p>' +
      '<p class="wire-warn pl-gap"><strong>Do not bet your life on a drawing.</strong> ' + f(D.danger) + '</p>' +
      head('Step by step') + '<ol class="steps-list pl-steps">' + D.steps.map(function (s, i) {
        return '<li id="pl-step-' + i + '"><div><strong>' + TG.esc(s.title) + '</strong><p>' + f(s.text) + '</p></div></li>';
      }).join('') + '</ol>' +
      head('See it on a sheet') + '<p class="tab-note">' + TG.esc(S.caption) + '</p>' +
      '<svg class="pl-sheet" viewBox="0 0 360 296" role="img" aria-label="Example HVAC floor plan with nine numbered parts, explained in the list below">' + S.svg +
        S.marks.map(function (m, i) { return '<g class="y-n"><circle cx="' + m[0] + '" cy="' + m[1] + '" r="9"/><text x="' + m[0] + '" y="' + (m[1] + 4) + '" text-anchor="middle">' + (i + 1) + '</text></g>'; }).join('') + '</svg>' +
      '<ol class="spot">' + S.marks.map(function (m) { return '<li><span>' + f(m[2]) + '</span></li>'; }).join('') + '</ol>' +
      head('Use it on a real call') + D.practice.map(function (p, i) {
        return '<details class="sys-list" id="pl-try-' + i + '" style="--sys:' + TG.sys(p.sys).color + '"><summary>' + TG.icon(TG.sys(p.sys).icon) + TG.esc(p.title) + '</summary><ol class="pl-try">' +
          p.steps.map(function (s) { return '<li>' + f(s) + '</li>'; }).join('') + '</ol></details>';
      }).join('') +
      head('Which set am I holding?') + rows(D.kinds.map(function (k) { return [k.name, k.text]; }));
  }

  function symbols() {
    var chips = [{ id: 'all', name: 'All' }].concat(D.groups);
    return '<p class="tab-note">These are common U.S. symbols. Offices change them, so check the legend in your set. If they differ, the legend wins.</p>' +
      '<div class="pl-chips" role="group" aria-label="Show symbols for">' + chips.map(function (c) {
        return '<button type="button" data-plchip="' + c.id + '" aria-pressed="' + (c.id === filter) + '">' + c.name + '</button>';
      }).join('') + '</div>' +
      D.groups.map(function (g) {
        return '<section class="pl-group" data-plgroup="' + g.id + '" style="--sys:' + g.color + '"' + (filter === 'all' || filter === g.id ? '' : ' hidden') + '>' + head(g.name) + '<div class="pl-syms">' +
          g.items.map(function (s, i) {
            return '<article class="pl-sym" id="sym-' + g.id + '-' + i + '"><svg viewBox="0 0 80 56" aria-hidden="true">' + s.svg + '</svg><div><h3>' + TG.esc(s.n) + '</h3><p>' + TG.esc(s.d) + '</p></div></article>';
          }).join('') + '</div></section>';
      }).join('');
  }

  // ---------- practice sheet: tap a symbol, see it next to the real thing ----------
  function hit(i) { var S = F.sheets[trade]; return solid ? S.hits[i] : S.items[i].slice(1, 5); }
  function floor() {
    var S = F.sheets[trade]; if (!S.hits) solid = false;
    var name = TG.esc(S.title.toLowerCase());
    var taps = S.items.map(function (it, i) {
      var h = hit(i); if (!h) return '';
      return '<rect class="fl-hit" role="button" tabindex="0" data-plitem="' + i + '" aria-label="' + TG.esc(it[0]) + '" aria-pressed="' + (i === picked) + '" rx="6" x="' + (h[0] - h[2] / 2) + '" y="' + (h[1] - h[3] / 2) + '" width="' + h[2] + '" height="' + h[3] + '"/>';
    }).join('');
    return '<p class="lead">' + f('A made-up clinic floor, drawn like a real set. Tap a part to see it next to the real thing. Use + to zoom in.') + '</p>' +
      '<div class="pl-chips pl-trades" role="group" aria-label="Pick a sheet">' + F.order.map(function (id) {
        return '<button type="button" data-plsheet="' + id + '" aria-pressed="' + (id === trade) + '">' + (id === 'fire' ? 'Fire' : TG.esc(TG.sys(id).name)) + '</button>';
      }).join('') + '</div><div class="pl-chips" role="group" aria-label="Pick a view">' +
        (S.hits ? '<button type="button" data-plview="flat" aria-pressed="' + !solid + '">Flat</button><button type="button" data-plview="3d" aria-pressed="' + solid + '">3D</button>' : '') +
        '<span class="pl-zoom"><button type="button" data-plzoom="-1" aria-label="Zoom out">\u2212</button><button type="button" data-plzoom="1" aria-label="Zoom in">+</button></span></div>' +
      '<div class="pl-view" tabindex="0" role="region" aria-label="' + name + (solid ? ' in 3D' : '') + ', scrolls both ways">' + (solid ?
        '<svg class="pl-iso" viewBox="60 40 860 548" aria-label="Cutaway of the same made-up floor: ' + TG.esc(S.see) + '">' + S.iso + taps + '</svg>' :
        '<svg class="pl-floor" viewBox="0 0 1000 680" style="--ink:' + S.color + '"><rect width="1000" height="680" class="pp"/><g class="fl-base">' + F.base + '</g><g class="fl-art">' + S.art + '</g>' + titleBlock(S) + taps + '</svg>') + '</div>' +
      '<div id="pl-card" aria-live="polite">' + card() + '</div>' +
      (solid ? head('What the 3D view shows') + '<p class="tab-note">' + TG.esc(S.say) + '</p>' : '') +
      head(solid ? 'Find it in 3D' : 'Find it on this sheet') + '<div class="pl-chips">' + S.items.map(function (it, i) {
        return hit(i) ? '<button type="button" data-plfind="' + i + '" aria-pressed="' + (i === picked) + '">' + TG.esc(it[0]) + '</button>' : '';
      }).join('') + '</div><p class="tab-note pl-gap">Not a real building. Offices draw symbols in different ways, so check the legend in your set. The colors here work like a highlighter. Many real prints are black and white.</p>';
  }
  function titleBlock(S) {
    return '<g class="fl-base"><path class="b" d="M4 4H996V676H4ZM4 612H996M130 612V676M330 612V676M650 612V676M860 612V676"/>' +
      '<circle class="b" cx="50" cy="644" r="20"/><path class="b" d="M50 664V624M43 634L50 624L57 634"/><text class="n" x="90" y="650" text-anchor="middle">N</text>' +
      '<path class="b" d="M160 652H300M160 645V659M230 645V659M300 645V659"/><text class="n" x="160" y="637" text-anchor="middle">0</text><text class="n" x="230" y="637" text-anchor="middle">10 ft</text><text class="n" x="300" y="637" text-anchor="middle">20 ft</text>' +
      '<text class="n" x="490" y="636" text-anchor="middle">NOTE</text>' + wrap(S.note).map(function (l, i) { return '<text class="s" x="490" y="' + (652 + i * 14) + '" text-anchor="middle">' + l + '</text>'; }).join('') +
      '<text class="n" x="755" y="640" text-anchor="middle">SAMPLE CLINIC, FLOOR 1</text><text class="s" x="755" y="658" text-anchor="middle">' + S.title + '</text>' +
      '<text class="fl-no" x="928" y="654" text-anchor="middle">' + S.no + '</text></g>';
  }
  function wrap(s) { var out = ['']; s.split(' ').forEach(function (w) { var l = out[out.length - 1]; if ((l + w).length > 38) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; }); return out; }
  function card() {
    var it = F.sheets[trade].items[picked], ref = it[5].split(':'), key = it[6];
    var boxed = ref[0] === 'tag';
    var sym = boxed ? { svg: '<rect class="y-l" x="8" y="14" width="64" height="28"/><text class="y-t" font-size="15" x="40" y="33" text-anchor="middle">' + ref[1] + '</text>' } : D.groups.filter(function (g) { return g.id === ref[0]; })[0].items[+ref[1]];
    var ex = key && ((window.TG_EXAMPLES || {})[key] || [])[0], c = ex && ex.credit;
    var real = ex ? '<img src="' + TG.esc(ex.src) + '" alt="' + TG.esc(ex.caption) + '">' : key ? TG.equip.drawing(key, it[0]) : '';
    return '<article class="pl-card" style="--sys:' + F.sheets[trade].color + '"><h3>' + TG.esc(it[0]) + '</h3><p>' + TG.esc(it[7]) + '</p>' +
      '<div class="pl-pair' + (real ? '' : ' one') + '"><figure><div class="pl-shot"><svg viewBox="0 0 80 56" aria-hidden="true">' + sym.svg + '</svg></div><figcaption>' + (boxed ? 'On this sheet: a label' : 'Common symbol: ' + TG.esc(sym.n)) + '</figcaption></figure>' +
      (real ? '<figure><div class="pl-shot real">' + real + '</div><figcaption>' + (ex ? 'Real one' : 'Labeled drawing') +
        (c ? '<span class="eq-credit">Photo: ' + TG.esc(c.author) + ', <a href="' + TG.esc(c.licenseUrl) + '" target="_blank" rel="noopener">' + TG.esc(c.license) + '</a>, via <a href="' + TG.esc(c.source) + '" target="_blank" rel="noopener">Wikimedia Commons</a>' + (c.changes ? '. ' + TG.esc(c.changes) : '') + '</span>' : '') + '</figcaption></figure>' : '') + '</div>' +
      (key ? '<button type="button" class="btn ghost sm eq-open" data-eq="' + key + '">Open the full guide</button>' : '') + '</article>';
  }
  function redraw(focus) { var b = document.getElementById('plans-floor'); if (b) { b.innerHTML = floor(); size(); center(); if ((b = b.querySelector(focus))) b.focus({ preventScroll: true }); } }
  function size() {
    var v = document.querySelector('.pl-view'); if (!v) return;
    var svg = v.querySelector('svg'), box = svg.viewBox.baseVal;
    svg.style.width = ZOOMS[zoom] * 100 + '%';
    v.style.maxHeight = zoom ? Math.max(v.clientWidth * box.height / box.width, innerHeight * 0.48) + 'px' : '';
    document.querySelectorAll('[data-plzoom]').forEach(function (b) { b.setAttribute('aria-disabled', !ZOOMS[zoom + +b.getAttribute('data-plzoom')]); });
  }
  // Zoom toward the picked part if it is on screen, otherwise toward the middle of what is showing.
  function zoomBy(n) {
    if (!ZOOMS[zoom + n]) return;
    var v = document.querySelector('.pl-view'), e = v.querySelector('.fl-hit[aria-pressed="true"]'), a = v.getBoundingClientRect(), r = e && e.getBoundingClientRect();
    var seen = r && r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom;
    var x = (v.scrollLeft + v.clientWidth / 2) / v.scrollWidth, y = (v.scrollTop + v.clientHeight / 2) / v.scrollHeight;
    zoom += n; size();
    if (seen) center(); else { v.scrollLeft = x * v.scrollWidth - v.clientWidth / 2; v.scrollTop = y * v.scrollHeight - v.clientHeight / 2; }
  }
  // At full view the parts are small, so a near miss picks the closest one.
  function nearest(x, y) {
    var best = null, far = 24;
    document.querySelectorAll('.pl-view [data-plitem]').forEach(function (e) {
      var r = e.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d < far) { far = d; best = e; }
    });
    return best;
  }
  function center(smooth) {
    var v = document.querySelector('.pl-view'), h = hit(picked); if (!v || !v.offsetWidth || !h) return;
    var k = v.scrollWidth / (solid ? 860 : 1000), x = h[0] - (solid ? 60 : 0), y = h[1] - (solid ? 40 : 0);
    v.scrollTo({ left: x * k - v.clientWidth / 2, top: y * k - v.clientHeight / 2, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
  }
  function pick(i, move) {
    picked = i;
    document.querySelectorAll('[data-plitem],[data-plfind]').forEach(function (e) { e.setAttribute('aria-pressed', +(e.getAttribute('data-plitem') || e.getAttribute('data-plfind')) === i); });
    document.getElementById('pl-card').innerHTML = card();
    if (move) { center(true); document.querySelector('.pl-view').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  function sheets() {
    return '<p class="lead">' + f(D.sheetNote) + '</p>' + head('Go straight to it') + rows(D.where) + head('The letter') + rows(D.letters) + head('The first number') + rows(D.types);
  }

  function render() {
    var open = (TG.tabOf && TG.tabOf.plans) || 'read';
    var body = { read: read(), floor: F ? floor() : '', symbols: symbols(), sheets: sheets(), abbr: '<p class="tab-note">The same letters can mean two things on two trades. Check the abbreviations list in your set.</p>' + rows(D.abbr) };
    return TG.band({ back: 'home', title: 'Blueprints', sub: 'How to read as-builts and building drawings.' }) +
      '<nav class="tabs" aria-label="Sections"><div class="wrap">' + TABS.map(function (t) {
        return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === open) + '">' + t[1] + '</button>';
      }).join('') + '</div></nav><div class="wrap sys-body" data-sys="plans" style="--sys:var(--b-plans)">' +
      TABS.map(function (t) { return '<section class="block" id="plans-' + t[0] + '"' + (t[0] === open ? '' : ' hidden') + '>' + body[t[0]] + '</section>'; }).join('') +
      TG.DISCLAIMER + '</div>';
  }

  function show(id) {
    filter = id;
    document.querySelectorAll('[data-plchip]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-plchip') === id); });
    document.querySelectorAll('[data-plgroup]').forEach(function (g) { g.hidden = id !== 'all' && g.getAttribute('data-plgroup') !== id; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-plchip]');
    if (b) show(b.getAttribute('data-plchip'));
    if ((b = e.target.closest('[data-plsheet]'))) { trade = b.getAttribute('data-plsheet'); picked = 0; zoom = 0; redraw('[data-plsheet="' + trade + '"]'); }
    if ((b = e.target.closest('[data-plview]'))) { solid = b.getAttribute('data-plview') === '3d'; if (!hit(picked)) picked = 0; redraw('[data-plview="' + (solid ? '3d' : 'flat') + '"]'); }
    if ((b = e.target.closest('[data-plzoom]'))) zoomBy(+b.getAttribute('data-plzoom'));
    if ((b = e.target.closest('[data-plitem]') || (e.target.closest('.pl-view') && nearest(e.clientX, e.clientY)))) pick(+b.getAttribute('data-plitem'));
    if ((b = e.target.closest('[data-plfind]'))) pick(+b.getAttribute('data-plfind'), true);
    if (e.target.closest('[data-tab="floor"]')) setTimeout(function () { size(); center(); }, 0);
  });
  document.addEventListener('keydown', function (e) {
    var b = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-plitem]');
    if (b) { e.preventDefault(); pick(+b.getAttribute('data-plitem')); }
  });

  function searchItems() {
    var out = [];
    var add = function (type, title, text, target) { out.push({ sys: null, place: 'Blueprints', type: type, title: title, text: TG.plain(text), target: target, page: 'plans', boost: 0 }); };
    add('How to', 'How to read blueprints and as-builts', D.lead + ' drawings plans prints symbols legend', 'plans-read');
    D.steps.forEach(function (s, i) { add('How to', s.title, s.text, 'pl-step-' + i); });
    D.practice.forEach(function (p, i) { add('How to', 'Blueprints: ' + p.title.toLowerCase(), p.steps.join(' '), 'pl-try-' + i); });
    D.groups.forEach(function (g) { g.items.forEach(function (s, i) { add('Symbol', s.n + ' symbol', s.d + ' blueprint drawing', 'sym-' + g.id + '-' + i); }); });
    if (F) add('How to', 'Practice blueprint', 'Sample floor plan, flat and in 3D. Tap symbols on HVAC, plumbing, electrical and fire sheets and compare with the real equipment.', 'plans-floor');
    add('Short words', 'Blueprint abbreviations', D.abbr.map(function (r) { return r.join(' '); }).join('. '), 'plans-abbr');
    return out;
  }

  TG.plans = {
    render: render, show: show, searchItems: searchItems,
    homeTile: function () {
      return '<a class="brand-tile" href="#plans"><span class="brand-tile-mark pl-mark" aria-hidden="true"><svg viewBox="0 0 80 56"><circle cx="40" cy="28" r="24" class="y-l"/><path d="M16 28H64" class="y-l"/></svg></span>' +
        '<div><strong>Read blueprints</strong><span>As-builts, symbols and sheet numbers.</span></div></a>';
    }
  };
})();
