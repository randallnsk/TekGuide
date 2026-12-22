/* TekGuide: "Read blueprints" page (#plans). Walkthrough, symbols, sheet numbers, abbreviations. */
(function () {
  'use strict';
  var TG = window.TG;
  var D = window.TG_PLANS;
  if (!D) return;
  var f = function (s) { return TG.fmt(s, null); };
  var filter = 'all';
  var TABS = [['read', 'How to read'], ['symbols', 'Symbols'], ['sheets', 'Sheets'], ['abbr', 'Short words']];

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

  function sheets() {
    return '<p class="lead">' + f(D.sheetNote) + '</p>' + head('Go straight to it') + rows(D.where) + head('The letter') + rows(D.letters) + head('The first number') + rows(D.types);
  }

  function render() {
    var open = (TG.tabOf && TG.tabOf.plans) || 'read';
    var body = { read: read(), symbols: symbols(), sheets: sheets(), abbr: '<p class="tab-note">The same letters can mean two things on two trades. Check the abbreviations list in your set.</p>' + rows(D.abbr) };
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
  });

  function searchItems() {
    var out = [];
    var add = function (type, title, text, target) { out.push({ sys: null, place: 'Blueprints', type: type, title: title, text: TG.plain(text), target: target, page: 'plans', boost: 0 }); };
    add('How to', 'How to read blueprints and as-builts', D.lead + ' drawings plans prints symbols legend', 'plans-read');
    D.steps.forEach(function (s, i) { add('How to', s.title, s.text, 'pl-step-' + i); });
    D.practice.forEach(function (p, i) { add('How to', 'Blueprints: ' + p.title.toLowerCase(), p.steps.join(' '), 'pl-try-' + i); });
    D.groups.forEach(function (g) { g.items.forEach(function (s, i) { add('Symbol', s.n + ' symbol', s.d + ' blueprint drawing', 'sym-' + g.id + '-' + i); }); });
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
