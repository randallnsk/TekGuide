/* TekGuide: step-by-step troubleshooting. One problem per page (#hvac/no-run), one step open at a time.
   guide.mode in the content files:
     (none)  steps to try in order; any step can end with "Fixed"
     'do'    a procedure: every step gets done, nothing to "fix"
     'pick'  not an order at all: open the line that matches what you hear, smell or see */
(function () {
  'use strict';
  var TG = window.TG, esc = TG.esc;
  var KEY = 'tg.guide', KEEP = 12 * 3600 * 1000; // a half-finished job is still there after lunch, not next week
  var mem = {};

  function find(page) {
    var p = page.split('/'), c = TG.content[p[0]];
    var g = c && p[1] && c.guides.filter(function (x) { return x.id === p[1]; })[0];
    return g ? { sys: TG.sys(p[0]), g: g, key: p[0] + '/' + p[1] } : null;
  }
  function all() { var s = TG.store.get(KEY); return s && typeof s === 'object' ? s : mem; }
  function get(key) {
    var s = all()[key];
    return s && Date.now() - s.t < KEEP ? s : { at: 0, end: '' };
  }
  function set(key, at, end) {
    var s = all(), now = Date.now(), k;
    for (k in s) if (now - s[k].t > KEEP) delete s[k];
    s[key] = { at: at, end: end || '', t: now };
    mem = s; TG.store.set(KEY, s);
  }

  function plain(t) { return t.replace(/\*\*/g, ''); }
  // The bold start of a step is its short name: "Check the breaker".
  function lead(t) { var m = t.match(/^\*\*(.+?)\*\*/); return (m ? m[1] : plain(t).split('. ')[0]).replace(/[\s:,.]+$/, ''); }

  function stopBox(g, seen, open) {
    return '<details class="gd-stop"' + (open ? ' open' : '') + '><summary><span class="octagon">STOP</span>Stop and call if</summary><ul>' +
      g.stopIf.map(function (x) { return '<li>' + TG.fmt(x, seen) + '</li>'; }).join('') + '</ul></details>';
  }
  function btn(act, text, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-gd="' + act + '">' + text + '</button>'; }

  function endCard(f, st) {
    var fixed = st.end === 'fixed', done = st.end === 'done';
    return '<section class="gd-end" tabindex="-1"><h2>' + (fixed ? 'Fixed. Before you leave' : done ? 'All steps done' : 'Time to call') + '</h2>' +
      (fixed ? '<ul class="ticks"><li>Watch it run for a few minutes.</li><li>Put covers and tools back.</li><li>Tell the person who reported it.</li><li>Write down what you found and what you did.</li></ul>' :
        done ? '<p>Tell your supervisor and write down what happened.</p>' :
        '<p>You checked the basics. Tell your senior tech or contractor what you tried, so they do not start over.</p>') +
      '<div class="gd-acts">' + btn('copy', 'Copy my notes') + (fixed || done ? '' : '<a class="btn ghost" href="#escalate">Who to call</a>') + '</div><div id="gd-copy"></div>' +
      (fixed || done || !TG.building ? '' : TG.building.callList()) + '</section>';
  }

  function render(page) {
    var f = find(page); if (!f) return null;
    var g = f.g, st = get(f.key), seen = new Set(), n = g.steps.length;
    var pick = g.mode === 'pick', doing = g.mode === 'do', at = Math.min(st.at, n - 1);
    var h = TG.band({ back: f.sys.id, backText: f.sys.short || f.sys.name, title: esc(g.title), sub: esc(g.symptom), cls: 'band-guide' });
    h += '<div class="wrap gd" data-key="' + f.key + '" style="--sys:' + f.sys.color + '">';
    if (g.loto) {
      h += '<div class="hazard"><div><strong>Lock it out before you reach in</strong>Any time your hands go inside a unit, use lockout/tagout. A thermostat set to off is not enough. ' +
        '<button type="button" class="linkish" data-go="' + f.sys.id + '" data-target="' + f.sys.id + '-loto">See the lockout steps</button></div></div>';
    }
    h += stopBox(g, seen, pick || (at === 0 && !st.end));
    if (st.end) h += endCard(f, st);
    else if (!pick) h += '<p class="gd-count" role="status">Step ' + (at + 1) + ' of ' + n + '</p>';
    else h += '<p class="gd-count">Which one matches?</p>';
    h += '<ol class="gd-steps' + (pick ? ' gd-pick' : '') + '">' + g.steps.map(function (s, i) {
      if (pick) return '<li><details><summary>' + esc(lead(s)) + '</summary><p>' + TG.fmt(s, seen) + '</p></details></li>';
      var past = st.end === 'fixed' || st.end === 'done' || st.end === 'call' ? i <= at : i < at;
      if (i === at && !st.end) {
        return '<li class="now" tabindex="-1"><span class="gd-n">' + (i + 1) + '</span><div><p>' + TG.fmt(s, seen) + '</p><div class="gd-acts">' +
          (doing ? btn('next', i === n - 1 ? 'Done, finish' : 'Done, next step') : btn('next', i === n - 1 ? 'Still not fixed' : 'Not it, next step') + btn('fixed', 'Fixed it', 'ghost')) +
          '</div></div></li>';
      }
      return '<li class="' + (past ? 'past' : '') + '"><button type="button" data-gd="to" data-i="' + i + '"><span class="gd-n">' +
        (past ? '<svg class="icon" viewBox="0 0 24 24" role="img" aria-label="Done"><path d="M5 13l4 4L19 7"/></svg>' : i + 1) + '</span><span>' + esc(lead(s)) + '</span></button></li>';
    }).join('') + '</ol>';
    if (g.tip) h += '<p class="gd-tip"><strong>Pro tip</strong> ' + TG.fmt(g.tip, seen) + '</p>';
    if (!pick && (at || st.end)) h += '<div class="gd-acts">' + btn('reset', 'Start over', 'ghost sm') + '</div>';
    return h + '</div>';
  }

  function notes(f, st) {
    var n = st.end === 'call' || st.end === 'done' ? f.g.steps.length : st.at + 1;
    return f.sys.name + ': ' + f.g.title + '\n' + new Date().toLocaleString() + '\n' +
      (st.end === 'fixed' ? 'Fixed at: ' + lead(f.g.steps[st.at]) + '\n' : st.end === 'done' ? 'All steps done\n' : 'Not fixed\n') +
      'Went through:\n' + f.g.steps.slice(0, n).map(function (s) { return '- ' + lead(s); }).join('\n') + '\nNotes: ';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-gd]'); if (!b) return;
    var box = b.closest('.gd'), key = box.getAttribute('data-key'), f = find(key), st = get(key), act = b.getAttribute('data-gd'), last = f.g.steps.length - 1;
    if (act === 'copy') {
      var text = notes(f, st), fallback = function () {
        var el = document.getElementById('gd-copy');
        el.innerHTML = '<div class="copy-fallback"><label class="label" for="gd-text">Copy this text</label><textarea id="gd-text" readonly></textarea></div>';
        var ta = document.getElementById('gd-text'); ta.value = text; ta.focus(); ta.select();
      };
      try { navigator.clipboard.writeText(text).then(function () { TG.toast('Copied. Paste it in a text or work order.'); }, fallback); } catch (err) { fallback(); }
      return;
    }
    if (act === 'next') { if (st.at >= last) set(key, last, f.g.mode === 'do' ? 'done' : 'call'); else set(key, st.at + 1); }
    if (act === 'fixed') set(key, st.at, 'fixed');
    if (act === 'to') set(key, +b.getAttribute('data-i'));
    if (act === 'reset') set(key, 0);
    TG.refresh();
    // Bring the open step to the same spot each time, so the thumb never hunts for it.
    var to = document.querySelector('.gd-end') || document.querySelector('.gd-steps .now');
    if (to) {
      var y = to.getBoundingClientRect().top + window.scrollY - document.querySelector('.topbar').offsetHeight - 44;
      window.scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      to.focus({ preventScroll: true });
    }
  });

  TG.guide = { find: find, render: render };
})();
