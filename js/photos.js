/* ==========================================================================
   BOROBAL — photo resolver
   --------------------------------------------------------------------------
   You do NOT have to touch js/data.js to add photos. Just drop image files
   into assets/photos/ and refresh:

       assets/photos/arjun.jpg          -> Arjun's avatar
       assets/photos/arjun-goa.jpg      -> Arjun's gallery item "Goa 2021"
       assets/photos/rohan-hills.webp   -> Rohan's gallery item "Hills"

   The server exposes /api/photos (a JSON list of file names). If the site is
   opened without the server (double-clicking index.html) the request fails
   and the site quietly keeps the gradient + initials avatars.
   ========================================================================== */
(function () {
  'use strict';

  var IMG_RE = /\.(jpe?g|png|webp|gif|avif)$/i;
  var files = null;
  var loading = null;

  function escapeAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '\u0026')
      .replace(/</g, '\u003c')
      .replace(/>/g, '\u003e')
      .replace(/"/g, '\u0022');
  }

  function slug(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function onStaticHost() {
    var host = String(window.location.hostname || '');
    return /\.github\.io$/i.test(host) || /^(www\.)?netlify\.app$/i.test(host) ||
           /\.vercel\.app$/i.test(host) || /\.pages\.dev$/i.test(host);
  }

  /* one request per page load */
  function load() {
    if (loading) return loading;

    /* static hosting has no /api/photos — read the committed list instead */
    var src = onStaticHost() ? 'assets/photos/photos.json' : 'api/photos';

    loading = fetch(src, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        files = (Array.isArray(list) ? list : []).filter(function (f) {
          return IMG_RE.test(f);
        });
        return files;
      })
      .catch(function () {
        /* try the static list as a second chance */
        if (src === 'api/photos') {
          return fetch('assets/photos/photos.json', { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : []; })
            .then(function (list) {
              files = (Array.isArray(list) ? list : []).filter(function (f) { return IMG_RE.test(f); });
              return files;
            })
            .catch(function () { files = []; return files; });
        }
        files = [];
        return files;
      });
    return loading;
  }

  function findExact(base) {
    if (!files) return null;
    var lower = String(base).toLowerCase();
    for (var i = 0; i < files.length; i++) {
      if (files[i].toLowerCase() === lower) return files[i];
    }
    return null;
  }

  function findPrefix(prefix) {
    if (!files) return null;
    var lower = String(prefix).toLowerCase();
    for (var i = 0; i < files.length; i++) {
      if (files[i].toLowerCase().indexOf(lower) === 0) return files[i];
    }
    return null;
  }

  function pick(base) {
    return findExact(base + '.jpg') ||
      findExact(base + '.jpeg') ||
      findExact(base + '.png') ||
      findExact(base + '.webp') ||
      findExact(base + '.gif') ||
      findPrefix(base + '.');
  }

  function friendById(id) {
    var data = window.BORBAL_DATA;
    var list = (data && data.friends) ? data.friends : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /* avatar url for a friend — explicit data first, then auto-detected file */
  function avatarUrl(friend) {
    if (!friend) return null;
    if (friend.photo) return friend.photo;
    var id = slug(friend.id);
    if (!id) return null;
    var file = pick(id);
    return file ? 'assets/photos/' + file : null;
  }

  /* gallery urls, aligned with friend.gallery order */
  function galleryUrls(friend) {
    if (!friend) return [];
    var labels = friend.gallery || [];
    var explicit = friend.galleryPhotos || [];
    var id = slug(friend.id);
    var out = [];

    for (var i = 0; i < labels.length; i++) {
      var label = typeof labels[i] === 'string' ? labels[i] : labels[i].label;
      var photo = explicit[i] || null;

      if (!photo && id) {
        var s = slug(label);
        var first = s.split('-')[0];
        var bases = [id + '-' + s];
        if (first && first !== s) bases.push(id + '-' + first);

        var file = null;
        for (var b = 0; b < bases.length && !file; b++) file = pick(bases[b]);
        if (!file) file = findPrefix(id + '-' + (i + 1) + '.');
        if (file) photo = 'assets/photos/' + file;
      }

      out.push(photo);
    }
    return out;
  }

  window.BORBAL_PHOTOS = {
    ready: load,
    avatarUrl: avatarUrl,
    galleryUrls: galleryUrls,
    friendById: friendById,
    escapeAttr: escapeAttr,
    slug: slug
  };
})();
