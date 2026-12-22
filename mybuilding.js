/* TekGuide: My Building. Optional, and off until someone turns it on.
   Holds what is true only in one building: shutoffs, units, people to call, notes.
   Saved on the phone first (works with no signal), then backed up to the account.
   With it off, the rest of the app looks and works exactly as it does without this file. */
(function () {
  'use strict';
  var TG = window.TG;
  var ACCOUNT = window.TG_ACCOUNT || null; // set by loader.js; missing in the single-file preview
  var esc = TG.esc;

  // ---------- what can be saved. Only the first field of each kind is required. ----------
  var KINDS = {
    shutoff: {
      one: 'Shutoff', many: 'Shutoffs', add: 'Add a shutoff', empty: 'Start with the main water shutoff. It matters most in a leak.',
      fields: [
        { k: 'name', label: 'What it shuts off', ph: 'Main water, 2nd floor restrooms…', req: true },
        { k: 'type', label: 'Type', opts: [['water', 'Water'], ['gas', 'Gas'], ['power', 'Power'], ['sprinkler', 'Fire sprinkler'], ['other', 'Other']] },
        { k: 'where', label: 'Where it is', ph: 'Basement mechanical room, behind the water heaters', long: true },
        { k: 'how', label: 'How to close it', ph: 'Turn the wheel clockwise about 20 turns', long: true },
        { k: 'notes', label: 'Notes', ph: 'What else it affects', long: true }]
    },
    unit: {
      one: 'Equipment', many: 'Equipment', add: 'Add equipment', empty: 'Add the units you get called about most.',
      fields: [
        { k: 'name', label: 'Tag or name', ph: 'RTU-3', req: true },
        { k: 'eq', label: 'Kind of equipment', eq: true },
        { k: 'where', label: 'Where it is', ph: 'Roof, north side', long: true },
        { k: 'serves', label: 'Area it serves', ph: '3rd floor east, suites 310 to 330' },
        { k: 'model', label: 'Make and model', ph: 'From the nameplate' },
        { k: 'serial', label: 'Serial number' },
        { k: 'filter', label: 'Filter size', ph: '20x25x2, 8 filters' },
        { k: 'belt', label: 'Belt size', ph: 'B68' },
        { k: 'power', label: 'Breaker or disconnect', ph: 'Panel HP-3, breaker 14' },
        { k: 'notes', label: 'Notes', ph: 'Quirks, past problems', long: true }]
    },
    contact: {
      one: 'Person to call', many: 'People to call', add: 'Add a person', empty: 'Your supervisor, security desk, fire alarm company, plumber on call.',
      fields: [
        { k: 'name', label: 'Name or company', ph: 'Security desk', req: true },
        { k: 'phone', label: 'Phone', type: 'tel', ph: '555 123 4567' },
        { k: 'when', label: 'When to call', ph: 'Before any fire alarm work, any time', long: true }]
    },
    note: {
      one: 'Note', many: 'Good to know', add: 'Add a note', empty: 'Roof access, where parts are kept, quiet hours, who to tell before a shutdown.',
      fields: [
        { k: 'name', label: 'Title', ph: 'Roof access', req: true },
        { k: 'notes', label: 'Details', long: true }]
    }
  };
  var ORDER = ['shutoff', 'unit', 'contact', 'note'];
  var CAUTION = {
    gas: 'Smell gas? Leave first and call from outside. Do not go looking for this valve.',
    power: 'Only people trained for it should switch large breakers or work in an open panel.',
    sprinkler: 'Closing this turns off fire protection. Get permission first, and tell the fire alarm company.'
  };

  // ---------- storage on the phone ----------
  var recs = {}, photos = {}, idb = null, ready = false;
  var userKey = ACCOUNT ? ACCOUNT.userId() : 'preview';
  var DB = 'tg-building-' + userKey;

  function openDb() {
    return new Promise(function (resolve) {
      try {
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('recs', { keyPath: 'id' }); r.result.createObjectStore('photos', { keyPath: 'id' }); };
        r.onsuccess = function () { idb = r.result; idb.onversionchange = function () { idb.close(); idb = null; }; resolve(); };
        r.onerror = r.onblocked = function () { resolve(); };
      } catch (e) { resolve(); }
    });
  }
  function readAll(store) {
    return new Promise(function (resolve) {
      if (!idb) { resolve([]); return; }
      var r = idb.transaction(store).objectStore(store).getAll();
      r.onsuccess = function () { resolve(r.result); }; r.onerror = function () { resolve([]); };
    });
  }
  // Resolves true only when the phone really kept it.
  function put(store, row) {
    markDirty();
    return new Promise(function (resolve) {
      if (!idb) { resolve(false); return; }
      try {
        var tx = idb.transaction(store, 'readwrite'); tx.objectStore(store).put(row);
        tx.oncomplete = function () { resolve(true); }; tx.onerror = tx.onabort = function () { resolve(false); };
      } catch (e) { resolve(false); }
    });
  }
  function forget(store, id) {
    if (idb) try { idb.transaction(store, 'readwrite').objectStore(store).delete(id); } catch (e) { /* stays until the next clean-up */ }
  }
  function dirtyCount() {
    var n = 0, k;
    for (k in recs) if (recs[k].dirty) n++;
    for (k in photos) if (photos[k].dirty) n++;
    return n;
  }
  // loader.js reads this: it wipes a signed-out phone only when nothing is waiting to be backed up.
  function markDirty() { if (ACCOUNT) TG.store.set('tg.building', { db: DB, dirty: dirtyCount() }); }

  // ---------- records ----------
  function newId() {
    var a = new Uint8Array(10); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function write(id, body) {
    var old = recs[id];
    var row = { id: id, body: body, deleted: !body, t: Math.max(Date.now(), old ? old.t + 1 : 0), dirty: 1 };
    recs[id] = row;
    var p = put('recs', row);
    p.then(function () { if (TG.search && TG.search.refresh) TG.search.refresh(); scheduleSync(); });
    return p;
  }
  function body(id) { return recs[id] && !recs[id].deleted ? recs[id].body : null; }
  function all(kind, buildingId) {
    return Object.keys(recs).filter(function (id) { var b = body(id); return b && b.kind === kind && (!buildingId || b.b === buildingId); })
      .map(function (id) { return Object.assign({ id: id }, body(id)); })
      .sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }); });
  }
  function settings() { return body('settings') || {}; }
  function setSettings(change) { return write('settings', Object.assign({ kind: 'settings' }, settings(), change)); }
  function on() { return !!settings().on; }
  function buildings() { return all('building'); }
  function current() {
    var list = buildings(), c = settings().current;
    return list.filter(function (b) { return b.id === c; })[0] || list[0] || null;
  }
  function removeRecord(id) {
    var b = body(id);
    if (b && b.photo) removePhoto(b.photo);
    return write(id, null);
  }

  // ---------- photos: shrunk on the phone, which also drops the location data inside them ----------
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var out = c.toDataURL('image/jpeg', 0.72);
        if (out.length > 690000) out = c.toDataURL('image/jpeg', 0.45);
        if (out.indexOf('data:image/jpeg') === 0 && out.length <= 690000) resolve(out); else reject(new Error('photo'));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('photo')); };
      img.src = url;
    });
  }
  function savePhoto(data) {
    var id = newId(), row = { id: id, data: data, dirty: 1 };
    photos[id] = row;
    return put('photos', row).then(function (ok) { return { id: id, ok: ok }; });
  }
  function removePhoto(id) {
    if (!photos[id]) photos[id] = { id: id };
    photos[id] = { id: id, gone: 1, dirty: 1 };
    put('photos', photos[id]); scheduleSync();
  }
  function img(id, alt) {
    var p = photos[id];
    if (p && p.data) return '<img src="' + esc(p.data) + '" alt="' + esc(alt) + '">';
    return '<p class="eq-note" data-wait="' + esc(id) + '">Photo is still loading. It needs a signal the first time.</p>';
  }

  // ---------- backup to the account ----------
  var syncing = false, again = false, timer = null, state = ACCOUNT ? 'wait' : 'local';
  function scheduleSync() { if (!ACCOUNT) return; clearTimeout(timer); timer = setTimeout(sync, 1200); }
  function call(b) {
    return ACCOUNT.call('my-building', b).then(function (j) {
      if (j._status >= 200 && j._status < 300) return j;
      var e = new Error(j.code || 'server'); e.code = j.code; throw e;
    });
  }
  function sync() {
    if (!ACCOUNT || !ready) return Promise.resolve();
    if (syncing) { again = true; return Promise.resolve(); }
    syncing = true;
    var changed = false;
    return call({ action: 'pull' }).then(function (j) {
      j.records.forEach(function (r) {
        var mine = recs[r.id];
        if (mine && mine.t >= r.t) return;
        recs[r.id] = { id: r.id, body: r.body, t: r.t, deleted: r.deleted }; put('recs', recs[r.id]); changed = true;
      });
      // A change on this phone that is newer than the account's copy goes up. Older ones were replaced above.
      var up = Object.keys(recs).filter(function (id) { return recs[id].dirty; }).map(function (id) { return recs[id]; });
      var chain = Promise.resolve();
      for (var i = 0; i < up.length; i += 40) (function (part) {
        chain = chain.then(function () {
          return call({ action: 'push', records: part.map(function (r) { return { id: r.id, t: r.t, deleted: r.deleted, body: r.deleted ? null : r.body }; }) });
        }).then(function () {
          part.forEach(function (r) { if (recs[r.id] === r) { delete r.dirty; put('recs', r); } }); // unless it was edited meanwhile
        });
      })(up.slice(i, i + 40));
      return chain.then(function () { return j.photos; });
    }).then(function (there) {
      var chain = Promise.resolve();
      Object.keys(photos).forEach(function (id) {
        var p = photos[id];
        if (!p.dirty) return;
        chain = chain.then(function () { return call(p.gone ? { action: 'photo-delete', id: id } : { action: 'photo-put', id: id, data: p.data }); })
          .then(function () {
            if (photos[id] !== p) return;
            if (p.gone) { delete photos[id]; forget('photos', id); markDirty(); } else { delete p.dirty; put('photos', p); }
          });
      });
      // Bring down photos this phone doesn't have yet, so they work later with no signal.
      Object.keys(recs).map(function (id) { return body(id) && body(id).photo; }).forEach(function (pid) {
        if (!pid || photos[pid] || there.indexOf(pid) === -1) return;
        chain = chain.then(function () { return call({ action: 'photo-get', id: pid }); }).then(function (g) {
          photos[pid] = { id: pid, data: g.data }; put('photos', photos[pid]); changed = true;
        });
      });
      return chain;
    }).then(function () { state = 'saved'; }, function (e) { state = e.code === 'too_many' ? 'full' : 'wait'; }).then(function () {
      syncing = false;
      markDirty();
      if (changed && TG.search && TG.search.refresh) TG.search.refresh();
      // Never redraw over a form someone is typing in.
      if (changed && !document.querySelector('.bld-form') && /^#?(home|building.*)?$/.test(location.hash)) TG.refresh(); else showState();
      if (again) { again = false; scheduleSync(); }
    });
  }
  function stateText() {
    if (state === 'local') return 'Saved on this phone only.';
    if (state === 'full') return 'Backup is full. Delete some photos or old entries.';
    return state === 'saved' && !dirtyCount() ? 'Backed up to your account.' : 'Saved on this phone. It backs up when you have a signal.';
  }
  function showState() { var el = document.getElementById('bld-state'); if (el) el.textContent = stateText(); }

  // ---------- pages ----------
  function link(path, text, cls) { return '<a class="' + (cls || 'btn ghost sm') + '" href="#building' + path + '">' + text + '</a>'; }
  function tel(n) { return 'tel:' + String(n).replace(/[^0-9+*#,]/g, ''); }
  function head(back, backText, title, sub) { return TG.band({ back: back, backText: esc(backText), title: title, sub: sub }) + '<section class="wrap bld">'; }
  function eqInfo(key) {
    var p = String(key || '').split('/'), c = TG.content[p[0]];
    var e = c && c.equipment.filter(function (x) { return x.id === p[1]; })[0];
    return e ? { sys: TG.sys(p[0]), eq: e } : null;
  }

  function pageIntro() {
    return head('home', 'Home', 'My Building', 'Optional. Save what is true only in your building.') +
      '<p class="lead">It is there when you need it. The rest of TekGuide works the same without it.</p>' +
      '<ul class="ticks bld-why"><li>Where each shutoff is, with a photo</li><li>Your units, with filter sizes, belts and breakers</li><li>Who to call, one tap away</li></ul>' +
      '<div class="rounds-actions"><button type="button" class="btn" data-bld="on">Turn on My Building</button></div>';
  }

  function row(r, kind) {
    var sub = kind === 'contact' ? r.when : kind === 'note' ? r.notes : r.where;
    return '<li><a class="bld-row" href="#building/item/' + r.id + '"><strong>' + esc(r.name) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</a>' +
      (r.phone ? '<a class="ph-num" href="' + esc(tel(r.phone)) + '">' + esc(r.phone) + '</a>' : '') + '</li>';
  }

  function pageHome() {
    var b = current(), list = buildings();
    if (!b) return pageBuildingForm(null);
    var h = head('home', 'Home', esc(b.name), esc(b.notes || ''));
    if (list.length > 1) {
      h += '<div class="chips" role="group" aria-label="Building">' + list.map(function (x) {
        return '<button type="button" class="fchip" data-bld="pick" data-id="' + x.id + '" aria-pressed="' + (x.id === b.id) + '">' + esc(x.name) + '</button>';
      }).join('') + '</div>';
    }
    ORDER.forEach(function (k) {
      var K = KINDS[k], items = all(k, b.id);
      h += '<section class="bld-sec" id="bld-' + k + '"><div class="section-head"><h2>' + K.many + '</h2>' + link('/new/' + k, 'Add') + '</div>' +
        (items.length ? '<ul class="bld-list">' + items.map(function (r) { return row(r, k); }).join('') + '</ul>' : '<p class="note">' + K.empty + '</p>') + '</section>';
    });
    h += '<p class="note" id="bld-state" role="status">' + stateText() + '</p>' +
      '<div class="rounds-actions">' + link('/edit/' + b.id, 'Edit building') + link('/new/building', 'Add another building') +
      '<button type="button" class="btn ghost sm" data-bld="off">Turn off My Building</button></div>' +
      '<p class="disclaimer">Never save door codes, alarm codes, passwords or anything about patients here. Turning My Building off hides it and keeps what you saved.</p>';
    return h;
  }

  function pageItem(id) {
    var r = body(id);
    if (!r || !KINDS[r.kind]) return head('building', 'My Building', 'Not found') + '<p class="note">This entry was deleted.</p>';
    var K = KINDS[r.kind], info = eqInfo(r.eq);
    var h = head('building', 'My Building', esc(r.name));
    if (r.kind === 'shutoff' && CAUTION[r.type]) h += '<div class="stopbox bld-caution"><div class="stopbox-head"><span class="octagon">STOP</span><strong>' + CAUTION[r.type] + '</strong></div></div>';
    if (r.photo) h += '<figure class="eq-photo bld-photo">' + img(r.photo, r.name) + '</figure>';
    h += '<dl class="bld-facts">' + K.fields.filter(function (f) { return f.k !== 'name' && r[f.k]; }).map(function (f) {
      var v = esc(r[f.k]);
      if (f.eq) v = info ? esc(info.eq.name) : '';
      if (f.opts) v = esc((f.opts.filter(function (o) { return o[0] === r[f.k]; })[0] || ['', ''])[1]);
      if (f.k === 'phone') v = '<a class="ph-num" href="' + esc(tel(r.phone)) + '">' + v + '</a>';
      return v ? '<div><dt>' + f.label + '</dt><dd>' + v + '</dd></div>' : '';
    }).join('') + '</dl>';
    if (info) {
      h += '<div class="rounds-actions"><button type="button" class="btn ghost sm eq-open-plain" data-bld="guide" data-key="' + esc(r.eq) + '">How it works, manuals</button>' +
        '<button type="button" class="btn ghost sm" data-bld="fix" data-key="' + esc(r.eq) + '">' + esc(info.sys.name) + ' fix-it guides</button></div>';
    }
    return h + '<div class="rounds-actions">' + link('/edit/' + id, 'Edit', 'btn') + '<button type="button" class="btn ghost" data-bld="delete" data-id="' + id + '">Delete</button></div>';
  }

  function field(f, v) {
    var id = 'bf-' + f.k, label = '<label class="label" for="' + id + '">' + f.label + (f.req ? '' : ' <span class="bld-opt">optional</span>') + '</label>';
    if (f.eq) {
      return label + '<select id="' + id + '" name="' + f.k + '"><option value="">Pick one</option>' + TG.SYSTEMS.map(function (s) {
        var c = TG.content[s.id];
        return c ? '<optgroup label="' + esc(s.name) + '">' + c.equipment.map(function (e) {
          var key = s.id + '/' + e.id; return '<option value="' + key + '"' + (v === key ? ' selected' : '') + '>' + esc(e.name) + '</option>';
        }).join('') + '</optgroup>' : '';
      }).join('') + '</select>';
    }
    if (f.opts) {
      return label + '<select id="' + id + '" name="' + f.k + '"><option value="">Pick one</option>' + f.opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>';
    }
    var at = ' id="' + id + '" name="' + f.k + '" placeholder="' + esc(f.ph || '') + '" maxlength="' + (f.long ? 1000 : 160) + '"' + (f.req ? ' required' : '');
    return label + (f.long ? '<textarea rows="2"' + at + '>' + esc(v || '') + '</textarea>' : '<input type="' + (f.type || 'text') + '" autocomplete="off"' + at + ' value="' + esc(v || '') + '">');
  }

  function form(kind, id, fields, r, withPhoto) {
    return '<form class="auth-form bld-form" novalidate data-kind="' + kind + '" data-id="' + (id || '') + '">' + fields.map(function (f) { return field(f, r[f.k]); }).join('') +
      (withPhoto ? '<span class="label">Photo <span class="bld-opt">optional</span></span><div id="bf-photo" class="bld-photo">' + (r.photo ? img(r.photo, r.name) : '') + '</div>' +
        '<label class="btn ghost bld-pick">' + (r.photo ? 'Change photo' : 'Add a photo') + '<input type="file" accept="image/*" id="bf-file"></label>' +
        '<button type="button" class="btn ghost sm" id="bf-nophoto"' + (r.photo ? '' : ' hidden') + '>Remove photo</button>' : '') +
      '<div id="bf-msg" role="alert"></div><button class="btn" type="submit">Save</button></form>' +
      '<p class="disclaimer">Never save door codes, alarm codes, passwords or anything about patients here.</p>';
  }
  var BUILDING_FIELDS = [{ k: 'name', label: 'Building name', ph: 'A name you will recognize', req: true }, { k: 'notes', label: 'About it', ph: '3 floors, built 1998', long: true }];
  function pageBuildingForm(id) {
    var r = (id && body(id)) || {}, first = !buildings().length;
    return head(first ? 'home' : 'building', first ? 'Home' : 'My Building', id ? 'Edit building' : first ? 'Name your building' : 'Add a building') +
      form('building', id, BUILDING_FIELDS, r, false) +
      (id ? '<div class="rounds-actions"><button type="button" class="btn ghost" data-bld="delete" data-id="' + id + '">Delete building and everything in it</button></div>' : '');
  }
  function pageForm(kind, id) {
    var r = (id && body(id)) || {};
    if (!KINDS[kind] || !current()) return pageHome();
    return head(id ? 'building/item/' + id : 'building', id ? 'Back' : 'My Building', id ? 'Edit' : KINDS[kind].add) +
      form(kind, id, KINDS[kind].fields, r, kind === 'shutoff' || kind === 'unit');
  }

  function render(page) {
    var p = page.split('/'), h; // building / item|edit|new / id|kind
    if (!on()) h = pageIntro();
    else if (p[1] === 'item') h = pageItem(p[2]);
    else if (p[1] === 'new') h = p[2] === 'building' ? pageBuildingForm(null) : pageForm(p[2], null);
    else if (p[1] === 'edit') h = (body(p[2]) || {}).kind === 'building' ? pageBuildingForm(p[2]) : pageForm((body(p[2]) || {}).kind, p[2]);
    else h = pageHome();
    return h + '</section>';
  }

  // ---------- form handling ----------
  function bind() {
    var f = document.querySelector('.bld-form');
    if (!f) return;
    var file = f.querySelector('#bf-file'), box = f.querySelector('#bf-photo'), msg = f.querySelector('#bf-msg'), none = f.querySelector('#bf-nophoto');
    var picked = null, dropPhoto = false, working = null;
    function say(t) { msg.innerHTML = t ? '<p class="auth-error">' + esc(t) + '</p>' : ''; }
    if (file) {
      file.addEventListener('change', function () {
        if (!file.files[0]) return;
        say('');
        working = shrink(file.files[0]).then(function (d) {
          picked = d; dropPhoto = false; box.innerHTML = '<img src="' + d + '" alt="Your photo">'; none.hidden = false;
        }, function () { say('That photo could not be opened. Try another one.'); });
      });
      none.addEventListener('click', function () { picked = null; dropPhoto = true; box.innerHTML = ''; none.hidden = true; file.value = ''; });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var kind = f.getAttribute('data-kind'), id = f.getAttribute('data-id'), old = (id && body(id)) || {};
      var fields = kind === 'building' ? BUILDING_FIELDS : KINDS[kind].fields;
      var r = { kind: kind };
      fields.forEach(function (x) { var v = f.elements[x.k].value.trim(); if (v) r[x.k] = v; });
      if (!r.name) { say('Fill in "' + fields[0].label + '" to save.'); f.elements.name.focus(); return; }
      var btn = f.querySelector('[type=submit]'); btn.disabled = true;
      if (kind !== 'building') r.b = old.b || current().id;
      Promise.resolve(working).then(function () { return picked ? savePhoto(picked) : null; }).then(function (ph) {
        if (ph) r.photo = ph.id; else if (old.photo && !dropPhoto) r.photo = old.photo;
        if (old.photo && old.photo !== r.photo) removePhoto(old.photo);
        id = id || newId();
        var jobs = [write(id, r)];
        if (kind === 'building') jobs.push(setSettings({ current: id }));
        return Promise.all(jobs).then(function (ok) {
          TG.toast(ok.every(Boolean) && (!ph || ph.ok) ? 'Saved' : 'This phone is not keeping data. It may be lost when you close the app.');
          var to = '#building' + (kind === 'building' || !old.name ? '' : '/item/' + id);
          if (location.hash === to) TG.refresh(); else location.replace(to); // replace, so Back doesn't reopen the form
        });
      });
    });
  }

  var armed = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bld]');
    if (!b) return;
    var what = b.getAttribute('data-bld'), id = b.getAttribute('data-id'), key = b.getAttribute('data-key');
    if (what === 'on') setSettings({ on: true }).then(function () { if (location.hash === '#building') TG.refresh(); else location.hash = 'building'; });
    if (what === 'off') { setSettings({ on: false, hide: true }); TG.toast('My Building is off. What you saved is kept.'); location.hash = 'home'; }
    if (what === 'hide') { setSettings({ hide: true }); TG.refresh(); }
    if (what === 'pick') { setSettings({ current: id }); TG.refresh(); }
    if (what === 'guide') TG.equip.open(key, b);
    if (what === 'fix') TG.go(key.split('/')[0], key.split('/')[0] + '-fix');
    if (what === 'delete') {
      if (armed !== b) {
        armed = b; var text = b.textContent; b.textContent = 'Tap again to delete'; b.classList.add('warn-confirm');
        setTimeout(function () { if (armed === b) armed = null; b.textContent = text; b.classList.remove('warn-confirm'); }, 3000);
        return;
      }
      armed = null;
      if (body(id).kind === 'building') ORDER.forEach(function (k) { all(k, id).forEach(function (r) { removeRecord(r.id); }); });
      removeRecord(id).then(function () { TG.toast('Deleted'); if (location.hash === '#building') TG.refresh(); else location.replace('#building'); });
    }
  });

  // ---------- where the rest of the app shows it ----------
  function homeTile() {
    if (!on()) {
      if (settings().hide) return '<p class="note bld-link"><a href="#building">Turn on My Building</a> (optional)</p>';
      return '<div class="bld-invite"><div><strong>My Building</strong><span>Optional. Save your shutoffs, units and who to call.</span></div>' +
        '<div class="rounds-actions"><a class="btn sm" href="#building">Set up</a><button type="button" class="btn ghost sm" data-bld="hide">No thanks</button></div></div>';
    }
    var b = current();
    return '<a class="brand-tile bld-tile" href="#building"><span class="brand-tile-mark" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><path d="M5 21V4h14v17M3 21h18M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-5h4v5"/></svg></span>' +
      '<div><strong>' + esc(b ? b.name : 'My Building') + '</strong><span>' + (b ? 'Shutoffs, equipment and who to call.' : 'Name your building to start.') + '</span></div></a>';
  }
  function callList() {
    var b = on() && current(), list = b ? all('contact', b.id) : [];
    if (!list.length) return '';
    return '<div class="section-head"><h2>' + esc(b.name) + '</h2></div><ul class="bld-list">' + list.map(function (r) { return row(r, 'contact'); }).join('') + '</ul>';
  }
  function unitsFor(key) { var b = on() && current(); return b ? all('unit', b.id).filter(function (u) { return u.eq === key; }) : []; }
  function panelList(key) {
    var list = unitsFor(key);
    return list.length ? '<section class="eq-sec"><h3>In ' + esc(current().name) + '</h3><ul class="bld-list">' + list.map(function (r) { return row(r, 'unit'); }).join('') + '</ul></section>' : '';
  }
  function photosFor(key) {
    return unitsFor(key).filter(function (u) { return u.photo && photos[u.photo] && photos[u.photo].data; })
      .map(function (u) { return { src: photos[u.photo].data, caption: u.name + (u.where ? '. ' + u.where : '') }; });
  }
  function searchItems() {
    if (!on()) return [];
    var many = buildings().length > 1, out = [];
    buildings().forEach(function (b) {
      ORDER.forEach(function (k) {
        all(k, b.id).forEach(function (r) {
          var info = eqInfo(r.eq);
          var text = KINDS[k].fields.filter(function (f) { return f.k !== 'name' && f.k !== 'eq' && f.k !== 'type' && r[f.k]; }).map(function (f) { return f.label + ': ' + r[f.k]; });
          if (info) text.unshift(info.eq.name + ' ' + info.eq.tag);
          // The words people type in a hurry, so a leak brings up the valve that stops it.
          if (k === 'shutoff') text.push('Shutoff valve' + (r.type === 'water' ? ' water leak leaking flood burst pipe' : ''));
          out.push({ title: r.name, text: text.join('. '), type: KINDS[k].one, page: 'building/item/' + r.id, place: many ? b.name : 'My Building', boost: b.id === current().id ? 12 : 6 });
        });
      });
    });
    return out;
  }
  function showNav() {
    var li = document.getElementById('nav-building');
    if (li) li.hidden = !on();
  }

  function init() {
    if (ready) return Promise.resolve();
    var load = openDb().then(function () { return Promise.all([readAll('recs'), readAll('photos')]); }).then(function (r) {
      r[0].forEach(function (x) { recs[x.id] = x; }); r[1].forEach(function (x) { photos[x.id] = x; });
      ready = true;
      scheduleSync();
    });
    // Storage that never answers must not keep the guides from opening.
    return Promise.race([load, new Promise(function (r) { setTimeout(r, 1500); })]);
  }
  window.addEventListener('online', scheduleSync);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') scheduleSync(); });

  TG.building = { init: init, render: render, bind: bind, on: on, homeTile: homeTile, callList: callList, panelList: panelList, photosFor: photosFor,
    searchItems: searchItems, showNav: showNav, sync: sync, waiting: dirtyCount };
})();
