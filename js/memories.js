/* ==========================================================================
   BOROBAL — shared memories wall
   Uploads photos/videos, then lines them up along the crew timeline.
   ========================================================================== */
(function () {
  'use strict';

  var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
    'august', 'september', 'october', 'november', 'december'];

  var state = {
    files: [],
    media: [],
    uploading: false
  };

  /* ------------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------------ */
  function el(id) { return document.getElementById(id); }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '\u0026')
      .replace(/</g, '\u003c')
      .replace(/>/g, '\u003e')
      .replace(/"/g, '\u0022')
      .replace(/'/g, '\u0027');
  }

  function friendList() {
    var data = window.BORBAL_DATA;
    return (data && data.friends) ? data.friends : [];
  }

  /* "March 2021" -> { key: '2021-03', sort: 202103, label: 'March 2021' } */
  function parseDate(label) {
    var text = String(label || '').trim();
    var m = text.match(/([a-z]+)\w*\s+(\d{4})/i);
    if (m) {
      var month = MONTHS.indexOf(m[1].toLowerCase());
      if (month !== -1) {
        return {
          key: m[2] + '-' + String(month + 1).padStart(2, '0'),
          sort: Number(m[2]) * 100 + month + 1,
          label: text
        };
      }
    }
    var iso = text.match(/(\d{4})-(\d{2})/);
    if (iso) {
      return { key: iso[1] + '-' + iso[2], sort: Number(iso[1]) * 100 + Number(iso[2]), label: text };
    }
    var year = text.match(/(\d{4})/);
    if (year) return { key: year[1] + '-00', sort: Number(year[1]) * 100, label: text };
    return { key: '0000-00', sort: 0, label: text };
  }

  /* every timeline entry of every crew member, merged and sorted */
  function timelineEntries() {
    var out = [];
    friendList().forEach(function (f) {
      (f.timeline || []).forEach(function (t, i) {
        var parsed = parseDate(t.date);
        out.push({
          id: f.id + '::' + i,
          member: f.id,
          memberName: f.name,
          date: t.date,
          text: t.text,
          key: parsed.key,
          sort: parsed.sort
        });
      });
    });
    out.sort(function (a, b) { return a.sort - b.sort; });
    return out;
  }

  /* ------------------------------------------------------------------
     UPLOAD UI
     ------------------------------------------------------------------ */
  function renderQueue() {
    var queue = el('mem-queue');
    var submit = el('mem-submit');
    var note = el('mem-note');
    if (!queue) return;

    queue.innerHTML = state.files.map(function (f, i) {
      var kb = Math.max(1, Math.round(f.size / 1024));
      return '<li class="mem-chip">' +
        '<span class="mem-chip__name">' + escapeHtml(f.name) + '</span>' +
        '<span class="mem-chip__size">' + kb + ' KB</span>' +
        '<button type="button" class="mem-chip__x" data-remove="' + i + '" aria-label="Remove ' + escapeHtml(f.name) + '">&times;</button>' +
      '</li>';
    }).join('');

    if (submit) submit.disabled = state.files.length === 0 || state.uploading;

    if (note) {
      if (state.uploading) note.textContent = 'Uploading…';
      else if (state.files.length === 0) note.textContent = 'Nothing selected yet.';
      else note.textContent = state.files.length + ' file' + (state.files.length > 1 ? 's' : '') + ' ready.';
    }
  }

  function addFiles(fileList) {
    Array.prototype.forEach.call(fileList || [], function (file) {
      var isVideo = /^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
      var isImage = /^image\//.test(file.type) || /\.(jpe?g|png|gif|webp|avif)$/i.test(file.name);
      if (!isVideo && !isImage) return;
      if (state.files.some(function (f) { return f.name === file.name && f.size === file.size; })) return;
      state.files.push(file);
    });
    renderQueue();
  }

  function removeFile(index) {
    state.files.splice(index, 1);
    renderQueue();
  }

  function wireUploader() {
    var drop = el('mem-drop');
    var input = el('mem-input');
    if (!drop || !input) return;

    drop.addEventListener('click', function () { input.click(); });
    drop.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });

    input.addEventListener('change', function () {
      addFiles(input.files);
      input.value = '';
    });

    ['dragenter', 'dragover'].forEach(function (evt) {
      drop.addEventListener(evt, function (e) {
        e.preventDefault();
        drop.classList.add('is-over');
      });
    });
    ['dragleave', 'drop'].forEach(function (evt) {
      drop.addEventListener(evt, function (e) {
        e.preventDefault();
        drop.classList.remove('is-over');
      });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });

    var queue = el('mem-queue');
    if (queue) {
      queue.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-remove]') : null;
        if (!btn) return;
        removeFile(parseInt(btn.getAttribute('data-remove'), 10));
      });
    }

    var form = el('mem-form');
    if (form) form.addEventListener('submit', uploadAll);
  }

  /* member select -> fill the moment select from that member's timeline */
  function wireTimelineSelects() {
    var memberSel = el('mem-member');
    var eventSel = el('mem-event');
    var dateInput = el('mem-date');
    if (!memberSel || !eventSel) return;

    friendList().forEach(function (f) {
      var opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name;
      memberSel.appendChild(opt);
    });

    function fillEvents() {
      var id = memberSel.value;
      eventSel.innerHTML = '<option value="">No moment</option>';
      if (!id) return;

      friendList().forEach(function (f) {
        if (f.id !== id) return;
        (f.timeline || []).forEach(function (t) {
          var parsed = parseDate(t.date);
          var opt = document.createElement('option');
          opt.value = t.date;
          opt.textContent = t.date + ' — ' + t.text.slice(0, 44) + (t.text.length > 44 ? '…' : '');
          opt.setAttribute('data-key', parsed.key);
          eventSel.appendChild(opt);
        });
      });
    }

    memberSel.addEventListener('change', fillEvents);

    eventSel.addEventListener('change', function () {
      if (!dateInput) return;
      var opt = eventSel.options[eventSel.selectedIndex];
      var key = opt ? opt.getAttribute('data-key') : null;
      if (key && key.length >= 7) dateInput.value = key.slice(0, 7);
    });

    if (dateInput && !dateInput.value) {
      var now = new Date();
      dateInput.value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    }
  }

  function uploadOne(file) {
    return new Promise(function (resolve) {
      var params = new URLSearchParams();
      params.set('name', file.name);
      params.set('caption', (el('mem-caption') && el('mem-caption').value) || '');
      params.set('author', (el('mem-author') && el('mem-author').value) || '');
      params.set('member', (el('mem-member') && el('mem-member').value) || '');
      params.set('event', (el('mem-event') && el('mem-event').value) || '');
      params.set('date', (el('mem-date') && el('mem-date').value) || '');

      var xhr = new XMLHttpRequest();
      xhr.open('POST', 'api/upload?' + params.toString());
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

      xhr.onload = function () {
        var body = {};
        try { body = JSON.parse(xhr.responseText); } catch (e) {}
        resolve({ ok: xhr.status >= 200 && xhr.status < 300, body: body });
      };
      xhr.onerror = function () { resolve({ ok: false, body: { error: 'Network error' } }); };
      xhr.send(file);
    });
  }

  async function uploadAll(e) {
    if (e) e.preventDefault();
    if (!state.files.length || state.uploading) return;

    state.uploading = true;
    renderQueue();

    var failed = 0;
    for (var i = 0; i < state.files.length; i++) {
      var res = await uploadOne(state.files[i]);
      if (!res.ok) failed++;
    }

    state.uploading = false;
    state.files = [];
    renderQueue();

    var note = el('mem-note');
    if (note) {
      note.textContent = failed
        ? failed + ' upload(s) failed — check the file type and size.'
        : 'Uploaded. The wall just got brighter.';
    }

    loadMedia();
  }

  /* ------------------------------------------------------------------
     WALL RENDERING
     ------------------------------------------------------------------ */
  function mediaCard(item) {
    var inner = item.type === 'video'
      ? '<video src="' + escapeHtml(item.file) + '" controls preload="metadata" playsinline></video>'
      : '<img src="' + escapeHtml(item.file) + '" alt="' + escapeHtml(item.caption || item.original || 'memory') + '" loading="lazy" />';

    var meta = [];
    if (item.author) meta.push('<span class="mem-card__author">' + escapeHtml(item.author) + '</span>');
    if (item.date) meta.push('<span class="mem-card__date">' + escapeHtml(item.date) + '</span>');
    if (item.type === 'video') meta.push('<span class="mem-card__tag">video</span>');

    return '<figure class="mem-card">' +
      '<div class="mem-card__media">' + inner + '</div>' +
      '<figcaption class="mem-card__cap">' +
        (item.caption ? '<span class="mem-card__text">' + escapeHtml(item.caption) + '</span>' : '') +
        (meta.length ? '<span class="mem-card__meta">' + meta.join('') + '</span>' : '') +
      '</figcaption>' +
    '</figure>';
  }

  function groupMedia(media) {
    var entries = timelineEntries();
    var groups = [];
    var byKey = {};

    entries.forEach(function (entry) {
      var key = 'event::' + entry.id;
      byKey[key] = { kind: 'event', entry: entry, items: [], sort: entry.sort };
    });

    var loose = { kind: 'loose', entry: null, items: [], sort: 99999999 };

    media.forEach(function (item) {
      var member = String(item.member || '');
      var event = String(item.event || '');

      if (member && event) {
        var hit = null;
        entries.forEach(function (entry) {
          if (!hit && entry.member === member && entry.date.toLowerCase() === event.toLowerCase()) hit = entry;
        });
        if (hit) {
          byKey['event::' + hit.id].items.push(item);
          return;
        }
      }

      if (item.date) {
        var parsed = parseDate(item.date);
        loose.items.push(item);
        loose.sort = Math.min(loose.sort, parsed.sort);
        return;
      }

      loose.items.push(item);
    });

    Object.keys(byKey).forEach(function (k) {
      if (byKey[k].items.length) groups.push(byKey[k]);
    });
    if (loose.items.length) groups.push(loose);

    groups.sort(function (a, b) { return a.sort - b.sort; });
    return groups;
  }

  function renderWall() {
    var wrap = el('mem-groups');
    var empty = el('mem-empty');
    if (!wrap) return;

    var groups = groupMedia(state.media);

    wrap.innerHTML = groups.map(function (group) {
      var head = group.kind === 'event'
        ? '<header class="mem-group__head">' +
            '<span class="mem-group__date">' + escapeHtml(group.entry.date) + '</span>' +
            '<h3 class="mem-group__text">' + escapeHtml(group.entry.text) + '</h3>' +
            '<span class="mem-group__by">' + escapeHtml(group.entry.memberName) + '</span>' +
          '</header>'
        : '<header class="mem-group__head">' +
            '<span class="mem-group__date">Unfiled</span>' +
            '<h3 class="mem-group__text">Added without a moment</h3>' +
            '<span class="mem-group__by">sorts last</span>' +
          '</header>';

      return '<section class="mem-group">' + head +
        '<div class="mem-grid">' + group.items.map(mediaCard).join('') + '</div>' +
      '</section>';
    }).join('');

    if (empty) empty.hidden = groups.length !== 0;

    var photos = state.media.filter(function (m) { return m.type !== 'video'; }).length;
    var videos = state.media.length - photos;
    var moments = groups.filter(function (g) { return g.kind === 'event'; }).length;

    var counters = document.querySelectorAll('#mem-stats b');
    if (counters.length >= 3) {
      var values = [photos, videos, moments];
      Array.prototype.forEach.call(counters, function (node, i) {
        node.setAttribute('data-count', values[i]);
        node.removeAttribute('data-counted');
        node.textContent = '0';
      });
      window.BORBAL_UI.count(document.getElementById('mem-stats'));
    }
  }

  function loadMedia() {
    return fetch('api/media', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('no api');
        var type = r.headers.get('content-type') || '';
        if (type.indexOf('json') === -1) throw new Error('no api');
        return r.json();
      })
      .then(function (list) {
        state.media = Array.isArray(list) ? list : [];
        renderWall();
        renderTeaser();
        return state.media;
      })
      .catch(function () {
        // hosted on GitHub Pages (static) -> no upload API, browse only
        state.media = [];
        state.hosted = true;
        setHostedMode();
        renderWall();
        renderTeaser();
        return [];
      });
  }

  /* static hosting (GitHub Pages) has no /api/upload -> explain it */
  function setHostedMode() {
    var form = el('mem-form');
    if (form) form.hidden = true;
    var note = el('mem-offline');
    if (note) note.hidden = false;
    var hint = el('mem-hint');
    if (hint) {
      hint.textContent = 'You are browsing the hosted copy — uploads are off here.';
    }
  }

  /* ------------------------------------------------------------------
     HOMEPAGE TEASER (optional — only if the markup exists)
     ------------------------------------------------------------------ */
  function renderTeaser() {
    var wrap = document.querySelector('[data-memories-teaser]');
    if (!wrap) return;

    var latest = state.media.slice(-6).reverse();
    if (!latest.length) {
      wrap.innerHTML = '<p class="mem-teaser__empty">No memories yet — the wall is waiting for the first drop.</p>';
      return;
    }
    wrap.innerHTML = '<div class="mem-teaser__grid">' + latest.map(function (item) {
      var inner = item.type === 'video'
        ? '<video src="' + escapeHtml(item.file) + '" muted preload="metadata"></video>'
        : '<img src="' + escapeHtml(item.file) + '" alt="' + escapeHtml(item.caption || 'memory') + '" loading="lazy" />';
      return '<span class="mem-teaser__item">' + inner + '</span>';
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    wireUploader();
    wireTimelineSelects();
    renderQueue();
    loadMedia();
    window.BORBAL_UI.reveal();
  });
})();
