/* ==========================================================================
   BOROBAL — memories storage backend (LOCAL server + SUPABASE + STATIC)
   --------------------------------------------------------------------------
   This module reads the list of shared memories and sends uploads.

     1. LOCAL  — running `npm start` on a computer. Uploads work out of the box.
     2. REMOTE — Supabase (free). Uploads work from anywhere, including the
                 GitHub Pages live site.
     3. STATIC — no backend reachable. The wall still shows whatever is
                 committed in data/media.json, but uploading is off.

   To turn on REMOTE uploads, fill in the Supabase values in
   js/backend.config.js  (see  supabase/SETUP.md  for the walkthrough).
   ========================================================================== */
(function () {
  'use strict';

  /* The config lives in its own global. It used to share a namespace with
     the API object below, which silently overwrote cfg.mode (the string
     'supabase') with the mode() function. Separate globals, no collision. */
  var rawCfg = window.BOROBAL_CONFIG || window.BORBAL_BACKEND_CONFIG || {};
  var cfg = { mode: rawCfg.mode || 'auto', supabase: rawCfg.supabase || {} };
  var supa = cfg.supabase;
  var state = { mode: 'static', items: [], lastError: '' };

  /* ------------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------------ */
  function baseHeaders(extra) {
    var h = {
      apikey: supa.anonKey,
      Authorization: 'Bearer ' + supa.anonKey
    };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function supaUrl() {
    return String(supa.url || '').replace(/\/+$/, '');
  }

  function supabaseReady() {
    if (cfg.mode === 'none') return false;
    if (cfg.mode === 'auto') return !!(supaUrl() && supa.anonKey);
    return cfg.mode === 'supabase' && !!(supaUrl() && supa.anonKey);
  }

  /* 'supabase' mode means: never touch the local server */
  function localEnabled() {
    return cfg.mode !== 'supabase' && !onStaticHost();
  }

  function safeName(name) {
    return String(name || 'upload')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'upload';
  }

  function isVideo(file) {
    return /^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
  }

  function mergeUnique(a, b) {
    var seen = {};
    var out = [];
    [].concat(a || [], b || []).forEach(function (item) {
      if (!item || !item.file) return;
      var key = item.id || item.file;
      if (seen[key]) return;
      seen[key] = true;
      out.push(item);
    });
    return out;
  }

  /* ------------------------------------------------------------------
     READ — the list of memories
     ------------------------------------------------------------------ */
  function localList() {
    /* On a static host there is no /api/media at all — don't even ask,
       it just produces a 404 in the console for every visitor. */
    if (cfg.mode === 'none' || onStaticHost()) {
      return Promise.reject(new Error('local api not available here'));
    }
    return fetch('api/media', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('local api ' + r.status);
        var type = r.headers.get('content-type') || '';
        if (type.indexOf('json') === -1) throw new Error('not json');
        return r.json();
      })
      .then(function (list) {
        if (!Array.isArray(list)) throw new Error('bad list');
        return list;
      });
  }

  /* GitHub Pages (and most static hosts) can't run server.js — there is no
     upload API to talk to, so skip it entirely and go straight to Supabase. */
  function onStaticHost() {
    var host = String(window.location.hostname || '');
    return /\.github\.io$/i.test(host) || /^(www\.)?netlify\.app$/i.test(host) ||
           /\.vercel\.app$/i.test(host) || /\.pages\.dev$/i.test(host);
  }

  /* files committed to the repo — always available, even on static hosting */
  function staticList() {
    return fetch('data/media.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) { return Array.isArray(list) ? list : []; })
      .catch(function () { return []; });
  }

  function supabaseList() {
    var url = supaUrl() + '/rest/v1/memories?select=*&order=date_label.asc,uploaded_at.asc';
    return fetch(url, { headers: baseHeaders() })
      .then(function (r) {
        if (!r.ok) throw new Error('supabase ' + r.status);
        return r.json();
      })
      .then(function (rows) {
        return (rows || []).map(function (row) {
          return {
            id: row.id,
            file: row.file,
            type: row.type || 'image',
            mime: row.mime || '',
            original: row.original || '',
            caption: row.caption || '',
            author: row.author || '',
            member: row.member || '',
            event: row.moment || '',
            date: row.date_label || '',
            size: row.size || 0,
            uploadedAt: row.uploaded_at || ''
          };
        });
      });
  }

  /* ------------------------------------------------------------------
     WRITE — upload a file
     ------------------------------------------------------------------ */
  function localUpload(file, meta) {
    return new Promise(function (resolve) {
      if (cfg.mode === 'none' || onStaticHost()) {
        return resolve({ ok: false, item: null, error: 'Local uploads are disabled.' });
      }
      var params = new URLSearchParams();
      params.set('name', file.name);
      params.set('caption', meta.caption || '');
      params.set('author', meta.author || '');
      params.set('member', meta.member || '');
      params.set('event', meta.event || '');
      params.set('date', meta.date || '');

      var xhr = new XMLHttpRequest();
      xhr.open('POST', 'api/upload?' + params.toString());
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.onload = function () {
        var body = {};
        try { body = JSON.parse(xhr.responseText); } catch (e) {}
        resolve({ ok: xhr.status >= 200 && xhr.status < 300, item: body, error: body.error || '' });
      };
      xhr.onerror = function () { resolve({ ok: false, item: null, error: 'Network error' }); };
      xhr.send(file);
    });
  }

  function supabaseUpload(file, meta) {
    var url = supaUrl();
    var bucket = supa.bucket || 'memories';
    var stamp = Date.now();
    var path = 'uploads/' + stamp + '-' + safeName(file.name);
    var publicUrl = url + '/storage/v1/object/public/' + bucket + '/' + path;

    var row = {
      id: stamp + '-' + Math.random().toString(36).slice(2, 8),
      file: publicUrl,
      type: isVideo(file) ? 'video' : 'image',
      mime: file.type || '',
      original: file.name,
      caption: meta.caption || '',
      author: meta.author || '',
      member: meta.member || '',
      moment: meta.event || '',
      date_label: meta.date || '',
      size: file.size || 0
    };

    /* 1. push the bytes into the public bucket */
    return fetch(url + '/storage/v1/object/' + bucket + '/' + path, {
      method: 'POST',
      headers: baseHeaders({
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'false',
        'cache-control': '3600'
      }),
      body: file
    })
      .then(function (r) {
        if (!r.ok) {
          return r.text().then(function (t) {
            throw new Error('Storage refused the file (' + r.status + '). ' + t.slice(0, 160));
          });
        }
        return true;
      })
      /* 2. record the details so the wall can group it by timeline */
      .then(function () {
        return fetch(url + '/rest/v1/memories', {
          method: 'POST',
          headers: baseHeaders({ 'Content-Type': 'application/json', 'Prefer': 'return=minimal' }),
          body: JSON.stringify(row)
        });
      })
      .then(function (r) {
        if (!r.ok) {
          return r.text().then(function (t) {
            throw new Error('Could not save the memory (' + r.status + '). ' + t.slice(0, 160));
          });
        }
        return {
          id: row.id, file: row.file, type: row.type, mime: row.mime,
          original: row.original, caption: row.caption, author: row.author,
          member: row.member, event: row.moment, date: row.date_label,
          size: row.size, uploadedAt: new Date().toISOString()
        };
      });
  }

  /* ------------------------------------------------------------------
     PUBLIC API
     ------------------------------------------------------------------ */
  function list() {
    var tryLocal = localEnabled()
      ? localList().then(function (items) {
          state.mode = 'local';
          state.items = items;
          return items;
        })
      : Promise.reject(new Error('local disabled'));

    return tryLocal
      .catch(function () {
        var remote = supabaseReady() ? supabaseList() : Promise.resolve([]);
        return remote
          .then(function (items) {
            return staticList().then(function (base) {
              state.mode = supabaseReady() ? 'remote' : 'static';
              state.items = mergeUnique(items, base);
              return state.items;
            });
          })
          .catch(function (err) {
            state.mode = 'static';
            state.lastError = String(err && err.message || err);
            return staticList().then(function (base) {
              state.items = base;
              return state.items;
            });
          });
      });
  }

  function upload(file, meta) {
    var attemptLocal = localEnabled()
      ? localUpload(file, meta).then(function (res) {
          if (res.ok) {
            state.mode = 'local';
            return res;
          }
          if (!supabaseReady()) return res;
          return supabaseUpload(file, meta).then(function (item) {
            state.mode = 'remote';
            return { ok: true, item: item, error: '' };
          }).catch(function (err) {
            return { ok: false, item: null, error: String(err && err.message || err) };
          });
        })
      : Promise.reject(new Error('local disabled'));

    return attemptLocal.catch(function () {
      if (!supabaseReady()) {
        return { ok: false, item: null, error: 'No upload backend available.' };
      }
      return supabaseUpload(file, meta).then(function (item) {
        state.mode = 'remote';
        return { ok: true, item: item, error: '' };
      }).catch(function (err) {
        return { ok: false, item: null, error: String(err && err.message || err) };
      });
    });
  }

  window.BORBAL_BACKEND = window.BORBAL_BACKEND || {};
  window.BORBAL_BACKEND.list = list;
  window.BORBAL_BACKEND.upload = upload;
  window.BORBAL_BACKEND.mode = function () { return state.mode; };
  window.BORBAL_BACKEND.canUpload = function () { return state.mode === 'local' || state.mode === 'remote'; };
  window.BORBAL_BACKEND.lastError = function () { return state.lastError; };
})();
